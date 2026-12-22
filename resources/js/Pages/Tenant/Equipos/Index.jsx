import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';

// Importaciones de Material UI
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import Avatar from '@mui/material/Avatar';

// Iconos
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import SportsFootballIcon from '@mui/icons-material/SportsFootball';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'; // [CAMBIO 1] Icono para el botón de subir escudo

export default function Index({ auth, equipos }) {
    const { data: listaEquipos, current_page, last_page } = equipos;

    // Estados de Modales
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Estados de control
    const [editingId, setEditingId] = useState(null);
    const [idParaEliminar, setIdParaEliminar] = useState(null);
    const [previewEscudo, setPreviewEscudo] = useState(null); // [CAMBIO 1] Estado para previsualizar el escudo

    // [CAMBIO 2] En useForm, escudo SIEMPRE inicia en null (nunca string)
    const { data, setData, post, delete: destroy, reset, errors, clearErrors } = useForm({
        nombre: '',
        presidente: '',
        director_tecnico: '',
        telefono: '',
        email: '',
        activo: true,
        escudo: null,
    });

    // --- ACCIONES DEL FORMULARIO ---
    const openCreateModal = () => {
        setEditingId(null);
        setPreviewEscudo(null); // [CAMBIO 2] Limpiar previsualización
        reset();
        clearErrors();
        setIsFormModalOpen(true);
    };

    const openEditModal = (equipo) => {
        setEditingId(equipo.id);
        // [CAMBIO 2] Mostrar el escudo actual en la previsualización, pero dejar data.escudo en null
        setPreviewEscudo(equipo.escudo ? `/storage/${equipo.escudo}` : null);
        setData({
            nombre: equipo.nombre,
            presidente: equipo.presidente || '',
            director_tecnico: equipo.director_tecnico || '',
            telefono: equipo.telefono || '',
            email: equipo.email || '',
            activo: Boolean(equipo.activo),
            escudo: null,
        });
        clearErrors();
        setIsFormModalOpen(true);
    };

    const handleFormClose = () => {
        setIsFormModalOpen(false);
        setPreviewEscudo(null); // [CAMBIO 2] Limpiar previsualización al cerrar
        reset();
        clearErrors();
    };

    // [CAMBIO 2] Capturar el archivo real (e.target.files[0]), NO e.target.value
    const handleEscudoChange = (e) => {
        const file = e.target.files?.[0] || null;
        setData('escudo', file);
        if (file) {
            setPreviewEscudo(URL.createObjectURL(file));
        }
    };

    // [CAMBIO 3] Enviar siempre con forceFormData: true (y _method: 'PUT' al editar)
    const submit = (e) => {
        e.preventDefault();
        if (editingId) {
            router.post(
                route('tenant.equipos.update', editingId),
                { ...data, _method: 'PUT' },
                {
                    forceFormData: true,
                    onSuccess: () => handleFormClose(),
                }
            );
        } else {
            post(route('tenant.equipos.store'), {
                forceFormData: true,
                onSuccess: () => handleFormClose(),
            });
        }
    };

    // --- ACCIONES DE ELIMINACIÓN ---
    const openDeleteModal = (id) => {
        setIdParaEliminar(id);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setIdParaEliminar(null);
        setIsDeleteModalOpen(false);
    };

    const confirmDelete = () => {
        if (idParaEliminar) {
            destroy(route('tenant.equipos.destroy', idParaEliminar), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    // --- PAGINACIÓN ---
    const handlePageChange = (event, value) => {
        router.get(route('tenant.equipos.index'), { page: value }, { preserveState: true });
    };

    return (
        <TenantLayout>
            <div className="p-3 sm:p-6 min-w-0">
                <Head title="Equipos" />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                        Equipos de la Liga
                    </h1>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={openCreateModal}
                        sx={{ width: { xs: '100%', sm: 'auto' }, whiteSpace: 'nowrap', flexShrink: 0, minWidth: 'fit-content' }}
                    >
                        + Nuevo Equipo
                    </Button>
                </div>

                {/* TABLA DE EQUIPOS */}
                <div className="overflow-x-auto -mx-3 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-slate-200 bg-white my-4 sm:my-6">
                    <table className="min-w-[680px] w-full bg-white">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold tracking-wider border-b border-slate-200">
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left">Equipo</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">Personal Técnico</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">Contacto</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">Estado</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-sm">
                            {listaEquipos.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-10 text-center text-gray-500">
                                        No hay equipos registrados aún.
                                    </td>
                                </tr>
                            ) : (
                                listaEquipos.map((equipo) => (
                                    <tr key={equipo.id} className="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50/80">
                                        {/* Avatar/Escudo y Nombre */}
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">
                                            <div className="flex items-center gap-2.5 sm:gap-3">
                                                {/* [CAMBIO 4] Pasar src con /storage/equipo.escudo al Avatar */}
                                                <Avatar
                                                    src={equipo.escudo ? `/storage/${equipo.escudo}` : undefined}
                                                    alt={equipo.nombre}
                                                    sx={{ bgcolor: 'primary.light', flexShrink: 0 }}
                                                >
                                                    <SportsFootballIcon />
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <div className="font-medium text-gray-900">{equipo.nombre}</div>
                                                    <div className="text-xs text-gray-400">/{equipo.slug}</div>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Presidente y DT */}
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">
                                            <div className="text-gray-700"><span className="font-semibold text-xs text-gray-400">Presi:</span> {equipo.presidente || 'N/A'}</div>
                                            <div className="text-xs text-gray-500"><span className="font-semibold text-gray-400">DT:</span> {equipo.director_tecnico || 'N/A'}</div>
                                        </td>
                                        {/* Teléfono y Email */}
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">
                                            <div className="text-gray-700">{equipo.telefono || 'N/A'}</div>
                                            <div className="text-xs text-gray-500">{equipo.email || 'N/A'}</div>
                                        </td>
                                        {/* Estado */}
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">
                                            <span className={`inline-block py-1 px-2.5 sm:px-3 rounded-full text-xs ${equipo.activo ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 font-semibold' : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20 font-semibold'}`}>
                                                {equipo.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        {/* Acciones */}
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">
                                            <Stack direction="row" spacing={0.5} justifyContent="center">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => openEditModal(equipo)}
                                                    size="small"
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                                <IconButton
                                                    color="error"
                                                    onClick={() => openDeleteModal(equipo.id)}
                                                    size="small"
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Stack>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* COMPONENTE DE PAGINACIÓN */}
                {last_page > 1 && (
                    <Box className="flex justify-center mt-4 overflow-x-auto">
                        <Pagination
                            count={last_page}
                            page={current_page}
                            onChange={handlePageChange}
                            color="primary"
                            size="small"
                        />
                    </Box>
                )}

                {/* MODAL FORMULARIO (CREAR O EDITAR) */}
                <Dialog open={isFormModalOpen} onClose={handleFormClose} fullWidth maxWidth="sm">
                    <DialogTitle>{editingId ? 'Editar Equipo' : 'Registrar Nuevo Equipo'}</DialogTitle>
                    <Box component="form" onSubmit={submit} noValidate>
                        <DialogContent>
                            <Stack spacing={2.5} sx={{ mt: 1 }}>
                                {/* [CAMBIO 5] Selector visual de Escudo con previsualización */}
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                                    <Avatar
                                        src={previewEscudo || undefined}
                                        sx={{ width: 60, height: 60, bgcolor: 'primary.light', flexShrink: 0 }}
                                    >
                                        <SportsFootballIcon />
                                    </Avatar>
                                    <Box className="min-w-0">
                                        <Button
                                            variant="outlined"
                                            component="label"
                                            size="small"
                                            startIcon={<PhotoCameraIcon />}
                                            sx={{ whiteSpace: 'nowrap' }}
                                        >
                                            {previewEscudo ? 'Cambiar Escudo' : 'Subir Escudo'}
                                            <input
                                                type="file"
                                                hidden
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={handleEscudoChange}
                                            />
                                        </Button>
                                        <div className="text-xs text-gray-400 mt-1">
                                            PNG, JPG o WEBP (Máx. 2MB)
                                        </div>
                                        {errors.escudo && (
                                            <div className="text-xs text-red-600 mt-1">{errors.escudo}</div>
                                        )}
                                    </Box>
                                </Stack>

                                <TextField
                                    id="nombre"
                                    label="Nombre del Equipo"
                                    variant="outlined"
                                    fullWidth
                                    required
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    error={!!errors.nombre}
                                    helperText={errors.nombre}
                                />
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        id="presidente"
                                        label="Presidente"
                                        variant="outlined"
                                        fullWidth
                                        value={data.presidente}
                                        onChange={(e) => setData('presidente', e.target.value)}
                                        error={!!errors.presidente}
                                        helperText={errors.presidente}
                                    />
                                    <TextField
                                        id="director_tecnico"
                                        label="Director Técnico"
                                        variant="outlined"
                                        fullWidth
                                        value={data.director_tecnico}
                                        onChange={(e) => setData('director_tecnico', e.target.value)}
                                        error={!!errors.director_tecnico}
                                        helperText={errors.director_tecnico}
                                    />
                                </Stack>
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        id="telefono"
                                        label="Teléfono de Contacto"
                                        variant="outlined"
                                        fullWidth
                                        value={data.telefono}
                                        onChange={(e) => setData('telefono', e.target.value)}
                                        error={!!errors.telefono}
                                        helperText={errors.telefono}
                                    />
                                    <TextField
                                        id="email"
                                        label="Correo Electrónico"
                                        variant="outlined"
                                        type="email"
                                        fullWidth
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={!!errors.email}
                                        helperText={errors.email}
                                    />
                                </Stack>

                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={data.activo}
                                            onChange={(e) => setData('activo', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Equipo Activo disponible para torneos"
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1 }}>
                            <Button onClick={handleFormClose} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                                Cancelar
                            </Button>
                            <Button type="submit" variant="contained" color="primary" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                                {editingId ? 'Actualizar' : 'Guardar Equipo'}
                            </Button>
                        </DialogActions>
                    </Box>
                </Dialog>

                {/* MODAL DE CONFIRMACIÓN PARA ELIMINAR */}
                <Dialog open={isDeleteModalOpen} onClose={closeDeleteModal}>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <WarningAmberOutlinedIcon color="error" />
                        ¿Eliminar este equipo?
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            Cuidado: Al eliminar este equipo, también se borrarán sus registros de inscripciones y estadísticas asociadas en los torneos actuales.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1 }}>
                        <Button onClick={closeDeleteModal} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                            Cancelar
                        </Button>
                        <Button onClick={confirmDelete} variant="contained" color="error" autoFocus sx={{ width: { xs: '100%', sm: 'auto' } }}>
                            Sí, Eliminar
                        </Button>
                    </DialogActions>
                </Dialog>
            </div>
        </TenantLayout>
    );
}

