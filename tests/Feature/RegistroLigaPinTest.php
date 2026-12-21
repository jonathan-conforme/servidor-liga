<?php

namespace Tests\Feature;

use App\Mail\PinRegistroLigaMail;
use App\Models\RegistroLigaPendiente;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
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

        Plan::query()->create([
            'nombre' => 'Plan Gratis',
            'precio' => 0,
            'duracion_dias' => 15,
            'activo' => true,
        ]);

        Role::findOrCreate('Administrador Liga');
    }

    private function iniciarRegistro(string $email = self::EMAIL, string $name = 'Nuevo Admin'): string
    {
        Mail::fake();

        $this->post(route('registro-liga.store'), [
            'name' => $name,
            'email' => $email,
        ])->assertSessionHasNoErrors()->assertRedirect(route('registro-liga.pin'));

        $pin = null;
        Mail::assertSent(PinRegistroLigaMail::class, function (PinRegistroLigaMail $m) use (&$pin, $email) {
            $pin = $m->pin;

            return $m->hasTo($email);
        });

        $this->assertNotNull($pin, 'No se capturó el PIN enviado por correo.');

        return $pin;
    }

    private function conSesion(string $email = self::EMAIL): self
    {
        return $this->withSession(['registro_liga_email' => $email]);
    }

    public function test_el_registro_envia_un_pin_de_6_digitos_y_no_lo_guarda_en_claro(): void
    {
        $pin = $this->iniciarRegistro();

        $this->assertMatchesRegularExpression('/^\d{6}$/', $pin);

        $pendiente = RegistroLigaPendiente::query()->where('email', self::EMAIL)->firstOrFail();

        $this->assertNotEmpty($pendiente->pin_hash);
        $this->assertNotSame($pin, $pendiente->pin_hash);
        $this->assertSame(64, strlen($pendiente->pin_hash));
        $this->assertNotNull($pendiente->expira_en);
        $this->assertTrue(Carbon::parse($pendiente->expira_en)->isFuture());
        $this->assertSame('Nuevo Admin', $pendiente->name);
    }

    public function test_pin_correcto_crea_la_liga_e_inicia_sesion(): void
    {
        $pin = $this->iniciarRegistro();

        $this->conSesion()
            ->post(route('registro-liga.verificar'), ['pin' => $pin])
            ->assertRedirect(route('tenant.onboarding.index'));

        $this->assertAuthenticated();

        $user = User::query()->where('email', self::EMAIL)->firstOrFail();
        $this->assertSame('Nuevo Admin', $user->name);
        $this->assertNotNull($user->tenant_id);
        $this->assertNotNull(
            RegistroLigaPendiente::query()->where('email', self::EMAIL)->value('consumido_en')
        );
    }

    public function test_valida_un_pin_y_luego_un_segundo_pin_en_otro_registro(): void
    {
        $pinUno = $this->iniciarRegistro('uno@liga.test', 'Admin Uno');

        $this->conSesion('uno@liga.test')
            ->post(route('registro-liga.verificar'), ['pin' => $pinUno])
            ->assertRedirect(route('tenant.onboarding.index'));

        $this->post(route('logout'));

        $pinDos = $this->iniciarRegistro('dos@liga.test', 'Admin Dos');

        $this->conSesion('dos@liga.test')
            ->post(route('registro-liga.verificar'), ['pin' => $pinDos])
            ->assertRedirect(route('tenant.onboarding.index'));

        $this->assertDatabaseHas('users', ['email' => 'uno@liga.test']);
        $this->assertDatabaseHas('users', ['email' => 'dos@liga.test']);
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

        RegistroLigaPendiente::query()
            ->where('email', self::EMAIL)
            ->update(['expira_en' => now()->subMinute()]);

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

        RegistroLigaPendiente::query()
            ->where('email', self::EMAIL)
            ->update(['pin_enviado_en' => now()->subMinutes(2)]);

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
            'nombre' => 'Liga Color',
            'slug' => 'liga-color',
            'subdominio' => 'liga-color',
            'email' => 'color@liga.test',
            'cedula' => $this->cedulaValidaEcuador('091111113'),
            'administrador' => 'Admin Color',
            'activo' => true,
        ]);

        $user = User::factory()->create([
            'tenant_id' => $tenant->id,
            'activo' => true,
        ]);
        $user->assignRole('Administrador Liga');

        DB::table('suscripcions')->insert([
            'tenant_id' => $tenant->id,
            'plan_id' => Plan::query()->value('id'),
            'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(),
            'fecha_fin' => now()->addDays(15)->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($user)
            ->post(route('tenant.configuracion.update'), ['color_principal' => '#ABC'])
            ->assertSessionHasNoErrors();
        $this->assertSame('#aabbcc', $tenant->fresh()->color_principal);

        $this->actingAs($user)
            ->post(route('tenant.configuracion.update'), ['color_principal' => 'rojo'])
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