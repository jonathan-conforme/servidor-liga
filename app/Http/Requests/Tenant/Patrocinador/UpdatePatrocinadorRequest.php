<?php

namespace App\Http\Requests\Tenant\Patrocinador;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePatrocinadorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'sitio_web' => ['nullable', 'url', 'max:255'],
            'orden' => ['nullable', 'integer', 'min:0'],
            'activo' => ['boolean'],
        ];
    }
}
