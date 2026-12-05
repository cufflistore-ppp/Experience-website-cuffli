/* NAILONG DIGITAL UI polish — shared, dependency-free */
(function(){
  function footer(){
    if(document.querySelector('.nd-version-footer')) return;
    var f=document.createElement('footer'); f.className='nd-version-footer'; f.textContent='NAILONG DIGITAL · v2.0.0'; document.body.appendChild(f);
  }
  document.addEventListener('DOMContentLoaded',footer);
})();
