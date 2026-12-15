self.addEventListener('push', (event) => {
    if (!event.data) return;

    const { title, ...opciones } = event.data.json();

    event.waitUntil(
        self.registration.showNotification(title, { ...opciones, renotify: Boolean(opciones.tag) })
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
