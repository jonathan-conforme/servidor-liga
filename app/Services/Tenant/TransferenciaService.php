<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Transferencia;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class TransferenciaService
{
    public function listarPaginado(int $porPagina = 15): LengthAwarePaginator
    {
        return Transferencia::with([
            'jugador:id,nombres,apellidos',
            'torneo:id,nombre',
            'equipoOrigen:id,nombre,escudo',
            'equipoDestino:id,nombre,escudo',
        ])
            ->where('tenant_id', auth()->user()->tenant_id)
            ->orderByDesc('fecha_transferencia')
            ->latest()
            ->paginate($porPagina);
    }

    public function crear(array $data): Transferencia
    {
        return DB::transaction(function () use ($data) {
            $tenantId = auth()->user()->tenant_id;
            $data['tenant_id'] = $tenantId;

            // Si no indicaron equipo origen, buscamos en qué equipo está inscrito en ese torneo
            if (empty($data['equipo_origen_id'])) {
                $inscripcionActual = DB::table('equipo_torneo_jugador as etj')
                    ->join('equipo_torneo as et', 'et.id', '=', 'etj.equipo_torneo_id')
                    ->where('etj.tenant_id', $tenantId)
                    ->where('etj.jugador_id', $data['jugador_id'])
                    ->where('et.torneo_id', $data['torneo_id'])
                    ->select('et.equipo_id')
                    ->first();

                if ($inscripcionActual) {
                    $data['equipo_origen_id'] = $inscripcionActual->equipo_id;
                }
            }

            $transferencia = Transferencia::create($data);

            if ($transferencia->aprobada && $transferencia->equipo_destino_id) {
                $this->ejecutarMovimientoEnPlantilla($transferencia);
            }

            return $transferencia;
        });
    }

    public function actualizar(Transferencia $transferencia, array $data): Transferencia
    {
        return DB::transaction(function () use ($transferencia, $data) {
            $estabaAprobada = $transferencia->aprobada;
            $transferencia->update($data);

            if ($transferencia->aprobada && $transferencia->equipo_destino_id) {
                if (!$estabaAprobada || $transferencia->wasChanged('equipo_destino_id')) {
                    $this->ejecutarMovimientoEnPlantilla($transferencia);
                }
            }

            return $transferencia;
        });
    }

    public function eliminar(Transferencia $transferencia): void
    {
        $transferencia->delete();
    }

    /**
     * Mueve al jugador en `equipo_torneo_jugador` hacia la inscripción del equipo destino en el torneo.
     */
    private function ejecutarMovimientoEnPlantilla(Transferencia $transferencia): void
    {
        $tenantId = $transferencia->tenant_id;

        // 1. Buscar la inscripción actual del jugador en ese torneo (para conservar dorsal y eliminarla)
        $registroOrigen = DB::table('equipo_torneo_jugador as etj')
            ->join('equipo_torneo as et', 'et.id', '=', 'etj.equipo_torneo_id')
            ->where('etj.tenant_id', $tenantId)
            ->where('etj.jugador_id', $transferencia->jugador_id)
            ->where('et.torneo_id', $transferencia->torneo_id)
            ->select('etj.id', 'etj.numero_camiseta', 'et.categoria_id')
            ->first();

        // 2. Buscar la inscripción (equipo_torneo) del equipo destino en ese torneo
        $equipoTorneoDestino = DB::table('equipo_torneo')
            ->where('tenant_id', $tenantId)
            ->where('torneo_id', $transferencia->torneo_id)
            ->where('equipo_id', $transferencia->equipo_destino_id)
            ->when($registroOrigen?->categoria_id, fn ($q, $catId) => $q->where('categoria_id', $catId))
            ->first();

        if (!$equipoTorneoDestino) {
            return; // El equipo destino aún no está inscrito en ese torneo
        }

        // 3. Eliminar fichaje anterior en ese torneo si existía
        if ($registroOrigen) {
            DB::table('equipo_torneo_jugador')->where('id', $registroOrigen->id)->delete();
        }

        // 4. Insertar (o ignorar si ya existía) en la plantilla del equipo destino
        $yaExiste = DB::table('equipo_torneo_jugador')
            ->where('equipo_torneo_id', $equipoTorneoDestino->id)
            ->where('jugador_id', $transferencia->jugador_id)
            ->exists();

        if (!$yaExiste) {
            DB::table('equipo_torneo_jugador')->insert([
                'tenant_id' => $tenantId,
                'equipo_torneo_id' => $equipoTorneoDestino->id,
                'jugador_id' => $transferencia->jugador_id,
                'numero_camiseta' => $registroOrigen?->numero_camiseta,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
