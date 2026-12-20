import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { Box, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';

/* ------------------------------------------------------------------ */
/* Tokens de diseño                                                    */
/* ------------------------------------------------------------------ */
export const colors = {
    night: '#04100c',
    pitch: '#08231a',
    pitchLight: '#0d3426',
    grass: '#10b981',
    grassSoft: '#34d399',
    lime: '#a3e635',
    // Tricolor de Ecuador
    yellow: '#fcd116',
    blue: '#0b4ea2',
    red: '#ef3340',
    ink: '#0f172a',
    muted: '#64748b',
    paper: '#f4f7f5',
};

export const fontDisplay =
    '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", Impact, sans-serif';

/* ------------------------------------------------------------------ */
/* Animaciones                                                         */
/* ------------------------------------------------------------------ */
export const pulse = keyframes`
    0%   { box-shadow: 0 0 0 0 rgba(239, 51, 64, 0.65); }
    70%  { box-shadow: 0 0 0 9px rgba(239, 51, 64, 0); }
    100% { box-shadow: 0 0 0 0 rgba(239, 51, 64, 0); }
`;

export const pulseGreen = keyframes`
    0%   { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
    70%  { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
    100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
`;

export const riseIn = keyframes`
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
`;

export const goalFlash = keyframes`
    0%   { transform: scale(1);   color: #ffffff; }
    35%  { transform: scale(1.35); color: #fcd116; }
    100% { transform: scale(1);   color: #ffffff; }
`;

export const ballRoll = keyframes`
    from { transform: translateX(-10px) rotate(0deg); }
    to   { transform: translateX(10px) rotate(360deg); }
`;

/* ------------------------------------------------------------------ */
/* Fuente de titulares (estilo cartelera deportiva)                    */
/* ------------------------------------------------------------------ */
export function FontLoader() {
    return (
        <Head>
            <link key="pc1" rel="preconnect" href="https://fonts.googleapis.com" />
            <link key="pc2" rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
                key="font"
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&display=swap"
            />
        </Head>
    );
}

/* ------------------------------------------------------------------ */
/* Franja tricolor de Ecuador (proporción 2:1:1)                       */
/* ------------------------------------------------------------------ */
export function EcuadorStripe({ height = 4, sx }) {
    return (
        <Box
            aria-hidden
            sx={{
                display: 'flex',
                width: '100%',
                height,
                borderRadius: 99,
                overflow: 'hidden',
                ...sx,
            }}
        >
            <Box sx={{ flex: 2, bgcolor: colors.yellow }} />
            <Box sx={{ flex: 1, bgcolor: colors.blue }} />
            <Box sx={{ flex: 1, bgcolor: colors.red }} />
        </Box>
    );
}

/* ------------------------------------------------------------------ */
/* Marca                                                               */
/* ------------------------------------------------------------------ */
export function BrandMark({ light = true, subtitle = true }) {
    return (
        <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
                sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    display: 'grid',
                    placeItems: 'center',
                    color: colors.night,
                    background: `linear-gradient(135deg, ${colors.yellow}, #f5b800)`,
                    boxShadow: '0 6px 18px rgba(252, 209, 22, 0.28)',
                }}
            >
                <SportsSoccerIcon />
            </Box>
            <Box>
                <Typography
                    sx={{
                        fontFamily: fontDisplay,
                        fontWeight: 800,
                        fontSize: 24,
                        lineHeight: 1,
                        letterSpacing: 0.6,
                        textTransform: 'uppercase',
                        color: light ? '#f8fafc' : colors.ink,
                    }}
                >
                    Liga Manager
                </Typography>
                {subtitle && (
                    <Typography variant="caption" sx={{ color: light ? '#8fb3a3' : colors.muted }}>
                        Gestión de ligas de fútbol en Ecuador
                    </Typography>
                )}
            </Box>
        </Stack>
    );
}

