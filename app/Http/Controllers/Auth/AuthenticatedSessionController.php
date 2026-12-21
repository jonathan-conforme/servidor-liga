<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\LoginCodigoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(Request $request, LoginCodigoService $codigos): Response
    {
        $email = $request->session()->get(LoginCodigoController::SESSION_EMAIL);

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            // Paso 2 del login con correo: se muestra el campo del código
            'codigoPara' => $email ? $this->ocultarEmail($email) : null,
            'vigenciaMinutos' => LoginCodigoService::VIGENCIA_MINUTOS,
            'segundosReenvio' => $email ? $codigos->segundosParaReenvio($email) : 0,
        ]);
    }

    private function ocultarEmail(string $email): string
    {
        [$local, $dominio] = array_pad(explode('@', $email, 2), 2, '');

        return Str::substr($local, 0, 2)
            .str_repeat('•', max(1, min(6, Str::length($local) - 2)))
            .'@'.$dominio;
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return redirect()->intended($request->user()->homeRoute());
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
