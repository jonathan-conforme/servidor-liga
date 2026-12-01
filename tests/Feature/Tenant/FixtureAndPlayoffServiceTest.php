<?php

namespace Tests\Feature\Tenant;

use App\Models\Tenant\Categoria;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\EquipoTorneo;
use App\Models\Tenant\Partido;
use App\Models\Tenant\Torneo;
use App\Models\User;
use App\Services\Tenant\FixtureService;
use App\Services\Tenant\PlayoffService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class FixtureAndPlayoffServiceTest extends TestCase
{
    use RefreshDatabase;

    private int $tenantId;

    protected function setUp(): void
    {
        parent::setUp();

        $tenantData = [
            'nombre' => 'Liga Test',
            'slug' => 'liga-test',
            'subdominio' => 'ligatest',
            'created_at' => now(),
            'updated_at' => now(),
        ];

        // Rellena automáticamente cualquier otra columna NOT NULL que tenga la tabla tenants
        foreach (DB::select("PRAGMA table_info('tenants')") as $col) {
            if ($col->notnull && ! $col->pk && ! array_key_exists($col->name, $tenantData)) {
                $tenantData[$col->name] = str_contains(strtolower($col->type), 'int') ? 1 : 'test';
            }
        }

        $this->tenantId = DB::table('tenants')->insertGetId($tenantData);

        $user = User::factory()->create(['tenant_id' => $this->tenantId]);
        $this->actingAs($user);
    }

    public function test_genera_fixture_round_robin_y_bloquea_regeneracion_tras_jugar_un_partido(): void
    {
        $torneo = Torneo::create([
            'tenant_id' => $this->tenantId,
            'nombre' => 'Liga Apertura',
            'anio' => 2026,
            'fecha_inicio' => '2026-03-01',
            'tipo_competicion' => 'LIGA',
            'ida_vuelta' => true,
            'estado' => 'BORRADOR',
        ]);

        $categoria = Categoria::create([
            'tenant_id' => $this->tenantId,
            'nombre' => 'Libre',
        ]);

        for ($i = 1; $i <= 4; $i++) {
            $equipo = Equipo::create([
                'tenant_id' => $this->tenantId,
                'nombre' => "Equipo {$i}",
                'slug' => "equipo-{$i}",
            ]);
            EquipoTorneo::create([
                'tenant_id' => $this->tenantId,
                'torneo_id' => $torneo->id,
                'categoria_id' => $categoria->id,
                'equipo_id' => $equipo->id,
            ]);
        }

        $fixtureService = app(FixtureService::class);
        $total = $fixtureService->generarFixture($torneo->id);

        $this->assertEquals(12, $total);
        $this->assertEquals(['existe' => true, 'bloqueado' => false], $fixtureService->estadoFixture($torneo->id));

        $this->assertEquals(12, $fixtureService->generarFixture($torneo->id, true));

        $partido = Partido::where('torneo_id', $torneo->id)->first();
        $partido->update(['estado' => 'FINALIZADO', 'goles_local' => 2, 'goles_visitante' => 1]);

        $this->assertTrue($fixtureService->estadoFixture($torneo->id)['bloqueado']);

        $this->expectException(ValidationException::class);
        $fixtureService->generarFixture($torneo->id, true);
    }

    public function test_gestiona_el_ciclo_completo_de_playoffs_en_liga(): void
    {
        $torneo = Torneo::create([
            'tenant_id' => $this->tenantId,
            'nombre' => 'Liga con Liguilla',
            'anio' => 2026,
            'fecha_inicio' => '2026-03-01',
            'tipo_competicion' => 'LIGA',
            'clasificados_liga' => 4,
            'ida_vuelta' => false,
            'final_ida_vuelta' => true,
            'estado' => 'BORRADOR',
        ]);

        $categoria = Categoria::create([
            'tenant_id' => $this->tenantId,
            'nombre' => 'Libre',
        ]);

        for ($i = 1; $i <= 4; $i++) {
            $equipo = Equipo::create([
                'tenant_id' => $this->tenantId,
                'nombre' => "Club {$i}",
                'slug' => "Club-{$i}",
            ]);
            EquipoTorneo::create([
                'tenant_id' => $this->tenantId,
                'torneo_id' => $torneo->id,
                'categoria_id' => $categoria->id,
                'equipo_id' => $equipo->id,
            ]);
        }

        app(FixtureService::class)->generarFixture($torneo->id);
        $playoffService = app(PlayoffService::class);

        $estadoInicial = $playoffService->estadoPlayoffs($torneo, $categoria->id);
        $this->assertTrue($estadoInicial['aplica']);
        $this->assertFalse($estadoInicial['puede_generar']);

        Partido::where('torneo_id', $torneo->id)->update([
            'estado' => 'FINALIZADO',
            'goles_local' => 1,
            'goles_visitante' => 0,
        ]);

        $estadoSemis = $playoffService->estadoPlayoffs($torneo, $categoria->id);
        $this->assertTrue($estadoSemis['puede_generar']);
        $this->assertEquals('SEMIFINAL', $estadoSemis['fase_siguiente']);
        $this->assertCount(2, $estadoSemis['llaves_sugeridas']);
        $this->assertEquals('1° Tabla General', $estadoSemis['llaves_sugeridas'][0]['etiqueta_local']);
        $this->assertEquals('4° Tabla General', $estadoSemis['llaves_sugeridas'][0]['etiqueta_visitante']);

        $creados = $playoffService->generarRonda($torneo->id, 'SEMIFINAL', $estadoSemis['llaves_sugeridas'], $categoria->id);
        $this->assertEquals(2, $creados);

        $enCurso = $playoffService->estadoPlayoffs($torneo, $categoria->id);
        $this->assertTrue($enCurso['puede_deshacer']);

        $playoffService->deshacerUltimaRonda($torneo->id, $categoria->id);
        $this->assertEquals('SEMIFINAL', $playoffService->estadoPlayoffs($torneo, $categoria->id)['fase_siguiente']);

        $playoffService->generarRonda($torneo->id, 'SEMIFINAL', $estadoSemis['llaves_sugeridas'], $categoria->id);
        Partido::where('torneo_id', $torneo->id)->where('fase', 'SEMIFINAL')->update([
            'estado' => 'FINALIZADO',
            'goles_local' => 3,
            'goles_visitante' => 1,
        ]);

        $estadoFinal = $playoffService->estadoPlayoffs($torneo, $categoria->id);
        $this->assertEquals('FINAL', $estadoFinal['fase_siguiente']);
        $this->assertTrue($estadoFinal['es_ida_vuelta']);
        $this->assertCount(1, $estadoFinal['llaves_sugeridas']);
    }
}
