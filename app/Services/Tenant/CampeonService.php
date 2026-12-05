<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Campeon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class CampeonService
{
    public function listarPaginado(int $porPagina = 15): LengthAwarePaginator
    {
        return Campeon::with(['torneo:id,nombre', 'categoria:id,nombre', 'equipo:id,nombre,escudo'])
            ->where('tenant_id', auth()->user()->tenant_id)
            ->latest()
            ->paginate($porPagina);
    }

    public function crear(array $data): Campeon
    {
        $data['tenant_id'] = auth()->user()->tenant_id;

        if (isset($data['foto_premiacion']) && $data['foto_premiacion'] instanceof UploadedFile) {
            $data['foto_premiacion'] = $data['foto_premiacion']->store('campeones/premiaciones', 'public');
        }

        return Campeon::create($data);
    }

    public function actualizar(Campeon $campeon, array $data): Campeon
    {
        if (isset($data['foto_premiacion']) && $data['foto_premiacion'] instanceof UploadedFile) {
            if ($campeon->foto_premiacion) {
                Storage::disk('public')->delete($campeon->foto_premiacion);
            }
            $data['foto_premiacion'] = $data['foto_premiacion']->store('campeones/premiaciones', 'public');
        } else {
            unset($data['foto_premiacion']);
        }

        $campeon->update($data);

        return $campeon;
    }

    public function eliminar(Campeon $campeon): void
    {
        if ($campeon->foto_premiacion) {
            Storage::disk('public')->delete($campeon->foto_premiacion);
        }

        $campeon->delete();
    }
}
