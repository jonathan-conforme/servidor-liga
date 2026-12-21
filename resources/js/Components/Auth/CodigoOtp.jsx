import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const LARGO = 6;

/**
 * Seis casillas para un código numérico. Admite pegar el código completo y llama a
 * `onCompleto(codigo)` apenas se llenan las seis. `ref.limpiar()` vacía y enfoca.
 */
const CodigoOtp = forwardRef(function CodigoOtp({ onCompleto, error, disabled = false }, ref) {
    const [digitos, setDigitos] = useState(Array(LARGO).fill(''));
    const refs = useRef([]);

    useImperativeHandle(ref, () => ({
        limpiar() {
            setDigitos(Array(LARGO).fill(''));
            setTimeout(() => refs.current[0]?.focus(), 0);
        },
    }));

    useEffect(() => {
        refs.current[0]?.focus();
    }, []);

    const repartir = (desde, texto) => {
        const limpio = texto.replace(/\D/g, '').slice(0, LARGO - desde);
        if (!limpio) return;

        const nuevo = [...digitos];
        limpio.split('').forEach((c, i) => {
            nuevo[desde + i] = c;
        });
        setDigitos(nuevo);
        refs.current[Math.min(desde + limpio.length, LARGO - 1)]?.focus();

        if (nuevo.every(Boolean)) onCompleto(nuevo.join(''));
    };

    const alEscribir = (i) => (e) => {
        if (e.target.value === '') {
            const nuevo = [...digitos];
            nuevo[i] = '';
            setDigitos(nuevo);
            return;
        }
        repartir(i, e.target.value);
    };

    const alTecla = (i) => (e) => {
        if (e.key === 'Backspace' && !digitos[i] && i > 0) refs.current[i - 1]?.focus();
        if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
        if (e.key === 'ArrowRight' && i < LARGO - 1) refs.current[i + 1]?.focus();
    };

    return (
        <div className="flex justify-center gap-2" role="group" aria-label="Código de verificación">
            {digitos.map((d, i) => (
                <input
                    key={i}
                    ref={(el) => (refs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    maxLength={i === 0 ? LARGO : 1}
                    value={d}
                    disabled={disabled}
                    onChange={alEscribir(i)}
                    onKeyDown={alTecla(i)}
                    onPaste={(e) => {
                        e.preventDefault();
                        repartir(i, e.clipboardData.getData('text'));
                    }}
                    onFocus={(e) => e.target.select()}
                    aria-label={`Dígito ${i + 1}`}
                    aria-invalid={Boolean(error)}
                    className={`h-14 w-11 rounded-2xl border-0 bg-[#f4f4f4] text-center text-2xl font-extrabold text-slate-900 focus:bg-[#eef6f2] focus:ring-2 sm:w-12 ${
                        error ? 'ring-2 ring-red-400' : 'focus:ring-emerald-500'
                    }`}
                />
            ))}
        </div>
    );
});

export default CodigoOtp;
