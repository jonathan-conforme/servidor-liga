import React from 'react';
import EscudoEquipo from './EscudoEquipo';

export default function TablaPosicionesCard({ titulo, filas = [], esGrupos = false, cuposClasificacion = 0 }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {esGrupos && (
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 text-base">{titulo}</h3>
                    <span className="text-xs text-slate-500">{filas.length} equipos</span>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm tabular-nums">
                    <caption className="sr-only">{titulo || 'Tabla de posiciones'}</caption>
                    <thead>
                        <tr className="bg-slate-900 text-slate-300 text-xs uppercase tracking-wider">
                            <th scope="col" className="py-3 px-3 text-center w-11 min-w-[2.75rem] sticky left-0 bg-slate-900 z-10">#</th>
                            <th scope="col" className="py-3 px-3 sticky left-11 bg-slate-900 z-10">Equipo</th>
                            <th className="py-3 px-2 text-center">PJ</th>
                            <th className="py-3 px-2 text-center">PG</th>
                            <th className="py-3 px-2 text-center">PE</th>
                            <th className="py-3 px-2 text-center">PP</th>
                            <th className="py-3 px-2 text-center">GF</th>
                            <th className="py-3 px-2 text-center">GC</th>
                            <th className="py-3 px-2 text-center">DG</th>
                            <th className="py-3 px-3 text-center font-black text-indigo-400 bg-slate-800">PTS</th>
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
                                    <td className={`py-2.5 px-3 text-center font-bold text-slate-600 sticky left-0 z-10 w-11 min-w-[2.75rem] ${clasifica ? 'bg-emerald-50' : 'bg-white'}`}>
                                        <span
                                            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${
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
                                    <td className={`py-2.5 px-3 font-semibold text-slate-900 sticky left-11 z-10 ${clasifica ? 'bg-emerald-50' : 'bg-white'}`}>
                                        <div className="flex items-center gap-2.5 min-w-[9rem]">
                                            <EscudoEquipo equipo={row} />
                                            <span className="truncate">{row.nombre}</span>
                                        </div>
                                    </td>
                                    <td className="py-2.5 px-2 text-center text-slate-600">{row.pj}</td>
                                    <td className="py-2.5 px-2 text-center text-emerald-600 font-medium">{row.pg}</td>
                                    <td className="py-2.5 px-2 text-center text-amber-600 font-medium">{row.pe}</td>
                                    <td className="py-2.5 px-2 text-center text-red-600 font-medium">{row.pp}</td>
                                    <td className="py-2.5 px-2 text-center text-slate-600">{row.gf}</td>
                                    <td className="py-2.5 px-2 text-center text-slate-600">{row.gc}</td>
                                    <td className="py-2.5 px-2 text-center font-medium text-slate-700">
                                        {row.dg > 0 ? `+${row.dg}` : row.dg}
                                    </td>
                                    <td className="py-2.5 px-3 text-center font-black text-slate-900 bg-slate-50">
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
