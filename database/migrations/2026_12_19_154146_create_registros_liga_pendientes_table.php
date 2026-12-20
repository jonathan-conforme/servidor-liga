<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registros_liga_pendientes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('cedula', 20)->unique();
            $table->string('telefono', 20)->nullable();
            $table->string('password_hash')->nullable();
            $table->string('google_id')->nullable()->index();
            $table->string('token_hash', 64)->unique();
            $table->timestamp('expira_en');
            $table->timestamp('consumido_en')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registros_liga_pendientes');
    }
};
