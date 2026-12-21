<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Onboarding\StoreTorneoCategoriaOnboardingRequest;
use App\Models\SuperAdmin\Tenant;
use App\Services\Tenant\CategoriaService;
use App\Services\Tenant\TorneoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        if ($request->user()->bienvenida_completada_en === null) {
            return redirect()->route('tenant.bienvenida.show');
        }

        $tenant = Tenant::query()->findOrFail($request->user()->tenant_id);
        $estado = $tenant->onboarding_estado ?? [];

        if ($tenant->onboarding_completado_at) {
            return redirect()->route('tenant.torneos.index');
        }

        return Inertia::render('Tenant/Onboarding/Index', [
            'tenant' => [
                'id' => $tenant->id,
                'nombre' => $tenant->nombre,
                'slug' => $tenant->slug,
                'provincia' => $tenant->provincia,
                'canton' => $tenant->canton,
                'color_principal' => $tenant->color_principal,
                'onboarding_estado' => [
                    'liga_creada' => (bool) ($estado['liga_creada'] ?? true),
                    'torneo_creado' => (bool) ($estado['torneo_creado'] ?? false),
                    'categoria_creada' => (bool) ($estado['categoria_creada'] ?? false),
                    'equipos_creados' => (bool) ($estado['equipos_creados'] ?? false),
                ],
            ],
            'rutas' => [
                'categorias' => route('tenant.categorias.index'),
                'torneos' => route('tenant.torneos.index'),
                'equipos' => route('tenant.equipos.index'),
            ],
        ]);
    }

    /**
     * Paso "Torneo" del onboarding: crea el primer torneo y la primera categoría
     * para que la liga arranque con datos.
     */
    public function guardarTorneoCategoria(
        StoreTorneoCategoriaOnboardingRequest $request,
        TorneoService $torneoService,
        CategoriaService $categoriaService,
    ): RedirectResponse {
        $datos = $request->validated();

        DB::transaction(function () use ($request, $datos, $torneoService, $categoriaService) {
            $torneoService->create([
                'nombre' => $datos['nombre'],
                'anio' => $datos['anio'],
                'fecha_inicio' => $datos['fecha_inicio'],
                'fecha_fin' => $datos['fecha_fin'] ?? null,
                'tipo_competicion' => $datos['tipo_competicion'],
                'cantidad_grupos' => $datos['cantidad_grupos'] ?? null,
                'clasificados_por_grupo' => $datos['clasificados_por_grupo'] ?? null,
                'clasificados_liga' => $datos['clasificados_liga'] ?? 1,
                'ida_vuelta' => (bool) ($datos['ida_vuelta'] ?? false),
                'gol_visitante' => (bool) ($datos['gol_visitante'] ?? false),
                'penales' => (bool) ($datos['penales'] ?? true),
                'final_ida_vuelta' => (bool) ($datos['final_ida_vuelta'] ?? false),
            ]);

            $categoriaService->create([
                'tenant_id' => $request->user()->tenant_id,
                'nombre' => $datos['categoria_nombre'],
                'descripcion' => $datos['categoria_descripcion'] ?? null,
                'edad_min' => $datos['categoria_edad_min'] ?? null,
                'edad_max' => $datos['categoria_edad_max'] ?? null,
                'activo' => true,
            ]);

            $tenant = Tenant::query()->lockForUpdate()->findOrFail($request->user()->tenant_id);
            $tenant->update([
                'onboarding_estado' => array_merge($tenant->onboarding_estado ?? [], [
                    'liga_creada' => true,
                    'torneo_creado' => true,
                    'categoria_creada' => true,
                ]),
            ]);
        });

        return back()->with('success', 'Torneo y categoría creados. ¡Tu liga ya tiene datos!');
    }

    public function completar(Request $request): RedirectResponse
    {
        $tenant = Tenant::query()->findOrFail($request->user()->tenant_id);

        $tenant->update([
            'onboarding_completado_at' => now(),
        ]);

        return redirect()
            ->route('tenant.torneos.index')
            ->with('success', '¡Configuración inicial completada! Ya puedes administrar tu liga.');
    }
}
