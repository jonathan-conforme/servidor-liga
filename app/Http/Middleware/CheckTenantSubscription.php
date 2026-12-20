<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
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
                return DB::table('suscripcions')
                    ->where('tenant_id', $user->tenant_id)
                    ->where('fecha_fin', '>=', now())
                    ->where('estado', '=', 'ACTIVA')
                    ->exists();
            });

            if (! $tieneSuscripcionActiva) {
                Inertia::share('tenantSinSuscripcion', true);

                $esEscritura = in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true);
                $esRenovacion = $request->routeIs('tenant.configuracion.*');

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
