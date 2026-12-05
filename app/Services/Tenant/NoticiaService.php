<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Noticia;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class NoticiaService
{
    public function listarPaginado(int $porPagina = 15): LengthAwarePaginator
    {
        return Noticia::where('tenant_id', auth()->user()->tenant_id)
            ->orderByDesc('created_at')
            ->paginate($porPagina);
    }

    public function crear(array $data): Noticia
    {
        $tenantId = auth()->user()->tenant_id;
        $data['tenant_id'] = $tenantId;
        $data['slug'] = $this->generarSlugUnico($data['titulo'], $tenantId);

        if (!empty($data['publicado']) && empty($data['fecha_publicacion'])) {
            $data['fecha_publicacion'] = now();
        }

        if (isset($data['imagen']) && $data['imagen'] instanceof UploadedFile) {
            $data['imagen'] = $data['imagen']->store('noticias', 'public');
        }

        return Noticia::create($data);
    }

    public function actualizar(Noticia $noticia, array $data): Noticia
    {
        if ($noticia->titulo !== $data['titulo']) {
            $data['slug'] = $this->generarSlugUnico($data['titulo'], $noticia->tenant_id, $noticia->id);
        }

        if (!empty($data['publicado']) && empty($data['fecha_publicacion']) && !$noticia->fecha_publicacion) {
            $data['fecha_publicacion'] = now();
        }

        if (isset($data['imagen']) && $data['imagen'] instanceof UploadedFile) {
            if ($noticia->imagen) {
                Storage::disk('public')->delete($noticia->imagen);
            }
            $data['imagen'] = $data['imagen']->store('noticias', 'public');
        } else {
            unset($data['imagen']);
        }

        $noticia->update($data);

        return $noticia;
    }

    public function eliminar(Noticia $noticia): void
    {
        if ($noticia->imagen) {
            Storage::disk('public')->delete($noticia->imagen);
        }

        $noticia->delete();
    }

    private function generarSlugUnico(string $titulo, int $tenantId, ?int $ignoreId = null): string
    {
        $base = Str::slug($titulo);
        $slug = $base;
        $contador = 1;

        while (
            Noticia::where('tenant_id', $tenantId)
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$contador}";
            $contador++;
        }

        return $slug;
    }
}
