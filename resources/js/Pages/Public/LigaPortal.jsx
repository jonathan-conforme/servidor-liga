import React, { useState, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

import {
    TextField,
    MenuItem,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    IconButton,
} from '@mui/material';

import {
    EmojiEvents as EmojiEventsIcon,
    SportsSoccer as SportsSoccerIcon,
    CalendarMonth as CalendarMonthIcon,
    Leaderboard as LeaderboardIcon,
    MilitaryTech as MilitaryTechIcon,
    AccountTree as AccountTreeIcon,
    TimerOutlined as TimerOutlinedIcon,
    Style as StyleIcon,
    SwapHoriz as SwapHorizIcon,
    PlayArrow as PlayArrowIcon,
    FreeBreakfast as FreeBreakfastIcon,
    Flag as FlagIcon,
    LocationOn as LocationOnIcon,
    Gavel as GavelIcon,
    Close as CloseIcon,
    VisibilityOutlined as VisibilityOutlinedIcon,
} from '@mui/icons-material';

function EscudoEquipo({ equipo, size = 'w-6 h-6' }) {
    if (equipo?.escudo) {
        return (
            <img
                src={`/storage/${equipo.escudo}`}
                alt={equipo.nombre}
                className={`${size} object-contain shrink-0`}
            />
        );
    }
    return (
        <div
            className={`${size} rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0`}
        >
            {equipo?.nombre?.charAt(0) || '?'}
        </div>
    );
}

function RelojEnVivo({ eventos = [], estado }) {
    const [segundos, setSegundos] = useState(0);

    const eventosInicio = eventos.filter((e) => e.tipo === 'INICIO');
    const ultimoInicio = eventosInicio[eventosInicio.length - 1];

    useEffect(() => {
        if (estado !== 'EN_JUEGO' || !ultimoInicio?.created_at) {
            setSegundos(0);
            return;
        }
        const actualizar = () => {
            const diff = Math.max(0, Math.floor((Date.now() - new Date(ultimoInicio.created_at).getTime()) / 1000));
            setSegundos(diff);
        };
        actualizar();
        const interval = setInterval(actualizar, 1000);
        return () => clearInterval(interval);
    }, [estado, ultimoInicio]);

    if (estado === 'ENTRETIEMPO') {
        return <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">ENTRETIEMPO</span>;
    }
    if (estado === 'EN_PENALES') {
        return <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold animate-pulse">EN PENALES</span>;
    }

    const mins = String(Math.floor(segundos / 60)).padStart(2, '0');
    const secs = String(segundos % 60).padStart(2, '0');

    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono font-bold animate-pulse">
            <TimerOutlinedIcon sx={{ fontSize: 13 }} />
            <span>{eventosInicio.length > 1 ? '2T' : '1T'} • {mins}:{secs}</span>
        </span>
    );
}

function PartidoCard({ partido, onVerDetalle }) {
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

            {/* Pie informativo con cancha y acceso rápido al acta/cronología */}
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

                <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 shrink-0">
                    <VisibilityOutlinedIcon sx={{ fontSize: 14 }} />
                    <span>
                        {enVivo
                            ? 'Seguir minuto a minuto'
                            : finalizado
                            ? `Ver acta (${totalEventos} eventos)`
                            : 'Ver ficha'}
                    </span>
                </span>
            </div>
        </div>
    );
}

