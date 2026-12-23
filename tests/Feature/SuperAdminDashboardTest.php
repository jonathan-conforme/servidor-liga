<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Pago;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SuperAdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_las_metricas_se_filtran_por_liga(): void
    {
        $this->withoutVite();
        Role::create(['name' => 'Super Admin']);
        $admin = User::factory()->create(['tenant_id' => null]);
        $admin->assignRole('Super Admin');
        $plan = Plan::create([
            'nombre' => 'Amateur', 'precio' => 20, 'duracion_dias' => 30,
            'limite_usuarios' => 2, 'max_torneos' => 2,
        ]);

        [$uno, $dos] = collect(['uno' => '1710034065', 'dos' => '0102030400'])->map(
            function (string $cedula, string $slug) use ($plan) {
                $tenant = Tenant::create([
                    'nombre' => "Liga $slug", 'slug' => $slug, 'subdominio' => $slug,
                    'email' => "$slug@test.ec", 'administrador' => "Admin $slug", 'cedula' => $cedula,
                ]);
                $suscripcion = Suscripcion::create([
                    'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'estado' => 'ACTIVA',
                    'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->addDays(30)->toDateString(),
                ]);
                Pago::create([
                    'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'suscripcion_id' => $suscripcion->id,
                    'monto' => 20, 'fecha_pago' => now(), 'metodo_pago' => 'EFECTIVO', 'estado' => 'PAGADO',
                ]);

                return $tenant;
            },
        )->values()->all();

        $this->actingAs($admin)->get(route('superadmin.dashboard'))->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('SuperAdmin/Dashboard', false)
                ->where('resumen.ligas', 2)
                ->where('ingresos.5', 40)
                ->where('suscripciones.Vigente', 2)
                ->has('porLiga.ligas', 2)
                ->has('movimientos', 4));

        $this->get(route('superadmin.dashboard', ['tenant' => $uno->id]))->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('resumen.ligas', 1)
                ->where('ingresos.5', 20)
                ->where('porLiga', null));
    }
}
