/* "Wow" layer (3 Dec 2026): picture-morph page change, 3D tilt + glare cards, hero sparkles, second marquee.
   Remove this file's <script> tag (and shop-wow.css) to undo. */
(function(){
  var main=document.getElementById('shop'); if(!main) return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE=window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1) tapped picture flies into the product page (View Transitions, Chrome/Edge/Safari 18+) */
  var px=0,py=0,dragged=false;
  document.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY;dragged=false;},true);
  document.addEventListener('pointermove',function(e){if(e.buttons&&(Math.abs(e.clientX-px)>6||Math.abs(e.clientY-py)>6))dragged=true;},true);
  if(document.startViewTransition&&!RM){
    document.addEventListener('click',function(e){ if(dragged) return;
      var a=e.target.closest&&e.target.closest('a[href^="#p/"],a[href^="#c/"]'); if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey) return;
      var img=a.querySelector('img'); if(!img) return;
      e.preventDefault(); var to=a.getAttribute('href');
      img.style.viewTransitionName='rc-hero-pic';
      var vt=document.startViewTransition(function(){
        return new Promise(function(res){
          img.style.viewTransitionName='';
          var done=false, finish=function(){ if(done) return; var g=main.querySelector('.pdetail .gmain img'); if(!g) return; done=true; mo.disconnect(); g.style.viewTransitionName='rc-hero-pic'; window.scrollTo(0,0); res(); };
          var mo=new MutationObserver(finish); mo.observe(main,{childList:true,subtree:true});
          location.hash=to; setTimeout(function(){ if(!done){done=true;mo.disconnect();res();} },1500); finish();
        });
      });
      vt.finished.then(function(){var g=main.querySelector('.pdetail .gmain img'); if(g) g.style.viewTransitionName='';});
    },true);
  }

  /* 2) 3D tilt + glare on cards (mouse only) */
  if(FINE&&!RM){
    var cur=null;
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest('.pcard .pimg,.x-timg,.x-fit,.x-gcard,.x-tile');
      if(cur&&cur!==c){cur.style.transform='';cur.classList.remove('tilt');cur=null;}
      if(!c) return; cur=c; c.classList.add('tilt');
      var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      c.style.transform='perspective(900px) rotateX('+((.5-y)*8).toFixed(2)+'deg) rotateY('+((x-.5)*10).toFixed(2)+'deg) translateZ(0)';
      c.style.setProperty('--gx',(x*100)+'%'); c.style.setProperty('--gy',(y*100)+'%');
    },{passive:true});
  }

  /* 3) golden sparkles in the hero + 4) second marquee going the other way */
  function decorateHome(){
    var hero=main.querySelector('.x-hero'); if(!hero||hero.dataset.wow) return; hero.dataset.wow='1';
    var mq=main.querySelector('.x-marquee');
    if(mq&&!main.querySelector('.x-marquee.rev')){
      var words=['Country chicken','Aseel','Gamefowl','Breeders','Chick raisers','Backyard keepers','Made in India'];
      var row='<span>'+words.join('</span><span>')+'</span>';
      var m2=document.createElement('div'); m2.className='x-marquee rev'; m2.setAttribute('aria-hidden','true');
      m2.innerHTML='<div class="x-track">'+row+row+row+row+'</div>'; mq.after(m2);
    }
    if(RM) return;
    var cv=document.createElement('canvas'); cv.className='x-sparks'; cv.setAttribute('aria-hidden','true'); hero.appendChild(cv);
    var ctx=cv.getContext('2d'), dpr=Math.min(2,window.devicePixelRatio||1), W=0,H=0, P=[], on=true, raf=0;
    function size(){W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
    function spawn(p){p=p||{};p.x=Math.random()*W;p.y=H+Math.random()*H*.5;p.r=.8+Math.random()*2.2;p.v=.25+Math.random()*.7;p.w=Math.random()*Math.PI*2;p.a=.35+Math.random()*.5;return p;}
    size(); var N=W<700?26:55; for(var i=0;i<N;i++){var p=spawn();p.y=Math.random()*H;P.push(p);}
    function tick(){ if(!on){raf=0;return;} ctx.clearRect(0,0,W,H);
      for(var i=0;i<P.length;i++){var p=P[i];p.y-=p.v;p.w+=.02;p.x+=Math.sin(p.w)*.35; if(p.y<-10) spawn(p);
        var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4); g.addColorStop(0,'rgba(255,214,110,'+p.a+')'); g.addColorStop(1,'rgba(255,170,60,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*4,0,6.283); ctx.fill(); }
      raf=requestAnimationFrame(tick); }
    if('IntersectionObserver' in window){ new IntersectionObserver(function(es){on=es[0].isIntersecting; if(on&&!raf) raf=requestAnimationFrame(tick);}).observe(hero); }
    raf=requestAnimationFrame(tick);
    window.addEventListener('resize',function(){ if(hero.isConnected) size(); },{passive:true});
  }
  new MutationObserver(function(){ if(main.querySelector('.x-hero')) decorateHome(); }).observe(main,{childList:true});
  decorateHome();
})();
