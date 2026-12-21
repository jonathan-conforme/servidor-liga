<?php

namespace App\Services;

use App\Mail\PinRegistroLigaMail;
use App\Models\RegistroLigaPendiente;
use Illuminate\Support\Facades\Mail;

class RegistroLigaPinService
{
    public const VIGENCIA_MINUTOS = 15;

    public const MAX_INTENTOS = 5;

    public const REENVIO_SEGUNDOS = 60;

    public function generarPin(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /** El PIN nunca se guarda en claro: solo un HMAC ligado al correo y a la APP_KEY. */
    public function hashPin(string $email, string $pin): string
    {
        return hash_hmac('sha256', mb_strtolower($email).'|'.$pin, (string) config('app.key'));
    }

    /** Genera un PIN nuevo, reinicia intentos/vigencia y lo envía por correo. */
    public function emitir(RegistroLigaPendiente $pendiente): void
    {
        $pin = $this->generarPin();

        // Consulta directa: así `expira_en` viaja siempre en el UPDATE. Con ->update() del modelo,
        // si el valor coincidía con el guardado (mismo segundo) Eloquent lo omitía.
        RegistroLigaPendiente::query()->whereKey($pendiente->getKey())->update([
            'pin_hash' => $this->hashPin($pendiente->email, $pin),
            'intentos' => 0,
            'pin_enviado_en' => now(),
            'expira_en' => now()->addMinutes(self::VIGENCIA_MINUTOS),
            'consumido_en' => null,
        ]);

        $pendiente->refresh();

        Mail::to($pendiente->email)->send(
            new PinRegistroLigaMail($pin, $pendiente->name, self::VIGENCIA_MINUTOS)
        );
    }

    public function coincide(RegistroLigaPendiente $pendiente, string $pin): bool
    {
        return $pendiente->pin_hash !== null
            && hash_equals($pendiente->pin_hash, $this->hashPin($pendiente->email, $pin));
    }

    /** Segundos que faltan para poder pedir otro PIN. */
    public function segundosParaReenvio(RegistroLigaPendiente $pendiente): int
    {
        if (! $pendiente->pin_enviado_en) {
            return 0;
        }

        return max(0, self::REENVIO_SEGUNDOS - (int) $pendiente->pin_enviado_en->diffInSeconds(now()));
    }
}
