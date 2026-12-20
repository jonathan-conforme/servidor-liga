import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';

const STEPS = [
    { id: 1, title: 'Bienvenida' },
    { id: 2, title: 'Liga' },
    { id: 3, title: 'Torneo' },
    { id: 4, title: 'Equipos' },
    { id: 5, title: 'Finalizar' },
];

export default function OnboardingLayout({ currentStep, onSelectStep, tenant, children }) {
    const { flash } = usePage().props;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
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

            <div className="bg-white border-b border-slate-200/80 px-4 py-3.5 overflow-x-auto">
                <div className="max-w-4xl mx-auto flex items-center justify-between min-w-[560px]">
                    {STEPS.map((s, idx) => {
                        const isCompleted = currentStep > s.id;
                        const isCurrent = currentStep === s.id;
                        return (
                            <div key={s.id} className="flex items-center flex-1 last:flex-none">
                                <button
                                    type="button"
                                    onClick={() => onSelectStep(s.id)}
                                    className="flex items-center gap-2 group focus:outline-none cursor-pointer"
                                >
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all ${
                                            isCompleted
                                                ? 'bg-emerald-500 text-white'
                                                : isCurrent
                                                ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                                                : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                                        }`}
                                    >
                                        {isCompleted ? '✓' : s.id}
                                    </div>
                                    <span
                                        className={`text-xs font-bold ${
                                            isCurrent
                                                ? 'text-indigo-700'
                                                : isCompleted
                                                ? 'text-slate-700'
                                                : 'text-slate-400'
                                        }`}
                                    >
                                        {s.title}
                                    </span>
                                </button>
                                {idx < STEPS.length - 1 && (
                                    <div
                                        className={`flex-1 h-0.5 mx-3 ${
                                            isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                                        }`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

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