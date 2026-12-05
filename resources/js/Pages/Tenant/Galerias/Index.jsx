import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import {
    Avatar,
    AvatarGroup,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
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
import CollectionsIcon from '@mui/icons-material/Collections';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import CloseIcon from '@mui/icons-material/Close';

export default function Index({ galerias }) {
    const [openModal, setOpenModal] = useState(false);
    const [editando, setEditando] = useState(null);
    const [nuevasPreviews, setNuevasPreviews] = useState([]);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        titulo: '',
        descripcion: '',
        activo: true,
        fotos: [],
        captions: [],
    });

    const abrirCrear = () => {
        setEditando(null);
        setNuevasPreviews([]);
        clearErrors();
        reset();
        setOpenModal(true);
    };

    const abrirEditar = (galeria) => {
        setEditando(galeria);
        setNuevasPreviews([]);
        clearErrors();
        setData({
            titulo: galeria.titulo ?? '',
            descripcion: galeria.descripcion ?? '',
            activo: Boolean(galeria.activo),
            fotos: [],
            captions: [],
        });
        setOpenModal(true);
    };

    const cerrarModal = () => {
        setOpenModal(false);
        setEditando(null);
        setNuevasPreviews([]);
    };

    const handleSeleccionarFotos = (e) => {
        const archivos = Array.from(e.target.files || []);
        if (!archivos.length) return;

        const actualizadas = [...data.fotos, ...archivos];
        const captionsActualizados = [...data.captions, ...archivos.map(() => '')];
        const previewsActualizados = [
            ...nuevasPreviews,
            ...archivos.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
        ];

        setData((prev) => ({
            ...prev,
            fotos: actualizadas,
            captions: captionsActualizados,
        }));
        setNuevasPreviews(previewsActualizados);
    };

    const handleCaptionChange = (index, value) => {
        const copia = [...data.captions];
        copia[index] = value;
        setData('captions', copia);
    };

    const quitarNuevaFoto = (index) => {
        setData((prev) => ({
            ...prev,
            fotos: prev.fotos.filter((_, i) => i !== index),
            captions: prev.captions.filter((_, i) => i !== index),
        }));
        setNuevasPreviews((prev) => prev.filter((_, i) => i !== index));
    };

    const eliminarFotoExistente = (fotoId) => {
        if (!confirm('¿Eliminar esta foto de la galería?')) return;

        router.delete(route('tenant.fotos.destroy', fotoId), {
            preserveScroll: true,
            onSuccess: () => {
                setEditando((prev) =>
                    prev ? { ...prev, fotos: prev.fotos.filter((f) => f.id !== fotoId) } : null
                );
            },
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editando) {
            router.post(
                route('tenant.galerias.update', editando.id),
                { ...data, _method: 'PUT' },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            post(route('tenant.galerias.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const handleEliminar = (galeria) => {
        if (confirm(`¿Eliminar la galería "${galeria.titulo}" y todas sus fotos?`)) {
            router.delete(route('tenant.galerias.destroy', galeria.id), { preserveScroll: true });
        }
    };

    return (
        <TenantLayout>
            <Head title="Galerías Fotográficas" />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Galerías Fotográficas
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Crea álbumes de jornadas, finales y eventos con carga múltiple de fotografías.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Nueva Galería
                </Button>
            </Stack>

            <TableContainer component={Paper} elevation={1}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Álbum</TableCell>
                            <TableCell>Vista Previa</TableCell>
                            <TableCell>Fotos</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {galerias.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No hay galerías creadas aún.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            galerias.data.map((galeria) => (
                                <TableRow key={galeria.id} hover>
                                    <TableCell>
                                        <Typography fontWeight={600}>{galeria.titulo}</Typography>
                                        {galeria.descripcion && (
                                            <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 360 }}>
                                                {galeria.descripcion}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {galeria.fotos?.length > 0 ? (
                                            <AvatarGroup max={4} sx={{ justifyContent: 'flex-end' }}>
                                                {galeria.fotos.map((foto) => (
                                                    <Avatar
                                                        key={foto.id}
                                                        variant="rounded"
                                                        src={`/storage/${foto.imagen}`}
                                                        sx={{ width: 42, height: 42 }}
                                                    />
                                                ))}
                                            </AvatarGroup>
                                        ) : (
                                            <Typography variant="caption" color="text.disabled">Sin fotos</Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            icon={<CollectionsIcon />}
                                            label={`${galeria.fotos_count ?? galeria.fotos?.length ?? 0} fotos`}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={galeria.activo ? 'Activa' : 'Oculta'}
                                            color={galeria.activo ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Editar / Gestionar fotos">
                                            <IconButton size="small" color="primary" onClick={() => abrirEditar(galeria)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Eliminar">
                                            <IconButton size="small" color="error" onClick={() => handleEliminar(galeria)}>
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

            {galerias.last_page > 1 && (
                <Stack alignItems="center" mt={3}>
                    <Pagination
                        count={galerias.last_page}
                        page={galerias.current_page}
                        onChange={(_, page) => router.get(route('tenant.galerias.index'), { page }, { preserveState: true })}
                        color="primary"
                    />
                </Stack>
            )}

            <Dialog open={openModal} onClose={cerrarModal} maxWidth="md" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>{editando ? 'Editar Galería' : 'Nueva Galería'}</DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} mt={0.5}>
                            <TextField
                                label="Título del álbum"
                                value={data.titulo}
                                onChange={(e) => setData('titulo', e.target.value)}
                                error={!!errors.titulo}
                                helperText={errors.titulo}
                                fullWidth
                                required
                            />

                            <TextField
                                label="Descripción (opcional)"
                                value={data.descripcion}
                                onChange={(e) => setData('descripcion', e.target.value)}
                                error={!!errors.descripcion}
                                helperText={errors.descripcion}
                                multiline
                                rows={2}
                                fullWidth
                            />

                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={data.activo}
                                        onChange={(e) => setData('activo', e.target.checked)}
                                    />
                                }
                                label="Galería visible en el portal público"
                            />

                            {editando && editando.fotos?.length > 0 && (
                                <Box>
                                    <Divider sx={{ my: 1 }} />
                                    <Typography variant="subtitle2" fontWeight={600} mb={1.5}>
                                        Fotos actuales ({editando.fotos.length})
                                    </Typography>
                                    <Grid container spacing={1.5}>
                                        {editando.fotos.map((foto) => (
                                            <Grid item xs={6} sm={4} md={3} key={foto.id}>
                                                <Box position="relative" borderRadius={2} overflow="hidden" border="1px solid" borderColor="divider">
                                                    <img
                                                        src={`/storage/${foto.imagen}`}
                                                        alt={foto.caption || 'Foto'}
                                                        style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }}
                                                    />
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => eliminarFotoExistente(foto.id)}
                                                        sx={{
                                                            position: 'absolute',
                                                            top: 4,
                                                            right: 4,
                                                            bgcolor: 'rgba(0,0,0,0.65)',
                                                            color: 'white',
                                                            '&:hover': { bgcolor: 'error.main' },
                                                        }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                    {foto.caption && (
                                                        <Typography variant="caption" display="block" noWrap px={1} py={0.5}>
                                                            {foto.caption}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Box>
                            )}

                            <Box>
                                <Divider sx={{ my: 1 }} />
                                <Button component="label" variant="outlined" startIcon={<AddPhotoAlternateIcon />}>
                                    Seleccionar fotografías (máx. 20)
                                    <input type="file" hidden multiple accept="image/*" onChange={handleSeleccionarFotos} />
                                </Button>
                                {errors.fotos && (
                                    <Typography variant="caption" color="error" display="block" mt={0.5}>
                                        {errors.fotos}
                                    </Typography>
                                )}

                                {nuevasPreviews.length > 0 && (
                                    <Grid container spacing={2} mt={1}>
                                        {nuevasPreviews.map((item, idx) => (
                                            <Grid item xs={12} sm={6} md={4} key={idx}>
                                                <Paper variant="outlined" sx={{ p: 1, position: 'relative' }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => quitarNuevaFoto(idx)}
                                                        sx={{
                                                            position: 'absolute',
                                                            top: 6,
                                                            right: 6,
                                                            bgcolor: 'rgba(0,0,0,0.65)',
                                                            color: 'white',
                                                            '&:hover': { bgcolor: 'error.main' },
                                                        }}
                                                    >
                                                        <CloseIcon fontSize="small" />
                                                    </IconButton>
                                                    <img
                                                        src={item.url}
                                                        alt={item.name}
                                                        style={{ width: '100%', height: 115, objectFit: 'cover', borderRadius: 6 }}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        placeholder="Pie de foto (opcional)"
                                                        value={data.captions[idx] || ''}
                                                        onChange={(e) => handleCaptionChange(idx, e.target.value)}
                                                        fullWidth
                                                        sx={{ mt: 1 }}
                                                    />
                                                </Paper>
                                            </Grid>
                                        ))}
                                    </Grid>
                                )}
                            </Box>
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, py: 2 }}>
                        <Button onClick={cerrarModal} color="inherit">Cancelar</Button>
                        <Button type="submit" variant="contained" disabled={processing}>
                            {editando ? 'Guardar Cambios' : 'Crear Galería'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </TenantLayout>
    );
}
