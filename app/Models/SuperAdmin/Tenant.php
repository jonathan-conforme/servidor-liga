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
        'color_principal',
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

    /** Convierte #abc en #aabbcc y deja el color en minúsculas. */
    public static function normalizarColor(string $color): string
    {
        $hex = strtolower(ltrim($color, '#'));

        if (strlen($hex) === 3) {
            $hex = $hex[0].$hex[0].$hex[1].$hex[1].$hex[2].$hex[2];
        }

        return '#'.$hex;
    }

    /** Convierte #abc en #aabbcc y deja el color en minúsculas. */
    public static function normalizarColor(string $color): string
    {
        $hex = strtolower(ltrim($color, '#'));

        if (strlen($hex) === 3) {
            $hex = $hex[0].$hex[0].$hex[1].$hex[1].$hex[2].$hex[2];
        }

        return '#'.$hex;
    }

    public function users()
    {
        return $this->hasMany(User::class);
    }
    public function suscripciones()
{
    return $this->hasMany(Suscripcion::class);
}
}
