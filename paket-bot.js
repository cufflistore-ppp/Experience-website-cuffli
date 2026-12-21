// Daftar paket Sewabot. Dipakai di browser (window.NDPAKET) dan di server (require).
// Harga bisa diubah founder di nd_settings/paket_bot/{wa|tg}/paket/{id}/harga.
(function (root) {
  var DEFAULT = {
    wa: [
      { id: 'wa-jpm',  label: 'Bot JPM',     hari: 30, harga: 50000 },
      { id: 'wa-fun',  label: 'Bot Fun',     hari: 30, harga: 25000 },
      { id: 'wa-dual', label: 'Dual Engine', hari: 30, harga: 70000 }
    ],
    tg: [
      { id: 'tg-2h',  label: '2 Hari',   hari: 2,   harga: 2000 },
      { id: 'tg-4h',  label: '4 Hari',   hari: 4,   harga: 4000 },
      { id: 'tg-6h',  label: '6 Hari',   hari: 6,   harga: 6000 },
      { id: 'tg-1m',  label: '1 Minggu', hari: 7,   harga: 7000 },
      { id: 'tg-2m',  label: '2 Minggu', hari: 14,  harga: 14000 },
      { id: 'tg-3m',  label: '3 Minggu', hari: 21,  harga: 21000 },
      { id: 'tg-4m',  label: '4 Minggu', hari: 28,  harga: 28000 },
      { id: 'tg-5m',  label: '5 Minggu', hari: 35,  harga: 35000 },
      { id: 'tg-1b',  label: '1 Bulan',  hari: 30,  harga: 50000 },
      { id: 'tg-2b',  label: '2 Bulan',  hari: 60,  harga: 78000 },
      { id: 'tg-3b',  label: '3 Bulan',  hari: 90,  harga: 98000 },
      { id: 'tg-4b',  label: '4 Bulan',  hari: 120, harga: 130000 }
    ]
  };
  // db = isi nd_settings/paket_bot (boleh null). Harga dari founder menimpa default per id.
  function list(kind, db) {
    var base = DEFAULT[kind] || [];
    var saved = db && db[kind] && db[kind].paket;
    return base.map(function (p) {
      var s = saved && saved[p.id];
      var h = s ? Number(s.harga) : NaN;
      return { id: p.id, kind: kind, label: p.label, hari: p.hari, harga: (isFinite(h) && h > 0) ? h : p.harga };
    });
  }
  function find(kind, id, db) {
    return list(kind, db).filter(function (p) { return p.id === id; })[0] || null;
  }
  var api = { DEFAULT: DEFAULT, list: list, find: find };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.NDPAKET = api;
})(typeof window !== 'undefined' ? window : null);
