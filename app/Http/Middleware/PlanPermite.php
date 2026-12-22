<?php

namespace App\Http\Middleware;

use App\Support\PlanLimites;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Uso: ->middleware('plan:galerias') */
class PlanPermite
{
    public function handle(Request $request, Closure $next, string $modulo): Response
    {
        $plan = PlanLimites::plan((int) $request->user()->tenant_id);

        if ($plan && ! $plan->{"permite_{$modulo}"}) {
            return back()->with('error', 'Tu plan no incluye este módulo. Mejora tu plan para usarlo.');
        }

        return $next($request);
    }
}
