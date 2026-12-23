// Una versión nueva de este archivo entra en uso sin esperar a que se cierre la app
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', (event) => {
    if (!event.data) return;

    const { title, ...opciones } = event.data.json();

    event.waitUntil(
        Promise.all([
            self.registration.showNotification(title, { ...opciones, renotify: Boolean(opciones.tag) }),
            // Avisa a los portales abiertos para que actualicen el marcador sin recargar
            clients
                .matchAll({ type: 'window', includeUncontrolled: true })
                .then((ventanas) => ventanas.forEach((v) => v.postMessage({ tipo: 'liga-actualizada' }))),
        ])
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = new URL(event.notification.data?.url || '/', self.location.origin).href;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
            const abierta = ventanas.find((v) => v.url.startsWith(url));
            return abierta ? abierta.focus() : clients.openWindow(url);
        })
    );
});
