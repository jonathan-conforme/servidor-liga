<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Equipo;
use App\Models\Tenant\Jornada;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Torneo;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PlayoffService
{
    public const FASES_PLAYOFF = ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'];

    private const META_FASES = [
        'OCTAVOS'   => ['equipos' => 16, 'etiqueta' => 'Octavos de Final', 'siguiente' => 'CUARTOS'],
        'CUARTOS'   => ['equipos' => 8,  'etiqueta' => 'Cuartos de Final', 'siguiente' => 'SEMIFINAL'],
        'SEMIFINAL' => ['equipos' => 4,  'etiqueta' => 'Semifinales',      'siguiente' => 'FINAL'],
        'FINAL'     => ['equipos' => 2,  'etiqueta' => 'Final',            'siguiente' => null],
    ];

    public function __construct(
        protected TablaPosicionesService $tablaService
    ) {}

    public function estadoPlayoffs(Torneo $torneo, ?int $categoriaId = null): array
    {
        $esLigaConPlayoffs = $torneo->tipo_competicion === 'LIGA' && (int) ($torneo->clasificados_liga ?? 1) > 1;

        if ($torneo->tipo_competicion !== 'GRUPOS_ELIMINACION' && ! $esLigaConPlayoffs) {
            return ['aplica' => false];
        }

        $partidosPlayoff = Partido::with(['equipoLocal', 'equipoVisitante'])
            ->where('torneo_id', $torneo->id)
            ->whereIn('fase', self::FASES_PLAYOFF)
            ->when($categoriaId, fn ($q) => $q->where('categoria_id', $categoriaId))
            ->get();

        // Si aún no hay play-offs, verificar que la fase inicial exista y haya finalizado
        if ($partidosPlayoff->isEmpty()) {
            $inicialStats = Partido::where('torneo_id', $torneo->id)
                ->when($categoriaId, fn ($q) => $q->where('categoria_id', $categoriaId))
                ->when(
                    $torneo->tipo_competicion === 'GRUPOS_ELIMINACION',
                    fn ($q) => $q->where('fase', 'GRUPOS'),
                    fn ($q) => $q->where(fn ($sub) => $sub->where('fase', 'REGULAR')->orWhereNull('fase'))
                )
                ->selectRaw("COUNT(*) as total, SUM(CASE WHEN estado != 'FINALIZADO' THEN 1 ELSE 0 END) as pendientes")
                ->first();

            if ((int) $inicialStats->total === 0) {
                return [
                    'aplica'        => true,
                    'puede_generar' => false,
                    'motivo'        => 'Aún no se ha generado el fixture de la fase inicial.',
                ];
            }

            if ((int) $inicialStats->pendientes > 0) {
                return [
                    'aplica'        => true,
                    'puede_generar' => false,
                    'motivo'        => "Faltan {$inicialStats->pendientes} partido(s) de la fase inicial por finalizar.",
                ];
            }

            $clasificacion = $this->tablaService->obtenerClasificacion($torneo, $categoriaId);

            if ($torneo->tipo_competicion === 'LIGA') {
                $totalClasificados = (int) $torneo->clasificados_liga;
                $faseSiguiente     = $this->fasePorCantidadEquipos($totalClasificados);

                if (! $faseSiguiente) {
                    return [
                        'aplica'        => true,
                        'puede_generar' => false,
                        'motivo'        => "La cantidad de clasificados ({$totalClasificados}) no forma una llave válida (2, 4, 8 o 16).",
                    ];
                }

                $tablaGeneral = collect($clasificacion['grupos'][0]['tabla'] ?? [])->values();
                [$llavesSugeridas, $alertas] = $this->construirLlavesDesdeTablaGeneral($tablaGeneral, $totalClasificados);
            } else {
                $grupos            = $clasificacion['grupos'] ?? [];
                $porGrupo          = (int) $torneo->clasificados_por_grupo;
                $totalClasificados = count($grupos) * $porGrupo;
                $faseSiguiente     = $this->fasePorCantidadEquipos($totalClasificados);

                if (! $faseSiguiente) {
                    return [
                        'aplica'        => true,
                        'puede_generar' => false,
                        'motivo'        => "La cantidad de clasificados ({$totalClasificados}) no forma una llave válida (2, 4, 8 o 16).",
                    ];
                }

                [$llavesSugeridas, $alertas] = $this->construirLlavesDesdeGrupos($grupos, $porGrupo);
            }

            return $this->respuestaSiguienteRonda($torneo, $categoriaId, $faseSiguiente, $llavesSugeridas, $alertas);
        }

        // Ya existen fases eliminatorias -> determinar la más avanzada
        $faseActual         = collect(self::FASES_PLAYOFF)->reverse()->first(fn ($f) => $partidosPlayoff->contains('fase', $f));
        $partidosFaseActual = $partidosPlayoff->where('fase', $faseActual);
        $pendientesFase     = $partidosFaseActual->where('estado', '!=', 'FINALIZADO')->count();

        if ($pendientesFase > 0) {
            return [
                'aplica'         => true,
                'puede_generar'  => false,
                'puede_deshacer' => $partidosFaseActual->every(fn ($p) => $this->partidoSinIniciar($p)),
                'fase_actual'    => $faseActual,
                'fase_label'     => $this->etiquetaFase($faseActual),
                'motivo'         => "En curso: {$this->etiquetaFase($faseActual)} ({$pendientesFase} partido(s) pendiente(s)).",
            ];
        }

        if ($faseActual === 'FINAL') {
            return [
                'aplica'         => true,
                'puede_generar'  => false,
                'puede_deshacer' => false,
                'finalizado'     => true,
                'motivo'         => 'Play-offs finalizados.',
            ];
        }

        $faseSiguiente = self::META_FASES[$faseActual]['siguiente'];
        [$llavesSugeridas, $alertas] = $this->construirLlavesDesdeRondaAnterior($torneo, $partidosFaseActual);

        return $this->respuestaSiguienteRonda($torneo, $categoriaId, $faseSiguiente, $llavesSugeridas, $alertas);
    }

    public function generarRonda(int $torneoId, string $fase, array $llaves, ?int $categoriaId = null): int
    {
        if (! isset(self::META_FASES[$fase])) {
            throw ValidationException::withMessages(['playoffs' => 'Fase eliminatoria no válida.']);
        }

        return DB::transaction(function () use ($torneoId, $fase, $llaves, $categoriaId) {
            $torneo = Torneo::lockForUpdate()->findOrFail($torneoId);

            $yaExiste = Partido::where('torneo_id', $torneoId)
                ->where('fase', $fase)
                ->when($categoriaId, fn ($q) => $q->where('categoria_id', $categoriaId))
                ->exists();

            if ($yaExiste) {
                throw ValidationException::withMessages([
                    'playoffs' => "La fase {$this->etiquetaFase($fase)} ya fue generada.",
                ]);
            }

            $equiposUsados = [];
            foreach ($llaves as $idx => $llave) {
                $local     = (int) ($llave['equipo_local_id'] ?? 0);
                $visitante = (int) ($llave['equipo_visitante_id'] ?? 0);
                $numLlave  = $idx + 1;

                if (! $local || ! $visitante) {
                    throw ValidationException::withMessages([
                        'playoffs' => "Debes seleccionar ambos equipos en la Llave {$numLlave}.",
                    ]);
                }

                if ($local === $visitante) {
                    throw ValidationException::withMessages([
                        'playoffs' => "Un equipo no puede enfrentarse a sí mismo (Llave {$numLlave}).",
                    ]);
                }

                if (isset($equiposUsados[$local]) || isset($equiposUsados[$visitante])) {
                    throw ValidationException::withMessages([
                        'playoffs' => 'Un mismo equipo no puede estar asignado en dos llaves a la vez.',
                    ]);
                }

                $equiposUsados[$local]     = true;
                $equiposUsados[$visitante] = true;
            }

            $esIdaVuelta  = $this->esIdaVuelta($torneo, $fase);
            $ultimoNumero = (int) Jornada::where('torneo_id', $torneoId)
                ->when($categoriaId, fn ($q) => $q->where('categoria_id', $categoriaId))
                ->max('numero');

            $etiqueta = $this->etiquetaFase($fase);

            $jornadaIda = Jornada::create([
                'torneo_id'    => $torneoId,
                'categoria_id' => $categoriaId,
                'numero'       => $ultimoNumero + 1,
                'fase'         => $fase,
                'nombre'       => $esIdaVuelta ? "{$etiqueta} - Ida" : $etiqueta,
                'estado'       => 'PROGRAMADA',
            ]);

            $jornadaVuelta = $esIdaVuelta
                ? Jornada::create([
                    'torneo_id'    => $torneoId,
                    'categoria_id' => $categoriaId,
                    'numero'       => $ultimoNumero + 2,
                    'fase'         => $fase,
                    'nombre'       => "{$etiqueta} - Vuelta",
                    'estado'       => 'PROGRAMADA',
                ])
                : null;

            $total = 0;
            foreach ($llaves as $idx => $llave) {
                $numLlave  = $idx + 1;
                $local     = (int) $llave['equipo_local_id'];
                $visitante = (int) $llave['equipo_visitante_id'];

                Partido::create([
                    'torneo_id'           => $torneoId,
                    'jornada_id'          => $jornadaIda->id,
                    'categoria_id'        => $categoriaId,
                    'fase'                => $fase,
                    'llave'               => $numLlave,
                    'equipo_local_id'     => $local,
                    'equipo_visitante_id' => $visitante,
                    'estado'              => 'PROGRAMADO',
                ]);
                $total++;

                if ($jornadaVuelta) {
                    Partido::create([
                        'torneo_id'           => $torneoId,
                        'jornada_id'          => $jornadaVuelta->id,
                        'categoria_id'        => $categoriaId,
                        'fase'                => $fase,
                        'llave'               => $numLlave,
                        'equipo_local_id'     => $visitante,
                        'equipo_visitante_id' => $local,
                        'estado'              => 'PROGRAMADO',
                    ]);
                    $total++;
                }
            }

            $torneo->update(['estado' => 'EN_CURSO']);

            return $total;
        });
    }

    public function deshacerUltimaRonda(int $torneoId, ?int $categoriaId = null): void
    {
        DB::transaction(function () use ($torneoId, $categoriaId) {
            $partidos = Partido::where('torneo_id', $torneoId)
                ->whereIn('fase', self::FASES_PLAYOFF)
                ->when($categoriaId, fn ($q) => $q->where('categoria_id', $categoriaId))
                ->get();

            if ($partidos->isEmpty()) {
                return;
            }

            $faseActual = collect(self::FASES_PLAYOFF)->reverse()->first(fn ($f) => $partidos->contains('fase', $f));
            $deFase     = $partidos->where('fase', $faseActual);

            if ($deFase->contains(fn ($p) => ! $this->partidoSinIniciar($p))) {
                throw ValidationException::withMessages([
                    'playoffs' => 'No se puede deshacer: esta fase ya tiene partidos iniciados o con marcador.',
                ]);
            }

            Partido::whereIn('id', $deFase->pluck('id'))->delete();
            Jornada::whereIn('id', $deFase->pluck('jornada_id')->unique())->delete();
        });
    }

    private function respuestaSiguienteRonda(
        Torneo $torneo,
        ?int $categoriaId,
        string $faseSiguiente,
        array $llavesSugeridas,
        array $alertas
    ): array {
        $equiposDisponibles = Equipo::whereIn('id', function ($q) use ($torneo, $categoriaId) {
            $q->select('equipo_id')
                ->from('equipo_torneo')
                ->where('torneo_id', $torneo->id)
                ->when($categoriaId, fn ($sub) => $sub->where('categoria_id', $categoriaId));
        })
            ->orderBy('nombre')
            ->get(['id', 'nombre']);

        return [
            'aplica'              => true,
            'puede_generar'       => true,
            'puede_deshacer'      => false,
            'fase_siguiente'      => $faseSiguiente,
            'fase_label'          => $this->etiquetaFase($faseSiguiente),
            'es_ida_vuelta'       => $this->esIdaVuelta($torneo, $faseSiguiente),
            'llaves_sugeridas'    => $llavesSugeridas,
            'alertas'             => $alertas,
            'equipos_disponibles' => $equiposDisponibles,
        ];
    }

    private function construirLlavesDesdeGrupos(array $grupos, int $porGrupo): array
    {
        $alertas = [];

        foreach ($grupos as $g) {
            $tabla   = collect($g['tabla'] ?? [])->values();
            $alertas = array_merge($alertas, $this->detectarAlertasEmpate($tabla, $porGrupo, "{$g['nombre']}: "));
        }

        $llaves    = [];
        $numGrupos = count($grupos);

        if ($numGrupos === 2) {
            $tA = collect($grupos[0]['tabla'] ?? [])->values();
            $tB = collect($grupos[1]['tabla'] ?? [])->values();
            $nA = $grupos[0]['nombre'];
            $nB = $grupos[1]['nombre'];

            $parejas = $porGrupo === 4
                ? [
                    [$tA[0] ?? null, "1° {$nA}", $tB[3] ?? null, "4° {$nB}"],
                    [$tB[1] ?? null, "2° {$nB}", $tA[2] ?? null, "3° {$nA}"],
                    [$tB[0] ?? null, "1° {$nB}", $tA[3] ?? null, "4° {$nA}"],
                    [$tA[1] ?? null, "2° {$nA}", $tB[2] ?? null, "3° {$nB}"],
                ]
                : collect(range(0, $porGrupo - 1))->map(function ($p) use ($porGrupo, $tA, $tB, $nA, $nB) {
                    $rivalIdx = $porGrupo - 1 - $p;
                    [$g1, $nom1, $g2, $nom2] = $p % 2 === 0 ? [$tA, $nA, $tB, $nB] : [$tB, $nB, $tA, $nA];

                    return [$g1[$p] ?? null, ($p + 1)."° {$nom1}", $g2[$rivalIdx] ?? null, ($rivalIdx + 1)."° {$nom2}"];
                })->all();

            foreach ($parejas as $idx => [$eq1, $tag1, $eq2, $tag2]) {
                $llaves[] = $this->formatearLlave($idx + 1, $tag1, $tag2, $eq1['equipo_id'] ?? '', $eq2['equipo_id'] ?? '');
            }

            return [$llaves, $alertas];
        }

        $numLlave = 1;
        for ($g = 0; $g < $numGrupos; $g += 2) {
            $t1 = collect($grupos[$g]['tabla'] ?? [])->values();
            $t2 = collect($grupos[$g + 1]['tabla'] ?? [])->values();
            $n1 = $grupos[$g]['nombre'];
            $n2 = $grupos[$g + 1]['nombre'] ?? '';

            for ($p = 0; $p < $porGrupo; $p++) {
                $rivalIdx = $porGrupo - 1 - $p;
                $llaves[] = $this->formatearLlave(
                    $numLlave++,
                    ($p + 1)."° {$n1}",
                    ($rivalIdx + 1)."° {$n2}",
                    $t1[$p]['equipo_id'] ?? '',
                    $t2[$rivalIdx]['equipo_id'] ?? ''
                );
            }
        }

        return [$llaves, $alertas];
    }

    private function construirLlavesDesdeTablaGeneral(Collection $tabla, int $cantidad): array
    {
        $alertas = $this->detectarAlertasEmpate($tabla, $cantidad);

        $ordenIndices = match ($cantidad) {
            2       => [[0, 1]],
            4       => [[0, 3], [1, 2]],
            8       => [[0, 7], [3, 4], [1, 6], [2, 5]],
            16      => [[0, 15], [7, 8], [3, 12], [4, 11], [1, 14], [6, 9], [2, 13], [5, 10]],
            default => [],
        };

        $llaves = [];
        foreach ($ordenIndices as $idx => [$i1, $i2]) {
            $llaves[] = $this->formatearLlave(
                $idx + 1,
                ($i1 + 1).'° Tabla General',
                ($i2 + 1).'° Tabla General',
                $tabla[$i1]['equipo_id'] ?? '',
                $tabla[$i2]['equipo_id'] ?? ''
            );
        }

        return [$llaves, $alertas];
    }

    private function detectarAlertasEmpate(Collection $tabla, int $corte, string $prefijo = ''): array
    {
        $alertas = [];

        if ($tabla->count() > $corte && $this->mismosNumeros($tabla[$corte - 1], $tabla[$corte])) {
            $alertas[] = "{$prefijo}Empate exacto en el puesto #{$corte} entre {$tabla[$corte - 1]['nombre']} y {$tabla[$corte]['nombre']}. Verifica el clasificado.";
        }

        for ($i = 0; $i < min($corte - 1, $tabla->count() - 1); $i++) {
            if ($this->mismosNumeros($tabla[$i], $tabla[$i + 1])) {
                $alertas[] = "{$prefijo}{$tabla[$i]['nombre']} (#".($i + 1).") y {$tabla[$i + 1]['nombre']} (#".($i + 2).') empatan en puntos y goles.';
            }
        }

        return $alertas;
    }

    private function mismosNumeros(array $a, array $b): bool
    {
        return $a['pts'] === $b['pts'] && $a['dg'] === $b['dg'] && $a['gf'] === $b['gf'];
    }

    private function construirLlavesDesdeRondaAnterior(Torneo $torneo, Collection $partidosFase): array
    {
        $alertas   = [];
        $porLlave  = $partidosFase->sortBy('id')->groupBy('llave')->sortKeys();
        $ganadores = [];

        foreach ($porLlave as $numLlave => $encuentros) {
            $primero = $encuentros->first();
            $ultimo  = $encuentros->last();

            $eqA  = $primero->equipo_local_id;
            $eqB  = $primero->equipo_visitante_id;
            $nomA = $primero->equipoLocal?->nombre ?? "Equipo #{$eqA}";
            $nomB = $primero->equipoVisitante?->nombre ?? "Equipo #{$eqB}";

            $golesA  = 0;
            $golesB  = 0;
            $visitaA = 0;
            $visitaB = 0;

            foreach ($encuentros as $p) {
                if ($p->equipo_local_id === $eqA) {
                    $golesA  += (int) $p->goles_local;
                    $golesB  += (int) $p->goles_visitante;
                    $visitaB += (int) $p->goles_visitante;
                } else {
                    $golesB  += (int) $p->goles_local;
                    $golesA  += (int) $p->goles_visitante;
                    $visitaA += (int) $p->goles_visitante;
                }
            }

            if ($golesA !== $golesB) {
                $ganadorId = $golesA > $golesB ? $eqA : $eqB;
            } elseif ($torneo->gol_visitante && $encuentros->count() > 1 && $visitaA !== $visitaB) {
                $ganadorId = $visitaA > $visitaB ? $eqA : $eqB;
            } elseif ($ultimo->penales_local !== null && $ultimo->penales_visitante !== null && $ultimo->penales_local !== $ultimo->penales_visitante) {
                $ganadorId = $ultimo->equipo_local_id === $eqA
                    ? ($ultimo->penales_local > $ultimo->penales_visitante ? $eqA : $eqB)
                    : ($ultimo->penales_visitante > $ultimo->penales_local ? $eqA : $eqB);
            } else {
                $ganadorId = $eqA;
                $alertas[] = "Llave {$numLlave} ({$nomA} vs {$nomB}) terminó empatada ({$golesA}-{$golesB}) sin definición por penales. Confirma el ganador manualmente.";
            }

            $ganadores[] = ['llave' => $numLlave, 'equipo_id' => $ganadorId];
        }

        $llaves = [];
        for ($i = 0, $idxLlave = 1; $i < count($ganadores); $i += 2, $idxLlave++) {
            $g1 = $ganadores[$i] ?? null;
            $g2 = $ganadores[$i + 1] ?? null;

            $llaves[] = $this->formatearLlave(
                $idxLlave,
                $g1 ? "Ganador Llave {$g1['llave']}" : 'Por definir',
                $g2 ? "Ganador Llave {$g2['llave']}" : 'Por definir',
                $g1['equipo_id'] ?? '',
                $g2['equipo_id'] ?? ''
            );
        }

        return [$llaves, $alertas];
    }

    private function formatearLlave(int $num, string $tagLocal, string $tagVisitante, int|string $idLocal, int|string $idVisitante): array
    {
        return [
            'llave'               => $num,
            'etiqueta_local'      => $tagLocal,
            'etiqueta_visitante'  => $tagVisitante,
            'equipo_local_id'     => $idLocal,
            'equipo_visitante_id' => $idVisitante,
        ];
    }

    private function partidoSinIniciar(Partido $p): bool
    {
        return $p->estado === 'PROGRAMADO' && $p->goles_local === null && $p->goles_visitante === null;
    }

    private function esIdaVuelta(Torneo $torneo, string $fase): bool
    {
        return $fase === 'FINAL' ? (bool) $torneo->final_ida_vuelta : (bool) $torneo->ida_vuelta;
    }

    private function fasePorCantidadEquipos(int $n): ?string
    {
        foreach (self::META_FASES as $fase => $meta) {
            if ($meta['equipos'] === $n) {
                return $fase;
            }
        }

        return null;
    }

    private function etiquetaFase(string $fase): string
    {
        return self::META_FASES[$fase]['etiqueta'] ?? $fase;
    }
}
