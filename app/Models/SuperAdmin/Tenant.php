<?php

namespace App\Models\SuperAdmin;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class Tenant extends Model
{
    protected $fillable = [
        'nombre',
        'subdominio',
        'logo',
        'activo',
        'slug',
        'email',
        'telefono',
        'direccion',
        'administrador',
        'cedula',
        'ciudad',
        'provincia',
        'canton',
        'onboarding_estado',
    'onboarding_completado_at',

    ];

    protected $casts = [
        'activo' => 'boolean',
        'onboarding_estado' => 'array',
        'onboarding_completado_at' => 'datetime',
    ];


    public function users()
    {
        return $this->hasMany(User::class);
    }
    public function suscripciones()
{
    return $this->hasMany(Suscripcion::class);
}
}
