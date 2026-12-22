<?php

namespace App\Services\Tenant;

use App\Support\PlanLimites;
use App\Models\Tenant\Equipo;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EquipoService
{
    public function index()
    {
        return Equipo::latest()->paginate(15);
    }

    public function create(array $data)
    {
        // Forzamos el amarre al tenant del usuario autenticado
        $data['tenant_id'] = auth()->user()->tenant_id;
        $data['slug'] = Str::slug($data['nombre']);

        return DB::transaction(function () use ($data) {
            PlanLimites::verificar(
                (int) $data['tenant_id'],
                'max_equipos',
                fn () => Equipo::where('tenant_id', $data['tenant_id'])->count(),
                'nombre',
                'Tu plan permite :max equipos.',
            );

            if (isset($data['escudo']) && $data['escudo'] instanceof UploadedFile) {
                $data['escudo'] = $data['escudo']->store('equipos/escudos', 'public');
            } else {
                unset($data['escudo']);
            }

            return Equipo::create($data);
        });
    }

    public function update(Equipo $equipo, array $data)
    {
        $data['slug'] = Str::slug($data['nombre']);

        if (isset($data['escudo']) && $data['escudo'] instanceof UploadedFile) {
            if ($equipo->escudo && Storage::disk('public')->exists($equipo->escudo)) {
                Storage::disk('public')->delete($equipo->escudo);
            }
            $data['escudo'] = $data['escudo']->store('equipos/escudos', 'public');
        } else {
            unset($data['escudo']);
        }

        $equipo->update($data);

        return $equipo;
    }

    public function destroy(Equipo $equipo)
    {
        if ($equipo->escudo && Storage::disk('public')->exists($equipo->escudo)) {
            Storage::disk('public')->delete($equipo->escudo);
        }
        $equipo->delete();
    }
}
