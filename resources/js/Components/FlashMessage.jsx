import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';

const ESTILOS = {
    success: {
        titulo: 'Éxito',
        icono: CheckCircleOutlineIcon,
        barra: 'bg-emerald-500',
        chip: 'bg-emerald-50 text-emerald-600',
        duracion: 4000,
    },
    error: {
        titulo: 'Error',
        icono: ErrorOutlineIcon,
        barra: 'bg-red-500',
        chip: 'bg-red-50 text-red-600',
        duracion: 8000,
    },
    warning: {
        titulo: 'Advertencia',
        icono: WarningAmberOutlinedIcon,
        barra: 'bg-amber-500',
        chip: 'bg-amber-50 text-amber-600',
        duracion: 6000,
    },
    info: {
        titulo: 'Información',
        icono: InfoOutlinedIcon,
        barra: 'bg-sky-500',
        chip: 'bg-sky-50 text-sky-600',
        duracion: 5000,
    },
};

/**
 * Aviso flotante (toast) no bloqueante. Mantiene el mismo contrato que antes:
 * lee flash.success | error | warning | info de las props de Inertia.
 */
export default function FlashMessage() {
    const { flash } = usePage().props;

    const [aviso, setAviso] = useState(null);

    useEffect(() => {
        // Misma prioridad que la versión anterior: gana el último tipo presente.
        const tipo = ['success', 'error', 'warning', 'info'].filter((t) => flash?.[t]).pop();

        if (tipo) {
            setAviso({ tipo, mensaje: flash[tipo], id: Date.now() });
        }
    }, [flash]);

    useEffect(() => {
        if (!aviso) return undefined;

        const temporizador = setTimeout(() => setAviso(null), ESTILOS[aviso.tipo].duracion);
        return () => clearTimeout(temporizador);
    }, [aviso]);

    if (!aviso) return null;

    const estilo = ESTILOS[aviso.tipo];
    const Icono = estilo.icono;

    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[9999] flex justify-center px-4 sm:justify-end sm:px-6">
            <div
                key={aviso.id}
                role={aviso.tipo === 'error' ? 'alert' : 'status'}
                aria-live={aviso.tipo === 'error' ? 'assertive' : 'polite'}
                className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 animate-[toast-in_0.2s_ease-out]"
            >
                <span className={`absolute inset-y-0 left-0 w-1 ${estilo.barra}`} aria-hidden="true" />

                <div className="flex items-start gap-3 p-4 pl-5">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${estilo.chip}`}>
                        <Icono fontSize="small" />
                    </span>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900">{estilo.titulo}</p>
                        <p className="mt-0.5 break-words text-sm text-slate-600">{aviso.mensaje}</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setAviso(null)}
                        aria-label="Cerrar aviso"
                        className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                        <CloseIcon fontSize="small" />
                    </button>
                </div>
            </div>
        </div>
    );
}
