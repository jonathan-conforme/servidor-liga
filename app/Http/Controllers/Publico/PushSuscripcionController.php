<?php

namespace App\Http\Controllers\Publico;

use App\Http\Controllers\Controller;
use App\Models\PushDispositivo;
use App\Models\SuperAdmin\Tenant;
use App\Services\Tenant\PlanLimitesService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PushSuscripcionController extends Controller
{
    public function store(Request $request, Tenant $tenant)
    {
        abort_unless((bool) $tenant->activo, 404);
        abort_unless((bool) PlanLimitesService::plan($tenant->id)?->permite_notificaciones, 403);

        $datos = $request->validate([
            // Solo servicios push conocidos: el servidor enviará peticiones a esta URL
            'endpoint' => ['required', 'string', 'max:500', 'regex:#^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)/#i'],
            'keys.p256dh' => ['required', 'string', 'max:255'],
            'keys.auth' => ['required', 'string', 'max:255'],
        ]);

        $dispositivo = PushDispositivo::firstOrCreate([
            'endpoint_hash' => hash('sha256', $datos['endpoint']),
        ]);

        $dispositivo->updatePushSubscription(
            $datos['endpoint'],
            $datos['keys']['p256dh'],
            $datos['keys']['auth'],
            'aes128gcm'
        );

        DB::table('push_dispositivo_liga')->insertOrIgnore([
            'push_dispositivo_id' => $dispositivo->id,
            'tenant_id' => $tenant->id,
        ]);

        return response()->noContent();
    }

    public function destroy(Request $request, Tenant $tenant)
    {
        $datos = $request->validate(['endpoint' => ['required', 'string', 'max:500']]);

        $dispositivo = PushDispositivo::where('endpoint_hash', hash('sha256', $datos['endpoint']))->first();

        if ($dispositivo) {
            DB::table('push_dispositivo_liga')
                ->where('push_dispositivo_id', $dispositivo->id)
                ->where('tenant_id', $tenant->id)
                ->delete();
        }

        return response()->noContent();
    }
}
