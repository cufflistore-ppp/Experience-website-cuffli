# NAILONG DIGITAL v2.0.0

## Perubahan utama
- Judul website: 𝙽𝙰𝙸𝙻𝙾𝙽𝙶 𝙳𝙸𝙶𝙸𝚃𝙰𝙻 (font monospace)
- Bottom nav: Sewabot | Joki kontak | Antrian | Home | Rental | Riwayat | Akun
- Hamburger (☰) dipindah ke pojok kanan, sebelah lonceng notif
- Ikon laporan/headset statis di kiri lonceng (bukan floating bergerak)
- Floating laporan & ticker order di bawah banner dihapus
- Tema cream solid, glass/blur dihapus, ikon & teks hitam
- Tools, Baca/Komik, YouTube dihapus dari menu utama & drawer
- Joki: tombol **Pesan Sekarang** → form format (hanya nama store + WA bisa diketik, durasi di [])
- Format joki tidak bisa disalin (user-select disabled)
- Footer **v2.0.0** di semua halaman user
- Maintenance mode (ON/OFF dari Ruangan Founder) + halaman maintenance dengan animasi kunci
- Founder: toggle maintenance, simpan Midtrans key & nomor admin WA
- Rental grid 2 kolom di HP, auto-fill di laptop
- Firebase rules baru: `FIREBASE-RULES-v2.json`

## Cara pakai maintenance
1. Login sebagai founder → buka founder.html
2. Tekan **ON Maintenance** / **OFF Maintenance**
3. Flag disimpan di localStorage + Firebase `settings/maintenance`

## Payment
Isi Server Key & Client Key Midtrans di panel Founder, lalu hubungkan webhook di dashboard Midtrans ke endpoint backend kamu.

## Catatan APK / PWA
Karena konten produk diambil realtime dari Firebase, APK berbasis WebView akan menampilkan data terbaru tanpa perlu update store (asalkan cache tidak agresif). Untuk bug UI, refresh paksa / clear cache WebView.
