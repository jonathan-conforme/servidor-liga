<?php

namespace App\Models\SuperAdmin;

use App\Http\Middleware\CheckTenantSubscription;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Suscripcion extends Model
{
    protected $fillable = [
        'tenant_id',
        'plan_id',
        'fecha_inicio',
        'fecha_fin',
        'estado',
        'precio_pagado',

    ];

    protected $casts = [
        'fecha_inicio' => 'date:Y-m-d',
        'fecha_fin' => 'date:Y-m-d',
        'precio_pagado' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        $olvidar = fn (self $s) => CheckTenantSubscription::forgetCache((int) $s->tenant_id);

        static::saved($olvidar);
        static::saved(function (self $s) {
            if (Plan::find($s->plan_id)?->esGratis()) {
                Tenant::whereKey($s->tenant_id)->toBase()->update(['plan_gratis_usado' => true]);
            }
        });
        static::deleted($olvidar);
    }

    /** Activa y que no haya terminado; el último día todavía cuenta. */
    public function scopeVigente(Builder $query): Builder
    {
        return $query->where('estado', 'ACTIVA')->whereDate('fecha_fin', '>=', now()->toDateString());
    }

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }
    public function pagos()
{
    return $this->hasMany(Pago::class);
}
}
