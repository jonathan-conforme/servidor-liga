<?php

namespace Tests\Feature\Tenant;

use App\Models\PushDispositivo;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\Tenant\Partido;
use App\Notifications\EventoLigaPush;
use App\Services\Tenant\EventoPartidoService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class NotificacionPushTest extends TestCase
{
    use RefreshDatabase;

    public function test_un_evento_del_partido_avisa_solo_si_el_plan_lo_permite(): void
    {
        Notification::fake();
        $plan = Plan::create([
            'nombre' => 'Amateur', 'precio' => 20, 'duracion_dias' => 30,
            'limite_usuarios' => 2, 'max_torneos' => 2, 'permite_notificaciones' => true,
        ]);
        $tenant = Tenant::create([
            'nombre' => 'Liga', 'slug' => 'liga', 'subdominio' => 'liga', 'email' => 'liga@test.ec',
            'cedula' => '1710034065', 'administrador' => 'Admin',
        ]);
        Suscripcion::create([
            'tenant_id' => $tenant->id, 'plan_id' => $plan->id, 'estado' => 'ACTIVA',
            'fecha_inicio' => now()->toDateString(), 'fecha_fin' => now()->addDays(30)->toDateString(),
        ]);

        $this->get('/ligas/liga/manifest.webmanifest')->assertOk()->assertJsonPath('start_url', '/ligas/liga');

        // Solo interesa el aviso: se omiten las relaciones del partido
        DB::statement('PRAGMA defer_foreign_keys = ON');
        $id = DB::table('partidos')->insertGetId([
            'tenant_id' => $tenant->id, 'torneo_id' => 1, 'jornada_id' => 1,
            'equipo_local_id' => 1, 'equipo_visitante_id' => 2,
        ]);

        $dispositivo = PushDispositivo::create(['endpoint_hash' => str_repeat('a', 64)]);
        DB::table('push_dispositivo_liga')->insert(['push_dispositivo_id' => $dispositivo->id, 'tenant_id' => $tenant->id]);

        $servicio = app(EventoPartidoService::class);
        $servicio->recalcularPartido(Partido::find($id), 'INICIO');
        Notification::assertSentTo($dispositivo, EventoLigaPush::class);

        Notification::fake();
        $servicio->recalcularPartido(Partido::find($id), 'GOL', true);
        Notification::assertNothingSent();

        $plan->update(['permite_notificaciones' => false]);
        $servicio->recalcularPartido(Partido::find($id), 'ENTRETIEMPO');
        Notification::assertNothingSent();
    }
}
