<?php

namespace App\Http\Controllers\Publico;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Tenant;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Jornada;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Torneo;
use App\Services\Tenant\GoleadorService;
use App\Services\Tenant\PlayoffService;
use App\Services\Tenant\TablaPosicionesService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PortalLigaController extends Controller
{
    public function __construct(
        protected TablaPosicionesService $tablaPosicionesService,
        protected PlayoffService $playoffService,
        protected GoleadorService $goleadorService
    ) {}

    public function directorio()
    {
        $ligas = Tenant::where('activo', true)
            ->orderBy('nombre')
            ->get(['id', 'nombre', 'slug', 'logo', 'provincia', 'canton', 'ciudad']);

        return Inertia::render('Public/LigasIndex', [
            'ligas' => $ligas,
        ]);
    }

    public function show(Request $request, Tenant $tenant)
    {
        abort_unless((bool) $tenant->activo, 404);

        $torneos = Torneo::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->where('estado', '!=', 'BORRADOR')
            ->orderByRaw("CASE estado WHEN 'EN_CURSO' THEN 1 WHEN 'INSCRIPCIONES' THEN 2 WHEN 'FINALIZADO' THEN 3 ELSE 4 END")
            ->orderBy('created_at', 'desc')
            ->get(['id', 'tenant_id', 'nombre', 'anio', 'estado', 'tipo_competicion', 'cantidad_grupos', 'clasificados_por_grupo', 'clasificados_liga', 'fecha_inicio', 'fecha_fin']);

        $torneoId = $request->integer('torneo_id') ?: $torneos->first()?->id;
        $torneoSeleccionado = $torneos->firstWhere('id', $torneoId);

        $categorias = collect();
        $categoriaIdSeleccionada = null;
        $clasificacion = [
            'es_grupos'              => false,
            'clasificados_por_grupo' => 0,
            'clasificados_liga'      => 1,
            'grupos'                 => [],
        ];
        $proximosPartidos = collect();
        $ultimosResultados = collect();
        $jornadas = collect();
        $playoffs = ['aplica' => false];
        $goleadores = [];

        if ($torneoSeleccionado) {
            $categorias = Categoria::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->whereIn('id', function ($q) use ($torneoSeleccionado) {
                    $q->select('categoria_id')
                        ->from('equipo_torneo')
                        ->where('torneo_id', $torneoSeleccionado->id)
                        ->whereNotNull('categoria_id');
                })
                ->orderBy('nombre')
                ->get(['id', 'nombre']);

            if ($categorias->isNotEmpty()) {
                $reqCat = $request->integer('categoria_id');
                $categoriaIdSeleccionada = $categorias->contains('id', $reqCat)
                    ? $reqCat
                    : $categorias->first()->id;
            }

            $clasificacion = $this->tablaPosicionesService->obtenerClasificacion(
                $torneoSeleccionado,
                $categoriaIdSeleccionada
            );

            $relacionesPartido = [
                'equipoLocal'            => fn ($q) => $q->withoutGlobalScopes(),
                'equipoVisitante'        => fn ($q) => $q->withoutGlobalScopes(),
                'jornada'                => fn ($q) => $q->withoutGlobalScopes(),
                'grupo'                  => fn ($q) => $q->withoutGlobalScopes(),
                'arbitros'               => fn ($q) => $q->withoutGlobalScopes(),
                'eventos'                => fn ($q) => $q->withoutGlobalScopes()->orderBy('id', 'asc'),
                'eventos.jugador'        => fn ($q) => $q->withoutGlobalScopes(),
                'eventos.jugadorIngresa' => fn ($q) => $q->withoutGlobalScopes(),
                'eventos.equipo'         => fn ($q) => $q->withoutGlobalScopes(),
            ];

            $basePartidos = Partido::withoutGlobalScopes()
                ->with($relacionesPartido)
                ->where('tenant_id', $tenant->id)
                ->where('torneo_id', $torneoSeleccionado->id)
                ->when($categoriaIdSeleccionada, fn ($q) => $q->where('categoria_id', $categoriaIdSeleccionada));

            $proximosPartidos = (clone $basePartidos)
                ->where('estado', '!=', 'FINALIZADO')
                ->orderByRaw("CASE estado WHEN 'EN_JUEGO' THEN 1 WHEN 'EN_PENALES' THEN 2 WHEN 'ENTRETIEMPO' THEN 3 ELSE 4 END")
                ->orderByRaw('fecha_partido IS NULL ASC')
                ->orderBy('fecha_partido', 'asc')
                ->orderBy('id', 'asc')
                ->take(8)
                ->get();

            $ultimosResultados = (clone $basePartidos)
                ->where('estado', 'FINALIZADO')
                ->orderByDesc('fecha_partido')
                ->orderByDesc('id')
                ->take(8)
                ->get();

            $jornadas = Jornada::withoutGlobalScopes()
                ->with([
                    'partidos' => function ($q) use ($tenant, $relacionesPartido) {
                        $q->withoutGlobalScopes()
                            ->with($relacionesPartido)
                            ->where('tenant_id', $tenant->id)
                            ->orderByRaw('fecha_partido IS NULL ASC')
                            ->orderBy('fecha_partido', 'asc')
                            ->orderBy('id', 'asc');
                    },
                ])
                ->where('tenant_id', $tenant->id)
                ->where('torneo_id', $torneoSeleccionado->id)
                ->when($categoriaIdSeleccionada, fn ($q) => $q->where('categoria_id', $categoriaIdSeleccionada))
                ->orderBy('numero', 'asc')
                ->get();

            $playoffs = $this->playoffService->estadoPlayoffs($torneoSeleccionado, $categoriaIdSeleccionada);

            try {
                $goleadores = collect($this->goleadorService->obtenerGoleadores($torneoSeleccionado->id))
                    ->take(10)
                    ->values()
                    ->all();
            } catch (\Throwable $e) {
                $goleadores = [];
            }
        }

        return Inertia::render('Public/LigaPortal', [
            'tenant'                  => $tenant->only(['id', 'nombre', 'slug', 'logo', 'email', 'telefono', 'direccion', 'provincia', 'canton', 'ciudad']),
            'torneos'                 => $torneos,
            'torneoSeleccionado'      => $torneoSeleccionado,
            'categorias'              => $categorias,
            'categoriaIdSeleccionada' => $categoriaIdSeleccionada ?? '',
            'clasificacion'           => $clasificacion,
            'proximosPartidos'        => $proximosPartidos,
            'ultimosResultados'       => $ultimosResultados,
            'jornadas'                => $jornadas,
            'playoffs'                => $playoffs,
            'goleadores'              => $goleadores,
        ]);
    }
}