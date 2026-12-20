/**
 * Estado vacío con icono, mensaje y acción opcional.
 * Uso: <EmptyState icon={<GroupsOutlinedIcon />} title="Sin equipos" description="..." action={<button/>} />
 */
export default function EmptyState({ icon, title, description, action, className = '' }) {
    return (
        <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
            {icon && (
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 [&>svg]:h-7 [&>svg]:w-7">
                    {icon}
                </div>
            )}
            <h3 className="text-base font-semibold text-slate-800">{title}</h3>
            {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
