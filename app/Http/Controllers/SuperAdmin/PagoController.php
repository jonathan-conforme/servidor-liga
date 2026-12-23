<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Requests\SuperAdmin\Pago\StorePagoRequest;
use App\Http\Requests\SuperAdmin\Pago\UpdatePagoRequest;
use App\Services\SuperAdmin\PagoService;
use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Pago;
use Inertia\Inertia;

class PagoController extends Controller
{
    public function __construct(
        protected PagoService $service
    ) {}

    public function index()
    {
        return Inertia::render('SuperAdmin/Pagos/Index', [
            'pagos' => Pago::with(['suscripcion.tenant', 'suscripcion.plan'])
                ->latest()
                ->paginate(15),
            'suscripciones' => Suscripcion::with(['tenant', 'plan'])->get(),
        ]);
    }

    public function store(
        StorePagoRequest $request
    ) {
        $this->service->create(
            $request->validated()
        );

        // El pago se registra desde un modal: se vuelve a la página donde estaba
        return back()->with('success', 'Pago registrado correctamente');
    }

    public function update(
        UpdatePagoRequest $request,
        Pago $pago
    ) {
        $this->service->update(
            $pago,
            $request->validated()
        );

        return back()->with('success', 'Pago actualizado');
    }

    public function destroy(
        Pago $pago
    ) {
        $this->service->delete(
            $pago
        );

        return back()->with(
            'success',
            'Pago eliminado'
        );
    }

    public function aprobar(
        Pago $pago
    ) {
        $this->service->aprobar(
            $pago
        );

        return back()->with(
            'success',
            'Pago aprobado'
        );
    }

    public function anular(
        Pago $pago
    ) {
        $this->service->anular(
            $pago
        );

        return back()->with(
            'warning',
            'Pago anulado'
        );
    }
}
