import { useState } from 'react';
import { Head } from '@inertiajs/react';

/* Tarjeta de autenticación con cabecera de cancha.
   Móvil: ocupa toda la pantalla. Escritorio: tarjeta centrada. */

const ECUADOR = { amarillo: '#fcd116', azul: '#0b4ea2', rojo: '#ef3340' };

export const fontTitulo = '"Barlow Condensed", "Arial Narrow", Impact, sans-serif';
export const fontTexto = '"Figtree", system-ui, sans-serif';

export function Balon({ className = 'h-12 w-12' }) {
    return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill="#fff" stroke="#0f172a" strokeWidth="3" />
            <polygon points="32,20 43,28 39,41 25,41 21,28" fill="#0f172a" />
            <g stroke="#0f172a" strokeWidth="3" strokeLinecap="round">
                <line x1="32" y1="20" x2="32" y2="5" />
                <line x1="43" y1="28" x2="57" y2="23" />
                <line x1="39" y1="41" x2="48" y2="53" />
                <line x1="25" y1="41" x2="16" y2="53" />
                <line x1="21" y1="28" x2="7" y2="23" />
            </g>
        </svg>
    );
}

function CabeceraCancha({ titulo }) {
    return (
        <div
            className="relative h-60 overflow-hidden text-center text-white"
            style={{
                backgroundColor: '#0f9d6b',
                backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 38px, rgba(255,255,255,0) 38px 76px)',
            }}
        >
            {/* Líneas del campo */}
            <svg
                viewBox="0 0 440 240"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
            >
                <g fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3">
                    <circle cx="220" cy="250" r="80" />
                    <line x1="0" y1="250" x2="440" y2="250" />
                    <rect x="130" y="-4" width="180" height="62" />
                    <path d="M180 58 A44 44 0 0 0 260 58" />
                </g>
            </svg>

            {/* Manchas de color (tricolor de Ecuador) */}
            <div
                className="absolute -left-14 top-20 h-44 w-44 rounded-full"
                style={{ backgroundColor: ECUADOR.amarillo, opacity: 0.9 }}
            />
            <div
                className="absolute -right-12 top-32 h-44 w-44 rounded-full"
                style={{ backgroundColor: ECUADOR.azul, opacity: 0.85 }}
            />
            <div
                className="absolute right-16 top-3 h-6 w-6 rounded-full"
                style={{ backgroundColor: ECUADOR.rojo, opacity: 0.9 }}
            />

            {/* Grano */}
            <svg className="absolute inset-0 h-full w-full opacity-30 mix-blend-overlay" aria-hidden="true">
                <rect width="100%" height="100%" filter="url(#grano)" />
            </svg>

            <div className="relative z-10 flex h-full flex-col items-center justify-start px-6 pt-8">
                <Balon className="h-11 w-11 drop-shadow-md" />
                <h1
                    className="mt-3 text-[44px] font-extrabold uppercase leading-[0.95] drop-shadow-sm"
                    style={{ fontFamily: fontTitulo }}
                >
                    {titulo}
                </h1>
            </div>
        </div>
    );
}

const PUNTOS = [
    { t: 'Tablas, goleadores y fixture', d: 'Se actualizan solos con cada planilla.' },
    { t: 'Panel en vivo con alertas', d: 'Tu liga y tus equipos, al instante.' },
    { t: 'Portal público para la hinchada', d: 'Sin registro y listo para compartir.' },
];

