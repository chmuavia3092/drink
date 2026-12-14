(function(){
  "use strict";
  var hero=document.getElementById("hero");
  var slides=[].slice.call(hero.querySelectorAll(".slide"));
  var dashes=[].slice.call(document.querySelectorAll(".dash"));
  var prevBtn=document.getElementById("prev"), nextBtn=document.getElementById("next");
  var cart=document.querySelector(".hero .cart");
  /* ?motion=full is an explicit review override for machines with motion off */
  var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches && !/[?&]motion=full\b/.test(location.search);

  var S=slides.map(function(el){
    return {
      el:el, art:el.querySelector(".art"), mv:el.querySelector(".mv"),
      copy:el.querySelector(".copy"), vid:el.querySelector(".vid"),
      video:el.querySelector("video"), img:el.querySelector("img.plate")
    };
  });
  var NAVCOL=S.map(function(s){ return s.el.style.getPropertyValue("--navInk").trim()||"#ffffff"; });

  var cur=0, switching=false, anim=null, autoTimer=0, queue=null, qTimer=0, lastStep=-1e9;
  var u=1;

  /* ---------------- layout ---------------- */
  function fit(){
    var W=innerWidth, H=innerHeight;
    var sm=(W<=820)||(H>W);
    var nu, ox, oy, uu, pass;

    if(sm){
      hero.classList.add("sm");
      var navH=64, dashH=64;
      for(pass=0;pass<2;pass++){
        var copyH=240;
        S.forEach(function(s){ copyH=Math.max(copyH, s.copy.offsetHeight); });
        uu=Math.min(W/600,(H-navH-dashH-copyH-8)/425);
        hero.style.setProperty("--u",uu+"px");
        hero.style.setProperty("--nu",Math.max(.62,Math.min(W/760,1))+"px");
      }
      copyH=240; S.forEach(function(s){ copyH=Math.max(copyH,s.copy.offsetHeight); });
      uu=Math.min(W/600,(H-navH-dashH-copyH-8)/425);
      nu=Math.max(.62,Math.min(W/760,1));
      ox=W/2-728*uu;
      oy=navH+Math.max(0,(H-navH-dashH-(425*uu+copyH))/2)-80*uu;
      hero.classList.remove("gx");
      hero.classList.toggle("gy", oy>0.5);
    } else {
      hero.classList.remove("sm");
      var contain=Math.min(W/1440,H/900), cover=Math.max(W/1440,H/900);
      nu=Math.min(W/1440,Math.max(H/900,.8));
      uu=Math.min(cover,contain*1.12,(H-68*nu)/790);
      ox=(W-1440*uu)/2;
      oy=Math.min((H-900*uu)/2,H-870*uu);
      hero.classList.toggle("gx", 1440*uu < W-0.5);
      hero.classList.toggle("gy", oy>0.5);
    }
    u=uu;
    hero.style.setProperty("--u",uu+"px");
    hero.style.setProperty("--nu",nu+"px");
    hero.style.setProperty("--ox",ox+"px");
    hero.style.setProperty("--oy",oy+"px");
  }

  /* ---------------- clips ---------------- */
  function enterSlide(i){
    var s=S[i];
    s.vid.classList.add("on");
    if(reduced) return;
    var v=s.video;
    v.classList.remove("on");
    try{ v.currentTime=0; }catch(e){}
    v.playbackRate=v.defaultPlaybackRate=1.5;
    var p=v.play(); if(p&&p.catch) p.catch(function(){});
    var show=function(){ v.classList.add("on"); };
    if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(show);
    else v.addEventListener("playing",show,{once:true});
    if(window.requestIdleCallback) requestIdleCallback(function(){ buildPool(i); },{timeout:3000});
    else setTimeout(function(){ buildPool(i); },1200);
  }

  function warmDecoders(){
    [1,2].forEach(function(i,k){
      setTimeout(function(){
        var v=S[i].video;
        if(v.readyState<1) return;
        try{ v.currentTime=0; }catch(e){}
        var p=v.play(); if(p&&p.catch) p.catch(function(){});
        setTimeout(function(){ try{ v.pause(); v.currentTime=0; }catch(e){} },120);
      },200+k*450);
    });
  }

  /* ---------------- nav / dash ---------------- */
  function setNav(i){
    hero.style.setProperty("--navInk", NAVCOL[i]);
  }
  function setDash(i){
    dashes.forEach(function(d,j){ d.classList.toggle("on", j===i); d.setAttribute("aria-selected", j===i?"true":"false"); });
  }

  /* ---------------- switch engine ---------------- */
  var K=2302, P=2.4, OLDC=1.13, A=214, T0=0.533, TAU=0.197, CAP=900, INART=0.47,
      F0=0.18, F1=0.82, END=1.7, V0=750, KS=0.07;

  var pools=[];

  function buildPool(i){
    if(pools[i]) return pools[i];
    var s=S[i], plateGhosts=[], textGhosts=[], j;
    for(j=0;j<3;j++){
      var g=s.mv.cloneNode(true);
      var vidBox=g.querySelector(".vid");
      if(vidBox){
        var snap=document.createElement("div");
        snap.className="vid on";
        var cv=document.createElement("canvas");
        cv.width=960; cv.height=540;
        snap.appendChild(cv);
        vidBox.parentNode.replaceChild(snap,vidBox);
      }
      g.classList.add("ghost");
      g.setAttribute("aria-hidden","true");
      g.style.opacity="0.001";
      g.style.visibility="hidden";
      g.style.transform="translate3d(0,0,0)";
      s.art.appendChild(g);
      plateGhosts.push(g);
    }
    for(j=0;j<9;j++){
      var cg=s.copy.cloneNode(true);
      cg.classList.add("ghost");
      cg.setAttribute("aria-hidden","true");
      if("inert" in cg) cg.inert=true;
      [].slice.call(cg.querySelectorAll("[id]")).forEach(function(n){ n.removeAttribute("id"); });
      [].slice.call(cg.querySelectorAll("img")).forEach(function(n){ n.alt=""; });
      cg.style.opacity="0.001";
      cg.style.visibility="hidden";
      cg.style.transform="translate3d(0,0,0)";
      s.el.appendChild(cg);
      textGhosts.push(cg);
    }
    pools[i]={plate:plateGhosts, text:textGhosts, shown:false};
    return pools[i];
  }

  function snapPool(i){
    var s=S[i], pool=pools[i];
    if(!pool) return;
    var live=s.vid.classList.contains("on");
    pool.plate.forEach(function(g){
      var cv=g.querySelector("canvas"); if(!cv) return;
      var ctx=cv.getContext("2d");
      try{
        if(live && s.video.readyState>=2 && s.video.videoWidth){
          ctx.drawImage(s.video,0,0,960,540);
        } else {
          var pre=s.mv.querySelector("img.pre");
          if(pre&&pre.complete&&pre.naturalWidth) ctx.drawImage(pre,0,0,960,540);
        }
      }catch(e){}
    });
  }

  function showPool(i){
    var p=buildPool(i);
    p.plate.concat(p.text).forEach(function(n){ n.style.visibility="visible"; });
    p.shown=true;
  }

  function hidePool(i){
    var p=pools[i];
    if(!p||!p.shown) return;
    p.plate.concat(p.text).forEach(function(n){
      n.style.visibility="hidden"; n.style.opacity="0.001";
      n.style.transform="translate3d(0,0,0)";
    });
    p.shown=false;
  }

  function startSwitch(from, to, dir, carryP, carryC){
    var out=S[from], inn=S[to];
    cur=to;

    S.forEach(function(s,i){
      if(i!==from && i!==to){ s.el.style.visibility="hidden"; s.el.style.opacity="0"; }
    });
    out.el.style.visibility="visible"; out.el.style.zIndex="1"; out.el.style.opacity="1";
    inn.el.style.visibility="visible"; inn.el.style.zIndex="2"; inn.el.style.opacity="0.001";

    out.mv.style.transform="translate3d("+(carryP*u)+"px,0,0)";
    out.copy.style.transform="translate3d("+(carryC*u)+"px,0,0)";
    inn.mv.style.transform="translate3d("+(dir*INART*CAP*u)+"px,0,0)";
    inn.copy.style.transform="translate3d("+(dir*CAP*u)+"px,0,0)";

    snapPool(from);
    showPool(from);

    anim={
      from:from, to:to, dir:dir, carryP:carryP, carryC:carryC,
      t0:0, navDone:false, hid:false,
      raf:0, inP:dir*INART*CAP, inC:dir*CAP
    };
    switching=true;
    enterSlide(to);
    anim.raf=requestAnimationFrame(loop);
  }

  function loop(now){
    var a=anim; if(!a) return;
    if(!a.t0) a.t0=now;
    var t=Math.max(0,(now-a.t0)/1000);
    var d=a.dir;

    var f=(t-F0)/(F1-F0);
    f=f<0?0:(f>1?1:f); f=f*f*(3-2*f);
    S[a.to].el.style.opacity=String(Math.max(f,0.001));
    if(!a.navDone && f>=0.5){ a.navDone=true; setNav(a.to); setDash(a.to); }
    if(!a.hid && f>=1){ a.hid=true; S[a.from].el.style.visibility="hidden"; }

    var move=-K*Math.pow(t,P);
    var outP=a.carryP+d*move;
    var outC=a.carryC+d*move*OLDC;

    var ix=Math.min(CAP,A*Math.exp(-(t-T0)/TAU));
    var inP=d*INART*ix, inC=d*ix;

    S[a.from].mv.style.transform="translate3d("+(outP*u)+"px,0,0)";
    S[a.from].copy.style.transform="translate3d("+(outC*u)+"px,0,0)";
    S[a.to].mv.style.transform="translate3d("+(inP*u)+"px,0,0)";
    S[a.to].copy.style.transform="translate3d("+(inC*u)+"px,0,0)";
    a.inP=inP; a.inC=inC;

    var vOut=K*P*Math.pow(t,P-1)*OLDC;
    var vIn=ix<CAP?ix/TAU:0;
    var speed=Math.max(vOut,vIn);
    var L=Math.min(220,Math.max(0,speed-V0)*KS);

    var pool=pools[a.from];
    if(pool){
      var pg=pool.plate, tg=pool.text, j;
      for(j=0;j<pg.length;j++){
        pg[j].style.transform="translate3d("+((outP+(j/(pg.length)-0.5)*L)*u)+"px,0,0)";
        pg[j].style.opacity=L<1.5?"0.001":String(1/(j+2));
      }
      var tw=1-0.75*Math.min(1,L/20);
      for(j=0;j<tg.length;j++){
        tg[j].style.transform="translate3d("+((outC+((j+1)/tg.length-0.5)*L)*u)+"px,0,0)";
        tg[j].style.opacity=L<1.5?"0.001":String(tw);
      }
    }

    if(t>=END){ finishSwitch(); return; }
    a.raf=requestAnimationFrame(loop);
  }

  function finishSwitch(){
    if(!anim) return;
    var a=anim;
    cancelAnimationFrame(a.raf);
    hidePool(a.from);
    S[a.from].mv.style.transform=""; S[a.from].copy.style.transform="";
    S[a.to].mv.style.transform=""; S[a.to].copy.style.transform="";
    S[a.to].el.style.opacity="1"; S[a.to].el.style.zIndex="2"; S[a.to].el.style.visibility="visible";
    S[a.from].el.style.zIndex="1"; S[a.from].el.style.opacity="0"; S[a.from].el.style.visibility="hidden";
    S[a.from].vid.classList.remove("on");
    try{ S[a.from].video.pause(); }catch(e){}
    cur=a.to; switching=false; anim=null;
    setNav(cur); setDash(cur);
  }

  function stopSwitch(){
    if(!anim) return;
    var a=anim;
    cancelAnimationFrame(a.raf);
    hidePool(a.from);
    S[a.from].mv.style.transform=""; S[a.from].copy.style.transform="";
    S[a.to].mv.style.transform=""; S[a.to].copy.style.transform="";
    S[a.from].el.style.visibility="hidden"; S[a.from].el.style.opacity="0";
    S[a.to].el.style.visibility="visible"; S[a.to].el.style.opacity="1";
    S[a.from].vid.classList.remove("on");
    try{ S[a.from].video.pause(); }catch(e){}
    cur=a.to; switching=false; anim=null;
  }

  function instantSwap(to){
    S.forEach(function(s,i){
      s.el.style.visibility=i===to?"visible":"hidden";
      s.el.style.opacity=i===to?"1":"0";
      s.el.style.zIndex=i===to?"2":"1";
      s.mv.style.transform=""; s.copy.style.transform="";
      if(i!==to){ s.vid.classList.remove("on"); try{ s.video.pause(); }catch(e){} }
    });
    cur=to; setNav(to); setDash(to);
  }

  function goTo(to,dir){
    if(to<0||to>=S.length) return;
    if(reduced){ if(to!==cur) instantSwap(to); return; }
    if(switching){
      var a=anim;
      if(to===a.to) return;
      var cp=a.inP, cc=a.inC, from=a.to;
      stopSwitch();
      startSwitch(from,to,dir,cp,cc);
      return;
    }
    if(to===cur) return;
    startSwitch(cur,to,dir,0,0);
  }

  function step(dir){
    var to=cur+dir;
    if(to<0||to>=S.length){ armAuto(); return; }
    lastStep=performance.now();
    goTo(to,dir);
    armAuto();
  }

  /* ---------------- autoplay ---------------- */
  var heroInView=true;
  function armAuto(){
    clearTimeout(autoTimer);
    if(reduced||document.hidden||!heroInView) return;
    autoTimer=setTimeout(function(){
      var to=(cur+1)%S.length;
      goTo(to,1);
      armAuto();
    },4500);
  }

  /* ---------------- input: wheel ---------------- */
  var wDeltas=[], wLast=0, wPrev=0, wSign=0, wArmed=true;

  function requestStep(dir){
    var now=performance.now();
    if(now-lastStep<1100){ queue={dir:dir,at:now}; armQueue(); return; }
    step(dir);
  }
  function armQueue(){
    clearTimeout(qTimer);
    var wait=Math.max(0,1100-(performance.now()-lastStep))+16;
    qTimer=setTimeout(function(){
      var q=queue; queue=null;
      if(q && performance.now()-q.at<1600) step(q.dir);
    },wait);
  }

  function onWheel(e){
    if(scrollY>4) return;
    var raw=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(e.deltaMode===1) raw*=40; else if(e.deltaMode===2) raw*=innerHeight;
    var a=Math.abs(raw);
    if(a<1) return;
    var dir=raw>0?1:-1;
    if(cur===S.length-1 && dir>0) return;
    if(cur===0 && dir<0) return;
    e.preventDefault();

    var now=performance.now();
    var inWin=(now-lastStep)<1100;
    var gap=now-wLast;
    var sgn=raw>0?1:-1;

    if(!wDeltas.length || gap>(inWin?400:180) || (wSign && sgn!==wSign)){
      wDeltas=[]; wArmed=true;
    }

    var prev=wDeltas.length?wDeltas[wDeltas.length-1]:0;
    var tail=wDeltas.slice(-4);
    var avg=tail.length?tail.reduce(function(x,y){return x+y;},0)/tail.length:0;

    if(prev && a<prev*0.97) wArmed=true;

    if(wArmed && (!wDeltas.length || (a>avg*1.35+2 && a>prev*1.1))){
      requestStep(dir); wArmed=false;
    } else if(wDeltas.length>=2 && a>=avg*0.98 && a>=8 && now-lastStep>=1100){
      requestStep(dir);
    }

    wDeltas.push(a); if(wDeltas.length>8) wDeltas.shift();
    wPrev=a; wSign=sgn; wLast=now;
  }

  /* ---------------- input: touch / keys / buttons ---------------- */
  var tx=0,ty=0,tActive=false;
  function onTouchStart(e){
    var t=e.changedTouches[0]; tx=t.clientX; ty=t.clientY; tActive=true;
  }
  function onTouchEnd(e){
    if(!tActive) return;
    tActive=false;
    var t=e.changedTouches[0];
    var dx=t.clientX-tx, dy=t.clientY-ty;
    if(Math.hypot(dx,dy)<40) return;
    if(Math.abs(dx)>Math.abs(dy)*1.15) requestStep(dx<0?1:-1);
  }

  function onKey(e){
    var el=e.target;
    if(el&&el.closest&&el.closest("input,textarea,select")) return;
    if(e.metaKey||e.ctrlKey||e.altKey) return;
    var dir=0;
    if(e.key==="ArrowRight") dir=1;
    else if(e.key==="ArrowLeft") dir=-1;
    else if((e.key==="ArrowDown"||e.key==="ArrowUp") && scrollY<4){
      dir=e.key==="ArrowDown"?1:-1;
      if(dir>0 && cur===S.length-1) return;
      if(dir<0 && cur===0) return;
    }
    if(!dir) return;
    e.preventDefault();
    requestStep(dir);
  }

  prevBtn.addEventListener("click",function(){ goTo((cur-1+S.length)%S.length,-1); armAuto(); });
  nextBtn.addEventListener("click",function(){ goTo((cur+1)%S.length,1); armAuto(); });
  dashes.forEach(function(d,i){
    d.addEventListener("click",function(){
      if(i===cur) return;
      goTo(i, i<cur?-1:1);
      armAuto();
    });
  });

  hero.addEventListener("wheel",onWheel,{passive:false});
  hero.addEventListener("touchstart",onTouchStart,{passive:true});
  hero.addEventListener("touchend",onTouchEnd,{passive:true});
  addEventListener("keydown",onKey);

  /* ---------------- shop now flight ---------------- */
  function addToCart(id,opts){
    if(window.NocturneCart&&id) window.NocturneCart.add(id,opts);
  }

  function shopNow(e){
    e.preventDefault();
    armAuto();
    var id=this.getAttribute("data-product")||"";
    if(reduced){ addToCart(id); return; }

    var s=S[cur];
    var rect=s.img.getBoundingClientRect();
    if(!rect.width){ addToCart(id); return; }
    var k=rect.width/2048;
    var canW=224*k, canH=564*k;
    var sx=rect.left+918*k, sy=rect.top+416*k;
    var cr=cart.getBoundingClientRect();
    var ex=cr.left+cr.width/2, ey=cr.top+0.55*cr.height;

    var fly=document.createElement("div");
    fly.className="fly";
    fly.style.width=canW+"px";
    fly.style.height=canH+"px";
    fly.style.backgroundImage='url("'+s.img.currentSrc+'")';
    fly.style.backgroundSize=rect.width+"px auto";
    fly.style.backgroundPosition=(-806*k)+"px "+(-134*k)+"px";
    document.body.appendChild(fly);

    var x0=sx-canW/2, y0=sy-canH/2;
    var cx=sx+0.8*(ex-sx), cy=Math.max(6,ey-80);
    var dur=1050, t0=performance.now();
    var tilt=ex>sx?1:-1;
    var endScale=0.95*cr.height/canH;

    function flyFrame(now){
      var p=Math.min(1,(now-t0)/dur);
      var e2=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
      var x=(1-e2)*(1-e2)*x0+2*(1-e2)*e2*cx+e2*e2*ex;
      var y=(1-e2)*(1-e2)*y0+2*(1-e2)*e2*cy+e2*e2*ey;
      var pop=p<.14?(1+.06*Math.sin(p/.14*Math.PI/2)):1.06;
      var sc=pop*(1+(endScale-1)*Math.pow(p,0.6));
      var rot=14*tilt*Math.sin(Math.PI*p);
      fly.style.transform="translate("+(x-canW/2)+"px,"+(y-canH/2)+"px) rotate("+rot+"deg) scale("+sc+")";
      fly.style.opacity=p>.9?String(1-(p-.9)/.1):"1";
      if(p<1) requestAnimationFrame(flyFrame);
      else {
        if(fly.parentNode) fly.parentNode.removeChild(fly);
        addToCart(id,{squish:true});
      }
    }
    requestAnimationFrame(flyFrame);
  }

  [].slice.call(document.querySelectorAll(".shop")).forEach(function(a){
    a.addEventListener("click",shopNow);
  });

  /* ---------------- visibility ---------------- */
  document.addEventListener("visibilitychange",function(){
    if(document.hidden){
      clearTimeout(autoTimer);
      try{ S[cur].video.pause(); }catch(e){}
    } else {
      var v=S[cur].video;
      if(v&&!v.ended){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
      armAuto();
    }
  });

  if("IntersectionObserver" in window){
    new IntersectionObserver(function(en){
      heroInView=en[0].isIntersecting;
      if(heroInView) armAuto(); else clearTimeout(autoTimer);
    },{threshold:.35}).observe(hero);
  }

  /* ---------------- boot ---------------- */
  function boot(){
    fit();
    setNav(0); setDash(0);
    hero.style.setProperty("--navInk",NAVCOL[0]);
    if(reduced){
      instantSwap(0);
      return;
    }
    var plates=S.map(function(s){ return s.img.decode?s.img.decode().catch(function(){}):Promise.resolve(); });
    Promise.all(plates).then(function(){
      enterSlide(0);
      armAuto();
      var v=S[0].video;
      var once=function(){ warmDecoders(); };
      if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(once);
      else v.addEventListener("playing",once,{once:true});
    });
  }

  addEventListener("resize",fit);
  addEventListener("orientationchange",function(){ setTimeout(fit,120); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  boot();
})();
