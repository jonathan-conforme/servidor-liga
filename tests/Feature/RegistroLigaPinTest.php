<?php

namespace Tests\Feature;

use App\Mail\PinRegistroLigaMail;
use App\Models\RegistroLigaPendiente;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use App\Services\RegistroLigaPinService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RegistroLigaPinTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'nuevo@liga.test';

    protected function setUp(): void
    {
        parent::setUp();

        Plan::query()->create(['nombre' => 'Plan Gratis', 'precio' => 0, 'duracion_dias' => 15, 'activo' => true]);
        Role::findOrCreate('Administrador Liga');
    }

    private function iniciarRegistro(): string
    {
        Mail::fake();

        $this->post(route('registro-liga.store'), ['email' => self::EMAIL])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('registro-liga.pin'));

        $pin = null;
        Mail::assertSent(PinRegistroLigaMail::class, function (PinRegistroLigaMail $m) use (&$pin) {
            $pin = $m->pin;

            return $m->hasTo(self::EMAIL);
        });

        return $pin;
    }

    private function conSesion(): self
    {
        return $this->withSession(['registro_liga_email' => self::EMAIL]);
    }

    private function conCorreoVerificado(): self
    {
        return $this->withSession([
            'registro_liga_verificado' => ['email' => self::EMAIL, 'hasta' => now()->addMinutes(30)->timestamp],
        ]);
    }

    private function datosLiga(array $extra = []): array
    {
        return array_merge([
            'name' => 'Nuevo Admin',
            'nombre_liga' => 'Liga del Sur',
            'cedula' => $this->cedulaValidaEcuador('091234567'),
            'telefono' => '0999999999',
        ], $extra);
    }

    public function test_el_registro_pide_solo_el_correo_y_envia_un_pin_que_no_se_guarda_en_claro(): void
    {
        $pin = $this->iniciarRegistro();

        $this->assertMatchesRegularExpression('/^\d{6}$/', $pin);

        $pendiente = RegistroLigaPendiente::query()->where('email', self::EMAIL)->firstOrFail();
        $this->assertNotSame($pin, $pendiente->pin_hash);
        $this->assertSame(64, strlen($pendiente->pin_hash));
        $this->assertTrue($pendiente->estaVigente());
        $this->assertNull($pendiente->name);
    }

    public function test_el_registro_rechaza_un_correo_que_ya_tiene_cuenta(): void
    {
        User::factory()->create(['email' => self::EMAIL]);

        $this->post(route('registro-liga.store'), ['email' => self::EMAIL])
            ->assertSessionHasErrors('email');
    }

    public function test_emitir_siempre_escribe_expira_en_aunque_el_valor_sea_el_mismo_segundo(): void
    {
        // Regresión: en MySQL con ON UPDATE CURRENT_TIMESTAMP el PIN nacía vencido porque el
        // UPDATE de emitir() omitía `expira_en` cuando coincidía con el valor recién guardado.
        Mail::fake();
        $this->travelTo(now()->startOfSecond());

        $pendiente = RegistroLigaPendiente::query()->create([
            'email' => self::EMAIL,
            'expira_en' => now()->addMinutes(RegistroLigaPinService::VIGENCIA_MINUTOS),
        ]);

        $sql = [];
        DB::listen(function ($q) use (&$sql) {
            $sql[] = $q->sql;
        });

        app(RegistroLigaPinService::class)->emitir($pendiente);

        $update = collect($sql)->first(fn ($s) => str_starts_with($s, 'update "registros_liga_pendientes"'));
        $this->assertNotNull($update);
        $this->assertStringContainsString('"expira_en"', $update);
        $this->assertTrue($pendiente->fresh()->estaVigente());
    }

    public function test_pin_correcto_verifica_el_correo_y_lleva_al_formulario_de_la_liga(): void
    {
        $pin = $this->iniciarRegistro();

        $this->conSesion()
            ->post(route('registro-liga.verificar'), ['pin' => $pin])
            ->assertRedirect(route('registro-liga.completar'));

        // Todavía no hay cuenta: falta completar los datos.
        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => self::EMAIL]);
        $this->assertNotNull(RegistroLigaPendiente::query()->where('email', self::EMAIL)->value('consumido_en'));
    }

    public function test_el_pin_correcto_funciona_a_la_primera_aunque_se_pida_en_el_mismo_segundo(): void
    {
        Mail::fake();
        $this->travelTo(now()->startOfSecond());

        $this->post(route('registro-liga.store'), ['email' => self::EMAIL]);
        $pin = null;
        Mail::assertSent(PinRegistroLigaMail::class, function ($m) use (&$pin) {
            $pin = $m->pin;

            return true;
        });

        $this->conSesion()
            ->post(route('registro-liga.verificar'), ['pin' => $pin])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('registro-liga.completar'));
    }

    public function test_el_formulario_de_la_liga_exige_el_correo_verificado(): void
    {
        $this->get(route('registro-liga.completar'))->assertRedirect(route('registro-liga.create'));
        $this->post(route('registro-liga.completar.store'), $this->datosLiga())
            ->assertRedirect(route('registro-liga.create'));

        $this->assertDatabaseMissing('users', ['email' => self::EMAIL]);
    }

    public function test_el_formulario_de_la_liga_se_muestra_con_el_correo_verificado(): void
    {
        $this->conCorreoVerificado()
            ->get(route('registro-liga.completar'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Auth/CompletarRegistroGoogle')
                ->where('email', self::EMAIL)
                ->where('via', 'correo'));
    }

    public function test_completar_crea_la_liga_inicia_sesion_y_va_al_onboarding(): void
    {
        $this->conCorreoVerificado()
            ->post(route('registro-liga.completar.store'), $this->datosLiga())
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('tenant.onboarding.index'));

        $this->assertAuthenticated();

        $user = User::query()->where('email', self::EMAIL)->firstOrFail();
        $this->assertDatabaseHas('tenants', ['id' => $user->tenant_id, 'nombre' => 'Liga del Sur']);
        $this->assertDatabaseMissing('registros_liga_pendientes', ['email' => self::EMAIL]);
    }

    public function test_completar_con_la_verificacion_vencida_vuelve_al_inicio(): void
    {
        $this->withSession([
            'registro_liga_verificado' => ['email' => self::EMAIL, 'hasta' => now()->subMinute()->timestamp],
        ])->post(route('registro-liga.completar.store'), $this->datosLiga())
            ->assertRedirect(route('registro-liga.create'));

        $this->assertDatabaseMissing('users', ['email' => self::EMAIL]);
    }

    public function test_completar_valida_la_cedula(): void
    {
        $this->conCorreoVerificado()
            ->post(route('registro-liga.completar.store'), $this->datosLiga(['cedula' => '0912345678']))
            ->assertSessionHasErrors('cedula');

        $this->assertDatabaseMissing('users', ['email' => self::EMAIL]);
    }

    public function test_pin_incorrecto_suma_intentos_y_tras_cinco_bloquea_incluso_el_correcto(): void
    {
        $pin = $this->iniciarRegistro();
        $malo = $pin === '000000' ? '111111' : '000000';

        for ($i = 0; $i < 5; $i++) {
            $this->conSesion()
                ->post(route('registro-liga.verificar'), ['pin' => $malo])
                ->assertSessionHasErrors('pin');
        }

        $this->conSesion()
            ->post(route('registro-liga.verificar'), ['pin' => $pin])
            ->assertSessionHasErrors('pin');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => self::EMAIL]);
    }

    public function test_pin_vencido_es_rechazado(): void
    {
        $pin = $this->iniciarRegistro();

        RegistroLigaPendiente::query()->where('email', self::EMAIL)->update(['expira_en' => now()->subMinute()]);

        $this->conSesion()
            ->post(route('registro-liga.verificar'), ['pin' => $pin])
            ->assertSessionHasErrors('pin');

        $this->assertGuest();
    }

    public function test_reenviar_respeta_la_espera_y_luego_emite_un_pin_nuevo(): void
    {
        $this->iniciarRegistro();

        Mail::fake();
        $this->conSesion()->post(route('registro-liga.reenviar'))->assertSessionHasErrors('pin');
        Mail::assertNothingSent();

        RegistroLigaPendiente::query()->where('email', self::EMAIL)->update(['pin_enviado_en' => now()->subMinutes(2)]);

        $this->conSesion()->post(route('registro-liga.reenviar'))->assertSessionHasNoErrors();
        Mail::assertSent(PinRegistroLigaMail::class, 1);
    }

    public function test_sin_sesion_de_registro_la_pantalla_del_pin_redirige(): void
    {
        $this->get(route('registro-liga.pin'))->assertRedirect(route('registro-liga.create'));
    }

    public function test_el_color_principal_se_guarda_normalizado_y_se_rechaza_si_es_invalido(): void
    {

        $tenant = Tenant::query()->create([
            'nombre' => 'Liga Color', 'slug' => 'liga-color', 'subdominio' => 'liga-color',
            'email' => 'color@liga.test', 'cedula' => $this->cedulaValidaEcuador('091111113'),
            'administrador' => 'Admin Color', 'activo' => true,
        ]);
        $user = User::factory()->create(['tenant_id' => $tenant->id, 'activo' => true]);
        $user->assignRole('Administrador Liga');

        DB::table('suscripcions')->insert([
            'tenant_id' => $tenant->id, 'plan_id' => Plan::query()->value('id'), 'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->addDays(15)->toDateString(),
            'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->actingAs($user)->post(route('tenant.configuracion.update'), ['color_principal' => '#ABC'])
            ->assertSessionHasNoErrors();
        $this->assertSame('#aabbcc', $tenant->fresh()->color_principal);

        $this->actingAs($user)->post(route('tenant.configuracion.update'), ['color_principal' => 'rojo'])
            ->assertSessionHasErrors('color_principal');
        $this->assertSame('#aabbcc', $tenant->fresh()->color_principal);
    }

    private function cedulaValidaEcuador(string $base): string
    {
        $coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
        $suma = 0;
        for ($i = 0; $i < 9; $i++) {
            $p = ((int) $base[$i]) * $coef[$i];
            $suma += $p >= 10 ? $p - 9 : $p;
        }
        $r = $suma % 10;

        return $base.($r === 0 ? 0 : 10 - $r);
    }
}
