import { Head, Link, usePage } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import { Balon, fontTexto, fontTitulo } from '@/Components/Auth/AuthShell';

/* Iconos de línea (sin emojis): heredan el color con currentColor */
function Icono({ children, className = 'h-7 w-7' }) {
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

const IconoBanderin = (p) => (
    <Icono {...p}>
        <path d="M6 21V3" />
        <path d="M6 4h12l-3 4 3 4H6" />
    </Icono>
);

const IconoTarjeta = (p) => (
    <Icono {...p}>
        <rect x="7" y="3" width="10" height="18" rx="2" />
    </Icono>
);

const IconoReloj = (p) => (
    <Icono {...p}>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9.5 2h5" />
    </Icono>
);

const IconoSilbato = (p) => (
    <Icono {...p}>
        <circle cx="8.5" cy="14.5" r="5" />
        <path d="M13 11.5 21 9v5l-5.5.5M8.5 12.5v2h2" />
    </Icono>
);

const IconoPausa = (p) => (
    <Icono {...p}>
        <path d="M9 5v14M15 5v14" />
    </Icono>
);

/* Una jugada distinta para cada error */
const JUGADAS = {
    404: {
        Icono: IconoBanderin,
        etiqueta: 'Árbitro asistente',
        titulo: 'Fuera de juego',
        resumen: 'El balón se fue por la línea: esta página no está en la cancha.',
        detalle: 'Puede que el enlace esté mal escrito o que la página ya no exista.',
        acento: 'text-yellow-400',
        chip: 'border-yellow-400/50 bg-yellow-400/10 text-yellow-300',
    },
    403: {
        Icono: IconoTarjeta,
        etiqueta: 'Decisión del árbitro',
        titulo: 'Tarjeta roja',
        resumen: 'No tienes permiso para jugar en esta zona del campo.',
        detalle: 'Pide al administrador de tu liga que te dé acceso si lo necesitas.',
        acento: 'text-red-400',
        chip: 'border-red-400/50 bg-red-500/10 text-red-300',
    },
    419: {
        Icono: IconoReloj,
        etiqueta: 'Cronómetro',
        titulo: 'Tiempo cumplido',
        resumen: 'Tu sesión expiró mientras el reloj seguía corriendo.',
        detalle: 'Recarga la página e inténtalo de nuevo.',
        acento: 'text-yellow-400',
        chip: 'border-yellow-400/50 bg-yellow-400/10 text-yellow-300',
    },
    500: {
        Icono: IconoSilbato,
        etiqueta: 'Revisión del VAR',
        titulo: 'Falta técnica',
        resumen: 'Algo falló de nuestro lado de la cancha.',
        detalle: 'Ya estamos revisando la jugada. Inténtalo de nuevo en unos minutos.',
        acento: 'text-red-400',
        chip: 'border-red-400/50 bg-red-500/10 text-red-300',
    },
    503: {
        Icono: IconoPausa,
        etiqueta: 'Mantenimiento',
        titulo: 'Entretiempo',
        resumen: 'Estamos preparando la cancha para el segundo tiempo.',
        detalle: 'Volvemos en unos minutos. Gracias por la paciencia.',
        acento: 'text-blue-400',
        chip: 'border-blue-400/50 bg-blue-500/10 text-blue-300',
    },
};

const GENERICA = {
    Icono: IconoPausa,
    etiqueta: 'Pausa en el juego',
    titulo: 'Jugada detenida',
    resumen: 'Ocurrió algo inesperado y el partido se detuvo.',
    detalle: 'Vuelve al inicio e inténtalo otra vez.',
    acento: 'text-yellow-400',
    chip: 'border-yellow-400/50 bg-yellow-400/10 text-yellow-300',
};

/* El código en grande: cada "0" se vuelve un balón */
function Marcador({ codigo, acento }) {
    return (
        <div
            className="flex items-center justify-center gap-1 sm:gap-2"
            style={{ fontFamily: fontTitulo }}
            aria-label={`Error ${codigo}`}
        >
            {String(codigo)
                .split('')
                .map((c, i) =>
                    c === '0' ? (
                        <span key={i} className="error-balon inline-flex">
                            <Balon className="h-[5.5rem] w-[5.5rem] sm:h-32 sm:w-32" />
                        </span>
                    ) : (
                        <span
                            key={i}
                            className={`text-[7rem] font-extrabold leading-none sm:text-[10rem] ${acento}`}
                        >
                            {c}
                        </span>
                    ),
                )}
        </div>
    );
}

/* Líneas de una cancha vista desde arriba, de fondo y muy tenues */
function Cancha() {
    return (
        <svg
            viewBox="0 0 800 520"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.07]"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            aria-hidden="true"
        >
            <rect x="40" y="40" width="720" height="440" rx="6" />
            <line x1="400" y1="40" x2="400" y2="480" />
            <circle cx="400" cy="260" r="70" />
            <circle cx="400" cy="260" r="4" fill="currentColor" />
            <rect x="40" y="150" width="110" height="220" />
            <rect x="40" y="205" width="42" height="110" />
            <rect x="650" y="150" width="110" height="220" />
            <rect x="718" y="205" width="42" height="110" />
        </svg>
    );
}

