import React from 'react';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import { useRelojPartido } from '@/Pages/Hooks/useRelojPartido';

export default function RelojEnVivo({ eventos = [], estado, minutosPorTiempo = 45 }) {
    const { tiempoFormateado, periodoCorto } = useRelojPartido({
        estado,
        eventos,
        minutosPorTiempo,
    });

    if (estado === 'FINALIZADO') {
        return null;
    }

    if (estado === 'ENTRETIEMPO') {
        return (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                ENTRETIEMPO
            </span>
        );
    }

    if (estado === 'EN_PENALES') {
        return (
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold animate-pulse">
                EN PENALES
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono font-bold animate-pulse">
            <TimerOutlinedIcon sx={{ fontSize: 13 }} />
            <span>{periodoCorto} • {tiempoFormateado}</span>
        </span>
    );
}
