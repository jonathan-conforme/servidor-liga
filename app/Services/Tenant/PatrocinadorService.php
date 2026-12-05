<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Patrocinador;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PatrocinadorService
{
    public function listarPaginado(int $porPagina = 15): LengthAwarePaginator
    {
        return Patrocinador::where('tenant_id', auth()->user()->tenant_id)
            ->orderBy('orden')
            ->orderBy('nombre')
            ->paginate($porPagina);
    }

    public function crear(array $data): Patrocinador
    {
        $data['tenant_id'] = auth()->user()->tenant_id;
        $data['orden'] = $data['orden'] ?? 0;

        if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
            $data['logo'] = $data['logo']->store('patrocinadores/logos', 'public');
        }

        return Patrocinador::create($data);
    }

    public function actualizar(Patrocinador $patrocinador, array $data): Patrocinador
    {
        if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
            if ($patrocinador->logo) {
                Storage::disk('public')->delete($patrocinador->logo);
            }
            $data['logo'] = $data['logo']->store('patrocinadores/logos', 'public');
        } else {
            unset($data['logo']);
        }

        $patrocinador->update($data);

        return $patrocinador;
    }

    public function eliminar(Patrocinador $patrocinador): void
    {
        if ($patrocinador->logo) {
            Storage::disk('public')->delete($patrocinador->logo);
        }

        $patrocinador->delete();
    }
}
