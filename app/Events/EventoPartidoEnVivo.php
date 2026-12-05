<?php

namespace App\Events;

use App\Models\Tenant\Partido;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class EventoPartidoEnVivo implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public int $tenantId;

    public array $notificacion;

    public function __construct(Partido $partido, string $tipoEvento, ?string $descripcion = null)
    {
        $partido->loadMissing([
            'equipoLocal:id,nombre',
            'equipoVisitante:id,nombre',
            'torneo:id,nombre',
        ]);

        $this->tenantId = (int) $partido->tenant_id;

        $local = $partido->equipoLocal?->nombre ?? 'Local';
        $visita = $partido->equipoVisitante?->nombre ?? 'Visitante';
        $marcador = "{$local} {$partido->goles_local} - {$partido->goles_visitante} {$visita}";
        $cantidadInicios = $partido->eventos()->withoutGlobalScopes()->where('tipo', 'INICIO')->count();
        $textoInicio = $cantidadInicios > 1 ? '¡Arrancó el 2do tiempo!' : '¡Arrancó el partido!';

        [$titulo, $cuerpoDefault, $notificar] = match ($tipoEvento) {
            'INICIO' => [
                "⏱️ {$textoInicio}",
                "{$local} vs {$visita} • {$partido->torneo?->nombre}",
                true,
            ],
            'GOL' => [
                "⚽ ¡GOOOOL! ({$marcador})",
                $descripcion ?: "Anotación en {$local} vs {$visita}",
                true,
            ],
            'AUTOGOL' => [
                "⚽ ¡Autogol! ({$marcador})",
                $descripcion ?: "Marcador actualizado: {$marcador}",
                true,
            ],
            'PENAL_ANOTADO' => [
                "⚽ ¡Penal anotado! ({$marcador})",
                $descripcion ?: $marcador,
                true,
            ],
            'ROJA' => [
                "🟥 Tarjeta Roja ({$marcador})",
                $descripcion ?: "Expulsión en {$local} vs {$visita}",
                true,
            ],
            'AMARILLA' => [
                "🟨 Tarjeta Amarilla ({$marcador})",
                $descripcion ?: "Amonestación en {$local} vs {$visita}",
                true,
            ],

            'ENTRETIEMPO' => [
                "⏸️ Entretiempo: {$marcador}",
                "Descanso en {$partido->torneo?->nombre}",
                true,
            ],
            'FIN', 'FINALIZADO' => [
                "🏁 Final del partido: {$marcador}",
                "Resultado oficial • {$partido->torneo?->nombre}",
                true,
            ],
            default => [
                "Actualización: {$marcador}",
                $descripcion ?: $marcador,
                true,
            ],
        };

        $this->notificacion = [
            'id' => uniqid('ev_', true),
            'partido_id' => $partido->id,
            'tipo' => $tipoEvento,
            'titulo' => $titulo,
            'cuerpo' => $cuerpoDefault,
            'notificar' => $notificar,
            'timestamp' => now()->toISOString(),
            // Datos instantáneos para sincronizar la tarjeta sin retraso
            'partido' => [
                'id' => $partido->id,
                'estado' => $partido->estado,
                'goles_local' => (int) $partido->goles_local,
                'goles_visitante' => (int) $partido->goles_visitante,
                'penales_local' => $partido->penales_local,
                'penales_visitante' => $partido->penales_visitante,
                'eventos' => $partido->eventos,
            ],
        ];
    }

    public function broadcastOn(): array
    {
        return [
            new Channel("liga.{$this->tenantId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'EventoPartidoEnVivo';
    }
}
