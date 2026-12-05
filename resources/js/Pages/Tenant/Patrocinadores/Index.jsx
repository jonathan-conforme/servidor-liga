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
    FormControlLabel,
    IconButton,
    Link,
    Pagination,
    Paper,
    Stack,
    Switch,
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
import StorefrontIcon from '@mui/icons-material/Storefront';

export default function Index({ patrocinadores }) {
    const [openModal, setOpenModal] = useState(false);
    const [editando, setEditando] = useState(null);
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        nombre: '',
        logo: null,
        sitio_web: '',
        orden: 0,
        activo: true,
    });

    const abrirCrear = () => {
        setEditando(null);
        setPreview(null);
        clearErrors();
        reset();
        setOpenModal(true);
    };

    const abrirEditar = (patrocinador) => {
        setEditando(patrocinador);
        setPreview(patrocinador.logo ? `/storage/${patrocinador.logo}` : null);
        clearErrors();
        setData({
            nombre: patrocinador.nombre ?? '',
            logo: null,
            sitio_web: patrocinador.sitio_web ?? '',
            orden: patrocinador.orden ?? 0,
            activo: Boolean(patrocinador.activo),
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
        setData('logo', file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editando) {
            router.post(
                route('tenant.patrocinadores.update', editando.id),
                { ...data, _method: 'PUT' },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            post(route('tenant.patrocinadores.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const handleEliminar = (patrocinador) => {
        if (confirm(`¿Eliminar al patrocinador "${patrocinador.nombre}"?`)) {
            router.delete(route('tenant.patrocinadores.destroy', patrocinador.id), { preserveScroll: true });
        }
    };

    return (
        <TenantLayout>
            <Head title="Patrocinadores" />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Patrocinadores y Auspiciantes
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Gestiona los sponsors que aparecen en el carrusel y pie de página del portal público.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Nuevo Patrocinador
                </Button>
            </Stack>

            <TableContainer component={Paper} elevation={1}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell width={70}>Orden</TableCell>
                            <TableCell>Logo</TableCell>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Sitio Web</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {patrocinadores.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No hay patrocinadores registrados.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            patrocinadores.data.map((item) => (
                                <TableRow key={item.id} hover>
                                    <TableCell>
                                        <Chip label={item.orden} size="small" variant="outlined" />
                                    </TableCell>
                                    <TableCell width={90}>
                                        <Avatar
                                            variant="rounded"
                                            src={item.logo ? `/storage/${item.logo}` : undefined}
                                            sx={{ width: 64, height: 40, bgcolor: 'grey.100' }}
                                            imgProps={{ style: { objectFit: 'contain' } }}
                                        >
                                            <StorefrontIcon color="action" />
                                        </Avatar>
                                    </TableCell>
                                    <TableCell>
                                        <Typography fontWeight={600}>{item.nombre}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        {item.sitio_web ? (
                                            <Link href={item.sitio_web} target="_blank" rel="noopener noreferrer" underline="hover">
                                                {item.sitio_web}
                                            </Link>
                                        ) : (
                                            <Typography variant="caption" color="text.disabled">—</Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={item.activo ? 'Activo' : 'Inactivo'}
                                            color={item.activo ? 'success' : 'default'}
                                            size="small"
                                        />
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

            {patrocinadores.last_page > 1 && (
                <Stack alignItems="center" mt={3}>
                    <Pagination
                        count={patrocinadores.last_page}
                        page={patrocinadores.current_page}
                        onChange={(_, page) => router.get(route('tenant.patrocinadores.index'), { page }, { preserveState: true })}
                        color="primary"
                    />
                </Stack>
            )}

            <Dialog open={openModal} onClose={cerrarModal} maxWidth="sm" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>{editando ? 'Editar Patrocinador' : 'Nuevo Patrocinador'}</DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} mt={0.5}>
                            <TextField
                                label="Nombre de la marca / empresa"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                error={!!errors.nombre}
                                helperText={errors.nombre}
                                fullWidth
                                required
                            />

                            <TextField
                                label="Sitio Web (URL)"
                                placeholder="https://ejemplo.com"
                                value={data.sitio_web}
                                onChange={(e) => setData('sitio_web', e.target.value)}
                                error={!!errors.sitio_web}
                                helperText={errors.sitio_web}
                                fullWidth
                            />

                            <Stack direction="row" spacing={2} alignItems="center">
                                <TextField
                                    label="Orden de aparición"
                                    type="number"
                                    inputProps={{ min: 0 }}
                                    value={data.orden}
                                    onChange={(e) => setData('orden', Number(e.target.value))}
                                    error={!!errors.orden}
                                    helperText={errors.orden}
                                    sx={{ width: 180 }}
                                />

                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={data.activo}
                                            onChange={(e) => setData('activo', e.target.checked)}
                                        />
                                    }
                                    label="Visible en portal"
                                />
                            </Stack>

                            <Box>
                                <Button component="label" variant="outlined" startIcon={<StorefrontIcon />}>
                                    {preview ? 'Cambiar logo' : 'Subir logo'}
                                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                                </Button>
                                {errors.logo && (
                                    <Typography variant="caption" color="error" display="block" mt={0.5}>
                                        {errors.logo}
                                    </Typography>
                                )}
                                {preview && (
                                    <Box mt={1.5} p={1.5} bgcolor="grey.100" borderRadius={2} display="inline-block">
                                        <img
                                            src={preview}
                                            alt="Logo"
                                            style={{ maxHeight: 90, objectFit: 'contain' }}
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
