import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import EscudoEquipo from './EscudoEquipo';
import PlayoffBracketPublico from './PlayoffBracketPublico';
import ToggleDiseno from './ToggleDiseno';
import { TabNoticias, TabGalerias, TabFichajes, TabCampeones } from './SeccionesMultimedia';

/* Diseño "App": portal oscuro con tarjetas, pensado primero para celular. */

const FASES_PLAYOFF = ['OCTAVOS', 'CUARTOS', 'SEMIFINAL', 'FINAL'];
const EN_VIVO = ['EN_JUEGO', 'ENTRETIEMPO', 'EN_PENALES'];
const FONDO_TARJETA = 'bg-[#1b1b1d]';
const TEXTO_SUAVE = 'text-[#8a8a90]';

const textoSobre = (hex) => {
    const h = (hex || '#4f46e5').replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? '#0b0b0c' : '#ffffff';
};

const fechaCorta = (f) => f.toLocaleDateString('es-EC', { day: '2-digit', month: '2-digit', year: '2-digit' }).replaceAll('/', '.');
const hora = (f) => f.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
const claveDia = (f) => (f ? f.toISOString().slice(0, 10) : 'sin-fecha');

function enCuanto(fecha) {
    if (!fecha) return 'Fecha por definir';
    const dias = Math.round((new Date(fecha.toDateString()) - new Date(new Date().toDateString())) / 86400000);
    if (dias === 0) return 'Hoy';
    if (dias === 1) return 'Mañana';
    if (dias > 1) return `En ${dias} días`;
    return fechaCorta(fecha);
}

const Compartir = ({ className = 'h-4 w-4' }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
    </svg>
);

const Copa = () => (
    <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" aria-hidden="true">
        <path d="M20 8h24v14a12 12 0 0 1-24 0V8z" fill="rgba(255,255,255,.92)" />
        <path d="M20 12h-9c0 9 4 14 10 15M44 12h9c0 9-4 14-10 15" stroke="rgba(255,255,255,.92)" strokeWidth="4" strokeLinecap="round" />
        <rect x="29" y="33" width="6" height="12" fill="rgba(255,255,255,.92)" />
        <rect x="21" y="45" width="22" height="7" rx="2" fill="rgba(255,255,255,.92)" />
    </svg>
);

/* ---------- Piezas ---------- */

