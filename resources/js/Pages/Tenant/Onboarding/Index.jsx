import { useState } from 'react';
import OnboardingLayout from '@/Layouts/OnboardingLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ecuadorData } from '../../Utils/ecuador-data';

const PROVINCIAS_ECUADOR = Object.keys(ecuadorData);

function Campo({ label, error, className = '', children }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                {label}
            </label>
            {children}
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

export default function OnboardingIndex({ tenant, rutas }) {
    const { auth } = usePage().props;
    const estado = tenant?.onboarding_estado || {
        liga_creada: true,
        torneo_creado: false,
        equipos_creados: false,
    };

    const [step, setStep] = useState(1);
    const torneoCreado = Boolean(estado.torneo_creado && estado.categoria_creada);

    const hoy = new Date().toISOString().slice(0, 10);
    const tcForm = useForm({
        nombre: '',
        anio: new Date().getFullYear(),
        tipo_competicion: 'LIGA',
        cantidad_grupos: 4,
        clasificados_por_grupo: 2,
        fecha_inicio: hoy,
        fecha_fin: '',
        categoria_nombre: '',
        categoria_edad_min: '',
        categoria_edad_max: '',
    });

    const equiposFaseFinal =
        (parseInt(tcForm.data.cantidad_grupos, 10) || 0) * (parseInt(tcForm.data.clasificados_por_grupo, 10) || 0);
    const llavesValidas = [2, 4, 8, 16].includes(equiposFaseFinal);

    const guardarTorneoCategoria = (e) => {
        e.preventDefault();
        // El servidor también lo valida; esto evita un viaje inútil.
        if (tcForm.data.tipo_competicion === 'GRUPOS_ELIMINACION' && !llavesValidas) {
            return;
        }
        tcForm.post(route('tenant.onboarding.torneo-categoria'), {
            preserveScroll: true,
            onSuccess: () => setStep(4),
        });
    };

    const ligaForm = useForm({
        nombre: tenant?.nombre || '',
        pais: 'Ecuador',
        provincia: tenant?.provincia || '',
        canton: tenant?.canton || '',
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
        <OnboardingLayout
            currentStep={step}
            onSelectStep={setStep}
            tenant={tenant}
            color={ligaForm.data.color_principal}
        >
            <Head title="Configuración inicial de tu liga" />

            <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white mb-6">
                    <div>
                        <p className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            Bienvenido/a, {auth?.user?.name || 'Administrador'}
                        </p>
                        <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                            Te guiaremos en la configuración rápida de <strong>{tenant?.nombre}</strong> (15 días de prueba).
                        </p>
                    </div>
                    <span className="inline-flex items-center self-start sm:self-auto rounded-full bg-white/15 border border-white/25 px-3.5 py-1.5 text-xs font-semibold">
                        Paso {step} de 5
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

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <input
                                    type="text"
                                    value={ligaForm.data.pais}
                                    readOnly
                                    aria-label="País"
                                    className="rounded-xl border-slate-200 bg-slate-50 text-sm text-slate-600"
                                />
                                <select
                                    value={ligaForm.data.provincia}
                                    onChange={(e) => {
                                        ligaForm.setData((d) => ({ ...d, provincia: e.target.value, canton: '' }));
                                    }}
                                    className="rounded-xl border-slate-300 text-sm"
                                    required
                                >
                                    <option value="">Selecciona la provincia</option>
                                    {PROVINCIAS_ECUADOR.map((prov) => (
                                        <option key={prov} value={prov}>
                                            {prov}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={ligaForm.data.canton}
                                    onChange={(e) => ligaForm.setData('canton', e.target.value)}
                                    disabled={!ligaForm.data.provincia}
                                    className="rounded-xl border-slate-300 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                                    required
                                >
                                    <option value="">
                                        {ligaForm.data.provincia ? 'Selecciona el cantón' : 'Primero elige la provincia'}
                                    </option>
                                    {(ecuadorData[ligaForm.data.provincia] || []).map((canton) => (
                                        <option key={canton} value={canton}>
                                            {canton}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {(ligaForm.errors.provincia || ligaForm.errors.canton) && (
                                <p className="text-xs text-red-600">
                                    {ligaForm.errors.provincia || ligaForm.errors.canton}
                                </p>
                            )}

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

                {/* PASO 3: Primer torneo y primera categoría */}
                {step === 3 && (
                    <form
                        onSubmit={guardarTorneoCategoria}
                        className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-6"
                    >
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">
                                Crea tu primer torneo y categoría
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Así tu liga arranca con datos. Podrás editarlos o agregar más después.
                            </p>
                        </div>

                        {torneoCreado ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-800">
                                ✓ Ya registraste tu torneo y tu categoría. Puedes continuar.
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Campo label="Nombre del torneo *" error={tcForm.errors.nombre} className="sm:col-span-2">
                                        <input
                                            type="text"
                                            value={tcForm.data.nombre}
                                            onChange={(e) => tcForm.setData('nombre', e.target.value)}
                                            placeholder="Ej: Clausura 2026"
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                            required
                                        />
                                    </Campo>
                                    <Campo label="Año *" error={tcForm.errors.anio}>
                                        <input
                                            type="number"
                                            value={tcForm.data.anio}
                                            onChange={(e) => tcForm.setData('anio', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                            required
                                        />
                                    </Campo>
                                    <Campo label="Formato *" error={tcForm.errors.tipo_competicion}>
                                        <select
                                            value={tcForm.data.tipo_competicion}
                                            onChange={(e) => tcForm.setData('tipo_competicion', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                        >
                                            <option value="LIGA">Liga (Todos contra todos)</option>
                                            <option value="GRUPOS_ELIMINACION">Grupos + Eliminación directa</option>
                                            <option value="ELIMINACION_DIRECTA">Eliminación directa</option>
                                        </select>
                                    </Campo>
                                    {tcForm.data.tipo_competicion === 'GRUPOS_ELIMINACION' && (
                                        <div className="sm:col-span-2 rounded-xl border border-sky-100 bg-sky-50/60 p-4 space-y-3">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <Campo label="Cantidad de grupos *" error={tcForm.errors.cantidad_grupos}>
                                                    <input
                                                        type="number"
                                                        min={2}
                                                        max={26}
                                                        value={tcForm.data.cantidad_grupos}
                                                        onChange={(e) => tcForm.setData('cantidad_grupos', e.target.value)}
                                                        className="w-full rounded-xl border-slate-300 text-sm"
                                                        required
                                                    />
                                                </Campo>
                                                <Campo label="Clasifican por grupo *" error={tcForm.errors.clasificados_por_grupo}>
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        max={4}
                                                        value={tcForm.data.clasificados_por_grupo}
                                                        onChange={(e) => tcForm.setData('clasificados_por_grupo', e.target.value)}
                                                        className="w-full rounded-xl border-slate-300 text-sm"
                                                        required
                                                    />
                                                </Campo>
                                            </div>
                                            <p className={`text-xs ${llavesValidas ? 'text-slate-500' : 'text-amber-700 font-semibold'}`}>
                                                {llavesValidas
                                                    ? `Pasan ${equiposFaseFinal} equipos a la fase final.`
                                                    : `Pasarían ${equiposFaseFinal || 0} equipos y las llaves necesitan 2, 4, 8 o 16. Ajusta grupos o clasificados.`}
                                            </p>
                                        </div>
                                    )}
                                    <Campo label="Fecha de inicio *" error={tcForm.errors.fecha_inicio}>
                                        <input
                                            type="date"
                                            value={tcForm.data.fecha_inicio}
                                            onChange={(e) => tcForm.setData('fecha_inicio', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                            required
                                        />
                                    </Campo>
                                    <Campo label="Fecha de fin · Opcional" error={tcForm.errors.fecha_fin}>
                                        <input
                                            type="date"
                                            value={tcForm.data.fecha_fin}
                                            onChange={(e) => tcForm.setData('fecha_fin', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                        />
                                    </Campo>
                                </div>

                                <div className="border-t border-slate-100 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Campo label="Nombre de la categoría *" error={tcForm.errors.categoria_nombre} className="sm:col-span-2">
                                        <input
                                            type="text"
                                            value={tcForm.data.categoria_nombre}
                                            onChange={(e) => tcForm.setData('categoria_nombre', e.target.value)}
                                            placeholder="Ej: Primera A - Masculina"
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                            required
                                        />
                                    </Campo>
                                    <Campo label="Edad mínima · Opcional" error={tcForm.errors.categoria_edad_min}>
                                        <input
                                            type="number"
                                            value={tcForm.data.categoria_edad_min}
                                            onChange={(e) => tcForm.setData('categoria_edad_min', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                        />
                                    </Campo>
                                    <Campo label="Edad máxima · Opcional" error={tcForm.errors.categoria_edad_max}>
                                        <input
                                            type="number"
                                            value={tcForm.data.categoria_edad_max}
                                            onChange={(e) => tcForm.setData('categoria_edad_max', e.target.value)}
                                            className="w-full rounded-xl border-slate-300 text-sm"
                                        />
                                    </Campo>
                                </div>
                            </>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                                ← Regresar
                            </button>
                            <div className="flex gap-2">
                                {!torneoCreado && (
                                    <button
                                        type="button"
                                        onClick={() => setStep(4)}
                                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Omitir
                                    </button>
                                )}
                                {torneoCreado ? (
                                    <button
                                        type="button"
                                        onClick={() => setStep(4)}
                                        className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-white hover:bg-sky-600 cursor-pointer"
                                    >
                                        Continuar
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={tcForm.processing}
                                        className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-white hover:bg-sky-600 disabled:opacity-50 cursor-pointer"
                                    >
                                        {tcForm.processing ? 'Guardando...' : 'Guardar y continuar'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                )}

                {/* PASO 4: Equipos */}
                {step === 4 && (
                    <div className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">Equipos</h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Registra tus equipos ahora o hazlo después desde el panel.
                            </p>
                        </div>
                        <Link
                            href={rutas.equipos}
                            className="block rounded-xl border border-slate-200 p-4 text-xs hover:border-sky-300 hover:bg-sky-50/40 transition"
                        >
                            <p className="font-bold text-slate-900">Ir a Equipos</p>
                            <p className="text-slate-500 mt-1">
                                Estado: {estado.equipos_creados ? 'Listo' : 'Pendiente'}.
                            </p>
                        </Link>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setStep(3)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                                ← Regresar
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(5)}
                                className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-white hover:bg-sky-600 cursor-pointer"
                            >
                                Continuar
                            </button>
                        </div>
                    </div>
                )}

                {/* PASO 5: Cierre */}
                {step === 5 && (
                    <div className="rounded-2xl bg-white p-6 sm:p-9 shadow-sm space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">¡Todo listo!</h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Finaliza el onboarding para ir directo a tu panel.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setStep(4)}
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