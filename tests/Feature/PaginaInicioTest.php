<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaginaInicioTest extends TestCase
{
    use RefreshDatabase;

    public function test_sin_sesion_la_pagina_de_inicio_es_el_login(): void
    {
        $this->get('/')->assertRedirect(route('login'));

        $this->followingRedirects()->get('/')->assertOk()->assertInertia(
            fn ($page) => $page->component('Auth/Login')
        );
    }

    public function test_con_sesion_la_pagina_de_inicio_lleva_al_panel_del_usuario(): void
    {
        $this->seed(RoleSeeder::class);

        $admin = User::factory()->create(['activo' => true]);
        $admin->assignRole('Administrador Liga');

        $this->actingAs($admin)->get('/')->assertRedirect($admin->homeRoute());
    }
}
