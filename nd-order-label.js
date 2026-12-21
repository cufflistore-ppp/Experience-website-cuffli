/*
 * Label jenis & nama pesanan. Dipakai struk pembayaran dan dashboard founder.
 * Jenis dibaca dari prefix kode (NJ-, ND-, NSB-, NPKO-) dan dari field pesanan.
 */
window.NDOrderLabel = (function () {
  var LABEL = {
    joki: 'Joki Kontak', sewabot: 'Sewabot', push: 'Push Kontak',
    reaction: 'Reaction Saluran WA', jasweb: 'Jasa Web', rental: 'Rental Akun', produk: 'Produk Digital'
  };
  function kindOf(o) {
    o = o || {};
    var pre = String(o.kode || '').split('-')[0].toUpperCase();
    var paket = String(o.paket || o.judul || o.produk || o.layanan || '');
    if (o.kind === 'joki' || pre === 'NJ') return 'joki';
    if (pre === 'NSB' || /botsub/.test(String(o.kind || ''))) return 'sewabot';
    if (pre === 'NPKO' || /push/i.test(paket)) return 'push';
    if (o.coins || /reaction|coin/i.test(paket) || o.kind === 'reaction') return 'reaction';
    if (o.isJasweb || /jasweb|jasa web/i.test(paket)) return 'jasweb';
    if (o.isRental || /rental|sewa akun/i.test(paket)) return 'rental';
    return 'produk';
  }
  // Nama yang ditampilkan: paket/judul yang tersimpan, kalau kosong pakai nama jenisnya
  function text(o) {
    o = o || {};
    var p = o.paket || o.judul || o.produk || o.layanan || o.title || '';
    return String(p).trim() || LABEL[kindOf(o)];
  }
  return { kindOf: kindOf, label: function (o) { return LABEL[kindOf(o)]; }, text: text, LABEL: LABEL };
})();
