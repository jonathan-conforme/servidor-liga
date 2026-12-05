<?php

namespace App\Http\Requests\Tenant\Transferencia;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransferenciaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $tenantId = auth()->user()->tenant_id;

        return [
            'jugador_id' => [
                'required',
                Rule::exists('jugadores', 'id')->where('tenant_id', $tenantId),
            ],
            'torneo_id' => [
                'required',
                Rule::exists('torneos', 'id')->where('tenant_id', $tenantId),
            ],
            'equipo_origen_id' => [
                'nullable',
                Rule::exists('equipos', 'id')->where('tenant_id', $tenantId),
            ],
            'equipo_destino_id' => [
                'required',
                'different:equipo_origen_id',
                Rule::exists('equipos', 'id')->where('tenant_id', $tenantId),
            ],
            'fecha_transferencia' => ['required', 'date'],
            'observaciones' => ['nullable', 'string', 'max:1000'],
            'aprobada' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'equipo_destino_id.different' => 'El equipo de destino debe ser distinto al equipo de origen.',
        ];
    }
}
