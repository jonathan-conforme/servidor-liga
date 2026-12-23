<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Categoria;
use App\Models\Tenant\EquipoTorneo;
use Illuminate\Support\Facades\DB;

class CategoriaService
{
    public function index()
    {
        return Categoria::latest()->paginate(10);
    }

    public function create(array $data)
    {
        $tenantId = (int) auth()->user()->tenant_id;

        return DB::transaction(function () use ($data, $tenantId) {
            PlanLimitesService::verificar(
                $tenantId,
                'max_categorias',
                fn () => Categoria::where('tenant_id', $tenantId)->count(),
                'Tu plan permite :max categorías.',
            );

            return Categoria::create($data);
        });
    }

    public function update(Categoria $categoria, array $data)
    {
        $categoria->update($data);
        return $categoria;
    }

    public function delete(Categoria $categoria)
    {
        // Borrarla arrastraría en cascada sus inscripciones
        if (EquipoTorneo::where('categoria_id', $categoria->id)->exists()) {
            PlanLimitesService::bloquear('No se puede eliminar una categoría con equipos inscritos.');
        }

        $categoria->delete();
    }
}
