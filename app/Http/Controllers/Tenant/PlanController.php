<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Services\Tenant\PlanService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function __construct(protected PlanService $service) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Tenant/Plan/Index', $this->service->resumen((int) $request->user()->tenant_id));
    }
}
