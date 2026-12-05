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
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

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
            posicion: campeon.posicion ?? 'Campeón',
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
                        Registra los campeones, subcampeones y premiaciones históricas por torneo y categoría.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Registrar Campeón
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
                                    <Typography color="text.secondary">No hay campeones registrados aún.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            campeones.data.map((item) => (
                                <TableRow key={item.id} hover>
                                    <TableCell>
                                        <Chip
                                            icon={<EmojiEventsIcon />}
                                            label={item.posicion}
                                            color={item.posicion.toLowerCase().includes('campeón') && !item.posicion.toLowerCase().includes('sub') ? 'warning' : 'default'}
                                            size="small"
                                            sx={{ fontWeight: 600 }}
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
                            ))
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
                    <DialogTitle>{editando ? 'Editar Registro de Campeón' : 'Registrar Campeón'}</DialogTitle>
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
                                label="Posición / Título"
                                placeholder="Ej: Campeón, Subcampeón, Tercer Lugar"
                                value={data.posicion}
                                onChange={(e) => setData('posicion', e.target.value)}
                                error={!!errors.posicion}
                                helperText={errors.posicion}
                                fullWidth
                                required
                            />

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
