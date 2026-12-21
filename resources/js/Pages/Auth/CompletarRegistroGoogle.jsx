import { Head, Link, useForm } from '@inertiajs/react';
import {
    Avatar,
    Box,
    Button,
    Chip,
    InputAdornment,
    LinearProgress,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';

import {
    BrandMark,
    EcuadorStripe,
    FontLoader,
    PitchBackdrop,
    cedulaEcuatorianaValida,
    colors,
    fieldSx,
    fontDisplay,
    pulseGreen,
    riseIn,
} from '@/Components/Auth/FootballAuthKit';

function siglas(nombre) {
    const palabras = nombre
        .trim()
        .split(/\s+/)
        .filter((p) => p.length > 2 || /^[A-Z]/.test(p));
    if (!palabras.length) return '';
    return palabras
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase())
        .join('');
}

/* Carnet que se arma en vivo mientras el usuario escribe */
function CarnetLiga({ liga, nombre, cedula }) {
    const cedulaVista = cedula.padEnd(10, '\u2022').replace(/(.{4})(.{6})/, '$1 $2');
    const sig = siglas(liga);

    return (
        <Box
            sx={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 3.5,
                p: 3,
                background:
                    'linear-gradient(145deg, rgba(13, 52, 38, 0.95) 0%, rgba(4, 16, 12, 0.96) 100%)',
                border: '1px solid rgba(255,255,255,0.16)',
                boxShadow: '0 30px 60px -30px rgba(0,0,0,0.8)',
            }}
        >
            <Box
                aria-hidden
                sx={{
                    position: 'absolute',
                    right: -40,
                    top: -40,
                    width: 160,
                    height: 160,
                    borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.08)',
                }}
            />
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Typography
                    variant="caption"
                    sx={{ color: '#9fc4b3', letterSpacing: 1.2, textTransform: 'uppercase' }}
                >
                    Carnet de administrador
                </Typography>
                <Chip
                    size="small"
                    label="Plan Gratis"
                    sx={{
                        fontWeight: 700,
                        color: colors.night,
                        bgcolor: colors.yellow,
                        height: 22,
                    }}
                />
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
                <Box
                    sx={{
                        width: 68,
                        height: 68,
                        flexShrink: 0,
                        borderRadius: '18px 18px 34px 34px',
                        display: 'grid',
                        placeItems: 'center',
                        fontFamily: fontDisplay,
                        fontWeight: 800,
                        fontSize: 30,
                        color: sig ? colors.night : '#6b8f7f',
                        bgcolor: sig ? colors.grassSoft : 'rgba(255,255,255,0.06)',
                        border: sig ? 'none' : '1px dashed rgba(255,255,255,0.25)',
                        transition: 'all .3s ease',
                    }}
                >
                    {sig || <SportsSoccerIcon />}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        noWrap
                        sx={{
                            fontFamily: fontDisplay,
                            fontWeight: 800,
                            fontSize: 30,
                            lineHeight: 1.05,
                            textTransform: 'uppercase',
                            color: liga ? '#ffffff' : '#4f7466',
                        }}
                    >
                        {liga || 'Nombre de tu liga'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#9fc4b3' }} noWrap>
                        {nombre || 'Tu nombre'}
                    </Typography>
                </Box>
            </Stack>

            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-end"
                mt={3}
                pt={2}
                sx={{ borderTop: '1px dashed rgba(255,255,255,0.14)' }}
            >
                <Box>
                    <Typography variant="caption" sx={{ color: '#6b8f7f' }}>
                        Cédula
                    </Typography>
                    <Typography sx={{ fontFamily: fontDisplay, fontSize: 22, letterSpacing: 2 }}>
                        {cedulaVista}
                    </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#6b8f7f' }}>
                    Ecuador
                </Typography>
            </Stack>
            <EcuadorStripe height={4} sx={{ mt: 2 }} />
        </Box>
    );
}

