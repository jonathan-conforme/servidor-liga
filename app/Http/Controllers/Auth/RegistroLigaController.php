<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\IniciarRegistroLigaRequest;
use App\Models\RegistroLigaPendiente;
use App\Services\RegistroLigaPinService;
use App\Services\RegistroLigaService;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class RegistroLigaController extends Controller
{
    private const SESSION_EMAIL = 'registro_liga_email';

    public function create(): Response
    {
        return Inertia::render('Auth/RegistroLiga');
    }

    /** Paso 1: guarda el registro pendiente y envía el PIN por correo. */
    public function store(IniciarRegistroLigaRequest $request, RegistroLigaPinService $pines): RedirectResponse
    {
        $validated = $request->validated();
        $email = mb_strtolower(trim($validated['email']));
        $cedula = $validated['cedula'] ?? null;

        // Solo limpia otros pendientes si realmente se envió una cédula no nula.
        if ($cedula !== null && $cedula !== '') {
            RegistroLigaPendiente::query()
                ->where('cedula', $cedula)
                ->where('email', '!=', $email)
                ->delete();
        }

        $pendiente = RegistroLigaPendiente::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $validated['name'],
                'cedula' => $cedula,
                'telefono' => $validated['telefono'] ?? null,
                'nombre_liga' => $validated['nombre_liga'] ?? null,
                'password_hash' => isset($validated['password'])
                    ? Hash::make($validated['password'])
                    : Hash::make(Str::random(40)),
                'intentos' => 0,
                'expira_en' => now()->addMinutes(RegistroLigaPinService::VIGENCIA_MINUTOS),
                'consumido_en' => null,
            ]
        );

        try {
            $pines->emitir($pendiente);
        } catch (Throwable $e) {
            report($e);

            return back()
                ->withInput($request->safe()->except(['password', 'password_confirmation']))
                ->withErrors(['email' => 'No pudimos enviar el código a tu correo. Inténtalo de nuevo en unos minutos.']);
        }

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

    /** Paso 3: valida el PIN, crea la liga y entra al onboarding. */
    public function verificar(
        Request $request,
        RegistroLigaPinService $pines,
        RegistroLigaService $registroLigaService
    ): RedirectResponse {
        $request->validate(['pin' => ['required', 'digits:6']]);

        $email = $request->session()->get(self::SESSION_EMAIL);

        if (! $email) {
            return redirect()->route('registro-liga.create');
        }

        $emailNormalizado = mb_strtolower(trim((string) $email));
        $throttleKey = 'registro-pin-verificar:'.$emailNormalizado;

        if (RateLimiter::tooManyAttempts($throttleKey, RegistroLigaPinService::MAX_INTENTOS)) {
            $segundos = RateLimiter::availableIn($throttleKey);

            return back()->withErrors([
                'pin' => "Demasiados intentos. Espera {$segundos} s o pide un código nuevo.",
            ]);
        }

        $resultado = DB::transaction(function () use ($emailNormalizado, $request, $pines, $registroLigaService, $throttleKey) {
            $pendiente = RegistroLigaPendiente::query()
                ->where('email', $emailNormalizado)
                ->lockForUpdate()
                ->first();

            if (! $pendiente || ! $pendiente->estaVigente()) {
                return ['error' => 'El código venció. Pide uno nuevo.'];
            }

            if ($pendiente->intentos >= RegistroLigaPinService::MAX_INTENTOS) {
                return ['error' => 'Demasiados intentos. Pide un código nuevo.'];
            }

            if (! $pines->coincide($pendiente, (string) $request->input('pin'))) {
                RateLimiter::hit($throttleKey, 60);
                $pendiente->increment('intentos');
                $restantes = max(0, RegistroLigaPinService::MAX_INTENTOS - $pendiente->intentos);

                return [
                    'error' => $restantes > 0
                        ? "Código incorrecto. Te quedan {$restantes} intentos."
                        : 'Demasiados intentos. Pide un código nuevo.',
                ];
            }

            $user = $registroLigaService->aprovisionar([
                'name' => $pendiente->name,
                'email' => $pendiente->email,
                'cedula' => $pendiente->cedula,
                'telefono' => $pendiente->telefono,
                'nombre_liga' => $pendiente->nombre_liga ?: "Liga de {$pendiente->name}",
                'password_hash' => $pendiente->password_hash,
            ]);

            $pendiente->update(['consumido_en' => now(), 'pin_hash' => null]);
            RateLimiter::clear($throttleKey);

            return ['user' => $user];
        });

        if (isset($resultado['error'])) {
            return back()->withErrors(['pin' => $resultado['error']]);
        }

        $request->session()->forget(self::SESSION_EMAIL);
        Auth::login($resultado['user']);
        $request->session()->regenerate();

        return redirect()->route('tenant.onboarding.index');
    }

    public function reenviar(Request $request, RegistroLigaPinService $pines): RedirectResponse
    {
        $pendiente = $this->pendienteDeSesion($request);

        if (! $pendiente) {
            return redirect()->route('registro-liga.create');
        }

        $emailNormalizado = mb_strtolower(trim((string) $pendiente->email));
        $resendKey = 'registro-pin-reenviar:'.$emailNormalizado;

        if (RateLimiter::tooManyAttempts($resendKey, 3)) {
            $segundos = RateLimiter::availableIn($resendKey);

            return back()->withErrors([
                'pin' => "Límite de reenvíos alcanzado. Espera {$segundos} s.",
            ]);
        }

        if ($pines->segundosParaReenvio($pendiente) > 0) {
            return back()->withErrors(['pin' => 'Espera unos segundos antes de pedir otro código.']);
        }

        RateLimiter::hit($resendKey, 900);

        try {
            $pines->emitir($pendiente);
            RateLimiter::clear('registro-pin-verificar:'.$emailNormalizado);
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

    private function ocultarEmail(string $email): string
    {
        [$local, $dominio] = explode('@', $email, 2);

        return Str::substr($local, 0, 2).str_repeat('•', max(1, min(6, Str::length($local) - 2))).'@'.$dominio;
    }
}