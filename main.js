/* Resalta la categoría visible en la barra (comportamiento sugerido) */
(function(){
  var links=[].slice.call(document.querySelectorAll('.catnav a'));
  var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting&&map[e.target.id]){
        links.forEach(function(l){l.classList.remove('active')});
        var a=map[e.target.id];a.classList.add('active');
        // Centra la pestaña moviendo solo la barra de lado; scrollIntoView movía la página entera en el celular.
        var bar=a.closest('ul');
        if(bar){
          var off=a.getBoundingClientRect().left-bar.getBoundingClientRect().left;
          bar.scrollTo({left:bar.scrollLeft+off-(bar.clientWidth-a.offsetWidth)/2,behavior:'smooth'});
        }
      }
    });
  },{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s)});
})();

// Carrusel de fichas: foto unos segundos, luego el video completo, y vuelve a la foto.
document.querySelectorAll('[data-carousel]').forEach(function(c){
  var track=c.querySelector('.mc-track'), dots=[].slice.call(c.querySelectorAll('.mc-dots button')),
      video=c.querySelector('video'), idx=0, timer=null, visible=false;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i){ idx=i; track.scrollTo({left:i*track.clientWidth,behavior:still?'auto':'smooth'}); sync(); }
  function sync(){
    dots.forEach(function(d,j){ d.setAttribute('aria-current', j===idx?'true':'false'); });
    clearTimeout(timer);
    if(idx===1){ video.currentTime=0; if(visible) video.play().catch(function(){}); }
    else { video.pause(); if(visible && !still) timer=setTimeout(function(){ go(1); },3500); }
  }
  video.addEventListener('ended',function(){ go(0); });
  dots.forEach(function(d,j){ d.addEventListener('click',function(){ go(j); }); });
  track.addEventListener('scroll',function(){
    var i=Math.round(track.scrollLeft/track.clientWidth); if(i!==idx){ idx=i; sync(); }
  },{passive:true});
  new IntersectionObserver(function(e){ visible=e[0].isIntersecting; if(visible) sync(); else { clearTimeout(timer); video.pause(); } },{threshold:.5}).observe(c);
});

// Carrusel de Mila en el arco: cambia de foto cada 4 s.
document.querySelectorAll('[data-fade]').forEach(function(box){
  var imgs=[].slice.call(box.querySelectorAll('img')), dots=[].slice.call(box.parentNode.querySelectorAll('.arch-dots i')), i=0;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || imgs.length<2) return;
  setInterval(function(){
    imgs[i].classList.remove('is-on'); dots[i]&&dots[i].classList.remove('is-on');
    i=(i+1)%imgs.length;
    imgs[i].classList.add('is-on'); dots[i]&&dots[i].classList.add('is-on');
  },4000);
});
