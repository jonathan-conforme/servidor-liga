import React from 'react';
import { Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import {
    SportsSoccer as SportsSoccerIcon,
    CalendarMonth as CalendarMonthIcon,
    Style as StyleIcon,
    SwapHoriz as SwapHorizIcon,
    PlayArrow as PlayArrowIcon,
    FreeBreakfast as FreeBreakfastIcon,
    Flag as FlagIcon,
    LocationOn as LocationOnIcon,
    Gavel as GavelIcon,
    Close as CloseIcon,
    Share as ShareIcon,
} from '@mui/icons-material';
import EscudoEquipo from './EscudoEquipo';
import RelojEnVivo from './RelojEnVivo';

export default function ModalActaPublica({ partido, onClose, onCompartir }) {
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
                return <span className="flex items-center gap-1.5"><SportsSoccerIcon fontSize="small" className="text-emerald-600" /><strong>GOL</strong> de {jugador}</span>;
            case 'AUTOGOL':
                return <span className="flex items-center gap-1.5"><SportsSoccerIcon fontSize="small" className="text-red-500" /><strong className="text-red-600">AUTOGOL</strong> de {jugador}</span>;
            case 'PENAL_ANOTADO':
                return <span className="flex items-center gap-1.5"><SportsSoccerIcon fontSize="small" className="text-emerald-600" /><strong className="text-emerald-700">Penal Anotado</strong> — {jugador}</span>;
            case 'PENAL_FALLADO':
                return <span className="flex items-center gap-1.5"><SportsSoccerIcon fontSize="small" className="text-red-600" /><strong className="text-red-600">Penal Fallado / Atajado</strong> — {jugador}</span>;
            case 'AMARILLA':
                return <span className="flex items-center gap-1.5"><StyleIcon fontSize="small" className="text-amber-500" /><strong>Tarjeta Amarilla</strong> — {jugador}</span>;
            case 'ROJA':
                return <span className="flex items-center gap-1.5"><StyleIcon fontSize="small" className="text-red-600" /><strong className="text-red-600">Tarjeta Roja</strong> — {jugador}</span>;
            case 'CAMBIO':
                return <span className="flex items-center gap-1.5"><SwapHorizIcon fontSize="small" className="text-indigo-500" /><strong>Cambio</strong> — Sale: {jugador} / Entra: {ingresa}</span>;
            case 'INICIO': {
                const idx = eventosInicio.findIndex((e) => e.id === ev.id);
                return <span className="flex items-center gap-1.5"><PlayArrowIcon fontSize="small" className="text-emerald-600" /><strong>{idx > 0 ? 'Inicio del 2do Tiempo' : 'Inicio del 1er Tiempo'}</strong></span>;
            }
            case 'ENTRETIEMPO':
                return <span className="flex items-center gap-1.5"><FreeBreakfastIcon fontSize="small" className="text-amber-600" /><strong>Entretiempo / Descanso</strong></span>;
            case 'FIN':
                return <span className="flex items-center gap-1.5"><FlagIcon fontSize="small" className="text-slate-700" /><strong>Fin del Tiempo Reglamentario</strong></span>;
            case 'FIN_PENALES':
                return <span className="flex items-center gap-1.5"><FlagIcon fontSize="small" className="text-purple-600" /><strong>Fin de la Tanda de Penales</strong></span>;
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
                <div className="bg-slate-900 text-white px-6 pb-6 pt-2 text-center">
                    <div className="mb-3 flex justify-center">
                        {enVivo ? (
                            <RelojEnVivo eventos={eventos} estado={partido.estado} />
                        ) : (
                            <Chip
                                label={finalizado ? 'PARTIDO FINALIZADO' : 'PROGRAMADO'}
                                size="small"
                                sx={{ bgcolor: finalizado ? '#10b981' : '#475569', color: '#fff', fontWeight: 700, fontSize: '0.7rem' }}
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
                                {finalizado || enVivo ? `${partido.goles_local ?? 0} - ${partido.goles_visitante ?? 0}` : 'VS'}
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
                                    <div key={ev.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80">
                                        <span className={`w-10 h-9 rounded-lg font-bold flex items-center justify-center text-xs shrink-0 ${esPenal ? 'bg-purple-50 text-purple-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                            {esPenal ? 'PEN' : ev.minuto ? `${ev.minuto}'` : '--'}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-xs text-slate-800">{renderDetalle(ev)}</div>
                                            {ev.equipo?.nombre && <p className="text-[11px] text-slate-500 mt-0.5 truncate">{ev.equipo.nombre}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
                {onCompartir ? (
                    <Button
                        onClick={() => onCompartir(partido)}
                        startIcon={<ShareIcon />}
                        size="small"
                        color="success"
                        variant="outlined"
                    >
                        Compartir Flyer
                    </Button>
                ) : (
                    <span />
                )}
                <Button onClick={onClose} variant="contained" size="small">Cerrar</Button>
            </DialogActions>
        </Dialog>
    );
}
