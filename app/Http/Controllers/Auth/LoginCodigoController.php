<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\LoginCodigoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Throwable;

/** Entrar con el correo: se envía un código de 6 dígitos y se escribe en la misma pantalla de login. */
class LoginCodigoController extends Controller
{
    public const SESSION_EMAIL = 'login_codigo_email';

    public function solicitar(Request $request, LoginCodigoService $codigos): RedirectResponse
    {
        $datos = $request->validate(['email' => ['required', 'string', 'email:rfc', 'max:255']], [
            'email.required' => 'Escribe tu correo electrónico.',
            'email.email' => 'Escribe un correo electrónico válido.',
        ]);

        try {
            $codigos->emitir($datos['email']);
        } catch (Throwable $e) {
            report($e);

            return back()->withErrors(['email' => 'No pudimos enviar el código. Inténtalo de nuevo en unos minutos.']);
        }

        $request->session()->put(self::SESSION_EMAIL, mb_strtolower(trim($datos['email'])));

        return redirect()->route('login');
    }

    public function verificar(Request $request, LoginCodigoService $codigos): RedirectResponse
    {
        $request->validate(['codigo' => ['required', 'digits:6']], [
            'codigo.required' => 'Escribe el código que te enviamos.',
            'codigo.digits' => 'El código tiene 6 dígitos.',
        ]);

        $email = $request->session()->get(self::SESSION_EMAIL);

        if (! $email) {
            return redirect()->route('login');
        }

        $resultado = $codigos->verificar($email, $request->input('codigo'));

        if (! $resultado['ok']) {
            return back()->withErrors(['codigo' => $resultado['error']]);
        }

        $usuario = $resultado['usuario'];

        // Haber recibido el código demuestra que el correo es suyo.
        if ($usuario->email_verified_at === null) {
            $usuario->forceFill(['email_verified_at' => now()])->save();
        }

        $request->session()->forget(self::SESSION_EMAIL);
        Auth::login($usuario, true);
        $request->session()->regenerate();

        return redirect()->intended($usuario->homeRoute());
    }

    public function reenviar(Request $request, LoginCodigoService $codigos): RedirectResponse
    {
        $email = $request->session()->get(self::SESSION_EMAIL);

        if (! $email) {
            return redirect()->route('login');
        }

        if ($codigos->segundosParaReenvio($email) > 0) {
            return back()->withErrors(['codigo' => 'Espera unos segundos antes de pedir otro código.']);
        }

        try {
            $codigos->emitir($email);
        } catch (Throwable $e) {
            report($e);

            return back()->withErrors(['codigo' => 'No pudimos enviar el código. Inténtalo de nuevo en unos minutos.']);
        }

        return back()->with('status', 'Te enviamos un código nuevo.');
    }

    /** "Cambiar correo electrónico": vuelve al primer paso. */
    public function cambiarCorreo(Request $request): RedirectResponse
    {
        $request->session()->forget(self::SESSION_EMAIL);

        return redirect()->route('login');
    }
}
