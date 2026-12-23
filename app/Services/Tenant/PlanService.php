<?php

namespace App\Services\Tenant;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\EquipoTorneo;
use App\Models\Tenant\EquipoTorneoJugador;
use App\Models\Tenant\Jugador;
use App\Models\Tenant\Torneo;

/** Datos de la vista "Mi plan" de una liga. */
class PlanService
{
    public function __construct(private readonly UsuarioService $usuarios) {}

    public function resumen(int $tenantId): array
    {
        // La vigente; si no hay, la última que tuvo (para mostrar por qué está bloqueada)
        $vigente = Suscripcion::vigente()->with('plan')->where('tenant_id', $tenantId)
            ->latest('fecha_fin')->latest('id')->first();
        $suscripcion = $vigente ?? Suscripcion::with('plan')->where('tenant_id', $tenantId)
            ->latest('fecha_fin')->latest('id')->first();
        $plan = $suscripcion?->plan;

        return [
            'suscripcion' => $suscripcion ? [
                'vigente' => $vigente !== null,
                'estado' => $suscripcion->estado,
                'fecha_inicio' => $suscripcion->fecha_inicio?->toDateString(),
                'fecha_fin' => $suscripcion->fecha_fin?->toDateString(),
                'dias_restantes' => $vigente
                    ? (int) now()->startOfDay()->diffInDays($suscripcion->fecha_fin->copy()->startOfDay())
                    : 0,
            ] : null,
            'plan' => $plan,
            'consumo' => $plan ? $this->consumo($tenantId, $plan) : [],
            'torneos' => $plan ? $this->torneosActivos($tenantId) : [],
            'planes' => Plan::where('activo', true)->orderBy('precio')->get(),
        ];
    }

    private function consumo(int $tenantId, Plan $plan): array
    {
        return [
            ['nombre' => $plan->esGratis() ? 'Campeonatos' : 'Torneos activos', 'usados' => PlanLimitesService::torneosUsados($tenantId), 'limite' => $plan->max_torneos],
            ['nombre' => 'Categorías', 'usados' => Categoria::where('tenant_id', $tenantId)->count(), 'limite' => $plan->max_categorias],
            ['nombre' => 'Equipos', 'usados' => Equipo::where('tenant_id', $tenantId)->count(), 'limite' => $plan->max_equipos],
            ['nombre' => 'Jugadores', 'usados' => Jugador::where('tenant_id', $tenantId)->count(), 'limite' => $plan->max_jugadores],
            ['nombre' => 'Operadores y editores', 'usados' => $this->usuarios->cupo($tenantId)['usados'], 'limite' => $plan->limite_usuarios],
        ];
    }

    /** Categorías, equipos por categoría y plantilla más grande de cada torneo sin finalizar. */
    private function torneosActivos(int $tenantId): array
    {
        return Torneo::where('tenant_id', $tenantId)
            ->where('estado', '!=', 'FINALIZADO')
            ->latest()
            ->get()
            ->map(function (Torneo $torneo) {
                $inscripciones = EquipoTorneo::with('categoria:id,nombre')->where('torneo_id', $torneo->id)->get();

                return [
                    'id' => $torneo->id,
                    'nombre' => $torneo->nombre,
                    'categorias' => $inscripciones->groupBy('categoria_id')->map(fn ($grupo) => [
                        'nombre' => $grupo->first()->categoria?->nombre,
                        'equipos' => $grupo->count(),
                        'plantilla_mayor' => (int) EquipoTorneoJugador::whereIn('equipo_torneo_id', $grupo->pluck('id'))
                            ->selectRaw('count(*) as total')
                            ->groupBy('equipo_torneo_id')
                            ->pluck('total')
                            ->max(),
                    ])->values(),
                ];
            })
            ->all();
    }
}
