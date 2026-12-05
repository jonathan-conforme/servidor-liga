<?php

namespace App\Models\Tenant;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transferencia extends Model
{
    use HasFactory;

    protected $table = 'transferencias';

    protected $fillable = [
        'tenant_id',
        'jugador_id',
        'torneo_id',
        'equipo_origen_id',
        'equipo_destino_id',
        'fecha_transferencia',
        'observaciones',
        'aprobada',
    ];

    protected function casts(): array
    {
        return [
            'fecha_transferencia' => 'date',
            'aprobada' => 'boolean',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function jugador(): BelongsTo
    {
        return $this->belongsTo(Jugador::class);
    }

    public function torneo(): BelongsTo
    {
        return $this->belongsTo(Torneo::class);
    }

    public function equipoOrigen(): BelongsTo
    {
        return $this->belongsTo(Equipo::class, 'equipo_origen_id');
    }

    public function equipoDestino(): BelongsTo
    {
        return $this->belongsTo(Equipo::class, 'equipo_destino_id');
    }

    public function scopeAprobadas(Builder $query): Builder
    {
        return $query->where('aprobada', true)->orderByDesc('fecha_transferencia');
    }
}
