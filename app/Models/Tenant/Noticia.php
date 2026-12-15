<?php

namespace App\Models\Tenant;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Noticia extends Model
{
    use HasFactory;

    protected $table = 'noticias';

    protected $fillable = [
        'tenant_id',
        'torneo_id',
        'titulo',
        'slug',
        'resumen',
        'contenido',
        'imagen',
        'publicado',
        'fecha_publicacion',
    ];

    protected function casts(): array
    {
        return [
            'publicado' => 'boolean',
            'fecha_publicacion' => 'datetime',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function scopePublicadas(Builder $query): Builder
    {
        return $query->where('publicado', true)
            ->orderByDesc('fecha_publicacion')
            ->orderByDesc('created_at');
    }

    public function torneo()
    {
        return $this->belongsTo(Torneo::class);
    }
}
