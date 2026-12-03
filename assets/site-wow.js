/* Whole website — "Bright Wow" motion (3 Dec 2026). Goes with /assets/site-wow.css. */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE=window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f);}
  ready(function(){
    var body=document.body;
    /* progress line */
    var pg=document.createElement('div');pg.className='sw-progress';pg.innerHTML='<i></i>';body.appendChild(pg);var bar=pg.firstChild;
    addEventListener('scroll',function(){var H=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(H>0?scrollY/H:0)+')';},{passive:true});

    /* hero: words rise one by one */
    var hero=document.querySelector('section.hero'), h1=hero&&hero.querySelector('h1');
    if(h1&&!RM){var i=0;(function walk(n){[].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){var parts=c.textContent.split(/(\s+)/);var f=document.createDocumentFragment();
          parts.forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p));return;}var s=document.createElement('span');s.className='sw-w';s.style.setProperty('--i',i++);s.textContent=p;f.appendChild(s);});
          c.replaceWith(f);}
        else if(c.nodeType===1&&c.tagName!=='BR'){c.classList.add('sw-w');c.style.setProperty('--i',i++);}
      });})(h1);}

    /* hero sparkles + photo tilt */
    if(hero&&!RM){
      var cv=document.createElement('canvas');cv.className='sw-sparks';cv.setAttribute('aria-hidden','true');hero.prepend(cv);
      var ctx=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),W,H,P=[],on=true,raf=0;
      var size=function(){W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);};
      var spawn=function(p){p=p||{};p.x=Math.random()*W;p.y=H+Math.random()*H*.4;p.r=.8+Math.random()*2.2;p.v=.25+Math.random()*.7;p.w=Math.random()*6.28;p.a=.35+Math.random()*.5;return p;};
      size();for(var k=0,N=W<700?24:50;k<N;k++){var q=spawn();q.y=Math.random()*H;P.push(q);}
      var tick=function(){if(!on){raf=0;return;}ctx.clearRect(0,0,W,H);
        P.forEach(function(p){p.y-=p.v;p.w+=.02;p.x+=Math.sin(p.w)*.35;if(p.y<-10)spawn(p);
          var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);g.addColorStop(0,'rgba(255,255,255,'+p.a+')');g.addColorStop(1,'rgba(255,200,90,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*4,0,6.283);ctx.fill();});raf=requestAnimationFrame(tick);};
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){on=es[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(tick);}).observe(hero);
      raf=requestAnimationFrame(tick);addEventListener('resize',size,{passive:true});
      var media=hero.querySelector('.media');
      if(media&&FINE){hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        media.style.transform='perspective(1200px) rotateY('+(x*8).toFixed(2)+'deg) rotateX('+(-y*6).toFixed(2)+'deg)';});
        hero.addEventListener('pointerleave',function(){media.style.transform='';});}
    }

    /* two moving strips after the stats band (home) or after the hero */
    var after=document.querySelector('.brand-band')||hero;
    if(after&&!document.querySelector('.sw-marquee')){
      var mk=function(words,cls){var row='<span>'+words.join('</span><span>')+'</span>';var d=document.createElement('div');d.className='sw-marquee'+(cls?' '+cls:'');d.setAttribute('aria-hidden','true');d.innerHTML='<div class="sw-track">'+row+row+row+row+'</div>';return d;};
      var m1=mk(['Buy birds','Sell birds','Rooster School','Breeder Pro','KYC verified','No commission','Deal receipts','6 languages']);
      var m2=mk(['Aseel','Country chicken','Gamefowl','Eggs and chicks','Telugu · Hindi · Kannada · Tamil · Malayalam · English','Made in Hyderabad'],'alt');
      after.after(m1);m1.after(m2);
    }

    /* count-up numbers in the stats band */
    var nums=[].slice.call(document.querySelectorAll('.brand-band .num'));
    var countUp=function(el){var t=el.textContent.trim(),m=t.match(/^(\D*)([\d,]+)(.*)$/);if(!m||RM)return;var end=+m[2].replace(/,/g,''),t0=performance.now();
      var step=function(now){var k=Math.min(1,(now-t0)/1300),e=1-Math.pow(1-k,4);el.textContent=m[1]+Math.round(end*e).toLocaleString('en-IN')+m[3];if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);};

    /* reveal on scroll */
    if('IntersectionObserver' in window&&!RM){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add('in');
        if(e.target.classList.contains('brand-band'))nums.forEach(countUp);io.unobserve(e.target);});},{rootMargin:'0px 0px -8% 0px'});
      var sel='.section h2,.section .sub,.card,.pillar,.post,.step,.rules>*,.lang-pill,.stat,.cta-band h2,article h2,article img';
      [].slice.call(document.querySelectorAll(sel)).forEach(function(el,i){if(hero&&hero.contains(el))return;var r=el.getBoundingClientRect();if(r.top<innerHeight*.9)return;
        el.classList.add('sw-rv');var sib=el.parentNode?[].indexOf.call(el.parentNode.children,el):0;el.style.setProperty('--d',((sib%4)*80)+'ms');io.observe(el);});
      var band=document.querySelector('.brand-band');if(band)io.observe(band);
    }

    /* tilt + glare on cards (mouse only) */
    if(FINE&&!RM){var cur=null;
      document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card,.pillar,.post,.step');
        if(cur&&cur!==c){cur.style.transform='';cur.classList.remove('sw-tilt');cur=null;}if(!c)return;cur=c;c.classList.add('sw-tilt');
        var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        c.style.transform='perspective(900px) rotateX('+((.5-y)*6).toFixed(2)+'deg) rotateY('+((x-.5)*8).toFixed(2)+'deg) translateY(-4px)';
        c.style.setProperty('--gx',(x*100)+'%');c.style.setProperty('--gy',(y*100)+'%');},{passive:true});}
  });
})();
