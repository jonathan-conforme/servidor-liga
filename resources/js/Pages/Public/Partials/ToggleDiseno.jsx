import { useState } from 'react';

const CLAVE = 'portal_publico_diseno';

/** Diseño del portal público: 'app' (oscuro, tipo aplicación) o 'clasico'. Se recuerda por navegador. */
export function useDisenoPortal() {
    const [diseno, setDiseno] = useState(() => {
        try {
            const guardado = window.localStorage.getItem(CLAVE);
            return guardado === 'clasico' || guardado === 'app' ? guardado : 'app';
        } catch {
            return 'app';
        }
    });

    const cambiar = (nuevo) => {
        setDiseno(nuevo);
        try {
            window.localStorage.setItem(CLAVE, nuevo);
        } catch {
            /* sin almacenamiento disponible: el cambio vale solo para esta visita */
        }
    };

    return [diseno, cambiar];
}

export default function ToggleDiseno({ valor, onChange, oscuro = false, color = '#4f46e5' }) {
    const opciones = [
        { id: 'app', label: 'App' },
        { id: 'clasico', label: 'Clásico' },
    ];

    return (
        <div
            role="group"
            aria-label="Cambiar diseño"
            className={`inline-flex items-center gap-1 rounded-full p-1 text-xs font-bold ${
                oscuro ? 'bg-white/10' : 'bg-white/15'
            }`}
        >
            <span className="hidden pl-2 pr-1 text-[10px] sm:inline font-semibold uppercase tracking-wider text-slate-400">Diseño</span>
            {opciones.map((o) => {
                const activo = valor === o.id;
                return (
                    <button
                        key={o.id}
                        type="button"
                        onClick={() => onChange(o.id)}
                        aria-pressed={activo}
                        className={`rounded-full px-3 py-1.5 transition ${
                            activo ? 'text-white shadow' : 'text-slate-300 hover:text-white'
                        }`}
                        style={activo ? { backgroundColor: color } : undefined}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}
