<?php


namespace App\Services\SuperAdmin;

use App\Models\SuperAdmin\Plan;

class PlanService
{
    public function create(array $data): Plan
    {
        return Plan::create($data);
    }

    public function update(Plan $plan, array $data): Plan
    {
        $plan->update($data);
        return $plan;
    }

    public function delete(Plan $plan): ?bool
    {
        // Borrarlo arrastraría en cascada sus suscripciones y pagos
        if ($plan->suscripciones()->exists()) {
            return false;
        }

        return $plan->delete();
    }
}
