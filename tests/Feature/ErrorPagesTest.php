<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class ErrorPagesTest extends TestCase
{
    public function test_una_ruta_inexistente_muestra_la_pagina_deportiva_con_estado_404(): void
    {
        $this->get('/esta-ruta-no-existe')
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page->component('Errors/Error')->where('status', 404));
    }

    public function test_las_peticiones_json_conservan_su_respuesta_json(): void
    {
        $this->getJson('/esta-ruta-no-existe')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }

    public function test_un_403_usa_la_misma_pagina(): void
    {
        Route::middleware('web')->get('/_prueba/403', fn () => abort(403));

        $this->get('/_prueba/403')
            ->assertForbidden()
            ->assertInertia(fn ($page) => $page->component('Errors/Error')->where('status', 403));
    }

    public function test_un_503_usa_la_misma_pagina(): void
    {
        Route::middleware('web')->get('/_prueba/503', fn () => abort(503));

        $this->get('/_prueba/503')
            ->assertStatus(503)
            ->assertInertia(fn ($page) => $page->component('Errors/Error')->where('status', 503));
    }

    public function test_un_500_sin_debug_oculta_el_detalle_tecnico(): void
    {
        config(['app.debug' => false]);
        Route::middleware('web')->get('/_prueba/500', fn () => throw new \RuntimeException('detalle secreto'));

        $this->get('/_prueba/500')
            ->assertStatus(500)
            ->assertInertia(fn ($page) => $page->component('Errors/Error')->where('status', 500))
            ->assertDontSee('detalle secreto');
    }

    public function test_un_500_con_debug_conserva_el_detalle_para_depurar(): void
    {
        config(['app.debug' => true]);
        Route::middleware('web')->get('/_prueba/500', fn () => throw new \RuntimeException('detalle visible'));

        $this->get('/_prueba/500')->assertStatus(500)->assertSee('detalle visible', false);
    }
}
