
import { useState } from 'react';
import { Head } from '@inertiajs/react';

const ECUADOR = {
    amarillo: '#FCD116',
    azul: '#0B4EA2',
    rojo: '#EF3340',
    navy: '#071B3A',
};

export const fontTitulo =
    '"Barlow Condensed", "Arial Narrow", Impact, sans-serif';

export const fontTexto =
    '"Figtree", system-ui, sans-serif';

const FOTO_MOISES = '/images/moises-caicedo-chelsea.webp';

export function Balon({ className = 'h-12 w-12' }) {
    return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill="#fff" stroke="#071B3A" strokeWidth="3" />
            <polygon points="32,20 43,28 39,41 25,41 21,28" fill="#071B3A" />
            <g stroke="#071B3A" strokeWidth="3" strokeLinecap="round">
                <line x1="32" y1="20" x2="32" y2="5" />
                <line x1="43" y1="28" x2="57" y2="23" />
                <line x1="39" y1="41" x2="48" y2="53" />
                <line x1="25" y1="41" x2="16" y2="53" />
                <line x1="21" y1="28" x2="7" y2="23" />
            </g>
        </svg>
    );
}

function LogoLiga({ compacto = false }) {
    return (
        <div className="relative z-20 flex items-center gap-3">
    <div className="relative">
        <div className="absolute -inset-1 rounded-full border-2 border-yellow-400" />
        <img
            src="/images/logo.webp"
            alt="Liga Manager"
            className={`${compacto ? 'h-10 w-10' : 'h-12 w-12'} rounded-full object-cover object-center relative z-10`}
        />
    </div>

    <span
        className={`font-extrabold uppercase leading-[0.85] tracking-tight text-white ${
            compacto ? 'text-xl' : 'text-3xl'
        }`}
        style={{ fontFamily: fontTitulo }}
    >
        LIGA
        <span className="block text-yellow-400">MANAGER</span>
    </span>
</div>
    );
}

function FranjasEcuador() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 top-20 h-5 w-96 rotate-[-35deg] bg-yellow-400 opacity-90" />
            <div className="absolute -right-20 top-32 h-5 w-96 rotate-[-35deg] bg-red-500 opacity-90" />
            <div className="absolute -right-20 top-44 h-5 w-96 rotate-[-35deg] bg-blue-600 opacity-90" />
        </div>
    );
}

