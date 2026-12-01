<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\Partido\UpdatePartidoRequest;
use App\Models\Tenant\Arbitro;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\EquipoTorneo;
use App\Models\Tenant\Jornada;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Torneo;
use App\Services\Tenant\FixtureService;
use App\Services\Tenant\PlayoffService;
use Illuminate\Http\Request;
use App\Services\Tenant\TorneoService;
use Inertia\Inertia;

class PartidoController extends Controller
{
    public function __construct(
        protected FixtureService $fixtureService,
        protected PlayoffService $playoffService,
        protected TorneoService $torneoService
    ) {}

    public function index(Request $request)
    {
        $torneos = Torneo::orderBy('created_at', 'desc')->get();
        $torneoId = $request->input('torneo_id');
        $torneoSeleccionado = $torneoId ? Torneo::find($torneoId) : $torneos->first();
        $jornadas = collect();
        $jornadasConPartidos = collect();
        $categorias = collect();
        $jornadaIdSeleccionada = 'todas';
        $categorias = collect();
        $categoriaIdSeleccionada = null;

        if ($torneoSeleccionado) {
            $categorias = Categoria::whereIn('id', function ($q) use ($torneoSeleccionado) {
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
            // 1. Listado ligero de jornadas para llenar el selector (Select) en la vista
            $jornadas = Jornada::where('torneo_id', $torneoSeleccionado->id)
                ->when($categoriaIdSeleccionada, fn ($q) => $q->where('categoria_id', $categoriaIdSeleccionada))
                ->orderBy('numero', 'asc')
                ->get(['id', 'numero', 'nombre', 'estado']);

            // 2. Detectar qué jornada mostrar (desde la URL o la primera pendiente por defecto)
            $reqJornada = $request->input('jornada_id');

            if ($reqJornada === 'todas') {
                $jornadaIdSeleccionada = 'todas';
            } elseif ($reqJornada && $jornadas->contains('id', (int) $reqJornada)) {
                $jornadaIdSeleccionada = (int) $reqJornada;
            } else {
                $jornadaActual = $jornadas->firstWhere('estado', '!=', 'FINALIZADA') ?? $jornadas->last();
                $jornadaIdSeleccionada = $jornadaActual?->id ?? 'todas';
            }
            // 3. Cargar SOLO la jornada filtrada (o todas) con sus partidos ordenados por hora
            $jornadasConPartidos = Jornada::with([
                'partidos' => function ($query) {
                    $query->with(['equipoLocal', 'equipoVisitante', 'arbitros', 'grupo', 'categoria'])
                        ->orderByRaw('fecha_partido IS NULL ASC') // Manda los partidos sin hora al final
                        ->orderBy('fecha_partido', 'asc')        // Ordena del más temprano al más tarde
                        ->orderBy('id', 'asc');                  // Desempate si dos partidos son a la misma hora
                },
            ])
                ->where('torneo_id', $torneoSeleccionado->id)
                ->when($categoriaIdSeleccionada, fn ($q) => $q->where('categoria_id', $categoriaIdSeleccionada))
                ->when($jornadaIdSeleccionada !== 'todas', fn ($q) => $q->where('id', $jornadaIdSeleccionada))
                ->orderBy('numero', 'asc')
                ->get();

            $idsInscritos = EquipoTorneo::where('torneo_id', $torneoSeleccionado->id)
                ->when($categoriaIdSeleccionada, fn ($q) => $q->where('categoria_id', $categoriaIdSeleccionada))
                ->pluck('equipo_id');

            $inscritos = Equipo::whereIn('id', $idsInscritos)->get();

            $jornadasConPartidos->each(function ($jornada) use ($inscritos) {
                if (! in_array($jornada->fase, ['REGULAR', 'GRUPOS'], true)) {
                    $jornada->setAttribute('descansan', []);
                    return;
                }

                $juegan = $jornada->partidos
                    ->flatMap(fn ($p) => [$p->equipo_local_id, $p->equipo_visitante_id]);

                $jornada->setAttribute(
                    'descansan',
                    $inscritos
                        ->reject(fn ($e) => $juegan->contains($e->id))
                        ->map(fn ($e) => ['id' => $e->id, 'nombre' => $e->nombre])
                        ->values()
                );
            });
        }

        $fixture = $torneoSeleccionado
            ? $this->fixtureService->estadoFixture($torneoSeleccionado->id)
            : ['existe' => false, 'bloqueado' => false];

        $playoffs = $torneoSeleccionado
            ? $this->playoffService->estadoPlayoffs($torneoSeleccionado, $categoriaIdSeleccionada)
            : ['aplica' => false];

        return Inertia::render('Tenant/Partidos/Index', [
            'torneos'                    => $torneos,
            'torneoSeleccionado'         => $torneoSeleccionado,
            'categorias'                 => $categorias,
            'categoriaIdSeleccionada'    => $categoriaIdSeleccionada ?? '',
            'jornadas'                   => $jornadas,
            'jornadaIdSeleccionada'      => $jornadaIdSeleccionada,
            'jornadasConPartidos'        => $jornadasConPartidos,
            'fixture'                    => $fixture,
            'playoffs'                   => $playoffs,
            'arbitros'                   => Arbitro::where('activo', true)
                ->orderBy('apellidos')
                ->get(['id', 'nombres', 'apellidos']),
        ]);
    }

    public function generarFixture(Request $request)
    {
        $data = $request->validate([
            'torneo_id' => ['required', 'integer', 'exists:torneos,id'],
            'regenerar' => ['sometimes', 'boolean'],
        ]);

        $total = $this->fixtureService->generarFixture(
            $data['torneo_id'],
            (bool) ($data['regenerar'] ?? false)
        );

        return back()->with('success', "¡Fixture generado con éxito! Se programaron {$total} partidos.");
    }

    public function generarPlayoffs(Request $request)
    {
        $data = $request->validate([
            'torneo_id' => ['required', 'integer', 'exists:torneos,id'],
            'categoria_id' => ['nullable', 'integer', 'exists:categorias,id'],
            'fase' => ['required', 'string', 'in:OCTAVOS,CUARTOS,SEMIFINAL,FINAL'],
            'llaves' => ['required', 'array', 'min:1'],
            'llaves.*.equipo_local_id' => ['required', 'integer', 'exists:equipos,id'],
            'llaves.*.equipo_visitante_id' => ['required', 'integer', 'exists:equipos,id'],
        ]);

        $total = $this->playoffService->generarRonda(
            $data['torneo_id'],
            $data['fase'],
            $data['llaves'],
            $data['categoria_id'] ?? null
        );

        return back()->with('success', "¡Fase eliminatoria generada! Se crearon {$total} partido(s).");
    }

    public function deshacerPlayoffs(Request $request)
    {
        $data = $request->validate([
            'torneo_id' => ['required', 'integer', 'exists:torneos,id'],
            'categoria_id' => ['nullable', 'integer', 'exists:categorias,id'],
        ]);

        $this->playoffService->deshacerUltimaRonda(
            $data['torneo_id'],
            $data['categoria_id'] ?? null
        );

        return back()->with('info', 'La última fase de Play-offs fue eliminada.');
    }

    public function update(UpdatePartidoRequest $request, Partido $partido)
    {
        $partido->update($request->validated());

        if ($partido->estado === 'FINALIZADO') {
            $this->torneoService->verificarYCerrarTorneo($partido);
        }

        return back()->with('success', 'Partido actualizado correctamente.');
    }
}
