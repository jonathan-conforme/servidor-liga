import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import { TextField, MenuItem, Chip } from '@mui/material';
import NotificacionesLigaBanner from '../../NotificacionesLigaBanner';
import {
    EmojiEvents as EmojiEventsIcon,
    SportsSoccer as SportsSoccerIcon,
    CalendarMonth as CalendarMonthIcon,
    Leaderboard as LeaderboardIcon,
    MilitaryTech as MilitaryTechIcon,
    AccountTree as AccountTreeIcon,
    SwapHoriz as SwapHorizIcon,
    Newspaper as NewspaperIcon,
    Collections as CollectionsIcon,
    WorkspacePremium as WorkspacePremiumIcon,
    Share as ShareIcon,
} from '@mui/icons-material';

import PartidoCard from './Partials/PartidoCard';
import ModalActaPublica from './Partials/ModalActaPublica';
import TablaPosicionesCard from './Partials/TablaPosicionesCard';
import PlayoffBracketPublico from './Partials/PlayoffBracketPublico';
import PortalDisenoApp from './Partials/PortalDisenoApp';
import ToggleDiseno, { useDisenoPortal } from './Partials/ToggleDiseno';
import ModalCompartirFlyer from './Partials/ModalCompartirFlyer';
import {
    ResumenMultimedia,
    TabNoticias,
    TabGalerias,
    TabFichajes,
    TabCampeones,
    ModalNoticiaDetalle,
} from './Partials/SeccionesMultimedia';

const PROPS_EN_VIVO = [
    'torneoSeleccionado',
    'proximosPartidos',
    'ultimosResultados',
    'jornadas',
    'clasificacion',
    'playoffs',
    'goleadores',
];

const TABS_VALIDOS = ['resumen', 'posiciones', 'fixture', 'playoffs', 'goleadores', 'noticias', 'galeria', 'fichajes', 'campeones'];

const tabInicial = () => {
    if (typeof window === 'undefined') return 'resumen';
    const desdeHash = window.location.hash.replace('#', '');
    return TABS_VALIDOS.includes(desdeHash) ? desdeHash : 'resumen';
};

const MEDALLAS = ['bg-amber-100 text-amber-700', 'bg-slate-200 text-slate-700', 'bg-orange-100 text-orange-700'];

const obtenerPesoPodio = (posicion = '') => {
    const pos = posicion.toLowerCase();
    if (pos.includes('vice') || pos.includes('sub') || pos.includes('2')) return 2;
    if (pos.includes('tercer') || pos.includes('3')) return 3;
    if (pos.includes('cuarto') || pos.includes('4')) return 4;
    return 1;
};

