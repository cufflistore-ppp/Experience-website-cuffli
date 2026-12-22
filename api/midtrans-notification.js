/**
 * Webhook pembayaran Midtrans (Vercel Serverless Function).
 * URL: https://DOMAIN/api/midtrans-notification
 *
 * Env yang wajib diisi di Vercel → Settings → Environment Variables:
 *  - MIDTRANS_SERVER_KEY   : Server Key dari dashboard Midtrans (JANGAN ditaruh di frontend)
 *  - FIREBASE_DB_SECRET    : Database secret / token admin Firebase RTDB
 *  - FIREBASE_DATABASE_URL : (opsional) default ke database nailongjoki
 *
 * Alur: Midtrans kirim notifikasi → cek signature SHA512 → update orders/{kode}.status
 */
const crypto = require('crypto');

const DEFAULT_DB =
  'https://nailongjoki-default-rtdb.asia-southeast1.firebasedatabase.app';

function keyOf(orderId) {
  return String(orderId || '').trim().toUpperCase().replace(/[.#$\[\]\/]/g, '_');
}


async function activateAfterPaid(dbUrl, secret, key) {
  const q = '?auth=' + encodeURIComponent(secret);
  const g = await fetch(dbUrl + '/orders/' + key + '.json' + q);
  const o = (await g.json()) || {};
  if (!o.uid) return;
  const now = Date.now();
  const kind = String(o.kind || '');
  let patch = null;
  let path = null;
  if (kind === 'botsub_wa' || kind === 'botsub_tg') {
    const k = kind === 'botsub_wa' ? 'wa' : 'tg';
    path = '/nd_users/' + o.uid + '/botSub/' + k + '.json';
    // Perpanjangan menambah dari sisa masa aktif, jadi tidak ada hari yang hilang.
    const cur = (await (await fetch(dbUrl + '/nd_users/' + o.uid + '/botSub/' + k + '.json' + q)).json()) || {};
    const base = Math.max(now, Number(cur.until) || 0);
    const days = Number(o.hari) > 0 ? Number(o.hari) : 30;
    patch = { until: base + days * 86400000, paidAt: now, orderKode: o.kode || key };
  } else if (kind === 'role_partner' || kind === 'role_paid_promote') {
    path = '/nd_users/' + o.uid + '.json';
    patch = { role: kind === 'role_partner' ? 'partner' : 'paid_promote', roleUpdatedAt: now, storeEnabled: true, groupJoined: true, roleOrderKode: o.kode || key };
  }
  if (!path) return;
  await fetch(dbUrl + path + q, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch)
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return res.status(500).json({ ok: false, error: 'MIDTRANS_SERVER_KEY belum diset' });
  }

  // 1) Verifikasi signature (wajib) — cegah notifikasi palsu
  const expected = crypto
    .createHash('sha512')
    .update(String(body.order_id) + String(body.status_code) + String(body.gross_amount) + serverKey)
    .digest('hex');
  if (!body.signature_key || expected !== body.signature_key) {
    return res.status(401).json({ ok: false, error: 'Signature tidak valid' });
  }

  // 2) Tentukan status baru dari Midtrans
  const trx = String(body.transaction_status || '');
  const fraud = String(body.fraud_status || '');
  let newStatus = null;
  if (trx === 'settlement' || (trx === 'capture' && fraud === 'accept')) newStatus = 'paid';
  else if (['deny', 'cancel', 'expire', 'failure'].indexOf(trx) >= 0) newStatus = 'gagal';

  // 3) Tulis ke Firebase RTDB (pakai secret, melewati rules client)
  const dbSecret = process.env.FIREBASE_DB_SECRET;
  if (newStatus && dbSecret) {
    const dbUrl = (process.env.FIREBASE_DATABASE_URL || DEFAULT_DB).replace(/\/$/, '');
    // order_id Midtrans = KODE_xxxx (akhiran per percobaan bayar), jadi ambil kode aslinya
    const baseKey = keyOf(String(body.order_id).split('_')[0]);
    const url = dbUrl + '/orders/' + baseKey + '.json?auth=' + encodeURIComponent(dbSecret);
    try {
      // Cegah aktivasi ganda kalau Midtrans mengirim notifikasi yang sama lebih dari sekali
      const prevRes = await fetch(url);
      const prev = (await prevRes.json()) || {};
      const alreadyPaid = prev.status === 'paid';
      const r = await fetch(url, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          midtransStatus: trx,
          midtransOrderId: String(body.order_id),
          paidAt: newStatus === 'paid' ? Date.now() : null,
          updatedAt: Date.now()
        })
      });
      if (!r.ok) {
        return res.status(502).json({ ok: false, error: 'Gagal update database' });
      }
      // Setelah dibayar: aktifkan role partner/paid promote atau langganan bot
      if (newStatus === 'paid' && !alreadyPaid) {
        try { await activateAfterPaid(dbUrl, dbSecret, baseKey); } catch (e) { /* log saja */ }
      }
    } catch (e) {
      return res.status(502).json({ ok: false, error: 'Database tidak bisa dihubungi' });
    }
  }

  // Midtrans butuh status 200 supaya tidak mengirim ulang
  return res.status(200).json({ ok: true, status: newStatus || trx });
};
