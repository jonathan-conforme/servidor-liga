<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * El registro abierto de Breeze ya no existe: creaba usuarios sin liga ni rol.
 * Todo alta nueva pasa por /registro-liga (correo + código).
 */
class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_redirige_al_registro_de_ligas(): void
    {
        $this->get('/register')->assertRedirect('/registro-liga')->assertStatus(301);
    }

    public function test_ya_no_se_puede_crear_un_usuario_por_register(): void
    {
        $respuesta = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertContains($respuesta->getStatusCode(), [404, 405]);
        $this->assertGuest();
        $this->assertSame(0, User::query()->count());
    }

    public function test_la_pagina_de_inicio_carga_y_enlaza_al_registro_de_ligas(): void
    {
        $this->get('/')->assertOk();
        $this->get('/registro-liga')->assertOk();
    }
}
