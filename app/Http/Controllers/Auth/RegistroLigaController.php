<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\IniciarRegistroLigaRequest;
use App\Models\RegistroLigaPendiente;
use App\Services\RegistroLigaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RegistroLigaController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/RegistroLiga');
    }

    public function store(IniciarRegistroLigaRequest $request): RedirectResponse
    {
        $tokenPlano = Str::random(64);
        $tokenHash = hash('sha256', $tokenPlano);

        $pendiente = RegistroLigaPendiente::query()->updateOrCreate(
            ['email' => mb_strtolower($request->validated('email'))],
            [
                'name' => $request->validated('name'),
                'cedula' => $request->validated('cedula'),
                'telefono' => $request->validated('telefono') ?? null,
                'password_hash' => Hash::make($request->validated('password')),
                'token_hash' => $tokenHash,
                'expira_en' => now()->addMinutes(60),
                'consumido_en' => null,
            ]
        );

        // Guarda el nombre de liga en sesión/cache o notificación sin loguear el token.
        cache()->put(
            "registro_liga:nombre:{$pendiente->id}",
            $request->validated('nombre_liga'),
            now()->addMinutes(60)
        );

        // TODO: enviar Notification/Mailable con route('registro-liga.verificar', ['token' => $tokenPlano]).

        return back()->with('status', 'Te enviamos un enlace de verificación para activar tu liga.');
    }

    public function verificar(Request $request, string $token, RegistroLigaService $registroLigaService): RedirectResponse
    {
        $tokenHash = hash('sha256', $token);

        $user = DB::transaction(function () use ($tokenHash, $registroLigaService) {
            $pendiente = RegistroLigaPendiente::query()
                ->where('token_hash', $tokenHash)
                ->lockForUpdate()
                ->first();

            if (! $pendiente || ! $pendiente->estaVigente()) {
                return null;
            }

            $nombreLiga = cache()->pull(
                "registro_liga:nombre:{$pendiente->id}",
                "Liga de {$pendiente->name}"
            );

            $userCreado = $registroLigaService->aprovisionar([
                'name' => $pendiente->name,
                'email' => $pendiente->email,
                'cedula' => $pendiente->cedula,
                'telefono' => $pendiente->telefono,
                'nombre_liga' => $nombreLiga,
                'password_hash' => $pendiente->password_hash,
            ]);

            $pendiente->update(['consumido_en' => now()]);

            return $userCreado;
        });

        if (! $user) {
            return redirect()->route('registro-liga.create')
                ->withErrors(['token' => 'El enlace de verificación es inválido, ya fue usado o expiró.']);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('tenant.onboarding.index');
    }
}
