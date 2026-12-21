/* v2.0.0: service worker notifikasi HP (Firebase Cloud Messaging, data-only message) */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: "AIzaSyDiAAbFjwGp-1YpW9IE_6Hc68pilFsoBrU",
  authDomain: "nailongjoki.firebaseapp.com",
  projectId: "nailongjoki",
  messagingSenderId: "1045237813",
  appId: "1:1045237813:web:f4fde9fd6992c10762a17c"
});
var messaging = firebase.messaging();
messaging.onBackgroundMessage(function (p) {
  var d = p.data || {};
  self.registration.showNotification(d.title || 'Nailong Digital', {
    body: d.body || '',
    icon: 'nd-logo-search.png',
    badge: 'nd-logo-search.png',
    data: { url: d.url || 'home.html' }
  });
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || 'home.html';
  e.waitUntil(clients.openWindow(url));
});
