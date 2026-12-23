<?php

namespace Tests\Feature\Tenant;

use App\Models\SuperAdmin\Pago;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\Tenant\Categoria;
use App\Models\Tenant\Equipo;
use App\Models\Tenant\Torneo;
use App\Models\User;
use App\Rules\PlanGratisUnaVez;
use App\Services\SuperAdmin\PagoService;
use App\Services\SuperAdmin\PlanService;
use App\Services\Tenant\CategoriaService;
use App\Services\Tenant\InscripcionService;
use App\Services\Tenant\TorneoService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class PlanLimitesTest extends TestCase
{
    use RefreshDatabase;

    private Plan $plan;

    private Tenant $tenant;

    private Suscripcion $suscripcion;

    protected function setUp(): void
    {
        parent::setUp();

        $this->plan = Plan::create([
            'nombre' => 'Gratis', 'precio' => 0, 'duracion_dias' => 365, 'limite_usuarios' => 1,
            'max_torneos' => 1, 'max_categorias' => 2, 'max_equipos_categoria' => 2,
        ]);
        $this->tenant = Tenant::create([
            'nombre' => 'Liga', 'slug' => 'liga', 'subdominio' => 'liga', 'email' => 'liga@test.ec',
            'cedula' => '1710034065', 'administrador' => 'Admin',
        ]);
        $this->suscripcion = Suscripcion::create([
            'tenant_id' => $this->tenant->id, 'plan_id' => $this->plan->id, 'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->toDateString(),
        ]);
        $this->actingAs(User::factory()->create(['tenant_id' => $this->tenant->id]));
    }

    private function torneo(string $nombre)
    {
        return app(TorneoService::class)->create([
            'nombre' => $nombre, 'anio' => 2026, 'fecha_inicio' => '2026-12-26', 'tipo_competicion' => 'LIGA',
        ]);
    }

    private function inscribir(int $torneoId, int $categoriaId, int $n): void
    {
        $equipo = Equipo::create(['tenant_id' => $this->tenant->id, 'nombre' => "E{$n}", 'slug' => "e{$n}"]);

        app(InscripcionService::class)->inscribirEquipo([
            'torneo_id' => $torneoId, 'categoria_id' => $categoriaId, 'equipo_id' => $equipo->id,
        ]);
    }

    private function assertRechazado(callable $accion): void
    {
        try {
            $accion();
            $this->fail('Debió rechazarse por el límite del plan.');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Mejora tu plan', $e->getMessage());
        }
    }

    public function test_en_un_plan_de_pago_al_finalizar_se_libera_el_cupo(): void
    {
        $this->plan->update(['precio' => 19.99]);
        $primero = $this->torneo('Relámpago 1');
        $this->assertRechazado(fn () => $this->torneo('Relámpago 2'));

        $primero->update(['estado' => 'FINALIZADO']);
        $this->assertNotNull($this->torneo('Relámpago 2'));
    }

    public function test_el_limite_avisa_con_toast_y_borrar_el_torneo_libera_el_cupo(): void
    {
        Role::create(['name' => 'Administrador Liga']);
        auth()->user()->assignRole('Administrador Liga');
        Permission::create(['name' => 'torneos.editar']);
        auth()->user()->givePermissionTo('torneos.editar');
        $datos = ['nombre' => 'Relámpago', 'anio' => 2026, 'fecha_inicio' => '2026-12-26', 'tipo_competicion' => 'LIGA'];

        $this->post(route('tenant.torneos.store'), $datos)->assertSessionHas('success');
        $this->post(route('tenant.torneos.store'), ['nombre' => 'Otro'] + $datos)
            ->assertSessionHas('error')
            ->assertSessionHasErrors('plan');

        Torneo::first()->delete();

        // Mismo nombre que el borrado: debe permitirse
        $this->post(route('tenant.torneos.store'), $datos)->assertSessionHasNoErrors();
        $this->assertSame(1, Torneo::count());
    }

    public function test_limita_equipos_por_categoria_y_categorias_por_torneo(): void
    {
        $torneo = $this->torneo('Relámpago');
        [$sub8, $sub10, $master] = collect(['Sub 8', 'Sub 10', 'Máster'])
            ->map(fn ($n) => Categoria::create(['tenant_id' => $this->tenant->id, 'nombre' => $n])->id)->all();

        $this->inscribir($torneo->id, $sub8, 1);
        $this->inscribir($torneo->id, $sub8, 2);
        $this->assertRechazado(fn () => $this->inscribir($torneo->id, $sub8, 3));

        $this->inscribir($torneo->id, $sub10, 4);
        $this->assertRechazado(fn () => $this->inscribir($torneo->id, $master, 5));
    }

    public function test_aprobar_un_pago_suma_la_duracion_del_plan_una_sola_vez(): void
    {
        $this->plan->update(['precio' => 10]);
        $pago = Pago::create([
            'tenant_id' => $this->tenant->id, 'suscripcion_id' => $this->suscripcion->id,
            'plan_id' => $this->plan->id, 'monto' => 10, 'fecha_pago' => now(),
            'metodo_pago' => 'EFECTIVO', 'estado' => 'PENDIENTE',
        ]);
        $esperada = now()->addDays(365)->toDateString();

        app(PagoService::class)->aprobar($pago);
        app(PagoService::class)->aprobar($pago);

        $this->assertSame($esperada, $this->suscripcion->fresh()->fecha_fin->toDateString());
    }

    public function test_el_administrador_ve_su_plan_y_su_consumo_aun_vencido(): void
    {
        foreach (['Administrador Liga', 'Editor', 'Operador'] as $rol) {
            Role::create(['name' => $rol]);
        }
        auth()->user()->assignRole('Administrador Liga');
        $this->torneo('Relámpago');
        $this->suscripcion->update(['fecha_fin' => now()->subDay()->toDateString()]);

        $this->get(route('tenant.plan.index'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Tenant/Plan/Index', false)
            ->where('suscripcion.vigente', false)
            ->where('plan.nombre', 'Gratis')
            ->where('consumo.0.usados', 1)
            ->where('consumo.0.limite', 1));
    }

    public function test_el_gratis_es_un_solo_campeonato_y_lo_jugado_no_se_borra(): void
    {
        $torneo = $this->torneo('Relámpago');
        $torneo->update(['estado' => 'FINALIZADO']);

        $this->assertRechazado(fn () => $this->torneo('Otro'));

        try {
            app(TorneoService::class)->destroy($torneo);
            $this->fail('No debió borrarse.');
        } catch (ValidationException) {
            $this->assertNotSoftDeleted($torneo);
        }
    }

    public function test_el_gratis_limita_categorias_y_solo_se_usa_una_vez(): void
    {
        app(CategoriaService::class)->create(['tenant_id' => $this->tenant->id, 'nombre' => 'Sub 8']);
        app(CategoriaService::class)->create(['tenant_id' => $this->tenant->id, 'nombre' => 'Sub 10']);
        $this->assertRechazado(fn () => app(CategoriaService::class)->create(['tenant_id' => $this->tenant->id, 'nombre' => 'Máster']));

        $pasa = fn (?Suscripcion $actual) => validator(
            ['plan_id' => $this->plan->id],
            ['plan_id' => [new PlanGratisUnaVez($this->tenant->id, $actual)]],
        )->passes();

        $this->assertFalse($pasa(null));
        $this->assertTrue($pasa($this->suscripcion));
    }

    public function test_no_borra_un_plan_con_suscripciones(): void
    {
        $this->assertFalse(app(PlanService::class)->delete($this->plan));
        $this->assertDatabaseHas('suscripcions', ['id' => $this->suscripcion->id]);
    }
}
