<?php

namespace App\Http\Requests\Tenant\Campeon;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCampeonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $tenantId = auth()->user()->tenant_id;
        $campeon = $this->route('campeon');

        return [
            'torneo_id' => [
                'required',
                Rule::exists('torneos', 'id')->where('tenant_id', $tenantId),
            ],
            'categoria_id' => [
                'required',
                Rule::exists('categorias', 'id')->where('tenant_id', $tenantId),
            ],
            'equipo_id' => [
                'required',
                Rule::exists('equipos', 'id')->where('tenant_id', $tenantId),
            ],
            'posicion' => [
                'required',
                'string',
                'max:100',
                Rule::unique('campeones')
                    ->where(fn ($query) => $query
                        ->where('torneo_id', $this->input('torneo_id'))
                        ->where('categoria_id', $this->input('categoria_id'))
                    )
                    ->ignore($campeon?->id),
            ],
            'foto_premiacion' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }
}
