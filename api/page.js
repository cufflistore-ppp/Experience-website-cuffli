/**
 * Halaman bisa dibagikan dari domain mana pun: /p/:name → isi file :name.html dari domain yang sedang dibuka.
 * Tag og (preview link) otomatis memakai domain tempat link dibuka, bukan domain yang tertulis di file.
 */
const FALLBACK_HOST = 'https://experience-website-cuffli.vercel.app';

module.exports = async function handler(req, res) {
  const name = String((req.query && req.query.name) || 'home').replace(/[^a-z0-9-]/gi, '') || 'home';
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const base = proto + '://' + host;
  let html = '';
  try {
    const r = await fetch(base + '/' + name + '.html');
    if (!r.ok) return res.status(404).send('Halaman tidak ditemukan');
    html = await r.text();
  } catch (e) {
    return res.status(502).send('Gagal memuat halaman');
  }
  html = html.split(FALLBACK_HOST).join(base);
  html = html.replace(/<head([^>]*)>/i, '<head$1><base href="' + base + '/">');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60');
  res.status(200).send(html);
};
