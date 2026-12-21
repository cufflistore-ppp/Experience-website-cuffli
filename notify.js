/**
 * Kirim notifikasi HP (FCM HTTP v1). POST /api/notify
 * Body: { to: 'founder' | '<uid>', title, body, url }   Header: Authorization: Bearer <idToken Firebase>
 *
 * Env Vercel yang dibutuhkan:
 *  - FIREBASE_SERVICE_ACCOUNT : isi file JSON service account (satu baris)
 *  - FIREBASE_DB_SECRET       : sudah dipakai untuk Midtrans (dipakai untuk baca token)
 *  - FIREBASE_API_KEY         : (opsional) default apiKey web
 */
const crypto = require('crypto');
const DB_URL = process.env.FIREBASE_DATABASE_URL || 'https://nailongjoki-default-rtdb.asia-southeast1.firebasedatabase.app';
const API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyDiAAbFjwGp-1YpW9IE_6Hc68pilFsoBrU';
const FOUNDER = 'raffliraffli649@gmail.com';

function b64url(buf) { return Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }

async function verifyCaller(idToken) {
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
  });
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.users && j.users[0];
  return u ? { uid: u.localId, email: (u.email || '').toLowerCase() } : null;
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + claim).sign(sa.private_key);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + head + '.' + claim + '.' + b64url(sig)
  });
  const j = await r.json();
  return j.access_token;
}

async function tokensFor(to) {
  const path = to === 'founder' ? 'nd_push_staff' : 'nd_push/' + to;
  const secret = process.env.FIREBASE_DB_SECRET || '';
  const r = await fetch(DB_URL + '/' + path + '.json?auth=' + encodeURIComponent(secret));
  if (!r.ok) return [];
  const j = (await r.json()) || {};
  // untuk uid: data per perangkat ada di bawah nd_push/{uid}/{key}
  return Object.values(j).map(function (x) { return x && x.token; }).filter(Boolean);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const auth = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const to = String(body.to || '');
  if (!auth || !to) return res.status(400).json({ ok: false, error: 'bad request' });

  const caller = await verifyCaller(auth);
  if (!caller) return res.status(401).json({ ok: false, error: 'unauthorized' });
  // pengguna biasa hanya boleh kirim ke founder, atau ke dirinya sendiri / oleh founder ke siapa pun
  if (to !== 'founder' && to !== caller.uid && caller.email !== FOUNDER) return res.status(403).json({ ok: false });

  let sa;
  try { sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}'); } catch (e) { sa = {}; }
  if (!sa.private_key) return res.status(500).json({ ok: false, error: 'FIREBASE_SERVICE_ACCOUNT belum diisi' });

  const tokens = await tokensFor(to);
  if (!tokens.length) return res.status(200).json({ ok: true, sent: 0 });
  const at = await accessToken(sa);
  const url = 'https://fcm.googleapis.com/v1/projects/' + (sa.project_id || 'nailongjoki') + '/messages:send';
  const data = {
    title: String(body.title || 'Nailong Digital').slice(0, 120),
    body: String(body.body || '').slice(0, 240),
    url: String(body.url || 'home.html').slice(0, 200)
  };
  let sent = 0;
  await Promise.all(tokens.map(async function (t) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { token: t, data: data, webpush: { headers: { Urgency: 'high' } } } })
    });
    if (r.ok) sent++;
  }));
  return res.status(200).json({ ok: true, sent: sent });
};
