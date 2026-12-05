<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use App\Models\Tenant\Partido;
use App\Services\Tenant\EventoPartidoService;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ROGRAMADOR DE TAREAS:
//comando automáticamente todos los días a las 12:01 de la noche
Schedule::command('suscripciones:verificar')->dailyAt('00:01');
// Comando para cerrar automáticamente partidos que llevan más de 4 horas en estado EN_JUEGO o ENTRETIEMPO
schedule::call(function () {
    $service = app(EventoPartidoService::class);

    Partido::withoutGlobalScopes()
        ->whereIn('estado', ['EN_JUEGO', 'ENTRETIEMPO'])
        ->where('updated_at', '<', now()->subHours(4))
        ->chunkById(50, function ($partidos) use ($service) {
            foreach ($partidos as $partido) {
                $service->registrarEvento($partido, [
                    'tipo' => 'FIN',
                    'minuto' => null,
                    'tenant_id' => $partido->tenant_id,
                    'descripcion' => 'Cierre automático por inactividad.',
                ]);
            }
        });
})->hourly();
