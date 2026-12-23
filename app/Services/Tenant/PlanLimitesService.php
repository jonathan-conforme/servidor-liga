<?php

namespace App\Services\Tenant;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\Tenant\Torneo;
use Illuminate\Validation\ValidationException;

/** Único lugar donde se consultan los límites del plan de una liga. */
class PlanLimitesService
{
    public static function plan(int $tenantId): ?Plan
    {
        return Suscripcion::vigente()
            ->with('plan')
            ->where('tenant_id', $tenantId)
            ->latest('fecha_fin')
            ->latest('id')
            ->first()
            ?->plan;
    }

    /**
     * Torneos que ocupan cupo. En planes de pago, los que no han finalizado;
     * en el gratis, todos los creados desde que empezó: es un solo campeonato.
     */
    public static function torneosUsados(int $tenantId): int
    {
        $suscripcion = Suscripcion::vigente()->with('plan')->where('tenant_id', $tenantId)
            ->latest('fecha_fin')->latest('id')->first();
        $torneos = Torneo::where('tenant_id', $tenantId);

        return $suscripcion?->plan?->esGratis()
            ? $torneos->whereDate('created_at', '>=', $suscripcion->fecha_inicio->toDateString())->count()
            : $torneos->where('estado', '!=', 'FINALIZADO')->count();
    }

    /**
     * Impide crear algo si ya se llegó al límite. Un límite null es ilimitado.
     * Debe llamarse dentro de una transacción: bloquea la liga para que dos
     * peticiones simultáneas no pasen del límite.
     *
     * @param  callable(): int  $usados
     */
    public static function verificar(int $tenantId, string $limite, callable $usados, string $mensaje): void
    {
        Tenant::lockForUpdate()->find($tenantId);

        $maximo = self::plan($tenantId)?->{$limite};

        if ($maximo !== null && $usados() >= $maximo) {
            self::rechazar(str_replace(':max', (string) $maximo, $mensaje));
        }
    }

    /** Cancela la operación y avisa con un toast: el problema es el plan, no un campo del formulario. */
    public static function rechazar(string $mensaje): never
    {
        self::bloquear($mensaje.' Mejora tu plan para ampliar el límite.');
    }

    public static function bloquear(string $mensaje): never
    {
        session()->flash('error', $mensaje);

        throw ValidationException::withMessages(['plan' => $mensaje]);
    }
}
