/* Public maintenance gate. Founder controls /siteConfig/maintenance in RTDB. */
(function(){
 var BYPASS=/^founder\.html$/i;
 var path=(location.pathname.split('/').pop()||'home.html');
 if(BYPASS.test(path)) return;
 function show(data){
  if(!data || data.enabled!==true) return;
  if(document.getElementById('ndMaintenance')) return;
  var root=document.createElement('main');root.id='ndMaintenance';root.innerHTML='<section class="nd-maint-card"><div class="nd-maint-icon"><i class="fa-solid fa-screwdriver-wrench"></i></div><div class="nd-maint-kicker">NAILONG DIGITAL</div><h1>Website Sedang Maintenance</h1><p>Kami sedang melakukan peningkatan sistem agar layanan lebih stabil dan nyaman digunakan.</p><div class="nd-maint-status"><span></span> Sistem sedang diperbarui</div><small>Silakan kembali beberapa saat lagi.</small><b>— NAILONG DIGITAL</b></section>';
  document.body.appendChild(root);
 }
 function listen(){
  try{
   if(typeof firebase==='undefined'||!firebase.database) return;
   if(!firebase.apps.length) firebase.initializeApp({apiKey:'AIzaSyDiAAbFjwGp-1YpW9IE_6Hc68pilFsoBrU',authDomain:'nailongjoki.firebaseapp.com',databaseURL:'https://nailongjoki-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'nailongjoki',storageBucket:'nailongjoki.firebasestorage.app',messagingSenderId:'1045237813',appId:'1:1045237813:web:f4fde9fd6992c10762a17c'});
   firebase.database().ref('siteConfig/maintenance').on('value',function(s){show(s.val());});
  }catch(e){console.warn('Maintenance status unavailable',e)}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',listen);else listen();
})();
