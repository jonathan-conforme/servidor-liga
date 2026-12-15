<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('push_dispositivos', function (Blueprint $table) {
            $table->id();
            $table->char('endpoint_hash', 64)->unique();
            $table->timestamps();
        });

        // Un mismo dispositivo puede seguir varias ligas
        Schema::create('push_dispositivo_liga', function (Blueprint $table) {
            $table->foreignId('push_dispositivo_id')->constrained('push_dispositivos')->cascadeOnDelete();
            $table->unsignedBigInteger('tenant_id')->index();
            $table->primary(['push_dispositivo_id', 'tenant_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('push_dispositivo_liga');
        Schema::dropIfExists('push_dispositivos');
    }
};
