/* Product page effects (3 Dec 2026): picture zoom on mouse hover, soft fade when the picture changes,
   and sections rising into view on scroll. Works on any page the shop draws (watches #shop). */
(function(){
  var main=document.getElementById('shop'); if(!main) return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE=window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'}):null;

  function wire(){
    var g=main.querySelector('.pdetail .gmain'); if(!g||g.dataset.fx) return; g.dataset.fx='1';
    var img=g.querySelector('img');
    if(FINE&&!RM&&img){
      g.addEventListener('pointermove',function(e){var r=g.getBoundingClientRect();g.style.setProperty('--zx',((e.clientX-r.left)/r.width*100)+'%');g.style.setProperty('--zy',((e.clientY-r.top)/r.height*100)+'%');});
      g.addEventListener('pointerenter',function(){g.classList.add('zoom');});
      g.addEventListener('pointerleave',function(){g.classList.remove('zoom');});
    }
    if(img&&!RM&&'MutationObserver' in window){
      new MutationObserver(function(){g.classList.add('swap');setTimeout(function(){g.classList.remove('swap');},60);}).observe(img,{attributes:true,attributeFilter:['src']});
    }
    if(io&&!RM){
      var els=main.querySelectorAll('.pdetail .pinfo h2, .pdetail .ticks li, .pdetail .specs, .pdetail .steps-ol li, .shop .assure li, .shop .more .pcard');
      els.forEach(function(el,i){
        var r=el.getBoundingClientRect(); if(r.top<innerHeight) return; // already on screen: leave it
        el.classList.add('pd-rv'); el.style.setProperty('--d',((i%4)*70)+'ms'); io.observe(el);
      });
    }
  }
  new MutationObserver(function(){ if(main.querySelector('.pdetail')) wire(); }).observe(main,{childList:true,subtree:true});
  wire();
})();
