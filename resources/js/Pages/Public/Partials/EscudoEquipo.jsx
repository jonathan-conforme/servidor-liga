
import React from 'react';

export default function EscudoEquipo({ equipo, size = 'w-6 h-6' }) {
    if (equipo?.escudo) {
        return (
            <img
                src={`/storage/${equipo.escudo}`}
                alt={equipo.nombre}
                crossOrigin="anonymous"
                className={`${size} rounded-full object-cover shrink-0`}
            />
        );
    }

    return (
        <div
            className={`${size} rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0`}
        >
            {equipo?.nombre?.charAt(0) || '?'}
        </div>
    );
}

