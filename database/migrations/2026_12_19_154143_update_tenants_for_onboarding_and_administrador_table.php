<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropUnique(['administrador']);
            $table->json('onboarding_estado')->nullable()->after('activo');
            $table->timestamp('onboarding_completado_at')->nullable()->after('onboarding_estado');
        });
    }

    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn(['onboarding_estado', 'onboarding_completado_at']);
            $table->unique('administrador');
        });
    }
};
