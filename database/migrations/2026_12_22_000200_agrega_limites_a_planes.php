<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // null = ilimitado
        Schema::table('plans', function (Blueprint $table) {
            $table->integer('max_categorias')->nullable();
            $table->integer('max_equipos_categoria')->nullable();
            $table->integer('max_jugadores_plantilla')->nullable();
        });

        // Plan gratis: campeonato relámpago
        DB::table('plans')->where('precio', '<=', 0)->update([
            'limite_usuarios' => 1,
            'max_torneos' => 1,
            'max_categorias' => 2,
            'max_equipos_categoria' => 8,
            'max_equipos' => 16,
            'max_jugadores_plantilla' => 18,
            'max_jugadores' => 288,
        ]);
    }

    public function down(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->dropColumn(['max_categorias', 'max_equipos_categoria', 'max_jugadores_plantilla']);
        });
    }
};