/* ------------------------------------------------------------------ */
/* Fondo: césped con franjas y líneas de cancha                        */
/* ------------------------------------------------------------------ */
export function PitchBackdrop({ children, sx }) {
    return (
        <Box
            sx={{
                position: 'relative',
                overflow: 'hidden',
                color: '#f8fafc',
                background: `
                    radial-gradient(circle at 18% 12%, rgba(16, 185, 129, 0.28), transparent 46%),
                    radial-gradient(circle at 90% 95%, rgba(252, 209, 22, 0.10), transparent 40%),
                    repeating-linear-gradient(90deg, ${colors.pitch} 0 72px, ${colors.pitchLight} 72px 144px)
                `,
                ...sx,
            }}
        >
            {/* Velo para dar legibilidad */}
            <Box
                aria-hidden
                sx={{
                    position: 'absolute',
                    inset: 0,
                    background: `linear-gradient(180deg, rgba(4,16,12,0.82) 0%, rgba(4,16,12,0.55) 45%, rgba(4,16,12,0.9) 100%)`,
                }}
            />

            {/* Líneas de cancha */}
            <Box
                component="svg"
                aria-hidden
                viewBox="0 0 400 600"
                preserveAspectRatio="xMidYMid slice"
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0.2,
                }}
            >
                <g fill="none" stroke="#ffffff" strokeWidth="2">
                    <rect x="30" y="30" width="340" height="540" rx="4" />
                    <line x1="30" y1="300" x2="370" y2="300" />
                    <circle cx="200" cy="300" r="52" />
                    <circle cx="200" cy="300" r="3" fill="#ffffff" />
                    {/* Área superior */}
                    <rect x="110" y="30" width="180" height="76" />
                    <rect x="155" y="30" width="90" height="30" />
                    <path d="M165 106 A 48 48 0 0 0 235 106" />
                    {/* Área inferior */}
                    <rect x="110" y="494" width="180" height="76" />
                    <rect x="155" y="540" width="90" height="30" />
                    <path d="M165 494 A 48 48 0 0 1 235 494" />
                </g>
            </Box>

            <Box sx={{ position: 'relative', zIndex: 1, height: '100%' }}>{children}</Box>
        </Box>
    );
}

/* ------------------------------------------------------------------ */
/* Marcador en vivo (demo animada para dar sensación de partido)       */
/* ------------------------------------------------------------------ */
const PARTIDOS = [
    {
        liga: 'Liga Barrial · Fecha 12',
        local: 'Quitumbe',
        visita: 'Unión Sur',
        goles: [
            { m: 12, l: 'local', j: 'Quitumbe' },
            { m: 34, l: 'visita', j: 'Unión Sur' },
            { m: 67, l: 'local', j: 'Quitumbe' },
        ],
    },
    {
        liga: 'Copa Parroquial · Semifinal',
        local: 'Los Chillos',
        visita: 'Calderón FC',
        goles: [
            { m: 8, l: 'visita', j: 'Calderón FC' },
            { m: 41, l: 'visita', j: 'Calderón FC' },
            { m: 58, l: 'local', j: 'Los Chillos' },
            { m: 83, l: 'local', j: 'Los Chillos' },
        ],
    },
    {
        liga: 'Liga Cantonal · Fecha 5',
        local: 'Cumbayá',
        visita: 'Tumbaco',
        goles: [{ m: 77, l: 'local', j: 'Cumbayá' }],
    },
];

function Escudo({ nombre }) {
    return (
        <Box
            sx={{
                width: 44,
                height: 44,
                borderRadius: '14px 14px 22px 22px',
                display: 'grid',
                placeItems: 'center',
                fontFamily: fontDisplay,
                fontWeight: 800,
                fontSize: 20,
                color: '#f8fafc',
                bgcolor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.22)',
            }}
        >
            {nombre.slice(0, 2).toUpperCase()}
        </Box>
    );
}

