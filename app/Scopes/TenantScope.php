<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        if (! auth()->check()) {
            return;
        }

        $user = auth()->user();

        if ($user->hasRole('Super Admin')) {
            return;
        }

        if (! $user->tenant_id) {
            $builder->whereRaw('1 = 0');
            return;
        }

        $builder->where($model->getTable().'.tenant_id', $user->tenant_id);
    }
}
