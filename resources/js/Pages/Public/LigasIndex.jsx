import React, { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';

const normalizar = (texto = '') =>
    texto.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const ubicacionDe = (liga) => [liga.canton || liga.ciudad, liga.provincia].filter(Boolean).join(', ');

export default function LigasIndex({ ligas = [] }) {
    const [busqueda, setBusqueda] = useState('');

    const filtradas = useMemo(() => {
        const q = normalizar(busqueda.trim());
        if (!q) return ligas;
        return ligas.filter((l) => normalizar(`${l.nombre} ${ubicacionDe(l)}`).includes(q));
    }, [ligas, busqueda]);

    return (
        <PublicLayout>
            <Head title="Ligas y Organizaciones Deportivas" />

            {/* Cabecera */}
            <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-4">
                        <EmojiEventsIcon sx={{ fontSize: 16 }} className="text-amber-400" />
                        <span>Directorio oficial</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Ligas y Campeonatos Activos</h1>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
                        Selecciona una organización para consultar sus resultados, tablas de posiciones y calendario.
                    </p>

                    {ligas.length > 0 && (
                        <div className="mt-6 max-w-md">
                            <label htmlFor="buscar-liga" className="sr-only">Buscar liga por nombre o ciudad</label>
                            <div className="relative">
                                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fontSize="small" />
                                <input
                                    id="buscar-liga"
                                    type="search"
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    placeholder="Buscar por nombre o ciudad…"
                                    className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 shadow-lg placeholder:text-slate-400 focus:ring-2 focus:ring-amber-400"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                {ligas.length > 0 && (
                    <p className="text-sm text-slate-500" aria-live="polite">
                        {filtradas.length === ligas.length
                            ? `${ligas.length} ${ligas.length === 1 ? 'liga' : 'ligas'}`
                            : `${filtradas.length} de ${ligas.length} ligas`}
                    </p>
                )}

                {ligas.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200">
                        <EmptyState
                            icon={<EmojiEventsIcon />}
                            title="Aún no hay ligas activas"
                            description="Cuando una organización publique su campeonato, aparecerá aquí."
                        />
                    </div>
                ) : filtradas.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200">
                        <EmptyState
                            icon={<SearchOffOutlinedIcon />}
                            title="Sin resultados"
                            description={`No encontramos ligas que coincidan con “${busqueda}”.`}
                            action={
                                <button
                                    type="button"
                                    onClick={() => setBusqueda('')}
                                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                                >
                                    Limpiar búsqueda
                                </button>
                            }
                        />
                    </div>
                ) : (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filtradas.map((liga) => (
                            <li key={liga.id}>
                                <Link
                                    href={route('public.ligas.show', liga.slug)}
                                    className="group h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 flex items-center gap-4"
                                >
                                    {liga.logo ? (
                                        <img
                                            src={`/storage/${liga.logo}`}
                                            alt=""
                                            loading="lazy"
                                            className="w-14 h-14 rounded-xl object-cover border border-slate-100 shrink-0"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                            <EmojiEventsIcon fontSize="large" />
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <h2 className="font-bold text-slate-900 group-hover:text-indigo-600 transition truncate">
                                            {liga.nombre}
                                        </h2>
                                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 truncate">
                                            <LocationOnOutlinedIcon sx={{ fontSize: 14 }} />
                                            {ubicacionDe(liga) || 'Portal Oficial'}
                                        </p>
                                    </div>
                                    <ArrowForwardIcon
                                        fontSize="small"
                                        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </PublicLayout>
    );
}
