<?php

namespace App\Services;

use App\Mail\CodigoLoginMail;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;

/**
 * Código de 6 dígitos para entrar sin contraseña.
 *
 * No necesita tablas: el estado vive en caché con vencimiento. El código nunca se
 * guarda en claro, solo un HMAC ligado al correo y a la APP_KEY.
 */
class LoginCodigoService
{
    public const VIGENCIA_MINUTOS = 10;

    public const MAX_INTENTOS = 5;

    public const REENVIO_SEGUNDOS = 60;

    private function clave(string $email): string
    {
        return 'login_codigo:'.sha1(mb_strtolower(trim($email)));
    }

    private function hash(string $email, string $codigo): string
    {
        return hash_hmac('sha256', mb_strtolower(trim($email)).'|'.$codigo, (string) config('app.key'));
    }

    /**
     * Genera y envía un código nuevo. Si el correo no tiene cuenta no se envía nada
     * (y se guarda igual el estado de reenvío), para no revelar qué correos existen.
     */
    public function emitir(string $email): void
    {
        $email = mb_strtolower(trim($email));
        $usuario = User::query()->where('email', $email)->first();
        $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        Cache::put($this->clave($email), [
            'hash' => $usuario ? $this->hash($email, $codigo) : null,
            'intentos' => 0,
            'enviado_en' => now()->timestamp,
        ], now()->addMinutes(self::VIGENCIA_MINUTOS));

        if ($usuario && $usuario->activo !== false) {
            Mail::to($email)->send(new CodigoLoginMail($codigo, $usuario->name, self::VIGENCIA_MINUTOS));
        }
    }

    /**
     * @return array{ok: bool, usuario?: User, error?: string}
     */
    public function verificar(string $email, string $codigo): array
    {
        $email = mb_strtolower(trim($email));
        $clave = $this->clave($email);
        $estado = Cache::get($clave);

        if (! $estado || $estado['hash'] === null) {
            // Mismo mensaje exista o no la cuenta.
            return ['ok' => false, 'error' => 'El código no es válido o venció. Pide uno nuevo.'];
        }

        if ($estado['intentos'] >= self::MAX_INTENTOS) {
            return ['ok' => false, 'error' => 'Demasiados intentos. Pide un código nuevo.'];
        }

        if (! hash_equals($estado['hash'], $this->hash($email, $codigo))) {
            $estado['intentos']++;
            Cache::put($clave, $estado, now()->addMinutes(self::VIGENCIA_MINUTOS));
            $restantes = max(0, self::MAX_INTENTOS - $estado['intentos']);

            return ['ok' => false, 'error' => $restantes > 0
                ? "Código incorrecto. Te quedan {$restantes} intentos."
                : 'Demasiados intentos. Pide un código nuevo.'];
        }

        $usuario = User::query()->where('email', $email)->first();

        if (! $usuario || $usuario->activo === false) {
            return ['ok' => false, 'error' => 'El código no es válido o venció. Pide uno nuevo.'];
        }

        Cache::forget($clave);

        return ['ok' => true, 'usuario' => $usuario];
    }

    public function segundosParaReenvio(string $email): int
    {
        $estado = Cache::get($this->clave($email));

        if (! $estado) {
            return 0;
        }

        return max(0, self::REENVIO_SEGUNDOS - (now()->timestamp - $estado['enviado_en']));
    }
}
