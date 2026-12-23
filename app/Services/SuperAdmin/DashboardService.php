<?php

namespace App\Services\SuperAdmin;

use App\Models\SuperAdmin\Pago;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/** Métricas del panel del Super Admin, globales o de una sola liga. */
class DashboardService
{
    private const MESES = 6;

    /** Tablas cuyos registros nuevos cuentan como movimiento de una liga. */
    private const ACTIVIDAD = [
        'torneos' => 'Torneos',
        'equipos' => 'Equipos',
        'jugadores' => 'Jugadores',
        'partidos' => 'Partidos',
    ];

    public function metricas(?int $tenantId): array
    {
        return [
            'resumen' => $this->resumen($tenantId),
            'meses' => $this->meses()->map(fn (Carbon $mes) => ucfirst($mes->locale('es')->isoFormat('MMM YY')))->all(),
            'ingresos' => $this->ingresos($tenantId),
            'movimientos' => $this->movimientos($tenantId),
            'suscripciones' => $this->estadosSuscripciones($tenantId),
            'porLiga' => $tenantId ? null : $this->actividadPorLiga(),
        ];
    }

    private function resumen(?int $tenantId): array
    {
        $vigentes = fn () => Suscripcion::vigente()->when($tenantId, fn ($q) => $q->where('tenant_id', $tenantId));

        return [
            'ligas' => Tenant::where('activo', true)->when($tenantId, fn ($q) => $q->whereKey($tenantId))->count(),
            'vigentes' => $vigentes()->count(),
            'porVencer' => $vigentes()->whereDate('fecha_fin', '<=', now()->addDays(7)->toDateString())->count(),
            'ingresosMes' => (float) $this->pagados($tenantId)->where('fecha_pago', '>=', now()->startOfMonth())->sum('monto'),
        ];
    }

    private function ingresos(?int $tenantId): array
    {
        $porMes = $this->pagados($tenantId)
            ->where('fecha_pago', '>=', $this->meses()->first())
            ->get(['fecha_pago', 'monto'])
            ->groupBy(fn (Pago $pago) => $pago->fecha_pago->format('Y-m'));

        return $this->meses()
            ->map(fn (Carbon $mes) => round((float) $porMes->get($mes->format('Y-m'))?->sum('monto'), 2))
            ->all();
    }

    private function movimientos(?int $tenantId): array
    {
        return collect(self::ACTIVIDAD)->map(function (string $etiqueta, string $tabla) use ($tenantId) {
            $porMes = $this->tabla($tabla)
                ->when($tenantId, fn ($q) => $q->where('tenant_id', $tenantId))
                ->where('created_at', '>=', $this->meses()->first())
                ->pluck('created_at')
                ->countBy(fn (string $fecha) => substr($fecha, 0, 7));

            return [
                'etiqueta' => $etiqueta,
                'datos' => $this->meses()->map(fn (Carbon $mes) => $porMes->get($mes->format('Y-m'), 0))->all(),
            ];
        })->values()->all();
    }

    /** Estado actual de la última suscripción de cada liga. */
    private function estadosSuscripciones(?int $tenantId): array
    {
        $estados = ['Vigente' => 0, 'Vencida' => 0, 'Suspendida' => 0, 'Cancelada' => 0];
        $hoy = now()->toDateString();

        Suscripcion::when($tenantId, fn ($q) => $q->where('tenant_id', $tenantId))
            ->orderBy('id')
            ->get()
            ->keyBy('tenant_id')
            ->each(function (Suscripcion $s) use (&$estados, $hoy) {
                $estado = match (true) {
                    $s->estado === 'SUSPENDIDA' => 'Suspendida',
                    $s->estado === 'CANCELADA' => 'Cancelada',
                    $s->estado === 'VENCIDA' || $s->fecha_fin->toDateString() < $hoy => 'Vencida',
                    default => 'Vigente',
                };
                $estados[$estado]++;
            });

        return $estados;
    }

    /** Las 10 ligas con más registros, con el detalle por tipo. */
    private function actividadPorLiga(): array
    {
        $conteos = collect(self::ACTIVIDAD)->map(fn (string $etiqueta, string $tabla) => $this->tabla($tabla)
            ->groupBy('tenant_id')
            ->selectRaw('tenant_id, count(*) as total')
            ->pluck('total', 'tenant_id'));

        $ligas = Tenant::get(['id', 'nombre'])
            ->sortByDesc(fn (Tenant $liga) => $conteos->sum(fn (Collection $c) => (int) $c->get($liga->id)))
            ->take(10)
            ->values();

        return [
            'ligas' => $ligas->pluck('nombre')->all(),
            'series' => collect(self::ACTIVIDAD)->map(fn (string $etiqueta, string $tabla) => [
                'etiqueta' => $etiqueta,
                'datos' => $ligas->map(fn (Tenant $liga) => (int) $conteos[$tabla]->get($liga->id))->all(),
            ])->values()->all(),
        ];
    }

    private function pagados(?int $tenantId)
    {
        return Pago::where('estado', 'PAGADO')->when($tenantId, fn ($q) => $q->where('tenant_id', $tenantId));
    }

    private function tabla(string $tabla)
    {
        // Los torneos usan borrado suave
        return DB::table($tabla)->when($tabla === 'torneos', fn ($q) => $q->whereNull('deleted_at'));
    }

    private function meses(): Collection
    {
        $primero = now()->startOfMonth()->subMonths(self::MESES - 1);

        return collect(range(0, self::MESES - 1))->map(fn (int $i) => $primero->copy()->addMonths($i));
    }
}
