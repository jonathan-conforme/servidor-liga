import TenantLayout from '@/Layouts/TenantLayout';
import PageHeader from '@/Components/PageHeader';
import EmptyState from '@/Components/EmptyState';
import { filtrarMenu } from '@/Layouts/tenantMenu';
import { Head, Link, usePage } from '@inertiajs/react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DashboardCustomizeOutlinedIcon from '@mui/icons-material/DashboardCustomizeOutlined';

// Accesos destacados: mismas rutas del menú, ordenados por frecuencia de uso en una liga.
const PRIORIDAD = [
    'tenant.partidos.index',
    'tenant.equipos.index',
    'tenant.torneos.index',
    'tenant.tablas.index',
];

function saludo() {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    if (hora < 19) return 'Buenas tardes';
    return 'Buenas noches';
}

export default function Dashboard() {
    const { auth } = usePage().props;
    const { roles = [], permissions = [] } = auth ?? {};
    const nombre = auth?.user?.name?.split(' ')[0] ?? '';

    const secciones = filtrarMenu(roles, permissions);
    const accesos = secciones.flatMap((s) => s.items);
    const destacados = PRIORIDAD.map((r) => accesos.find((a) => a.route === r)).filter(Boolean);

    const enlace = (item) => (route().has(item.route) ? route(item.route) : '#');

    return (
        <TenantLayout>
            <Head title="Dashboard" />

            <PageHeader
                title={`${saludo()}${nombre ? `, ${nombre}` : ''}`}
                description="Gestiona tu liga desde un solo lugar. Estos son tus accesos principales."
            />

            {accesos.length === 0 ? (
                <EmptyState
                    icon={<DashboardCustomizeOutlinedIcon />}
                    title="Aún no tienes módulos asignados"
                    description="Solicita al administrador de la liga que te asigne permisos para empezar a trabajar."
                />
            ) : (
                <div className="space-y-8">
                    {/* Accesos destacados */}
                    {destacados.length > 0 && (
                        <section aria-labelledby="titulo-destacados">
                            <h2 id="titulo-destacados" className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
                                Accesos rápidos
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {destacados.map((item) => (
                                    <Link
                                        key={item.route}
                                        href={enlace(item)}
                                        className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                                    >
                                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                                            {item.icon}
                                        </span>
                                        <span className="min-w-0 flex-1 font-semibold text-slate-800">{item.name}</span>
                                        <ArrowForwardIcon
                                            fontSize="small"
                                            className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                                        />
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Todos los módulos por sección */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        {secciones.map((seccion) => (
                            <section key={seccion.title} className="card p-5">
                                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
                                    {seccion.title}
                                </h2>

                                <ul className="grid gap-1 sm:grid-cols-2">
                                    {seccion.items.map((item) => (
                                        <li key={item.route}>
                                            <Link
                                                href={enlace(item)}
                                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
                                            >
                                                <span className="text-slate-400">{item.icon}</span>
                                                {item.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            )}
        </TenantLayout>
    );
}
