<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('noticias', function (Blueprint $table) {
            $table->foreignId('torneo_id')
                ->nullable()
                ->after('tenant_id')
                ->constrained('torneos')
                ->nullOnDelete();

            $table->index(['tenant_id', 'torneo_id', 'publicado']);
        });

        Schema::table('galerias', function (Blueprint $table) {
            $table->foreignId('torneo_id')
                ->nullable()
                ->after('tenant_id')
                ->constrained('torneos')
                ->nullOnDelete();

            $table->index(['tenant_id', 'torneo_id', 'activo']);
        });
    }

    public function down(): void
    {
        Schema::table('noticias', function (Blueprint $table) {
            $table->dropConstrainedForeignId('torneo_id');
        });

        Schema::table('galerias', function (Blueprint $table) {
            $table->dropConstrainedForeignId('torneo_id');
        });
    }
};
