import { useForm } from '@inertiajs/react';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';

// [campo, etiqueta, puede quedar vacío = ilimitado]
const LIMITES = [
    ['duracion_dias', 'Duración (días)', false],
    ['limite_usuarios', 'Operadores y editores', false],
    ['max_torneos', 'Torneos activos', true],
    ['max_categorias', 'Categorías', true],
    ['max_equipos_categoria', 'Equipos por categoría', true],
    ['max_equipos', 'Equipos en total', true],
    ['max_jugadores_plantilla', 'Jugadores por plantilla', true],
    ['max_jugadores', 'Jugadores en total', true],
];

const OPCIONES = [
    ['permite_notificaciones', 'Alertas en vivo'],
    ['permite_noticias', 'Noticias'],
    ['permite_galerias', 'Galerías'],
    ['permite_estadisticas', 'Estadísticas'],
    ['soporte_prioritario', 'Soporte prioritario'],
    ['activo', 'Plan activo'],
];

const valoresDe = (plan) => ({
    nombre: plan.nombre ?? '',
    descripcion: plan.descripcion ?? '',
    precio: plan.precio ?? '',
    ...Object.fromEntries(LIMITES.map(([campo]) => [campo, plan[campo] ?? ''])),
    ...Object.fromEntries(OPCIONES.map(([campo]) => [campo, Boolean(Number(plan[campo]))])),
});

/** Modal de edición de un plan. Se monta solo mientras hay un plan seleccionado. */
export default function PlanModal({ plan, onClose }) {
    const { data, setData, put, processing, errors } = useForm(valoresDe(plan));

    const guardar = (e) => {
        e.preventDefault();
        put(route('superadmin.plan.update', plan.id), { preserveScroll: true, onSuccess: onClose });
    };

    const campo = (nombre, etiqueta, props = {}) => (
        <TextField
            key={nombre}
            label={etiqueta}
            value={data[nombre]}
            onChange={(e) => setData(nombre, e.target.value)}
            error={Boolean(errors[nombre])}
            helperText={errors[nombre] ?? props.ayuda}
            fullWidth
            size="small"
            type={props.type}
            required={props.required}
            multiline={props.multiline}
            minRows={props.multiline ? 2 : undefined}
            inputProps={props.inputProps}
        />
    );

    return (
        <Dialog open onClose={processing ? undefined : onClose} fullWidth maxWidth="md">
            <form onSubmit={guardar}>
                <DialogTitle>Editar plan: {plan.nombre}</DialogTitle>
                <DialogContent dividers>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {campo('nombre', 'Nombre del plan', { required: true })}
                        {campo('precio', 'Precio ($)', {
                            type: 'number',
                            required: true,
                            inputProps: { min: 0, step: '0.01' },
                        })}
                        <div className="sm:col-span-2">
                            {campo('descripcion', 'Descripción', { multiline: true })}
                        </div>
                        {LIMITES.map(([nombre, etiqueta, ilimitado]) =>
                            campo(nombre, etiqueta, {
                                type: 'number',
                                required: !ilimitado,
                                ayuda: ilimitado ? 'Vacío = ilimitado' : undefined,
                                inputProps: { min: nombre === 'duracion_dias' ? 1 : 0 },
                            }),
                        )}
                    </div>
                    <div className="mt-4 grid sm:grid-cols-2">
                        {OPCIONES.map(([nombre, etiqueta]) => (
                            <FormControlLabel
                                key={nombre}
                                label={etiqueta}
                                control={
                                    <Checkbox checked={data[nombre]} onChange={(e) => setData(nombre, e.target.checked)} />
                                }
                            />
                        ))}
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={processing}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="contained" disabled={processing}>
                        Guardar cambios
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
