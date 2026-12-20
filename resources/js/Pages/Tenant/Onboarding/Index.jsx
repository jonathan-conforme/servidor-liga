import { useState } from 'react';
import OnboardingLayout from '@/Layouts/OnboardingLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

const PROVINCIAS_ECUADOR = [
    'Guayas',
    'Pichincha',
    'Manabí',
    'Azuay',
    'El Oro',
    'Tungurahua',
    'Los Ríos',
];

export default function OnboardingIndex({ tenant, rutas }) {
    const { auth } = usePage().props;
    const estado = tenant?.onboarding_estado || {
        liga_creada: true,
        torneo_creado: false,
        equipos_creados: false,
    };

    const [step, setStep] = useState(1);

    const ligaForm = useForm({
        nombre: tenant?.nombre || '',
        pais: 'Ecuador',
        provincia: tenant?.provincia || 'Guayas',
        zona_horaria: 'America/Guayaquil (UTC-5)',
        color_principal: tenant?.color_principal || '#05a8ff',
        logo: null,
    });

    const [logoPreview, setLogoPreview] = useState(tenant?.logo_url || null);

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0] || null;
        ligaForm.setData('logo', file);
        if (file) {
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const guardarLiga = (e) => {
        e.preventDefault();
        if (!route().has('tenant.configuracion.update')) {
            setStep(3);
            return;
        }
        ligaForm.post(route('tenant.configuracion.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setStep(3),
        });
    };

    const completarOnboarding = () => {
        router.post(route('tenant.onboarding.completar'));
    };

    return (
        <OnboardingLayout currentStep={step} onSelectStep={setStep} tenant={tenant}>
            <Head title="Configuración inicial de tu liga" />

            <div className="rounded-3xl bg-gradient-to-br from-sky-900 via-blue-700 to-sky-500 p-5 sm:p-8 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white mb-6">
                    <div>
                        <p className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            Bienvenido/a, {auth?.user?.name || 'Administrador'}
                        </p>
                        <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                            Te guiaremos en la configuración rápida de <strong>{tenant?.nombre}</strong> (15 días de prueba).
                        </p>
                    </div>
                    <span className="inline-flex items-center self-start sm:self-auto rounded-full bg-white/15 border border-white/25 px-3.5 py-1.5 text-xs font-semibold">
                        Paso {step} de 3
                    </span>
                </div>

                {/* PASO 1: Estructura general (referencia 1) */}
                {step === 1 && (
                    <div className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-7">
                        <div className="text-center space-y-1.5 max-w-xl mx-auto">
                            <p className="text-[11px] font-extrabold uppercase tracking-widest text-sky-600">
                                Primeros pasos
                            </p>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                                Cómo funciona la estructura de tu liga
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500">
                                Organiza tu competencia en tres niveles antes de abrir inscripciones:
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start pt-2">
                            <div className="space-y-2">
                                <p className="text-xs font-extrabold text-slate-800">Liga / Torneo</p>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 font-medium">
                                    {tenant?.nombre || 'Mi liga'}
                                </div>
                            </div>

                            <div className="relative space-y-2 md:pl-4 md:border-l-2 md:border-slate-200">
                                <p className="text-xs font-extrabold text-slate-800">Ediciones</p>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 italic">
                                    Ej: Clausura 2026
                                </div>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 italic">
                                    Ej: Copa de Verano 2027
                                </div>
                            </div>

                            <div className="relative space-y-2 md:pl-4 md:border-l-2 md:border-slate-200">
                                <p className="text-xs font-extrabold text-slate-800">Categorías</p>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 italic">
                                    Ej: Primera A - Masculina
                                </div>
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 italic">
                                    Ej: Veteranos +35
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center pt-2">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="rounded-xl bg-sky-500 px-8 py-2.5 text-sm font-bold text-white hover:bg-sky-600 transition cursor-pointer"
                            >
                                Entendido
                            </button>
                        </div>
                    </div>
                )}

                {/* PASO 2: Datos, ubicación, logo y color (referencia 2) */}
                {step === 2 && (
                    <form
                        onSubmit={guardarLiga}
                        className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-6"
                    >
                        <div className="space-y-1.5">
                            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                Nombre del torneo o liga *
                            </label>
                            <input
                                type="text"
                                value={ligaForm.data.nombre}
                                onChange={(e) => ligaForm.setData('nombre', e.target.value)}
                                className="w-full rounded-xl border-slate-300 text-sm focus:border-sky-500 focus:ring-sky-500"
                                required
                            />
                            <p className="text-[11px] text-slate-400">
                                Ejemplos: Liga Provincial, Copa Barrial, Torneo Interclubes.
                            </p>
                        </div>

                        <div className="border-t border-slate-100 pt-5 space-y-3">
                            <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                    Ubicación *
                                </p>
                                <p className="text-xs text-slate-500">¿Dónde se juega tu liga?</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    value={ligaForm.data.pais}
                                    onChange={(e) => ligaForm.setData('pais', e.target.value)}
                                    className="rounded-xl border-slate-300 text-sm"
                                    required
                                />
                                <select
                                    value={ligaForm.data.provincia}
                                    onChange={(e) => ligaForm.setData('provincia', e.target.value)}
                                    className="rounded-xl border-slate-300 text-sm"
                                >
                                    {PROVINCIAS_ECUADOR.map((prov) => (
                                        <option key={prov} value={prov}>
                                            {prov}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="max-w-xs">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                    Zona horaria
                                </label>
                                <input
                                    type="text"
                                    value={ligaForm.data.zona_horaria}
                                    readOnly
                                    className="w-full rounded-xl border-slate-200 bg-slate-50 text-xs text-slate-600"
                                />
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                            <div className="flex items-center gap-4">
                                <div className="h-20 w-20 rounded-full border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Logo de la liga"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-400">LOGO</span>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                        Logo del torneo · Opcional
                                    </p>
                                    <label className="inline-flex cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                        Elegir imagen
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleLogoChange}
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="text-[11px] text-slate-400 leading-tight">
                                        800x800 px recomendado · JPG, PNG, WEBP.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                    Color principal · Opcional
                                </p>
                                <p className="text-xs text-slate-500">
                                    Se reflejará en el portal público de tu liga.
                                </p>
                                <div className="flex items-center gap-2.5">
                                    <input
                                        type="color"
                                        value={ligaForm.data.color_principal}
                                        onChange={(e) => ligaForm.setData('color_principal', e.target.value)}
                                        className="h-10 w-12 rounded-lg border border-slate-300 p-1 cursor-pointer"
                                    />
                                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700">
                                        {ligaForm.data.color_principal}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                                ← Volver a la guía
                            </button>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setStep(3)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    Omitir
                                </button>
                                <button
                                    type="submit"
                                    disabled={ligaForm.processing}
                                    className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-50 cursor-pointer"
                                >
                                    {ligaForm.processing ? 'Guardando...' : 'Guardar y continuar'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* PASO 3: Accesos base y cierre */}
                {step === 3 && (
                    <div className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">
                                Siguiente paso: categorías, torneos y equipos
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Puedes abrir un módulo ahora o finalizar el onboarding para ir directo a tu panel.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <Link
                                href={rutas.categorias}
                                className="rounded-xl border border-slate-200 p-4 hover:border-sky-300 hover:bg-sky-50/40 transition"
                            >
                                <p className="font-bold text-slate-900">Categorías</p>
                                <p className="text-slate-500 mt-1">Define divisiones y edades.</p>
                            </Link>
                            <Link
                                href={rutas.torneos}
                                className="rounded-xl border border-slate-200 p-4 hover:border-sky-300 hover:bg-sky-50/40 transition"
                            >
                                <p className="font-bold text-slate-900">Torneos</p>
                                <p className="text-slate-500 mt-1">
                                    Estado: {estado.torneo_creado ? 'Listo' : 'Pendiente'}.
                                </p>
                            </Link>
                            <Link
                                href={rutas.equipos}
                                className="rounded-xl border border-slate-200 p-4 hover:border-sky-300 hover:bg-sky-50/40 transition"
                            >
                                <p className="font-bold text-slate-900">Equipos</p>
                                <p className="text-slate-500 mt-1">
                                    Estado: {estado.equipos_creados ? 'Listo' : 'Pendiente'}.
                                </p>
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                                ← Regresar
                            </button>
                            <button
                                type="button"
                                onClick={completarOnboarding}
                                className="rounded-xl bg-sky-500 px-7 py-2.5 text-sm font-bold text-white hover:bg-sky-600 cursor-pointer"
                            >
                                Completar onboarding e ir al panel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </OnboardingLayout>
    );
}