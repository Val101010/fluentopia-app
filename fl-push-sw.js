// Fluentopia — primește notificările pe telefon, chiar și când aplicația e închisă.
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");
firebase.initializeApp({ apiKey: "AIzaSyApwqynGPFub7ug987o9zIiL9Cx-QvKd1U", authDomain: "fluentopia-39c53.firebaseapp.com", projectId: "fluentopia-39c53", storageBucket: "fluentopia-39c53.firebasestorage.app", messagingSenderId: "426669481781", appId: "1:426669481781:web:cc9a3bdfe387c81b94b67c" });
const messaging = firebase.messaging();
// Iconița colorată Fluentopia în notificare; badge monocrom (siluetă albă pe
// transparent) pentru bara de stare Android — badge-ul colorat/opac apărea
// ca un pătrățel alb. Mesajele cu payload `notification` sunt afișate de
// Firebase cu icon/badge din server; handlerul de mai jos acoperă mesajele
// data-only, fără dublare.
const FL_ICON = "https://val101010.github.io/fluentopia-app/icon-192.png";
const FL_BADGE = "https://val101010.github.io/fluentopia-app/icon-badge.png?v=2";
messaging.onBackgroundMessage((payload) => {
  if (payload && payload.notification) return; // afișat automat de Firebase
  const d = (payload && payload.data) || {};
  const title = d.title || "Fluentopia";
  self.registration.showNotification(title, {
    body: d.body || "",
    icon: FL_ICON,
    badge: FL_BADGE,
    tag: d.tag || undefined,
    data: { link: d.link || "https://val101010.github.io/fluentopia-app/" },
  });
});
self.addEventListener("notificationclick", (e) => {
  const link = (e.notification && e.notification.data && e.notification.data.link) || "https://val101010.github.io/fluentopia-app/";
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith("https://val101010.github.io/fluentopia-app/") && "focus" in c) return c.focus(); }
    return clients.openWindow(link);
  }));
});
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
