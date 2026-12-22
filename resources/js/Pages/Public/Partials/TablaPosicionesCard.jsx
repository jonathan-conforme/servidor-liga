import React from 'react';
import EscudoEquipo from './EscudoEquipo';

export default function TablaPosicionesCard({ titulo, filas = [], esGrupos = false, cuposClasificacion = 0 }) {
    return (
        <div className="min-w-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {esGrupos && (
                <div className="px-3.5 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-800 text-sm sm:text-base truncate">{titulo}</h3>
                    <span className="text-xs text-slate-500 shrink-0">{filas.length} equipos</span>
                </div>
            )}

            <div
                className="w-full min-w-0 overflow-x-auto touch-pan-x touch-pan-y"
                style={{ touchAction: 'pan-x pan-y', WebkitOverflowScrolling: 'touch' }}
            >
                <table className="w-max min-w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
                    <caption className="sr-only">{titulo || 'Tabla de posiciones'}</caption>
                    <thead>
                        <tr className="bg-slate-900 text-slate-300 text-[10px] sm:text-xs uppercase tracking-wider">
                            <th scope="col" className="py-2.5 px-1.5 sm:px-3 text-center w-9 sm:w-11 min-w-[2.25rem] sm:min-w-[2.75rem] sticky left-0 bg-slate-900 z-20 whitespace-nowrap">#</th>
                            <th scope="col" className="py-2.5 px-2 sm:px-3 w-[138px] sm:w-auto sticky left-9 sm:left-11 bg-slate-900 z-20 whitespace-nowrap shadow-[2px_0_5px_-2px_rgba(0,0,0,0.25)]">Equipo</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">PJ</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">PG</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">PE</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">PP</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">GF</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-8 sm:w-11 whitespace-nowrap">GC</th>
                            <th className="py-2.5 px-1.5 sm:px-2.5 text-center w-9 sm:w-12 whitespace-nowrap">DG</th>
                            <th className="py-2.5 px-2 sm:px-3 text-center w-11 sm:w-14 font-black text-indigo-400 bg-slate-800 whitespace-nowrap">PTS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filas.map((row, idx) => {
                            const pos = idx + 1;
                            const clasifica = cuposClasificacion > 0 && pos <= cuposClasificacion;

                            return (
                                <tr
                                    key={row.equipo_id}
                                    className={
                                        clasifica
                                            ? 'bg-emerald-50/40 border-l-4 border-l-emerald-500'
                                            : 'hover:bg-slate-50'
                                    }
                                >
                                    <td className={`py-2 sm:py-2.5 px-1.5 sm:px-3 text-center font-bold text-slate-600 sticky left-0 z-10 w-9 sm:w-11 min-w-[2.25rem] sm:min-w-[2.75rem] whitespace-nowrap ${clasifica ? 'bg-emerald-50' : 'bg-white'}`}>
                                        <span
                                            className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] sm:text-xs ${
                                                clasifica
                                                    ? 'bg-emerald-100 text-emerald-800 font-black'
                                                    : pos === 1
                                                    ? 'bg-amber-100 text-amber-700 font-black'
                                                    : ''
                                            }`}
                                        >
                                            {pos}
                                        </span>
                                    </td>
                                    <td className={`py-2 sm:py-2.5 px-2 sm:px-3 font-semibold text-slate-900 w-[138px] sm:w-auto max-w-[138px] sm:max-w-none sticky left-9 sm:left-11 z-10 whitespace-nowrap shadow-[2px_0_5px_-2px_rgba(0,0,0,0.08)] ${clasifica ? 'bg-emerald-50' : 'bg-white'}`}>
                                        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                                            <EscudoEquipo equipo={row} size="w-5 h-5 sm:w-6 sm:h-6" />
                                            <span className="truncate">{row.nombre}</span>
                                        </div>
                                    </td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-slate-600 whitespace-nowrap">{row.pj}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-emerald-600 font-medium whitespace-nowrap">{row.pg}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-amber-600 font-medium whitespace-nowrap">{row.pe}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-red-600 font-medium whitespace-nowrap">{row.pp}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-slate-600 whitespace-nowrap">{row.gf}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center text-slate-600 whitespace-nowrap">{row.gc}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2.5 text-center font-medium text-slate-700 whitespace-nowrap">
                                        {row.dg > 0 ? `+${row.dg}` : row.dg}
                                    </td>
                                    <td className="py-2 sm:py-2.5 px-2 sm:px-3 text-center font-black text-slate-900 bg-slate-50 whitespace-nowrap">
                                        {row.pts}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
