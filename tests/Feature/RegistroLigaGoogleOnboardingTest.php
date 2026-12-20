<?php

namespace Tests\Feature;

use App\Http\Middleware\CheckTenantSubscription;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RegistroLigaGoogleOnboardingTest extends TestCase
{
    use RefreshDatabase;

    public function test_registro_google_crea_liga_suscripcion_15_dias_y_redirige_a_onboarding(): void
    {
        $planGratis = Plan::query()->create([
            'nombre' => 'Plan Gratis',
            'precio' => 0,
            'duracion_dias' => 15,
            'activo' => true,
        ]);

        Role::findOrCreate('Administrador Liga');

        $tenantPrevio = Tenant::query()->create([
            'nombre' => 'Liga Previa',
            'slug' => 'liga-previa',
            'subdominio' => 'liga-previa',
            'email' => 'previa@example.com',
            'cedula' => $this->cedulaValidaEcuador('090000000'),
            'administrador' => 'Admin Previo',
            'activo' => true,
            'onboarding_estado' => [
                'liga_creada' => true,
                'torneo_creado' => false,
                'equipos_creados' => false,
            ],
            'onboarding_completado_at' => null,
        ]);

        Cache::put("tenant:{$tenantPrevio->id}:suscripcion_activa", false, now()->addMinutes(5));
        $this->assertTrue(Cache::has("tenant:{$tenantPrevio->id}:suscripcion_activa"));

        CheckTenantSubscription::forgetCache((int) $tenantPrevio->id);
        $this->assertFalse(Cache::has("tenant:{$tenantPrevio->id}:suscripcion_activa"));

        $response = $this->withSession([
            'google_registro_pendiente' => [
                'google_id' => 'google-12345',
                'email' => 'nuevo@liga.test',
                'name' => 'Nuevo Admin',
            ],
        ])->post(route('registro-liga.google.completar.store'), [
            'name' => 'Nuevo Admin',
            'cedula' => $this->cedulaValidaEcuador('091234567'),
            'telefono' => '0999999999',
            'nombre_liga' => 'Liga del Sur',
        ]);

        $response->assertRedirect(route('tenant.onboarding.index'));
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'nuevo@liga.test')->firstOrFail();
        $tenant = Tenant::query()->findOrFail($user->tenant_id);

        $this->assertDatabaseHas('tenants', [
            'id' => $tenant->id,
            'nombre' => 'Liga del Sur',
            'slug' => 'liga-del-sur',
        ]);

        $suscripcion = Suscripcion::query()
            ->where('tenant_id', $tenant->id)
            ->where('plan_id', $planGratis->id)
            ->firstOrFail();

        $this->assertSame('ACTIVA', $suscripcion->estado);
        $this->assertSame(now()->toDateString(), Carbon::parse($suscripcion->fecha_inicio)->toDateString());
        $this->assertSame(now()->addDays(15)->toDateString(), Carbon::parse($suscripcion->fecha_fin)->toDateString());
    }

    public function test_onboarding_index_y_completar_actualizan_tenant(): void
    {
        Role::findOrCreate('Administrador Liga');

        $plan = Plan::query()->create([
            'nombre' => 'Plan Gratis',
            'precio' => 0,
            'duracion_dias' => 15,
            'activo' => true,
        ]);

        $tenant = Tenant::query()->create([
            'nombre' => 'Liga Onboarding',
            'slug' => 'liga-onboarding',
            'subdominio' => 'liga-onboarding',
            'email' => 'onboard@liga.test',
            'cedula' => $this->cedulaValidaEcuador('091111111'),
            'administrador' => 'Admin Onboard',
            'activo' => true,
            'onboarding_estado' => [
                'liga_creada' => true,
                'torneo_creado' => false,
                'equipos_creados' => false,
            ],
            'onboarding_completado_at' => null,
        ]);

        $user = User::factory()->create([
            'tenant_id' => $tenant->id,
            'activo' => true,
        ]);
        $user->assignRole('Administrador Liga');

        DB::table('suscripcions')->insert([
            'tenant_id' => $tenant->id,
            'plan_id' => $plan->id,
            'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(),
            'fecha_fin' => now()->addDays(15)->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('tenant.onboarding.index'))
            ->assertOk();

        $this->actingAs($user)
            ->post(route('tenant.onboarding.completar'))
            ->assertRedirect(route('tenant.torneos.index'));

        $tenant->refresh();
        $this->assertNotNull($tenant->onboarding_completado_at);

        $this->actingAs($user)
            ->get(route('tenant.onboarding.index'))
            ->assertRedirect(route('tenant.torneos.index'));
    }

    public function test_onboarding_crea_torneo_y_categoria_y_marca_estado(): void
    {
        $this->seed(\Database\Seeders\RoleSeeder::class);
        $this->seed(\Database\Seeders\PermisoSeeder::class);

        $plan = Plan::query()->create([
            'nombre' => 'Plan Gratis', 'precio' => 0, 'duracion_dias' => 15, 'activo' => true,
        ]);

        $tenant = Tenant::query()->create([
            'nombre' => 'Liga Datos', 'slug' => 'liga-datos', 'subdominio' => 'liga-datos',
            'email' => 'datos@liga.test', 'cedula' => $this->cedulaValidaEcuador('091111112'),
            'administrador' => 'Admin Datos', 'activo' => true,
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

        $this->actingAs($user)->post(route('tenant.onboarding.torneo-categoria'), [
            'nombre' => 'Clausura 2026',
            'anio' => 2026,
            'fecha_inicio' => '2026-12-20',
            'tipo_competicion' => 'LIGA',
            'categoria_nombre' => 'Primera A',
            'categoria_edad_min' => 18,
            'categoria_edad_max' => 40,
        ])->assertSessionHasNoErrors()->assertRedirect();

        $this->assertDatabaseHas('torneos', ['tenant_id' => $tenant->id, 'nombre' => 'Clausura 2026']);
        $this->assertDatabaseHas('categorias', ['tenant_id' => $tenant->id, 'nombre' => 'Primera A']);

        $estado = $tenant->fresh()->onboarding_estado;
        $this->assertTrue($estado['torneo_creado']);
        $this->assertTrue($estado['categoria_creada']);
    }

    private function cedulaValidaEcuador(string $baseNueveDigitos = '091234567'): string
    {
        $coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
        $suma = 0;

        for ($i = 0; $i < 9; $i++) {
            $producto = ((int) $baseNueveDigitos[$i]) * $coeficientes[$i];
            $suma += $producto >= 10 ? $producto - 9 : $producto;
        }

        $residuo = $suma % 10;
        $digitoVerificador = $residuo === 0 ? 0 : 10 - $residuo;

        return $baseNueveDigitos.$digitoVerificador;
    }
}
