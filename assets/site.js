(function(){
  "use strict";
  var doc=document.documentElement;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches && !doc.classList.contains("force-motion");
  var fine=matchMedia("(pointer:fine)").matches;

  /* sticky header tone */
  var head=document.getElementById("siteHead");
  function onScrollHead(){
    if(!head) return;
    head.classList.toggle("stuck", scrollY>12);
  }
  addEventListener("scroll",onScrollHead,{passive:true});
  onScrollHead();

  /* reveal on enter */
  var reveal=[].slice.call(document.querySelectorAll("[data-reveal]"));
  if(reduce||!("IntersectionObserver" in window)){
    reveal.forEach(function(el){ el.classList.add("in"); });
  } else {
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); }
      });
    },{threshold:.12,rootMargin:"0px 0px -8% 0px"});
    reveal.forEach(function(el){ io.observe(el); });
  }

  /* gentle parallax on two or three large pictures */
  var px=[].slice.call(document.querySelectorAll("[data-parallax] img"));
  if(px.length&&!reduce&&fine&&innerWidth>820){
    var ticking=false;
    function frame(){
      ticking=false;
      var vh=innerHeight;
      px.forEach(function(img){
        var box=img.parentElement.getBoundingClientRect();
        if(box.bottom<-80||box.top>vh+80) return;
        var p=((box.top+box.height/2)-vh/2)/vh;
        img.style.transform="translate3d(0,"+(p*-16).toFixed(2)+"px,0) scale(1.06)";
      });
    }
    function onScroll(){
      if(ticking) return;
      ticking=true;
      requestAnimationFrame(frame);
    }
    addEventListener("scroll",onScroll,{passive:true});
    addEventListener("resize",onScroll);
    frame();
  }

  /* magnetic primary actions, tiny pull only */
  if(!reduce&&fine){
    [].slice.call(document.querySelectorAll(".magnetic")).forEach(function(el){
      el.addEventListener("pointermove",function(e){
        var r=el.getBoundingClientRect();
        var x=(e.clientX-r.left-r.width/2)/r.width;
        var y=(e.clientY-r.top-r.height/2)/r.height;
        el.style.transform="translate3d("+(x*5).toFixed(1)+"px,"+(y*4).toFixed(1)+"px,0)";
      });
      el.addEventListener("pointerleave",function(){ el.style.transform=""; });
    });
  }

  /* one open field note at a time */
  var notes=[].slice.call(document.querySelectorAll(".note"));
  notes.forEach(function(d){
    d.addEventListener("toggle",function(){
      if(!d.open) return;
      notes.forEach(function(o){ if(o!==d) o.open=false; });
    });
  });

  /* current year in the footer */
  [].slice.call(document.querySelectorAll("[data-year]")).forEach(function(el){
    el.textContent=String(new Date().getFullYear());
  });
})();
