import { useForm } from '@inertiajs/react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

const ESTADOS = ['ACTIVA', 'SUSPENDIDA', 'VENCIDA', 'CANCELADA'];

/** Edición de una suscripción. El servidor recalcula la fecha de fin y el precio. */
export default function SuscripcionModal({ suscripcion, tenants, planes, onClose }) {
    const { data, setData, put, processing, errors } = useForm({
        tenant_id: suscripcion.tenant_id,
        plan_id: suscripcion.plan_id,
        fecha_inicio: suscripcion.fecha_inicio?.substring(0, 10) ?? '',
        estado: suscripcion.estado,
    });

    const guardar = (e) => {
        e.preventDefault();
        put(route('superadmin.suscripciones.update', suscripcion.id), { preserveScroll: true, onSuccess: onClose });
    };

    const campo = (nombre, etiqueta, props = {}) => (
        <TextField
            label={etiqueta}
            value={data[nombre]}
            onChange={(e) => setData(nombre, e.target.value)}
            error={Boolean(errors[nombre])}
            helperText={errors[nombre]}
            fullWidth
            size="small"
            {...props}
        />
    );

    const opciones = (lista) =>
        lista.map((item) => (
            <MenuItem key={item.id} value={item.id}>
                {item.nombre}
            </MenuItem>
        ));

    return (
        <Dialog open onClose={processing ? undefined : onClose} fullWidth maxWidth="sm">
            <form onSubmit={guardar}>
                <DialogTitle>Editar suscripción: {suscripcion.tenant?.nombre}</DialogTitle>
                <DialogContent dividers>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {campo('tenant_id', 'Liga', { select: true, children: opciones(tenants) })}
                        {campo('plan_id', 'Plan', { select: true, children: opciones(planes) })}
                        {campo('fecha_inicio', 'Fecha de inicio', {
                            type: 'date',
                            required: true,
                            InputLabelProps: { shrink: true },
                        })}
                        {campo('estado', 'Estado', {
                            select: true,
                            children: ESTADOS.map((v) => (
                                <MenuItem key={v} value={v}>{v}</MenuItem>
                            )),
                        })}
                    </div>
                    <p className="mt-3 text-sm text-slate-500">
                        La fecha de fin ({suscripcion.fecha_fin}) solo se recalcula si cambias el plan o la fecha de inicio.
                    </p>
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
