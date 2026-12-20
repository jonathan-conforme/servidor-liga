<?php

namespace App\Http\Requests\Auth;

use App\Rules\CedulaEcuadorRule;
use Illuminate\Foundation\Http\FormRequest;

class CompletarRegistroGoogleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'nombre_liga' => ['required', 'string', 'max:120'],
            'cedula' => ['required', 'string', 'digits:10', 'unique:users,cedula', new CedulaEcuadorRule()],
            'telefono' => ['nullable', 'string', 'max:20'],
        ];
    }
}