function Contenido({ jugada, status, enPanel, destino, etiquetaDestino }) {
    const { Icono: IconoJugada } = jugada;

    return (
        <div
            className={`relative isolate overflow-hidden bg-[#071B3A] text-white ${
                enPanel ? 'min-h-[65vh] rounded-3xl' : 'min-h-dvh'
            }`}
            style={{ fontFamily: fontTexto }}
        >
            <Cancha />

            {/* Franjas de Ecuador */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -right-24 top-16 h-3 w-64 rotate-[-35deg] bg-yellow-400 opacity-40 sm:h-5 sm:w-96 sm:opacity-90" />
                <div className="absolute -right-24 top-24 h-3 w-64 rotate-[-35deg] bg-red-500 opacity-40 sm:top-32 sm:h-5 sm:w-96 sm:opacity-90" />
                <div className="absolute -right-24 top-32 h-3 w-64 rotate-[-35deg] bg-blue-600 opacity-40 sm:top-44 sm:h-5 sm:w-96 sm:opacity-90" />
            </div>

            {!enPanel && (
                <div className="absolute left-6 top-6 z-10 flex items-center gap-3 sm:left-10 sm:top-8">
                    <div className="relative">
                        <div className="absolute -inset-1 rounded-full border-2 border-yellow-400" />
                        <Balon className="h-10 w-10" />
                    </div>
                    <span
                        className="text-xl font-extrabold uppercase leading-[0.85] tracking-tight"
                        style={{ fontFamily: fontTitulo }}
                    >
                        LIGA
                        <span className="block text-yellow-400">MANAGER</span>
                    </span>
                </div>
            )}

            <div
                className={`relative mx-auto flex max-w-2xl flex-col items-center px-6 text-center ${
                    enPanel ? 'py-14' : 'min-h-dvh justify-center py-14'
                }`}
            >
                <div
                    className={`mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] ${jugada.chip}`}
                >
                    <IconoJugada className="h-4 w-4" />
                    {jugada.etiqueta}
                </div>

                <Marcador codigo={status} acento={jugada.acento} />

                <h1
                    className="mt-2 text-5xl font-extrabold uppercase leading-none tracking-tight sm:text-6xl"
                    style={{ fontFamily: fontTitulo }}
                >
                    {jugada.titulo}
                </h1>

                <p className="mt-5 max-w-md text-lg leading-relaxed text-blue-50">{jugada.resumen}</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-blue-100/70">{jugada.detalle}</p>

                <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
                    <Link
                        href={destino}
                        className="inline-flex items-center justify-center rounded-2xl bg-yellow-400 px-7 py-3.5 text-sm font-extrabold text-[#071B3A] shadow-lg shadow-black/20 transition hover:bg-yellow-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300/50"
                    >
                        {etiquetaDestino}
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex items-center justify-center rounded-2xl border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
                    >
                        Volver atrás
                    </button>
                </div>

                {!enPanel && (
                    <p className="mt-12 text-xs text-white/50">
                        © {new Date().getFullYear()} Liga Manager · Hecho en Ecuador para el fútbol de barrio
                    </p>
                )}
            </div>

            <style>{`
                @keyframes error-rodar {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-14px) rotate(180deg); }
                }
                .error-balon { animation: error-rodar 2.6s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) { .error-balon { animation: none; } }
            `}</style>
        </div>
    );
}

export default function Error({ status = 500 }) {
    const { auth } = usePage().props;
    const jugada = JUGADAS[status] || GENERICA;
    const conSesion = Boolean(auth?.user);

    // Dentro del panel, un 403 conserva el menú lateral para no sacar a la persona de su trabajo.
    const enPanel = conSesion && status === 403;
    const destino = conSesion ? route('dashboard') : '/';
    const etiquetaDestino = conSesion ? 'Ir a mi panel' : 'Volver al inicio';

    const contenido = (
        <Contenido
            jugada={jugada}
            status={status}
            enPanel={enPanel}
            destino={destino}
            etiquetaDestino={etiquetaDestino}
        />
    );

    return (
        <>
            <Head title={`${jugada.titulo} (${status})`}>
                <meta name="theme-color" content="#071B3A" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Figtree:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            {enPanel ? <TenantLayout>{contenido}</TenantLayout> : contenido}
        </>
    );
}
