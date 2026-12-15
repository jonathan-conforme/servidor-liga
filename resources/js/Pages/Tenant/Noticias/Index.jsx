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
    MenuItem,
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
import ImageIcon from '@mui/icons-material/Image';

export default function Index({ noticias, torneos = [] }) {
    const [openModal, setOpenModal] = useState(false);
    const [editando, setEditando] = useState(null);
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        torneo_id: '',
        titulo: '',
        resumen: '',
        contenido: '',
        imagen: null,
        publicado: true,
        fecha_publicacion: '',
    });

    const abrirCrear = () => {
        setEditando(null);
        setPreview(null);
        clearErrors();
        reset();
        setOpenModal(true);
    };

    const abrirEditar = (noticia) => {
        setEditando(noticia);
        setPreview(noticia.imagen ? `/storage/${noticia.imagen}` : null);
        clearErrors();
        setData({
            torneo_id: noticia.torneo_id ?? '',
            titulo: noticia.titulo ?? '',
            resumen: noticia.resumen ?? '',
            contenido: noticia.contenido ?? '',
            imagen: null,
            publicado: Boolean(noticia.publicado),
            fecha_publicacion: noticia.fecha_publicacion ? noticia.fecha_publicacion.slice(0, 16) : '',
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
        setData('imagen', file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            ...data,
            torneo_id: data.torneo_id || null,
        };

        if (editando) {
            router.post(
                route('tenant.noticias.update', editando.id),
                { ...payload, _method: 'PUT' },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        } else {
            router.post(
                route('tenant.noticias.store'),
                payload,
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => cerrarModal(),
                }
            );
        }
    };

    const handleEliminar = (noticia) => {
        if (confirm(`¿Eliminar la noticia "${noticia.titulo}"?`)) {
            router.delete(route('tenant.noticias.destroy', noticia.id), { preserveScroll: true });
        }
    };

    return (
        <TenantLayout>
            <Head title="Noticias y Comunicados" />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Noticias y Comunicados
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Publica novedades, crónicas de jornada y avisos oficiales en el portal público de tu liga.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Nueva Noticia
                </Button>
            </Stack>

            <TableContainer component={Paper} elevation={1}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Portada</TableCell>
                            <TableCell>Título / Resumen</TableCell>
                            <TableCell>Campeonato</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell>Publicación</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {noticias.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No hay noticias registradas.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            noticias.data.map((noticia) => (
                                <TableRow key={noticia.id} hover>
                                    <TableCell width={80}>
                                        <Avatar
                                            variant="rounded"
                                            src={noticia.imagen ? `/storage/${noticia.imagen}` : undefined}
                                            sx={{ width: 64, height: 44 }}
                                        >
                                            <ImageIcon />
                                        </Avatar>
                                    </TableCell>
                                    <TableCell>
                                        <Typography fontWeight={600}>{noticia.titulo}</Typography>
                                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 380 }}>
                                            {noticia.resumen}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color={noticia.torneo ? 'text.primary' : 'text.secondary'}>
                                            {noticia.torneo
                                                ? `${noticia.torneo.nombre}${noticia.torneo.anio ? ` (${noticia.torneo.anio})` : ''}`
                                                : 'General (Todos)'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={noticia.publicado ? 'Publicada' : 'Borrador'}
                                            color={noticia.publicado ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {noticia.fecha_publicacion
                                                ? new Date(noticia.fecha_publicacion).toLocaleDateString('es-EC')
                                                : '—'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Editar">
                                            <IconButton size="small" color="primary" onClick={() => abrirEditar(noticia)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Eliminar">
                                            <IconButton size="small" color="error" onClick={() => handleEliminar(noticia)}>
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

            {noticias.last_page > 1 && (
                <Stack alignItems="center" mt={3}>
                    <Pagination
                        count={noticias.last_page}
                        page={noticias.current_page}
                        onChange={(_, page) => router.get(route('tenant.noticias.index'), { page }, { preserveState: true })}
                        color="primary"
                    />
                </Stack>
            )}

            <Dialog open={openModal} onClose={cerrarModal} maxWidth="md" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>{editando ? 'Editar Noticia' : 'Nueva Noticia'}</DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} mt={0.5}>
                            <TextField
                                label="Campeonato (Opcional)"
                                select
                                value={data.torneo_id}
                                onChange={(e) => setData('torneo_id', e.target.value)}
                                error={!!errors.torneo_id}
                                helperText={errors.torneo_id || 'Si lo dejas vacío, la noticia se mostrará como comunicado general.'}
                                fullWidth
                            >
                                <MenuItem value="">
                                    <em>General (Todos los campeonatos)</em>
                                </MenuItem>
                                {torneos.map((torneo) => (
                                    <MenuItem key={torneo.id} value={torneo.id}>
                                        {torneo.nombre} {torneo.anio ? `(${torneo.anio})` : ''}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Título"
                                value={data.titulo}
                                onChange={(e) => setData('titulo', e.target.value)}
                                error={!!errors.titulo}
                                helperText={errors.titulo}
                                fullWidth
                                required
                            />

                            <TextField
                                label="Resumen corto"
                                value={data.resumen}
                                onChange={(e) => setData('resumen', e.target.value)}
                                error={!!errors.resumen}
                                helperText={errors.resumen}
                                multiline
                                rows={2}
                                fullWidth
                                required
                            />

                            <TextField
                                label="Contenido completo"
                                value={data.contenido}
                                onChange={(e) => setData('contenido', e.target.value)}
                                error={!!errors.contenido}
                                helperText={errors.contenido}
                                multiline
                                rows={6}
                                fullWidth
                                required
                            />

                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={data.publicado}
                                            onChange={(e) => setData('publicado', e.target.checked)}
                                        />
                                    }
                                    label="Publicar en portal"
                                />

                                <TextField
                                    label="Fecha de publicación"
                                    type="datetime-local"
                                    value={data.fecha_publicacion}
                                    onChange={(e) => setData('fecha_publicacion', e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    error={!!errors.fecha_publicacion}
                                    helperText={errors.fecha_publicacion || 'Opcional: si se deja vacío, toma la fecha actual al publicar.'}
                                    fullWidth
                                />
                            </Stack>

                            <Box>
                                <Button component="label" variant="outlined" startIcon={<ImageIcon />}>
                                    {preview ? 'Cambiar imagen de portada' : 'Subir imagen de portada'}
                                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                                </Button>
                                {errors.imagen && (
                                    <Typography variant="caption" color="error" display="block" mt={0.5}>
                                        {errors.imagen}
                                    </Typography>
                                )}
                                {preview && (
                                    <Box mt={1.5}>
                                        <img
                                            src={preview}
                                            alt="Portada"
                                            style={{ maxHeight: 180, borderRadius: 8, objectFit: 'cover' }}
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, py: 2 }}>
                        <Button onClick={cerrarModal} color="inherit">Cancelar</Button>
                        <Button type="submit" variant="contained" disabled={processing}>
                            {editando ? 'Guardar Cambios' : 'Publicar Noticia'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </TenantLayout>
    );
}
