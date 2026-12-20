<?php

namespace Tests\Feature;

use App\Models\SuperAdmin\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortalPublicoLigasTest extends TestCase
{
    use RefreshDatabase;

    private function liga(string $nombre, string $slug, string $cedula, bool $activo = true): Tenant
    {
        return Tenant::query()->create([
            'nombre' => $nombre, 'slug' => $slug, 'subdominio' => $slug,
            'email' => "{$slug}@liga.test", 'cedula' => $cedula,
            'administrador' => 'Admin', 'activo' => $activo,
        ]);
    }

    public function test_el_portal_comparte_la_lista_de_ligas_activas_con_el_color(): void
    {
        $compartida = $this->liga('Liga Compartida', 'liga-compartida', '0912345675');
        $this->liga('Barrial Norte', 'barrial-norte', '0911111118');
        $this->liga('Liga Inactiva', 'liga-inactiva', '0922222229', false);

        $this->get(route('public.ligas.show', $compartida->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/LigaPortal')
                ->where('tenant.slug', 'liga-compartida')
                ->has('ligas', 2)
                ->where('ligas.0.nombre', 'Barrial Norte')
                ->has('ligas.0.color_principal')
                ->where('tenant.color_principal', '#4f46e5')
            );
    }

    public function test_una_liga_inactiva_no_se_puede_ver(): void
    {
        $inactiva = $this->liga('Liga Inactiva', 'liga-inactiva', '0922222229', false);

        $this->get(route('public.ligas.show', $inactiva->slug))->assertNotFound();
    }
}
