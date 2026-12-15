import React, { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogActions, Button, IconButton, CircularProgress } from '@mui/material';
import {
    Close as CloseIcon,
    Share as ShareIcon,
    Download as DownloadIcon,
    CalendarMonth as CalendarMonthIcon,
    LocationOn as LocationOnIcon,
    EmojiEvents as EmojiEventsIcon,
    MilitaryTech as MilitaryTechIcon,
} from '@mui/icons-material';
import { toPng } from 'html-to-image';
import EscudoEquipo from './EscudoEquipo';

export default function ModalCompartirFlyer({ open, onClose, tipo, datos, tenant, torneo }) {
    const posterRef = useRef(null);
    const [generando, setGenerando] = useState(false);

    if (!open || !datos) return null;

    const urlLiga = typeof window !== 'undefined' ? window.location.origin + `/ligas/${tenant?.slug}` : '';

    const generarImagenBlob = async () => {
        if (!posterRef.current) return null;
        const dataUrl = await toPng(posterRef.current, {
            cacheBust: true,
            pixelRatio: 2,
            backgroundColor: '#0f172a',
        });
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        return { dataUrl, blob };
    };

    const handleCompartir = async () => {
        setGenerando(true);
        try {
            const { dataUrl, blob } = await generarImagenBlob();
            const fileName = `${tenant?.slug || 'liga'}-${tipo}-${Date.now()}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });

            const nombreCampeon = datos.equipo?.nombre || datos.nombre;
            const torneoCampeon = datos.torneo?.nombre || torneo?.nombre || tenant?.nombre;

            const textoCompartir =
                tipo === 'partido'
                    ? `⚽ ${datos.equipo_local?.nombre} vs ${datos.equipo_visitante?.nombre} | Sigue el marcador en vivo en ${tenant?.nombre}: ${urlLiga}`
                    : tipo === 'jornada'
                    ? `📅 Fixture y Resultados ${datos.nombre} - ${torneo?.nombre || tenant?.nombre}. Consulta horarios y marcadores aquí: ${urlLiga}`
                    : tipo === 'noticia'
                    ? `📰 ${datos.titulo} - Entérate de todo en ${tenant?.nombre}: ${urlLiga}`
                    : tipo === 'goleadores'
                    ? `👟 Tabla de Goleadores - ${torneo?.nombre || tenant?.nombre}: ${urlLiga}`
                    : tipo === 'campeon'
                    ? `🏆 ¡${nombreCampeon} es ${datos.posicion || 'CAMPEÓN'} de ${torneoCampeon}! Mira todos los detalles en ${tenant?.nombre}: ${urlLiga}`
                    : `🏆 Tabla de Posiciones - ${torneo?.nombre || tenant?.nombre}: ${urlLiga}`;

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: tenant?.nombre,
                    text: textoCompartir,
                    files: [file],
                });
            } else {
                descargarDataUrl(dataUrl, fileName);
                if (navigator.clipboard) {
                    await navigator.clipboard.writeText(textoCompartir);
                }
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Error al generar flyer:', err);
            }
        } finally {
            setGenerando(false);
        }
    };

    const handleDescargar = async () => {
        setGenerando(true);
        try {
            const { dataUrl } = await generarImagenBlob();
            descargarDataUrl(dataUrl, `${tenant?.slug || 'liga'}-${tipo}.png`);
        } finally {
            setGenerando(false);
        }
    };

    const descargarDataUrl = (dataUrl, filename) => {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        link.click();
    };

    const etiquetaBadge =
        tipo === 'partido'
            ? datos.estado === 'FINALIZADO'
                ? 'Resultado'
                : 'Matchday'
            : tipo === 'jornada'
            ? datos.estado === 'FINALIZADA'
                ? 'Resultados'
                : 'Fixture'
            : tipo === 'noticia'
            ? 'Noticia'
            : tipo === 'goleadores'
            ? 'Goleadores'
            : tipo === 'campeon'
            ? datos.posicion || 'Campeón'
            : 'Posiciones';

    const esCampeon = tipo === 'campeon';
    const partidosJornada = tipo === 'jornada' ? datos.partidos || [] : [];
    const muchosPartidos = partidosJornada.length > 6;

    const filasTabla = tipo === 'tabla' ? datos.filas || [] : [];
    const muchosEquipos = filasTabla.length > 10;
    const mitadTabla = Math.ceil(filasTabla.length / 2);

    const anchoFlyer = muchosEquipos
        ? 'w-[540px]'
        : muchosPartidos
        ? 'w-[500px]'
        : 'w-[375px]';

    const renderBloqueTabla = (lista, offsetInicio) => (
        <div className="bg-white/5 rounded-xl overflow-hidden border border-white/10 text-[10px]">
            <div className="grid grid-cols-[20px_1fr_24px_26px_30px] bg-slate-950/80 px-2 py-1.5 font-bold text-slate-400">
                <span>#</span>
                <span>Equipo</span>
                <span className="text-center">PJ</span>
                <span className="text-center">DG</span>
                <span className="text-center text-amber-400">PTS</span>
            </div>
            {lista.map((row, idx) => {
                const posReal = offsetInicio + idx + 1;
                const esTop = posReal <= 3;
                return (
                    <div
                        key={row.equipo_id ?? posReal}
                        className={`grid grid-cols-[20px_1fr_24px_26px_30px] px-2 py-1.5 border-t border-white/5 items-center ${
                            posReal === 1 ? 'bg-amber-500/10' : ''
                        }`}
                    >
                        <span className={`font-black ${esTop ? 'text-amber-400' : 'text-slate-400'}`}>
                            {posReal}
                        </span>
                        <div className="flex items-center gap-1.5 min-w-0 pr-1">
                            <EscudoEquipo equipo={row} size="w-4 h-4" />
                            <span className="font-semibold truncate">{row.nombre}</span>
                        </div>
                        <span className="text-center text-slate-300">{row.pj}</span>
                        <span className="text-center text-slate-400">
                            {row.dg > 0 ? `+${row.dg}` : row.dg ?? 0}
                        </span>
                        <span className="text-center font-black text-emerald-400">{row.pts}</span>
                    </div>
                );
            })}
        </div>
    );

    const getInfoEstadoPartido = (estado) => {
        if (estado === 'FINALIZADO') {
            return {
                texto: 'Finalizado',
                clase: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
            };
        }
        if (['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(estado)) {
            return {
                texto: estado === 'ENTRETIEMPO' ? 'Entretiempo' : estado === 'EN_PENALES' ? 'Penales' : 'En Vivo',
                clase: 'bg-red-500/25 text-red-300 border-red-400/40',
            };
        }
        return {
            texto: 'Programado',
            clase: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30',
        };
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white border-b border-slate-800">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                    Vista Previa para Compartir
                </span>
                <IconButton size="small" onClick={onClose} sx={{ color: '#cbd5e1' }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </div>

            <DialogContent className="bg-slate-950 p-4 flex justify-center overflow-x-auto">
                <div
                    ref={posterRef}
                    className={`${anchoFlyer} shrink-0 rounded-2xl overflow-hidden text-white shadow-2xl flex flex-col justify-between relative border ${
                        esCampeon
                            ? 'bg-gradient-to-br from-slate-950 via-amber-950/70 to-slate-950 border-amber-400/50'
                            : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border-indigo-500/30'
                    }`}
                >
                    {/* CABECERA */}
                    <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            {tenant?.logo ? (
                                <img
                                    src={`/storage/${tenant.logo}`}
                                    alt={tenant.nombre}
                                    crossOrigin="anonymous"
                                    className="w-8 h-8 object-contain rounded-lg bg-white/10 p-1"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
                                    <EmojiEventsIcon fontSize="small" />
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 truncate">
                                    {tenant?.nombre}
                                </p>
                                <p className="text-[11px] text-slate-300 truncate">
                                    {datos.torneo?.nombre || torneo?.nombre || 'Torneo Oficial'}
                                </p>
                            </div>
                        </div>
                        <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase shrink-0 border ${
                                esCampeon
                                    ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                    : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                            }`}
                        >
                            {etiquetaBadge}
                        </span>
                    </div>

                    {/* CUERPO */}
                    <div className="p-4 flex-1 flex flex-col justify-center">
                        {/* 1. PARTIDO */}
                        {tipo === 'partido' && (
                            <div className="text-center space-y-5 my-2">
                                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-indigo-200">
                                    {datos.jornada?.nombre || datos.fase}
                                </span>

                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-16 h-16 rounded-2xl bg-white/10 p-2 flex items-center justify-center">
                                            <EscudoEquipo equipo={datos.equipo_local} size="w-12 h-12" />
                                        </div>
                                        <span className="font-extrabold text-xs leading-tight line-clamp-2">
                                            {datos.equipo_local?.nombre}
                                        </span>
                                    </div>

                                    <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-indigo-400/30">
                                        <div className="text-2xl font-black text-amber-400 tracking-wider">
                                            {['FINALIZADO', 'EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(datos.estado)
                                                ? `${datos.goles_local ?? 0} - ${datos.goles_visitante ?? 0}`
                                                : 'VS'}
                                        </div>
                                        {datos.penales_local !== null && datos.penales_visitante !== null && (
                                            <div className="text-[9px] text-purple-300 font-bold">
                                                ({datos.penales_local}-{datos.penales_visitante} pen)
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-16 h-16 rounded-2xl bg-white/10 p-2 flex items-center justify-center">
                                            <EscudoEquipo equipo={datos.equipo_visitante} size="w-12 h-12" />
                                        </div>
                                        <span className="font-extrabold text-xs leading-tight line-clamp-2">
                                            {datos.equipo_visitante?.nombre}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-white/5 rounded-xl p-3 space-y-1.5 text-xs text-slate-200 border border-white/10">
                                    <div className="flex items-center justify-center gap-1.5 font-semibold text-amber-300">
                                        <CalendarMonthIcon sx={{ fontSize: 15 }} />
                                        <span>
                                            {datos.fecha_partido
                                                ? new Date(datos.fecha_partido).toLocaleString('es-EC', {
                                                      weekday: 'short',
                                                      day: '2-digit',
                                                      month: 'short',
                                                      hour: '2-digit',
                                                      minute: '2-digit',
                                                  })
                                                : 'Fecha y hora por confirmar'}
                                        </span>
                                    </div>
                                    {datos.cancha && (
                                        <div className="flex items-center justify-center gap-1 text-[11px] text-slate-300">
                                            <LocationOnIcon sx={{ fontSize: 14 }} className="text-emerald-400" />
                                            <span>{datos.cancha}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 2. JORNADA / FIXTURE Y RESULTADOS CON ESCUDOS, ICONOS DE FECHA Y ESTADIO */}
                        {tipo === 'jornada' && (
                            <div className="space-y-3">
                                <div className="text-center">
                                    <h3 className="text-base font-black uppercase tracking-wide text-amber-400">
                                        {datos.nombre}
                                    </h3>
                                    <p className="text-[11px] text-slate-300">
                                        Fixture y Resultados ({partidosJornada.length} encuentros)
                                    </p>
                                </div>

                                <div className={muchosPartidos ? 'grid grid-cols-2 gap-2' : 'space-y-2'}>
                                    {partidosJornada.map((p) => {
                                        const finalizado = p.estado === 'FINALIZADO';
                                        const enVivo = ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(p.estado);
                                        const infoEstado = getInfoEstadoPartido(p.estado);

                                        const fechaTexto = p.fecha_partido
                                            ? new Date(p.fecha_partido).toLocaleString('es-EC', {
                                                  weekday: 'short',
                                                  day: '2-digit',
                                                  month: 'short',
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                              })
                                            : 'Fecha por definir';

                                        return (
                                            <div
                                                key={p.id}
                                                className="bg-white/10 rounded-xl px-2.5 py-2 flex flex-col gap-1.5 border border-white/10"
                                            >
                                                {/* Fila superior: Estado y Fecha/Hora con icono */}
                                                <div className="flex items-center justify-between gap-1 text-[9px] border-b border-white/10 pb-1">
                                                    <span
                                                        className={`px-1.5 py-0.2 rounded border font-extrabold uppercase tracking-wider shrink-0 ${infoEstado.clase}`}
                                                    >
                                                        {infoEstado.texto}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-amber-200 font-medium truncate">
                                                        <CalendarMonthIcon sx={{ fontSize: 11 }} className="text-amber-400 shrink-0" />
                                                        <span className="truncate">{fechaTexto}</span>
                                                    </span>
                                                </div>

                                                {/* Fila central: Local + Escudo | Marcador/VS | Escudo + Visitante */}
                                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 text-[10px]">
                                                    <div className="flex items-center justify-end gap-1.5 min-w-0 text-right">
                                                        <span className="font-bold truncate">
                                                            {p.equipo_local?.nombre}
                                                        </span>
                                                        <EscudoEquipo equipo={p.equipo_local} size="w-5 h-5" />
                                                    </div>

                                                    <span
                                                        className={`px-2 py-0.5 rounded font-black shrink-0 ${
                                                            finalizado || enVivo
                                                                ? 'bg-slate-950 text-amber-400'
                                                                : 'bg-slate-950/70 text-slate-200'
                                                        }`}
                                                    >
                                                        {finalizado || enVivo
                                                            ? `${p.goles_local ?? 0} - ${p.goles_visitante ?? 0}`
                                                            : 'VS'}
                                                    </span>

                                                    <div className="flex items-center justify-start gap-1.5 min-w-0">
                                                        <EscudoEquipo equipo={p.equipo_visitante} size="w-5 h-5" />
                                                        <span className="font-bold truncate">
                                                            {p.equipo_visitante?.nombre}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Fila inferior: Penales y Estadio/Cancha con icono */}
                                                {(p.cancha || (p.penales_local !== null && p.penales_visitante !== null)) && (
                                                    <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-300 truncate">
                                                        {p.penales_local !== null && p.penales_visitante !== null && (
                                                            <span className="text-purple-300 font-bold shrink-0">
                                                                (Pen: {p.penales_local}-{p.penales_visitante})
                                                            </span>
                                                        )}
                                                        {p.cancha && (
                                                            <span className="inline-flex items-center gap-0.5 truncate">
                                                                <LocationOnIcon sx={{ fontSize: 11 }} className="text-emerald-400 shrink-0" />
                                                                <span className="truncate">{p.cancha}</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 3. NOTICIA */}
                        {tipo === 'noticia' && (
                            <div className="space-y-3">
                                {datos.imagen && (
                                    <img
                                        src={`/storage/${datos.imagen}`}
                                        alt={datos.titulo}
                                        crossOrigin="anonymous"
                                        className="w-full h-40 object-cover rounded-xl border border-white/10"
                                    />
                                )}
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                                    {datos.fecha_publicacion
                                        ? new Date(datos.fecha_publicacion).toLocaleDateString('es-EC', {
                                              dateStyle: 'long',
                                          })
                                        : 'Comunicado Oficial'}
                                </span>
                                <h3 className="text-base font-black leading-snug">{datos.titulo}</h3>
                                <p className="text-xs text-slate-300 line-clamp-4 leading-relaxed">{datos.resumen}</p>
                            </div>
                        )}

                        {/* 4. TABLA DE POSICIONES (CON ESCUDOS Y ADAPTABLE A 20+ EQUIPOS) */}
                        {tipo === 'tabla' && (
                            <div className="space-y-2.5">
                                <div className="text-center">
                                    <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
                                        {datos.titulo || 'Tabla de Posiciones'}
                                    </h3>
                                    <p className="text-[10px] text-slate-400">
                                        Clasificación General ({filasTabla.length} clubes)
                                    </p>
                                </div>

                                {muchosEquipos ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        {renderBloqueTabla(filasTabla.slice(0, mitadTabla), 0)}
                                        {renderBloqueTabla(filasTabla.slice(mitadTabla), mitadTabla)}
                                    </div>
                                ) : (
                                    renderBloqueTabla(filasTabla, 0)
                                )}
                            </div>
                        )}

                        {/* 5. TABLA DE GOLEADORES */}
                        {tipo === 'goleadores' && (
                            <div className="space-y-3">
                                <div className="text-center">
                                    <div className="inline-flex items-center gap-1 text-amber-400 text-xs font-extrabold uppercase tracking-wider">
                                        <MilitaryTechIcon fontSize="small" />
                                        <span>Tabla de Goleadores</span>
                                    </div>
                                    <p className="text-[11px] text-slate-300">Máximos Artilleros del Campeonato</p>
                                </div>

                                <div className="space-y-2">
                                    {(datos || []).slice(0, 8).map((g, idx) => {
                                        const nombre = g.jugador_nombre || `${g.nombres ?? ''} ${g.apellidos ?? ''}`.trim();
                                        const equipo = g.equipo_nombre || g.equipo;
                                        const goles = g.goles ?? g.total_goles;
                                        const esLider = idx === 0;

                                        return (
                                            <div
                                                key={g.jugador_id ?? idx}
                                                className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 border ${
                                                    esLider
                                                        ? 'bg-amber-500/20 border-amber-400/50'
                                                        : 'bg-white/10 border-white/5'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span
                                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                                            esLider
                                                                ? 'bg-amber-400 text-slate-950'
                                                                : 'bg-slate-800 text-slate-300'
                                                        }`}
                                                    >
                                                        {idx + 1}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-extrabold truncate">{nombre}</p>
                                                        <p className="text-[10px] text-slate-300 truncate">{equipo}</p>
                                                    </div>
                                                </div>
                                                <div className="px-2.5 py-1 rounded-lg bg-slate-950 text-center shrink-0">
                                                    <span className="text-sm font-black text-emerald-400">{goles}</span>
                                                    <span className="text-[9px] text-slate-400 block leading-none">
                                                        {Number(goles) === 1 ? 'gol' : 'goles'}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 6. CAMPEÓN / CUADRO DE HONOR */}
                        {tipo === 'campeon' && (() => {
                            const equipoObj = datos.equipo || datos;
                            const tituloPosicion = datos.posicion || 'CAMPEÓN OFICIAL';
                            const nombreTorneo = datos.torneo?.nombre || torneo?.nombre || '';
                            const anioTorneo = datos.torneo?.anio || torneo?.anio || '';
                            const nombreCategoria = datos.categoria?.nombre || '';

                            return (
                                <div className="text-center space-y-4 my-1">
                                    {datos.foto_premiacion && (
                                        <img
                                            src={`/storage/${datos.foto_premiacion}`}
                                            alt={equipoObj?.nombre}
                                            crossOrigin="anonymous"
                                            className="w-full h-36 object-cover rounded-xl border border-amber-400/40 shadow-lg"
                                        />
                                    )}

                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-black uppercase tracking-widest">
                                        <EmojiEventsIcon sx={{ fontSize: 16 }} />
                                        <span>{tituloPosicion}</span>
                                    </div>

                                    <div className="flex flex-col items-center gap-2.5">
                                        <div className="w-20 h-20 rounded-2xl bg-amber-500/15 border-2 border-amber-400/60 p-2.5 flex items-center justify-center shadow-[0_0_25px_rgba(251,191,36,0.3)]">
                                            <EscudoEquipo equipo={equipoObj} size="w-14 h-14" />
                                        </div>
                                        <h3 className="text-xl font-black uppercase tracking-tight text-white leading-tight">
                                            {equipoObj?.nombre}
                                        </h3>
                                    </div>

                                    <div className="bg-white/5 rounded-xl p-2.5 border border-amber-400/20 text-xs text-amber-200 font-semibold">
                                        {nombreTorneo} {anioTorneo ? `(${anioTorneo})` : ''}
                                        {nombreCategoria ? ` • ${nombreCategoria}` : ''}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* PIE DE PÁGINA */}
                    <div className="px-5 py-3 bg-slate-950/90 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Sigue el torneo en vivo</span>
                        <span className="font-bold text-indigo-300 truncate max-w-[230px]">
                            {urlLiga.replace(/^https?:\/\//, '')}
                        </span>
                    </div>
                </div>
            </DialogContent>

            <DialogActions className="bg-slate-900 px-4 py-3 flex justify-between gap-2">
                <Button
                    onClick={handleDescargar}
                    disabled={generando}
                    size="small"
                    startIcon={<DownloadIcon />}
                    sx={{ color: '#cbd5e1', textTransform: 'none', fontWeight: 700 }}
                >
                    Descargar PNG
                </Button>

                <Button
                    onClick={handleCompartir}
                    disabled={generando}
                    variant="contained"
                    size="small"
                    startIcon={generando ? <CircularProgress size={14} color="inherit" /> : <ShareIcon />}
                    sx={{
                        bgcolor: '#10b981',
                        '&:hover': { bgcolor: '#059669' },
                        color: '#022c22',
                        fontWeight: 800,
                        textTransform: 'none',
                    }}
                >
                    {generando ? 'Generando...' : 'Compartir Imagen'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
