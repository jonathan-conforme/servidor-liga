export default function ApplicationLogo({ className = '', alt = 'Liga Manager', ...props }) {
    return (
        <img
            src="/images/logo.webp"
            alt={alt}
            className={`object-contain ${className}`}
            {...props}
        />
    );
}