/* Iconos de línea (sin emojis): heredan el color con currentColor */
function Icono({ children, className = 'h-6 w-6' }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

function IconoTrofeo(props) {
    return (
        <Icono {...props}>
            <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
            <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
        </Icono>
    );
}

function IconoRayo(props) {
    return (
        <Icono {...props}>
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </Icono>
    );
}

function IconoHinchada(props) {
    return (
        <Icono {...props}>
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
            <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.9.8 3 2.6 3 5.6" />
        </Icono>
    );
}

function IconoUbicacion(props) {
    return (
        <Icono {...props}>
            <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
        </Icono>
    );
}

const PUNTOS = [
    {
        Icono: IconoTrofeo,
        titulo: 'Tablas, goleadores y fixture',
        descripcion: 'Toda la información de tu torneo.',
    },
    {
        Icono: IconoRayo,
        titulo: 'Panel en vivo con alertas',
        descripcion: 'Tu liga y tus equipos al instante.',
    },
    {
        Icono: IconoHinchada,
        titulo: 'Portal público para la hinchada',
        descripcion: 'Comparte resultados y posiciones.',
    },
];

function PanelCancha() {
    return (
        <aside
            className="relative hidden overflow-hidden bg-[#071B3A] text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:gap-8 lg:px-10 lg:py-12 xl:px-14 xl:py-14"
        >
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: `
                        linear-gradient(
                            90deg,
                            rgba(4, 19, 48, .97) 0%,
                            rgba(4, 24, 57, .85) 42%,
                            rgba(4, 24, 57, .15) 100%
                        ),
                        url("${FOTO_MOISES}")
                    `,
                    backgroundPosition: 'center center',
                }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#06152d]/80 via-transparent to-[#06152d]/30" />

            <FranjasEcuador />

            <div className="relative z-10">
                <LogoLiga />
            </div>

            <div className="relative z-10 max-w-[560px]">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-white/10 px-4 py-2 backdrop-blur-md">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-yellow-300">
                        Pasión por el fútbol
                    </span>
                </div>

                <h2
                    className="text-5xl font-extrabold uppercase leading-[0.92] tracking-tight xl:text-6xl 2xl:text-[4rem]"
                    style={{ fontFamily: fontTitulo }}
                >
                    TU LIGA
                    <br />
                    JUEGA
                    <span className="block text-yellow-400">
                        TODOS LOS DÍAS.
                    </span>
                </h2>

                <p className="mt-4 max-w-sm text-base leading-relaxed text-blue-50 xl:text-lg">
                    Organiza, administra y vive el fútbol en un solo lugar.
                    Todo el campeonato bajo tu control.
                </p>

                <div className="mt-7 space-y-4 [@media(max-height:780px)]:hidden">
                    {PUNTOS.map((p) => (
                        <div key={p.titulo} className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-yellow-400/50 bg-yellow-400/10 text-yellow-300">
                                <p.Icono className="h-6 w-6" />
                            </div>

                            <div>
                                <p className="font-bold text-white">
                                    {p.titulo}
                                </p>
                                <p className="text-sm text-blue-100/75">
                                    {p.descripcion}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-white/20 bg-black/20 px-4 py-2 backdrop-blur-sm">
                    <IconoUbicacion className="h-5 w-5 text-yellow-300" />
                    <span className="text-sm font-semibold text-white">
                        Hecho en Ecuador para el fútbol de barrio
                    </span>
                </div>
            </div>

            <p className="relative z-10 text-xs text-white/60">
                © {new Date().getFullYear()} Liga Manager · Todos los derechos reservados.
            </p>
        </aside>
    );
}

function CabeceraMovil({ titulo }) {
    return (
        <div className="relative h-[285px] overflow-hidden bg-[#071B3A] text-white sm:h-[320px] lg:hidden">
            <div
                className="absolute inset-0 bg-cover bg-[center_25%]"
                style={{
                    backgroundImage: `
                        linear-gradient(
                            180deg,
                            rgba(5, 20, 48, .30) 0%,
                            rgba(5, 20, 48, .20) 35%,
                            rgba(5, 20, 48, .94) 100%
                        ),
                        url("${FOTO_MOISES}")
                    `,
                    backgroundPosition: 'center 25%',
                }}
            />

            <FranjasEcuador />

            <div className="relative z-10 flex h-full flex-col justify-between p-6">
                <LogoLiga compacto />

                <div className="max-w-[300px] pb-7">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-yellow-400">
                        Liga Manager · Ecuador
                    </p>

                    <h1
                        className="text-4xl font-extrabold uppercase leading-[0.95]"
                        style={{ fontFamily: fontTitulo }}
                    >
                        {titulo}
                    </h1>

                    <p className="mt-2 text-sm text-white/85">
                        Tu fútbol. Tus equipos. Tu campeonato.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AuthShell({
    titulo,
    subtitulo,
    headTitle,
    children,
}) {
    return (
        <>
            <Head title={headTitle || titulo}>
                <meta
                    name="theme-color"
                    content="#071B3A"
                />

                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />

                <link
                    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Figtree:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div
                className="min-h-dvh bg-[#F3F6FB] lg:grid lg:grid-cols-[1.08fr_.92fr]"
                style={{ fontFamily: fontTexto }}
            >
                <PanelCancha />

                <div className="relative flex min-h-dvh items-center justify-center overflow-hidden lg:bg-white lg:px-10 lg:py-12">
                    <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-yellow-300/20 blur-3xl lg:hidden" />

                    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-white sm:min-h-0 sm:max-w-[480px] sm:rounded-[2rem] sm:shadow-[0_25px_80px_-30px_rgba(7,27,58,.25)] lg:max-w-[490px] lg:overflow-visible lg:rounded-none lg:shadow-none">
                        <CabeceraMovil titulo={titulo} />

                        <div className="relative -mt-7 flex-1 rounded-t-[2rem] bg-white px-6 pb-8 pt-8 sm:px-9 lg:mt-0 lg:rounded-none lg:px-0 lg:py-0">
                            <div className="mb-7 hidden lg:block">
                                <div className="mb-3 flex items-center gap-2">
                                    <span className="h-1.5 w-8 rounded-full bg-yellow-400" />
                                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                                        LIGA MANAGER
                                    </span>
                                </div>

                                <h1
                                    className="text-5xl font-extrabold uppercase leading-none text-[#071B3A]"
                                    style={{ fontFamily: fontTitulo }}
                                >
                                    {titulo}
                                </h1>

                                {subtitulo && (
                                    <p className="mt-3 text-[15px] text-slate-500">
                                        {subtitulo}
                                    </p>
                                )}
                            </div>

                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}

/* CAMPOS */

const pill = `
    w-full rounded-2xl border border-slate-200
    bg-[#F7F9FC] px-5 py-4 text-[15px]
    text-[#071B3A] placeholder:text-slate-400
    outline-none transition-all duration-200
    hover:border-blue-200
    focus:border-blue-500 focus:bg-white
    focus:ring-4 focus:ring-blue-500/10
`;

export function CampoError({ children }) {
    if (!children) return null;

    return (
        <p className="ml-3 mt-1.5 text-xs font-semibold text-red-600" role="alert">
            {children}
        </p>
    );
}

export function CampoPill({ error, ...props }) {
    return (
        <div>
            <input
                {...props}
                className={pill}
                aria-invalid={Boolean(error)}
            />
            <CampoError>{error}</CampoError>
        </div>
    );
}

export function CampoClave({ error, ...props }) {
    const [ver, setVer] = useState(false);

    return (
        <div>
            <div className="flex gap-2">
                <input
                    {...props}
                    type={ver ? 'text' : 'password'}
                    className={pill}
                    aria-invalid={Boolean(error)}
                />

                <button
                    type="button"
                    onClick={() => setVer((v) => !v)}
                    aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="flex w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-[#F7F9FC] text-[#0B4EA2] transition hover:bg-blue-50"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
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
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-4 text-[15px] font-bold text-[#071B3A] shadow-sm transition hover:border-blue-300 hover:bg-blue-50/50 active:scale-[.99]"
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
    return (
        <div className="my-5 flex items-center gap-3 text-center text-sm text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>{children}</span>
            <span className="h-px flex-1 bg-slate-200" />
        </div>
    );
}

export function BotonNegro({ procesando, children, ...props }) {
    return (
        <button
            {...props}
            disabled={procesando || props.disabled}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#071B3A] py-4 text-[15px] font-extrabold text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#0B4EA2] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
            {procesando && (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}

            {children}
        </button>
    );
}

export function Aviso({ tipo = 'ok', children }) {
    if (!children) return null;

    const estilos =
        tipo === 'ok'
            ? 'border-blue-200 bg-blue-50 text-blue-800'
            : 'border-red-200 bg-red-50 text-red-700';

    return (
        <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm font-semibold ${estilos}`} role="status">
            {children}
        </div>
    );
}
