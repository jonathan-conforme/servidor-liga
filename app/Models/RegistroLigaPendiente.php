<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistroLigaPendiente extends Model
{
    protected $table = 'registros_liga_pendientes';

    protected $fillable = [
        'name',
        'email',
        'cedula',
        'telefono',
        'password_hash',
        'google_id',
        'nombre_liga',
        'pin_hash',
        'intentos',
        'pin_enviado_en',
        'expira_en',
        'consumido_en',
    ];

    protected $hidden = [
        'password_hash',
        'pin_hash',
    ];

    protected function casts(): array
    {
        return [
            'expira_en' => 'datetime',
            'consumido_en' => 'datetime',
            'pin_enviado_en' => 'datetime',
        ];
    }

    public function estaVigente(): bool
    {
        return $this->consumido_en === null && $this->expira_en?->isFuture() === true;
    }
}
