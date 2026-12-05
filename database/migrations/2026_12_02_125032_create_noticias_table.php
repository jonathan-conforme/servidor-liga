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
        Schema::create('noticias', function (Blueprint $table) {
            $table->id();$table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('titulo');
            $table->string('slug');
            $table->text('resumen');
            $table->longText('contenido');
            $table->string('imagen')->nullable();
            $table->boolean('publicado')->default(false);
            $table->timestamp('fecha_publicacion')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'slug'], 'noticias_tenant_slug_unique');
            $table->index(['tenant_id', 'publicado', 'fecha_publicacion']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('noticias');
    }
};
