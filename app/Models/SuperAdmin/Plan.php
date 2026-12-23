<?php

namespace App\Models\SuperAdmin;

use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $fillable = [
        'nombre',
        'descripcion',
        'precio',
        'duracion_dias',
        'limite_usuarios',
        'max_equipos',
        'max_jugadores',
        'max_torneos',
        'max_categorias',
        'max_equipos_categoria',
        'max_jugadores_plantilla',
        'permite_noticias',
        'permite_notificaciones',
        'permite_galerias',
        'permite_estadisticas',
        'soporte_prioritario',
        'activo'
    ];
    protected $casts = [
        'activo' => 'boolean',
        'duracion_dias' => 'integer',
        'precio' => 'decimal:2',
    ];
    public function suscripciones()
{
    return $this->hasMany(Suscripcion::class);
}

    public function esGratis(): bool
    {
        return (float) $this->precio <= 0;
    }
}
