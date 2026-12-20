import { Link, useForm } from '@inertiajs/react';
import AuthShell, {
    BotonGoogle,
    BotonNegro,
    CampoClave,
    CampoPill,
    Separador,
} from '@/Components/Auth/AuthShell';
import { cedulaEcuatorianaValida } from '@/Components/Auth/FootballAuthKit';

export default function RegistroLiga() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        nombre_liga: '',
        email: '',
        cedula: '',
        telefono: '',
        password: '',
        password_confirmation: '',
    });

    const enviar = (e) => {
        e.preventDefault();
        post(route('registro-liga.store'));
    };

    const soloDigitos = (campo, max) => (e) =>
        setData(campo, e.target.value.replace(/\D/g, '').slice(0, max));

    const cedulaMal = data.cedula.length === 10 && !cedulaEcuatorianaValida(data.cedula);

    return (
        <AuthShell titulo="Crea tu liga" subtitulo="Plan Gratis de 15 días, sin tarjeta." headTitle="Crear mi liga — Liga Manager">
            <BotonGoogle href={route('auth.google')}>Registrarme con Google</BotonGoogle>

            <Separador>o con tu correo</Separador>

            <form onSubmit={enviar} noValidate className="space-y-3">
                <CampoPill
                    type="text"
                    value={data.nombre_liga}
                    onChange={(e) => setData('nombre_liga', e.target.value)}
                    placeholder="Nombre de tu liga"
                    error={errors.nombre_liga}
                />
                <CampoPill
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Tu nombre completo"
                    autoComplete="name"
                    error={errors.name}
                />
                <CampoPill
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="Correo electrónico"
                    autoComplete="email"
                    autoCapitalize="none"
                    error={errors.email}
                />
                <div className="grid grid-cols-2 gap-2">
                    <CampoPill
                        type="text"
                        inputMode="numeric"
                        value={data.cedula}
                        onChange={soloDigitos('cedula', 10)}
                        placeholder="Cédula"
                        error={errors.cedula || (cedulaMal ? 'Revisa tu cédula' : null)}
                    />
                    <CampoPill
                        type="tel"
                        inputMode="numeric"
                        value={data.telefono}
                        onChange={soloDigitos('telefono', 10)}
                        placeholder="Celular"
                        autoComplete="tel"
                        error={errors.telefono}
                    />
                </div>
                <CampoClave
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder="Contraseña"
                    autoComplete="new-password"
                    error={errors.password}
                />
                <CampoClave
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    placeholder="Repite la contraseña"
                    autoComplete="new-password"
                />

                <div className="pt-2">
                    <BotonNegro type="submit" procesando={processing}>
                        Enviarme el código
                    </BotonNegro>
                </div>
            </form>

            <p className="mt-5 text-center text-xs leading-relaxed text-slate-500">
                Te enviaremos un código de 6 dígitos a tu correo para confirmar tu cuenta.
            </p>
            <p className="mt-4 text-center text-[15px] text-slate-800">
                ¿Ya tienes cuenta?{' '}
                <Link href={route('login')} className="font-semibold underline underline-offset-4">
                    Inicia sesión
                </Link>
            </p>
        </AuthShell>
    );
}
