<?php

namespace App\Http\Requests\Tenant\Noticia;

use App\Rules\TorneoDelTenant;
use Illuminate\Foundation\Http\FormRequest;

class StoreNoticiaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'torneo_id' => ['nullable', 'integer', new TorneoDelTenant()],
            'titulo' => ['required', 'string', 'max:255'],
            'resumen' => ['required', 'string', 'max:500'],
            'contenido' => ['required', 'string'],
            'imagen' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'publicado' => ['boolean'],
            'fecha_publicacion' => ['nullable', 'date'],
        ];
    }
}
