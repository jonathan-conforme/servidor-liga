import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';

const STEPS = [
    { id: 1, title: 'Bienvenida' },
    { id: 2, title: 'Liga' },
    { id: 3, title: 'Torneo' },
    { id: 4, title: 'Equipos' },
    { id: 5, title: 'Finalizar' },
];

const COLOR_BASE = '#05a8ff';
const OSCURO = [15, 23, 42];

const aRgb = (hex) => {
    const limpio = (hex || '').replace('#', '');
    const h = limpio.length === 3 ? limpio.replace(/./g, (c) => c + c) : limpio;
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return aRgb(COLOR_BASE);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};

const mezclar = (a, b, peso) => a.map((v, i) => Math.round(v * (1 - peso) + b[i] * peso));
const css = (rgb) => `rgb(${rgb.join(',')})`;

const luminancia = ([r, g, b]) => {
    const c = [r, g, b].map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

/**
 * Degradado de pantalla completa a partir del color de la liga.
 * Si el color es muy claro se oscurece un poco para que el texto blanco se lea.
 */
export function fondoDeLiga(color) {
    let base = aRgb(color);
    if (luminancia(base) > 0.45) base = mezclar(base, OSCURO, 0.45);
    return `linear-gradient(135deg, ${css(mezclar(base, OSCURO, 0.55))} 0%, ${css(mezclar(base, OSCURO, 0.2))} 45%, ${css(base)} 100%)`;
}

export default function OnboardingLayout({ currentStep, onSelectStep, tenant, color, children }) {
    const { flash } = usePage().props;

    return (
        <div
            className="min-h-screen flex flex-col transition-[background] duration-300"
            style={{ backgroundImage: fondoDeLiga(color || tenant?.color_principal), backgroundAttachment: 'fixed' }}
        >
            <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 flex items-center justify-center">
                        <ApplicationLogo className="h-9 w-auto" />
                    </div>
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight shrink-0">
                            Portal<span className="text-indigo-600">Liga</span>
                        </span>
                        {tenant?.nombre && (
                            <span className="hidden sm:inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 truncate max-w-[240px]">
                                Onboarding · {tenant.nombre}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden md:inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
                        15 días gratis · Plan Inicial
                    </span>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                        Salir
                    </Link>
                </div>
            </header>

            <nav className="bg-white border-b border-slate-200/80 px-4 py-3" aria-label="Progreso de configuración">
                <div className="max-w-4xl mx-auto flex items-center gap-1.5">
                    {STEPS.map((s) => {
                        const hecho = currentStep > s.id;
                        const actual = currentStep === s.id;
                        return (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => onSelectStep(s.id)}
                                aria-label={`Paso ${s.id}: ${s.title}`}
                                aria-current={actual ? 'step' : undefined}
                                className="group flex-1 py-2 cursor-pointer focus:outline-none"
                            >
                                <span
                                    className={`block h-1.5 rounded-full transition-colors ${
                                        hecho
                                            ? 'bg-emerald-500'
                                            : actual
                                            ? 'bg-indigo-600'
                                            : 'bg-slate-200 group-hover:bg-slate-300'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            </nav>

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
                {flash?.success && (
                    <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                        {flash.error}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}