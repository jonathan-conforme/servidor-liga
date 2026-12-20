import { Link, useForm } from '@inertiajs/react';
import AuthShell, {
    Aviso,
    BotonGoogle,
    BotonNegro,
    CampoClave,
    CampoPill,
    Separador,
} from '@/Components/Auth/AuthShell';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        cedula: '',
        password: '',
        remember: true,
    });

    const enviar = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <AuthShell titulo="Entra a la cancha" subtitulo="Retoma tu jornada donde la dejaste." headTitle="Iniciar sesión — Liga Manager">
            <Aviso>{status}</Aviso>

            <BotonGoogle href={route('auth.google')}>Continuar con Google</BotonGoogle>

            <Separador>o</Separador>

            <form onSubmit={enviar} noValidate className="space-y-3">
                <CampoPill
                    type="text"
                    name="cedula"
                    value={data.cedula}
                    onChange={(e) => setData('cedula', e.target.value)}
                    placeholder="Cédula o correo"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    error={errors.cedula}
                />
                <CampoClave
                    name="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder="Contraseña"
                    autoComplete="current-password"
                    error={errors.password}
                />

                <div className="flex items-center justify-between px-1 pb-1 pt-1 text-sm">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-700">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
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

                <BotonNegro type="submit" procesando={processing}>
                    {processing ? 'Calentando motores…' : 'Entrar a mi liga'}
                </BotonNegro>
            </form>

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
