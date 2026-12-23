import { router } from '@inertiajs/react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

/** Pagos de una suscripción, con aprobación de los pendientes. */
export default function HistorialPagosModal({ suscripcion, onClose }) {
    const pagos = suscripcion.pagos ?? [];
    const total = pagos.filter((p) => p.estado === 'PAGADO').reduce((suma, p) => suma + Number(p.monto), 0);

    const aprobar = (pago) => router.patch(route('superadmin.pagos.aprobar', pago.id), {}, { preserveScroll: true });

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>Historial de pagos: {suscripcion.tenant?.nombre}</DialogTitle>
            <DialogContent dividers>
                {pagos.length === 0 ? (
                    <p className="text-slate-500">Esta suscripción todavía no tiene pagos registrados.</p>
                ) : (
                    <>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        {['Fecha', 'Plan', 'Monto', 'Método', 'Referencia', 'Estado', ''].map((titulo) => (
                                            <TableCell key={titulo}>{titulo}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pagos.map((pago) => (
                                        <TableRow key={pago.id}>
                                            <TableCell>{new Date(pago.fecha_pago).toLocaleDateString('es-EC')}</TableCell>
                                            <TableCell>{pago.plan?.nombre}</TableCell>
                                            <TableCell>${pago.monto}</TableCell>
                                            <TableCell>{pago.metodo_pago}</TableCell>
                                            <TableCell>{pago.referencia || '-'}</TableCell>
                                            <TableCell>{pago.estado}</TableCell>
                                            <TableCell>
                                                {pago.estado === 'PENDIENTE' && (
                                                    <Button size="small" onClick={() => aprobar(pago)}>
                                                        Aprobar
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <p className="mt-3 text-right font-semibold">Total pagado: ${total.toFixed(2)}</p>
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cerrar</Button>
            </DialogActions>
        </Dialog>
    );
}
