<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pantallas de bienvenida tras crear la cuenta: términos, plan gratis, qué esperar y nombre.
 * Se completan una sola vez; después sigue la guía de inicio de la liga.
 */
class BienvenidaController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->bienvenida_completada_en !== null) {
            return redirect()->route('tenant.onboarding.index');
        }

        $plan = Plan::query()
            ->where('activo', true)
            ->where('precio', '<=', 0)
            ->orderBy('id')
            ->first();

        return Inertia::render('Tenant/Bienvenida/Index', [
            'nombre' => $user->name,
            'correo' => $user->email,
            'diasPrueba' => (int) ($plan->duracion_dias ?? 15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'acepta_terminos' => ['accepted'],
            'acepta_novedades' => ['boolean'],
            'name' => ['required', 'string', 'max:120'],
        ], [
            'acepta_terminos.accepted' => 'Debes aceptar los términos para continuar.',
            'name.required' => 'Escribe cómo te llamas.',
        ]);

        $request->user()->forceFill([
            'name' => trim($datos['name']),
            'acepta_novedades' => (bool) ($datos['acepta_novedades'] ?? false),
            'terminos_aceptados_en' => now(),
            'bienvenida_completada_en' => now(),
        ])->save();

        return redirect()->route('tenant.onboarding.index');
    }
}
