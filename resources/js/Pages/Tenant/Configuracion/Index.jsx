import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';

import {
    TextField,
    Button,
    Chip,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
} from '@mui/material';

import {
    ContentCopy as ContentCopyIcon,
    Check as CheckIcon,
    OpenInNew as OpenInNewIcon,
    Business as BusinessIcon,
    LockOutlined as LockOutlinedIcon,
    Public as PublicIcon,
    PhotoCamera as PhotoCameraIcon,
    QrCode2 as QrCode2Icon,
    Download as DownloadIcon,
    Close as CloseIcon,
    // [MVP 2] Descomentar iconos cuando habilites PDF y colores:
    // PictureAsPdf as PictureAsPdfIcon,
    // PaletteOutlined as PaletteOutlinedIcon,
} from '@mui/icons-material';

export default function Index({ tenant }) {
    const [copiadoSlug, setCopiadoSlug] = useState(false);
    const [modalQrAbierto, setModalQrAbierto] = useState(false);
    const [previewLogo, setPreviewLogo] = useState(
        tenant.logo ? `/storage/${tenant.logo}` : null
    );

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const urlPublicaSlug = `${origin}/ligas/${tenant.slug}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data=${encodeURIComponent(urlPublicaSlug)}`;

    const { data, setData, post, processing, errors } = useForm({
        // MVP 1
        telefono: tenant.telefono || '',
        logo: null,
        color_principal: tenant.color_principal || '#4f46e5',

        // [MVP 2 - DESCOMENTAR AL HABILITAR PERSONALIZACIÓN AVANZADA]
        // color_primario: tenant.color_primario || '#1e1b4b',
        // color_secundario: tenant.color_secundario || '#10b981',
        // reglamento_pdf: null,
        // facebook_url: tenant.facebook_url || '',
        // instagram_url: tenant.instagram_url || '',
        // tiktok_url: tenant.tiktok_url || '',
    });

    const copiarEnlace = async (texto) => {
        try {
            await navigator.clipboard.writeText(texto);
            setCopiadoSlug(true);
            setTimeout(() => setCopiadoSlug(false), 2500);
        } catch {
            const input = document.createElement('input');
            input.value = texto;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            setCopiadoSlug(true);
            setTimeout(() => setCopiadoSlug(false), 2500);
        }
    };

    const descargarQr = async () => {
        try {
            const res = await fetch(qrUrl);
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `qr-${tenant.slug || 'liga'}.png`;
            link.click();
            URL.revokeObjectURL(blobUrl);
        } catch {
            window.open(qrUrl, '_blank', 'noopener,noreferrer');
        }
    };

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('logo', file);
        setPreviewLogo(URL.createObjectURL(file));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('tenant.configuracion.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const ubicacion = [tenant.canton || tenant.ciudad, tenant.provincia]
        .filter(Boolean)
        .join(', ');

    return (
        <TenantLayout header="Configuración de la Liga">
            <Head title="Configuración de la Liga" />

            <div className="max-w-5xl mx-auto space-y-6">
                {/* 1. ACCESO DIRECTO AL PORTAL PÚBLICO */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-md border border-slate-800">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
                                <PublicIcon />
                            </div>
                            <div>
                                <h2 className="text-lg font-extrabold tracking-tight">
                                    Portal Público de Resultados
                                </h2>
                                <p className="text-xs text-slate-300">
                                    Comparte este enlace o QR con equipos, jugadores y aficionados para consultar tablas, partidos en vivo y goleadores.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => setModalQrAbierto(true)}
                                className="inline-flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
                            >
                                <QrCode2Icon sx={{ fontSize: 17 }} />
                                <span>QR de la Liga</span>
                            </button>

                            <a
                                href={urlPublicaSlug}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
                            >
                                <span>Abrir Portal Público</span>
                                <OpenInNewIcon sx={{ fontSize: 16 }} />
                            </a>
                        </div>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-700/80 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                                Enlace directo (Slug: /ligas/{tenant.slug})
                            </span>
                            <code className="text-sm text-indigo-300 font-mono truncate block mt-0.5">
                                {urlPublicaSlug}
                            </code>
                        </div>

                        <Button
                            variant="contained"
                            size="small"
                            color={copiadoSlug ? 'success' : 'primary'}
                            startIcon={copiadoSlug ? <CheckIcon /> : <ContentCopyIcon />}
                            onClick={() => copiarEnlace(urlPublicaSlug)}
                            sx={{ shrink: 0, borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
                        >
                            {copiadoSlug ? '¡Enlace Copiado!' : 'Copiar Enlace'}
                        </Button>
                    </div>
                </div>

                {/* 2. DATOS MAESTROS DE CONTRATO (SOLO LECTURA) */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2 text-slate-800 font-bold">
                            <BusinessIcon className="text-indigo-600" />
                            <span>Datos Institucionales Registrados</span>
                        </div>
                        <Chip
                            icon={<LockOutlinedIcon sx={{ fontSize: 14 }} />}
                            label="Solo lectura • Administrado por soporte"
                            size="small"
                            variant="outlined"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Nombre de la Organización</span>
                            <span className="font-bold text-slate-800">{tenant.nombre}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Representante / Administrador</span>
                            <span className="font-bold text-slate-800">{tenant.administrador || 'No registrado'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Cédula / RUC</span>
                            <span className="font-bold text-slate-800">{tenant.cedula || 'No registrado'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Correo Oficial de Cuenta</span>
                            <span className="font-bold text-slate-800 truncate block">{tenant.email || 'No registrado'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Ubicación (Provincia / Cantón)</span>
                            <span className="font-bold text-slate-800">{ubicacion || 'No registrada'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="text-xs text-slate-400 block">Identificador URL (Slug)</span>
                            <span className="font-mono font-semibold text-indigo-600">{tenant.slug}</span>
                        </div>
                    </div>
                </div>

                {/* 3. IDENTIDAD Y CONTACTO PÚBLICO (EDITABLE POR EL CLIENTE) */}
                <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="font-bold text-slate-800 text-base">
                            Logotipo y Contacto Público
                        </h3>
                        <p className="text-xs text-slate-500">
                            Estos datos se muestran públicamente en el encabezado y pie de página de tu portal.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                        {previewLogo ? (
                            <img
                                src={previewLogo}
                                alt={tenant.nombre}
                                className="w-20 h-20 rounded-full object-cover border border-slate-200 bg-slate-50 shrink-0"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-black text-2xl shrink-0">
                                {tenant.nombre?.charAt(0)}
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <Button
                                component="label"
                                variant="outlined"
                                size="small"
                                startIcon={<PhotoCameraIcon />}
                            >
                                Cambiar Logotipo
                                <input
                                    type="file"
                                    hidden
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={handleLogoChange}
                                />
                            </Button>
                            <p className="text-xs text-slate-400">
                                PNG, JPG o WEBP. Máximo 2 MB.
                            </p>
                            {errors.logo && <p className="text-xs text-red-600">{errors.logo}</p>}
                        </div>
                    </div>

                    <div className="max-w-md">
                        <TextField
                            label="Teléfono / WhatsApp de Contacto Público"
                            placeholder="Ej: 0991234567"
                            fullWidth
                            size="small"
                            value={data.telefono}
                            onChange={(e) => setData('telefono', e.target.value)}
                            error={Boolean(errors.telefono)}
                            helperText={errors.telefono}
                        />
                    </div>

                    <div className="max-w-md space-y-2">
                        <label className="text-xs font-semibold text-slate-600 block">
                            Color de tu página pública
                        </label>
                        <div className="flex items-center gap-3">
                            <input
                                type="color"
                                value={data.color_principal}
                                onChange={(e) => setData('color_principal', e.target.value)}
                                className="h-10 w-14 rounded-lg border border-slate-300 p-1 cursor-pointer"
                            />
                            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700">
                                {data.color_principal}
                            </span>
                            <span
                                className="h-6 flex-1 rounded-full"
                                style={{ backgroundColor: data.color_principal }}
                            />
                        </div>
                        <p className="text-xs text-slate-400">
                            Se usa en el encabezado y la portada de tu portal público.
                        </p>
                        {errors.color_principal && (
                            <p className="text-xs text-red-600">{errors.color_principal}</p>
                        )}
                    </div>

                    {/* =====================================================================
                        [MVP 2 - SECCIÓN PREPARADA PARA BRANDING, REGLAMENTO PDF Y REDES]
                        Descomenta este bloque cuando ejecutes la migración del MVP 2:
                       =====================================================================
                    <div className="pt-4 border-t border-slate-100 space-y-4">
                        <h4 className="font-bold text-slate-800 text-sm">
                            Personalización del Portal, Reglamento y Redes Sociales
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-600 block mb-1">
                                    Color Primario del Portal
                                </label>
                                <input
                                    type="color"
                                    value={data.color_primario}
                                    onChange={(e) => setData('color_primario', e.target.value)}
                                    className="h-10 w-20 rounded border border-slate-300 cursor-pointer"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-600 block mb-1">
                                    Color Secundario / Acento
                                </label>
                                <input
                                    type="color"
                                    value={data.color_secundario}
                                    onChange={(e) => setData('color_secundario', e.target.value)}
                                    className="h-10 w-20 rounded border border-slate-300 cursor-pointer"
                                />
                            </div>
                        </div>

                        <div>
                            <Button
                                component="label"
                                variant="outlined"
                                size="small"
                                startIcon={<PictureAsPdfIcon />}
                            >
                                Subir Reglamento Oficial (PDF)
                                <input
                                    type="file"
                                    hidden
                                    accept="application/pdf"
                                    onChange={(e) => setData('reglamento_pdf', e.target.files?.[0] || null)}
                                />
                            </Button>
                            {tenant.reglamento_pdf && (
                                <a
                                    href={`/storage/${tenant.reglamento_pdf}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ml-3 text-xs font-semibold text-indigo-600 hover:underline"
                                >
                                    Ver reglamento actual
                                </a>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <TextField
                                label="Facebook URL"
                                size="small"
                                fullWidth
                                value={data.facebook_url}
                                onChange={(e) => setData('facebook_url', e.target.value)}
                            />
                            <TextField
                                label="Instagram URL"
                                size="small"
                                fullWidth
                                value={data.instagram_url}
                                onChange={(e) => setData('instagram_url', e.target.value)}
                            />
                            <TextField
                                label="TikTok URL"
                                size="small"
                                fullWidth
                                value={data.tiktok_url}
                                onChange={(e) => setData('tiktok_url', e.target.value)}
                            />
                        </div>
                    </div>
                    ===================================================================== */}

                    <Alert severity="info" sx={{ fontSize: '0.8rem' }}>
                        Próximamente podrás personalizar los colores de tu portal, subir el reglamento oficial en PDF y conectar tus redes sociales desde esta misma pantalla.
                    </Alert>

                    <div className="flex justify-end">
                        <Button type="submit" variant="contained" disabled={processing}>
                            {processing ? 'Guardando...' : 'Guardar Configuración'}
                        </Button>
                    </div>
                </form>
            </div>

            <Dialog open={modalQrAbierto} onClose={() => setModalQrAbierto(false)} maxWidth="xs" fullWidth>
                <DialogTitle className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-base">
                        QR de {tenant.nombre}
                    </span>
                    <IconButton size="small" onClick={() => setModalQrAbierto(false)}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent className="flex flex-col items-center text-center gap-3 py-4">
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
                        <img
                            src={qrUrl}
                            alt={`Código QR de ${tenant.nombre}`}
                            className="w-56 h-56 object-contain"
                        />
                    </div>
                    <p className="text-xs text-slate-500 break-all">{urlPublicaSlug}</p>
                </DialogContent>
                <DialogActions className="px-4 pb-4 flex-col sm:flex-row gap-2">
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={descargarQr}
                        sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                        Descargar PNG
                    </Button>
                    <Button
                        fullWidth
                        variant="contained"
                        startIcon={copiadoSlug ? <CheckIcon /> : <ContentCopyIcon />}
                        onClick={() => copiarEnlace(urlPublicaSlug)}
                        sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                        {copiadoSlug ? '¡Copiado!' : 'Copiar Enlace'}
                    </Button>
                </DialogActions>
            </Dialog>
        </TenantLayout>
    );
}

