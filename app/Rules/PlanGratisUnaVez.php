<?php

namespace App\Rules;

use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class PlanGratisUnaVez implements ValidationRule
{
    public function __construct(private readonly mixed $tenantId, private readonly ?Suscripcion $actual = null) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! Plan::find($value)?->esGratis()) {
            return;
        }

        // Editar la suscripción que ya es gratis no cuenta como usarlo otra vez
        if ($this->actual?->plan?->esGratis() && (int) $this->actual->tenant_id === (int) $this->tenantId) {
            return;
        }

        if (Tenant::whereKey($this->tenantId)->where('plan_gratis_usado', true)->exists()) {
            $fail('Esta liga ya usó el plan gratis. Elige un plan de pago.');
        }
    }
}
