/* Navigation: Sewabot | Joki kontak | Antrian | Home | Rental | Riwayat | Akun */
(function(){
 var ITEMS=[
  ['botwa.html','fa-brands fa-whatsapp','Sewabot','sewabot'],
  ['joki.html','fa-solid fa-wand-magic-sparkles','Joki kontak','joki'],
  ['antrian.html','fa-solid fa-list-check','Antrian','antrian'],
  ['home.html','fa-solid fa-house','Home','home'],
  ['rental.html','fa-solid fa-clock','Rental','rental'],
  ['riwayat.html','fa-solid fa-clock-rotate-left','Riwayat','riwayat'],
  ['akun.html','fa-solid fa-user','Akun','akun']
 ];
 function key(){var p=(location.pathname.split('/').pop()||'home.html').toLowerCase();if(/botwa|pairing|dual|fun|jpm/.test(p))return'sewabot';if(/joki|push-kontak/.test(p))return'joki';if(/antrian/.test(p))return'antrian';if(/rental/.test(p))return'rental';if(/riwayat|jasweb/.test(p))return'riwayat';if(/akun|login|register|topup|pembayaran/.test(p))return'akun';if(/index|home|^$/.test(p))return'home';return'';}
 function render(){var n=document.querySelector('.bottom-nav');if(!n||/admin|founder/i.test(location.pathname))return;n.className='bottom-nav nav-5 nav-float-neo nav-seven';var k=key();n.innerHTML=ITEMS.map(function(x){return '<a href="'+x[0]+'" class="nav-item'+(k===x[3]?' active':'')+'" data-nav="'+x[3]+'"><span class="nav-icon-wrap"><i class="'+x[1]+'"></i></span><span class="nav-label">'+x[2]+'</span></a>';}).join('');}
 document.addEventListener('DOMContentLoaded',render);
})();