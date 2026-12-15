import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import {
    Avatar,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Pagination,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

const OPCIONES_POSICION = [
    { value: 'Campeón', label: 'Campeón', iconColor: '#d97706', esTrofeo: true },
    { value: 'Vicecampeón', label: 'Vicecampeón', iconColor: '#64748b', esTrofeo: false },
    { value: 'Tercer Lugar', label: 'Tercer Lugar', iconColor: '#c2410c', esTrofeo: false },
    { value: 'Cuarto Lugar', label: 'Cuarto Lugar', iconColor: '#475569', esTrofeo: false },
];

const normalizarPosicion = (pos = '') => {
    const lower = pos.toLowerCase();
    if (lower.includes('vice') || lower.includes('sub') || lower.includes('2')) return 'Vicecampeón';
    if (lower.includes('tercer') || lower.includes('3')) return 'Tercer Lugar';
    if (lower.includes('cuarto') || lower.includes('4')) return 'Cuarto Lugar';
    return 'Campeón';
};

const getChipStyle = (pos = '') => {
    const lower = pos.toLowerCase();
    if (lower.includes('vice') || lower.includes('sub') || lower.includes('2')) {
        return { bgcolor: '#e2e8f0', color: '#1e293b', esTrofeo: false };
    }
    if (lower.includes('tercer') || lower.includes('3')) {
        return { bgcolor: '#ffedd5', color: '#9a3412', esTrofeo: false };
    }
    if (lower.includes('cuarto') || lower.includes('4')) {
        return { bgcolor: '#f1f5f9', color: '#475569', esTrofeo: false };
    }
    return { bgcolor: '#fef3c7', color: '#92400e', esTrofeo: true };
};

export default function Index({ campeones, torneos = [], categorias = [], equipos = [] }) {
    const [openModal, setOpenModal] = useState(false);
    const [editando, setEditando] = useState(null);
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        torneo_id: '',
        categoria_id: '',
        equipo_id: '',
        posicion: 'Campeón',
        foto_premiacion: null,
    });

    const abrirCrear = () => {
        setEditando(null);
        setPreview(null);
        clearErrors();
        reset();
        setData('posicion', 'Campeón');
        setOpenModal(true);
    };

    const abrirEditar = (campeon) => {
        setEditando(campeon);
        setPreview(campeon.foto_premiacion ? `/storage/${campeon.foto_premiacion}` : null);
        clearErrors();
        setData({
            torneo_id: campeon.torneo_id ?? '',
            categoria_id: campeon.categoria_id ?? '',
            equipo_id: campeon.equipo_id ?? '',
            posicion: normalizarPosicion(campeon.posicion),
            foto_premiacion: null,
        });
        setOpenModal(true);
    };

    const cerrarModal = () => {
        setOpenModal(false);
        setEditando(null);
        setPreview(null);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('foto_premiacion', file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editando) {
            router.post(
                route('tenant.campeones.update', editando.id),
                { ...data, _method: 'PUT' },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            post(route('tenant.campeones.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const handleEliminar = (campeon) => {
        if (confirm(`¿Eliminar el registro de ${campeon.equipo?.nombre} (${campeon.posicion})?`)) {
            router.delete(route('tenant.campeones.destroy', campeon.id), { preserveScroll: true });
        }
    };

    return (
        <TenantLayout>
            <Head title="Cuadro de Honor - Campeones" />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Cuadro de Honor (Campeones)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Registra los campeones, vicecampeones y premiaciones históricas por torneo y categoría.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Registrar Reconocimiento
                </Button>
            </Stack>

            <TableContainer component={Paper} elevation={1}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Posición</TableCell>
                            <TableCell>Equipo</TableCell>
                            <TableCell>Torneo</TableCell>
                            <TableCell>Categoría</TableCell>
                            <TableCell>Premiación</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {campeones.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No hay registros en el cuadro de honor aún.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            campeones.data.map((item) => {
                                const chipStyle = getChipStyle(item.posicion);
                                const IconoChip = chipStyle.esTrofeo ? EmojiEventsIcon : MilitaryTechIcon;

                                return (
                                    <TableRow key={item.id} hover>
                                        <TableCell>
                                            <Chip
                                                icon={<IconoChip sx={{ color: `${chipStyle.color} !important` }} />}
                                                label={item.posicion}
                                                size="small"
                                                sx={{
                                                    fontWeight: 700,
                                                    bgcolor: chipStyle.bgcolor,
                                                    color: chipStyle.color,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <Avatar
                                                    src={item.equipo?.escudo ? `/storage/${item.equipo.escudo}` : undefined}
                                                    sx={{ width: 34, height: 34 }}
                                                >
                                                    {item.equipo?.nombre?.charAt(0)}
                                                </Avatar>
                                                <Typography fontWeight={600}>{item.equipo?.nombre}</Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>{item.torneo?.nombre}</TableCell>
                                        <TableCell>{item.categoria?.nombre}</TableCell>
                                        <TableCell>
                                            {item.foto_premiacion ? (
                                                <Avatar
                                                    variant="rounded"
                                                    src={`/storage/${item.foto_premiacion}`}
                                                    sx={{ width: 56, height: 38 }}
                                                />
                                            ) : (
                                                <Typography variant="caption" color="text.disabled">Sin foto</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Editar">
                                                <IconButton size="small" color="primary" onClick={() => abrirEditar(item)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Eliminar">
                                                <IconButton size="small" color="error" onClick={() => handleEliminar(item)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {campeones.last_page > 1 && (
                <Stack alignItems="center" mt={3}>
                    <Pagination
                        count={campeones.last_page}
                        page={campeones.current_page}
                        onChange={(_, page) => router.get(route('tenant.campeones.index'), { page }, { preserveState: true })}
                        color="primary"
                    />
                </Stack>
            )}

            <Dialog open={openModal} onClose={cerrarModal} maxWidth="sm" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>{editando ? 'Editar Registro del Cuadro de Honor' : 'Registrar en Cuadro de Honor'}</DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} mt={0.5}>
                            <TextField
                                select
                                label="Torneo"
                                value={data.torneo_id}
                                onChange={(e) => setData('torneo_id', e.target.value)}
                                error={!!errors.torneo_id}
                                helperText={errors.torneo_id}
                                fullWidth
                                required
                            >
                                {torneos.map((t) => (
                                    <MenuItem key={t.id} value={t.id}>{t.nombre}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                label="Categoría"
                                value={data.categoria_id}
                                onChange={(e) => setData('categoria_id', e.target.value)}
                                error={!!errors.categoria_id}
                                helperText={errors.categoria_id}
                                fullWidth
                                required
                            >
                                {categorias.map((c) => (
                                    <MenuItem key={c.id} value={c.id}>{c.nombre}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                label="Equipo"
                                value={data.equipo_id}
                                onChange={(e) => setData('equipo_id', e.target.value)}
                                error={!!errors.equipo_id}
                                helperText={errors.equipo_id}
                                fullWidth
                                required
                            >
                                {equipos.map((eq) => (
                                    <MenuItem key={eq.id} value={eq.id}>{eq.nombre}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                label="Posición / Título"
                                value={data.posicion}
                                onChange={(e) => setData('posicion', e.target.value)}
                                error={!!errors.posicion}
                                helperText={errors.posicion}
                                fullWidth
                                required
                            >
                                {OPCIONES_POSICION.map((op) => {
                                    const IconoOpcion = op.esTrofeo ? EmojiEventsIcon : MilitaryTechIcon;
                                    return (
                                        <MenuItem key={op.value} value={op.value}>
                                            <Stack direction="row" spacing={1.2} alignItems="center">
                                                <IconoOpcion fontSize="small" sx={{ color: op.iconColor }} />
                                                <span>{op.label}</span>
                                            </Stack>
                                        </MenuItem>
                                    );
                                })}
                            </TextField>

                            <Box>
                                <Button component="label" variant="outlined" startIcon={<PhotoCameraIcon />}>
                                    {preview ? 'Cambiar foto de premiación' : 'Subir foto de premiación'}
                                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                                </Button>
                                {errors.foto_premiacion && (
                                    <Typography variant="caption" color="error" display="block" mt={0.5}>
                                        {errors.foto_premiacion}
                                    </Typography>
                                )}
                                {preview && (
                                    <Box mt={1.5}>
                                        <img
                                            src={preview}
                                            alt="Vista previa"
                                            style={{ maxHeight: 160, borderRadius: 8, objectFit: 'cover' }}
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, py: 2 }}>
                        <Button onClick={cerrarModal} color="inherit">Cancelar</Button>
                        <Button type="submit" variant="contained" disabled={processing}>
                            {editando ? 'Guardar Cambios' : 'Registrar'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </TenantLayout>
    );
}
