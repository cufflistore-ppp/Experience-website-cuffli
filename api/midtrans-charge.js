/**
 * Charge Midtrans Core API untuk satu metode bayar yang dipilih pembeli di popup website.
 * Uang masuk ke rekening Midtrans, tampilan popup dibuat sendiri di website.
 *
 * POST /api/midtrans-charge
 * Body: { kode, method, fee }   Header: Authorization: Bearer <idToken Firebase>
 * fee = biaya admin yang ditampilkan di halaman (0–100), dibatasi di server.
 * method: bri | bni | bsi | seabank | qris | gopay | shopeepay | dana
 *
 * Balas (sesuai metode):
 *  - VA bank   : { va: { bank, number } }
 *  - QR        : { qr_url }                 (gambar QR dari Midtrans)
 *  - e-wallet  : { deeplink_url }           (buka aplikasi)
 *
 * Harga dihitung di server dari data pesanan, bukan dari browser.
 *
 * Env Vercel:
 *  - MIDTRANS_SERVER_KEY   : Server Key production
 *  - FIREBASE_DB_SECRET    : untuk membaca pesanan dan harga paket
 *  - FIREBASE_DATABASE_URL : (opsional)
 *  - MIDTRANS_ENV          : (opsional) "sandbox" untuk tes. Kosong = production.
 *
 * CATATAN: nama payment_type BSI, SeaBank, dan DANA belum terkonfirmasi dari dokumentasi.
 * Kalau Midtrans menolak, pesan errornya akan muncul di popup dan nama type-nya bisa
 * diganti di METHODS di bawah.
 */
const DB_URL = (process.env.FIREBASE_DATABASE_URL || 'https://nailongjoki-default-rtdb.asia-southeast1.firebasedatabase.app').replace(/\/$/, '');
const API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyDiAAbFjwGp-1YpW9IE_6Hc68pilFsoBrU';
const API_BASE = process.env.MIDTRANS_ENV === 'sandbox' ? 'https://api.sandbox.midtrans.com' : 'https://api.midtrans.com';
const EXPIRY_MINUTES = 20;

const METHODS = {
  bri:       { type: 'bank_transfer', bank: 'bri' },
  bni:       { type: 'bank_transfer', bank: 'bni' },
  bsi:       { type: 'bsi' },
  seabank:   { type: 'seabank' },
  qris:      { type: 'qris', body: { qris: { acquirer: 'gopay' } } },
  gopay:     { type: 'gopay', body: { gopay: { enable_callback: true } } },
  shopeepay: { type: 'shopeepay', body: { shopeepay: {} } },
  dana:      { type: 'dana', body: { dana: {} } }
};

async function verifyCaller(idToken) {
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
  });
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.users && j.users[0];
  return u ? { uid: u.localId } : null;
}

// Baca: tanpa login (rules membolehkan orders dan nd_settings dibaca publik).
// Tulis: pakai token login pembeli, sehingga tidak perlu FIREBASE_DB_SECRET.
function dbUrl(path, auth) {
  const a = auth || process.env.FIREBASE_DB_SECRET || '';
  return DB_URL + '/' + path + '.json' + (a ? '?auth=' + encodeURIComponent(a) : '');
}

