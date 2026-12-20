<?php

namespace App\Http\Requests\Tenant\Onboarding;

use App\Http\Requests\Tenant\Torneo\Concerns\ValidaFormatoTorneo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreTorneoCategoriaOnboardingRequest extends FormRequest
{
    use ValidaFormatoTorneo;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $tenantId = $this->user()->tenant_id;

        return array_merge([
            'nombre' => ['required', 'string', 'max:255',
                Rule::unique('torneos')->where('tenant_id', $tenantId)->whereNull('deleted_at')],
            'anio' => ['required', 'integer', 'digits:4', 'min:2024'],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin' => ['nullable', 'date', 'after_or_equal:fecha_inicio'],

            'categoria_nombre' => ['required', 'string', 'max:255',
                Rule::unique('categorias', 'nombre')->where('tenant_id', $tenantId)],
            'categoria_descripcion' => ['nullable', 'string', 'max:500'],
            'categoria_edad_min' => ['nullable', 'integer', 'min:4', 'max:99'],
            'categoria_edad_max' => ['nullable', 'integer', 'min:4', 'max:99', 'gte:categoria_edad_min'],
        ], $this->reglasFormato());
    }

    public function withValidator(Validator $validator): void
    {
        $this->validarLlaves($validator);
    }
}
