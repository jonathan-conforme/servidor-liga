<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        // En una base nueva aún no hay roles: de eso se encarga PermisoSeeder
        $admin = Role::where('name', 'Administrador Liga')->first();

        if (! $admin) {
            return;
        }

        foreach (['campeones', 'noticias', 'galerias', 'patrocinadores', 'transferencias'] as $modulo) {
            foreach (['ver', 'editar'] as $accion) {
                $admin->givePermissionTo(Permission::firstOrCreate(['name' => "{$modulo}.{$accion}", 'guard_name' => 'web']));
            }
        }

        if ($editor = Role::where('name', 'Editor')->first()) {
            $editor->givePermissionTo('noticias.ver');
        }
    }

    public function down(): void
    {
        // Los permisos pueden haber existido antes: no se quitan
    }
};
