<?php

namespace Database\Seeders;

use App\Models\SuperAdmin\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\PermissionRegistrar;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        // Limpiar la caché de roles y permisos de Spatie antes de asignar
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $this->crearSuperAdmin();

        // La liga y el usuario de ejemplo existen solo para desarrollar y probar.
        if ($this->esEntornoDePruebas()) {
            $this->crearLigaDePrueba();
        }
    }

    private function esEntornoDePruebas(): bool
    {
        return app()->environment(['local', 'testing']);
    }

    /** El Super Admin sale del .env; la clave de pruebas solo se usa en local o testing. */
    private function crearSuperAdmin(): void
    {
        $email = config('superadmin.email');
        $password = config('superadmin.password');
        $cedula = config('superadmin.cedula');
        $nombre = config('superadmin.nombre');

        if (blank($email) || blank($password)) {
            if (! $this->esEntornoDePruebas()) {
                $this->command?->warn('No se creó el Super Admin: define SUPERADMIN_EMAIL y SUPERADMIN_PASSWORD en el .env y vuelve a ejecutar el seeder.');

                return;
            }

            [$nombre, $email, $cedula, $password] = ['Jonas', 'admin@sistema.com', '0980659712', 'Admin123456'];
        }

        if (! $this->esEntornoDePruebas() && mb_strlen((string) $password) < (int) config('superadmin.password_minimo')) {
            $this->command?->error('No se creó el Super Admin: SUPERADMIN_PASSWORD debe tener al menos '.config('superadmin.password_minimo').' caracteres.');

            return;
        }

        // firstOrCreate: volver a ejecutar el seeder no duplica ni cambia una contraseña ya definida.
        $user = User::query()->firstOrCreate(
            ['email' => mb_strtolower((string) $email)],
            [
                'name' => $nombre,
                'cedula' => $cedula ?: null,
                'password' => Hash::make((string) $password),
                'activo' => true,
            ]
        );

        $this->marcarVerificado($user);

        if (! $user->hasRole('Super Admin')) {
            $user->assignRole('Super Admin');
        }
    }

    /** `email_verified_at` no es asignable en masa, por eso se escribe aparte. */
    private function marcarVerificado(User $user): void
    {
        if ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }
    }

    private function crearLigaDePrueba(): void
    {
        $tenant = Tenant::query()->firstOrCreate(
            ['slug' => 'liga-barrial-guayaquil'],
            [
                'nombre' => 'Liga Barrial Guayaquil',
                'subdominio' => 'guayaquil',
                'email' => 'contacto@ligaguayaquil.com',
                'administrador' => 'Jonas Liga',
                'cedula' => '0980659713',
                'activo' => true,
            ]
        );

        $usuario = User::query()->firstOrCreate(
            ['email' => 'liga@sistema.com'],
            [
                'name' => 'Jonas Liga',
                'cedula' => '0980659713',
                'tenant_id' => $tenant->id,
                'password' => Hash::make('Admin123456'),
                'activo' => true,
            ]
        );

        $this->marcarVerificado($usuario);

        if (! $usuario->hasRole('Administrador Liga')) {
            $usuario->assignRole('Administrador Liga');
        }
    }
}
