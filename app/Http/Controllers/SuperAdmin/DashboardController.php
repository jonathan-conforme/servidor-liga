<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SuperAdmin\DashboardRequest;
use App\Models\SuperAdmin\Tenant;
use App\Services\SuperAdmin\DashboardService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardService $service
    ) {}

    public function __invoke(DashboardRequest $request)
    {
        $tenantId = $request->integer('tenant') ?: null;

        return Inertia::render('SuperAdmin/Dashboard', [
            ...$this->service->metricas($tenantId),
            'tenants' => Tenant::orderBy('nombre')->get(['id', 'nombre']),
            'tenantId' => $tenantId,
        ]);
    }
}
