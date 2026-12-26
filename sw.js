// الشبكة الأول (عشان أي تعديل يبان)، ولو مفيش نت نرجع للمحفوظ
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.status === 200) { const copy = res.clone(); caches.open('love-v1').then(c => c.put(r, copy)); } return res; }).catch(() => caches.match(r)));
});
