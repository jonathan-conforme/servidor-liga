<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->boolean('permite_notificaciones')->default(true);
        });
        DB::table('plans')->where('precio', '<=', 0)->update(['permite_notificaciones' => false]);

        // El plan gratis se usa una sola vez, aunque luego la liga cambie de plan
        Schema::table('tenants', function (Blueprint $table) {
            $table->boolean('plan_gratis_usado')->default(false);
        });
        DB::table('tenants')
            ->whereIn('id', DB::table('suscripcions')
                ->join('plans', 'plans.id', '=', 'suscripcions.plan_id')
                ->where('plans.precio', '<=', 0)
                ->select('suscripcions.tenant_id'))
            ->update(['plan_gratis_usado' => true]);
    }

    public function down(): void
    {
        Schema::table('plans', fn (Blueprint $table) => $table->dropColumn('permite_notificaciones'));
        Schema::table('tenants', fn (Blueprint $table) => $table->dropColumn('plan_gratis_usado'));
    }
};
