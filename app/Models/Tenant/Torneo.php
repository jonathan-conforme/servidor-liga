<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Torneo extends Model
{
    use BelongsToTenant, SoftDeletes;

    protected $table = 'torneos';

    protected $guarded = ['id'];

    protected $casts = [
        'fecha_inicio'          => 'date',
        'fecha_fin'             => 'date',
        'ida_vuelta'            => 'boolean',
        'gol_visitante'         => 'boolean',
        'penales'               => 'boolean',
        'final_ida_vuelta'      => 'boolean',
        'clasificados_liga'     => 'integer',
    ];

    public function grupos()
    {
        return $this->hasMany(Grupo::class);
    }

    public function equipoTorneos()
    {
        return $this->hasMany(EquipoTorneo::class);
    }

    public function jornadas(): HasMany
    {
        return $this->hasMany(Jornada::class);
    }

    public function partidos(): HasMany
    {
        return $this->hasMany(Partido::class);
    }

}
