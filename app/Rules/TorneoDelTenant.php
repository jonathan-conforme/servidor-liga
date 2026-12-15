<?php

namespace App\Rules;

use App\Models\Tenant\Torneo;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class TorneoDelTenant implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (blank($value)) {
            return;
        }

        $existe = Torneo::where('id', $value)
            ->where('tenant_id', auth()->user()?->tenant_id)
            ->exists();

        if (!$existe) {
            $fail('El campeonato seleccionado no es válido para esta liga.');
        }
    }
}
