<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin\Tenant;
use App\Support\UbicacionEcuador;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ConfiguracionController extends Controller
{
    public function index(Request $request)
    {
        $tenant = Tenant::findOrFail($request->user()->tenant_id);

        return Inertia::render('Tenant/Configuracion/Index', [
            'tenant' => $tenant->only([
                // Datos maestros (solo lectura en el cliente)
                'id',
                'nombre',
                'slug',
                'subdominio',
                'email',
                'administrador',
                'cedula',
                'provincia',
                'canton',
                'ciudad',
                'activo',

                // Datos operativos públicos (MVP 1)
                'logo',
                'color_principal',
                'telefono',

                // [MVP 2 - DESCOMENTAR TRAS AGREGAR COLUMNAS EN MIGRACIÓN]
                // 'color_primario',
                // 'color_secundario',
                // 'reglamento_pdf',
                // 'facebook_url',
                // 'instagram_url',
                // 'tiktok_url',
            ]),
        ]);
    }

    public function update(Request $request)
    {
        $tenant = Tenant::findOrFail($request->user()->tenant_id);

        $validated = $request->validate([
            // MVP 1: Solo logotipo y teléfono de contacto público
            'telefono' => ['nullable', 'string', 'max:30'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],

            // Marca y ubicación de la liga (el onboarding también los envía)
            'nombre' => ['sometimes', 'required', 'string', 'max:120'],
            'provincia' => ['sometimes', 'required', 'string', Rule::in(UbicacionEcuador::provincias())],
            'canton' => ['required_with:provincia', 'string', Rule::in(UbicacionEcuador::cantones($request->input('provincia')))],
            'color_principal' => ['sometimes', 'nullable', 'regex:/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/'],

            // Marca de la página pública (el onboarding también los envía)
            'nombre'          => ['sometimes', 'required', 'string', 'max:120'],
            'provincia'       => ['sometimes', 'nullable', 'string', 'max:80'],
            'color_principal' => ['sometimes', 'nullable', 'regex:/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/'],

            // [MVP 2 - DESCOMENTAR TRAS AGREGAR COLUMNAS EN MIGRACIÓN]
            // 'color_primario'   => ['nullable', 'regex:/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/'],
            // 'color_secundario' => ['nullable', 'regex:/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/'],
            // 'reglamento_pdf'   => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
            // 'facebook_url'     => ['nullable', 'url', 'max:255'],
            // 'instagram_url'    => ['nullable', 'url', 'max:255'],
            // 'tiktok_url'       => ['nullable', 'url', 'max:255'],
        ]);

        if ($request->hasFile('logo')) {
            if ($tenant->logo && Storage::disk('public')->exists($tenant->logo)) {
                Storage::disk('public')->delete($tenant->logo);
            }
            $validated['logo'] = $request->file('logo')->store('tenants/logos', 'public');
        } else {
            unset($validated['logo']);
        }

        // [MVP 2 - DESCOMENTAR PARA SUBIDA DE REGLAMENTO OFICIAL EN PDF]
        // if ($request->hasFile('reglamento_pdf')) {
        //     if ($tenant->reglamento_pdf && Storage::disk('public')->exists($tenant->reglamento_pdf)) {
        //         Storage::disk('public')->delete($tenant->reglamento_pdf);
        //     }
        //     $validated['reglamento_pdf'] = $request->file('reglamento_pdf')->store('tenants/reglamentos', 'public');
        // } else {
        //     unset($validated['reglamento_pdf']);
        // }

        if (! empty($validated['color_principal'])) {
            $validated['color_principal'] = Tenant::normalizarColor($validated['color_principal']);
        } else {
            unset($validated['color_principal']);
        }

        $tenant->update($validated);

        return back()->with('success', 'Configuración de la liga actualizada correctamente.');
    }
}