/* Panel de bienvenida: solo en pantallas grandes (lg+). */
function PanelCancha() {
    return (
        <aside
            className="relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16"
            style={{
                backgroundColor: '#0b7f57',
                backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,.06) 0 64px, rgba(255,255,255,0) 64px 128px)',
            }}
        >
            <svg
                viewBox="0 0 800 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
            >
                <g fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="4">
                    <circle cx="400" cy="450" r="150" />
                    <line x1="0" y1="450" x2="800" y2="450" />
                    <rect x="230" y="-4" width="340" height="150" />
                    <rect x="230" y="754" width="340" height="150" />
                    <path d="M330 146 A80 80 0 0 0 470 146" />
                    <path d="M330 754 A80 80 0 0 1 470 754" />
                </g>
            </svg>
            <div className="absolute -left-24 bottom-24 h-72 w-72 rounded-full" style={{ backgroundColor: ECUADOR.amarillo, opacity: 0.9 }} />
            <div className="absolute -right-20 top-40 h-64 w-64 rounded-full" style={{ backgroundColor: ECUADOR.azul, opacity: 0.85 }} />
            <div className="absolute right-24 top-16 h-10 w-10 rounded-full" style={{ backgroundColor: ECUADOR.rojo, opacity: 0.9 }} />
            <svg className="absolute inset-0 h-full w-full opacity-25 mix-blend-overlay" aria-hidden="true">
                <rect width="100%" height="100%" filter="url(#grano)" />
            </svg>

            <div className="relative z-10 flex items-center gap-3">
                <Balon className="h-11 w-11" />
                <span className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: fontTitulo }}>
                    LIGA MANAGER
                </span>
            </div>

            <div className="relative z-10 max-w-lg">
                <h2
                    className="text-6xl font-extrabold uppercase leading-[0.95] xl:text-7xl"
                    style={{ fontFamily: fontTitulo }}
                >
                    Tu liga juega
                    <span style={{ color: ECUADOR.amarillo }}> todos los días.</span>
                </h2>
                <p className="mt-5 max-w-md text-lg text-emerald-50/90">
                    Torneos, planillas y resultados en un solo lugar, con los datos de cada liga aislados.
                </p>
                <ul className="mt-8 space-y-4">
                    {PUNTOS.map((p, i) => (
                        <li key={p.t} className="flex items-center gap-4">
                            <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-lg font-extrabold text-emerald-800"
                                style={{ fontFamily: fontTitulo }}
                            >
                                {i + 1}
                            </span>
                            <span>
                                <span className="block font-semibold leading-tight">{p.t}</span>
                                <span className="text-sm text-emerald-50/80">{p.d}</span>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <p className="relative z-10 text-xs text-emerald-50/70">
                © {new Date().getFullYear()} Liga Manager · Hecho en Ecuador para el fútbol de barrio, parroquia y cantón
            </p>
        </aside>
    );
}

export default function AuthShell({ titulo, subtitulo, headTitle, children }) {
    return (
        <>
            <Head title={headTitle || titulo}>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Figtree:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            {/* Filtro de grano compartido por la cabecera y el panel */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
                <filter id="grano">
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
                </filter>
            </svg>

            <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_1fr]" style={{ fontFamily: fontTexto }}>
                <PanelCancha />

                <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#c8d9ea] sm:p-6 lg:bg-white lg:p-10">
                    <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/30 lg:hidden" />
                    <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-white/25 lg:hidden" />

                    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-white sm:min-h-0 sm:max-w-[440px] sm:rounded-[2.5rem] sm:shadow-[0_30px_80px_-30px_rgba(15,23,42,.45)] lg:max-w-[460px] lg:overflow-visible lg:rounded-none lg:shadow-none">
                        <div className="lg:hidden">
                            <CabeceraCancha titulo={titulo} />
                        </div>

                        <div className="relative -mt-10 flex-1 rounded-t-[2.5rem] bg-white px-6 pb-8 pt-8 sm:px-8 lg:mt-0 lg:rounded-none lg:px-0 lg:pt-0">
                            <div className="mb-7 hidden lg:block">
                                <h1
                                    className="text-5xl font-extrabold uppercase leading-none text-slate-900"
                                    style={{ fontFamily: fontTitulo }}
                                >
                                    {titulo}
                                </h1>
                                {subtitulo && <p className="mt-2 text-[15px] text-slate-500">{subtitulo}</p>}
                            </div>
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}

/* ---------- Piezas del formulario ---------- */

const pill =
    'w-full rounded-full border-0 bg-[#f4f4f4] px-6 py-4 text-[15px] text-slate-900 placeholder-slate-500 focus:bg-[#eef6f2] focus:ring-2 focus:ring-emerald-500';

export function CampoError({ children }) {
    if (!children) return null;
    return <p className="ml-5 mt-1.5 text-xs font-semibold text-red-600">{children}</p>;
}

export function CampoPill({ error, ...props }) {
    return (
        <div>
            <input {...props} className={pill} aria-invalid={Boolean(error)} />
            <CampoError>{error}</CampoError>
        </div>
    );
}

export function CampoClave({ error, ...props }) {
    const [ver, setVer] = useState(false);
    return (
        <div>
            <div className="flex gap-2">
                <input {...props} type={ver ? 'text' : 'password'} className={pill} aria-invalid={Boolean(error)} />
                <button
                    type="button"
                    onClick={() => setVer((v) => !v)}
                    aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="flex w-14 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] text-slate-600 hover:bg-[#eaeaea]"
                >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                        {ver ? (
                            <>
                                <path d="M3 3l18 18" strokeLinecap="round" />
                                <path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a12 12 0 0 1-3 3.6M6.5 7.6A12 12 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.3 0 2.5-.3 3.6-.7" strokeLinecap="round" strokeLinejoin="round" />
                            </>
                        ) : (
                            <>
                                <path d="M2.5 12C3.5 10 7 6 12 6s8.5 4 9.5 6c-1 2-4.5 6-9.5 6s-8.5-4-9.5-6z" strokeLinejoin="round" />
                                <circle cx="12" cy="12" r="3" />
                            </>
                        )}
                    </svg>
                </button>
            </div>
            <CampoError>{error}</CampoError>
        </div>
    );
}

export function BotonGoogle({ href, children }) {
    return (
        <a
            href={href}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-3.5 text-[15px] font-semibold text-slate-800 transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
                <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            {children}
        </a>
    );
}

export function Separador({ children = 'o' }) {
    return <p className="my-4 text-center text-[15px] text-slate-600">{children}</p>;
}

export function BotonNegro({ procesando, children, ...props }) {
    return (
        <button
            {...props}
            disabled={procesando || props.disabled}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-black py-4 text-[16px] font-bold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-70"
        >
            {procesando && <Balon className="h-5 w-5 animate-spin" />}
            {children}
        </button>
    );
}

export function Aviso({ tipo = 'ok', children }) {
    if (!children) return null;
    const estilos =
        tipo === 'ok'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-red-50 text-red-700 border-red-200';
    return (
        <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm font-semibold ${estilos}`}>{children}</div>
    );
}
