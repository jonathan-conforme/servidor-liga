import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AuthShell, { Aviso, BotonNegro } from '@/Components/Auth/AuthShell';

const LARGO = 6;

export default function VerificarPin({ email, vigenciaMinutos, segundosReenvio }) {
    const { flash, errors: erroresPagina } = usePage().props;
    const [digitos, setDigitos] = useState(Array(LARGO).fill(''));
    const [segundos, setSegundos] = useState(segundosReenvio || 0);
    const refs = useRef([]);
    const [procesando, setProcesando] = useState(false);
    const enviando = useRef(false);

    const pin = digitos.join('');
    const error = erroresPagina?.pin;

    useEffect(() => {
        if (segundos <= 0) return undefined;
        const t = setTimeout(() => setSegundos((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [segundos]);

    // Se llama solo cuando los 6 dígitos están completos (también al pegar el código).
    const enviar = (valor) => {
        if (enviando.current) return;
        enviando.current = true;
        setProcesando(true);

        router.post(route('registro-liga.verificar'), { pin: valor }, {
            preserveScroll: true,
            onError: () => {
                setDigitos(Array(LARGO).fill(''));
                setTimeout(() => refs.current[0]?.focus(), 0);
            },
            onFinish: () => {
                enviando.current = false;
                setProcesando(false);
            },
        });
    };

    const repartir = (desde, texto) => {
        const limpio = texto.replace(/\D/g, '').slice(0, LARGO - desde);
        if (!limpio) return;
        const nuevo = [...digitos];
        limpio.split('').forEach((c, i) => {
            nuevo[desde + i] = c;
        });
        setDigitos(nuevo);
        refs.current[Math.min(desde + limpio.length, LARGO - 1)]?.focus();
        if (nuevo.every(Boolean)) enviar(nuevo.join(''));
    };

    const alEscribir = (i) => (e) => {
        const v = e.target.value;
        if (v === '') {
            const nuevo = [...digitos];
            nuevo[i] = '';
            setDigitos(nuevo);
            return;
        }
        repartir(i, v);
    };

    const alTecla = (i) => (e) => {
        if (e.key === 'Backspace' && !digitos[i] && i > 0) {
            refs.current[i - 1]?.focus();
        }
        if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
        if (e.key === 'ArrowRight' && i < LARGO - 1) refs.current[i + 1]?.focus();
    };

    const alPegar = (i) => (e) => {
        e.preventDefault();
        repartir(i, e.clipboardData.getData('text'));
    };

    const reenviar = () => {
        router.post(route('registro-liga.reenviar'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setSegundos(60);
                setDigitos(Array(LARGO).fill(''));
                refs.current[0]?.focus();
            },
        });
    };

    return (
        <AuthShell titulo="Último pase" subtitulo="Confirma tu correo para crear tu liga." headTitle="Confirma tu correo — Liga Manager">
            <Aviso>{flash?.success}</Aviso>

            <p className="text-center text-[15px] leading-relaxed text-slate-700">
                Escribe el código de 6 dígitos que enviamos a{' '}
                <span className="font-bold text-slate-900">{email}</span>.
            </p>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (pin.length === LARGO) enviar(pin);
                }}
                className="mt-6"
            >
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
                            onChange={alEscribir(i)}
                            onKeyDown={alTecla(i)}
                            onPaste={alPegar(i)}
                            onFocus={(e) => e.target.select()}
                            autoFocus={i === 0}
                            aria-label={`Dígito ${i + 1}`}
                            className={`h-14 w-11 rounded-2xl border-0 bg-[#f4f4f4] text-center text-2xl font-extrabold text-slate-900 focus:bg-[#eef6f2] focus:ring-2 sm:w-12 ${
                                error ? 'ring-2 ring-red-400' : 'focus:ring-emerald-500'
                            }`}
                        />
                    ))}
                </div>

                {error && <p className="mt-3 text-center text-sm font-semibold text-red-600">{error}</p>}

                <div className="mt-6">
                    <BotonNegro type="submit" procesando={procesando} disabled={pin.length < LARGO}>
                        {procesando ? 'Verificando…' : 'Confirmar y crear mi liga'}
                    </BotonNegro>
                </div>
                <p className="mt-3 text-center text-xs text-slate-500">
                    Se confirma solo al completar los 6 dígitos.
                </p>
            </form>

            <div className="mt-5 text-center text-sm text-slate-600">
                {segundos > 0 ? (
                    <span>Puedes pedir otro código en {segundos} s</span>
                ) : (
                    <button type="button" onClick={reenviar} className="font-semibold text-emerald-700 underline underline-offset-4">
                        Reenviar código
                    </button>
                )}
                <p className="mt-1 text-xs text-slate-500">El código vence en {vigenciaMinutos} minutos.</p>
            </div>

            <p className="mt-5 text-center text-[15px] text-slate-800">
                ¿Te equivocaste de correo?{' '}
                <Link href={route('registro-liga.create')} className="font-semibold underline underline-offset-4">
                    Volver
                </Link>
            </p>
        </AuthShell>
    );
}
