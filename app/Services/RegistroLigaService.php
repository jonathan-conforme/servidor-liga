<?php

namespace App\Services;

use App\Http\Middleware\CheckTenantSubscription;
use App\Models\SuperAdmin\Plan;
use App\Models\SuperAdmin\Suscripcion;
use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class RegistroLigaService
{
    /**
     * @param  array{
     *     name: string,
     *     email: string,
     *     cedula?: ?string,
     *     telefono?: ?string,
     *     nombre_liga?: ?string,
     *     password?: ?string,
     *     password_hash?: ?string,
     *     google_id?: ?string
     * }  $datos
     */
    public function aprovisionar(array $datos): User
    {
        return DB::transaction(function () use ($datos): User {
            $planGratis = Plan::query()
                ->where('activo', true)
                ->where('precio', '<=', 0)
                ->orderBy('id')
                ->first();

            if (! $planGratis) {
                throw new RuntimeException('No hay un Plan Gratis activo configurado.');
            }

            // Si aún no eligió el nombre de su liga, arranca con uno provisional que edita en la guía.
            $nombreLiga = trim((string) ($datos['nombre_liga'] ?? '')) ?: 'Liga de '.$datos['name'];

            $slugBase = Str::slug($nombreLiga) ?: 'liga';
            $slug = $this->generarSlugUnico($slugBase);

            $tenant = Tenant::query()->create([
                'nombre' => $nombreLiga,
                'slug' => $slug,
                'subdominio' => $slug,
                'email' => $datos['email'],
                'cedula' => $datos['cedula'] ?? null,
                'administrador' => $datos['name'],
                'activo' => true,
                'onboarding_estado' => [
                    'liga_creada' => true,
                    'torneo_creado' => false,
                    'equipos_creados' => false,
                ],
                'onboarding_completado_at' => null,
            ]);

            $user = User::query()->create([
                'name' => $datos['name'],
                'email' => $datos['email'],
                'cedula' => $datos['cedula'] ?? null,
                'telefono' => $datos['telefono'] ?? null,
                'password' => $datos['password_hash']
                    ?? (isset($datos['password'])
                        ? Hash::make($datos['password'])
                        : Hash::make(Str::random(40))),
                'google_id' => $datos['google_id'] ?? null,
                'tenant_id' => $tenant->id,
                'rol' => 'Administrador Liga',
                'activo' => true,
            ]);

            $user->syncRoles(['Administrador Liga']);

            $fechaInicio = now();
            $diasTrial = (int) ($planGratis->duracion_dias ?? 15);
            $fechaFin = (clone $fechaInicio)->addDays($diasTrial);

            Suscripcion::query()->create([
                'tenant_id' => $tenant->id,
                'plan_id' => $planGratis->id,
                'estado' => 'ACTIVA',
                'fecha_inicio' => $fechaInicio->toDateString(),
                'fecha_fin' => $fechaFin->toDateString(),
            ]);

            CheckTenantSubscription::forgetCache((int) $tenant->id);

            return $user;
        });
    }

    private function generarSlugUnico(string $base): string
    {
        $slug = $base;
        $contador = 2;

        while (Tenant::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$contador}";
            $contador++;
        }

        return $slug;
    }
}
