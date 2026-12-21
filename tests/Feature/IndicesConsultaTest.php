<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class IndicesConsultaTest extends TestCase
{
    use RefreshDatabase;

    public function test_existen_los_indices_de_las_consultas_frecuentes(): void
    {
        $this->assertTrue(Schema::hasIndex('users', ['cedula']));
        $this->assertTrue(Schema::hasIndex('partidos', ['tenant_id', 'estado', 'fecha_partido']));
        $this->assertTrue(Schema::hasIndex('partidos', ['torneo_id', 'estado', 'fecha_partido']));
        $this->assertTrue(Schema::hasIndex('suscripcions', ['estado', 'fecha_fin']));
        $this->assertTrue(Schema::hasIndex('registros_liga_pendientes', ['expira_en']));
    }

    public function test_toda_tabla_con_tenant_id_lo_tiene_al_inicio_de_algun_indice_o_llave(): void
    {
        $sinIndice = [];

        foreach (Schema::getTables() as $tabla) {
            $nombre = $tabla['name'];

            if (! Schema::hasColumn($nombre, 'tenant_id')) {
                continue;
            }

            $cubierto = collect(Schema::getIndexes($nombre))->contains(fn ($i) => ($i['columns'][0] ?? null) === 'tenant_id')
                || collect(Schema::getForeignKeys($nombre))->contains(fn ($f) => ($f['columns'][0] ?? null) === 'tenant_id');

            if (! $cubierto) {
                $sinIndice[] = $nombre;
            }
        }

        $this->assertSame([], $sinIndice, 'Tablas con tenant_id sin índice ni llave foránea: '.implode(', ', $sinIndice));
    }
}
