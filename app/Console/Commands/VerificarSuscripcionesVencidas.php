<?php

namespace App\Console\Commands;

use App\Models\SuperAdmin\Suscripcion;
use Carbon\Carbon;
use Illuminate\Console\Command;

class VerificarSuscripcionesVencidas extends Command
{
    protected $signature = 'suscripciones:verificar';
    protected $description = 'Cambia a VENCIDA el estado de las suscripciones cuya fecha fin ya pasó';

    public function handle(): int
    {
        $hoy = Carbon::now()->startOfDay();

        $suscripcionesVencidas = Suscripcion::where('estado', 'ACTIVA')
            ->where('fecha_fin', '<', $hoy)
            ->update(['estado' => 'VENCIDA']);

        if ($suscripcionesVencidas > 0) {
            $this->info("¡Éxito! Se han vencido {$suscripcionesVencidas} suscripciones.");
        } else {
            $this->comment('No se encontraron suscripciones por vencer hoy.');
        }

        return Command::SUCCESS;
    }
}
