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

// Iconos
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

export default function Index({ auth, categorias }) {
    // Desestructuramos la respuesta paginada de Laravel
    const { data: listaCategorias, links, current_page, last_page } = categorias;

    // Estados para los Modales
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Estados de control
    const [editingId, setEditingId] = useState(null);
    const [idParaEliminar, setIdParaEliminar] = useState(null);

    // Inicializamos el formulario de Inertia
    const { data, setData, post, put, delete: destroy, reset, errors, clearErrors } = useForm({
        nombre: '',
        descripcion: '',
        edad_min: '',
        edad_max: '',
        activo: true,
    });

    // --- MANEJO DEL FORMULARIO (CREAR/EDITAR) ---
    const openCreateModal = () => {
        setEditingId(null);
        reset();
        clearErrors();
        setIsFormModalOpen(true);
    };

    const openEditModal = (categoria) => {
        setEditingId(categoria.id);
        setData({
            nombre: categoria.nombre,
            descripcion: categoria.descripcion || '',
            edad_min: categoria.edad_min || '',
            edad_max: categoria.edad_max || '',
            activo: categoria.activo,
        });
        clearErrors();
        setIsFormModalOpen(true);
    };

    const handleFormClose = () => {
        setIsFormModalOpen(false);
        reset();
        clearErrors();
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingId) {
            put(route('tenant.categorias.update', editingId), {
                onSuccess: () => handleFormClose(),
            });
        } else {
            post(route('tenant.categorias.store'), {
                onSuccess: () => handleFormClose(),
            });
        }
    };

    // --- MANEJO DEL MODAL DE ELIMINACIÓN ---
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
            destroy(route('tenant.categorias.destroy', idParaEliminar), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    // --- MANEJO DE LA PAGINACIÓN ---
    const handlePageChange = (event, value) => {
        // Viaja a la página seleccionada usando Inertia de manera limpia
        router.get(route('tenant.categorias.index'), { page: value }, { preserveState: true });
    };

    return (
        <TenantLayout>
            <div className="p-3 sm:p-6 min-w-0">
                <Head title="Categorías" />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                        Categorías de la Liga
                    </h1>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={openCreateModal}
                        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                        className="w-full sm:w-auto"
                    >
                        + Nueva Categoría
                    </Button>
                </div>

                {/* TABLA DE CATEGORÍAS */}
                <div className="overflow-x-auto -mx-3 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-slate-200 bg-white my-4 sm:my-6">
                    <table className="min-w-[540px] w-full bg-white">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold tracking-wider border-b border-slate-200">
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left">Nombre</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">Edades</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">Estado</th>
                                <th className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-sm">
                            {listaCategorias.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-10 text-center text-gray-500">
                                        No hay categorías registradas aún.
                                    </td>
                                </tr>
                            ) : (
                                listaCategorias.map((categoria) => (
                                    <tr key={categoria.id} className="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50/80">
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-left">
                                            <div className="font-medium text-gray-900">{categoria.nombre}</div>
                                            <div className="text-xs text-gray-500 line-clamp-2">{categoria.descripcion}</div>
                                        </td>
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-left whitespace-nowrap">
                                            {categoria.edad_min && categoria.edad_max
                                                ? `${categoria.edad_min} a ${categoria.edad_max} años`
                                                : 'Libre'}
                                        </td>
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">
                                            <span className={`inline-block py-1 px-2.5 sm:px-3 rounded-full text-xs ${categoria.activo ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 font-semibold' : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20 font-semibold'}`}>
                                                {categoria.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-3 sm:py-3 sm:px-6 text-center whitespace-nowrap">
                                            <Stack direction="row" spacing={0.5} justifyContent="center">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => openEditModal(categoria)}
                                                    size="small"
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                                <IconButton
                                                    color="error"
                                                    onClick={() => openDeleteModal(categoria.id)}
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
                    <Box className="flex justify-center mt-4">
                        <Pagination
                            count={last_page}
                            page={current_page}
                            onChange={handlePageChange}
                            color="primary"
                        />
                    </Box>
                )}

                {/* MODAL FORMULARIO (CREAR O EDITAR) */}
                <Dialog open={isFormModalOpen} onClose={handleFormClose} fullWidth maxWidth="sm">
                    <DialogTitle>{editingId ? 'Editar Categoría' : 'Crear Categoría'}</DialogTitle>
                    <Box component="form" onSubmit={submit} noValidate>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 1 }}>
                                <TextField
                                    id="nombre"
                                    label="Nombre de la Categoría"
                                    variant="outlined"
                                    fullWidth
                                    required
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    error={!!errors.nombre}
                                    helperText={errors.nombre}
                                />
                                <TextField
                                    id="descripcion"
                                    label="Descripción"
                                    variant="outlined"
                                    multiline
                                    rows={3}
                                    fullWidth
                                    value={data.descripcion}
                                    onChange={(e) => setData('descripcion', e.target.value)}
                                    error={!!errors.descripcion}
                                    helperText={errors.descripcion}
                                />
                                <Stack direction="row" spacing={2}>
                                    <TextField
                                        id="edad_min"
                                        label="Edad Mínima"
                                        variant="outlined"
                                        type="number"
                                        fullWidth
                                        value={data.edad_min}
                                        onChange={(e) => setData('edad_min', e.target.value)}
                                        error={!!errors.edad_min}
                                        helperText={errors.edad_min}
                                    />
                                    <TextField
                                        id="edad_max"
                                        label="Edad Máxima"
                                        variant="outlined"
                                        type="number"
                                        fullWidth
                                        value={data.edad_max}
                                        onChange={(e) => setData('edad_max', e.target.value)}
                                        error={!!errors.edad_max}
                                        helperText={errors.edad_max}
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
                                    label="Categoría Activa"
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3 }}>
                            <Button onClick={handleFormClose} color="inherit">Cancelar</Button>
                            <Button type="submit" variant="contained" color="primary">
                                {editingId ? 'Actualizar' : 'Guardar'}
                            </Button>
                        </DialogActions>
                    </Box>
                </Dialog>

                {/* MODAL DE CONFIRMACIÓN PARA ELIMINAR */}
                <Dialog open={isDeleteModalOpen} onClose={closeDeleteModal}>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <WarningAmberOutlinedIcon color="error" />
                        ¿Confirmar eliminación?
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            Esta acción no se puede deshacer. La categoría se borrará permanentemente de la base de datos de la liga.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeDeleteModal} color="inherit">
                            Cancelar
                        </Button>
                        <Button onClick={confirmDelete} variant="contained" color="error" autoFocus>
                            Sí, Eliminar
                        </Button>
                    </DialogActions>
                </Dialog>
            </div>
        </TenantLayout>
    );
}
