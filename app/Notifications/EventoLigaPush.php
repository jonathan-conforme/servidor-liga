<?php

namespace App\Notifications;

use App\Models\PushDispositivo;
use App\Models\SuperAdmin\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification as Envio;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class EventoLigaPush extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public array $datos,
        public string $url,
        public ?string $icono = null
    ) {}

    /** Envía a todos los dispositivos que siguen la liga. */
    public static function enviarALiga(int $tenantId, array $datos): void
    {
        $tenant = Tenant::find($tenantId);

        if (! $tenant) {
            return;
        }

        $ids = DB::table('push_dispositivo_liga')
            ->where('tenant_id', $tenantId)
            ->pluck('push_dispositivo_id');

        Envio::send(
            PushDispositivo::whereIn('id', $ids)->get(),
            new self(
                $datos,
                route('public.ligas.show', $tenant->slug, false),
                $tenant->logo ? "/storage/{$tenant->logo}" : null
            )
        );
    }

    public function via(object $notifiable): array
    {
        return [WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, Notification $notification): WebPushMessage
    {
        $mensaje = (new WebPushMessage)
            ->title($this->datos['titulo'])
            ->body($this->datos['cuerpo'])
            ->badge('/images/badge-96.png') // icono pequeño de la barra de Android
            ->tag("partido-{$this->datos['partido_id']}")
            ->data(['url' => $this->url])
            ->options(['TTL' => 600]); // un gol viejo ya no interesa

        return $this->icono ? $mensaje->icon($this->icono) : $mensaje;
    }
}