function Paso({ estado, titulo, detalle }) {
    const hecho = estado === 'hecho';
    const activo = estado === 'activo';
    return (
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box sx={{ pt: 0.25 }}>
                {hecho ? (
                    <CheckCircleIcon sx={{ color: colors.grassSoft }} />
                ) : (
                    <RadioButtonUncheckedIcon
                        sx={{
                            color: activo ? colors.yellow : '#4f7466',
                            borderRadius: '50%',
                            animation: activo ? `${pulseGreen} 2s infinite` : 'none',
                        }}
                    />
                )}
            </Box>
            <Box>
                <Typography fontWeight={700} sx={{ color: hecho || activo ? '#f8fafc' : '#6b8f7f' }}>
                    {titulo}
                </Typography>
                <Typography variant="body2" sx={{ color: '#8fb3a3' }}>
                    {detalle}
                </Typography>
            </Box>
        </Stack>
    );
}

export default function CompletarRegistroGoogle({ email = '', name = '', via = 'google', accion = null }) {
    const esGoogle = via !== 'correo';

    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        name,
        nombre_liga: '',
        cedula: '',
        telefono: '',
    });

    const cedulaCompleta = data.cedula.length === 10;
    const cedulaOk = cedulaEcuatorianaValida(data.cedula);
    const cedulaMala = cedulaCompleta && !cedulaOk;

    const listos = [
        data.name.trim().length > 2,
        data.nombre_liga.trim().length > 2,
        cedulaOk,
    ];
    const completados = listos.filter(Boolean).length;
    const progreso = Math.round((completados / listos.length) * 100);

    const submit = (e) => {
        e.preventDefault();
        if (!cedulaOk) {
            setError('cedula', 'Esta cédula no es válida. Revisa los 10 dígitos.');
            return;
        }
        post(accion || route('registro-liga.google.completar.store'));
    };

    const inicial = (data.name || email || 'L').trim().charAt(0).toUpperCase();

    return (
        <>
            <Head title={esGoogle ? 'Completar registro con Google — Liga Manager' : 'Completar registro — Liga Manager'} />
            <FontLoader />

            <Box
                sx={{
                    minHeight: '100dvh',
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '0.95fr 1.05fr' },
                    bgcolor: colors.night,
                }}
            >
                {/* ---------- Panel izquierdo: convocatoria ---------- */}
                <PitchBackdrop sx={{ display: { xs: 'none', md: 'block' } }}>
                    <Box
                        sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            p: { md: 5, lg: 7 },
                            gap: 4,
                        }}
                    >
                        <BrandMark subtitle={false} />

                        <Stack spacing={3.5} sx={{ maxWidth: 480 }}>
                            <Box>
                                <Chip
                                    icon={
                                        esGoogle ? (
                                            <GoogleIcon sx={{ color: `${colors.grassSoft} !important` }} />
                                        ) : (
                                            <CheckCircleIcon sx={{ color: `${colors.grassSoft} !important` }} />
                                        )
                                    }
                                    label={esGoogle ? 'Cuenta de Google verificada' : 'Correo verificado'}
                                    sx={{
                                        mb: 2,
                                        fontWeight: 600,
                                        color: '#a7f3d0',
                                        bgcolor: 'rgba(16, 185, 129, 0.14)',
                                        border: '1px solid rgba(16, 185, 129, 0.35)',
                                    }}
                                />
                                <Typography
                                    sx={{
                                        fontFamily: fontDisplay,
                                        fontWeight: 800,
                                        fontSize: { md: 52, lg: 66 },
                                        lineHeight: 0.98,
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    Ya estás en la
                                    <Box component="span" sx={{ color: colors.yellow }}>
                                        {' '}
                                        convocatoria.
                                    </Box>
                                </Typography>
                                <Typography sx={{ color: '#bfd8cb', mt: 2 }}>
                                    Faltan solo tres datos para que tu liga salga a la cancha.
                                </Typography>
                            </Box>

                            <CarnetLiga liga={data.nombre_liga} nombre={data.name} cedula={data.cedula} />

                            <Stack spacing={2}>
                                <Paso
                                    estado="hecho"
                                    titulo={esGoogle ? 'Correo confirmado por Google' : 'Correo confirmado con tu código'}
                                    detalle="Sin contraseñas extra que recordar."
                                />
                                <Paso
                                    estado={completados === 3 ? 'hecho' : 'activo'}
                                    titulo="Datos de tu liga"
                                    detalle="Nombre, cédula y tu liga."
                                />
                                <Paso
                                    estado="pendiente"
                                    titulo="Wizard de configuración"
                                    detalle="Equipos, campeonato y primera fecha."
                                />
                            </Stack>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <EmojiEventsOutlinedIcon sx={{ color: colors.grassSoft }} />
                            <Typography variant="body2" sx={{ color: '#8fb3a3' }}>
                                Se crea tu espacio aislado, tu rol de Administrador Liga y tu suscripción
                                gratuita activa.
                            </Typography>
                        </Stack>
                    </Box>
                </PitchBackdrop>

                {/* ---------- Panel derecho: formulario ---------- */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 3,
                        p: { xs: 2.5, sm: 5 },
                        bgcolor: colors.paper,
                    }}
                >
                    <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%', maxWidth: 520 }}>
                        <BrandMark light={false} subtitle={false} />
                        <EcuadorStripe height={4} sx={{ mt: 2 }} />
                    </Box>

                    <Paper
                        elevation={0}
                        sx={{
                            width: '100%',
                            maxWidth: 520,
                            p: { xs: 3, sm: 4.5 },
                            borderRadius: 4,
                            border: '1px solid #dfe7e3',
                            bgcolor: '#ffffff',
                            boxShadow: '0 24px 60px -30px rgba(8, 35, 26, 0.35)',
                            animation: `${riseIn} .5s ease both`,
                        }}
                    >
                        <Stack direction="row" spacing={1.75} alignItems="center" mb={2.5}>
                            <Avatar
                                sx={{
                                    width: 48,
                                    height: 48,
                                    fontFamily: fontDisplay,
                                    fontWeight: 800,
                                    fontSize: 24,
                                    color: colors.night,
                                    bgcolor: colors.grassSoft,
                                }}
                            >
                                {inicial}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                                <Typography
                                    sx={{
                                        fontFamily: fontDisplay,
                                        fontWeight: 800,
                                        fontSize: 34,
                                        lineHeight: 1,
                                        textTransform: 'uppercase',
                                        color: colors.ink,
                                    }}
                                >
                                    Arma tu liga
                                </Typography>
                                <Typography variant="body2" color={colors.muted} noWrap title={email}>
                                    {email}
                                </Typography>
                            </Box>
                        </Stack>

                        {/* Barra de progreso: da sensación de avance */}
                        <Box sx={{ mb: 3 }}>
                            <Stack direction="row" justifyContent="space-between" mb={0.75}>
                                <Typography variant="caption" fontWeight={700} color="#0f766e">
                                    {completados === 3
                                        ? 'Alineación completa'
                                        : `Alineación: ${completados} de 3 listos`}
                                </Typography>
                                <Typography variant="caption" color={colors.muted}>
                                    {progreso}%
                                </Typography>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={progreso}
                                sx={{
                                    height: 8,
                                    borderRadius: 99,
                                    bgcolor: '#e4ece8',
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 99,
                                        background: `linear-gradient(90deg, ${colors.grass}, ${colors.lime})`,
                                        transition: 'transform .5s cubic-bezier(.2,.8,.2,1)',
                                    },
                                }}
                            />
                        </Box>

                        <Box component="form" onSubmit={submit} noValidate>
                            <Stack spacing={2.25}>
                                <TextField
                                    label="Tu nombre completo"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    error={Boolean(errors.name)}
                                    helperText={errors.name}
                                    autoComplete="name"
                                    autoFocus
                                    required
                                    fullWidth
                                    sx={fieldSx}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonOutlineIcon sx={{ color: colors.muted }} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: listos[0] ? (
                                            <InputAdornment position="end">
                                                <CheckCircleIcon sx={{ color: colors.grass }} />
                                            </InputAdornment>
                                        ) : null,
                                    }}
                                />

                                <TextField
                                    label="Nombre de la liga"
                                    value={data.nombre_liga}
                                    onChange={(e) => setData('nombre_liga', e.target.value)}
                                    error={Boolean(errors.nombre_liga)}
                                    helperText={errors.nombre_liga || 'Ej: Liga Deportiva del Norte'}
                                    required
                                    fullWidth
                                    sx={fieldSx}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SportsSoccerIcon sx={{ color: colors.muted }} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: listos[1] ? (
                                            <InputAdornment position="end">
                                                <CheckCircleIcon sx={{ color: colors.grass }} />
                                            </InputAdornment>
                                        ) : null,
                                    }}
                                />

                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                        gap: 2,
                                    }}
                                >
                                    <TextField
                                        label="Cédula ecuatoriana"
                                        value={data.cedula}
                                        onChange={(e) => {
                                            if (errors.cedula) clearErrors('cedula');
                                            setData('cedula', e.target.value.replace(/\D/g, '').slice(0, 10));
                                        }}
                                        error={Boolean(errors.cedula) || cedulaMala}
                                        helperText={
                                            errors.cedula ||
                                            (cedulaMala
                                                ? 'Revisa los dígitos de tu cédula'
                                                : cedulaOk
                                                  ? 'Cédula válida'
                                                  : `${data.cedula.length} de 10 dígitos`)
                                        }
                                        inputProps={{ inputMode: 'numeric', maxLength: 10 }}
                                        required
                                        sx={{
                                            ...fieldSx,
                                            '& .MuiFormHelperText-root': {
                                                color:
                                                    errors.cedula || cedulaMala
                                                        ? undefined
                                                        : cedulaOk
                                                          ? '#0f766e'
                                                          : colors.muted,
                                            },
                                        }}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <BadgeOutlinedIcon sx={{ color: colors.muted }} />
                                                </InputAdornment>
                                            ),
                                            endAdornment: cedulaOk ? (
                                                <InputAdornment position="end">
                                                    <CheckCircleIcon sx={{ color: colors.grass }} />
                                                </InputAdornment>
                                            ) : null,
                                        }}
                                    />

                                    <TextField
                                        label="Celular (opcional)"
                                        value={data.telefono}
                                        onChange={(e) =>
                                            setData('telefono', e.target.value.replace(/[^\d+]/g, '').slice(0, 13))
                                        }
                                        error={Boolean(errors.telefono)}
                                        helperText={errors.telefono || 'Ej: 0991234567'}
                                        inputProps={{ inputMode: 'tel' }}
                                        autoComplete="tel"
                                        sx={fieldSx}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <PhoneAndroidOutlinedIcon sx={{ color: colors.muted }} />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Box>

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={processing}
                                    endIcon={
                                        processing ? (
                                            <SportsSoccerIcon
                                                sx={{
                                                    animation: 'spin 0.9s linear infinite',
                                                    '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
                                                }}
                                            />
                                        ) : (
                                            <ArrowForwardIcon
                                                className="arrow"
                                                sx={{ transition: 'transform .2s ease' }}
                                            />
                                        )
                                    }
                                    sx={{
                                        mt: 0.5,
                                        py: 1.5,
                                        borderRadius: 2.5,
                                        fontWeight: 800,
                                        fontSize: 16,
                                        textTransform: 'none',
                                        color: '#ffffff',
                                        background: 'linear-gradient(135deg, #0f766e 0%, #065f46 100%)',
                                        boxShadow: '0 12px 26px -12px rgba(6, 95, 70, 0.8)',
                                        transition: 'transform .15s ease, box-shadow .2s ease',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #115e59 0%, #064e3b 100%)',
                                            '& .arrow': { transform: 'translateX(4px)' },
                                        },
                                        '&:active': { transform: 'scale(0.985)' },
                                        '&.Mui-disabled': { color: 'rgba(255,255,255,0.8)', opacity: 0.85 },
                                    }}
                                >
                                    {processing ? 'Preparando tu cancha...' : 'Crear mi liga y salir a jugar'}
                                </Button>

                                <Typography variant="caption" color={colors.muted} textAlign="center">
                                    Plan Gratis activo desde el primer minuto. No pedimos tarjeta.
                                </Typography>
                            </Stack>
                        </Box>

                        <Typography variant="body2" color={colors.muted} textAlign="center" mt={3}>
                            {esGoogle ? '¿Te equivocaste de cuenta?' : '¿Quieres usar otro correo?'}{' '}
                            <Typography
                                component={Link}
                                href={route('registro-liga.create')}
                                variant="body2"
                                sx={{
                                    color: colors.ink,
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                            >
                                Volver al registro
                            </Typography>
                        </Typography>
                    </Paper>
                </Box>
            </Box>
        </>
    );
}