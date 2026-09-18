// Service worker: shows push notifications and keeps the push subscription alive.

// Take over as soon as a new version is installed, so fixes here reach
// devices without waiting for every tab to close.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const DEFAULT_TITLE = "Gratitude Token";
const DEFAULT_BODY = "Someone just passed it forward ✦";

self.addEventListener("push", (event) => {
  // Always show something: browsers revoke push permission from sites that
  // receive a push and stay silent.
  let data = {};
  if (event.data) {
    try {
      data = event.data.json() ?? {};
    } catch {
      data = { body: event.data.text() };
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || DEFAULT_TITLE, {
      body: data.body || DEFAULT_BODY,
      icon: "/icon.png",
      badge: "/badge.png", // Android draws this as a single-colour silhouette
      tag: data.token || "gratitude",
      renotify: true,
      data: { token: data.token },
    }),
  );
});

// The browser dropped or rotated the subscription. Subscribe again with the
// same key and tell the server, or every card this device follows goes quiet.
self.addEventListener("pushsubscriptionchange", (event) => {
  const old = event.oldSubscription;
  event.waitUntil(
    (async () => {
      const subscription =
        event.newSubscription ||
        (old &&
          (await self.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: old.options.applicationServerKey,
          })));
      if (!old || !subscription) return;
      await fetch("/api/push/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ oldEndpoint: old.endpoint, subscription: subscription.toJSON() }),
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const token = event.notification.data?.token;
  const path = token ? `/c/${token}` : "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => new URL(client.url).pathname === path);
      return open ? open.focus() : self.clients.openWindow(path);
    }),
  );
});
