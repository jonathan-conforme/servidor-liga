import React, { useState } from 'react';
import { Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import CollectionsIcon from '@mui/icons-material/Collections';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import ShareIcon from '@mui/icons-material/Share';
import EscudoEquipo from './EscudoEquipo';

export function ResumenMultimedia({
    noticias = [],
    transferencias = [],
    campeones = [],
    onCambiarTab,
    onAbrirNoticia,
    onCompartirNoticia,
    onCompartirCampeon,
}) {
    return (
        <>
            {noticias.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-extrabold text-slate-900">Últimas Noticias</h2>
                        <button
                            type="button"
                            onClick={() => onCambiarTab('noticias')}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-500"
                        >
                            Ver todas →
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {noticias.slice(0, 3).map((noticia) => (
                            <article
                                key={noticia.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => onAbrirNoticia(noticia)}
                                onKeyDown={(e) => {
                                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        onAbrirNoticia(noticia);
                                    }
                                }}
                                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-300 transition cursor-pointer flex flex-col"
                            >
                                {noticia.imagen && (
                                    <img src={`/storage/${noticia.imagen}`} alt={noticia.titulo} className="w-full h-44 object-cover" />
                                )}
                                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                                    <div>
                                        <span className="text-[11px] font-semibold text-indigo-600">
                                            {noticia.fecha_publicacion
                                                ? new Date(noticia.fecha_publicacion).toLocaleDateString('es-EC')
                                                : 'Comunicado Oficial'}
                                        </span>
                                        <h3 className="font-bold text-slate-900 text-base mt-1 line-clamp-2">{noticia.titulo}</h3>
                                        <p className="text-xs text-slate-500 mt-1.5 line-clamp-3">{noticia.resumen}</p>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                        <span className="text-xs font-bold text-indigo-600">Leer más →</span>
                                        {onCompartirNoticia && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onCompartirNoticia(noticia);
                                                }}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
                                            >
                                                <ShareIcon sx={{ fontSize: 14 }} />
                                                <span>Compartir</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            )}

            {(transferencias.length > 0 || campeones.length > 0) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {transferencias.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-extrabold text-slate-900 text-base">Últimos Fichajes</h3>
                                <button type="button" onClick={() => onCambiarTab('fichajes')} className="text-xs font-bold text-indigo-600 hover:underline">
                                    Ver mercado →
                                </button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {transferencias.slice(0, 4).map((t) => (
                                    <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                                        <span className="font-bold text-slate-800 truncate">
                                            {`${t.jugador?.nombres ?? ''} ${t.jugador?.apellidos ?? ''}`.trim()}
                                        </span>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <span className="text-slate-500 truncate max-w-[95px]">{t.equipo_origen?.nombre || 'Libre'}</span>
                                            <ArrowForwardIcon sx={{ fontSize: 13 }} className="text-emerald-600" />
                                            <span className="font-bold text-indigo-700 truncate max-w-[110px]">{t.equipo_destino?.nombre}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {campeones.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-extrabold text-slate-900 text-base">Cuadro de Honor</h3>
                                <button type="button" onClick={() => onCambiarTab('campeones')} className="text-xs font-bold text-indigo-600 hover:underline">
                                    Ver vitrina →
                                </button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {campeones.slice(0, 4).map((c) => (
                                    <div key={c.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <EscudoEquipo equipo={c.equipo} />
                                            <div className="truncate">
                                                <p className="font-bold text-slate-900 truncate">{c.equipo?.nombre}</p>
                                                <p className="text-[11px] text-slate-500 truncate">{c.torneo?.nombre} • {c.categoria?.nombre}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Chip label={c.posicion} size="small" color="warning" />
                                            {onCompartirCampeon && (
                                                <button
                                                    type="button"
                                                    onClick={() => onCompartirCampeon(c)}
                                                    title="Compartir flyer de campeón"
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition"
                                                >
                                                    <ShareIcon sx={{ fontSize: 15 }} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}

export function TabNoticias({ noticias = [], onAbrirNoticia, onCompartirNoticia }) {
    if (noticias.length === 0) {
        return <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">No hay noticias publicadas todavía.</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {noticias.map((noticia) => (
                <article
                    key={noticia.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onAbrirNoticia(noticia)}
                    onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            onAbrirNoticia(noticia);
                        }
                    }}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-300 transition cursor-pointer flex flex-col"
                >
                    {noticia.imagen ? (
                        <img src={`/storage/${noticia.imagen}`} alt={noticia.titulo} className="w-full h-48 object-cover" />
                    ) : (
                        <div className="w-full h-36 bg-gradient-to-br from-slate-800 to-indigo-950 flex items-center justify-center text-indigo-300">
                            <NewspaperIcon sx={{ fontSize: 40 }} />
                        </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                            <span className="text-[11px] font-semibold text-indigo-600">
                                {noticia.fecha_publicacion
                                    ? new Date(noticia.fecha_publicacion).toLocaleDateString('es-EC', { dateStyle: 'long' })
                                    : 'Comunicado Oficial'}
                            </span>
                            <h3 className="font-bold text-slate-900 text-lg mt-1">{noticia.titulo}</h3>
                            <p className="text-xs text-slate-600 mt-2 line-clamp-3">{noticia.resumen}</p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                            <span className="text-xs font-bold text-indigo-600">Leer artículo completo →</span>
                            {onCompartirNoticia && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onCompartirNoticia(noticia);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
                                >
                                    <ShareIcon sx={{ fontSize: 14 }} />
                                    <span>Compartir</span>
                                </button>
                            )}
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}

export function TabGalerias({ galerias = [] }) {
    const [galeriaActiva, setGaleriaActiva] = useState(null);

    if (galerias.length === 0) {
        return <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">No hay álbumes fotográficos publicados todavía.</div>;
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {galerias.map((galeria) => {
                    const portada = galeria.fotos?.[0]?.imagen;
                    return (
                        <div
                            key={galeria.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`Abrir galería ${galeria.titulo ?? ''}`}
                            onClick={() => setGaleriaActiva(galeria)}
                            onKeyDown={(e) => {
                                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    setGaleriaActiva(galeria);
                                }
                            }}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-indigo-300 transition cursor-pointer"
                        >
                            <div className="relative h-52 bg-slate-900 overflow-hidden">
                                {portada ? (
                                    <img src={`/storage/${portada}`} alt={galeria.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                                        <CollectionsIcon sx={{ fontSize: 44 }} />
                                    </div>
                                )}
                                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-white text-xs font-bold">
                                    {galeria.fotos?.length || 0} fotos
                                </span>
                            </div>
                            <div className="p-5">
                                <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">{galeria.titulo}</h3>
                                {galeria.descripcion && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{galeria.descripcion}</p>}
                            </div>
                        </div>
                    );
                })}
            </div>

            <Dialog open={Boolean(galeriaActiva)} onClose={() => setGaleriaActiva(null)} fullWidth maxWidth="lg">
                {galeriaActiva && (
                    <>
                        <DialogTitle className="flex items-center justify-between">
                            <div>
                                <h3 className="font-black text-slate-900">{galeriaActiva.titulo}</h3>
                                {galeriaActiva.descripcion && <p className="text-xs text-slate-500 font-normal">{galeriaActiva.descripcion}</p>}
                            </div>
                            <IconButton size="small" onClick={() => setGaleriaActiva(null)}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent dividers>
                            {!galeriaActiva.fotos?.length ? (
                                <p className="text-center text-sm text-slate-400 py-8">Este álbum aún no tiene fotografías.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {galeriaActiva.fotos.map((foto) => (
                                        <div key={foto.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                                            <a href={`/storage/${foto.imagen}`} target="_blank" rel="noopener noreferrer">
                                                <img src={`/storage/${foto.imagen}`} alt={foto.caption || galeriaActiva.titulo} className="w-full h-56 object-cover hover:opacity-95 transition" />
                                            </a>
                                            {foto.caption && <p className="p-2.5 text-xs text-slate-600">{foto.caption}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setGaleriaActiva(null)} variant="contained" size="small">Cerrar</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </>
    );
}

export function TabFichajes({ transferencias = [] }) {
    if (transferencias.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-slate-400 text-center py-12 text-sm">No hay movimientos oficiales de transferencias registrados.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
            {transferencias.map((t) => (
                <div key={t.id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50">
                    <div>
                        <p className="font-extrabold text-slate-900 text-sm">
                            {`${t.jugador?.nombres ?? ''} ${t.jugador?.apellidos ?? ''}`.trim()}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {t.torneo?.nombre} • {t.fecha_transferencia ? new Date(t.fecha_transferencia).toLocaleDateString('es-EC') : ''}
                        </p>
                        {t.observaciones && <p className="text-xs text-slate-400 italic mt-1">{t.observaciones}</p>}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                            {t.equipo_origen && <EscudoEquipo equipo={t.equipo_origen} size="w-5 h-5" />}
                            <span>{t.equipo_origen?.nombre || 'Agente Libre'}</span>
                        </div>
                        <ArrowForwardIcon fontSize="small" className="text-emerald-600" />
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
                            {t.equipo_destino && <EscudoEquipo equipo={t.equipo_destino} size="w-5 h-5" />}
                            <span>{t.equipo_destino?.nombre}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function TabCampeones({ campeones = [], onCompartirCampeon }) {
    if (campeones.length === 0) {
        return <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">Aún no hay registros en el Cuadro de Honor histórico.</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campeones.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                        {c.foto_premiacion && (
                            <img src={`/storage/${c.foto_premiacion}`} alt={`${c.posicion} - ${c.equipo?.nombre}`} className="w-full h-48 object-cover" />
                        )}
                        <div className="p-5 flex items-center gap-4">
                            <EscudoEquipo equipo={c.equipo} size="w-14 h-14" />
                            <div className="min-w-0">
                                <Chip icon={<EmojiEventsIcon />} label={c.posicion} size="small" color="warning" sx={{ fontWeight: 700, mb: 0.5 }} />
                                <h3 className="font-black text-slate-900 text-lg truncate">{c.equipo?.nombre}</h3>
                                <p className="text-xs text-slate-500 truncate">
                                    {c.torneo?.nombre} {c.torneo?.anio ? `(${c.torneo.anio})` : ''} • {c.categoria?.nombre}
                                </p>
                            </div>
                        </div>
                    </div>

                    {onCompartirCampeon && (
                        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <button
                                type="button"
                                onClick={() => onCompartirCampeon(c)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-extrabold transition"
                            >
                                <ShareIcon sx={{ fontSize: 15 }} />
                                <span>Compartir Poster</span>
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export function ModalNoticiaDetalle({ noticia, onClose, onCompartir }) {
    if (!noticia) return null;

    return (
        <Dialog open={Boolean(noticia)} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle className="flex items-center justify-between gap-2">
                <span className="font-black text-slate-900">{noticia.titulo}</span>
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers className="space-y-4">
                {noticia.imagen && <img src={`/storage/${noticia.imagen}`} alt={noticia.titulo} className="w-full max-h-80 object-cover rounded-xl" />}
                <p className="text-xs font-semibold text-indigo-600">
                    {noticia.fecha_publicacion
                        ? new Date(noticia.fecha_publicacion).toLocaleDateString('es-EC', { dateStyle: 'full' })
                        : 'Comunicado Oficial'}
                </p>
                <p className="text-sm font-semibold text-slate-700">{noticia.resumen}</p>
                <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{noticia.contenido}</div>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
                {onCompartir ? (
                    <Button
                        onClick={() => onCompartir(noticia)}
                        startIcon={<ShareIcon />}
                        size="small"
                        color="success"
                        variant="outlined"
                    >
                        Compartir Noticia
                    </Button>
                ) : (
                    <span />
                )}
                <Button onClick={onClose} variant="contained" size="small">Cerrar</Button>
            </DialogActions>
        </Dialog>
    );
}