export function LiveScoreboard() {
    const [idx, setIdx] = useState(0);
    const [minuto, setMinuto] = useState(1);
    const partido = PARTIDOS[idx];

    useEffect(() => {
        const id = setInterval(() => {
            setMinuto((m) => {
                if (m >= 90) {
                    return 90;
                }
                return m + 1;
            });
        }, 140);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        if (minuto < 90) return undefined;
        const t = setTimeout(() => {
            setIdx((i) => (i + 1) % PARTIDOS.length);
            setMinuto(1);
        }, 2600);
        return () => clearTimeout(t);
    }, [minuto]);

    const hechos = partido.goles.filter((g) => g.m <= minuto);
    const golesLocal = hechos.filter((g) => g.l === 'local').length;
    const golesVisita = hechos.filter((g) => g.l === 'visita').length;
    const ultimo = hechos[hechos.length - 1];
    const finalizado = minuto >= 90;

    return (
        <Box
            sx={{
                borderRadius: 3,
                p: 2.5,
                bgcolor: 'rgba(4, 16, 12, 0.72)',
                border: '1px solid rgba(255,255,255,0.14)',
                backdropFilter: 'blur(6px)',
            }}
        >
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="caption" sx={{ color: '#9fc4b3', letterSpacing: 0.4 }}>
                    {partido.liga}
                </Typography>
                <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box
                        sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: finalizado ? '#94a3b8' : colors.red,
                            animation: finalizado ? 'none' : `${pulse} 1.6s infinite`,
                        }}
                    />
                    <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: finalizado ? '#94a3b8' : '#fecaca' }}
                    >
                        {finalizado ? 'FINAL' : 'EN VIVO'}
                    </Typography>
                </Stack>
            </Stack>

            <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack alignItems="center" spacing={0.75} sx={{ flex: 1 }}>
                    <Escudo nombre={partido.local} />
                    <Typography variant="body2" fontWeight={600} noWrap>
                        {partido.local}
                    </Typography>
                </Stack>

                <Stack alignItems="center" sx={{ px: 1.5, minWidth: 120 }}>
                    <Stack direction="row" spacing={1.25} alignItems="baseline">
                        <Typography
                            key={`l-${golesLocal}`}
                            sx={{
                                fontFamily: fontDisplay,
                                fontWeight: 800,
                                fontSize: 52,
                                lineHeight: 1,
                                animation: golesLocal ? `${goalFlash} 0.7s ease` : 'none',
                            }}
                        >
                            {golesLocal}
                        </Typography>
                        <Typography sx={{ fontFamily: fontDisplay, fontSize: 32, color: '#6b8f7f' }}>
                            -
                        </Typography>
                        <Typography
                            key={`v-${golesVisita}`}
                            sx={{
                                fontFamily: fontDisplay,
                                fontWeight: 800,
                                fontSize: 52,
                                lineHeight: 1,
                                animation: golesVisita ? `${goalFlash} 0.7s ease` : 'none',
                            }}
                        >
                            {golesVisita}
                        </Typography>
                    </Stack>
                    <Typography
                        sx={{
                            fontFamily: fontDisplay,
                            fontWeight: 700,
                            fontSize: 18,
                            color: colors.yellow,
                            letterSpacing: 1,
                        }}
                    >
                        {finalizado ? '90\u2032+' : `${minuto}\u2032`}
                    </Typography>
                </Stack>

                <Stack alignItems="center" spacing={0.75} sx={{ flex: 1 }}>
                    <Escudo nombre={partido.visita} />
                    <Typography variant="body2" fontWeight={600} noWrap>
                        {partido.visita}
                    </Typography>
                </Stack>
            </Stack>

            <Box
                sx={{
                    mt: 2,
                    pt: 1.5,
                    minHeight: 34,
                    borderTop: '1px dashed rgba(255,255,255,0.14)',
                }}
            >
                {ultimo ? (
                    <Stack
                        key={`${idx}-${ultimo.m}`}
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        sx={{ animation: `${riseIn} 0.4s ease` }}
                    >
                        <SportsSoccerIcon sx={{ fontSize: 16, color: colors.grassSoft }} />
                        <Typography variant="body2" sx={{ color: '#d1e7dc' }}>
                            Gol de {ultimo.j} al {ultimo.m}&prime;
                        </Typography>
                    </Stack>
                ) : (
                    <Typography variant="body2" sx={{ color: '#6b8f7f' }}>
                        Partido en curso, sin goles todavía
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

/* ------------------------------------------------------------------ */
/* Estilo común de campos (foco verde, esquinas amplias)               */
/* ------------------------------------------------------------------ */
export const fieldSx = {
    '& .MuiOutlinedInput-root': {
        borderRadius: 2.5,
        bgcolor: '#ffffff',
        transition: 'box-shadow .2s ease, background-color .2s ease',
        '& fieldset': { borderColor: '#d5ddd9' },
        '&:hover fieldset': { borderColor: '#9db3a9' },
        '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(16, 185, 129, 0.16)' },
        '&.Mui-focused fieldset': { borderColor: colors.grass, borderWidth: 2 },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#0f766e' },
};

/* ------------------------------------------------------------------ */
/* Validación de cédula ecuatoriana (módulo 10)                        */
/* ------------------------------------------------------------------ */
export function cedulaEcuatorianaValida(valor) {
    if (!/^\d{10}$/.test(valor)) return false;

    const provincia = parseInt(valor.slice(0, 2), 10);
    if (!((provincia >= 1 && provincia <= 24) || provincia === 30)) return false;

    const tercero = parseInt(valor[2], 10);
    if (tercero > 5) return false;

    const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    const suma = coef.reduce((acc, c, i) => {
        let p = c * parseInt(valor[i], 10);
        if (p > 9) p -= 9;
        return acc + p;
    }, 0);

    const verificador = (10 - (suma % 10)) % 10;
    return verificador === parseInt(valor[9], 10);
}
