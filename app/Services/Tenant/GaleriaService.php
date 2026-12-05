<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Foto;
use App\Models\Tenant\Galeria;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class GaleriaService
{
    public function listarPaginado(int $porPagina = 15): LengthAwarePaginator
    {
        return Galeria::with(['fotos:id,galeria_id,imagen,caption'])
            ->withCount('fotos')
            ->where('tenant_id', auth()->user()->tenant_id)
            ->latest()
            ->paginate($porPagina);
    }

    public function crear(array $data): Galeria
    {
        return DB::transaction(function () use ($data) {
            $galeria = Galeria::create([
                'tenant_id' => auth()->user()->tenant_id,
                'titulo' => $data['titulo'],
                'descripcion' => $data['descripcion'] ?? null,
                'activo' => $data['activo'] ?? true,
            ]);

            $this->guardarFotos($galeria, $data['fotos'] ?? [], $data['captions'] ?? []);

            return $galeria;
        });
    }

    public function actualizar(Galeria $galeria, array $data): Galeria
    {
        return DB::transaction(function () use ($galeria, $data) {
            $galeria->update([
                'titulo' => $data['titulo'],
                'descripcion' => $data['descripcion'] ?? null,
                'activo' => $data['activo'] ?? $galeria->activo,
            ]);

            if (!empty($data['fotos'])) {
                $this->guardarFotos($galeria, $data['fotos'], $data['captions'] ?? []);
            }

            return $galeria;
        });
    }

    public function eliminar(Galeria $galeria): void
    {
        $galeria->load('fotos');

        foreach ($galeria->fotos as $foto) {
            Storage::disk('public')->delete($foto->imagen);
        }

        $galeria->delete();
    }

    public function eliminarFoto(Foto $foto): void
    {
        Storage::disk('public')->delete($foto->imagen);
        $foto->delete();
    }

    private function guardarFotos(Galeria $galeria, array $fotos, array $captions): void
    {
        foreach ($fotos as $index => $archivo) {
            if ($archivo instanceof UploadedFile) {
                $ruta = $archivo->store("galerias/{$galeria->id}", 'public');

                $galeria->fotos()->create([
                    'imagen' => $ruta,
                    'caption' => $captions[$index] ?? null,
                ]);
            }
        }
    }
}
