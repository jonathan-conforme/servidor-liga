import { Head } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import PageHeader from '@/Components/PageHeader';
import StatusBadge from '@/Components/StatusBadge';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';

const LIMITES = [
    ['max_torneos', 'Torneos activos'],
    ['max_categorias', 'Categorías'],
    ['max_equipos_categoria', 'Equipos por categoría'],
    ['max_equipos', 'Equipos en total'],
    ['max_jugadores_plantilla', 'Jugadores por plantilla'],
    ['max_jugadores', 'Jugadores en total'],
    ['limite_usuarios', 'Operadores y editores'],
];

const EXTRAS = [
    ['permite_notificaciones', 'Alertas en vivo'],
    ['permite_noticias', 'Noticias'],
    ['permite_galerias', 'Galerías'],
    ['soporte_prioritario', 'Soporte prioritario'],
];

const texto = (limite) => limite ?? 'Ilimitado';
const fecha = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
const precio = (p) => (Number(p.precio) === 0 ? 'Gratis' : `$${Number(p.precio).toFixed(2)}`);

function Consumo({ nombre, usados, limite }) {
    const porcentaje = limite === null ? 0 : limite === 0 ? 100 : Math.min(100, (usados / limite) * 100);
    const color = porcentaje >= 100 ? 'error' : porcentaje >= 80 ? 'warning' : 'primary';

    return (
        <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold text-slate-700">{nombre}</p>
                <p className="text-sm text-slate-500">
                    <span className="text-lg font-bold text-slate-900">{usados}</span> de {texto(limite)}
                </p>
            </div>
            {limite !== null && (
                <LinearProgress
                    variant="determinate"
                    value={porcentaje}
                    color={color}
                    aria-label={nombre}
                    sx={{ mt: 1.5, height: 8, borderRadius: 4 }}
                />
            )}
        </div>
    );
}

export default function Index({ suscripcion, plan, consumo = [], torneos = [], planes = [] }) {
    const limite = (campo) => texto(plan?.[campo] ?? null);

    return (
        <TenantLayout>
            <Head title="Mi plan" />
            <PageHeader title="Mi plan" description="Lo que incluye tu plan y cuánto llevas usado." />

            {plan ? (
                <>
                    <section className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{plan.nombre}</h2>
                                {plan.descripcion && <p className="mt-1 text-sm text-slate-500">{plan.descripcion}</p>}
                            </div>
                            <StatusBadge variant={suscripcion.vigente ? 'success' : 'danger'}>
                                {suscripcion.vigente ? 'Activo' : 'Sin vigencia'}
                            </StatusBadge>
                        </div>
                        <p className="mt-3 text-sm text-slate-600">
                            Del {fecha(suscripcion.fecha_inicio)} al {fecha(suscripcion.fecha_fin)}
                            {suscripcion.vigente &&
                                (suscripcion.dias_restantes === 0
                                    ? ' · termina hoy'
                                    : ` · quedan ${suscripcion.dias_restantes} día(s)`)}
                        </p>
                    </section>

                    <section className="mt-6 grid gap-3 sm:grid-cols-2">
                        {consumo.map((item) => (
                            <Consumo key={item.nombre} {...item} />
                        ))}
                    </section>

                    {torneos.map((torneo) => (
                        <section key={torneo.id} className="mt-6 rounded-2xl border border-slate-200 p-4">
                            <h3 className="font-bold text-slate-900">{torneo.nombre}</h3>
                            <p className="text-sm text-slate-500">
                                {torneo.categorias.length} de {limite('max_categorias')} categorías
                            </p>
                            {torneo.categorias.map((categoria) => (
                                <p key={categoria.nombre} className="mt-2 text-sm text-slate-700">
                                    <span className="font-semibold">{categoria.nombre}:</span>{' '}
                                    {categoria.equipos} de {limite('max_equipos_categoria')} equipos · plantilla más
                                    grande {categoria.plantilla_mayor} de {limite('max_jugadores_plantilla')}
                                </p>
                            ))}
                        </section>
                    ))}
                </>
            ) : (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                    Tu liga todavía no tiene un plan asignado. Contacta al soporte para activarlo.
                </p>
            )}

            <h2 className="mt-8 mb-3 text-lg font-bold text-slate-900">Planes disponibles</h2>
            <p className="mb-4 text-sm text-slate-500">Para cambiar de plan, contacta al soporte.</p>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {planes.map((p) => (
                    <article
                        key={p.id}
                        className={`rounded-2xl border p-4 ${p.id === plan?.id ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-200'}`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-slate-900">{p.nombre}</h3>
                            {p.id === plan?.id && <Chip label="Tu plan" color="primary" size="small" />}
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">{precio(p)}</p>
                        <p className="text-xs text-slate-500">{p.duracion_dias} días</p>
                        <ul className="mt-3 space-y-1 text-sm text-slate-600">
                            {LIMITES.map(([campo, nombre]) => (
                                <li key={campo} className="flex justify-between gap-2">
                                    <span>{nombre}</span>
                                    <span className="font-semibold text-slate-900">{texto(p[campo])}</span>
                                </li>
                            ))}
                            {EXTRAS.map(([campo, nombre]) => (
                                <li key={campo} className="flex justify-between gap-2">
                                    <span>{nombre}</span>
                                    <span>{p[campo] ? 'Sí' : 'No'}</span>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </TenantLayout>
    );
}
