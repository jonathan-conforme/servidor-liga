<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use App\Support\UbicacionEcuador;
use Database\Seeders\PermisoSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class OnboardingUbicacionFormatoTest extends TestCase
{
    use RefreshDatabase;

    public function test_el_json_de_ubicacion_tiene_las_24_provincias_y_221_cantones_sin_repetir(): void
    {
        $todo = UbicacionEcuador::todo();

        $this->assertCount(24, $todo);
        $this->assertSame(221, array_sum(array_map('count', $todo)));

        foreach ($todo as $provincia => $cantones) {
            $this->assertSame($cantones, array_values(array_unique($cantones)), "Cantones repetidos en {$provincia}");
        }

        $this->assertTrue(UbicacionEcuador::existe('Manabí', 'San Vicente'));
        $this->assertTrue(UbicacionEcuador::existe('Zamora Chinchipe', 'Nangaritza'));
        $this->assertFalse(UbicacionEcuador::existe('Tungurahua', 'Chambo'));
        $this->assertTrue(UbicacionEcuador::existe('Chimborazo', 'Chambo'));
    }

    public function test_el_onboarding_guarda_provincia_canton_y_color_normalizado(): void
    {
        [$user, $tenant] = $this->adminConOnboarding();

        $this->actingAs($user)->post(route('tenant.configuracion.update'), [
            'nombre' => 'Liga Barrial Norte',
            'provincia' => 'Guayas',
            'canton' => 'Durán',
            'color_principal' => '#ABC',
        ])->assertSessionHasNoErrors();

        $tenant->refresh();
        $this->assertSame('Guayas', $tenant->provincia);
        $this->assertSame('Durán', $tenant->canton);
        $this->assertSame('#aabbcc', $tenant->color_principal);

        $this->actingAs($user)->get(route('tenant.onboarding.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('tenant.provincia', 'Guayas')
                ->where('tenant.canton', 'Durán')
                ->where('tenant.color_principal', '#aabbcc'));
    }

    public function test_rechaza_un_canton_que_no_pertenece_a_la_provincia(): void
    {
        [$user, $tenant] = $this->adminConOnboarding();

        $this->actingAs($user)->post(route('tenant.configuracion.update'), [
            'provincia' => 'Guayas',
            'canton' => 'Cuenca',
        ])->assertSessionHasErrors('canton');

        $this->actingAs($user)->post(route('tenant.configuracion.update'), [
            'provincia' => 'Narnia',
            'canton' => 'Durán',
        ])->assertSessionHasErrors('provincia');

        $this->assertNull($tenant->fresh()->canton);
    }

    public function test_el_canton_es_obligatorio_cuando_se_envia_provincia(): void
    {
        [$user] = $this->adminConOnboarding();

        $this->actingAs($user)->post(route('tenant.configuracion.update'), [
            'provincia' => 'Guayas',
        ])->assertSessionHasErrors('canton');
    }

    public function test_onboarding_crea_torneo_de_grupos_mas_eliminacion(): void
    {
        [$user, $tenant] = $this->adminConOnboarding();

        $this->actingAs($user)->post(route('tenant.onboarding.torneo-categoria'), [
            'nombre' => 'Copa Barrial',
            'anio' => 2026,
            'fecha_inicio' => '2026-12-20',
            'tipo_competicion' => 'GRUPOS_ELIMINACION',
            'cantidad_grupos' => 4,
            'clasificados_por_grupo' => 2,
            'categoria_nombre' => 'Libre',
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('torneos', [
            'tenant_id' => $tenant->id,
            'nombre' => 'Copa Barrial',
            'tipo_competicion' => 'GRUPOS_ELIMINACION',
            'cantidad_grupos' => 4,
            'clasificados_por_grupo' => 2,
        ]);
    }

    public function test_grupos_mas_eliminacion_exige_llaves_validas_y_sus_campos(): void
    {
        [$user, $tenant] = $this->adminConOnboarding();

        $base = [
            'nombre' => 'Copa Rara',
            'anio' => 2026,
            'fecha_inicio' => '2026-12-20',
            'tipo_competicion' => 'GRUPOS_ELIMINACION',
            'categoria_nombre' => 'Libre',
        ];

        // 3 grupos x 2 clasificados = 6 equipos: no cuadra el bracket
        $this->actingAs($user)->post(route('tenant.onboarding.torneo-categoria'), $base + [
            'cantidad_grupos' => 3,
            'clasificados_por_grupo' => 2,
        ])->assertSessionHasErrors('clasificados_por_grupo');

        // sin grupos ni clasificados
        $this->actingAs($user)->post(route('tenant.onboarding.torneo-categoria'), $base)
            ->assertSessionHasErrors(['cantidad_grupos', 'clasificados_por_grupo']);

        $this->assertDatabaseMissing('torneos', ['tenant_id' => $tenant->id, 'nombre' => 'Copa Rara']);
    }

    /** @return array{0: User, 1: Tenant} */
    private function adminConOnboarding(): array
    {
        $this->seed(RoleSeeder::class);
        $this->seed(PermisoSeeder::class);

        $plan = Plan::query()->create([
            'nombre' => 'Plan Gratis', 'precio' => 0, 'duracion_dias' => 15, 'activo' => true,
        ]);

        $tenant = Tenant::query()->create([
            'nombre' => 'Liga Ubicacion', 'slug' => 'liga-ubicacion', 'subdominio' => 'liga-ubicacion',
            'email' => 'ubicacion@liga.test', 'cedula' => $this->cedulaValida('091111113'),
            'administrador' => 'Admin Ubicacion', 'activo' => true,
            'onboarding_estado' => ['liga_creada' => true, 'torneo_creado' => false, 'equipos_creados' => false],
            'onboarding_completado_at' => null,
        ]);

        $user = User::factory()->create(['tenant_id' => $tenant->id, 'activo' => true]);
        $user->assignRole('Administrador Liga');

        DB::table('suscripcions')->insert([
            'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->addDays(15)->toDateString(),
            'created_at' => now(), 'updated_at' => now(),
        ]);

        return [$user, $tenant];
    }

    private function cedulaValida(string $base): string
    {
        $coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
        $suma = 0;

        for ($i = 0; $i < 9; $i++) {
            $p = ((int) $base[$i]) * $coef[$i];
            $suma += $p >= 10 ? $p - 9 : $p;
        }

        $r = $suma % 10;

        return $base.($r === 0 ? 0 : 10 - $r);
    }
}
