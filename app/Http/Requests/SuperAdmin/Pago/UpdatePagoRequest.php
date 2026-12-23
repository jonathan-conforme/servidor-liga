<?php

namespace App\Http\Requests\SuperAdmin\Pago;

use App\Models\SuperAdmin\Suscripcion;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePagoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'suscripcion_id' => ['required', 'exists:suscripcions,id', function ($atributo, $valor, $fallar) {
                if (Suscripcion::with('plan')->find($valor)?->plan?->esGratis()) {
                    $fallar('El plan gratis no se renueva con pagos. Cambia la liga a un plan de pago.');
                }
            }],
            'tenant_id' => ['required', 'exists:tenants,id'],
            'plan_id' => ['required', 'exists:plans,id'],
            'monto' => ['required', 'numeric', 'min:1'],
            'fecha_pago' => ['required', 'date'],
            'metodo_pago' => ['required', 'in:EFECTIVO,TRANSFERENCIA,PAYPAL,STRIPE'],
            'estado' => ['required', 'in:PENDIENTE,PAGADO,ANULADO,FALLIDO'],
            'referencia' => ['nullable', 'string'],
            'observacion' => ['nullable', 'string'],
        ];
    }

    /** La liga y el plan salen de la suscripción elegida, no del formulario. */
    protected function prepareForValidation(): void
    {
        $suscripcion = Suscripcion::find($this->input('suscripcion_id'));

        $this->merge([
            'tenant_id' => $suscripcion?->tenant_id,
            'plan_id' => $suscripcion?->plan_id,
        ]);
    }
}
