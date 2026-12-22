<?php

namespace App\Http\Requests\Tenant\Inscripcion;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRosterRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'equipo_torneo_id'            => ['required', Rule::exists('equipo_torneo', 'id')->where('tenant_id', $this->user()->tenant_id)],
            'jugadores'                   => ['required', 'array'],
            'jugadores.*.jugador_id'      => ['required', Rule::exists('jugadores', 'id')->where('tenant_id', $this->user()->tenant_id)],
            'jugadores.*.numero_camiseta' => ['nullable', 'integer', 'min:1', 'max:99'],
        ];
    }
}
