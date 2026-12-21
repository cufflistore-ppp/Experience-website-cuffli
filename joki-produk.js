const JOKI_CATALOG_VER = "9";

(function(){
  try {
    var v = localStorage.getItem("voxyy_paket_ver");
    if (v !== JOKI_CATALOG_VER) {
      localStorage.removeItem("voxyy_paket");
      localStorage.setItem("voxyy_paket_ver", JOKI_CATALOG_VER);
    }
  } catch(e) {}
})();


const paketJoki = [
  {
    id: 1,
    label: "1 HARI",
    judul: "Joki 1 Hari",
    deskripsi: "3.000 \u00b7 1 hari",
    harga: 3000,
    durasiHari: 1,
    fitur: [
      "Share SW",
      "Tebar 1 grup",
      "Status dapat dipantau"
    ]
  },
  {
    id: 2,
    label: "2 HARI",
    judul: "Joki 2 Hari",
    deskripsi: "6.000 \u00b7 2 hari",
    harga: 6000,
    durasiHari: 2,
    fitur: [
      "Share SW",
      "Tebar 2 grup",
      "Status dapat dipantau"
    ]
  },
  {
    id: 3,
    label: "3 HARI",
    judul: "Joki 3 Hari",
    deskripsi: "9.000 \u00b7 3 hari",
    harga: 9000,
    durasiHari: 3,
    fitur: [
      "Share SW",
      "Tebar 3 grup",
      "Status dapat dipantau"
    ]
  },
  {
    id: 4,
    label: "4 HARI",
    judul: "Joki 4 Hari",
    deskripsi: "12.000 \u00b7 4 hari",
    harga: 12000,
    durasiHari: 4,
    fitur: [
      "Share SW",
      "Tebar 4 grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  },
  {
    id: 5,
    label: "5 HARI",
    judul: "Joki 5 Hari",
    deskripsi: "15.000 \u00b7 5 hari",
    harga: 15000,
    durasiHari: 5,
    fitur: [
      "Share SW",
      "Tebar 5 grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  },
  {
    id: 6,
    label: "6 HARI",
    judul: "Joki 6 Hari",
    deskripsi: "18.000 \u00b7 6 hari",
    harga: 18000,
    durasiHari: 6,
    fitur: [
      "Share SW",
      "Tebar 6 grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  },
  {
    id: 7,
    label: "1 MINGGU",
    judul: "Joki 1 Minggu",
    deskripsi: "21.000 \u00b7 1 minggu",
    harga: 21000,
    durasiHari: 7,
    fitur: [
      "Share SW",
      "Tebar 7 grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  },
  {
    id: 8,
    label: "2 MINGGU",
    judul: "Joki 2 Minggu",
    deskripsi: "42.000 \u00b7 2 minggu",
    harga: 42000,
    durasiHari: 14,
    fitur: [
      "Share SW",
      "Tebar 27 grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  },
  {
    id: 9,
    label: "1 BULAN",
    judul: "Joki 1 Bulan",
    deskripsi: "76.000 \u00b7 1 bulan",
    harga: 76000,
    durasiHari: 30,
    fitur: [
      "Share SW",
      "Tebar semua grup",
      "Status dapat dipantau",
      "Share ke Saluran WhatsApp Joki"
    ]
  }
];

function formatRp(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

function renderPaketJoki() {
  const container = document.getElementById("paketList");
  if (!container) return;

  container.innerHTML = paketJoki.map(p => {
    const badgeHtml = p.badge
      ? `<span class="paket-badge ${p.badge === "Hot" ? "badge-hot" : "badge-laris"}">${p.badge}</span>`
      : "";
    return `
    <div class="paket-card" style="cursor:pointer" onclick="location.href='joki-format.html?id=${p.id}'">
      <div class="paket-label-row">
        <div class="paket-label">${p.label}</div>
        ${badgeHtml}
      </div>
      <h3>${p.judul}</h3>
      <p>${p.deskripsi}</p>
      <ul>
        ${p.fitur.map(f => `<li><span style="color:#FFC107;margin-right:6px;">✓</span> ${f}</li>`).join("")}
      </ul>
      <div class="harga">${formatRp(p.harga)}</div>
      <a href="joki-format.html?id=${p.id}" class="btn-pesan" style="display:block;text-align:center;text-decoration:none;">
        Pesan Sekarang
      </a>
    </div>
  `;
  }).join("");
}

function tambahPaket(data) {
  const id = paketJoki.length ? Math.max(...paketJoki.map(p => p.id)) + 1 : 1;
  paketJoki.push({
    id,
    label: data.label || "BARU",
    judul: data.judul || "Paket Baru",
    deskripsi: data.deskripsi || "",
    harga: data.harga || 1000,
    fitur: data.fitur || ["Order langsung di web", "Status dapat dipantau"]
  });
  renderPaketJoki();
  localStorage.setItem("voxyy_paket_ver", JOKI_CATALOG_VER); localStorage.setItem("voxyy_paket", JSON.stringify(paketJoki));
}

function loadPaketFromStorage() {
  // Sumber utama: daftar paket di kode ini. Bila founder mengatur paket di Firebase,
  // daftar realtime di bawah yang menimpa, supaya paket baru langsung muncul di semua HP.
  try { localStorage.removeItem("voxyy_paket"); } catch (e) {}
}

function listenPaketRealtime() {
  if (!window.NDDB || !NDDB.on) return;
  NDDB.on("nd_settings/paket", function (arr) {
    if (!Array.isArray(arr) || !arr.length) return;
    const list = arr.filter(p => p && p.id != null && p.harga != null);
    if (!list.length) return;
    paketJoki.length = 0;
    list.forEach(p => paketJoki.push(p));
    renderPaketJoki();
  });
}

document.addEventListener("DOMContentLoaded", function() {
  loadPaketFromStorage();
  renderPaketJoki();
  listenPaketRealtime();
});
