<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            SuperAdminSeeder::class,
            PlanSeeder::class,
            PermisoSeeder::class,
        ]);

        // Ligas, equipos y jugadores de ejemplo: nunca en producción.
        if (app()->environment(['local', 'testing'])) {
            $this->call(DatosPruebaTenantSeeder::class);
        }
    }
}
