<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pantallas de bienvenida (términos, plan, nombre) que se completan una sola vez.
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('terminos_aceptados_en')->nullable();
            $table->boolean('acepta_novedades')->default(false);
            $table->timestamp('bienvenida_completada_en')->nullable();
        });

        // Quien ya tenía cuenta no debe volver a pasar por la bienvenida.
        DB::table('users')->update([
            'terminos_aceptados_en' => now(),
            'bienvenida_completada_en' => now(),
        ]);

        // El registro ya no pide cédula: se completa después, dentro del panel.
        Schema::table('tenants', function (Blueprint $table) {
            $table->string('cedula')->nullable()->change();
        });

        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            $table->string('cedula', 20)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['terminos_aceptados_en', 'acepta_novedades', 'bienvenida_completada_en']);
        });
    }
};
