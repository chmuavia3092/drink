(function(){
  "use strict";
  var KEY="nocturne-cart-v1";
  var PRODUCTS={
    night:{
      name:"Night Brew",price:650,slug:"night-brew.html",
      img:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100911_51b2fc42-b0ba-407a-9eeb-28b15bf816d4.png&w=2048&q=85"
    },
    cream:{
      name:"Cold Cream",price:650,slug:"cold-cream.html",
      img:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100950_60a756f6-7fc8-4ccd-9cbd-0de684c1e8c1.png&w=2048&q=85"
    },
    caramel:{
      name:"Caramel Dusk",price:650,slug:"caramel-dusk.html",
      img:"https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100953_8fcb15c8-0bf8-42f4-9af1-5aa97c9dafa4.png&w=2048&q=85"
    }
  };

  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.classList.contains("force-motion");

  var cart={};
  try{ cart=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){ cart={}; }

  var drawer=document.getElementById("cartDrawer");
  var scrim=document.getElementById("cartScrim");
  var itemsEl=document.getElementById("cartItems");
  var subEl=document.getElementById("cartSubtotal");
  var checkoutEl=document.getElementById("cartCheckout");
  var closeBtn=document.getElementById("cartClose");
  var lastFocus=null;

  function store(){
    try{ localStorage.setItem(KEY,JSON.stringify(cart)); }catch(e){}
  }
  function units(){
    var n=0; for(var k in cart) n+=cart[k]; return n;
  }
  function total(){
    var t=0; for(var k in cart) if(PRODUCTS[k]) t+=PRODUCTS[k].price*cart[k]; return t;
  }
  function money(c){ return "$"+(c/100).toFixed(2); }
  function clean(){ for(var k in cart) if(!PRODUCTS[k]||!(cart[k]>0)) delete cart[k]; }

  function renderBadges(pop){
    var n=units();
    [].slice.call(document.querySelectorAll("[data-cart-count]")).forEach(function(el){
      el.textContent=String(n);
      el.hidden=n===0;
      var btn=el.closest("[data-cart-open]");
      if(btn) btn.setAttribute("aria-label","Cart, "+n+" item"+(n===1?"":"s"));
      if(pop&&n>0&&!reduce&&el.animate){
        el.animate([
          {transform:"scale(.4)"},{transform:"scale(1.35)",offset:.5},{transform:"scale(1)"}
        ],{duration:420,easing:"cubic-bezier(.2,.7,.3,1)"});
      }
    });
  }

  function checkoutHref(){
    var lines=[];
    for(var k in cart) if(PRODUCTS[k]) lines.push(cart[k]+" × "+PRODUCTS[k].name+" — "+money(PRODUCTS[k].price*cart[k]));
    var body="Order%0D%0A"+encodeURIComponent(lines.join("\r\n"))+"%0D%0A%0D%0ASubtotal: "+encodeURIComponent(money(total()));
    return "mailto:orders@nocturne.coffee?subject="+encodeURIComponent("Nocturne order")+"&body="+body;
  }

  function render(){
    clean();
    if(!itemsEl||!subEl||!checkoutEl) return;
    itemsEl.textContent="";
    var keys=Object.keys(cart);
    if(!keys.length){
      var p=document.createElement("p");
      p.className="drawer-empty";
      p.innerHTML='Your cart is empty. <a href="index.html#lineup">Browse the lineup</a>.';
      itemsEl.appendChild(p);
      subEl.textContent=money(0);
      checkoutEl.setAttribute("aria-disabled","true");
      checkoutEl.removeAttribute("href");
      return;
    }
    keys.forEach(function(id){
      var product=PRODUCTS[id];
      var qty=cart[id];
      var row=document.createElement("div");
      row.className="cart-item";
      var img=document.createElement("img");
      img.className="cart-thumb";
      img.src=product.img;
      img.alt="";
      img.loading="lazy";
      var body=document.createElement("div");
      var h=document.createElement("h3");
      h.textContent=product.name;
      var unit=document.createElement("div");
      unit.className="unit";
      unit.textContent=money(product.price)+" · 250 ml";
      var q=document.createElement("div");
      q.className="qty";
      q.innerHTML='<button type="button" data-dec="'+id+'" aria-label="One less '+product.name+'">−</button>'+
        '<span>'+qty+'</span>'+
        '<button type="button" data-inc="'+id+'" aria-label="One more '+product.name+'">+</button>';
      body.appendChild(h); body.appendChild(unit); body.appendChild(q);
      var side=document.createElement("div");
      var price=document.createElement("div");
      price.className="item-price";
      price.textContent=money(product.price*qty);
      var rm=document.createElement("button");
      rm.type="button"; rm.className="remove"; rm.setAttribute("data-remove",id);
      rm.textContent="Remove";
      side.appendChild(price); side.appendChild(rm);
      row.appendChild(img); row.appendChild(body); row.appendChild(side);
      itemsEl.appendChild(row);
      img.onerror=function(){ img.style.opacity=".4"; };
    });
    subEl.textContent=money(total());
    checkoutEl.removeAttribute("aria-disabled");
    checkoutEl.setAttribute("href",checkoutHref());
  }

  function open(){
    if(!drawer) return;
    lastFocus=document.activeElement;
    drawer.classList.add("on");
    drawer.setAttribute("aria-hidden","false");
    if(scrim){ scrim.hidden=false; requestAnimationFrame(function(){ scrim.classList.add("on"); }); }
    document.body.style.overflow="hidden";
    if(closeBtn) try{ closeBtn.focus({preventScroll:true}); }catch(e){}
  }
  function close(){
    if(!drawer) return;
    drawer.classList.remove("on");
    drawer.setAttribute("aria-hidden","true");
    if(scrim){ scrim.classList.remove("on"); setTimeout(function(){ scrim.hidden=true; },reduce?0:420); }
    document.body.style.overflow="";
    if(lastFocus&&lastFocus.focus) try{ lastFocus.focus({preventScroll:true}); }catch(e){}
  }

  function squish(){
    var el=document.querySelector(".hero .cart");
    if(!el||!el.animate||reduce) return;
    el.animate([
      {transform:"scale(1,1)"},
      {transform:"scale(1.14,.84)",offset:.28},
      {transform:"scale(.95,1.08)",offset:.58},
      {transform:"scale(1.02,.98)",offset:.8},
      {transform:"scale(1,1)"}
    ],{duration:560,easing:"ease-out"});
  }

  function add(id,opts){
    opts=opts||{};
    if(!PRODUCTS[id]) return;
    cart[id]=(cart[id]||0)+1;
    store(); render(); renderBadges(true);
    if(opts.squish) squish();
    if(opts.open!==false) setTimeout(open,260);
  }

  document.addEventListener("click",function(e){
    var t=e.target;
    var addBtn=t.closest("[data-add]");
    if(addBtn){ e.preventDefault(); add(addBtn.getAttribute("data-add"),{open:true}); return; }

    var openBtn=t.closest("[data-cart-open]");
    if(openBtn){ e.preventDefault(); open(); return; }

    if(t.closest("#cartClose")||t===scrim){ e.preventDefault(); close(); return; }

    var inc=t.closest("[data-inc]");
    if(inc){ var a=inc.getAttribute("data-inc"); cart[a]=(cart[a]||0)+1; store(); render(); renderBadges(true); return; }
    var dec=t.closest("[data-dec]");
    if(dec){ var b=dec.getAttribute("data-dec"); cart[b]=Math.max(0,(cart[b]||0)-1); if(!cart[b]) delete cart[b]; store(); render(); renderBadges(false); return; }
    var rm=t.closest("[data-remove]");
    if(rm){ var c=rm.getAttribute("data-remove"); delete cart[c]; store(); render(); renderBadges(false); return; }
  });

  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&drawer&&drawer.classList.contains("on")){ close(); }
  });

  addEventListener("storage",function(e){
    if(e.key!==KEY) return;
    try{ cart=JSON.parse(e.newValue||"{}")||{}; }catch(err){ return; }
    render(); renderBadges(false);
  });

  window.NocturneCart={add:add,open:open,close:close,count:units,products:PRODUCTS};

  render();
  renderBadges(false);
})();
