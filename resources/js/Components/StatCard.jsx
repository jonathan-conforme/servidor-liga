const TONOS = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
};

/**
 * Tarjeta de indicador (KPI). Muestra esqueleto si loading = true.
 */
export default function StatCard({ label, value, hint, icon, tone = 'indigo', loading = false }) {
    return (
        <div className="card p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                    {loading ? (
                        <div className="skeleton mt-3 h-8 w-20" />
                    ) : (
                        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
                    )}
                    {hint && !loading && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
                </div>

                {icon && (
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONOS[tone] ?? TONOS.indigo}`}>
                        {icon}
                    </span>
                )}
            </div>
        </div>
    );
}
