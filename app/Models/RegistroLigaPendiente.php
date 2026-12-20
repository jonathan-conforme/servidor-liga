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
        'token_hash',
        'expira_en',
        'consumido_en',
    ];

    protected $hidden = [
        'password_hash',
        'token_hash',
    ];

    protected function casts(): array
    {
        return [
            'expira_en' => 'datetime',
            'consumido_en' => 'datetime',
        ];
    }

    public function estaVigente(): bool
    {
        return $this->consumido_en === null && $this->expira_en->isFuture();
    }
}
