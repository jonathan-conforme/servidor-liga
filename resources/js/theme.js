import { createTheme } from '@mui/material/styles';

/**
 * Tema único de Material UI para toda la aplicación.
 *
 * Hace que los ~28 módulos que ya usan MUI hereden la misma identidad visual
 * que el layout (Tailwind: slate + indigo, tipografía Figtree, esquinas
 * redondeadas) sin tocar cada página.
 */
const fuente = ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'].join(',');

const theme = createTheme({
    palette: {
        primary: { main: '#4f46e5', light: '#818cf8', dark: '#4338ca', contrastText: '#ffffff' },
        secondary: { main: '#475569' },
        success: { main: '#059669' },
        warning: { main: '#d97706' },
        error: { main: '#dc2626' },
        info: { main: '#0284c7' },
        text: { primary: '#0f172a', secondary: '#64748b' },
        divider: '#e2e8f0',
        background: { default: '#f8fafc', paper: '#ffffff' },
    },
    shape: { borderRadius: 12 },
    typography: {
        fontFamily: fuente,
        button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
        h6: { fontWeight: 700 },
    },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { borderRadius: 10, paddingInline: 16 },
            },
        },
        MuiIconButton: {
            styleOverrides: { root: { borderRadius: 10 } },
        },
        MuiDialog: {
            styleOverrides: {
                paper: { borderRadius: 16, boxShadow: '0 20px 50px -12px rgb(15 23 42 / 0.25)' },
                container: { backdropFilter: 'blur(2px)' },
            },
        },
        MuiDialogTitle: {
            styleOverrides: { root: { fontWeight: 700, fontSize: '1.125rem', paddingBottom: 8 } },
        },
        MuiDialogActions: {
            styleOverrides: { root: { padding: '12px 24px 20px' } },
        },
        MuiTextField: {
            defaultProps: { variant: 'outlined' },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    backgroundColor: '#ffffff',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#94a3b8' },
                },
            },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: { backgroundColor: '#0f172a', fontSize: 12, borderRadius: 8, padding: '6px 10px' },
            },
        },
        MuiPaginationItem: {
            styleOverrides: { root: { fontWeight: 600, borderRadius: 10 } },
        },
        MuiAvatar: {
            styleOverrides: { root: { fontWeight: 700 } },
        },
        MuiAlert: {
            styleOverrides: { root: { borderRadius: 12 } },
        },
    },
});

export default theme;
