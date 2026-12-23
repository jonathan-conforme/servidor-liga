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
const fechaLocal = (valor) => {
    const d = valor ? new Date(valor) : new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

/**
 * Registra o edita un pago. Si queda PAGADO, el servidor renueva la suscripción.
 * Recibe `suscripcion` fija (desde Suscripciones) o la lista `suscripciones` para elegirla.
 */
export default function PagoModal({ suscripcion, suscripciones = [], pago, onClose }) {
    const { data, setData, post, put, processing, errors } = useForm({
        suscripcion_id: pago?.suscripcion_id ?? suscripcion?.id ?? '',
        tenant_id: pago?.tenant_id ?? suscripcion?.tenant_id ?? '',
        plan_id: pago?.plan_id ?? suscripcion?.plan_id ?? '',
        monto: pago?.monto ?? suscripcion?.plan?.precio ?? '',
        fecha_pago: fechaLocal(pago?.fecha_pago),
        metodo_pago: pago?.metodo_pago ?? 'EFECTIVO',
        estado: pago?.estado ?? 'PAGADO',
        referencia: pago?.referencia ?? '',
        observacion: pago?.observacion ?? '',
    });

    const elegida = suscripcion ?? suscripciones.find((s) => s.id === Number(data.suscripcion_id));
    const esGratis = Boolean(elegida) && Number(elegida.plan?.precio) <= 0;
    const estados = pago ? ['PAGADO', 'PENDIENTE', 'ANULADO', 'FALLIDO'] : ['PAGADO', 'PENDIENTE'];

    const elegir = (id) => {
        const s = suscripciones.find((item) => item.id === Number(id));
        setData((previo) => ({
            ...previo,
            suscripcion_id: id,
            tenant_id: s.tenant_id,
            plan_id: s.plan_id,
            monto: s.plan?.precio ?? '',
        }));
    };

    const guardar = (e) => {
        e.preventDefault();
        const opciones = { preserveScroll: true, onSuccess: onClose };

        if (pago) {
            put(route('superadmin.pagos.update', pago.id), opciones);
        } else {
            post(route('superadmin.pagos.store'), opciones);
        }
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
                    {pago ? 'Editar pago' : 'Registrar pago'}
                    {suscripcion && `: ${suscripcion.tenant?.nombre} (${suscripcion.plan?.nombre})`}
                </DialogTitle>
                <DialogContent dividers>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {!suscripcion && (
                            <div className="sm:col-span-2">
                                {campo('suscripcion_id', 'Suscripción', {
                                    select: true,
                                    required: true,
                                    onChange: (e) => elegir(e.target.value),
                                    children: suscripciones.map((s) => (
                                        <MenuItem key={s.id} value={s.id}>
                                            {s.tenant?.nombre} — {s.plan?.nombre} (${s.plan?.precio})
                                        </MenuItem>
                                    )),
                                })}
                            </div>
                        )}
                        {esGratis ? (
                            <div className="sm:col-span-2">
                                <Alert severity="warning">
                                    El plan gratis no se renueva con pagos. Primero cambia la liga a un plan de pago en
                                    Suscripciones.
                                </Alert>
                            </div>
                        ) : (
                            <>
                                <div className="sm:col-span-2">
                                    {elegida && (
                                        <Alert severity="info">
                                            Al quedar PAGADO suma {elegida.plan?.duracion_dias} días y activa la
                                            suscripción.
                                        </Alert>
                                    )}
                                    {suscripcion && errors.suscripcion_id && (
                                        <Alert severity="error">{errors.suscripcion_id}</Alert>
                                    )}
                                </div>
                                {campo('monto', 'Monto ($)', {
                                    type: 'number',
                                    required: true,
                                    inputProps: { min: 1, step: '0.01' },
                                })}
                                {campo('fecha_pago', 'Fecha y hora', {
                                    type: 'datetime-local',
                                    required: true,
                                    InputLabelProps: { shrink: true },
                                })}
                                {campo('metodo_pago', 'Método', {
                                    select: true,
                                    children: ['EFECTIVO', 'TRANSFERENCIA', 'PAYPAL', 'STRIPE'].map((v) => (
                                        <MenuItem key={v} value={v}>
                                            {v}
                                        </MenuItem>
                                    )),
                                })}
                                {campo('estado', 'Estado', {
                                    select: true,
                                    children: estados.map((v) => (
                                        <MenuItem key={v} value={v}>
                                            {v}
                                        </MenuItem>
                                    )),
                                })}
                                <div className="sm:col-span-2">{campo('referencia', 'Referencia')}</div>
                                <div className="sm:col-span-2">
                                    {campo('observacion', 'Observación', { multiline: true, minRows: 2 })}
                                </div>
                            </>
                        )}
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={processing}>
                        Cancelar
                    </Button>
                    {!esGratis && (
                        <Button type="submit" variant="contained" disabled={processing}>
                            {pago ? 'Guardar cambios' : 'Guardar pago'}
                        </Button>
                    )}
                </DialogActions>
            </form>
        </Dialog>
    );
}
