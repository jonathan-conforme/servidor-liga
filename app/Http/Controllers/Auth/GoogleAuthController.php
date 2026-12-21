<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CompletarRegistroGoogleRequest;
use App\Models\User;
use App\Services\RegistroLigaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();
        $email = mb_strtolower((string) $googleUser->getEmail());

        $usuario = User::query()
            ->where('google_id', $googleUser->getId())
            ->orWhere('email', $email)
            ->first();

        if ($usuario) {
            if (! $usuario->google_id) {
                $usuario->update(['google_id' => $googleUser->getId()]);
            }

            Auth::login($usuario);
            $request->session()->regenerate();

            return redirect()->intended($usuario->homeRoute());
        }

        // Cuenta nueva: se crea al instante con lo que da Google; el resto se pide en la guía de inicio.
        $nuevo = app(RegistroLigaService::class)->aprovisionar([
            'name' => $googleUser->getName() ?: 'Administrador Liga',
            'email' => $email,
            'google_id' => $googleUser->getId(),
        ]);

        $nuevo->forceFill(['email_verified_at' => now()])->save();

        Auth::login($nuevo);
        $request->session()->regenerate();

        return redirect()->route('tenant.onboarding.index');
    }

    public function mostrarCompletar(Request $request): Response|RedirectResponse
    {
        $pendiente = $request->session()->get('google_registro_pendiente');

        if (! $pendiente) {
            return redirect()->route('registro-liga.create');
        }

        return Inertia::render('Auth/CompletarRegistroGoogle', [
            'email' => $pendiente['email'],
            'name' => $pendiente['name'],
        ]);
    }

    public function guardarCompletar(
        CompletarRegistroGoogleRequest $request,
        RegistroLigaService $registroLigaService
    ): RedirectResponse {
        $pendiente = $request->session()->get('google_registro_pendiente');

        if (! $pendiente) {
            return redirect()->route('registro-liga.create');
        }

        $user = $registroLigaService->aprovisionar([
            'name' => $request->validated('name'),
            'email' => $pendiente['email'],
            'cedula' => $request->validated('cedula'),
            'telefono' => $request->validated('telefono') ?? null,
            'nombre_liga' => $request->validated('nombre_liga'),
            'google_id' => $pendiente['google_id'],
        ]);

        $request->session()->forget('google_registro_pendiente');

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('tenant.onboarding.index');
    }
}
