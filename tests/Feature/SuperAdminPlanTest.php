<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SuperAdminPlanTest extends TestCase
{
    use RefreshDatabase;

    public function test_el_super_admin_edita_y_elimina_un_plan(): void
    {
        Role::create(['name' => 'Super Admin']);
        $admin = User::factory()->create(['tenant_id' => null]);
        $admin->assignRole('Super Admin');
        $plan = Plan::create([
            'nombre' => 'Amateur', 'precio' => 19.99, 'duracion_dias' => 30,
            'limite_usuarios' => 2, 'max_torneos' => 2,
        ]);

        $this->actingAs($admin)->put(route('superadmin.plan.update', $plan->id), [
            'nombre' => 'Amateur Plus', 'precio' => 25, 'duracion_dias' => 60,
            'limite_usuarios' => 3, 'max_torneos' => '', 'permite_notificaciones' => false,
        ])->assertSessionHasNoErrors()->assertRedirect(route('superadmin.plan.index'));

        $plan->refresh();
        $this->assertSame('Amateur Plus', $plan->nombre);
        $this->assertSame(60, $plan->duracion_dias);
        $this->assertNull($plan->max_torneos);
        $this->assertFalse((bool) $plan->permite_notificaciones);

        $this->delete(route('superadmin.plan.destroy', $plan->id));
        $this->assertDatabaseMissing('plans', ['id' => $plan->id]);
    }
}
