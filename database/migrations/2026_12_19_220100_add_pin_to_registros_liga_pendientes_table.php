<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            $table->dropUnique(['token_hash']);
        });

        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            $table->dropColumn('token_hash');
            $table->string('pin_hash', 64)->nullable()->after('password_hash');
            $table->unsignedTinyInteger('intentos')->default(0)->after('pin_hash');
            $table->string('nombre_liga')->nullable()->after('telefono');
            $table->timestamp('pin_enviado_en')->nullable()->after('intentos');
        });
    }

    public function down(): void
    {
        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            $table->dropColumn(['pin_hash', 'intentos', 'nombre_liga', 'pin_enviado_en']);
            $table->string('token_hash', 64)->nullable()->unique();
        });
    }
};
