<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SuperAdminSuscripcionTest extends TestCase
{
    use RefreshDatabase;

    public function test_pago_historial_y_edicion_desde_suscripciones(): void
    {
        $this->withoutVite();
        Role::create(['name' => 'Super Admin']);
        $admin = User::factory()->create(['tenant_id' => null]);
        $admin->assignRole('Super Admin');
        $plan = Plan::create([
            'nombre' => 'Amateur', 'precio' => 19.99, 'duracion_dias' => 30,
            'limite_usuarios' => 2, 'max_torneos' => 2,
        ]);
        $tenant = Tenant::create(['nombre' => 'Liga Uno', 'slug' => 'liga-uno', 'subdominio' => 'liga-uno', 'email' => 'liga@uno.test', 'administrador' => 'Ana', 'cedula' => '1710034065']);
        $inicio = now()->toDateString();
        $suscripcion = Suscripcion::create([
            'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'estado' => 'ACTIVA',
            'fecha_inicio' => $inicio, 'fecha_fin' => now()->addDays(30)->toDateString(),
        ]);
        $pagina = route('superadmin.suscripciones.index');

        // Pago: renueva y vuelve a la misma página
        $this->actingAs($admin)->from($pagina)->post(route('superadmin.pagos.store'), [
            'tenant_id' => $tenant->id, 'suscripcion_id' => $suscripcion->id,
            'plan_id' => $plan->id, 'monto' => 19.99, 'fecha_pago' => now()->format('Y-m-d\TH:i'),
            'metodo_pago' => 'EFECTIVO', 'estado' => 'PAGADO',
        ])->assertSessionHasNoErrors()->assertRedirect($pagina);

        $renovada = now()->addDays(60)->toDateString();
        $this->assertSame($renovada, $suscripcion->fresh()->fecha_fin->toDateString());

        // Historial
        $this->get($pagina)->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('SuperAdmin/Suscripciones/Index', false)
            ->has('suscripciones.data.0.pagos', 1));

        // Editar solo el estado no borra los días renovados
        $this->put(route('superadmin.suscripciones.update', $suscripcion->id), [
            'tenant_id' => $tenant->id, 'plan_id' => $plan->id,
            'fecha_inicio' => $inicio, 'estado' => 'SUSPENDIDA',
        ])->assertSessionHasNoErrors()->assertRedirect($pagina);

        $suscripcion->refresh();
        $this->assertSame('SUSPENDIDA', $suscripcion->estado);
        $this->assertSame($renovada, $suscripcion->fecha_fin->toDateString());

        // Editar el pago desde la página de Pagos
        $pagos = route('superadmin.pagos.index');
        $pago = $suscripcion->pagos()->firstOrFail();
        $this->from($pagos)->put(route('superadmin.pagos.update', $pago->id), [
            'suscripcion_id' => $suscripcion->id, 'monto' => 25, 'fecha_pago' => now()->format('Y-m-d\TH:i'),
            'metodo_pago' => 'TRANSFERENCIA', 'estado' => 'PAGADO', 'referencia' => 'TX-1',
        ])->assertSessionHasNoErrors()->assertRedirect($pagos);

        $this->assertSame('TX-1', $pago->fresh()->referencia);
        $this->assertSame($renovada, $suscripcion->fresh()->fecha_fin->toDateString());

        $this->get($pagos)->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('SuperAdmin/Pagos/Index', false)
            ->has('pagos.data', 1)
            ->has('suscripciones', 1));
    }
}
