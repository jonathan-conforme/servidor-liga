<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Transferencia\StoreTransferenciaRequest;
use App\Http\Requests\Tenant\Transferencia\UpdateTransferenciaRequest;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\Jugador;
use App\Models\Tenant\Torneo;
use App\Models\Tenant\Transferencia;
use App\Services\Tenant\TransferenciaService;
use Inertia\Inertia;
use Inertia\Response;

class TransferenciaController extends Controller
{
    public function __construct(
        private readonly TransferenciaService $transferenciaService
    ) {}

    public function index(): Response
    {
        $tenantId = auth()->user()->tenant_id;

        return Inertia::render('Tenant/Transferencias/Index', [
            'transferencias' => $this->transferenciaService->listarPaginado(15),
            'jugadores' => Jugador::where('tenant_id', $tenantId)
                ->select('id', 'nombres', 'apellidos')
                ->orderBy('apellidos')
                ->get(),
            'torneos' => Torneo::where('tenant_id', $tenantId)->select('id', 'nombre')->orderBy('nombre')->get(),
            'equipos' => Equipo::where('tenant_id', $tenantId)->select('id', 'nombre', 'escudo')->orderBy('nombre')->get(),
        ]);
    }

    public function store(StoreTransferenciaRequest $request)
    {
        $this->transferenciaService->crear($request->validated());

        return back()->with('success', 'Transferencia registrada correctamente.');
    }

    public function update(UpdateTransferenciaRequest $request, Transferencia $transferencia)
    {
        abort_if($transferencia->tenant_id !== auth()->user()->tenant_id, 403);

        $this->transferenciaService->actualizar($transferencia, $request->validated());

        return back()->with('success', 'Transferencia actualizada.');
    }

    public function destroy(Transferencia $transferencia)
    {
        abort_if($transferencia->tenant_id !== auth()->user()->tenant_id, 403);

        $this->transferenciaService->eliminar($transferencia);

        return back()->with('info', 'Transferencia eliminada.');
    }
}
