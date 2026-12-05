import React, { useMemo } from 'react';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

export default function PlayoffBracketPublico({ jornadas = [], onVerDetalle }) {
    const bracketData = useMemo(() => {
        const todos = jornadas.flatMap((j) => j.partidos || []);
        const eliminatorios = todos.filter((p) =>
            ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'].includes(p.fase)
        );

        const agrupar = (fase) => {
            const lista = eliminatorios
                .filter((p) => p.fase === fase)
                .sort((a, b) => (a.llave || 0) - (b.llave || 0) || a.id - b.id);

            const map = new Map();
            lista.forEach((p, i) => {
                const k = p.llave || i + 1;
                if (!map.has(k)) map.set(k, []);
                map.get(k).push(p);
            });
            return Array.from(map.entries()).map(([llave, partidos]) => ({ llave, partidos }));
        };

        return {
            tiene: eliminatorios.length > 0,
            cuartos: agrupar('CUARTOS'),
            semis: agrupar('SEMIFINAL'),
            final: agrupar('FINAL'),
        };
    }, [jornadas]);

    if (!bracketData.tiene) return null;

    const resolverGanadorId = (partidos) => {
        if (!partidos?.length || partidos.some((p) => p.estado !== 'FINALIZADO')) return null;
        const p1 = partidos[0];
        const pUlt = partidos[partidos.length - 1];
        const eqA = p1.equipo_local_id;
        const eqB = p1.equipo_visitante_id;
        let gA = 0;
        let gB = 0;
        partidos.forEach((p) => {
            if (p.equipo_local_id === eqA) {
                gA += Number(p.goles_local || 0);
                gB += Number(p.goles_visitante || 0);
            } else {
                gB += Number(p.goles_local || 0);
                gA += Number(p.goles_visitante || 0);
            }
        });
        if (gA > gB) return eqA;
        if (gB > gA) return eqB;
        if (pUlt.penales_local !== null && pUlt.penales_visitante !== null && pUlt.penales_local !== pUlt.penales_visitante) {
            return pUlt.equipo_local_id === eqA
                ? (pUlt.penales_local > pUlt.penales_visitante ? eqA : eqB)
                : (pUlt.penales_visitante > pUlt.penales_local ? eqA : eqB);
        }
        return null;
    };

    const MatchCard = ({ titulo, llaveObj, esFinal = false }) => {
        const partidos = llaveObj?.partidos || [];
        const p1 = partidos[0];
        const p2 = partidos[1];
        const ganadorId = resolverGanadorId(partidos);

        if (!p1) {
            return (
                <div className={`rounded-xl border border-dashed ${esFinal ? 'border-emerald-400/50 bg-slate-900/90' : 'border-slate-700 bg-slate-900/60'} p-4 text-center min-w-[230px]`}>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">{titulo}</span>
                    <div className="py-3 text-xs text-slate-500 italic">Por definir</div>
                </div>
            );
        }

        const localGana = ganadorId === p1.equipo_local_id;
        const visitaGana = ganadorId === p1.equipo_visitante_id;
        const enJuego = partidos.some((p) => ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(p.estado));

        return (
            <div
                onClick={() => onVerDetalle?.(p2 || p1)}
                className={`cursor-pointer rounded-xl border-2 transition-all shadow-lg min-w-[240px] ${
                    esFinal
                        ? 'border-emerald-400 bg-slate-900 hover:border-emerald-300'
                        : 'border-orange-500/80 bg-slate-900/95 hover:border-orange-400'
                }`}
            >
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 bg-slate-950/50 rounded-t-xl">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider ${esFinal ? 'text-emerald-400' : 'text-orange-400'}`}>
                        {titulo}
                    </span>
                    {enJuego && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold bg-red-600 text-white rounded animate-pulse">
                            EN VIVO
                        </span>
                    )}
                </div>

                <div className="p-3 space-y-2">
                    <div className={`flex items-center justify-between gap-2 text-xs ${localGana ? 'text-white font-bold' : ganadorId ? 'text-slate-400' : 'text-slate-100 font-semibold'}`}>
                        <span className="truncate">{p1.equipo_local?.nombre}</span>
                        <div className="flex items-center gap-1 shrink-0">
                            <span className={`px-2 py-0.5 rounded font-mono text-xs ${localGana ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-300'}`}>
                                {p1.goles_local ?? '-'}
                            </span>
                            {p2 && (
                                <span className="px-2 py-0.5 rounded font-mono text-xs bg-slate-800 text-slate-300">
                                    {p2.goles_visitante ?? '-'}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="text-center text-[10px] font-black tracking-widest text-emerald-400/80">VS</div>

                    <div className={`flex items-center justify-between gap-2 text-xs ${visitaGana ? 'text-white font-bold' : ganadorId ? 'text-slate-400' : 'text-slate-100 font-semibold'}`}>
                        <span className="truncate">{p1.equipo_visitante?.nombre}</span>
                        <div className="flex items-center gap-1 shrink-0">
                            <span className={`px-2 py-0.5 rounded font-mono text-xs ${visitaGana ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-300'}`}>
                                {p1.goles_visitante ?? '-'}
                            </span>
                            {p2 && (
                                <span className="px-2 py-0.5 rounded font-mono text-xs bg-slate-800 text-slate-300">
                                    {p2.goles_local ?? '-'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {(p2 || p1).penales_local !== null && (p2 || p1).penales_visitante !== null && (
                    <div className="px-3 py-1 border-t border-slate-800 text-right text-[10px] text-purple-300 font-bold">
                        Pen: {(p2 || p1).penales_local}-{(p2 || p1).penales_visitante}
                    </div>
                )}
            </div>
        );
    };

    const tieneCuartos = bracketData.cuartos.length > 0;
    const finalObj = bracketData.final[0] || null;
    const campeonId = finalObj ? resolverGanadorId(finalObj.partidos) : null;
    const campeonNombre = campeonId
        ? (finalObj.partidos[0].equipo_local_id === campeonId
            ? finalObj.partidos[0].equipo_local?.nombre
            : finalObj.partidos[0].equipo_visitante?.nombre)
        : null;

    return (
        <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 md:p-8 shadow-xl border border-slate-800 overflow-x-auto">
            <div className="text-center mb-8">
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">Fase Eliminatoria</span>
                <h2 className="text-2xl md:text-3xl font-black tracking-wide text-emerald-400 uppercase mt-1">
                    {finalObj ? 'Gran Final' : bracketData.semis.length > 0 ? 'Semifinales' : 'Cuartos de Final'}
                </h2>
            </div>

            <div className="min-w-[940px] flex items-center justify-between gap-4">
                {tieneCuartos && (
                    <>
                        <div className="flex flex-col justify-between gap-12">
                            <MatchCard titulo="Cuartos • Llave 1" llaveObj={bracketData.cuartos[0]} />
                            <MatchCard titulo="Cuartos • Llave 2" llaveObj={bracketData.cuartos[1]} />
                        </div>
                        <div className="h-56 w-8 border-y-2 border-r-2 border-blue-500/50 rounded-r-xl relative">
                            <div className="w-6 border-t-2 border-blue-500/50 absolute top-1/2 -right-6" />
                        </div>
                    </>
                )}

                <MatchCard titulo="Semifinal 1" llaveObj={bracketData.semis[0]} />
                <div className="w-8 border-t-2 border-emerald-400/50" />

                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_25px_rgba(52,211,153,0.4)]">
                        <EmojiEventsIcon className="text-emerald-400" />
                    </div>
                    <MatchCard titulo="Gran Final" llaveObj={finalObj} esFinal />
                    {campeonNombre && (
                        <div className="mt-1 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-extrabold uppercase">
                            Campeón: {campeonNombre}
                        </div>
                    )}
                </div>

                <div className="w-8 border-t-2 border-emerald-400/50" />
                <MatchCard titulo="Semifinal 2" llaveObj={bracketData.semis[1]} />

                {tieneCuartos && (
                    <>
                        <div className="h-56 w-8 border-y-2 border-l-2 border-blue-500/50 rounded-l-xl relative">
                            <div className="w-6 border-t-2 border-blue-500/50 absolute top-1/2 -left-6" />
                        </div>
                        <div className="flex flex-col justify-between gap-12">
                            <MatchCard titulo="Cuartos • Llave 3" llaveObj={bracketData.cuartos[2]} />
                            <MatchCard titulo="Cuartos • Llave 4" llaveObj={bracketData.cuartos[3]} />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
