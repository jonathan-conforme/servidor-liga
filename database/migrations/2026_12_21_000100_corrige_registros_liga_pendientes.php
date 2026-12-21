<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            // Era `timestamp NOT NULL` y era la primera columna de ese tipo: en MySQL 5.7 y MariaDB
            // (explicit_defaults_for_timestamp = OFF) recibía ON UPDATE CURRENT_TIMESTAMP y cualquier
            // UPDATE que no la nombrara la ponía en "ahora", dejando el código vencido al nacer.
            // DATETIME nunca se actualiza solo.
            $table->dateTime('expira_en')->nullable()->change();

            // El correo se verifica primero; nombre y cédula se piden después del código.
            $table->string('name')->nullable()->change();
            $table->string('cedula', 20)->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('registros_liga_pendientes')->whereNull('name')->orWhereNull('cedula')->orWhereNull('expira_en')->delete();

        Schema::table('registros_liga_pendientes', function (Blueprint $table) {
            $table->timestamp('expira_en')->nullable(false)->change();
            $table->string('name')->nullable(false)->change();
            $table->string('cedula', 20)->nullable(false)->change();
        });
    }
};
