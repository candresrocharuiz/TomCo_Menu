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
  var playBtn=c.querySelector('.mc-play'), settle=null, check=null;
  video.muted=true; video.defaultMuted=true; video.setAttribute('muted','');
  function go(i){ idx=i; track.scrollTo({left:i*track.clientWidth,behavior:still?'auto':'smooth'}); sync(); }
  // En el iPhone, Safari no deja arrancar un video que todavía no está a la vista:
  // se espera a que termine de deslizarse y, si aun así no arranca
  // (por ejemplo en modo de bajo consumo), se muestra un botón de play.
  function playNow(){
    if(idx!==1 || !visible) return;
    var p=video.play();
    if(p && p.catch) p.catch(function(){ c.classList.add('needs-tap'); });
    clearTimeout(check);
    check=setTimeout(function(){ if(idx===1 && video.paused) c.classList.add('needs-tap'); },1500);
  }
  function sync(){
    dots.forEach(function(d,j){ d.setAttribute('aria-current', j===idx?'true':'false'); });
    clearTimeout(timer); clearTimeout(settle); clearTimeout(check);
    if(idx===1){ try{ video.currentTime=0; }catch(e){} settle=setTimeout(playNow, still?0:700); }
    else { video.pause(); c.classList.remove('needs-tap'); if(visible && !still) timer=setTimeout(function(){ go(1); },3500); }
  }
  video.addEventListener('playing',function(){ c.classList.remove('needs-tap'); });
  video.addEventListener('ended',function(){ go(0); });
  playBtn && playBtn.addEventListener('click',function(){
    if(idx!==1) go(1);
    video.muted=true; c.classList.remove('needs-tap');
    video.play().catch(function(){ c.classList.add('needs-tap'); });
  });
  dots.forEach(function(d,j){ d.addEventListener('click',function(){ go(j); }); });
  track.addEventListener('scroll',function(){
    var i=Math.round(track.scrollLeft/track.clientWidth); if(i!==idx){ idx=i; sync(); }
    // al deslizar con el dedo, reintenta cuando la tarjeta ya quedó quieta
    if(idx===1 && video.paused){ clearTimeout(settle); settle=setTimeout(playNow,250); }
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
