<?php

namespace App\Services\Tenant;

use App\Support\PlanLimites;
use App\Models\Tenant\Jugador;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class JugadorService
{
    /**
     * Listar jugadores paginados y ordenados por apellidos
     */
    public function index(int $perPage = 15): LengthAwarePaginator
    {
        return Jugador::orderBy('apellidos', 'asc')
            ->orderBy('nombres', 'asc')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Crear un nuevo jugador
     */
    public function create(array $data): Jugador
    {
        $tenantId = (int) auth()->user()->tenant_id;

        return DB::transaction(function () use ($data, $tenantId) {
            PlanLimites::verificar(
                $tenantId,
                'max_jugadores',
                fn () => Jugador::where('tenant_id', $tenantId)->count(),
                'cedula',
                'Tu plan permite :max jugadores.',
            );

            return Jugador::create($data);
        });
    }

    /**
     * Actualizar los datos de un jugador
     */
    public function update(Jugador $jugador, array $data): bool
    {
        return $jugador->update($data);
    }
}
