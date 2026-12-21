<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Índices para consultas reales del código:
 * - users.cedula: el login por cédula buscaba con un recorrido completo de la tabla.
 * - partidos: el portal y los paneles filtran por liga y estado y ordenan por fecha_partido.
 * - suscripcions: el comando nocturno busca estado = ACTIVA y fecha_fin vencida.
 * - registros_liga_pendientes: para poder depurar los códigos vencidos sin recorrer la tabla.
 */
return new class extends Migration
{
    /** @var array<int, array{0: string, 1: string, 2: array<int, string>}> */
    private array $indices = [
        ['users', 'users_cedula_idx', ['cedula']],
        ['partidos', 'partidos_tenant_estado_fecha_idx', ['tenant_id', 'estado', 'fecha_partido']],
        ['partidos', 'partidos_torneo_estado_fecha_idx', ['torneo_id', 'estado', 'fecha_partido']],
        ['suscripcions', 'suscripcions_estado_fin_idx', ['estado', 'fecha_fin']],
        ['registros_liga_pendientes', 'registros_pendientes_expira_idx', ['expira_en']],
    ];

    public function up(): void
    {
        foreach ($this->indices as [$tabla, $nombre, $columnas]) {
            if (! Schema::hasIndex($tabla, $nombre)) {
                Schema::table($tabla, fn (Blueprint $t) => $t->index($columnas, $nombre));
            }
        }
    }

    public function down(): void
    {
        foreach ($this->indices as [$tabla, $nombre]) {
            if (Schema::hasIndex($tabla, $nombre)) {
                Schema::table($tabla, fn (Blueprint $t) => $t->dropIndex($nombre));
            }
        }
    }
};
