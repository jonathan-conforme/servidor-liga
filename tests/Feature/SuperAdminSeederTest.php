<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\SuperAdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SuperAdminSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RoleSeeder::class);
    }

    private function enProduccion(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
    }

    public function test_en_produccion_sin_variables_no_crea_ningun_usuario(): void
    {
        $this->enProduccion();
        config(['superadmin.email' => null, 'superadmin.password' => null]);

        app(SuperAdminSeeder::class)->run();

        $this->assertSame(0, User::query()->count());
        $this->assertDatabaseMissing('users', ['email' => 'admin@sistema.com']);
    }

    public function test_en_produccion_rechaza_una_contrasena_corta(): void
    {
        $this->enProduccion();
        config(['superadmin.email' => 'dueno@miliga.ec', 'superadmin.password' => 'corta123']);

        app(SuperAdminSeeder::class)->run();

        $this->assertSame(0, User::query()->count());
    }

    public function test_en_produccion_crea_solo_el_super_admin_del_env(): void
    {
        $this->enProduccion();
        config([
            'superadmin.nombre' => 'Dueña del sistema',
            'superadmin.email' => 'Dueno@MiLiga.ec',
            'superadmin.cedula' => '0912345675',
            'superadmin.password' => 'una-clave-larga-y-unica-2026',
        ]);

        app(SuperAdminSeeder::class)->run();

        $user = User::query()->where('email', 'dueno@miliga.ec')->firstOrFail();
        $this->assertTrue($user->hasRole('Super Admin'));
        $this->assertTrue(Hash::check('una-clave-larga-y-unica-2026', $user->password));
        $this->assertNotNull($user->email_verified_at);

        // Nada de datos de prueba
        $this->assertSame(1, User::query()->count());
        $this->assertDatabaseMissing('users', ['email' => 'liga@sistema.com']);
        $this->assertDatabaseMissing('tenants', ['slug' => 'liga-barrial-guayaquil']);
    }

    public function test_en_local_sin_variables_usa_los_datos_de_prueba_y_no_duplica_al_repetir(): void
    {
        config(['superadmin.email' => null, 'superadmin.password' => null]);

        app(SuperAdminSeeder::class)->run();
        app(SuperAdminSeeder::class)->run();

        $this->assertSame(2, User::query()->count());
        $this->assertTrue(User::query()->where('email', 'admin@sistema.com')->firstOrFail()->hasRole('Super Admin'));
        $this->assertTrue(User::query()->where('email', 'liga@sistema.com')->firstOrFail()->hasRole('Administrador Liga'));
    }

    public function test_volver_a_ejecutar_no_cambia_una_contrasena_ya_definida(): void
    {
        $this->enProduccion();
        config(['superadmin.email' => 'dueno@miliga.ec', 'superadmin.password' => 'una-clave-larga-y-unica-2026']);
        app(SuperAdminSeeder::class)->run();

        config(['superadmin.password' => 'otra-clave-distinta-larga-2026']);
        app(SuperAdminSeeder::class)->run();

        $user = User::query()->where('email', 'dueno@miliga.ec')->firstOrFail();
        $this->assertTrue(Hash::check('una-clave-larga-y-unica-2026', $user->password));
    }
}
