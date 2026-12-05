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
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function Index({ transferencias, jugadores = [], torneos = [], equipos = [] }) {
    const [openModal, setOpenModal] = useState(false);
    const [editando, setEditando] = useState(null);

    const hoy = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        jugador_id: '',
        torneo_id: '',
        equipo_origen_id: '',
        equipo_destino_id: '',
        fecha_transferencia: hoy,
        observaciones: '',
        aprobada: true,
    });

    const nombreJugador = (j) => {
        if (!j) return 'Jugador';
        return `${j.nombres ?? j.nombre ?? ''} ${j.apellidos ?? j.apellido ?? ''}`.trim();
    };

    const abrirCrear = () => {
        setEditando(null);
        clearErrors();
        reset();
        setData('fecha_transferencia', hoy);
        setOpenModal(true);
    };

    const abrirEditar = (t) => {
        setEditando(t);
        clearErrors();
        setData({
            jugador_id: t.jugador_id ?? '',
            torneo_id: t.torneo_id ?? '',
            equipo_origen_id: t.equipo_origen_id ?? '',
            equipo_destino_id: t.equipo_destino_id ?? '',
            fecha_transferencia: t.fecha_transferencia ? t.fecha_transferencia.slice(0, 10) : hoy,
            observaciones: t.observaciones ?? '',
            aprobada: Boolean(t.aprobada),
        });
        setOpenModal(true);
    };

    const cerrarModal = () => {
        setOpenModal(false);
        setEditando(null);
    };

    const handleJugadorChange = (jugadorId) => {
        const seleccionado = jugadores.find((j) => Number(j.id) === Number(jugadorId));
        setData((prev) => ({
            ...prev,
            jugador_id: jugadorId,
            equipo_origen_id: seleccionado?.equipo_id ?? '',
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editando) {
            put(route('tenant.transferencias.update', editando.id), {
                preserveScroll: true,
                onSuccess: () => cerrarModal(),
            });
        } else {
            post(route('tenant.transferencias.store'), {
                preserveScroll: true,
                onSuccess: () => cerrarModal(),
            });
        }
    };

    const handleEliminar = (t) => {
        if (confirm(`¿Eliminar la transferencia de ${nombreJugador(t.jugador)}?`)) {
            router.delete(route('tenant.transferencias.destroy', t.id), { preserveScroll: true });
        }
    };

    return (
        <TenantLayout>
            <Head title="Mercado de Transferencias" />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Mercado de Transferencias y Fichajes
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Registra pases entre clubes. Al aprobar una transferencia, el jugador se asigna automáticamente al equipo destino.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
                    Registrar Pase
                </Button>
            </Stack>

            <TableContainer component={Paper} elevation={1}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Jugador</TableCell>
                            <TableCell>Movimiento</TableCell>
                            <TableCell>Torneo</TableCell>
                            <TableCell>Fecha</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {transferencias.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography color="text.secondary">No hay transferencias registradas.</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            transferencias.data.map((item) => (
                                <TableRow key={item.id} hover>
                                    <TableCell>
                                        <Typography fontWeight={600}>{nombreJugador(item.jugador)}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <Chip
                                                avatar={
                                                    item.equipo_origen?.escudo ? (
                                                        <Avatar src={`/storage/${item.equipo_origen.escudo}`} />
                                                    ) : undefined
                                                }
                                                label={item.equipo_origen?.nombre || 'Agente Libre'}
                                                size="small"
                                                variant="outlined"
                                            />
                                            <ArrowForwardIcon fontSize="small" color="action" />
                                            <Chip
                                                avatar={
                                                    item.equipo_destino?.escudo ? (
                                                        <Avatar src={`/storage/${item.equipo_destino.escudo}`} />
                                                    ) : undefined
                                                }
                                                label={item.equipo_destino?.nombre || '—'}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </Stack>
                                    </TableCell>
                                    <TableCell>{item.torneo?.nombre}</TableCell>
                                    <TableCell>
                                        {item.fecha_transferencia
                                            ? new Date(item.fecha_transferencia).toLocaleDateString('es-EC')
                                            : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            icon={<SwapHorizIcon />}
                                            label={item.aprobada ? 'Aprobada' : 'Pendiente'}
                                            color={item.aprobada ? 'success' : 'warning'}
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

            {transferencias.last_page > 1 && (
                <Stack alignItems="center" mt={3}>
                    <Pagination
                        count={transferencias.last_page}
                        page={transferencias.current_page}
                        onChange={(_, page) => router.get(route('tenant.transferencias.index'), { page }, { preserveState: true })}
                        color="primary"
                    />
                </Stack>
            )}

            <Dialog open={openModal} onClose={cerrarModal} maxWidth="sm" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>{editando ? 'Editar Transferencia' : 'Registrar Transferencia'}</DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} mt={0.5}>
                            <TextField
                                select
                                label="Jugador"
                                value={data.jugador_id}
                                onChange={(e) => handleJugadorChange(e.target.value)}
                                error={!!errors.jugador_id}
                                helperText={errors.jugador_id}
                                fullWidth
                                required
                            >
                                {jugadores.map((j) => (
                                    <MenuItem key={j.id} value={j.id}>
                                        {nombreJugador(j)}
                                    </MenuItem>
                                ))}
                            </TextField>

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

                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <TextField
                                    select
                                    label="Equipo Origen"
                                    value={data.equipo_origen_id}
                                    onChange={(e) => setData('equipo_origen_id', e.target.value)}
                                    error={!!errors.equipo_origen_id}
                                    helperText={errors.equipo_origen_id || 'Opcional (Agente libre)'}
                                    fullWidth
                                >
                                    <MenuItem value="">Agente Libre / Ninguno</MenuItem>
                                    {equipos.map((eq) => (
                                        <MenuItem key={eq.id} value={eq.id}>{eq.nombre}</MenuItem>
                                    ))}
                                </TextField>

                                <TextField
                                    select
                                    label="Equipo Destino"
                                    value={data.equipo_destino_id}
                                    onChange={(e) => setData('equipo_destino_id', e.target.value)}
                                    error={!!errors.equipo_destino_id}
                                    helperText={errors.equipo_destino_id}
                                    fullWidth
                                    required
                                >
                                    {equipos.map((eq) => (
                                        <MenuItem key={eq.id} value={eq.id}>{eq.nombre}</MenuItem>
                                    ))}
                                </TextField>
                            </Stack>

                            <TextField
                                label="Fecha de transferencia"
                                type="date"
                                value={data.fecha_transferencia}
                                onChange={(e) => setData('fecha_transferencia', e.target.value)}
                                InputLabelProps={{ shrink: true }}
                                error={!!errors.fecha_transferencia}
                                helperText={errors.fecha_transferencia}
                                fullWidth
                                required
                            />

                            <TextField
                                label="Observaciones"
                                value={data.observaciones}
                                onChange={(e) => setData('observaciones', e.target.value)}
                                error={!!errors.observaciones}
                                helperText={errors.observaciones}
                                multiline
                                rows={2}
                                fullWidth
                            />

                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={data.aprobada}
                                        onChange={(e) => setData('aprobada', e.target.checked)}
                                    />
                                }
                                label="Transferencia aprobada (actualiza el club actual del jugador)"
                            />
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
