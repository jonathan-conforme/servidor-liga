<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Patrocinador\StorePatrocinadorRequest;
use App\Http\Requests\Tenant\Patrocinador\UpdatePatrocinadorRequest;
use App\Models\Tenant\Patrocinador;
use App\Services\Tenant\PatrocinadorService;
use Inertia\Inertia;
use Inertia\Response;

class PatrocinadorController extends Controller
{
    public function __construct(
        private readonly PatrocinadorService $patrocinadorService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Tenant/Patrocinadores/Index', [
            'patrocinadores' => $this->patrocinadorService->listarPaginado(15),
        ]);
    }

    public function store(StorePatrocinadorRequest $request)
    {
        $this->patrocinadorService->crear($request->validated());

        return back()->with('success', 'Patrocinador registrado correctamente.');
    }

    public function update(UpdatePatrocinadorRequest $request, Patrocinador $patrocinador)
    {
        abort_if($patrocinador->tenant_id !== auth()->user()->tenant_id, 403);

        $this->patrocinadorService->actualizar($patrocinador, $request->validated());

        return back()->with('success', 'Patrocinador actualizado.');
    }

    public function destroy(Patrocinador $patrocinador)
    {
        abort_if($patrocinador->tenant_id !== auth()->user()->tenant_id, 403);

        $this->patrocinadorService->eliminar($patrocinador);

        return back()->with('info', 'Patrocinador eliminado.');
    }
}
