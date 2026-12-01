import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';

export default function LigasIndex({ ligas = [] }) {
    return (
        <PublicLayout>
            <Head title="Ligas y Organizaciones Deportivas" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                        Ligas y Campeonatos Activos
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Selecciona una organización para consultar sus resultados, tablas de posiciones y calendario.
                    </p>
                </div>

                {ligas.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                        No hay ligas activas registradas en este momento.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {ligas.map((liga) => (
                            <Link
                                key={liga.id}
                                href={route('public.ligas.show', liga.slug)}
                                className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition flex items-center gap-4"
                            >
                                {liga.logo ? (
                                    <img
                                        src={`/storage/${liga.logo}`}
                                        alt={liga.nombre}
                                        className="w-14 h-14 rounded-xl object-cover border border-slate-100 shrink-0"
                                    />
                                ) : (
                                    <div className="w-14 h-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                        <EmojiEventsIcon fontSize="large" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <h2 className="font-bold text-slate-900 group-hover:text-indigo-600 transition truncate">
                                        {liga.nombre}
                                    </h2>
                                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 truncate">
                                        <LocationOnOutlinedIcon sx={{ fontSize: 14 }} />
                                        {[liga.canton || liga.ciudad, liga.provincia].filter(Boolean).join(', ') || 'Portal Oficial'}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}