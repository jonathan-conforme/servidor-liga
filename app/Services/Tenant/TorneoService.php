<?php

namespace App\Services\Tenant;

use App\Models\Tenant\EquipoTorneo;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Grupo;
use App\Models\Tenant\Torneo;
use App\Models\Tenant\Jornada;
use Illuminate\Support\Facades\DB;

class TorneoService
{
    public function index()
    {
        return Torneo::withCount('equipoTorneos')
            ->latest()
            ->paginate(15);
    }

    public function create(array $data): Torneo
    {
        // El trait BelongsToTenant se encarga del tenant_id si aplica en la creación
        $data['tenant_id'] = auth()->user()->tenant_id;
        $data['estado'] = $data['estado'] ?? 'BORRADOR';

        return DB::transaction(function () use ($data) {
            $this->verificarTorneosActivos((int) $data['tenant_id']);
            $torneo = Torneo::create($data);
            $this->sincronizarGrupos($torneo);

        return $torneo;
         });
    }

    public function update(Torneo $torneo, array $data): Torneo
    {
        return DB::transaction(function () use ($torneo, $data) {
            // Reabrir un torneo finalizado también ocupa cupo
            // (en el gratis ya está contado)
            if ($torneo->estado === 'FINALIZADO' && ($data['estado'] ?? 'FINALIZADO') !== 'FINALIZADO'
                && ! PlanLimitesService::plan((int) $torneo->tenant_id)?->esGratis()) {
                $this->verificarTorneosActivos((int) $torneo->tenant_id);
            }

            $torneo->update($data);
            $this->sincronizarGrupos($torneo->fresh());

            return $torneo;
        });
    }

    private function verificarTorneosActivos(int $tenantId): void
    {
        $gratis = PlanLimitesService::plan($tenantId)?->esGratis();

        PlanLimitesService::verificar(
            $tenantId,
            'max_torneos',
            fn () => PlanLimitesService::torneosUsados($tenantId),
            $gratis ? 'El plan gratis incluye un solo campeonato.' : 'Tu plan permite :max torneo(s) activo(s).',
        );
    }

    public function destroy(Torneo $torneo): void
    {
        $jugado = $torneo->estado === 'FINALIZADO' || Partido::where('torneo_id', $torneo->id)
            ->whereIn('estado', ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES', 'FINALIZADO'])
            ->exists();

        if ($jugado) {
            PlanLimitesService::bloquear('No se puede eliminar un torneo con partidos jugados o ya finalizado.');
        }

        $torneo->delete();
    }

    /**
     * Inscribe equipos en el torneo asignándoles categoría y grupo (opcional)
     */
    public function inscribirEquipos(Torneo $torneo, array $inscripciones): void
    {
        DB::transaction(function () use ($torneo, $inscripciones) {
            foreach ($inscripciones as $registro) {
                EquipoTorneo::updateOrCreate(
                    [
                        'torneo_id'    => $torneo->id,
                        'equipo_id'    => $registro['equipo_id'],
                        'categoria_id' => $registro['categoria_id'],
                    ],
                    [
                        'grupo_id' => $registro['grupo_id'] ?? null,
                    ]
                );
            }
        });
    }

    /**
     * Verifica si el partido recién finalizado completa su jornada y/o toda la temporada,
     * cerrándolos automáticamente a FINALIZADO.
     */
    public function verificarYCerrarTorneo(Partido $partido): void
    {
        // 1. Cerrar la jornada si ya no quedan partidos pendientes en ella
        if ($partido->jornada_id) {
            $pendientesJornada = Partido::where('jornada_id', $partido->jornada_id)
                ->where('estado', '!=', 'FINALIZADO')
                ->exists();

            if (! $pendientesJornada) {
                Jornada::where('id', $partido->jornada_id)
                    ->update(['estado' => 'FINALIZADA']);
            }
        }

        // 2. Verificar si el torneo completo ya terminó
        $torneo = Torneo::find($partido->torneo_id);
        if (! $torneo || $torneo->estado === 'FINALIZADO') {
            return;
        }

        $hayPartidosPendientes = Partido::where('torneo_id', $torneo->id)
            ->where('estado', '!=', 'FINALIZADO')
            ->exists();

        if ($hayPartidosPendientes) {
            return;
        }

        if ($torneo->tipo_competicion === 'LIGA' && (int) ($torneo->clasificados_liga ?? 1) <= 1) {
            $this->cerrarTorneo($torneo);
            return;
        }

        // En torneos con eliminación: cerrar cuando TODAS las categorías con partidos finalizaron su FINAL
        $categoriasConPartidos = Partido::where('torneo_id', $torneo->id)
            ->whereNotNull('categoria_id')
            ->distinct()
            ->pluck('categoria_id');

        $categoriasConFinalTerminada = Partido::where('torneo_id', $torneo->id)
            ->where('fase', 'FINAL')
            ->where('estado', 'FINALIZADO')
            ->whereNotNull('categoria_id')
            ->distinct()
            ->pluck('categoria_id');

        if ($categoriasConPartidos->isNotEmpty() && $categoriasConPartidos->diff($categoriasConFinalTerminada)->isEmpty()) {
            $this->cerrarTorneo($torneo);
        }
    }

    private function cerrarTorneo(Torneo $torneo): void
    {
        $torneo->update([
            'estado'    => 'FINALIZADO',
            'fecha_fin' => $torneo->fecha_fin ?? now()->toDateString(),
        ]);
    }

    /**
     * Crea Grupo A, B, C... según cantidad_grupos y borra los sobrantes.
     * Con fixture generado no toca nada.
     */
    private function sincronizarGrupos(Torneo $torneo): void
    {
        if (Partido::where('torneo_id', $torneo->id)->exists()) {
            return;
        }

        $n = $torneo->tipo_competicion === 'GRUPOS_ELIMINACION'
            ? (int) $torneo->cantidad_grupos
            : 0;

        $existentes = Grupo::where('torneo_id', $torneo->id)->orderBy('id')->get();

        for ($i = $existentes->count(); $i < $n; $i++) {
            Grupo::create([
                'tenant_id' => $torneo->tenant_id,
                'torneo_id' => $torneo->id,
                'nombre'    => 'Grupo ' . chr(65 + $i),
            ]);
        }

        // Los equipos de un grupo borrado quedan sin grupo (nullOnDelete)
        $existentes->slice($n)->each->delete();
    }
}