function formatMidtransTime(d) {
  const wib = new Date(d.getTime() + 7 * 3600000);
  const p = n => String(n).padStart(2, '0');
  return wib.getUTCFullYear() + '-' + p(wib.getUTCMonth() + 1) + '-' + p(wib.getUTCDate()) + ' ' +
    p(wib.getUTCHours()) + ':' + p(wib.getUTCMinutes()) + ':' + p(wib.getUTCSeconds()) + ' +0700';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method tidak diizinkan' });

  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return res.status(500).json({ ok: false, error: 'Env MIDTRANS_SERVER_KEY belum diset' });

  const idToken = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const kode = String(body.kode || '').trim().toUpperCase();
  const method = String(body.method || '').toLowerCase();
  if (!idToken) return res.status(401).json({ ok: false, error: 'Silakan login dulu' });
  if (!/^[A-Z]+-[A-Z0-9]{4,12}$/.test(kode)) return res.status(400).json({ ok: false, error: 'Kode pesanan tidak valid' });
  if (!METHODS[method]) return res.status(400).json({ ok: false, error: 'Metode bayar tidak dikenal' });

  const caller = await verifyCaller(idToken);
  if (!caller) return res.status(401).json({ ok: false, error: 'Login tidak valid' });

  // 1) Ambil pesanan, pastikan milik pemanggil dan belum dibayar
  const o = (await (await fetch(dbUrl('orders/' + kode))).json()) || null;
  if (!o) return res.status(404).json({ ok: false, error: 'Pesanan belum tersimpan. Coba buka ulang dari riwayat.' });
  if (o.uid !== caller.uid) return res.status(403).json({ ok: false, error: 'Pesanan ini bukan milikmu' });
  if (o.acc === true || /sukses|selesai|paid|lunas/i.test(String(o.status || ''))) {
    return res.status(409).json({ ok: false, error: 'Pesanan ini sudah dibayar' });
  }

  // 2) Hitung harga di server
  let amount = 0;
  const kind = String(o.kind || '');
  if (kind === 'botsub_wa' || kind === 'botsub_tg') {
    const pr = (await (await fetch(dbUrl('nd_settings/paket_bot'))).json()) || {};
    const pk = require('../paket-bot.js').find(kind === 'botsub_wa' ? 'wa' : 'tg', String(o.paketId || ''), pr);
    amount = pk ? Number(pk.harga) || 0 : 0;
  } else {
    amount = Number(o.amount || o.harga || o.finalAmount || 0);
  }
  amount = Math.round(amount);
  // Biaya admin (0–100) yang sudah ditampilkan ke pembeli ikut ditagihkan, dibatasi di server.
  const fee = Math.min(100, Math.max(0, Math.round(Number(body.fee) || 0)));
  amount += fee;
  if (!amount || amount < 1 || amount > 50000000) {
    return res.status(400).json({ ok: false, error: 'Nominal pesanan tidak valid' });
  }

  // 3) Charge ke Midtrans. order_id unik per percobaan: KODE_xxxx
  const cfg = METHODS[method];
  const orderId = kode + '_' + Date.now().toString(36);
  const finishUrl = 'https://' + (req.headers.host || 'localhost') + '/riwayat.html';
  const payload = {
    payment_type: cfg.type,
    transaction_details: { order_id: orderId, gross_amount: amount },
    custom_expiry: { order_time: formatMidtransTime(new Date()), expiry_duration: EXPIRY_MINUTES, unit: 'minute' },
    item_details: [{ id: kode, price: amount, quantity: 1, name: String(o.paket || o.judul || 'Order Nailong Digital').slice(0, 50) }]
  };
  if (cfg.bank) payload.bank_transfer = { bank: cfg.bank };
  if (cfg.body) {
    Object.keys(cfg.body).forEach(function (k) {
      payload[k] = Object.assign({}, cfg.body[k], cfg.body[k].callback_url === undefined && k !== 'qris' ? { callback_url: finishUrl } : {});
    });
  }

  const auth = 'Basic ' + Buffer.from(serverKey + ':').toString('base64');
  const mRes = await fetch(API_BASE + '/v2/charge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: auth },
    body: JSON.stringify(payload)
  });
  const rawText = await mRes.text().catch(() => '');
  let m = {};
  try { m = JSON.parse(rawText) || {}; } catch (e) { m = {}; }
  if (!mRes.ok || (m.status_code && !/^2/.test(String(m.status_code)))) {
    const msg = (m.validation_messages && m.validation_messages.join(', ')) || m.status_message || ('HTTP ' + mRes.status + ' dari ' + API_BASE + ' - ' + rawText.slice(0, 160));
    const diag = mRes.status === 401 ? ' | cek key: awalan="' + serverKey.slice(0, 11) + '" panjang=' + serverKey.length + ' ada_spasi=' + (/\s/.test(serverKey) ? 'ya' : 'tidak') : '';
    return res.status(502).json({ ok: false, error: 'Midtrans menolak metode ini: ' + msg + diag });
  }

  // 4) Susun data tampilan sesuai jenis metode
  const out = { ok: true, method: method, order_id: orderId, amount: amount, expiry_time: m.expiry_time || '' };
  if (m.va_numbers && m.va_numbers[0]) {
    out.va = { bank: String(m.va_numbers[0].bank || cfg.bank || '').toUpperCase(), number: m.va_numbers[0].va_number };
  } else if (m.permata_va_number) {
    out.va = { bank: 'PERMATA', number: m.permata_va_number };
  } else if (m.bca_va_number || m.bsi_va_number || m.seabank_va_number) {
    out.va = { bank: method.toUpperCase(), number: m.bca_va_number || m.bsi_va_number || m.seabank_va_number };
  }
  const actions = Array.isArray(m.actions) ? m.actions : [];
  const qr = actions.find(a => a.name === 'generate-qr-code');
  const deep = actions.find(a => a.name === 'deeplink-redirect');
  if (qr) out.qr_url = qr.url;
  if (deep) out.deeplink_url = deep.url;
  if (m.qr_string) out.qr_string = m.qr_string;

  // 5) Simpan referensi ke pesanan
  await fetch(dbUrl('orders/' + kode, idToken), {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ midtransOrderId: orderId, payMethod: method, chargeCreatedAt: Date.now() })
  });

  return res.status(200).json(out);
};
