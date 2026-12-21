<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CompletarRegistroGoogleRequest;
use App\Http\Requests\Auth\IniciarRegistroLigaRequest;
use App\Models\RegistroLigaPendiente;
use App\Models\User;
use App\Services\RegistroLigaPinService;
use App\Services\RegistroLigaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class RegistroLigaController extends Controller
{
    private const SESSION_EMAIL = 'registro_liga_email';

    /** Correo ya confirmado con el código; permite llegar al formulario de la liga. */
    private const SESSION_VERIFICADO = 'registro_liga_verificado';

    private const VIGENCIA_VERIFICADO_MINUTOS = 30;

    public function create(): Response
    {
        return Inertia::render('Auth/RegistroLiga');
    }

    /** Paso 1: guarda el correo pendiente y envía el PIN. */
    public function store(IniciarRegistroLigaRequest $request, RegistroLigaPinService $pines): RedirectResponse
    {
        $email = $request->validated('email');

        $pendiente = RegistroLigaPendiente::query()->updateOrCreate(
            ['email' => $email],
            ['consumido_en' => null]
        );

        try {
            $pines->emitir($pendiente);
        } catch (Throwable $e) {
            report($e);

            return back()
                ->withInput()
                ->withErrors(['email' => 'No pudimos enviar el código a tu correo. Inténtalo de nuevo en unos minutos.']);
        }

        $request->session()->forget(self::SESSION_VERIFICADO);
        $request->session()->put(self::SESSION_EMAIL, $email);

        return redirect()->route('registro-liga.pin');
    }

    /** Paso 2: pantalla donde se escribe el PIN. */
    public function pin(Request $request, RegistroLigaPinService $pines): Response|RedirectResponse
    {
        $pendiente = $this->pendienteDeSesion($request);

        if (! $pendiente) {
            return redirect()->route('registro-liga.create');
        }

        return Inertia::render('Auth/VerificarPin', [
            'email' => $this->ocultarEmail($pendiente->email),
            'vigenciaMinutos' => RegistroLigaPinService::VIGENCIA_MINUTOS,
            'segundosReenvio' => $pines->segundosParaReenvio($pendiente),
        ]);
    }

    /** Paso 3: valida el PIN. Si es correcto, el correo queda verificado y se pide el resto de los datos. */
    public function verificar(Request $request, RegistroLigaPinService $pines): RedirectResponse
    {
        $request->validate(['pin' => ['required', 'digits:6']]);

        $email = $request->session()->get(self::SESSION_EMAIL);

        if (! $email) {
            return redirect()->route('registro-liga.create');
        }

        $resultado = DB::transaction(function () use ($email, $request, $pines) {
            $pendiente = RegistroLigaPendiente::query()
                ->where('email', $email)
                ->lockForUpdate()
                ->first();

            if (! $pendiente || ! $pendiente->estaVigente()) {
                return ['error' => 'El código venció. Pide uno nuevo.'];
            }

            if ($pendiente->intentos >= RegistroLigaPinService::MAX_INTENTOS) {
                return ['error' => 'Demasiados intentos. Pide un código nuevo.'];
            }

            if (! $pines->coincide($pendiente, $request->input('pin'))) {
                $pendiente->increment('intentos');
                $restantes = max(0, RegistroLigaPinService::MAX_INTENTOS - $pendiente->intentos);

                return ['error' => $restantes > 0
                    ? "Código incorrecto. Te quedan {$restantes} intentos."
                    : 'Demasiados intentos. Pide un código nuevo.'];
            }

            // El código sirve una sola vez.
            $pendiente->update(['consumido_en' => now(), 'pin_hash' => null]);

            return ['ok' => true];
        });

        if (isset($resultado['error'])) {
            return back()->withErrors(['pin' => $resultado['error']]);
        }

        $request->session()->forget(self::SESSION_EMAIL);
        $request->session()->put(self::SESSION_VERIFICADO, [
            'email' => $email,
            'hasta' => now()->addMinutes(self::VIGENCIA_VERIFICADO_MINUTOS)->timestamp,
        ]);

        return redirect()->route('registro-liga.completar');
    }

    /** Paso 4: formulario de la liga (el mismo que tras entrar con Google). */
    public function completar(Request $request): Response|RedirectResponse
    {
        $email = $this->emailVerificado($request);

        if (! $email) {
            return redirect()->route('registro-liga.create');
        }

        return Inertia::render('Auth/CompletarRegistroGoogle', [
            'email' => $email,
            'name' => '',
            'via' => 'correo',
            'accion' => route('registro-liga.completar.store'),
        ]);
    }

    /** Paso 5: crea la liga, inicia sesión y entra al onboarding. */
    public function guardarCompletar(
        CompletarRegistroGoogleRequest $request,
        RegistroLigaService $registroLigaService
    ): RedirectResponse {
        $email = $this->emailVerificado($request);

        if (! $email) {
            return redirect()->route('registro-liga.create');
        }

        // Pasó tiempo desde la verificación: otro registro pudo tomar el correo.
        if (User::query()->where('email', $email)->exists()) {
            $request->session()->forget(self::SESSION_VERIFICADO);

            return redirect()->route('login')->withErrors(['email' => 'Este correo ya tiene una cuenta. Inicia sesión.']);
        }

        $user = $registroLigaService->aprovisionar([
            'name' => $request->validated('name'),
            'email' => $email,
            'cedula' => $request->validated('cedula'),
            'telefono' => $request->validated('telefono') ?? null,
            'nombre_liga' => $request->validated('nombre_liga'),
        ]);

        RegistroLigaPendiente::query()->where('email', $email)->delete();
        $request->session()->forget(self::SESSION_VERIFICADO);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('tenant.onboarding.index');
    }

    public function reenviar(Request $request, RegistroLigaPinService $pines): RedirectResponse
    {
        $pendiente = $this->pendienteDeSesion($request);

        if (! $pendiente) {
            return redirect()->route('registro-liga.create');
        }

        if ($pines->segundosParaReenvio($pendiente) > 0) {
            return back()->withErrors(['pin' => 'Espera unos segundos antes de pedir otro código.']);
        }

        try {
            $pines->emitir($pendiente);
        } catch (Throwable $e) {
            report($e);

            return back()->withErrors(['pin' => 'No pudimos enviar el código. Inténtalo de nuevo en unos minutos.']);
        }

        return back()->with('success', 'Te enviamos un código nuevo.');
    }

    private function pendienteDeSesion(Request $request): ?RegistroLigaPendiente
    {
        $email = $request->session()->get(self::SESSION_EMAIL);

        return $email
            ? RegistroLigaPendiente::query()->where('email', $email)->whereNull('consumido_en')->first()
            : null;
    }

    private function emailVerificado(Request $request): ?string
    {
        $dato = $request->session()->get(self::SESSION_VERIFICADO);

        if (! is_array($dato) || ($dato['hasta'] ?? 0) < now()->timestamp) {
            $request->session()->forget(self::SESSION_VERIFICADO);

            return null;
        }

        return $dato['email'];
    }

    private function ocultarEmail(string $email): string
    {
        [$local, $dominio] = explode('@', $email, 2);

        return Str::substr($local, 0, 2).str_repeat('•', max(1, min(6, Str::length($local) - 2))).'@'.$dominio;
    }
}
