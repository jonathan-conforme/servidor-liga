<?php

namespace App\Http\Requests\Tenant\Partido;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEventoPartidoRequest extends FormRequest
{
    // 1. Eventos del reloj/marcador (no llevan jugador ni equipo)
    private const EVENTOS_DE_TIEMPO = [
        'INICIO',
        'ENTRETIEMPO',
        'FIN',
        'FIN_PENALES',
    ];

    // 2. Eventos individuales (obligan a elegir equipo y jugador)
    private const EVENTOS_CON_JUGADOR = [
        'GOL',
        'AUTOGOL',
        'AMARILLA',
        'ROJA',
        'CAMBIO',
        'PENAL_ANOTADO',
        'PENAL_FALLADO',
    ];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $tenantId = $this->route('partido')?->tenant_id ?? auth()->user()?->tenant_id;

        $todosLosEventos = array_merge(self::EVENTOS_DE_TIEMPO, self::EVENTOS_CON_JUGADOR);
        $requiereJugador = 'required_if:tipo,' . implode(',', self::EVENTOS_CON_JUGADOR);

        $equipoValido = Rule::exists('equipos', 'id')->where('tenant_id', $tenantId);
        $jugadorValido = Rule::exists('jugadores', 'id')->where('tenant_id', $tenantId);

        return [
            'tipo' => ['required', Rule::in($todosLosEventos)],
            'minuto' => ['nullable', 'integer', 'min:0', 'max:130'],

            // Obligatorios solo si el evento está en EVENTOS_CON_JUGADOR
            'equipo_id' => ['nullable', $requiereJugador, 'integer', $equipoValido],
            'jugador_id' => ['nullable', $requiereJugador, 'integer', $jugadorValido],

            // Obligatorio solo cuando es un CAMBIO
            'jugador_ingresa_id' => [
                'nullable',
                'required_if:tipo,CAMBIO',
                'different:jugador_id',
                'integer',
                $jugadorValido,
            ],

            'descripcion' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $partido = $this->route('partido');

            if ($partido && $partido->estado === 'FINALIZADO') {
                $validator->errors()->add(
                    'tipo',
                    'No se pueden añadir eventos a un partido que ya ha sido finalizado.'
                );
            }
        });
    }

    public function messages(): array
    {
        return [
            'tipo.required'                  => 'El tipo de evento es obligatorio.',
            'tipo.in'                        => 'El tipo de evento seleccionado no es válido.',
            'equipo_id.required_if'          => 'Debes seleccionar el equipo para registrar este evento.',
            'jugador_id.required_if'         => 'Es obligatorio seleccionar al jugador para registrar el evento.',
            'jugador_ingresa_id.required_if' => 'Debes seleccionar al jugador que ingresa en el cambio.',
            'jugador_ingresa_id.different'   => 'El jugador que ingresa debe ser distinto al que sale.',
        ];
    }
}
