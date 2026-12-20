import React from 'react';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ShareIcon from '@mui/icons-material/Share';
import EscudoEquipo from './EscudoEquipo';
import RelojEnVivo from './RelojEnVivo';

export default function PartidoCard({ partido, onVerDetalle, onCompartir }) {
    const finalizado = partido.estado === 'FINALIZADO';
    const enVivo = ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(partido.estado);
    const totalEventos = (partido.eventos || []).filter((e) =>
        ['GOL', 'AUTOGOL', 'AMARILLA', 'ROJA', 'CAMBIO', 'PENAL_ANOTADO', 'PENAL_FALLADO'].includes(e.tipo)
    ).length;

    return (
        <div
            role="button"
            tabIndex={0}
            aria-label={`${partido.equipo_local?.nombre ?? 'Local'} contra ${partido.equipo_visitante?.nombre ?? 'Visitante'}: ver detalle del partido`}
            onClick={() => onVerDetalle?.(partido)}
            onKeyDown={(e) => {
                // Solo si el foco está en la tarjeta, no en el botón "Compartir" interno
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onVerDetalle?.(partido);
                }
            }}
            className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                enVivo
                    ? 'border-emerald-400 bg-emerald-50/40 shadow-sm ring-1 ring-emerald-400/30 hover:border-emerald-500'
                    : 'border-slate-200 bg-white hover:-translate-y-px hover:border-indigo-300 hover:shadow-md'
            }`}
        >
            <div className="flex items-center justify-between text-[11px] text-slate-500 gap-2">
                <span className="font-semibold text-indigo-600 truncate">
                    {partido.jornada?.nombre || partido.fase}
                    {partido.grupo?.nombre ? ` • ${partido.grupo.nombre}` : ''}
                </span>
                {enVivo ? (
                    <RelojEnVivo eventos={partido.eventos} estado={partido.estado} />
                ) : finalizado ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold shrink-0">
                        Finalizado
                    </span>
                ) : (
                    <span className="shrink-0">
                        {partido.fecha_partido
                            ? new Date(partido.fecha_partido).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                            : 'Hora por definir'}
                    </span>
                )}
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex items-center justify-end gap-2 min-w-0 text-right">
                    <span className="font-semibold text-sm text-slate-800 truncate">
                        {partido.equipo_local?.nombre}
                    </span>
                    <EscudoEquipo equipo={partido.equipo_local} size="w-7 h-7" />
                </div>

                <div
                    className={`px-3 py-1.5 rounded-xl text-white font-black text-sm tracking-wider min-w-[74px] text-center tabular-nums ${
                        enVivo ? 'bg-emerald-600' : 'bg-slate-900'
                    }`}
                >
                    {finalizado || enVivo
                        ? `${partido.goles_local ?? 0} - ${partido.goles_visitante ?? 0}`
                        : 'VS'}
                    {partido.penales_local !== null && partido.penales_visitante !== null && (
                        <div className="text-[10px] font-normal text-amber-300">
                            ({partido.penales_local} - {partido.penales_visitante} pen.)
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-start gap-2 min-w-0">
                    <EscudoEquipo equipo={partido.equipo_visitante} size="w-7 h-7" />
                    <span className="font-semibold text-sm text-slate-800 truncate">
                        {partido.equipo_visitante?.nombre}
                    </span>
                </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="truncate flex items-center gap-1">
                    {partido.cancha ? (
                        <>
                            <LocationOnIcon sx={{ fontSize: 13 }} />
                            <span>{partido.cancha}</span>
                        </>
                    ) : (
                        <span>&nbsp;</span>
                    )}
                </span>

                <div className="flex items-center gap-3 shrink-0">
                    {onCompartir && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onCompartir(partido);
                            }}
                            title="Compartir imagen del partido"
                            className="inline-flex items-center gap-1 rounded-md text-slate-500 hover:text-emerald-600 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                            <ShareIcon sx={{ fontSize: 14 }} />
                            <span>Compartir</span>
                        </button>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                        <VisibilityOutlinedIcon sx={{ fontSize: 14 }} />
                        <span>{enVivo ? 'Minuto a minuto' : finalizado ? `Resumen (${totalEventos})` : 'Ficha'}</span>
                    </span>
                </div>
            </div>
        </div>
    );
}
