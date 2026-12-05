<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Campeon\StoreCampeonRequest;
use App\Http\Requests\Tenant\Campeon\UpdateCampeonRequest;
use App\Models\Tenant\Campeon;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\Torneo;
use App\Services\Tenant\CampeonService;
use Inertia\Inertia;
use Inertia\Response;

class CampeonController extends Controller
{
    public function __construct(
        private readonly CampeonService $campeonService
    ) {}

    public function index(): Response
    {
        $tenantId = auth()->user()->tenant_id;

        return Inertia::render('Tenant/Campeones/Index', [
            'campeones' => $this->campeonService->listarPaginado(15),
            'torneos' => Torneo::where('tenant_id', $tenantId)->select('id', 'nombre')->orderBy('nombre')->get(),
            'categorias' => Categoria::where('tenant_id', $tenantId)->select('id', 'nombre')->orderBy('nombre')->get(),
            'equipos' => Equipo::where('tenant_id', $tenantId)->select('id', 'nombre', 'escudo')->orderBy('nombre')->get(),
        ]);
    }

    public function store(StoreCampeonRequest $request)
    {
        $this->campeonService->crear($request->validated());

        return back()->with('success', 'Campeón registrado correctamente.');
    }

    public function update(UpdateCampeonRequest $request, Campeon $campeon)
    {
        abort_if($campeon->tenant_id !== auth()->user()->tenant_id, 403);

        $this->campeonService->actualizar($campeon, $request->validated());

        return back()->with('success', 'Registro de campeón actualizado.');
    }

    public function destroy(Campeon $campeon)
    {
        abort_if($campeon->tenant_id !== auth()->user()->tenant_id, 403);

        $this->campeonService->eliminar($campeon);

        return back()->with('info', 'Registro de campeón eliminado.');
    }
}