export default function LigaPortal({
    tenant,
    ligas = [],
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
    noticias = [],
    galerias = [],
    campeones = [],
    transferencias = [],
    patrocinadores = [],
}) {
    const [diseno, setDiseno] = useDisenoPortal();
    const [tab, setTab] = useState(tabInicial);
    const [cargando, setCargando] = useState(false);
    const botonesTab = useRef({});
    const [partidoActa, setPartidoActa] = useState(null);
    const [noticiaDetalle, setNoticiaDetalle] = useState(null);
    const [alertaEnVivo, setAlertaEnVivo] = useState(null);
    const [flyerCompartir, setFlyerCompartir] = useState({ open: false, tipo: null, datos: null });

    // Cambia de pestaña y la deja en la URL (#posiciones) para poder compartir el enlace
    const cambiarTab = (id) => {
        setTab(id);
        if (typeof window !== 'undefined') {
            window.history.replaceState(window.history.state, '', `#${id}`);
        }
    };

    // Atenúa el contenido solo en navegaciones reales (torneo/categoría),
    // no en las recargas parciales automáticas del marcador en vivo.
    useEffect(() => {
        const quitarInicio = router.on('start', (evento) => {
            const parcial = (evento.detail.visit.only ?? []).length > 0;
            if (!parcial) setCargando(true);
        });
        const quitarFin = router.on('finish', () => setCargando(false));

        return () => {
            quitarInicio();
            quitarFin();
        };
    }, []);

    const abrirCompartir = (tipo, datos) => {
        setFlyerCompartir({ open: true, tipo, datos });
    };

    const handleTorneoChange = (e) => {
        router.get(
            route('public.ligas.show', tenant.slug),
            { torneo_id: e.target.value },
            { preserveState: true }
        );
    };

    const handleCategoriaChange = (e) => {
        router.get(
            route('public.ligas.show', tenant.slug),
            { torneo_id: torneoSeleccionado?.id, categoria_id: e.target.value },
            { preserveState: true }
        );
    };

    const campeonesDelTorneo = useMemo(() => {
        const filtrados = torneoSeleccionado?.id
            ? campeones.filter((c) => {
                  const idTorneoRegistro = c.torneo_id ?? c.torneo?.id;
                  const coincideTorneo = String(idTorneoRegistro) === String(torneoSeleccionado.id);
                  const coincideCategoria =
                      !categoriaIdSeleccionada ||
                      !c.categoria_id ||
                      String(c.categoria_id) === String(categoriaIdSeleccionada);
                  return coincideTorneo && coincideCategoria;
              })
            : campeones;

        return [...filtrados].sort((a, b) => obtenerPesoPodio(a.posicion) - obtenerPesoPodio(b.posicion));
    }, [campeones, torneoSeleccionado?.id, categoriaIdSeleccionada]);

    const partidosEnVivo = proximosPartidos.filter((p) => ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'].includes(p.estado));
    const proximosProgramados = proximosPartidos.filter((p) => p.estado === 'PROGRAMADO');
    const hayActividadPendiente = partidosEnVivo.length > 0 || proximosProgramados.length > 0;

    useEffect(() => {
        if (!tenant?.id || !window.Echo) return;

        const canal = window.Echo.channel(`liga.${tenant.id}`);
        let timeoutId = null;

        canal.listen('.EventoPartidoEnVivo', (payload) => {
            const noti = payload?.notificacion;
            if (!noti) return;

            if (noti.notificar) {
                setAlertaEnVivo(noti);
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => setAlertaEnVivo(null), 8000);
            }

            router.reload({ only: PROPS_EN_VIVO });
        });

        return () => {
            clearTimeout(timeoutId);
            window.Echo.leave(`liga.${tenant.id}`);
        };
    }, [tenant?.id]);

    useEffect(() => {
        if (!hayActividadPendiente) return;

        const interval = setInterval(() => {
            router.reload({ only: PROPS_EN_VIVO });
        }, 60000);

        return () => clearInterval(interval);
    }, [hayActividadPendiente]);

    useEffect(() => {
        if (!partidoActa) return;
        const actualizado = [...proximosPartidos, ...ultimosResultados].find((p) => p.id === partidoActa.id);
        if (actualizado) {
            setPartidoActa(actualizado);
        }
    }, [proximosPartidos, ultimosResultados]);

    const bloques = clasificacion.grupos || [];
    const cuposLiga = Number(clasificacion.clasificados_liga ?? torneoSeleccionado?.clasificados_liga ?? 1);
    const cuposClasificacion = clasificacion.es_grupos ? clasificacion.clasificados_por_grupo : cuposLiga > 1 ? cuposLiga : 0;
    const jornadasPlayoff = jornadas.filter((j) => ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'].includes(j.fase));

    const tabs = [
        { id: 'resumen', label: 'Resumen', icon: <SportsSoccerIcon fontSize="small" /> },
        { id: 'posiciones', label: 'Posiciones', icon: <LeaderboardIcon fontSize="small" /> },
        { id: 'fixture', label: 'Fixture y Resultados', icon: <CalendarMonthIcon fontSize="small" /> },
        ...(jornadasPlayoff.length > 0 ? [{ id: 'playoffs', label: 'Play-offs', icon: <AccountTreeIcon fontSize="small" /> }] : []),
        { id: 'goleadores', label: 'Goleadores', icon: <MilitaryTechIcon fontSize="small" /> },
        { id: 'noticias', label: 'Noticias', icon: <NewspaperIcon fontSize="small" /> },
        { id: 'galeria', label: 'Galería', icon: <CollectionsIcon fontSize="small" /> },
        { id: 'fichajes', label: 'Fichajes', icon: <SwapHorizIcon fontSize="small" /> },
        { id: 'campeones', label: 'Cuadro de Honor', icon: <WorkspacePremiumIcon fontSize="small" /> },
    ];

    const colorLiga = tenant?.color_principal || '#4f46e5';

    const tabActivo = tabs.some((t) => t.id === tab) ? tab : 'resumen';

    const alTeclearTab = (e, indice) => {
        const total = tabs.length;
        let destino = null;

        if (e.key === 'ArrowRight') destino = (indice + 1) % total;
        if (e.key === 'ArrowLeft') destino = (indice - 1 + total) % total;
        if (e.key === 'Home') destino = 0;
        if (e.key === 'End') destino = total - 1;

        if (destino !== null) {
            e.preventDefault();
            cambiarTab(tabs[destino].id);
            botonesTab.current[tabs[destino].id]?.focus();
        }
    };

    return (
        <PublicLayout tenant={tenant} patrocinadores={patrocinadores} tema={diseno === 'app' ? 'oscuro' : 'claro'}>
            <Head title={`${tenant.nombre} - Resultados en Vivo y Posiciones`} />

            {diseno === 'app' ? (
                <PortalDisenoApp
                    tenant={tenant}
                    ligas={ligas}
                    torneos={torneos}
                    torneoSeleccionado={torneoSeleccionado}
                    categorias={categorias}
                    categoriaIdSeleccionada={categoriaIdSeleccionada}
                    clasificacion={clasificacion}
                    proximosPartidos={proximosPartidos}
                    ultimosResultados={ultimosResultados}
                    jornadas={jornadas}
                    playoffs={playoffs}
                    goleadores={goleadores}
                    noticias={noticias}
                    galerias={galerias}
                    campeones={campeonesDelTorneo}
                    transferencias={transferencias}
                    color={colorLiga}
                    diseno={diseno}
                    onCambiarDiseno={setDiseno}
                    onTorneoChange={handleTorneoChange}
                    onCategoriaChange={handleCategoriaChange}
                    onVerPartido={setPartidoActa}
                    onCompartir={abrirCompartir}
                    onAbrirNoticia={setNoticiaDetalle}
                />
            ) : (
                <>
            {/* HERO */}
            <section
                className="text-white border-b border-slate-800"
                style={{ background: `linear-gradient(135deg, #0f172a 0%, ${colorLiga}99 50%, #0f172a 100%)` }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end">
                    <ToggleDiseno valor={diseno} onChange={setDiseno} color={colorLiga} />
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div>
                        <div
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-white text-xs font-semibold mb-3"
                            style={{ backgroundColor: `${colorLiga}33`, borderColor: `${colorLiga}66` }}
                        >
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
                                    <MenuItem key={t.id} value={t.id}>{`${t.nombre} (${t.anio})`}</MenuItem>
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
                                        <MenuItem key={cat.id} value={cat.id}>{cat.nombre}</MenuItem>
                                    ))}
                                </TextField>
                            )}
                        </div>
                    )}
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div
                        role="tablist"
                        aria-label="Secciones del portal de la liga"
                        className="flex gap-1 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {tabs.map((item, indice) => {
                            const activo = tabActivo === item.id;

                            return (
                                <button
                                    key={item.id}
                                    ref={(el) => { botonesTab.current[item.id] = el; }}
                                    id={`tab-${item.id}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={activo}
                                    aria-controls="panel-portal"
                                    tabIndex={activo ? 0 : -1}
                                    onClick={() => cambiarTab(item.id)}
                                    onKeyDown={(e) => alTeclearTab(e, indice)}
                                    className={`snap-start inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300 ${
                                        activo
                                            ? 'border-amber-400 text-white bg-white/5'
                                            : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
                                    }`}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CONTENIDO */}
            <div
                id="panel-portal"
                role="tabpanel"
                aria-labelledby={`tab-${tabActivo}`}
                aria-busy={cargando}
                className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 transition-opacity duration-200 ${cargando ? 'opacity-60 pointer-events-none' : ''}`}
            >
                {partidosEnVivo.length > 0 && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-3 w-3" aria-hidden="true">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
                            </span>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">En Vivo Ahora</h2>
                            <span className="sr-only" role="status">
                                {partidosEnVivo.length} {partidosEnVivo.length === 1 ? 'partido' : 'partidos'} en juego
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {partidosEnVivo.map((p) => (
                                <PartidoCard
                                    key={p.id}
                                    partido={p}
                                    onVerDetalle={setPartidoActa}
                                    onCompartir={(partido) => abrirCompartir('partido', partido)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {torneoSeleccionado?.estado === 'FINALIZADO' &&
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
                                <div className="flex items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            abrirCompartir('campeon', {
                                                equipo: campeon,
                                                posicion: 'CAMPEÓN OFICIAL',
                                                torneo: torneoSeleccionado,
                                            })
                                        }
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition shadow"
                                    >
                                        <ShareIcon sx={{ fontSize: 16 }} />
                                        <span>Compartir Campeón</span>
                                    </button>
                                    <Chip label="TORNEO FINALIZADO" size="small" sx={{ bgcolor: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', fontWeight: 700 }} />
                                </div>
                            </div>
                        );
                    })()}

                {tabActivo === 'resumen' && (
                    <div className="space-y-10">
                        {!torneoSeleccionado ? (
                            <div className="bg-white rounded-2xl border border-slate-200">
                                <EmptyState
                                    icon={<EmojiEventsIcon />}
                                    title="Aún no hay campeonatos públicos"
                                    description="Cuando la liga publique un campeonato, verás aquí sus partidos, posiciones y noticias."
                                />
                            </div>
                        ) : (
                            <>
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
                                                    <PartidoCard
                                                        key={p.id}
                                                        partido={p}
                                                        onVerDetalle={setPartidoActa}
                                                        onCompartir={(partido) => abrirCompartir('partido', partido)}
                                                    />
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
                                                    <PartidoCard
                                                        key={p.id}
                                                        partido={p}
                                                        onVerDetalle={setPartidoActa}
                                                        onCompartir={(partido) => abrirCompartir('partido', partido)}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {jornadasPlayoff.length > 0 && <PlayoffBracketPublico jornadas={jornadas} onVerDetalle={setPartidoActa} />}

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-lg font-extrabold text-slate-900">Tabla de Posiciones</h2>
                                        {bloques[0]?.tabla?.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    abrirCompartir('tabla', {
                                                        titulo: bloques[0].nombre || 'Tabla de Posiciones',
                                                        filas: bloques[0].tabla,
                                                    })
                                                }
                                                className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
                                            >
                                                <ShareIcon sx={{ fontSize: 14 }} /> Compartir Tabla
                                            </button>
                                        )}
                                    </div>
                                    <div className={clasificacion.es_grupos && bloques.length > 1 ? 'grid grid-cols-1 xl:grid-cols-2 gap-6' : 'space-y-6'}>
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
                            </>
                        )}

                        <ResumenMultimedia
                            noticias={noticias}
                            transferencias={transferencias}
                            campeones={campeonesDelTorneo}
                            onCambiarTab={cambiarTab}
                            onAbrirNoticia={setNoticiaDetalle}
                            onCompartirNoticia={(noticia) => abrirCompartir('noticia', noticia)}
                            onCompartirCampeon={(campeon) => abrirCompartir('campeon', campeon)}
                        />
                    </div>
                )}

                {tabActivo === 'posiciones' && (
                    <div className="space-y-4">
                        <div className={clasificacion.es_grupos && bloques.length > 1 ? 'grid grid-cols-1 xl:grid-cols-2 gap-6' : 'space-y-6'}>
                            {bloques.map((b) => (
                                <div key={b.grupo_id ?? b.nombre} className="space-y-2">
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                abrirCompartir('tabla', {
                                                    titulo: b.nombre || 'Tabla de Posiciones',
                                                    filas: b.tabla,
                                                })
                                            }
                                            className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
                                        >
                                            <ShareIcon sx={{ fontSize: 14 }} /> Compartir Tabla
                                        </button>
                                    </div>
                                    <TablaPosicionesCard
                                        titulo={b.nombre}
                                        filas={b.tabla || []}
                                        esGrupos={clasificacion.es_grupos}
                                        cuposClasificacion={cuposClasificacion}
                                    />
                                </div>
                            ))}
                        </div>
                        {cuposClasificacion > 0 && (
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                                <span>
                                    Zona de clasificación a Play-offs (Primeros <strong>{cuposClasificacion}</strong>{' '}
                                    {clasificacion.es_grupos ? 'de cada grupo' : 'de la tabla'})
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {tabActivo === 'fixture' && (
                    <div className="space-y-6">
                        {jornadas.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-slate-200">
                                <EmptyState
                                    icon={<CalendarMonthIcon />}
                                    title="Calendario no publicado"
                                    description="El fixture de partidos aún no está disponible. Vuelve pronto."
                                />
                            </div>
                        ) : (
                            jornadas.map((j) => (
                                <div key={j.id} className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-bold text-slate-800 text-base">{j.nombre}</h3>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => abrirCompartir('jornada', j)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
                                            >
                                                <ShareIcon sx={{ fontSize: 14 }} />
                                                <span>Compartir Cartelera</span>
                                            </button>
                                            <Chip label={j.estado} size="small" color={j.estado === 'FINALIZADA' ? 'success' : 'default'} />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {(j.partidos || []).map((p) => (
                                            <PartidoCard
                                                key={p.id}
                                                partido={p}
                                                onVerDetalle={setPartidoActa}
                                                onCompartir={(partido) => abrirCompartir('partido', partido)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {tabActivo === 'playoffs' && (
                    <div className="space-y-6">
                        <PlayoffBracketPublico jornadas={jornadas} onVerDetalle={setPartidoActa} />
                        {jornadasPlayoff.map((j) => (
                            <div key={j.id} className="space-y-3">
                                <h3 className="font-extrabold text-slate-900 text-lg">{j.nombre}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(j.partidos || []).map((p) => (
                                        <PartidoCard
                                            key={p.id}
                                            partido={p}
                                            onVerDetalle={setPartidoActa}
                                            onCompartir={(partido) => abrirCompartir('partido', partido)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tabActivo === 'goleadores' && (
                    <div className="space-y-3">
                        {goleadores.length > 0 && (
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => abrirCompartir('goleadores', goleadores)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
                                >
                                    <ShareIcon sx={{ fontSize: 15 }} />
                                    <span>Compartir Tabla de Goleadores</span>
                                </button>
                            </div>
                        )}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            {goleadores.length === 0 ? (
                                <EmptyState
                                    icon={<MilitaryTechIcon />}
                                    title="Aún no hay goles registrados"
                                    description="La tabla de goleadores se llenará a medida que avance el campeonato."
                                />
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm tabular-nums">
                                        <caption className="sr-only">Tabla de goleadores del campeonato</caption>
                                        <thead>
                                            <tr className="bg-slate-900 text-slate-300 text-xs uppercase tracking-wider">
                                                <th scope="col" className="py-3.5 px-4 text-center w-14">#</th>
                                                <th scope="col" className="py-3.5 px-4">Jugador</th>
                                                <th scope="col" className="py-3.5 px-4">Equipo</th>
                                                <th scope="col" className="py-3.5 px-4 text-center font-black text-amber-400">Goles</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {goleadores.map((g, i) => (
                                                <tr key={g.jugador_id ?? i} className="transition-colors hover:bg-slate-50">
                                                    <td className="py-3 px-4 text-center">
                                                        <span
                                                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                                                                MEDALLAS[i] ?? 'text-slate-500 font-bold'
                                                            }`}
                                                        >
                                                            {i + 1}
                                                        </span>
                                                    </td>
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
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {tabActivo === 'noticias' && (
                    <TabNoticias
                        noticias={noticias}
                        onAbrirNoticia={setNoticiaDetalle}
                        onCompartirNoticia={(noticia) => abrirCompartir('noticia', noticia)}
                    />
                )}
                {tabActivo === 'galeria' && <TabGalerias galerias={galerias} />}
                {tabActivo === 'fichajes' && <TabFichajes transferencias={transferencias} />}
                {tabActivo === 'campeones' && (
                    <TabCampeones
                        campeones={campeonesDelTorneo}
                        onCompartirCampeon={(campeon) => abrirCompartir('campeon', campeon)}
                    />
                )}
            </div>

                </>
            )}

            <ModalCompartirFlyer
                open={flyerCompartir.open}
                onClose={() => setFlyerCompartir({ open: false, tipo: null, datos: null })}
                tipo={flyerCompartir.tipo}
                datos={flyerCompartir.datos}
                tenant={tenant}
                torneo={torneoSeleccionado}
            />
            <ModalActaPublica
                partido={partidoActa}
                onClose={() => setPartidoActa(null)}
                onCompartir={(partido) => abrirCompartir('partido', partido)}
            />
            <ModalNoticiaDetalle
                noticia={noticiaDetalle}
                onClose={() => setNoticiaDetalle(null)}
                onCompartir={(noticia) => abrirCompartir('noticia', noticia)}
            />
            <NotificacionesLigaBanner
                tenant={tenant}
                alertaEnVivo={alertaEnVivo}
                onCerrarAlerta={() => setAlertaEnVivo(null)}
            />
        </PublicLayout>
    );
}
