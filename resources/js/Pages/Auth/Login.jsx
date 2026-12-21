import { useEffect, useRef, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import AuthShell, {
    Aviso,
    BotonGoogle,
    BotonNegro,
    CampoClave,
    CampoPill,
    Separador,
} from '@/Components/Auth/AuthShell';
import CodigoOtp from '@/Components/Auth/CodigoOtp';

/* Paso 1: Google o correo.  Paso 2: código de 6 dígitos que llega al correo.
   Quien ya usa cédula y contraseña la conserva como enlace secundario. */

function PasoCorreo({ status, canResetPassword }) {
    const [conClave, setConClave] = useState(false);

    const correo = useForm({ email: '' });
    const clave = useForm({ cedula: '', password: '', remember: true });

    const pedirCodigo = (e) => {
        e.preventDefault();
        correo.post(route('login.codigo.solicitar'));
    };

    const entrarConClave = (e) => {
        e.preventDefault();
        clave.post(route('login'), { onFinish: () => clave.reset('password') });
    };

    return (
        <AuthShell titulo="Entra a la cancha" subtitulo="Retoma tu jornada donde la dejaste." headTitle="Iniciar sesión — Liga Manager">
            <Aviso>{status}</Aviso>

            <BotonGoogle href={route('auth.google')}>Continuar con Google</BotonGoogle>

            <Separador>o</Separador>

            <form onSubmit={pedirCodigo} noValidate className="space-y-3">
                <CampoPill
                    type="email"
                    name="email"
                    value={correo.data.email}
                    onChange={(e) => correo.setData('email', e.target.value)}
                    placeholder="Introduce tu correo electrónico"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    error={correo.errors.email}
                />
                <BotonNegro type="submit" procesando={correo.processing}>
                    {correo.processing ? 'Enviando código…' : 'Continuar con correo electrónico'}
                </BotonNegro>
            </form>

            <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
                Te enviaremos un código de 6 dígitos. No necesitas contraseña.
            </p>

            <div className="mt-6 border-t border-slate-200 pt-5">
                {!conClave ? (
                    <button
                        type="button"
                        onClick={() => setConClave(true)}
                        className="block w-full text-center text-sm font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-900"
                    >
                        Entrar con cédula y contraseña
                    </button>
                ) : (
                    <form onSubmit={entrarConClave} noValidate className="space-y-3">
                        <CampoPill
                            type="text"
                            name="cedula"
                            value={clave.data.cedula}
                            onChange={(e) => clave.setData('cedula', e.target.value)}
                            placeholder="Cédula o correo"
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            autoFocus
                            error={clave.errors.cedula}
                        />
                        <CampoClave
                            name="password"
                            value={clave.data.password}
                            onChange={(e) => clave.setData('password', e.target.value)}
                            placeholder="Contraseña"
                            autoComplete="current-password"
                            error={clave.errors.password}
                        />
                        <div className="flex items-center justify-between px-1 text-sm">
                            <label className="flex cursor-pointer items-center gap-2 text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={clave.data.remember}
                                    onChange={(e) => clave.setData('remember', e.target.checked)}
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                Mantener sesión
                            </label>
                            {canResetPassword && (
                                <Link href={route('password.request')} className="font-semibold text-emerald-700 hover:underline">
                                    ¿Olvidaste tu clave?
                                </Link>
                            )}
                        </div>
                        <BotonNegro type="submit" procesando={clave.processing}>
                            {clave.processing ? 'Entrando…' : 'Entrar con contraseña'}
                        </BotonNegro>
                    </form>
                )}
            </div>

            <p className="mt-6 text-center text-[15px] text-slate-800">
                ¿Aún no tienes liga?{' '}
                <Link href={route('registro-liga.create')} className="font-semibold underline underline-offset-4">
                    Crea la tuya gratis
                </Link>
            </p>
            <p className="mt-1 text-center text-xs text-slate-500">Plan Gratis de 15 días, sin tarjeta.</p>
        </AuthShell>
    );
}

function PasoCodigo({ codigoPara, vigenciaMinutos, segundosReenvio }) {
    const { flash, errors, status } = usePage().props;
    const [segundos, setSegundos] = useState(segundosReenvio || 0);
    const [procesando, setProcesando] = useState(false);
    const otp = useRef(null);
    const enviando = useRef(false);

    useEffect(() => {
        if (segundos <= 0) return undefined;
        const t = setTimeout(() => setSegundos((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [segundos]);

    const verificar = (codigo) => {
        if (enviando.current) return;
        enviando.current = true;
        setProcesando(true);

        router.post(route('login.codigo.verificar'), { codigo }, {
            preserveScroll: true,
            onError: () => otp.current?.limpiar(),
            onFinish: () => {
                enviando.current = false;
                setProcesando(false);
            },
        });
    };

    const reenviar = () => {
        router.post(route('login.codigo.reenviar'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setSegundos(60);
                otp.current?.limpiar();
            },
        });
    };

    const cambiarCorreo = () => router.post(route('login.codigo.cambiar'));

    return (
        <AuthShell titulo="Revisa tu correo" subtitulo="Te enviamos un código para entrar." headTitle="Revisa tu correo — Liga Manager">
            <Aviso>{flash?.success || status}</Aviso>

            <p className="text-center text-[15px] leading-relaxed text-slate-700">
                Escribe el código de 6 dígitos que enviamos a{' '}
                <span className="font-bold text-slate-900">{codigoPara}</span>.
            </p>

            <div className="mt-6">
                <CodigoOtp ref={otp} onCompleto={verificar} error={errors?.codigo} disabled={procesando} />
                {errors?.codigo && (
                    <p className="mt-3 text-center text-sm font-semibold text-red-600" role="alert">
                        {errors.codigo}
                    </p>
                )}
            </div>

            <p className="mt-4 text-center text-xs text-slate-500" aria-live="polite">
                {procesando ? 'Verificando…' : 'Entras solo al completar los 6 dígitos.'}
            </p>

            <div className="mt-5 space-y-1 text-center text-sm text-slate-600">
                <p>¿No ves el correo en tu bandeja de entrada?</p>
                {segundos > 0 ? (
                    <p>Podrás pedir otro código en {segundos} s</p>
                ) : (
                    <button type="button" onClick={reenviar} className="font-semibold text-emerald-700 underline underline-offset-4">
                        Prueba a enviarlo de nuevo
                    </button>
                )}
                <p className="pt-2">¿Correo electrónico incorrecto?</p>
                <button type="button" onClick={cambiarCorreo} className="font-semibold text-emerald-700 underline underline-offset-4">
                    Cambiar correo electrónico
                </button>
                <p className="pt-3 text-xs text-slate-500">
                    El código vence en {vigenciaMinutos} minutos. Si ese correo no tiene cuenta, no recibirás nada:{' '}
                    <Link href={route('registro-liga.create')} className="font-semibold underline underline-offset-2">
                        crea tu liga
                    </Link>
                    .
                </p>
            </div>
        </AuthShell>
    );
}

export default function Login({ status, canResetPassword, codigoPara, vigenciaMinutos, segundosReenvio }) {
    return codigoPara ? (
        <PasoCodigo codigoPara={codigoPara} vigenciaMinutos={vigenciaMinutos} segundosReenvio={segundosReenvio} />
    ) : (
        <PasoCorreo status={status} canResetPassword={canResetPassword} />
    );
}
