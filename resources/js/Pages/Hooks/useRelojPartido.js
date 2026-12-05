import { useState, useEffect, useMemo } from 'react';

export function useRelojPartido({ estado, eventos = [] }) {
    const [segundosTranscurridos, setSegundosTranscurridos] = useState(0);

    const eventosInicio = useMemo(() => {
        return (eventos || [])
            .filter((e) => e.tipo === 'INICIO')
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }, [eventos]);

    const esSegundoTiempo = eventosInicio.length > 1;
    const ultimoInicio = eventosInicio[eventosInicio.length - 1] || null;
    const ultimoInicioId = ultimoInicio?.id ?? null;
    const ultimoInicioFecha = ultimoInicio?.created_at ?? null;

    useEffect(() => {
        if (estado !== 'EN_JUEGO' || !ultimoInicioFecha) {
            setSegundosTranscurridos(0);
            return;
        }

        const inicioMs = new Date(ultimoInicioFecha).getTime();
        const maxSegundosPorPeriodo = 90 * 60; // Tope de seguridad de 90 min por tiempo

        const actualizar = () => {
            const diff = Math.max(0, Math.floor((Date.now() - inicioMs) / 1000));
            setSegundosTranscurridos(Math.min(diff, maxSegundosPorPeriodo));
        };

        actualizar();
        const interval = setInterval(actualizar, 1000);

        return () => clearInterval(interval);
    }, [estado, ultimoInicioId, ultimoInicioFecha]);

    const minutos = Math.floor(segundosTranscurridos / 60);
    const segundos = segundosTranscurridos % 60;
    const tiempoFormateado = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
    const minutoActual = minutos > 0 ? minutos + 1 : 1;

    return {
        tiempoFormateado,
        minutoActual,
        esSegundoTiempo,
        periodoCorto: esSegundoTiempo ? '2T' : '1T',
        segundosTranscurridos,
    };
}
