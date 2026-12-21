<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Database\Seeders\PermisoSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class BienvenidaTest extends TestCase
{
    use RefreshDatabase;

    private function usuarioNuevo(): User
    {
        $this->seed(RoleSeeder::class);
        $this->seed(PermisoSeeder::class);

        $plan = Plan::query()->create([
            'nombre' => 'Plan Gratis', 'precio' => 0, 'duracion_dias' => 15, 'activo' => true,
        ]);

        $tenant = Tenant::query()->create([
            'nombre' => 'Liga de Ana', 'slug' => 'liga-de-ana', 'subdominio' => 'liga-de-ana',
            'email' => 'ana@liga.test', 'administrador' => 'Ana', 'activo' => true,
            'onboarding_estado' => ['liga_creada' => true, 'torneo_creado' => false, 'equipos_creados' => false],
            'onboarding_completado_at' => null,
        ]);

        $user = User::factory()->create([
            'tenant_id' => $tenant->id, 'activo' => true, 'name' => 'Ana', 'bienvenida_completada_en' => null,
        ]);
        $user->assignRole('Administrador Liga');

        DB::table('suscripcions')->insert([
            'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->addDays(15)->toDateString(),
            'created_at' => now(), 'updated_at' => now(),
        ]);

        return $user;
    }

    public function test_el_onboarding_redirige_a_la_bienvenida_si_aun_no_se_completo(): void
    {
        $user = $this->usuarioNuevo();

        $this->actingAs($user)
            ->get(route('tenant.onboarding.index'))
            ->assertRedirect(route('tenant.bienvenida.show'));

        $this->actingAs($user)
            ->get(route('tenant.bienvenida.show'))
            ->assertOk();
    }

    public function test_exige_aceptar_los_terminos(): void
    {
        $user = $this->usuarioNuevo();

        $this->actingAs($user)
            ->post(route('tenant.bienvenida.store'), ['acepta_terminos' => false, 'name' => 'Ana'])
            ->assertSessionHasErrors('acepta_terminos');

        $this->assertNull($user->fresh()->bienvenida_completada_en);
    }

    public function test_guarda_terminos_novedades_y_nombre_y_sigue_al_onboarding(): void
    {
        $user = $this->usuarioNuevo();

        $this->actingAs($user)
            ->post(route('tenant.bienvenida.store'), [
                'acepta_terminos' => true,
                'acepta_novedades' => true,
                'name' => 'Ana María',
            ])
            ->assertRedirect(route('tenant.onboarding.index'));

        $user = $user->fresh();
        $this->assertSame('Ana María', $user->name);
        $this->assertTrue((bool) $user->acepta_novedades);
        $this->assertNotNull($user->terminos_aceptados_en);
        $this->assertNotNull($user->bienvenida_completada_en);

        $this->actingAs($user)->get(route('tenant.onboarding.index'))->assertOk();
        $this->actingAs($user)->get(route('tenant.bienvenida.show'))->assertRedirect(route('tenant.onboarding.index'));
    }
}
