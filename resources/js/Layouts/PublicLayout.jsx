import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LoginIcon from '@mui/icons-material/Login';

export default function PublicLayout({ tenant = null, patrocinadores = [], tema = 'claro', children }) {
    const oscuro = tema === 'oscuro';
    const authUser = usePage().props.auth?.user;

    const ubicacion = [tenant?.canton || tenant?.ciudad, tenant?.provincia]
        .filter(Boolean)
        .join(', ');

    const color = tenant?.color_principal || '#4f46e5';

    return (
        <div className={`min-h-screen flex flex-col ${oscuro ? 'bg-[#0b0b0c] text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
            <a
                href="#contenido-publico"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Saltar al contenido
            </a>

            {/* NAVBAR PÚBLICO */}
            <header
                className="bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/85 text-white sticky top-0 z-40 border-b-[3px] shadow-sm"
                style={{ borderBottomColor: color }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <Link
                        href={tenant ? route('public.ligas.show', tenant.slug) : '/'}
                        className="flex items-center gap-3 min-w-0"
                    >
                        {tenant?.logo ? (
                            <img
                                src={`/storage/${tenant.logo}`}
                                alt={tenant.nombre}
                                className="h-10 w-10 rounded-xl object-cover bg-white p-0.5 shrink-0"
                            />
                        ) : (
                            <div
                                className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                                style={{ backgroundColor: color }}
                            >
                                {tenant ? (
                                    <EmojiEventsIcon className="text-amber-300" />
                                ) : (
                                    <ApplicationLogo className="h-6 w-auto fill-current text-white" />
                                )}
                            </div>
                        )}

                        <div className="truncate">
                            <span className="font-extrabold text-base sm:text-lg tracking-tight block truncate">
                                {tenant ? tenant.nombre : 'Liga Manager'}
                            </span>
                            {ubicacion && (
                                <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                                    <LocationOnOutlinedIcon sx={{ fontSize: 13 }} />
                                    {ubicacion}
                                </span>
                            )}
                        </div>
                    </Link>

                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href={route('public.ligas.index')}
                            className="hidden sm:inline-flex text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition"
                        >
                            Todas las Ligas
                        </Link>

                        {authUser ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-1.5 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-sm hover:brightness-110"
                                style={{ backgroundColor: color }}
                            >
                                Ir al Panel
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                            >
                                <LoginIcon sx={{ fontSize: 16 }} />
                                <span>Administración</span>
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/* CONTENIDO PRINCIPAL */}
            <main id="contenido-publico" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>

            {/* FRANJA DE PATROCINADORES OFICIALES */}
            {patrocinadores.length > 0 && (
                <section aria-labelledby="titulo-patrocinadores" className={`border-t mt-16 py-10 ${oscuro ? 'bg-[#141416] border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <p id="titulo-patrocinadores" className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-slate-500 mb-6">
                            Patrocinadores y Auspiciantes Oficiales
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
                            {patrocinadores.map((sponsor) => {
                                const contenido = sponsor.logo ? (
                                    <img
                                        src={`/storage/${sponsor.logo}`}
                                        alt={sponsor.nombre}
                                        title={sponsor.nombre}
                                        className="h-12 sm:h-14 max-w-[160px] object-contain grayscale hover:grayscale-0 opacity-80 hover:opacity-100 transition duration-200"
                                    />
                                ) : (
                                    <span className={`px-4 py-2 rounded-xl font-bold text-sm ${oscuro ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
                                        {sponsor.nombre}
                                    </span>
                                );

                                return sponsor.sitio_web ? (
                                    <a
                                        key={sponsor.id}
                                        href={sponsor.sitio_web}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${sponsor.nombre} (se abre en una pestaña nueva)`}
                                        className={`p-2 rounded-xl transition ${oscuro ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}
                                    >
                                        {contenido}
                                    </a>
                                ) : (
                                    <div key={sponsor.id} className="p-2">
                                        {contenido}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* FOOTER */}
            <footer className={`bg-slate-900 text-slate-400 border-t border-slate-800 ${patrocinadores.length > 0 ? '' : 'mt-16'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                    <div>
                        <p className="font-bold text-slate-200 text-sm">
                            {tenant ? tenant.nombre : 'Liga Manager'}
                        </p>
                        <p className="mt-0.5">Portal Oficial de Resultados, Estadísticas y Posiciones</p>
                        <p className="mt-1 text-slate-500">© {new Date().getFullYear()} · Con tecnología Liga Manager</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                        <Link href={route('public.ligas.index')} className="font-semibold text-slate-300 hover:text-white transition">
                            Todas las ligas
                        </Link>
                        {tenant?.telefono && (
                            <a href={`tel:${tenant.telefono}`} className="inline-flex items-center gap-1 hover:text-white transition">
                                <PhoneOutlinedIcon sx={{ fontSize: 15 }} />
                                {tenant.telefono}
                            </a>
                        )}
                        {tenant?.email && (
                            <a href={`mailto:${tenant.email}`} className="inline-flex items-center gap-1 hover:text-white transition">
                                <EmailOutlinedIcon sx={{ fontSize: 15 }} />
                                {tenant.email}
                            </a>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}
