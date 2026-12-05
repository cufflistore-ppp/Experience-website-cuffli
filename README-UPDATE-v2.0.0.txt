UPDATE TAMBAHAN — LANDING PAGE & AUTH

- index.html menjadi landing page publik terpisah dari dashboard.
- Dashboard member dipindahkan ke home.html.
- Rujukan internal index.html diarahkan ke home.html.
- Video autoplay di dashboard dihapus dan diganti banner gambar statis.
- Login/daftar memuat global-orders.js sebelum auth.js agar konfigurasi Firebase tersedia.
- Email/password memakai Firebase LOCAL persistence.
- Login Google mencoba popup dan fallback redirect, serta memproses hasil redirect saat kembali.
- Jika sesi Firebase masih aktif, landing/login meneruskan pengguna ke home.html.

PENTING UNTUK GOOGLE LOGIN:
1. Firebase Console → Authentication → Sign-in method → aktifkan Email/Password dan Google.
2. Authentication → Settings → Authorized domains: tambahkan domain produksi.
3. Google Cloud Console → OAuth Client Web: Authorized JavaScript origins harus memuat https://DOMAIN-KAMU.
4. Pastikan domain produksi menggunakan HTTPS.

Pengujian lokal tidak dapat menjamin Google OAuth berhasil pada domain produksi tanpa uji langsung pada Firebase Console dan browser domain tersebut.
