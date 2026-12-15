const CLAVE_PUBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY;

export const pushDisponible = () =>
    window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && Boolean(CLAVE_PUBLICA);

function claveABytes(base64) {
    const relleno = '='.repeat((4 - (base64.length % 4)) % 4);
    const texto = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(texto, (c) => c.charCodeAt(0));
}

export async function activarPush(slug) {
    if (!pushDisponible() || Notification.permission !== 'granted') return;

    await navigator.serviceWorker.register('/sw.js');
    const registro = await navigator.serviceWorker.ready;

    const suscripcion =
        (await registro.pushManager.getSubscription()) ||
        (await registro.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: claveABytes(CLAVE_PUBLICA),
        }));

    await window.axios.post(`/ligas/${slug}/push`, suscripcion.toJSON());
}

export async function desactivarPush(slug) {
    if (!pushDisponible()) return;

    const registro = await navigator.serviceWorker.getRegistration('/');
    const suscripcion = await registro?.pushManager.getSubscription();

    // Solo se deja de seguir esta liga; el dispositivo puede seguir otras
    if (suscripcion) {
        await window.axios.delete(`/ligas/${slug}/push`, { data: { endpoint: suscripcion.endpoint } });
    }
}
