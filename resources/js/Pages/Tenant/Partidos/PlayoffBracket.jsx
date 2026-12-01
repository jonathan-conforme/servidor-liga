import React, { useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { IconButton, Tooltip } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import EditIcon from '@mui/icons-material/Edit';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import EventIcon from '@mui/icons-material/Event';

export default function PlayoffBracket({ jornadasConPartidos = [], onEdit }) {
    // Extraer y agrupar todos los partidos eliminatorios por fase y número de llave
    const bracketData = useMemo(() => {
        const todos = jornadasConPartidos.flatMap((j) => j.partidos || []);
        const eliminatorios = todos.filter((p) =>
            ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'].includes(p.fase)
        );

        const agruparPorLlave = (fase) => {
            const deFase = eliminatorios
                .filter((p) => p.fase === fase)
                .sort((a, b) => (a.llave || 0) - (b.llave || 0) || a.id - b.id);

            const map = new Map();
            deFase.forEach((p, idx) => {
                const numLlave = p.llave || idx + 1;
                if (!map.has(numLlave)) map.set(numLlave, []);
                map.get(numLlave).push(p);
            });

            return Array.from(map.entries()).map(([llave, partidos]) => ({
                llave,
                partidos,
            }));
        };

        return {
            tienePlayoffs: eliminatorios.length > 0,
            cuartos: agruparPorLlave('CUARTOS'),
            semis: agruparPorLlave('SEMIFINAL'),
            final: agruparPorLlave('FINAL'),
        };
    }, [jornadasConPartidos]);

    if (!bracketData.tienePlayoffs) return null;

    // Determinar ganador de una llave (soporta partido único e ida/vuelta + penales)
    const resolverGanadorId = (partidos) => {
        if (!partidos?.length) return null;
        if (partidos.some((p) => p.estado !== 'FINALIZADO')) return null;

        const p1 = partidos[0];
        const pUltimo = partidos[partidos.length - 1];
        const eqA = p1.equipo_local_id;
        const eqB = p1.equipo_visitante_id;

        let golesA = 0;
        let golesB = 0;
        partidos.forEach((p) => {
            if (p.equipo_local_id === eqA) {
                golesA += Number(p.goles_local || 0);
                golesB += Number(p.goles_visitante || 0);
            } else {
                golesB += Number(p.goles_local || 0);
                golesA += Number(p.goles_visitante || 0);
            }
        });

        if (golesA > golesB) return eqA;
        if (golesB > golesA) return eqB;

        if (pUltimo.penales_local !== null && pUltimo.penales_visitante !== null) {
            if (pUltimo.penales_local === pUltimo.penales_visitante) return null;
            return pUltimo.equipo_local_id === eqA
                ? (pUltimo.penales_local > pUltimo.penales_visitante ? eqA : eqB)
                : (pUltimo.penales_visitante > pUltimo.penales_local ? eqA : eqB);
        }
        return null;
    };

    // Tarjeta individual de una llave (estilo dark deportivo con acento naranja/esmeralda)
    const MatchCard = ({ titulo, llaveObj, esFinal = false }) => {
        const partidos = llaveObj?.partidos || [];
        const p1 = partidos[0];
        const p2 = partidos[1]; // Si es ida y vuelta
        const ganadorId = resolverGanadorId(partidos);

        if (!p1) {
            return (
                <div className={`rounded-xl border border-dashed ${esFinal ? 'border-emerald-400/50 bg-slate-900/90' : 'border-slate-700 bg-slate-900/60'} p-4 text-center min-w-[230px]`}>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">
                        {titulo}
                    </span>
                    <div className="py-3 text-xs text-slate-500 italic">Por definir</div>
                </div>
            );
        }

        const localGana = ganadorId === p1.equipo_local_id;
        const visitaGana = ganadorId === p1.equipo_visitante_id;
        const enJuego = partidos.some((p) => p.estado === 'EN_JUEGO' || p.estado === 'EN_PENALES');

        return (
            <div
                className={`relative rounded-xl border-2 transition-all shadow-lg min-w-[240px] ${
                    esFinal
                        ? 'border-emerald-400 bg-slate-900 shadow-emerald-950/50'
                        : 'border-orange-500/80 bg-slate-900/95 hover:border-orange-400'
                }`}
            >
                {/* Cabecera de la llave */}
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 bg-slate-950/50 rounded-t-xl">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider ${esFinal ? 'text-emerald-400' : 'text-orange-400'}`}>
                        {titulo}
                    </span>

                    <div className="flex items-center gap-1">
                        {enJuego && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold bg-emerald-500 text-white rounded animate-pulse">
                                EN VIVO
                            </span>
                        )}
                        <Tooltip title="Programar fecha/cancha" arrow>
                            <IconButton size="small" onClick={() => onEdit?.(p1)} sx={{ color: '#94a3b8', p: 0.3 }}>
                                <EditIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Abrir panel del partido" arrow>
                            <Link
                                href={route('tenant.partidos.en-vivo', p1.id)}
                                className="text-emerald-400 hover:text-emerald-300 p-0.5"
                            >
                                <SportsSoccerIcon sx={{ fontSize: 15 }} />
                            </Link>
                        </Tooltip>
                    </div>
                </div>

                {/* Equipos y Marcadores */}
                <div className="p-3 space-y-2">
                    {/* Equipo Local */}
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

                    <div className="text-center text-[10px] font-black tracking-widest text-emerald-400/80">
                        VS
                    </div>

                    {/* Equipo Visitante */}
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

                {/* Pie: Penales o Fecha */}
                <div className="px-3 py-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                    {p1.fecha_partido ? (
                        <span className="flex items-center gap-1">
                            <EventIcon sx={{ fontSize: 12 }} />
                            {p1.fecha_partido.substring(0, 16).replace('T', ' ')}
                        </span>
                    ) : (
                        <span className="italic">Hora por definir</span>
                    )}

                    {(p2 || p1).penales_local !== null && (p2 || p1).penales_visitante !== null && (
                        <span className="text-purple-300 font-bold">
                            Pen: {(p2 || p1).penales_local}-{(p2 || p1).penales_visitante}
                        </span>
                    )}
                </div>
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
        <div className="mb-8 rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 md:p-8 shadow-xl border border-slate-800 overflow-x-auto">
            {/* Título del cuadro */}
            <div className="text-center mb-8">
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
                    Fase Eliminatoria
                </span>
                <h2 className="text-2xl md:text-3xl font-black tracking-wide text-emerald-400 uppercase mt-1">
                    {finalObj ? 'Gran Final' : bracketData.semis.length > 0 ? 'Semifinales' : 'Cuartos de Final'}
                </h2>
            </div>

            {/* Grid Simétrico */}
            <div className="min-w-[980px] flex items-center justify-between gap-4">
                {/* LADO IZQUIERDO: Cuartos 1 y 2 */}
                {tieneCuartos && (
                    <div className="flex flex-col justify-between gap-12">
                        <MatchCard titulo="Cuartos • Llave 1" llaveObj={bracketData.cuartos[0]} />
                        <MatchCard titulo="Cuartos • Llave 2" llaveObj={bracketData.cuartos[1]} />
                    </div>
                )}

                {/* LÍNEAS CONECTORAS IZQUIERDA */}
                {tieneCuartos && (
                    <div className="h-56 w-8 border-y-2 border-r-2 border-blue-500/50 rounded-r-xl relative">
                        <div className="w-6 border-t-2 border-blue-500/50 absolute top-1/2 -right-6" />
                    </div>
                )}

                {/* SEMIFINAL IZQUIERDA */}
                <div className="flex flex-col items-center">
                    <MatchCard titulo="Semifinal 1" llaveObj={bracketData.semis[0]} />
                </div>

                {/* CONECTOR A FINAL IZQUIERDA */}
                <div className="w-8 border-t-2 border-emerald-400/50" />

                {/* CENTRO: FINAL + TROFEO */}
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_25px_rgba(52,211,153,0.4)]">
                        <EmojiEventsIcon className="text-emerald-400" />
                    </div>

                    <MatchCard titulo="Gran Final" llaveObj={finalObj} esFinal />

                    {campeonNombre && (
                        <div className="mt-1 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-extrabold tracking-wide uppercase">
                            Campeón: {campeonNombre}
                        </div>
                    )}
                </div>

                {/* CONECTOR A FINAL DERECHA */}
                <div className="w-8 border-t-2 border-emerald-400/50" />

                {/* SEMIFINAL DERECHA */}
                <div className="flex flex-col items-center">
                    <MatchCard titulo="Semifinal 2" llaveObj={bracketData.semis[1]} />
                </div>

                {/* LÍNEAS CONECTORAS DERECHA */}
                {tieneCuartos && (
                    <div className="h-56 w-8 border-y-2 border-l-2 border-blue-500/50 rounded-l-xl relative">
                        <div className="w-6 border-t-2 border-blue-500/50 absolute top-1/2 -left-6" />
                    </div>
                )}

                {/* LADO DERECHO: Cuartos 3 y 4 */}
                {tieneCuartos && (
                    <div className="flex flex-col justify-between gap-12">
                        <MatchCard titulo="Cuartos • Llave 3" llaveObj={bracketData.cuartos[2]} />
                        <MatchCard titulo="Cuartos • Llave 4" llaveObj={bracketData.cuartos[3]} />
                    </div>
                )}
            </div>
        </div>
    );
}
