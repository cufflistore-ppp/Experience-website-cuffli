/**
 * Preview link produk (Open Graph) — dipanggil lewat rewrite /produk/:id di vercel.json.
 * Domain diambil dari request, jadi link tetap benar walaupun domain web diganti.
 * Data produk dibaca dari nd_produk (RTDB, read publik).
 */
const DB_URL = process.env.FIREBASE_DATABASE_URL || 'https://nailongjoki-default-rtdb.asia-southeast1.firebasedatabase.app';

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

module.exports = async function handler(req, res) {
  const id = String((req.query && req.query.id) || '').trim();
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const base = proto + '://' + host;
  const target = base + '/detail-produk.html?id=' + encodeURIComponent(id);

  let item = null;
  if (/^[\w-]{1,80}$/.test(id)) {
    try {
      const r = await fetch(DB_URL + '/nd_produk/' + encodeURIComponent(id) + '.json');
      if (r.ok) item = await r.json();
    } catch (e) { item = null; }
  }

  const judul = (item && item.judul) || 'Produk Nailong Digital';
  const harga = item && item.harga ? 'Rp ' + Number(String(item.harga).replace(/[^\d]/g, '') || 0).toLocaleString('id-ID') : '';
  const desc = [harga, (item && item.deskripsi) || 'Order online, bayar QRIS atau saldo.'].filter(Boolean).join(' · ').slice(0, 200);
  let img = (item && item.img) || '';
  if (!/^https?:\/\//i.test(img)) img = base + '/og-nailong-2026.jpg';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).send(`<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul)} · Nailong Digital</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Nailong Digital">
<meta property="og:title" content="${esc(judul)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(target)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(judul)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body><a href="${esc(target)}">Buka produk</a>
<script>location.replace(${JSON.stringify(target)});</script>
</body></html>`);
};
