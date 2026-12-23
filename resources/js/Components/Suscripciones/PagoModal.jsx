import { useForm } from '@inertiajs/react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

// Fecha y hora local en el formato de <input type="datetime-local">
const ahora = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

/** Registra un pago de la suscripción. Si queda PAGADO, el servidor la renueva. */
export default function PagoModal({ suscripcion, onClose }) {
    const esGratis = Number(suscripcion.plan?.precio) <= 0;
    const { data, setData, post, processing, errors } = useForm({
        origen: 'suscripciones',
        tenant_id: suscripcion.tenant_id,
        suscripcion_id: suscripcion.id,
        plan_id: suscripcion.plan_id,
        monto: suscripcion.plan?.precio ?? '',
        fecha_pago: ahora(),
        metodo_pago: 'EFECTIVO',
        estado: 'PAGADO',
        referencia: '',
        observacion: '',
    });

    const guardar = (e) => {
        e.preventDefault();
        post(route('superadmin.pagos.store'), { preserveScroll: true, onSuccess: onClose });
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

    return (
        <Dialog open onClose={processing ? undefined : onClose} fullWidth maxWidth="sm">
            <form onSubmit={guardar}>
                <DialogTitle>
                    Registrar pago: {suscripcion.tenant?.nombre} ({suscripcion.plan?.nombre})
                </DialogTitle>
                <DialogContent dividers>
                    {esGratis ? (
                        <Alert severity="info">
                            El plan gratis no se renueva con pagos. Usa "Editar" para cambiar la liga a un plan de pago y
                            luego registra el cobro.
                        </Alert>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <Alert severity="info">
                                    Un pago PAGADO suma {suscripcion.plan?.duracion_dias} días y deja la suscripción activa.
                                </Alert>
                                {errors.suscripcion_id && <Alert severity="error">{errors.suscripcion_id}</Alert>}
                            </div>
                            {campo('monto', 'Monto ($)', { type: 'number', required: true, inputProps: { min: 1, step: '0.01' } })}
                            {campo('fecha_pago', 'Fecha y hora', {
                                type: 'datetime-local',
                                required: true,
                                InputLabelProps: { shrink: true },
                            })}
                            {campo('metodo_pago', 'Método', {
                                select: true,
                                children: ['EFECTIVO', 'TRANSFERENCIA', 'PAYPAL', 'STRIPE'].map((v) => (
                                    <MenuItem key={v} value={v}>{v}</MenuItem>
                                )),
                            })}
                            {campo('estado', 'Estado', {
                                select: true,
                                children: ['PAGADO', 'PENDIENTE'].map((v) => (
                                    <MenuItem key={v} value={v}>{v}</MenuItem>
                                )),
                            })}
                            <div className="sm:col-span-2">{campo('referencia', 'Referencia')}</div>
                            <div className="sm:col-span-2">
                                {campo('observacion', 'Observación', { multiline: true, minRows: 2 })}
                            </div>
                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={processing}>
                        {esGratis ? 'Cerrar' : 'Cancelar'}
                    </Button>
                    {!esGratis && (
                        <Button type="submit" variant="contained" disabled={processing}>
                            Guardar pago
                        </Button>
                    )}
                </DialogActions>
            </form>
        </Dialog>
    );
}
