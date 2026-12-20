const VARIANTES = {
    success: 'badge-success',
    danger: 'badge-danger',
    warning: 'badge-warning',
    info: 'badge-info',
    neutral: 'badge-neutral',
};

/**
 * Insignia de estado. Uso: <StatusBadge variant="success">Activo</StatusBadge>
 * o <StatusBadge active={equipo.activo} />
 */
export default function StatusBadge({ variant, active, children, className = '' }) {
    const tipo = variant ?? (active ? 'success' : 'danger');
    const texto = children ?? (active ? 'Activo' : 'Inactivo');

    return (
        <span className={`badge ${VARIANTES[tipo] ?? VARIANTES.neutral} ${className}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {texto}
        </span>
    );
}
