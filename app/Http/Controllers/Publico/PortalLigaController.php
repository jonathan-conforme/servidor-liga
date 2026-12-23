<?php

namespace App\Http\Controllers\Publico;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Tenant;
use App\Models\Tenant\Campeon;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Galeria;
use App\Models\Tenant\Jornada;
use App\Models\Tenant\Noticia;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Patrocinador;
use App\Models\Tenant\Torneo;
use App\Models\Tenant\Transferencia;
use App\Services\Tenant\GoleadorService;
use App\Services\Tenant\PlanLimitesService;
use App\Services\Tenant\PlayoffService;
use App\Services\Tenant\TablaPosicionesService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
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
        $ligas = Cache::remember('portal_ligas_directorio', 300, function () {
            return Tenant::where('activo', true)
                ->orderBy('nombre')
                ->get(['id', 'nombre', 'slug', 'logo', 'color_principal', 'provincia', 'canton', 'ciudad']);
        });

        return Inertia::render('Public/LigasIndex', [
            'ligas' => $ligas,
        ]);
    }

    public function show(Request $request, Tenant $tenant)
    {
        abort_unless((bool) $tenant->activo, 404);

        // 1. Resolver primero el torneo y categoría reales para unificar la llave de caché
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
                $catReq = $request->integer('categoria_id');
                $categoriaIdSeleccionada = $categorias->contains('id', $catReq)
                    ? $catReq
                    : $categorias->first()->id;
            }
        }

        // 2. Generar la clave de caché normalizada (sin importar si viene ?torneo_id=7 o vacío)
        $version = Cache::get("portal_liga_ver:{$tenant->id}", 1);
        $tKey = $torneoSeleccionado?->id ?? 0;
        $cKey = $categoriaIdSeleccionada ?? 0;
        $cacheKey = "portal_liga:{$tenant->id}:v{$version}:t{$tKey}:c{$cKey}";

        $props = Cache::remember($cacheKey, 600, function () use ($tenant, $torneos, $torneoSeleccionado, $categorias, $categoriaIdSeleccionada) {
            $clasificacion = [
                'es_grupos' => false,
                'clasificados_por_grupo' => 0,
                'clasificados_liga' => 1,
                'grupos' => [],
            ];
            $proximosPartidos = collect();
            $ultimosResultados = collect();
            $jornadas = collect();
            $playoffs = ['aplica' => false];
            $goleadores = [];

            if ($torneoSeleccionado) {
                $clasificacion = $this->tablaPosicionesService->obtenerClasificacion(
                    $torneoSeleccionado,
                    $categoriaIdSeleccionada
                );

                $relacionesPartido = [
                    'equipoLocal' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'escudo'),
                    'equipoVisitante' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'escudo'),
                    'jornada' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'fase'),
                    'grupo' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre'),
                    'arbitros' => fn ($q) => $q->withoutGlobalScopes()->select('arbitros.id', 'nombres', 'apellidos'),
                    'eventos' => fn ($q) => $q->withoutGlobalScopes()->orderBy('id', 'asc'),
                    'eventos.jugador' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombres', 'apellidos'),
                    'eventos.jugadorIngresa' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombres', 'apellidos'),
                    'eventos.equipo' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre'),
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

            $noticias = Noticia::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->where('publicado', true)
                ->when($torneoSeleccionado, fn ($q) => $q->where('torneo_id', $torneoSeleccionado->id))
                ->orderByDesc('fecha_publicacion')
                ->orderByDesc('created_at')
                ->take(12)
                ->get();

            $galerias = Galeria::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->where('activo', true)
                ->when($torneoSeleccionado, fn ($q) => $q->where('torneo_id', $torneoSeleccionado->id))
                ->with(['fotos' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'galeria_id', 'imagen', 'caption')])
                ->latest()
                ->take(12)
                ->get();

            $campeones = Campeon::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->with([
                    'torneo' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'anio'),
                    'categoria' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre'),
                    'equipo' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'escudo'),
                ])
                ->latest()
                ->get();

            $transferencias = Transferencia::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->where('aprobada', true)
                ->when($torneoSeleccionado, fn ($q) => $q->where('torneo_id', $torneoSeleccionado->id))
                ->with([
                    'jugador' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombres', 'apellidos', 'foto'),
                    'torneo' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre'),
                    'equipoOrigen' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'escudo'),
                    'equipoDestino' => fn ($q) => $q->withoutGlobalScopes()->select('id', 'nombre', 'escudo'),
                ])
                ->orderByDesc('fecha_transferencia')
                ->latest()
                ->take(20)
                ->get();

            $patrocinadores = Patrocinador::withoutGlobalScopes()
                ->where('tenant_id', $tenant->id)
                ->where('activo', true)
                ->orderBy('orden')
                ->orderBy('nombre')
                ->get();

            return [
                'tenant' => $tenant->only(['id', 'nombre', 'slug', 'logo', 'color_principal', 'email', 'telefono', 'direccion', 'provincia', 'canton', 'ciudad']),
                'torneos' => $torneos,
                'torneoSeleccionado' => $torneoSeleccionado,
                'categorias' => $categorias,
                'categoriaIdSeleccionada' => $categoriaIdSeleccionada ?? '',
                'clasificacion' => $clasificacion,
                'proximosPartidos' => $proximosPartidos,
                'ultimosResultados' => $ultimosResultados,
                'jornadas' => $jornadas,
                'playoffs' => $playoffs,
                'goleadores' => $goleadores,
                'noticias' => $noticias,
                'galerias' => $galerias,
                'campeones' => $campeones,
                'transferencias' => $transferencias,
                'patrocinadores' => $patrocinadores,
            ];
        });

        // Fuera de la caché: un cambio de plan se nota al instante
        $plan = PlanLimitesService::plan($tenant->id);

        return Inertia::render('Public/LigaPortal', $props + [
            'notificacionesActivas' => (bool) $plan?->permite_notificaciones,
        ]);
    }
}
