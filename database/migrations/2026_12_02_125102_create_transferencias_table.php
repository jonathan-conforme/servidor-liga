<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('transferencias', function (Blueprint $table) {
            $table->id();$table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('jugador_id')->constrained('jugadores')->cascadeOnDelete();
            $table->foreignId('torneo_id')->constrained('torneos')->cascadeOnDelete();
            $table->foreignId('equipo_origen_id')->nullable()->constrained('equipos')->nullOnDelete();
            $table->foreignId('equipo_destino_id')->nullable()->constrained('equipos')->nullOnDelete();
            $table->date('fecha_transferencia');
            $table->text('observaciones')->nullable();
            $table->boolean('aprobada')->default(false);
            $table->timestamps();

            $table->index(['tenant_id', 'torneo_id', 'aprobada']);
            $table->index(['jugador_id', 'fecha_transferencia']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transferencias');
    }
};
