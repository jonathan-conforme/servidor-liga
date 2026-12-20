import { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Collapse,
    Divider,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import GoogleIcon from '@mui/icons-material/Google';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import KeyboardCapslockIcon from '@mui/icons-material/KeyboardCapslock';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import {
    BrandMark,
    EcuadorStripe,
    FontLoader,
    LiveScoreboard,
    PitchBackdrop,
    cedulaEcuatorianaValida,
    colors,
    fieldSx,
    fontDisplay,
    riseIn,
} from '@/Components/Auth/FootballAuthKit';

const ALINEACION = [
    { n: 1, t: 'Tablas, goleadores y fixture', d: 'Se actualizan solos con cada planilla.' },
    { n: 2, t: 'Panel en vivo con alertas push', d: 'Tu liga y tus equipos, al instante.' },
    { n: 3, t: 'Portal público para la hinchada', d: 'Sin registro y listo para compartir.' },
];

function saludo() {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
}

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);
    const [capsOn, setCapsOn] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        cedula: '',
        password: '',
        remember: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    // Detecta si el usuario escribe cédula (solo dígitos) o correo
    const tipo = useMemo(() => {
        const v = data.cedula.trim();
        if (!v) return 'vacio';
        if (/^\d+$/.test(v)) return 'cedula';
        return 'correo';
    }, [data.cedula]);

    const cedulaOk = tipo === 'cedula' && cedulaEcuatorianaValida(data.cedula.trim());

    const helper =
        errors.cedula ||
        (tipo === 'cedula'
            ? data.cedula.length === 10
                ? cedulaOk
                    ? 'Cédula válida'
                    : 'Revisa los dígitos de tu cédula'
                : `${data.cedula.length} de 10 dígitos`
            : tipo === 'correo'
              ? 'Entrarás con tu correo registrado'
              : 'Cédula de 10 dígitos o correo electrónico');

    const onCedulaChange = (e) => {
        const v = e.target.value;
        // Si es solo números, limitamos a 10 dígitos
        if (/^\d*$/.test(v)) setData('cedula', v.slice(0, 10));
        else setData('cedula', v);
    };

    const leadIcon =
        tipo === 'correo' ? (
            <AlternateEmailIcon sx={{ color: colors.muted }} />
        ) : (
            <BadgeOutlinedIcon sx={{ color: tipo === 'cedula' ? '#0f766e' : colors.muted }} />
        );

    return (
        <>
            <Head title="Iniciar sesión — Liga Manager" />
            <FontLoader />

            <Box
                sx={{
                    minHeight: '100dvh',
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
                    bgcolor: colors.night,
                }}
            >
                {/* ---------- Panel izquierdo: ambiente de estadio ---------- */}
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
                        <BrandMark />

                        <Box sx={{ maxWidth: 500 }}>
                            <Typography
                                sx={{
                                    fontFamily: fontDisplay,
                                    fontWeight: 800,
                                    fontSize: { md: 56, lg: 72 },
                                    lineHeight: 0.98,
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.4,
                                    mb: 2.5,
                                }}
                            >
                                Tu liga juega
                                <Box component="span" sx={{ color: colors.yellow }}>
                                    {' '}
                                    todos los días.
                                </Box>
                            </Typography>
                            <Typography sx={{ color: '#bfd8cb', fontSize: 17, mb: 4, maxWidth: 440 }}>
                                Torneos, planillas y transmisiones en un solo lugar, con los datos de cada
                                liga completamente aislados.
                            </Typography>

                            <LiveScoreboard />

                            <Stack spacing={1.75} mt={4}>
                                {ALINEACION.map((item) => (
                                    <Stack key={item.n} direction="row" spacing={1.75} alignItems="center">
                                        <Box
                                            sx={{
                                                width: 34,
                                                height: 34,
                                                flexShrink: 0,
                                                borderRadius: '50%',
                                                display: 'grid',
                                                placeItems: 'center',
                                                fontFamily: fontDisplay,
                                                fontWeight: 800,
                                                fontSize: 18,
                                                color: colors.night,
                                                bgcolor: colors.grassSoft,
                                            }}
                                        >
                                            {item.n}
                                        </Box>
                                        <Box>
                                            <Typography fontWeight={600} sx={{ lineHeight: 1.2 }}>
                                                {item.t}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#8fb3a3' }}>
                                                {item.d}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                ))}
                            </Stack>
                        </Box>

                        <Box>
                            <EcuadorStripe height={5} sx={{ mb: 1.5, maxWidth: 220 }} />
                            <Typography variant="caption" sx={{ color: '#6b8f7f' }}>
                                © {new Date().getFullYear()} Liga Manager · Hecho en Ecuador para el fútbol
                                de barrio, parroquia y cantón
                            </Typography>
                        </Box>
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
                    {/* Cabecera móvil */}
                    <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%', maxWidth: 440 }}>
                        <BrandMark light={false} subtitle={false} />
                        <EcuadorStripe height={4} sx={{ mt: 2 }} />
                    </Box>

                    <Paper
                        elevation={0}
                        sx={{
                            width: '100%',
                            maxWidth: 440,
                            p: { xs: 3, sm: 4.5 },
                            borderRadius: 4,
                            border: '1px solid #dfe7e3',
                            bgcolor: '#ffffff',
                            boxShadow: '0 24px 60px -30px rgba(8, 35, 26, 0.35)',
                            animation: `${riseIn} .5s ease both`,
                        }}
                    >
                        <Stack spacing={0.75} mb={3}>
                            <Typography variant="body2" sx={{ color: '#0f766e', fontWeight: 700 }}>
                                {saludo()}, míster
                            </Typography>
                            <Typography
                                sx={{
                                    fontFamily: fontDisplay,
                                    fontWeight: 800,
                                    fontSize: 40,
                                    lineHeight: 1,
                                    textTransform: 'uppercase',
                                    color: colors.ink,
                                }}
                            >
                                Entra a la cancha
                            </Typography>
                            <Typography variant="body2" color={colors.muted}>
                                Retoma tu jornada donde la dejaste.
                            </Typography>
                        </Stack>

                        {status && (
                            <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                                {status}
                            </Alert>
                        )}

                        {/* Google primero: es el camino con menos fricción */}
                        <Button
                            component="a"
                            href={route('auth.google')}
                            variant="outlined"
                            size="large"
                            fullWidth
                            startIcon={<GoogleIcon />}
                            sx={{
                                py: 1.3,
                                borderRadius: 2.5,
                                fontWeight: 700,
                                textTransform: 'none',
                                borderColor: '#cfd9d4',
                                color: colors.ink,
                                bgcolor: '#ffffff',
                                transition: 'all .2s ease',
                                '&:hover': {
                                    borderColor: colors.grass,
                                    bgcolor: '#f0fdf8',
                                    transform: 'translateY(-1px)',
                                },
                            }}
                        >
                            Continuar con Google
                        </Button>

                        <Divider sx={{ my: 2.5 }}>
                            <Typography variant="caption" color={colors.muted}>
                                o con tu cédula o correo
                            </Typography>
                        </Divider>

                        <Box component="form" onSubmit={submit} noValidate>
                            <Stack spacing={2.25}>
                                <TextField
                                    label="Cédula o correo"
                                    name="cedula"
                                    value={data.cedula}
                                    onChange={onCedulaChange}
                                    error={Boolean(errors.cedula)}
                                    helperText={helper}
                                    autoComplete="username"
                                    inputProps={{
                                        inputMode: tipo === 'cedula' || tipo === 'vacio' ? 'text' : 'email',
                                        autoCapitalize: 'none',
                                        spellCheck: false,
                                    }}
                                    autoFocus
                                    fullWidth
                                    required
                                    sx={{
                                        ...fieldSx,
                                        '& .MuiFormHelperText-root': {
                                            color: errors.cedula
                                                ? undefined
                                                : cedulaOk
                                                  ? '#0f766e'
                                                  : colors.muted,
                                            fontWeight: cedulaOk ? 600 : 400,
                                        },
                                    }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">{leadIcon}</InputAdornment>
                                        ),
                                        endAdornment: cedulaOk ? (
                                            <InputAdornment position="end">
                                                <CheckCircleIcon sx={{ color: colors.grass }} />
                                            </InputAdornment>
                                        ) : null,
                                    }}
                                />

                                <Box>
                                    <TextField
                                        label="Contraseña"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        onKeyUp={(e) =>
                                            setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))
                                        }
                                        onKeyDown={(e) =>
                                            setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))
                                        }
                                        onBlur={() => setCapsOn(false)}
                                        error={Boolean(errors.password)}
                                        helperText={errors.password}
                                        autoComplete="current-password"
                                        fullWidth
                                        required
                                        sx={fieldSx}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <LockOutlinedIcon sx={{ color: colors.muted }} />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        aria-label={
                                                            showPassword
                                                                ? 'Ocultar contraseña'
                                                                : 'Mostrar contraseña'
                                                        }
                                                        onClick={() => setShowPassword((p) => !p)}
                                                        edge="end"
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <Collapse in={capsOn}>
                                        <Stack
                                            direction="row"
                                            spacing={0.75}
                                            alignItems="center"
                                            sx={{ mt: 0.75, color: '#b45309' }}
                                        >
                                            <KeyboardCapslockIcon sx={{ fontSize: 18 }} />
                                            <Typography variant="caption" fontWeight={600}>
                                                Tienes las mayúsculas activadas
                                            </Typography>
                                        </Stack>
                                    </Collapse>
                                </Box>

                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    flexWrap="wrap"
                                    gap={1}
                                >
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={data.remember}
                                                onChange={(e) => setData('remember', e.target.checked)}
                                                size="small"
                                                sx={{
                                                    '&.Mui-checked': { color: '#0f766e' },
                                                }}
                                            />
                                        }
                                        label={<Typography variant="body2">Mantener sesión</Typography>}
                                    />

                                    {canResetPassword && (
                                        <Typography
                                            component={Link}
                                            href={route('password.request')}
                                            variant="body2"
                                            sx={{
                                                color: '#0f766e',
                                                fontWeight: 600,
                                                textDecoration: 'none',
                                                '&:hover': { textDecoration: 'underline' },
                                            }}
                                        >
                                            ¿Olvidaste tu contraseña?
                                        </Typography>
                                    )}
                                </Stack>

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
                                                    '@keyframes spin': {
                                                        to: { transform: 'rotate(360deg)' },
                                                    },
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
                                        py: 1.5,
                                        borderRadius: 2.5,
                                        fontWeight: 800,
                                        fontSize: 16,
                                        textTransform: 'none',
                                        color: '#ffffff',
                                        background: `linear-gradient(135deg, #0f766e 0%, #065f46 100%)`,
                                        boxShadow: '0 12px 26px -12px rgba(6, 95, 70, 0.8)',
                                        transition: 'transform .15s ease, box-shadow .2s ease',
                                        '&:hover': {
                                            background: `linear-gradient(135deg, #115e59 0%, #064e3b 100%)`,
                                            boxShadow: '0 16px 30px -12px rgba(6, 95, 70, 0.9)',
                                            '& .arrow': { transform: 'translateX(4px)' },
                                        },
                                        '&:active': { transform: 'scale(0.985)' },
                                        '&.Mui-disabled': { color: 'rgba(255,255,255,0.8)', opacity: 0.85 },
                                    }}
                                >
                                    {processing ? 'Calentando motores...' : 'Entrar a mi liga'}
                                </Button>
                            </Stack>
                        </Box>

                        <Box
                            sx={{
                                mt: 3,
                                p: 2,
                                borderRadius: 2.5,
                                bgcolor: '#f1f8f5',
                                border: '1px dashed #b7d8c9',
                                textAlign: 'center',
                            }}
                        >
                            <Typography variant="body2" color={colors.muted}>
                                ¿Aún no tienes liga?{' '}
                                <Typography
                                    component={Link}
                                    href={route('registro-liga.create')}
                                    variant="body2"
                                    sx={{
                                        color: '#0f766e',
                                        fontWeight: 800,
                                        textDecoration: 'none',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                >
                                    Crea la tuya gratis
                                </Typography>
                            </Typography>
                            <Typography variant="caption" color={colors.muted}>
                                Plan Gratis, sin tarjeta y listo en un minuto.
                            </Typography>
                        </Box>
                    </Paper>
                </Box>
            </Box>
        </>
    );
}