function Pildora({ activo, color, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activo ? '' : 'text-[#c9c9ce] hover:text-white'
            }`}
            style={activo ? { backgroundColor: color, color: textoSobre(color) } : undefined}
        >
            {children}
        </button>
    );
}

function Titulo({ children, accion, onAccion, centrado = false }) {
    return (
        <div className={`mb-2 flex items-center ${centrado ? 'justify-center' : 'justify-between'}`}>
            <h2 className="text-[15px] font-bold text-white">{children}</h2>
            {accion && (
                <button type="button" onClick={onAccion} className="text-xs font-semibold text-[#8a8a90] hover:text-white">
                    {accion}
                </button>
            )}
        </div>
    );
}

function LineaEquipo({ equipo, fuerte = true }) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <EscudoEquipo equipo={equipo} size="h-5 w-5" />
            <span className={`truncate text-[13px] ${fuerte ? 'font-semibold text-white' : 'text-[#8a8a90]'}`}>
                {equipo?.nombre || 'Por definir'}
            </span>
        </div>
    );
}

function FilaPartido({ p, color, onVer, onCompartir }) {
    const fin = p.estado === 'FINALIZADO';
    const vivo = EN_VIVO.includes(p.estado);
    const jugado = fin || vivo;
    const f = p.fecha_partido ? new Date(p.fecha_partido) : null;
    const gl = p.goles_local ?? 0;
    const gv = p.goles_visitante ?? 0;
    const ganaLocal = fin && gl > gv;
    const ganaVisita = fin && gv > gl;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onVer?.(p)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onVer?.(p)}
            className="grid cursor-pointer grid-cols-[54px_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-white/[.03]"
        >
            <div className="text-[10px] leading-snug text-[#8a8a90]">
                {f ? (
                    <>
                        {fechaCorta(f)}
                        <br />
                        {vivo ? (
                            <span className="font-extrabold" style={{ color }}>
                                ● EN VIVO
                            </span>
                        ) : fin ? (
                            'FT'
                        ) : (
                            hora(f)
                        )}
                    </>
                ) : vivo ? (
                    <span className="font-extrabold" style={{ color }}>● EN VIVO</span>
                ) : (
                    'Por definir'
                )}
            </div>

            <div className="min-w-0 space-y-1.5">
                <LineaEquipo equipo={p.equipo_local} fuerte={!ganaVisita} />
                <LineaEquipo equipo={p.equipo_visitante} fuerte={!ganaLocal} />
            </div>

            <div className="flex items-center gap-3">
                <div className="text-right text-[13px] font-bold leading-[1.55] tabular-nums text-white">
                    {jugado ? (
                        <>
                            <div className={ganaVisita ? 'text-[#8a8a90]' : ''}>{gl}</div>
                            <div className={ganaLocal ? 'text-[#8a8a90]' : ''}>{gv}</div>
                        </>
                    ) : (
                        <span className="text-xs font-semibold text-[#8a8a90]">vs</span>
                    )}
                </div>
                {onCompartir && (
                    <button
                        type="button"
                        aria-label="Compartir partido"
                        onClick={(e) => {
                            e.stopPropagation();
                            onCompartir(p);
                        }}
                        className="text-[#6b6b72] hover:text-white"
                    >
                        <Compartir />
                    </button>
                )}
            </div>
        </div>
    );
}

function ListaPartidos({ partidos, color, onVer, onCompartir }) {
    if (partidos.length === 0) return null;
    return (
        <div className={`divide-y divide-white/5 overflow-hidden rounded-2xl ${FONDO_TARJETA}`}>
            {partidos.map((p) => (
                <FilaPartido key={p.id} p={p} color={color} onVer={onVer} onCompartir={onCompartir} />
            ))}
        </div>
    );
}

function Vacio({ children }) {
    return <div className={`rounded-2xl ${FONDO_TARJETA} p-8 text-center text-sm ${TEXTO_SUAVE}`}>{children}</div>;
}

function PanelClaro({ children }) {
    return <div className="rounded-2xl bg-slate-50 p-3 text-slate-800 sm:p-5">{children}</div>;
}

/* ---------- Componente principal ---------- */

export default function PortalDisenoApp({
    tenant,
    torneos,
    torneoSeleccionado,
    categorias,
    categoriaIdSeleccionada,
    clasificacion,
    proximosPartidos,
    ultimosResultados,
    jornadas,
    playoffs,
    goleadores,
    noticias,
    galerias,
    campeones,
    transferencias,
    color,
    diseno,
    onCambiarDiseno,
    onTorneoChange,
    onCategoriaChange,
    onVerPartido,
    onCompartir,
    onAbrirNoticia,
    estadoInicial = {},
}) {
    const [tab, setTab] = useState(estadoInicial.tab || 'detalles');
    const [modoPartidos, setModoPartidos] = useState(estadoInicial.modoPartidos || 'jornada');
    const [equipoFiltro, setEquipoFiltro] = useState(estadoInicial.equipoFiltro || '');
    const [modoTabla, setModoTabla] = useState(estadoInicial.modoTabla || 'todos');

    const bloques = clasificacion?.grupos || [];
    const cuposLiga = Number(clasificacion?.clasificados_liga ?? torneoSeleccionado?.clasificados_liga ?? 1);
    const cupos = clasificacion?.es_grupos ? clasificacion.clasificados_por_grupo : cuposLiga > 1 ? cuposLiga : 0;
    const hayPlayoffs = jornadas.some((j) => FASES_PLAYOFF.includes(j.fase));
    const totalEquipos = bloques.reduce((n, b) => n + (b.tabla?.length || 0), 0);

    const vivos = proximosPartidos.filter((p) => EN_VIVO.includes(p.estado));
    const programados = proximosPartidos.filter((p) => p.estado === 'PROGRAMADO');
    const destacado = vivos[0] || programados[0] || null;
    const otrosVivos = vivos.slice(1);
    const siguientes = programados.slice(destacado === programados[0] ? 1 : 0, 4);

    const todosLosPartidos = useMemo(() => jornadas.flatMap((j) => (j.partidos || []).map((p) => ({ ...p, jornada: p.jornada || j }))), [jornadas]);

    const equiposDelTorneo = useMemo(() => {
        const mapa = new Map();
        todosLosPartidos.forEach((p) => {
            [p.equipo_local, p.equipo_visitante].forEach((e) => e?.id && mapa.set(e.id, e));
        });
        return [...mapa.values()].sort((a, b) => a.nombre.localeCompare(b.nombre));
    }, [todosLosPartidos]);

    const campeonOficial =
        torneoSeleccionado?.estado === 'FINALIZADO'
            ? playoffs?.campeon || (!clasificacion?.es_grupos && cuposLiga === 1 ? bloques[0]?.tabla?.[0] : null)
            : null;

    /* Estadísticas como local y como visitante (solo fase regular) */
    const statsLocalia = useMemo(() => {
        const sumar = (obj, id, gf, gc) => {
            if (!id) return;
            const s = (obj[id] ||= { pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 });
            s.pj += 1;
            s.gf += gf;
            s.gc += gc;
            if (gf > gc) s.pg += 1;
            else if (gf === gc) s.pe += 1;
            else s.pp += 1;
        };
        const local = {};
        const visita = {};
        jornadas
            .filter((j) => !FASES_PLAYOFF.includes(j.fase))
            .forEach((j) =>
                (j.partidos || []).forEach((p) => {
                    if (p.estado !== 'FINALIZADO') return;
                    const gl = p.goles_local ?? 0;
                    const gv = p.goles_visitante ?? 0;
                    sumar(local, p.equipo_local?.id ?? p.equipo_local_id, gl, gv);
                    sumar(visita, p.equipo_visitante?.id ?? p.equipo_visitante_id, gv, gl);
                })
            );
        return { local, visita };
    }, [jornadas]);

    const filasSegunModo = (filas) => {
        if (modoTabla === 'todos') return filas;
        const fuente = modoTabla === 'local' ? statsLocalia.local : statsLocalia.visita;
        return filas
            .map((f) => {
                const s = fuente[f.equipo_id] || { pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 };
                return { ...f, ...s, dg: s.gf - s.gc, pts: s.pg * 3 + s.pe };
            })
            .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
    };

    const tabs = [
        { id: 'detalles', label: 'Detalles' },
        { id: 'partidos', label: 'Partidos' },
        { id: 'posiciones', label: 'Posiciones' },
        { id: 'goleadores', label: 'Goleadores' },
        ...(hayPlayoffs ? [{ id: 'playoffs', label: 'Play-offs' }] : []),
        { id: 'noticias', label: 'Noticias' },
        { id: 'galeria', label: 'Galería' },
        { id: 'fichajes', label: 'Fichajes' },
        { id: 'honor', label: 'Honor' },
    ];

    /* Progreso del campeonato entre fecha de inicio y fin */
    const inicio = torneoSeleccionado?.fecha_inicio ? new Date(torneoSeleccionado.fecha_inicio) : null;
    const fin = torneoSeleccionado?.fecha_fin ? new Date(torneoSeleccionado.fecha_fin) : null;
    const progreso =
        inicio && fin && fin > inicio
            ? Math.min(100, Math.max(0, ((Date.now() - inicio.getTime()) / (fin.getTime() - inicio.getTime())) * 100))
            : null;
    const corta = (d) => d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });

    if (!torneoSeleccionado) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-16">
                <Vacio>Esta liga aún no tiene campeonatos públicos disponibles.</Vacio>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-5 sm:px-6">
            {/* Barra superior */}
            <div className="mb-5 flex items-center justify-between">
                <Link href={route('public.ligas.index')} className="text-xs font-semibold text-[#8a8a90] hover:text-white">
                    ← Todas las ligas
                </Link>
                <ToggleDiseno valor={diseno} onChange={onCambiarDiseno} oscuro color={color} />
            </div>

            {/* Cabecera del campeonato */}
            <div className="flex items-center gap-3.5">
                {tenant.logo ? (
                    <img src={`/storage/${tenant.logo}`} alt={tenant.nombre} className="h-14 w-14 shrink-0 rounded-2xl bg-white object-cover p-0.5" />
                ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-black" style={{ backgroundColor: color, color: textoSobre(color) }}>
                        {tenant.nombre?.charAt(0)}
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lg font-extrabold leading-tight text-white sm:text-xl">{torneoSeleccionado.nombre}</h1>
                    <label className="relative mt-0.5 inline-flex items-center gap-1 text-xs font-bold" style={{ color }}>
                        <span>
                            {torneoSeleccionado.anio}
                            {categorias.length > 1 ? ` · ${categorias.find((c) => String(c.id) === String(categoriaIdSeleccionada))?.nombre || ''}` : ''}
                        </span>
                        <span aria-hidden="true">▾</span>
                        <select
                            aria-label="Cambiar campeonato"
                            value={torneoSeleccionado.id}
                            onChange={onTorneoChange}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        >
                            {torneos.map((t) => (
                                <option key={t.id} value={t.id} className="text-black">{`${t.nombre} (${t.anio})`}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-center">
                    <div className="text-base font-extrabold leading-tight text-amber-300">{totalEquipos || '—'}</div>
                    <div className="text-[9px] font-semibold uppercase tracking-wider text-[#8a8a90]">Equipos</div>
                </div>
            </div>

            {categorias.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {categorias.map((c) => (
                        <Pildora
                            key={c.id}
                            color={color}
                            activo={String(c.id) === String(categoriaIdSeleccionada)}
                            onClick={() => onCategoriaChange({ target: { value: c.id } })}
                        >
                            {c.nombre}
                        </Pildora>
                    ))}
                </div>
            )}

            {/* Pestañas */}
            <nav className="-mx-4 mt-4 flex overflow-x-auto border-b border-white/10 px-4 sm:-mx-6 sm:px-6" aria-label="Secciones">
                {tabs.map((t) => {
                    const activo = tab === t.id;
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className={`relative shrink-0 px-3.5 py-3 text-[13px] font-semibold transition ${activo ? '' : 'text-[#c9c9ce] hover:text-white'}`}
                            style={activo ? { color } : undefined}
                        >
                            {t.label}
                            {activo && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full" style={{ backgroundColor: color }} />}
                        </button>
                    );
                })}
            </nav>

            <div className="mt-5 space-y-6">
                {/* ================= DETALLES ================= */}
                {tab === 'detalles' && (
                    <>
                        <div
                            className="relative overflow-hidden rounded-2xl p-5 text-white"
                            style={{ background: `linear-gradient(135deg, ${color} 0%, #101326 85%)` }}
                        >
                            <div className="absolute -right-6 -top-6 h-36 w-36 opacity-25">
                                <Copa />
                            </div>
                            <div className="relative">
                                <span className="inline-block rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                    {torneoSeleccionado.estado === 'FINALIZADO' ? 'Finalizado' : 'En curso'} · Temporada {torneoSeleccionado.anio}
                                </span>
                                <h2 className="mt-2 max-w-[75%] text-2xl font-extrabold leading-tight">{torneoSeleccionado.nombre}</h2>
                                <p className="mt-0.5 text-xs text-white/80">{tenant.nombre}</p>

                                {progreso !== null && (
                                    <div className="mt-5">
                                        <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
                                            <div className="h-full rounded-full bg-white" style={{ width: `${progreso}%` }} />
                                        </div>
                                        <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-white/80">
                                            <span>{corta(inicio)}</span>
                                            <span>{corta(fin)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {campeonOficial && (
                            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <EscudoEquipo equipo={campeonOficial} size="h-10 w-10" />
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Campeón oficial</p>
                                        <p className="truncate text-base font-extrabold text-white">{campeonOficial.nombre}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onCompartir('campeon', { equipo: campeonOficial, posicion: 'CAMPEÓN OFICIAL', torneo: torneoSeleccionado })}
                                    className="shrink-0 rounded-full bg-amber-300 p-2.5 text-slate-900 hover:bg-amber-200"
                                    aria-label="Compartir campeón"
                                >
                                    <Compartir />
                                </button>
                            </div>
                        )}

                        {otrosVivos.length > 0 && (
                            <div>
                                <Titulo>En vivo ahora</Titulo>
                                <ListaPartidos partidos={otrosVivos} color={color} onVer={onVerPartido} onCompartir={(p) => onCompartir('partido', p)} />
                            </div>
                        )}

                        {destacado && (
                            <div>
                                <Titulo centrado>{EN_VIVO.includes(destacado.estado) ? 'En vivo' : 'Destacado'}</Titulo>
                                <button
                                    type="button"
                                    onClick={() => onVerPartido(destacado)}
                                    className={`block w-full rounded-2xl ${FONDO_TARJETA} p-4 text-center transition hover:bg-[#222225]`}
                                >
                                    <p className={`text-[11px] ${TEXTO_SUAVE}`}>
                                        {destacado.jornada?.nombre || destacado.fase}
                                        {destacado.grupo?.nombre ? ` · ${destacado.grupo.nombre}` : ''}
                                    </p>
                                    <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                        <div className="flex flex-col items-center gap-1.5">
                                            <EscudoEquipo equipo={destacado.equipo_local} size="h-11 w-11" />
                                            <span className="line-clamp-2 text-xs font-semibold text-white">{destacado.equipo_local?.nombre}</span>
                                        </div>
                                        <div className="min-w-[96px]">
                                            {EN_VIVO.includes(destacado.estado) ? (
                                                <div className="text-2xl font-black tabular-nums text-white">
                                                    {destacado.goles_local ?? 0} - {destacado.goles_visitante ?? 0}
                                                </div>
                                            ) : (
                                                <span
                                                    className="inline-block rounded-md px-2 py-0.5 text-[11px] font-bold"
                                                    style={{ backgroundColor: `${color}33`, color }}
                                                >
                                                    {enCuanto(destacado.fecha_partido ? new Date(destacado.fecha_partido) : null)}
                                                </span>
                                            )}
                                            <p className={`mt-1.5 text-[10px] ${TEXTO_SUAVE}`}>
                                                {destacado.fecha_partido
                                                    ? new Date(destacado.fecha_partido).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' })
                                                    : 'Hora por definir'}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-center gap-1.5">
                                            <EscudoEquipo equipo={destacado.equipo_visitante} size="h-11 w-11" />
                                            <span className="line-clamp-2 text-xs font-semibold text-white">{destacado.equipo_visitante?.nombre}</span>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        )}

                        {siguientes.length > 0 && (
                            <div>
                                <Titulo accion="Ver todos" onAccion={() => setTab('partidos')}>Próximos partidos</Titulo>
                                <ListaPartidos partidos={siguientes} color={color} onVer={onVerPartido} onCompartir={(p) => onCompartir('partido', p)} />
                            </div>
                        )}

                        {ultimosResultados.length > 0 && (
                            <div>
                                <Titulo accion="Ver todos" onAccion={() => setTab('partidos')}>Últimos resultados</Titulo>
                                <ListaPartidos partidos={ultimosResultados.slice(0, 4)} color={color} onVer={onVerPartido} onCompartir={(p) => onCompartir('partido', p)} />
                            </div>
                        )}

                        {noticias.length > 0 && (
                            <div>
                                <Titulo centrado>Noticias</Titulo>
                                <div className="space-y-3">
                                    {noticias.slice(0, 3).map((n) => (
                                        <button
                                            key={n.id}
                                            type="button"
                                            onClick={() => onAbrirNoticia(n)}
                                            className="flex w-full items-center gap-3 text-left"
                                        >
                                            {n.imagen ? (
                                                <img src={`/storage/${n.imagen}`} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                                            ) : (
                                                <div className="h-14 w-14 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, ${color}, #101326)` }} />
                                            )}
                                            <div className="min-w-0">
                                                <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-white">{n.titulo}</p>
                                                <p className={`mt-1 text-[10px] ${TEXTO_SUAVE}`}>
                                                    {n.fecha_publicacion ? new Date(n.fecha_publicacion).toLocaleDateString('es-EC', { dateStyle: 'medium' }) : ''}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ================= PARTIDOS ================= */}
                {tab === 'partidos' && (
                    <>
                        <div className="flex gap-2 overflow-x-auto">
                            <Pildora color={color} activo={modoPartidos === 'jornada'} onClick={() => setModoPartidos('jornada')}>Por jornada</Pildora>
                            <Pildora color={color} activo={modoPartidos === 'fecha'} onClick={() => setModoPartidos('fecha')}>Por fecha</Pildora>
                            <Pildora color={color} activo={modoPartidos === 'equipo'} onClick={() => setModoPartidos('equipo')}>Por equipo</Pildora>
                        </div>

                        {todosLosPartidos.length === 0 && <Vacio>El calendario de partidos aún no ha sido publicado.</Vacio>}

                        {modoPartidos === 'jornada' &&
                            jornadas
                                .filter((j) => (j.partidos || []).length > 0)
                                .map((j) => (
                                    <div key={j.id}>
                                        <Titulo centrado>{j.nombre}</Titulo>
                                        <ListaPartidos partidos={j.partidos.map((p) => ({ ...p, jornada: p.jornada || j }))} color={color} onVer={onVerPartido} onCompartir={(p) => onCompartir('partido', p)} />
                                        <div className="mt-2 flex justify-center">
                                            <button type="button" onClick={() => onCompartir('jornada', j)} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8a8a90] hover:text-white">
                                                <Compartir className="h-3.5 w-3.5" /> Compartir cartelera
                                            </button>
                                        </div>
                                    </div>
                                ))}

                        {modoPartidos === 'fecha' &&
                            (() => {
                                const grupos = new Map();
                                [...todosLosPartidos]
                                    .sort((a, b) => (a.fecha_partido ? new Date(a.fecha_partido) : Infinity) - (b.fecha_partido ? new Date(b.fecha_partido) : Infinity))
                                    .forEach((p) => {
                                        const k = claveDia(p.fecha_partido ? new Date(p.fecha_partido) : null);
                                        grupos.set(k, [...(grupos.get(k) || []), p]);
                                    });
                                return [...grupos.entries()].map(([k, lista]) => (
                                    <div key={k}>
                                        <Titulo centrado>
                                            {k === 'sin-fecha'
                                                ? 'Fecha por definir'
                                                : new Date(`${k}T12:00:00`).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })}
                                        </Titulo>
                                        <ListaPartidos partidos={lista} color={color} onVer={onVerPartido} onCompartir={(p) => onCompartir('partido', p)} />
                                    </div>
                                ));
                            })()}

                        {modoPartidos === 'equipo' && (
                            <>
                                <select
                                    value={equipoFiltro}
                                    onChange={(e) => setEquipoFiltro(e.target.value)}
                                    className={`w-full rounded-full border-0 ${FONDO_TARJETA} px-5 py-3 text-sm font-semibold text-white focus:ring-2`}
                                    style={{ '--tw-ring-color': color }}
                                >
                                    <option value="">Elige un equipo…</option>
                                    {equiposDelTorneo.map((e) => (
                                        <option key={e.id} value={e.id}>{e.nombre}</option>
                                    ))}
                                </select>
                                {equipoFiltro ? (
                                    <ListaPartidos
                                        partidos={todosLosPartidos.filter((p) => String(p.equipo_local?.id) === equipoFiltro || String(p.equipo_visitante?.id) === equipoFiltro)}
                                        color={color}
                                        onVer={onVerPartido}
                                        onCompartir={(p) => onCompartir('partido', p)}
                                    />
                                ) : (
                                    <Vacio>Elige un equipo para ver todos sus partidos.</Vacio>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* ================= POSICIONES ================= */}
                {tab === 'posiciones' && (
                    <>
                        <div className="flex gap-2 overflow-x-auto">
                            <Pildora color={color} activo={modoTabla === 'todos'} onClick={() => setModoTabla('todos')}>Todos</Pildora>
                            <Pildora color={color} activo={modoTabla === 'local'} onClick={() => setModoTabla('local')}>Local</Pildora>
                            <Pildora color={color} activo={modoTabla === 'visitante'} onClick={() => setModoTabla('visitante')}>Visitante</Pildora>
                        </div>

                        {bloques.length === 0 && <Vacio>Aún no hay tabla de posiciones para este campeonato.</Vacio>}

                        {bloques.map((b) => {
                            const filas = filasSegunModo(b.tabla || []);
                            return (
                                <div key={b.grupo_id ?? b.nombre}>
                                    {clasificacion.es_grupos && <Titulo>{b.nombre}</Titulo>}
                                    <div className={`overflow-hidden rounded-2xl ${FONDO_TARJETA}`}>
                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-[420px] text-left text-[13px]">
                                                <thead>
                                                    <tr className="text-[10px] font-semibold uppercase tracking-wider text-[#8a8a90]">
                                                        <th className="w-9 py-3 pl-4 font-semibold">#</th>
                                                        <th className="py-3 font-semibold">Equipo</th>
                                                        <th className="px-1.5 py-3 text-center font-semibold">PJ</th>
                                                        <th className="px-1.5 py-3 text-center font-semibold">PG</th>
                                                        <th className="px-1.5 py-3 text-center font-semibold">PE</th>
                                                        <th className="px-1.5 py-3 text-center font-semibold">PP</th>
                                                        <th className="px-1.5 py-3 text-center font-semibold">DG</th>
                                                        <th className="py-3 pl-1.5 pr-4 text-center font-semibold text-white">PTS</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-white/5">
                                                    {filas.map((f, i) => {
                                                        const clasifica = modoTabla === 'todos' && cupos > 0 && i < cupos;
                                                        return (
                                                            <tr key={f.equipo_id} className="text-[#d4d4d8]">
                                                                <td className="relative py-2.5 pl-4 tabular-nums text-[#8a8a90]">
                                                                    {clasifica && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r-full" style={{ backgroundColor: color }} />}
                                                                    {i + 1}
                                                                </td>
                                                                <td className="py-2.5 pr-2">
                                                                    <div className="flex min-w-0 items-center gap-2">
                                                                        <EscudoEquipo equipo={f} size="h-5 w-5" />
                                                                        <span className="truncate font-semibold text-white">{f.nombre}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-1.5 text-center tabular-nums">{f.pj}</td>
                                                                <td className="px-1.5 text-center tabular-nums">{f.pg}</td>
                                                                <td className="px-1.5 text-center tabular-nums">{f.pe}</td>
                                                                <td className="px-1.5 text-center tabular-nums">{f.pp}</td>
                                                                <td className="px-1.5 text-center tabular-nums">{f.dg > 0 ? `+${f.dg}` : f.dg}</td>
                                                                <td className="py-2.5 pl-1.5 pr-4 text-center font-extrabold tabular-nums text-white">{f.pts}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    {b.tabla?.length > 0 && (
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() => onCompartir('tabla', { titulo: b.nombre || 'Tabla de Posiciones', filas: b.tabla })}
                                                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8a8a90] hover:text-white"
                                            >
                                                <Compartir className="h-3.5 w-3.5" /> Compartir tabla
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {cupos > 0 && modoTabla === 'todos' && (
                            <p className={`flex items-center gap-2 text-[11px] ${TEXTO_SUAVE}`}>
                                <span className="h-3 w-1 rounded-full" style={{ backgroundColor: color }} />
                                Zona de clasificación a play-offs (primeros {cupos} {clasificacion.es_grupos ? 'de cada grupo' : 'de la tabla'}).
                            </p>
                        )}
                        {modoTabla !== 'todos' && (
                            <p className={`text-[11px] ${TEXTO_SUAVE}`}>
                                Solo se cuentan los partidos de fase regular jugados como {modoTabla === 'local' ? 'local' : 'visitante'}.
                            </p>
                        )}
                    </>
                )}

                {/* ================= GOLEADORES ================= */}
                {tab === 'goleadores' && (
                    <>
                        {goleadores.length === 0 ? (
                            <Vacio>Aún no hay goles registrados en este campeonato.</Vacio>
                        ) : (
                            <>
                                <div className={`divide-y divide-white/5 overflow-hidden rounded-2xl ${FONDO_TARJETA}`}>
                                    {goleadores.map((g, i) => (
                                        <div key={g.jugador_id ?? i} className="flex items-center gap-3 px-4 py-3">
                                            <span className={`w-5 text-center text-xs font-bold tabular-nums ${i < 3 ? '' : 'text-[#8a8a90]'}`} style={i < 3 ? { color } : undefined}>
                                                {i + 1}
                                            </span>
                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                                                style={{ backgroundColor: `${color}2e`, color }}
                                            >
                                                {(g.jugador_nombre || '?').charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-[13px] font-semibold text-white">{g.jugador_nombre}</p>
                                                <div className="mt-0.5 flex items-center gap-1.5">
                                                    <EscudoEquipo equipo={{ nombre: g.equipo_nombre, escudo: g.equipo_escudo }} size="h-3.5 w-3.5" />
                                                    <span className={`truncate text-[11px] ${TEXTO_SUAVE}`}>{g.equipo_nombre}</span>
                                                </div>
                                            </div>
                                            <span className="text-base font-extrabold tabular-nums text-white">{g.total_goles ?? g.goles}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-end">
                                    <button type="button" onClick={() => onCompartir('goleadores', goleadores)} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8a8a90] hover:text-white">
                                        <Compartir className="h-3.5 w-3.5" /> Compartir goleadores
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                )}

                {/* ================= SECCIONES CON VISTA CLARA ================= */}
                {tab === 'playoffs' && (
                    <PanelClaro>
                        <PlayoffBracketPublico jornadas={jornadas} onVerDetalle={onVerPartido} />
                    </PanelClaro>
                )}
                {tab === 'noticias' && (
                    <PanelClaro>
                        <TabNoticias noticias={noticias} onAbrirNoticia={onAbrirNoticia} onCompartirNoticia={(n) => onCompartir('noticia', n)} />
                    </PanelClaro>
                )}
                {tab === 'galeria' && (
                    <PanelClaro>
                        <TabGalerias galerias={galerias} />
                    </PanelClaro>
                )}
                {tab === 'fichajes' && (
                    <PanelClaro>
                        <TabFichajes transferencias={transferencias} />
                    </PanelClaro>
                )}
                {tab === 'honor' && (
                    <PanelClaro>
                        <TabCampeones campeones={campeones} onCompartirCampeon={(c) => onCompartir('campeon', c)} />
                    </PanelClaro>
                )}
            </div>
        </div>
    );
}
