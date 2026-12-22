<?php

namespace App\Http\Middleware;

use App\Models\SuperAdmin\Suscripcion;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class CheckTenantSubscription
{
    public static function forgetCache(int $tenantId): void
    {
        Cache::forget("tenant:{$tenantId}:suscripcion_activa");
    }

    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if ($user && $user->tenant_id && ! $user->hasRole('Super Admin')) {
            $cacheKey = "tenant:{$user->tenant_id}:suscripcion_activa";

            $tieneSuscripcionActiva = Cache::remember($cacheKey, now()->addMinutes(5), function () use ($user) {
                return Suscripcion::vigente()->where('tenant_id', $user->tenant_id)->exists();
            });

            if (! $tieneSuscripcionActiva) {
                Inertia::share('tenantSinSuscripcion', true);

                $esEscritura = in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true);
                // Con el plan vencido todavía se puede renovar, salir y gestionar la propia cuenta
                $esRenovacion = $request->routeIs('tenant.configuracion.*', 'logout', 'profile.*', 'password.*');

                if ($esEscritura && ! $esRenovacion) {
                    if ($request->expectsJson()) {
                        return response()->json([
                            'message' => 'La suscripción de la liga está vencida. Renueva el plan para realizar cambios.',
                        ], 403);
                    }

                    return back()->with('error', 'La suscripción de la liga está vencida. Renueva el plan para realizar cambios.');
                }
            }
        }

        return $next($request);
    }
}