function ModalActaPublica({ partido, onClose }) {
    if (!partido) return null;

    const getNombreJugador = (j) => {
        if (!j) return 'Jugador';
        return j.nombre_completo || j.name || `${j.nombres || ''} ${j.apellidos || ''}`.trim() || 'Jugador';
    };

    const eventos = partido.eventos || [];
    const eventosInicio = eventos.filter((e) => e.tipo === 'INICIO');
    const enVivo = ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(partido.estado);
    const finalizado = partido.estado === 'FINALIZADO';

    const renderDetalle = (ev) => {
        const jugador = getNombreJugador(ev.jugador);
        const ingresa = getNombreJugador(ev.jugador_ingresa);

        switch (ev.tipo) {
            case 'GOL':
                return (
                    <span className="flex items-center gap-1.5">
                        <SportsSoccerIcon fontSize="small" className="text-emerald-600" />
                        <strong>GOL</strong> de {jugador}
                    </span>
                );
            case 'AUTOGOL':
                return (
                    <span className="flex items-center gap-1.5">
                        <SportsSoccerIcon fontSize="small" className="text-red-500" />
                        <strong className="text-red-600">AUTOGOL</strong> de {jugador}
                    </span>
                );
            case 'PENAL_ANOTADO':
                return (
                    <span className="flex items-center gap-1.5">
                        <SportsSoccerIcon fontSize="small" className="text-emerald-600" />
                        <strong className="text-emerald-700">Penal Anotado</strong> — {jugador}
                    </span>
                );
            case 'PENAL_FALLADO':
                return (
                    <span className="flex items-center gap-1.5">
                        <SportsSoccerIcon fontSize="small" className="text-red-600" />
                        <strong className="text-red-600">Penal Fallado / Atajado</strong> — {jugador}
                    </span>
                );
            case 'AMARILLA':
                return (
                    <span className="flex items-center gap-1.5">
                        <StyleIcon fontSize="small" className="text-amber-500" />
                        <strong>Tarjeta Amarilla</strong> — {jugador}
                    </span>
                );
            case 'ROJA':
                return (
                    <span className="flex items-center gap-1.5">
                        <StyleIcon fontSize="small" className="text-red-600" />
                        <strong className="text-red-600">Tarjeta Roja</strong> — {jugador}
                    </span>
                );
            case 'CAMBIO':
                return (
                    <span className="flex items-center gap-1.5">
                        <SwapHorizIcon fontSize="small" className="text-indigo-500" />
                        <strong>Cambio</strong> — Sale: {jugador} / Entra: {ingresa}
                    </span>
                );
            case 'INICIO': {
                const idx = eventosInicio.findIndex((e) => e.id === ev.id);
                return (
                    <span className="flex items-center gap-1.5">
                        <PlayArrowIcon fontSize="small" className="text-emerald-600" />
                        <strong>{idx > 0 ? 'Inicio del 2do Tiempo' : 'Inicio del 1er Tiempo'}</strong>
                    </span>
                );
            }
            case 'ENTRETIEMPO':
                return (
                    <span className="flex items-center gap-1.5">
                        <FreeBreakfastIcon fontSize="small" className="text-amber-600" />
                        <strong>Entretiempo / Descanso</strong>
                    </span>
                );
            case 'FIN':
                return (
                    <span className="flex items-center gap-1.5">
                        <FlagIcon fontSize="small" className="text-slate-700" />
                        <strong>Fin del Tiempo Reglamentario</strong>
                    </span>
                );
            case 'FIN_PENALES':
                return (
                    <span className="flex items-center gap-1.5">
                        <FlagIcon fontSize="small" className="text-purple-600" />
                        <strong>Fin de la Tanda de Penales</strong>
                    </span>
                );
            default:
                return <span>{ev.tipo}</span>;
        }
    };

    return (
        <Dialog open={Boolean(partido)} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle className="flex items-center justify-between bg-slate-900 text-white py-3.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {partido.jornada?.nombre || partido.fase}
                </span>
                <IconButton size="small" onClick={onClose} sx={{ color: '#cbd5e1' }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent className="p-0">
                {/* MARCADOR */}
                <div className="bg-slate-900 text-white px-6 pb-6 pt-2 text-center">
                    <div className="mb-3 flex justify-center">
                        {enVivo ? (
                            <RelojEnVivo eventos={eventos} estado={partido.estado} />
                        ) : (
                            <Chip
                                label={finalizado ? 'PARTIDO FINALIZADO' : 'PROGRAMADO'}
                                size="small"
                                sx={{
                                    bgcolor: finalizado ? '#10b981' : '#475569',
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: '0.7rem',
                                }}
                            />
                        )}
                    </div>

                    <div className="grid grid-cols-3 items-center gap-2">
                        <div className="flex flex-col items-center gap-2">
                            <EscudoEquipo equipo={partido.equipo_local} size="w-12 h-12" />
                            <span className="font-bold text-sm leading-tight">{partido.equipo_local?.nombre}</span>
                        </div>

                        <div>
                            <div className="text-4xl font-black text-indigo-400">
                                {finalizado || enVivo
                                    ? `${partido.goles_local ?? 0} - ${partido.goles_visitante ?? 0}`
                                    : 'VS'}
                            </div>
                            {partido.penales_local !== null && partido.penales_visitante !== null && (
                                <div className="mt-1.5 inline-block px-2.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-bold">
                                    Penales: {partido.penales_local} - {partido.penales_visitante}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <EscudoEquipo equipo={partido.equipo_visitante} size="w-12 h-12" />
                            <span className="font-bold text-sm leading-tight">{partido.equipo_visitante?.nombre}</span>
                        </div>
                    </div>

                    {/* DATOS DE CANCHA Y ÁRBITROS */}
                    <div className="mt-5 pt-3 border-t border-slate-800 flex flex-wrap justify-center gap-4 text-xs text-slate-400">
                        {partido.fecha_partido && (
                            <span className="flex items-center gap-1">
                                <CalendarMonthIcon sx={{ fontSize: 14 }} />
                                {new Date(partido.fecha_partido).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                        )}
                        {partido.cancha && (
                            <span className="flex items-center gap-1">
                                <LocationOnIcon sx={{ fontSize: 14 }} />
                                {partido.cancha}
                            </span>
                        )}
                        {partido.arbitros?.length > 0 && (
                            <span className="flex items-center gap-1">
                                <GavelIcon sx={{ fontSize: 14 }} />
                                {partido.arbitros.map((a) => `${a.apellidos} ${a.nombres}`).join(', ')}
                            </span>
                        )}
                    </div>
                </div>

                {/* CRONOLOGÍA MINUTO A MINUTO */}
                <div className="p-6 space-y-3 bg-slate-50">
                    <h4 className="font-bold text-slate-800 text-sm">Cronología del Encuentro</h4>

                    {eventos.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6 bg-white rounded-xl border border-slate-200">
                            No hay incidencias registradas todavía en este encuentro.
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                            {eventos.map((ev) => {
                                const esPenal = ev.tipo === 'PENAL_ANOTADO' || ev.tipo === 'PENAL_FALLADO';
                                return (
                                    <div
                                        key={ev.id}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80"
                                    >
                                        <span
                                            className={`w-10 h-9 rounded-lg font-bold flex items-center justify-center text-xs shrink-0 ${
                                                esPenal ? 'bg-purple-50 text-purple-600' : 'bg-indigo-50 text-indigo-600'
                                            }`}
                                        >
                                            {esPenal ? 'PEN' : ev.minuto ? `${ev.minuto}'` : '--'}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-xs text-slate-800">{renderDetalle(ev)}</div>
                                            {ev.equipo?.nombre && (
                                                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                                    {ev.equipo.nombre}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.5 }}>
                <Button onClick={onClose} variant="contained" size="small">
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function PlayoffBracketPublico({ jornadas = [], onVerDetalle }) {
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

function TablaPosicionesCard({ titulo, filas = [], esGrupos = false, cuposClasificacion = 0 }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {esGrupos && (
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 text-base">{titulo}</h3>
                    <span className="text-xs text-slate-500">{filas.length} equipos</span>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-900 text-slate-300 text-xs uppercase tracking-wider">
                            <th className="py-3 px-3 text-center w-11">#</th>
                            <th className="py-3 px-3">Equipo</th>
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
                                    <td className="py-2.5 px-3 text-center font-bold text-slate-600">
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
                                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                                        <div className="flex items-center gap-2.5">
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

export default function LigaPortal({
    tenant,
    torneos = [],
    torneoSeleccionado = null,
    categorias = [],
    categoriaIdSeleccionada = '',
    clasificacion = { es_grupos: false, clasificados_por_grupo: 0, clasificados_liga: 1, grupos: [] },
    proximosPartidos = [],
    ultimosResultados = [],
    jornadas = [],
    playoffs = { aplica: false },
    goleadores = [],
}) {
    const [tab, setTab] = useState('resumen');
    const [partidoActa, setPartidoActa] = useState(null);

    const handleTorneoChange = (e) => {
        router.get(route('public.ligas.show', tenant.slug), { torneo_id: e.target.value }, { preserveState: true });
    };

    const handleCategoriaChange = (e) => {
        router.get(
            route('public.ligas.show', tenant.slug),
            { torneo_id: torneoSeleccionado?.id, categoria_id: e.target.value },
            { preserveState: true }
        );
    };

    const partidosEnVivo = proximosPartidos.filter((p) =>
        ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(p.estado)
    );
    const proximosProgramados = proximosPartidos.filter((p) => p.estado === 'PROGRAMADO');

    const bloques = clasificacion.grupos || [];
    const cuposLiga = Number(clasificacion.clasificados_liga ?? torneoSeleccionado?.clasificados_liga ?? 1);
    const cuposClasificacion = clasificacion.es_grupos
        ? clasificacion.clasificados_por_grupo
        : cuposLiga > 1
        ? cuposLiga
        : 0;

    const jornadasPlayoff = jornadas.filter((j) =>
        ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'].includes(j.fase)
    );

    const tabs = [
        { id: 'resumen', label: 'Resumen', icon: <SportsSoccerIcon fontSize="small" /> },
        { id: 'posiciones', label: 'Posiciones', icon: <LeaderboardIcon fontSize="small" /> },
        { id: 'fixture', label: 'Fixture y Resultados', icon: <CalendarMonthIcon fontSize="small" /> },
        ...(jornadasPlayoff.length > 0
            ? [{ id: 'playoffs', label: 'Play-offs', icon: <AccountTreeIcon fontSize="small" /> }]
            : []),
        { id: 'goleadores', label: 'Goleadores', icon: <MilitaryTechIcon fontSize="small" /> },
    ];

    return (
        <PublicLayout tenant={tenant}>
            <Head title={`${tenant.nombre} - Resultados en Vivo y Posiciones`} />

            {/* HERO */}
            <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-3">
                            <EmojiEventsIcon sx={{ fontSize: 16 }} className="text-amber-400" />
                            <span>Portal Oficial de Competencias</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                            {torneoSeleccionado ? torneoSeleccionado.nombre : tenant.nombre}
                        </h1>
                        {torneoSeleccionado && (
                            <div className="flex flex-wrap items-center gap-2.5 mt-3 text-xs text-slate-300">
                                <Chip
                                    label={torneoSeleccionado.estado === 'FINALIZADO' ? 'Finalizado' : 'En Curso'}
                                    size="small"
                                    color={torneoSeleccionado.estado === 'FINALIZADO' ? 'secondary' : 'success'}
                                />
                                <span>Temporada {torneoSeleccionado.anio}</span>
                            </div>
                        )}
                    </div>

                    {torneos.length > 0 && (
                        <div className="bg-white p-3.5 rounded-2xl shadow-lg flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                            <TextField
                                select
                                size="small"
                                label="Campeonato"
                                value={torneoSeleccionado?.id || ''}
                                onChange={handleTorneoChange}
                                className="sm:w-64"
                            >
                                {torneos.map((t) => (
                                    <MenuItem key={t.id} value={t.id}>
                                        {`${t.nombre} (${t.anio})`}
                                    </MenuItem>
                                ))}
                            </TextField>

                            {categorias.length > 1 && (
                                <TextField
                                    select
                                    size="small"
                                    label="Categoría"
                                    value={categoriaIdSeleccionada}
                                    onChange={handleCategoriaChange}
                                    className="sm:w-48"
                                >
                                    {categorias.map((cat) => (
                                        <MenuItem key={cat.id} value={cat.id}>
                                            {cat.nombre}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        </div>
                    )}
                </div>

                {torneoSeleccionado && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto">
                        {tabs.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setTab(item.id)}
                                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition ${
                                    tab === item.id
                                        ? 'border-amber-400 text-white bg-white/5'
                                        : 'border-transparent text-slate-400 hover:text-slate-200'
                                }`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </section>

            {/* CONTENIDO */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {!torneoSeleccionado ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                        Esta liga aún no tiene campeonatos públicos disponibles.
                    </div>
                ) : (
                    <>
                        {/* PARTIDOS EN VIVO DESTACADOS */}
                        {partidosEnVivo.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="relative flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
                                    </span>
                                    <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">
                                        En Vivo Ahora
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {partidosEnVivo.map((p) => (
                                        <PartidoCard key={p.id} partido={p} onVerDetalle={setPartidoActa} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* BANNER CAMPEÓN */}
                        {torneoSeleccionado.estado === 'FINALIZADO' &&
                            (playoffs?.campeon || (!clasificacion.es_grupos && cuposLiga === 1 && bloques[0]?.tabla?.[0])) && (() => {
                                const campeon = playoffs?.campeon || bloques[0].tabla[0];
                                return (
                                    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-md border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
                                                <EmojiEventsIcon sx={{ fontSize: 32 }} />
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                                                    Campeón Oficial • {torneoSeleccionado.nombre}
                                                </span>
                                                <h2 className="text-2xl font-black mt-0.5">{campeon.nombre}</h2>
                                            </div>
                                        </div>
                                        <Chip
                                            label="TORNEO FINALIZADO"
                                            size="small"
                                            sx={{ bgcolor: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', fontWeight: 700 }}
                                        />
                                    </div>
                                );
                            })()}

                        {/* TAB: RESUMEN */}
                        {tab === 'resumen' && (
                            <div className="space-y-8">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <h2 className="text-lg font-extrabold text-slate-900">Próximos Encuentros</h2>
                                        {proximosProgramados.length === 0 ? (
                                            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-400 text-center">
                                                No hay partidos pendientes programados.
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {proximosProgramados.slice(0, 4).map((p) => (
                                                    <PartidoCard key={p.id} partido={p} onVerDetalle={setPartidoActa} />
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <h2 className="text-lg font-extrabold text-slate-900">Últimos Resultados</h2>
                                        {ultimosResultados.length === 0 ? (
                                            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-400 text-center">
                                                Aún no se han finalizado partidos en este torneo.
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {ultimosResultados.slice(0, 4).map((p) => (
                                                    <PartidoCard key={p.id} partido={p} onVerDetalle={setPartidoActa} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {jornadasPlayoff.length > 0 && (
                                    <PlayoffBracketPublico jornadas={jornadas} onVerDetalle={setPartidoActa} />
                                )}

                                <div className="space-y-3">
                                    <h2 className="text-lg font-extrabold text-slate-900">Tabla de Posiciones</h2>
                                    <div
                                        className={
                                            clasificacion.es_grupos && bloques.length > 1
                                                ? 'grid grid-cols-1 xl:grid-cols-2 gap-6'
                                                : 'space-y-6'
                                        }
                                    >
                                        {bloques.map((b) => (
                                            <TablaPosicionesCard
                                                key={b.grupo_id ?? b.nombre}
                                                titulo={b.nombre}
                                                filas={b.tabla || []}
                                                esGrupos={clasificacion.es_grupos}
                                                cuposClasificacion={cuposClasificacion}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB: POSICIONES */}
                        {tab === 'posiciones' && (
                            <div className="space-y-4">
                                <div
                                    className={
                                        clasificacion.es_grupos && bloques.length > 1
                                            ? 'grid grid-cols-1 xl:grid-cols-2 gap-6'
                                            : 'space-y-6'
                                    }
                                >
                                    {bloques.map((b) => (
                                        <TablaPosicionesCard
                                            key={b.grupo_id ?? b.nombre}
                                            titulo={b.nombre}
                                            filas={b.tabla || []}
                                            esGrupos={clasificacion.es_grupos}
                                            cuposClasificacion={cuposClasificacion}
                                        />
                                    ))}
                                </div>

                                {cuposClasificacion > 0 && (
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                                        <span>
                                            Zona de clasificación a Play-offs (Primeros{' '}
                                            <strong>{cuposClasificacion}</strong>{' '}
                                            {clasificacion.es_grupos ? 'de cada grupo' : 'de la tabla'})
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB: FIXTURE */}
                        {tab === 'fixture' && (
                            <div className="space-y-6">
                                {jornadas.length === 0 ? (
                                    <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">
                                        El calendario de partidos aún no ha sido publicado.
                                    </div>
                                ) : (
                                    jornadas.map((j) => (
                                        <div key={j.id} className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <h3 className="font-bold text-slate-800 text-base">{j.nombre}</h3>
                                                <Chip
                                                    label={j.estado}
                                                    size="small"
                                                    color={j.estado === 'FINALIZADA' ? 'success' : 'default'}
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {(j.partidos || []).map((p) => (
                                                    <PartidoCard key={p.id} partido={p} onVerDetalle={setPartidoActa} />
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* TAB: PLAYOFFS */}
                        {tab === 'playoffs' && (
                            <div className="space-y-6">
                                <PlayoffBracketPublico jornadas={jornadas} onVerDetalle={setPartidoActa} />

                                {jornadasPlayoff.map((j) => (
                                    <div key={j.id} className="space-y-3">
                                        <h3 className="font-extrabold text-slate-900 text-lg">{j.nombre}</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {(j.partidos || []).map((p) => (
                                                <PartidoCard key={p.id} partido={p} onVerDetalle={setPartidoActa} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* TAB: GOLEADORES */}
                        {tab === 'goleadores' && (
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                {goleadores.length === 0 ? (
                                    <p className="text-slate-400 text-center py-10 text-sm">
                                        Aún no hay goles registrados en este campeonato.
                                    </p>
                                ) : (
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-slate-900 text-slate-300 text-xs uppercase">
                                                <th className="py-3.5 px-4 text-center w-12">#</th>
                                                <th className="py-3.5 px-4">Jugador</th>
                                                <th className="py-3.5 px-4">Equipo</th>
                                                <th className="py-3.5 px-4 text-center font-black text-amber-400">Goles</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {goleadores.map((g, i) => (
                                                <tr key={g.jugador_id ?? i} className="hover:bg-slate-50">
                                                    <td className="py-3 px-4 text-center font-bold text-slate-500">{i + 1}</td>
                                                    <td className="py-3 px-4 font-semibold text-slate-900">
                                                        {g.jugador_nombre || `${g.nombres ?? ''} ${g.apellidos ?? ''}`.trim()}
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-600">{g.equipo_nombre || g.equipo}</td>
                                                    <td className="py-3 px-4 text-center font-black text-slate-900 text-base">
                                                        {g.goles ?? g.total_goles}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* MODAL DE ACTA / CRONOLOGÍA PÚBLICA */}
            <ModalActaPublica partido={partidoActa} onClose={() => setPartidoActa(null)} />
        </PublicLayout>
    );
}