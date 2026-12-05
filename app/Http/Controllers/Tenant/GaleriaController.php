<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Galeria\StoreGaleriaRequest;
use App\Http\Requests\Tenant\Galeria\UpdateGaleriaRequest;
use App\Models\Tenant\Foto;
use App\Models\Tenant\Galeria;
use App\Services\Tenant\GaleriaService;
use Inertia\Inertia;
use Inertia\Response;

class GaleriaController extends Controller
{
    public function __construct(
        private readonly GaleriaService $galeriaService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Tenant/Galerias/Index', [
            'galerias' => $this->galeriaService->listarPaginado(15),
        ]);
    }

    public function store(StoreGaleriaRequest $request)
    {
        $this->galeriaService->crear($request->validated());

        return back()->with('success', 'Galería creada correctamente.');
    }

    public function update(UpdateGaleriaRequest $request, Galeria $galeria)
    {
        abort_if($galeria->tenant_id !== auth()->user()->tenant_id, 403);

        $this->galeriaService->actualizar($galeria, $request->validated());

        return back()->with('success', 'Galería actualizada correctamente.');
    }

    public function destroy(Galeria $galeria)
    {
        abort_if($galeria->tenant_id !== auth()->user()->tenant_id, 403);

        $this->galeriaService->eliminar($galeria);

        return back()->with('info', 'Galería eliminada.');
    }

    public function destroyFoto(Foto $foto)
    {
        $foto->load('galeria:id,tenant_id');
        abort_if($foto->galeria->tenant_id !== auth()->user()->tenant_id, 403);

        $this->galeriaService->eliminarFoto($foto);

        return back()->with('info', 'Foto eliminada de la galería.');
    }
}
