import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Balon, BotonNegro, CampoPill, fontTexto, fontTitulo } from '@/Components/Auth/AuthShell';

/* Bienvenida tras crear la cuenta: una sola cosa por pantalla.
   1) Términos  2) Plan gratis  3) Antes de empezar  4) Cómo te llamas  → guía de inicio de la liga. */

const TOTAL = 4;

function Marco({ paso, titulo, subtitulo, atras, children, pie }) {
    return (
        <div className="flex min-h-dvh flex-col bg-white" style={{ fontFamily: fontTexto }}>
            <Head title="Bienvenida — Liga Manager">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Figtree:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <header className="flex flex-col items-center gap-4 px-6 pt-8">
                <div className="flex items-center gap-2.5">
                    <Balon className="h-9 w-9" />
                    <span className="text-2xl font-extrabold tracking-tight text-slate-900" style={{ fontFamily: fontTitulo }}>
                        LIGA MANAGER
                    </span>
                </div>

                <div className="flex items-center gap-2" role="img" aria-label={`Paso ${paso} de ${TOTAL}`}>
                    {Array.from({ length: TOTAL }, (_, i) => (
                        <span
                            key={i}
                            className={`h-1.5 rounded-full transition-all ${
                                i + 1 === paso ? 'w-8 bg-emerald-600' : i + 1 < paso ? 'w-4 bg-emerald-300' : 'w-4 bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center px-6 py-10">
                <div className="text-center">
                    <h1 className="text-5xl font-extrabold uppercase leading-none text-slate-900 sm:text-6xl" style={{ fontFamily: fontTitulo }}>
                        {titulo}
                    </h1>
                    {subtitulo && <p className="mt-3 text-[15px] text-slate-500">{subtitulo}</p>}
                </div>

                <div className="mt-8">{children}</div>

                {atras && (
                    <button
                        type="button"
                        onClick={atras}
                        className="mx-auto mt-5 block text-sm font-semibold text-slate-500 underline underline-offset-4 hover:text-slate-800"
                    >
                        ← Atrás
                    </button>
                )}
            </main>

            {pie && <footer className="px-6 pb-8 text-center text-sm text-slate-500">{pie}</footer>}
        </div>
    );
}

const Tarjeta = ({ children }) => (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(15,23,42,.15)] sm:p-6">
        {children}
    </div>
);

function Casilla({ checked, onChange, children, id }) {
    return (
        <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug text-slate-800">
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="mt-0.5 h-6 w-6 shrink-0 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>{children}</span>
        </label>
    );
}

export default function Bienvenida({ nombre, correo, diasPrueba }) {
    const [paso, setPaso] = useState(1);
    const { data, setData, post, processing, errors } = useForm({
        acepta_terminos: false,
        acepta_novedades: false,
        name: nombre || '',
    });

    const enviar = (e) => {
        e.preventDefault();
        if (!data.name.trim()) return;
        post(route('tenant.bienvenida.store'));
    };

    if (paso === 1) {
        return (
            <Marco
                paso={1}
                titulo="Vamos a crear tu cuenta"
                subtitulo="Algunas cosas para que revises"
                pie={
                    <>
                        Correo verificado: <span className="font-semibold text-slate-700">{correo}</span>
                        <br />
                        <Link href={route('logout')} method="post" as="button" className="underline underline-offset-4 hover:text-slate-800">
                            Usar un correo electrónico diferente
                        </Link>
                    </>
                }
            >
                <Tarjeta>
                    <div className="space-y-4">
                        <Casilla id="terminos" checked={data.acepta_terminos} onChange={(v) => setData('acepta_terminos', v)}>
                            Acepto los <strong>Términos de uso</strong> y la <strong>Política de privacidad</strong> de Liga Manager, y
                            confirmo que tengo al menos 18 años.
                        </Casilla>
                        <Casilla id="novedades" checked={data.acepta_novedades} onChange={(v) => setData('acepta_novedades', v)}>
                            Quiero recibir correos con novedades y consejos para mi liga. Puedes darte de baja cuando quieras. (opcional)
                        </Casilla>
                        {errors.acepta_terminos && <p className="text-sm font-semibold text-red-600">{errors.acepta_terminos}</p>}
                    </div>
                    <div className="mt-6">
                        <BotonNegro type="button" disabled={!data.acepta_terminos} onClick={() => setPaso(2)}>
                            Crear cuenta
                        </BotonNegro>
                    </div>
                </Tarjeta>
            </Marco>
        );
    }

    if (paso === 2) {
        const incluye = [
            'Tablas, goleadores y fixture automáticos',
            'Panel en vivo con alertas',
            'Portal público para la hinchada',
            'Torneos, categorías y equipos de tu liga',
        ];

        return (
            <Marco paso={2} titulo="Planes que crecen contigo" atras={() => setPaso(1)}>
                <Tarjeta>
                    <p className="text-2xl font-extrabold text-slate-900">Plan Gratis</p>
                    <p className="text-sm text-slate-500">Conoce Liga Manager sin compromiso</p>
                    <p className="mt-4 text-4xl font-extrabold text-slate-900">
                        0 $ <span className="text-base font-semibold text-slate-500">· {diasPrueba} días de prueba</span>
                    </p>
                    <div className="mt-5">
                        <BotonNegro type="button" onClick={() => setPaso(3)}>
                            Empezar gratis
                        </BotonNegro>
                    </div>
                    <ul className="mt-6 space-y-3 border-t border-slate-200 pt-5">
                        {incluye.map((t) => (
                            <li key={t} className="flex items-start gap-3 text-[15px] text-slate-700">
                                <span className="mt-0.5 text-emerald-600" aria-hidden="true">✓</span>
                                {t}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-5 text-xs text-slate-500">Sin tarjeta de crédito.</p>
                </Tarjeta>
            </Marco>
        );
    }

    if (paso === 3) {
        const puntos = [
            { t: 'Tus datos son solo tuyos', d: 'Cada liga está aislada de las demás.', c: 'bg-indigo-100 text-indigo-700', i: '🔒' },
            { t: 'Portal público incluido', d: 'La hinchada ve resultados y posiciones sin registrarse.', c: 'bg-emerald-100 text-emerald-700', i: '⚽' },
            { t: `${diasPrueba} días sin costo`, d: 'Al terminar decides si sigues. No pedimos tarjeta.', c: 'bg-amber-100 text-amber-700', i: '🎁' },
        ];

        return (
            <Marco
                paso={3}
                titulo="Antes de empezar"
                subtitulo="Algunas cosas que debes saber, además de una configuración rápida"
                atras={() => setPaso(2)}
            >
                <Tarjeta>
                    <ul className="space-y-5">
                        {puntos.map((p) => (
                            <li key={p.t} className="flex items-start gap-4">
                                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ${p.c}`} aria-hidden="true">
                                    {p.i}
                                </span>
                                <p className="text-[15px] leading-snug text-slate-700">
                                    <strong className="text-slate-900">{p.t}:</strong> {p.d}
                                </p>
                            </li>
                        ))}
                    </ul>
                </Tarjeta>
                <div className="mt-5">
                    <BotonNegro type="button" onClick={() => setPaso(4)}>
                        Continuar
                    </BotonNegro>
                </div>
            </Marco>
        );
    }

    return (
        <Marco paso={4} titulo="¿Cómo te llamas?" subtitulo="Así te saludaremos en tu panel." atras={() => setPaso(3)}>
            <form onSubmit={enviar} noValidate className="space-y-3">
                <CampoPill
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Introduce tu nombre"
                    autoComplete="name"
                    autoFocus
                    error={errors.name}
                />
                <BotonNegro type="submit" procesando={processing} disabled={!data.name.trim()}>
                    {processing ? 'Guardando…' : 'Continuar'}
                </BotonNegro>
            </form>
        </Marco>
    );
}
