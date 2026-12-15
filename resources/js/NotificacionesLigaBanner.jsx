import React, { useState, useEffect } from 'react';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsOffOutlinedIcon from '@mui/icons-material/NotificationsOffOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import StyleIcon from '@mui/icons-material/Style';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import FlagIcon from '@mui/icons-material/Flag';
import SportsIcon from '@mui/icons-material/Sports';
import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';

const ESTILOS_POR_TIPO = {
    GOL: {
        borde: 'border-emerald-400',
        badge: 'text-emerald-400',
        cajaIcono: 'bg-emerald-500/20 text-emerald-400',
        etiqueta: '¡GOL EN VIVO!',
        icono: <SportsSoccerIcon />,
    },
    AUTOGOL: {
        borde: 'border-rose-400',
        badge: 'text-rose-400',
        cajaIcono: 'bg-rose-500/20 text-rose-400',
        etiqueta: 'AUTOGOL',
        icono: <SportsSoccerIcon />,
    },
    PENAL_ANOTADO: {
        borde: 'border-emerald-400',
        badge: 'text-emerald-400',
        cajaIcono: 'bg-emerald-500/20 text-emerald-400',
        etiqueta: 'PENAL ANOTADO',
        icono: <SportsSoccerIcon />,
    },
    PENAL_FALLADO: {
        borde: 'border-orange-400',
        badge: 'text-orange-400',
        cajaIcono: 'bg-orange-500/20 text-orange-400',
        etiqueta: 'PENAL FALLADO',
        icono: <SportsSoccerIcon />,
    },
    AMARILLA: {
        borde: 'border-amber-400',
        badge: 'text-amber-400',
        cajaIcono: 'bg-amber-500/20 text-amber-400',
        etiqueta: 'AMONESTACIÓN',
        icono: <StyleIcon />,
    },
    ROJA: {
        borde: 'border-red-500',
        badge: 'text-red-400',
        cajaIcono: 'bg-red-500/20 text-red-400',
        etiqueta: 'EXPULSIÓN',
        icono: <StyleIcon />,
    },
    INICIO: {
        borde: 'border-sky-400',
        badge: 'text-sky-400',
        cajaIcono: 'bg-sky-500/20 text-sky-400',
        etiqueta: 'EN JUEGO',
        icono: <PlayArrowIcon />,
    },
    ENTRETIEMPO: {
        borde: 'border-amber-300',
        badge: 'text-amber-300',
        cajaIcono: 'bg-amber-400/20 text-amber-300',
        etiqueta: 'DESCANSO',
        icono: <PauseCircleOutlinedIcon />,
    },
    PENALES_INICIO: {
        borde: 'border-purple-400',
        badge: 'text-purple-400',
        cajaIcono: 'bg-purple-500/20 text-purple-400',
        etiqueta: 'DEFINICIÓN POR PENALES',
        icono: <SportsIcon />,
    },
    FIN: {
        borde: 'border-indigo-400',
        badge: 'text-indigo-300',
        cajaIcono: 'bg-indigo-500/20 text-indigo-300',
        etiqueta: 'PARTIDO FINALIZADO',
        icono: <FlagIcon />,
    },
};
export default function NotificacionesLigaBanner({ tenant, alertaEnVivo, onCerrarAlerta }) {
    const storageKey = `liga_alertas_tenant_${tenant?.id}`;
    const [estadoPermiso, setEstadoPermiso] = useState('pendiente'); // 'pendiente' | 'activo' | 'rechazado'
    const [mostrarPromptInicial, setMostrarPromptInicial] = useState(false);

    useEffect(() => {
        if (!tenant?.id || typeof window === 'undefined') return;

        const guardado = localStorage.getItem(storageKey);

        if (guardado === 'activo') {
            setEstadoPermiso('activo');
            setMostrarPromptInicial(false);
        } else if (guardado === 'rechazado') {
            setEstadoPermiso('rechazado');
            setMostrarPromptInicial(false);
        } else {
            // Primera vez que entra a este tenant: mostramos invitación sutil tras 1.2s
            const timer = setTimeout(() => setMostrarPromptInicial(true), 1200);
            return () => clearTimeout(timer);
        }
    }, [tenant?.id, storageKey]);

    // Disparar notificación nativa del sistema cuando llega un evento relevante y el usuario aceptó para este tenant
    useEffect(() => {
        if (!alertaEnVivo || estadoPermiso !== 'activo' || !alertaEnVivo.notificar) return;

        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                const noti = new Notification(alertaEnVivo.titulo, {
                    body: alertaEnVivo.cuerpo,
                    icon: tenant?.logo ? `/storage/${tenant.logo}` : undefined,
                    tag: `liga-${tenant.id}-partido-${alertaEnVivo.partido_id}`,
                });
                noti.onclick = () => {
                    window.focus();
                    noti.close();
                };
            } catch {
                // Fallback silencioso en navegadores móviles que requieren ServiceWorker para Notification()
            }
        }
    }, [alertaEnVivo, estadoPermiso, tenant]);

    const activarAlertas = async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            try {
                await Notification.requestPermission();
            } catch {
                // Si el navegador bloquea el diálogo nativo, igual activamos las alertas visuales en vivo
            }
        }

        localStorage.setItem(storageKey, 'activo');
        setEstadoPermiso('activo');
        setMostrarPromptInicial(false);
    };

    const rechazarAlertas = () => {
        localStorage.setItem(storageKey, 'rechazado');
        setEstadoPermiso('rechazado');
        setMostrarPromptInicial(false);
    };

    return (
        <>
            {/* 1. PROMPT INICIAL LA PRIMERA VEZ QUE ABRE EL LINK DE ESTA LIGA */}
            {mostrarPromptInicial && (
                <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-slate-900 text-white rounded-2xl shadow-2xl border border-indigo-500/40 p-4 animate-fade-in">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                            <NotificationsActiveIcon />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-extrabold text-sm leading-snug">
                                ¿Recibir alertas en vivo de {tenant?.nombre}?
                            </p>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                Te avisaremos al instante cuando arranquen los partidos, caigan goles o finalicen los encuentros de esta liga.
                            </p>
                            <div className="flex items-center gap-2 mt-3">
                                <button
                                    type="button"
                                    onClick={activarAlertas}
                                    className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                                >
                                    Sí, activar alertas
                                </button>
                                <button
                                    type="button"
                                    onClick={rechazarAlertas}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
                                >
                                    Ahora no
                                </button>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={rechazarAlertas}
                            className="text-slate-400 hover:text-white p-1"
                            aria-label="Cerrar"
                        >
                            <CloseIcon sx={{ fontSize: 16 }} />
                        </button>
                    </div>
                </div>
            )}

            {/* 2. BOTÓN FLOTANTE DISCRETO PARA ACTIVAR/DESACTIVAR EN CUALQUIER MOMENTO */}
            {!mostrarPromptInicial && (
                <button
                    type="button"
                    onClick={estadoPermiso === 'activo' ? rechazarAlertas : activarAlertas}
                    title={
                        estadoPermiso === 'activo'
                            ? `Alertas activas para ${tenant?.nombre} (clic para silenciar)`
                            : `Activar alertas de goles y partidos de ${tenant?.nombre}`
                    }
                    className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full shadow-lg border text-xs font-bold transition ${
                        estadoPermiso === 'activo'
                            ? 'bg-slate-900 text-emerald-400 border-emerald-500/40 hover:bg-slate-800'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                    }`}
                >
                    {estadoPermiso === 'activo' ? (
                        <>
                            <NotificationsActiveIcon sx={{ fontSize: 16 }} />
                            <span className="hidden sm:inline">Alertas activas</span>
                        </>
                    ) : (
                        <>
                            <NotificationsOffOutlinedIcon sx={{ fontSize: 16 }} />
                            <span className="hidden sm:inline">Activar alertas</span>
                        </>
                    )}
                </button>
            )}

            {/* 3. TOAST EN VIVO CUANDO CAE UN GOL O INICIA UN PARTIDO */}
          {/* 3. TOAST EN VIVO PERSONALIZADO POR TIPO */}
{alertaEnVivo && (() => {
    const estilo = ESTILOS_POR_TIPO[alertaEnVivo.tipo] || {
        borde: 'border-indigo-400',
        badge: 'text-indigo-400',
        cajaIcono: 'bg-indigo-500/20 text-indigo-400',
        etiqueta: 'ACTUALIZACIÓN EN VIVO',
        icono: <SportsSoccerIcon />,
    };

    return (
        <div
            className={`fixed top-4 right-4 left-4 sm:left-auto sm:w-96 max-w-[calc(100vw-2rem)] z-50 bg-slate-950/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border-2 ${estilo.borde} p-4 transition-all`}
        >
            <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${estilo.cajaIcono}`}>
                    {estilo.icono}
                </div>
                <div className="flex-1 min-w-0">
                    <span className={`block text-[10px] font-extrabold uppercase tracking-wider truncate ${estilo.badge}`}>
                        {estilo.etiqueta} • {tenant?.nombre}
                    </span>
                    <p className="font-black text-sm mt-0.5 leading-snug break-words">
                        {alertaEnVivo.titulo}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed break-words">
                        {alertaEnVivo.cuerpo}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onCerrarAlerta}
                    className="text-slate-400 hover:text-white p-1 shrink-0"
                    aria-label="Cerrar notificación"
                >
                    <CloseIcon sx={{ fontSize: 16 }} />
                </button>
            </div>
        </div>
    );
})()}
        </>
    );
}
