/**
 * Encabezado estándar de página: título, descripción opcional y acciones.
 * Uso: <PageHeader title="Equipos" description="..." actions={<button/>} />
 */
export default function PageHeader({ title, description, actions, className = '' }) {
    return (
        <div className={`mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}>
            <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
            </div>

            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
