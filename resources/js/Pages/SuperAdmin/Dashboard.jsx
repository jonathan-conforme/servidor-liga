import Grafico from '@/Components/Grafico';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';

const COLORES = ['#4f46e5', '#10b981', '#f59e0b', '#f43f5e'];

const series = (lista) =>
    lista.map((serie, i) => ({ label: serie.etiqueta, data: serie.datos, backgroundColor: COLORES[i] }));

const ejesEnteros = { beginAtZero: true, ticks: { precision: 0 } };

function Panel({ titulo, className = '', children }) {
    return (
        <section className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-sm ${className}`}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">{titulo}</h2>
            {children}
        </section>
    );
}

export default function Dashboard({
    resumen,
    meses,
    ingresos,
    movimientos,
    suscripciones,
    porLiga,
    tenants,
    tenantId,
}) {
    const filtrar = (id) =>
        router.get(route('superadmin.dashboard'), id ? { tenant: id } : {}, {
            preserveState: true,
            preserveScroll: true,
        });

    const tarjetas = [
        ['Ligas activas', resumen.ligas],
        ['Suscripciones vigentes', resumen.vigentes],
        ['Vencen en 7 días', resumen.porVencer],
        ['Ingresos del mes', `$${resumen.ingresosMes.toFixed(2)}`],
    ];

    return (
        <AdminLayout>
            <Head title="Dashboard" />

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                <select
                    aria-label="Liga"
                    value={tenantId ?? ''}
                    onChange={(e) => filtrar(e.target.value)}
                    className="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                    <option value="">Todas las ligas</option>
                    {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                            {tenant.nombre}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
                {tarjetas.map(([titulo, valor]) => (
                    <div key={titulo} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                        <p className="text-sm text-slate-500">{titulo}</p>
                        <p className="mt-1 text-3xl font-bold text-slate-800">{valor}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Panel titulo="Ingresos por mes" className="lg:col-span-2">
                    <Grafico
                        tipo="line"
                        descripcion="Ingresos de los últimos seis meses"
                        datos={{
                            labels: meses,
                            datasets: [
                                {
                                    label: 'Ingresos ($)',
                                    data: ingresos,
                                    borderColor: COLORES[0],
                                    backgroundColor: 'rgba(79, 70, 229, 0.12)',
                                    fill: true,
                                    tension: 0.3,
                                },
                            ],
                        }}
                        opciones={{ scales: { y: { beginAtZero: true } } }}
                    />
                </Panel>

                <Panel titulo="Suscripciones">
                    <Grafico
                        tipo="doughnut"
                        descripcion="Ligas según el estado de su suscripción"
                        datos={{
                            labels: Object.keys(suscripciones),
                            datasets: [
                                {
                                    data: Object.values(suscripciones),
                                    backgroundColor: ['#10b981', '#f59e0b', '#f43f5e', '#94a3b8'],
                                },
                            ],
                        }}
                        opciones={{ plugins: { legend: { position: 'bottom' } } }}
                    />
                </Panel>

                <Panel titulo="Movimientos por mes (registros nuevos)" className="lg:col-span-3">
                    <Grafico
                        tipo="bar"
                        descripcion="Torneos, equipos, jugadores y partidos creados por mes"
                        datos={{ labels: meses, datasets: series(movimientos) }}
                        opciones={{ scales: { y: ejesEnteros } }}
                    />
                </Panel>

                {porLiga && (
                    <Panel titulo="Ligas con más actividad" className="lg:col-span-3">
                        <Grafico
                            tipo="bar"
                            descripcion="Registros por liga"
                            datos={{ labels: porLiga.ligas, datasets: series(porLiga.series) }}
                            opciones={{ scales: { x: { stacked: true }, y: { ...ejesEnteros, stacked: true } } }}
                        />
                    </Panel>
                )}
            </div>
        </AdminLayout>
    );
}
