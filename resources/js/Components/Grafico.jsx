import Chart from 'chart.js/auto';
import { useEffect, useRef } from 'react';

/** Gráfico de Chart.js; se vuelve a animar cuando cambian los datos. */
export default function Grafico({ tipo, datos, opciones, descripcion }) {
    const lienzo = useRef(null);
    const grafico = useRef(null);

    useEffect(() => {
        grafico.current = new Chart(lienzo.current, {
            type: tipo,
            data: datos,
            options: { responsive: true, maintainAspectRatio: false, ...opciones },
        });

        return () => grafico.current.destroy();
    }, [tipo]);

    useEffect(() => {
        grafico.current.data = datos;
        grafico.current.update();
    }, [datos]);

    return (
        <div className="relative h-72">
            <canvas ref={lienzo} role="img" aria-label={descripcion} />
        </div>
    );
}
