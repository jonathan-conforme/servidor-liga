<?php

namespace Tests\Feature\Auth;

use App\Mail\CodigoLoginMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class LoginCodigoTest extends TestCase
{
    use RefreshDatabase;

    private function pedirCodigo(string $email): ?string
    {
        Mail::fake();

        $this->post(route('login.codigo.solicitar'), ['email' => $email])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login'));

        $codigo = null;
        Mail::assertSent(CodigoLoginMail::class, function (CodigoLoginMail $m) use (&$codigo, $email) {
            $codigo = $m->codigo;

            return $m->hasTo($email);
        });

        return $codigo;
    }

    public function test_un_usuario_con_cuenta_recibe_un_codigo_de_6_digitos_y_entra(): void
    {
        $user = User::factory()->create(['email' => 'admin@liga.test']);

        $codigo = $this->pedirCodigo('admin@liga.test');
        $this->assertMatchesRegularExpression('/^\d{6}$/', $codigo);

        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->post(route('login.codigo.verificar'), ['codigo' => $codigo])
            ->assertSessionHasNoErrors();

        $this->assertAuthenticatedAs($user);
    }

    public function test_un_correo_sin_cuenta_no_recibe_correo_y_no_revela_que_no_existe(): void
    {
        Mail::fake();

        $this->post(route('login.codigo.solicitar'), ['email' => 'nadie@liga.test'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login'));

        Mail::assertNothingSent();

        $this->withSession(['login_codigo_email' => 'nadie@liga.test'])
            ->post(route('login.codigo.verificar'), ['codigo' => '123456'])
            ->assertSessionHasErrors('codigo');

        $this->assertGuest();
    }

    public function test_un_codigo_incorrecto_no_inicia_sesion_y_se_bloquea_tras_5_intentos(): void
    {
        User::factory()->create(['email' => 'admin@liga.test']);
        $codigo = $this->pedirCodigo('admin@liga.test');
        $incorrecto = $codigo === '000000' ? '111111' : '000000';

        for ($i = 0; $i < 5; $i++) {
            $this->withSession(['login_codigo_email' => 'admin@liga.test'])
                ->post(route('login.codigo.verificar'), ['codigo' => $incorrecto])
                ->assertSessionHasErrors('codigo');
        }

        // Ni siquiera el código correcto sirve después de agotar los intentos.
        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->post(route('login.codigo.verificar'), ['codigo' => $codigo])
            ->assertSessionHasErrors('codigo');

        $this->assertGuest();
    }

    public function test_el_codigo_se_consume_y_no_se_guarda_en_claro(): void
    {
        User::factory()->create(['email' => 'admin@liga.test']);
        $codigo = $this->pedirCodigo('admin@liga.test');

        $this->assertStringNotContainsString($codigo, json_encode(Cache::get('login_codigo:'.sha1('admin@liga.test'))));

        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->post(route('login.codigo.verificar'), ['codigo' => $codigo]);
        $this->post(route('logout'));

        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->post(route('login.codigo.verificar'), ['codigo' => $codigo])
            ->assertSessionHasErrors('codigo');
    }

    public function test_no_se_puede_reenviar_el_codigo_antes_de_60_segundos(): void
    {
        User::factory()->create(['email' => 'admin@liga.test']);
        $this->pedirCodigo('admin@liga.test');

        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->post(route('login.codigo.reenviar'))
            ->assertSessionHasErrors('codigo');
    }

    public function test_la_pantalla_de_login_muestra_el_paso_del_codigo_cuando_hay_correo_en_sesion(): void
    {
        $this->withSession(['login_codigo_email' => 'admin@liga.test'])
            ->get(route('login'))
            ->assertInertia(fn ($page) => $page
                ->component('Auth/Login')
                ->where('codigoPara', 'ad•••@liga.test'));
    }

    public function test_el_login_con_cedula_y_contrasena_sigue_funcionando(): void
    {
        $user = User::factory()->create(['cedula' => '0912345678', 'password' => 'Clave-Segura-2026']);

        $this->post(route('login'), ['cedula' => '0912345678', 'password' => 'Clave-Segura-2026'])
            ->assertSessionHasNoErrors();

        $this->assertAuthenticatedAs($user);
    }
}
