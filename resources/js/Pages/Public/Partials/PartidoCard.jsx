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
            onClick={() => onVerDetalle?.(partido)}
            className={`p-4 rounded-xl border transition cursor-pointer flex flex-col gap-2.5 ${
                enVivo
                    ? 'border-emerald-400 bg-emerald-50/30 shadow-sm hover:border-emerald-500'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm'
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

                <div className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-black text-sm tracking-wider min-w-[74px] text-center">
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
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-600 font-semibold transition"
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
