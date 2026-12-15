<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Noticia\StoreNoticiaRequest;
use App\Http\Requests\Tenant\Noticia\UpdateNoticiaRequest;
use App\Models\Tenant\Noticia;
use App\Models\Tenant\Torneo;
use App\Services\Tenant\NoticiaService;
use Inertia\Inertia;
use Inertia\Response;

class NoticiaController extends Controller
{
    public function __construct(
        private readonly NoticiaService $noticiaService
    ) {}

    public function index(): Response
    {
        $tenantId = auth()->user()->tenant_id;
        
        return Inertia::render('Tenant/Noticias/Index', [
        'noticias' => Noticia::with('torneo:id,nombre,anio')
            ->where('tenant_id', $tenantId)
            ->latest()
            ->paginate(15),
        'torneos' => Torneo::where('tenant_id', $tenantId)
            ->select('id', 'nombre', 'anio')
            ->orderByDesc('anio')
            ->orderBy('nombre')
            ->get(),
    ]);
    }

    public function store(StoreNoticiaRequest $request)
    {
        $this->noticiaService->crear($request->validated());

        return back()->with('success', 'Noticia creada correctamente.');
    }

    public function update(UpdateNoticiaRequest $request, Noticia $noticia)
    {
        abort_if($noticia->tenant_id !== auth()->user()->tenant_id, 403);

        $this->noticiaService->actualizar($noticia, $request->validated());

        return back()->with('success', 'Noticia actualizada correctamente.');
    }

    public function destroy(Noticia $noticia)
    {
        abort_if($noticia->tenant_id !== auth()->user()->tenant_id, 403);

        $this->noticiaService->eliminar($noticia);

        return back()->with('info', 'Noticia eliminada.');
    }
}
