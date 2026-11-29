(function(){
  function lock(el){
    if(!el) return;
    el.setAttribute('draggable','false');
    el.style.webkitUserDrag = 'none';
    el.style.userSelect = 'none';
    el.addEventListener('contextmenu', function(e){ e.preventDefault(); return false; });
    el.addEventListener('dragstart', function(e){ e.preventDefault(); return false; });
  }
  function run(){
    document.querySelectorAll('img, video.banner-full, .logo-text-wrap, .nd-brand-text, .brand').forEach(lock);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  // block common save shortcuts on media
  document.addEventListener('keydown', function(e){
    if((e.ctrlKey||e.metaKey) && (e.key==='s'||e.key==='S')) {
      var t = e.target;
      if(t && (t.tagName==='IMG'||t.tagName==='VIDEO')) e.preventDefault();
    }
  }, true);
})();
