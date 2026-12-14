import { readFileSync, writeFileSync } from "node:fs";

const IMG = {
  night: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100911_51b2fc42-b0ba-407a-9eeb-28b15bf816d4.png&w=2048&q=85",
  cream: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100950_60a756f6-7fc8-4ccd-9cbd-0de684c1e8c1.png&w=2048&q=85",
  caramel: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261207_100953_8fcb15c8-0bf8-42f4-9af1-5aa97c9dafa4.png&w=2048&q=85"
};

const ALT = {
  night: "Night Brew can with an iced coffee, floating ice and coffee beans against a near-black stage",
  cream: "Cold Cream can with an iced coffee, a sweet cream swirl, ice and vanilla pods",
  caramel: "Caramel Dusk can with an iced coffee, caramel drizzle, coffee beans and caramel pieces"
};

const products = {
  night: {
    id: "night",
    slug: "night-brew.html",
    name: "Night Brew",
    eyebrow: "01 — Black",
    stage: "#04070e",
    ink: "#e2e8ef",
    muted: "#c4ccd7",
    accent: "#cf9e61",
    accentInk: "#171009",
    tagline: "The darkest can we make. Full body, low acidity, and a finish that stays with you past midnight.",
    price: 650,
    caffeine: 180,
    kcal: 15,
    rating: "4.9",
    reviewCount: 128,
    notes: ["Cocoa", "Molasses", "Toasted almond"],
    noteDescriptions: [
      "Bitter-sweet cocoa powder, the first thing you meet.",
      "Deep molasses sweetness that carries the body.",
      "A dry toasted-almond finish that lingers."
    ],
    meters: [
      ["Roast", 5],
      ["Body", 5],
      ["Sweetness", 1]
    ],
    h2: "A dark, quiet pour.",
    lead: "Night Brew is the reference can: single-origin arabica, steeped cold and long, with nothing added to soften it. If you like your coffee to taste like coffee, start here.",
    inside: "Cold brew coffee (filtered water, arabica coffee). That is the entire ingredient list — no sugar, no dairy, no concentrate.",
    ingredients: [
      ["Cold brew coffee", "Filtered water and 100% arabica coffee, steeped eighteen hours at 4 °C."],
      ["Nothing else", "No sugar, no milk, no additives, no preservatives. Canned cold the night it is brewed."]
    ],
    nutrition: [
      ["Energy", "15 kcal"],
      ["Fat", "0 g"],
      ["Carbohydrate", "3 g"],
      ["of which sugars", "0 g"],
      ["Protein", "0 g"],
      ["Salt", "0.02 g"],
      ["Caffeine", "180 mg"]
    ],
    brew: [
      ["Neat", "Straight from the can at 4 °C. The way we blend it."],
      ["One big cube", "A single large cube over a chilled glass keeps it cold without diluting the body."],
      ["Black, long", "Top 1:1 with cold filtered water for an all-evening pour without the caffeine hit."]
    ],
    tags: ["Black", "No sugar", "180 mg caffeine", "250 ml"],
    quotes: [
      ["It tastes like the last hour of a good night — dark, quiet, and exactly what you wanted.", "A. Mensah", "Verified taster"],
      ["The only canned black coffee I have finished and immediately wanted another.", "D. Kim", "Verified taster"],
      ["Zero sugar, zero harshness. It reads more like a pour-over than a can.", "L. Duarte", "Verified taster"]
    ],
    related: ["cream", "caramel"]
  },
  cream: {
    id: "cream",
    slug: "cold-cream.html",
    name: "Cold Cream",
    eyebrow: "02 — Cream",
    stage: "#c3cdd7",
    ink: "#03050e",
    muted: "#3b4352",
    accent: "#8a5d28",
    accentInk: "#fff8ee",
    tagline: "Silky vanilla cream swirled into our slow cold brew. Soft, sweet and chilled.",
    price: 650,
    caffeine: 150,
    kcal: 90,
    rating: "4.7",
    reviewCount: 46,
    notes: ["Vanilla", "Malt", "Sweet cream"],
    noteDescriptions: [
      "Real vanilla bean, split and steeped into the cream.",
      "A soft malt middle that keeps it from turning candy-sweet.",
      "Cold cream on the finish, clean and rounded."
    ],
    meters: [
      ["Roast", 3],
      ["Body", 4],
      ["Sweetness", 4]
    ],
    h2: "Softer than a latte.",
    lead: "Cold Cream is the same eighteen-hour cold brew, finished with vanilla bean, milk and a little cane sugar. Colder than a nightcap, gentler than an espresso.",
    inside: "Cold brew coffee, milk, cream, cane sugar and vanilla extract. Nothing stabilised, nothing artificial — just chill it hard and drink it fresh.",
    ingredients: [
      ["Cold brew coffee", "Filtered water and 100% arabica coffee, steeped eighteen hours at 4 °C."],
      ["Milk & cream", "A light dairy finish for body, poured cold before canning."],
      ["Vanilla & cane sugar", "Real vanilla extract and a measured spoon of cane sugar. No syrups."]
    ],
    nutrition: [
      ["Energy", "90 kcal"],
      ["Fat", "4 g"],
      ["Carbohydrate", "9 g"],
      ["of which sugars", "8 g"],
      ["Protein", "2 g"],
      ["Salt", "0.05 g"],
      ["Caffeine", "150 mg"]
    ],
    brew: [
      ["Very cold", "Shake the can, then pour into a chilled glass. Cold Cream is at its best near freezing."],
      ["Over ice", "Standard ice is fine here — the cream softens any dilution."],
      ["Dessert pour", "Splash over a scoop of vanilla ice cream for an affogato that needs no machine."]
    ],
    tags: ["With milk", "Vanilla bean", "150 mg caffeine", "250 ml"],
    quotes: [
      ["Cold Cream is the first canned coffee I've had that doesn't taste canned.", "J. Ruiz", "Verified taster"],
      ["It has the texture of a proper iced latte, but it is already made and already cold.", "M. Alvarez", "Verified taster"],
      ["Sweet without being a dessert. I keep one for the afternoon slump.", "P. Nwosu", "Verified taster"]
    ],
    related: ["night", "caramel"]
  },
  caramel: {
    id: "caramel",
    slug: "caramel-dusk.html",
    name: "Caramel Dusk",
    eyebrow: "03 — Caramel",
    stage: "#0a0500",
    ink: "#f3e9de",
    muted: "#d2c4b4",
    accent: "#d9a86c",
    accentInk: "#171009",
    tagline: "Golden caramel folded into dark, velvety cold brew. Rich, smooth and mellow.",
    price: 650,
    caffeine: 165,
    kcal: 110,
    rating: "4.8",
    reviewCount: 40,
    notes: ["Salted caramel", "Brown sugar", "Hazelnut"],
    noteDescriptions: [
      "Caramel cooked dark, with a measured pinch of sea salt.",
      "Brown sugar rounds the roast and lengthens the finish.",
      "A hazelnut warmth that shows up at the very end."
    ],
    meters: [
      ["Roast", 4],
      ["Body", 4],
      ["Sweetness", 5]
    ],
    h2: "The slow end of the evening.",
    lead: "Caramel Dusk is our darkest brew with the lights turned low: caramel folded in during the last hour of the steep, then canned cold. Rich, mellow, and just enough salt to keep it honest.",
    inside: "Cold brew coffee, milk, cane sugar, caramel and sea salt. The caramel is cooked in small pans, never a syrup, and the salt is there to stop it tipping over.",
    ingredients: [
      ["Cold brew coffee", "Filtered water and 100% arabica coffee, steeped eighteen hours at 4 °C."],
      ["Caramel", "Sugar, cream and butter cooked to a deep amber, folded in cold."],
      ["Milk & sea salt", "A little dairy for body and a pinch of salt for balance."]
    ],
    nutrition: [
      ["Energy", "110 kcal"],
      ["Fat", "3.5 g"],
      ["Carbohydrate", "14 g"],
      ["of which sugars", "13 g"],
      ["Protein", "1.5 g"],
      ["Salt", "0.12 g"],
      ["Caffeine", "165 mg"]
    ],
    brew: [
      ["Straight up", "Chilled, unshaken, poured slowly. The caramel sits on the nose first."],
      ["Over one cube", "One large cube keeps the sweetness in proportion as it melts."],
      ["Evening pair", "Neat alongside a square of dark chocolate or a plain biscuit. Nothing louder."]
    ],
    tags: ["With milk", "Salted caramel", "165 mg caffeine", "250 ml"],
    quotes: [
      ["I keep one in the door of the fridge for the eleven p.m. stretch.", "S. Okafor", "Verified taster"],
      ["The salt is what makes it work. It tastes grown-up, not like a milkshake.", "T. Bianchi", "Verified taster"],
      ["Dangerously easy to drink. The can is gone before the film is over.", "R. Haddad", "Verified taster"]
    ],
    related: ["night", "cream"]
  }
};

const NAV = `
      <a href="index.html">Home</a>
      <a href="index.html#lineup">Shop</a>
      <a href="index.html#story">Our Story</a>
      <a href="index.html#contact">Contact Us</a>
      <a href="index.html#journal">Journal</a>`;

const head = (p) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${p.name} — Nocturne</title>
<meta name="description" content="${p.tagline.replace(/"/g, "&quot;")}">
<meta name="theme-color" content="#04070e">
<meta property="og:title" content="${p.name} — Nocturne">
<meta property="og:description" content="${p.tagline.replace(/"/g, "&quot;")}">
<meta property="og:type" content="product">
<link rel="canonical" href="https://drink-nocturne.vercel.app/${p.slug}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2304070e'/%3E%3Cpath d='M42 14a20 20 0 1 0 8 30A16 16 0 0 1 42 14Z' fill='%23cf9e61'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/site.css">
<script>
(function(){var d=document.documentElement;d.classList.add("js");if(/[?&]motion=full\\b/.test(location.search))d.classList.add("force-motion");})();
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Product","name":"Nocturne ${p.name}","image":"${IMG.night}","description":${JSON.stringify(p.tagline)},"brand":{"@type":"Brand","name":"Nocturne"},"offers":{"@type":"Offer","priceCurrency":"USD","price":"6.50","availability":"https://schema.org/InStock"}}
</script>
</head>
<body>`;

const header = `
<header class="site-head" id="siteHead">
  <div class="site-head-in">
    <a class="brand" href="index.html">Nocturne</a>
    <nav class="site-nav" aria-label="Site">${NAV}
    </nav>
    <div class="head-actions">
      <a class="head-cart" href="#cart" data-cart-open aria-label="Cart, 0 items">Cart<span class="badge" data-cart-count hidden>0</span></a>
    </div>
  </div>
</header>`;

const drawer = `
<div class="scrim" id="cartScrim" hidden></div>
<aside class="drawer" id="cartDrawer" aria-hidden="true" aria-label="Cart">
  <div class="drawer-head">
    <h2>Your cart</h2>
    <button class="drawer-close" id="cartClose" type="button" aria-label="Close cart">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
    </button>
  </div>
  <div class="drawer-body" id="cartItems"></div>
  <div class="drawer-foot">
    <div class="subtotal"><span>Subtotal</span><b id="cartSubtotal">$0.00</b></div>
    <p class="micro">Chilled shipping. Checkout opens your mail app with the order written out.</p>
    <a class="cta" id="cartCheckout" href="#" aria-disabled="true">Checkout by email</a>
  </div>
</aside>`;

const footer = `
<footer class="footer" id="contact">
  <div class="wrap">
    <div class="footer-top">
      <div>
        <p>Cold brew for late hours. Brewed in small batches, canned cold, shipped chilled.</p>
        <a class="arrow-link" href="mailto:hello@nocturne.coffee" style="margin-top:22px">hello@nocturne.coffee <span>→</span></a>
      </div>
      <div class="footer-cols">
        <div class="footer-col">
          <b>Shop</b>
          <a href="night-brew.html">Night Brew</a>
          <a href="cold-cream.html">Cold Cream</a>
          <a href="caramel-dusk.html">Caramel Dusk</a>
        </div>
        <div class="footer-col">
          <b>Explore</b>
          <a href="index.html#story">Our Story</a>
          <a href="index.html#process">How we brew</a>
          <a href="index.html#journal">Journal</a>
        </div>
        <div class="footer-col">
          <b>Contact</b>
          <a href="mailto:hello@nocturne.coffee">General</a>
          <a href="mailto:wholesale@nocturne.coffee?subject=Wholesale">Wholesale</a>
          <a href="mailto:press@nocturne.coffee?subject=Press">Press</a>
        </div>
      </div>
    </div>
    <h2 class="footer-mark">Nocturne</h2>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> Nocturne Coffee. Brewed after dark.</span>
      <span>Slow steeped · Canned cold</span>
    </div>
  </div>
</footer>`;

function meters(list) {
  return list.map(([label, v]) => `
        <div>
          <div class="meter" role="img" aria-label="${label} ${v} out of 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < v ? "on" : ""}"></i>`).join("")}</div>
          <div class="meter-label">${label} — ${v}/5</div>
        </div>`).join("");
}

function page(p) {
  const related = p.related.map((id) => products[id]);
  return `${head(p)}
${header}

<main>
  <section class="p-hero" style="--stage:${p.stage};--stageInk:${p.ink};--stageMuted:${p.muted};--accent:${p.accent};--accentInk:${p.accentInk}">
    <div class="p-copy">
      <div class="crumb"><a href="index.html">Home</a> <span>/</span> <a href="index.html#lineup">Shop</a> <span>/</span> <span aria-current="page">${p.name}</span></div>
      <p class="micro" style="color:${p.accent};letter-spacing:.14em;text-transform:uppercase;font-weight:600;margin-bottom:18px">${p.eyebrow}</p>
      <h1>${p.name}</h1>
      <p class="tagline">${p.tagline}</p>
      <div class="p-buy">
        <div class="p-price">$6.50 <small>/ 250 ml can</small></div>
        <div class="p-actions">
          <button class="cta magnetic" type="button" data-add="${p.id}">Add to cart</button>
          <a class="cta-line" href="#brew">How to drink it</a>
        </div>
      </div>
      <div class="p-rating">
        <span class="stars" aria-hidden="true">★★★★★</span>
        <span><b>${p.rating}</b> · ${p.reviewCount} tasters</span>
        <span>· ${p.caffeine} mg caffeine</span>
      </div>
    </div>
    <figure class="p-media-full">
      <img src="${IMG[p.id]}" alt="${ALT[p.id]}">
      <figcaption>${p.name} · 250 ml · chilled</figcaption>
    </figure>
  </section>

  <section class="p-facts" aria-label="Quick facts">
    <div class="wrap">
      <div class="p-fact"><b>${p.caffeine} mg</b><span>Caffeine per can</span></div>
      <div class="p-fact"><b>${p.kcal} kcal</b><span>Per 250 ml can</span></div>
      <div class="p-fact"><b>18 h</b><span>Cold steep</span></div>
      <div class="p-fact"><b>4 °C</b><span>Canned cold</span></div>
    </div>
  </section>

  <section class="p-section" id="notes">
    <div class="wrap grid">
      <div>
        <h2 data-reveal>${p.h2}</h2>
        <p class="lead" data-reveal style="--d:.06s">${p.lead}</p>
      </div>
      <div>
        <div class="notes-row" data-reveal>
          ${p.notes.map((n, i) => `<div class="note-cell"><b>${n}</b><span>${p.noteDescriptions[i]}</span></div>`).join("\n          ")}
        </div>
        <div class="meters-row" data-reveal style="--d:.08s">
          ${meters(p.meters)}
        </div>
      </div>
    </div>
  </section>

  <section class="p-section light" id="inside">
    <div class="wrap grid">
      <div>
        <h2 data-reveal>On the label.</h2>
        <p class="lead" data-reveal style="--d:.06s">${p.inside}</p>
        <ul class="p-ing-list" data-reveal style="--d:.1s">
          ${p.ingredients.map(([b, s]) => `<li><b>${b}.</b> ${s}</li>`).join("\n          ")}
        </ul>
      </div>
      <div data-reveal="right">
        <div class="table-wrap">
          <table class="nutrition">
            <caption>${p.id === "night" ? "Nutrition per 250 ml can. No milk, no sugar." : "Nutrition per 250 ml can. Contains milk."}</caption>
            <tbody>
              ${p.nutrition.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("\n              ")}
            </tbody>
          </table>
        </div>
        <p class="allergen">Keep refrigerated. Drink within four days of opening. Brewed in a facility that also handles milk and nuts.</p>
      </div>
    </div>
  </section>

  <section class="p-section alt" id="brew">
    <div class="wrap">
      <h2 data-reveal>How to drink it.</h2>
      <div class="brew-grid">
        ${p.brew.map(([t, s], i) => `<div class="brew" data-reveal style="--d:${(i * 0.07).toFixed(2)}s"><b>${t}</b><span>${s}</span></div>`).join("\n        ")}
      </div>
      <p class="micro" data-reveal style="margin-top:26px;max-width:52ch">Best before the date on the base. Serve cold, never over heat — cold brew turns bitter when it is warmed.</p>
    </div>
  </section>

  <section class="p-section p-reviews" id="reviews">
    <div class="wrap">
      <div class="head">
        <div>
          <h2 data-reveal>What tasters say.</h2>
          <div class="score" data-reveal style="--d:.06s">${p.rating} <small>${p.reviewCount} verified tasters</small></div>
        </div>
        <p class="micro" style="max-width:30ch">Collected at tastings and through follow-up cards in the first month. Names shortened at the tasters' request.</p>
      </div>
      <div class="quotes">
        ${p.quotes.map(([q, name, tag], i) => `<blockquote class="quote${i === 0 ? " big" : ""}" data-reveal style="--d:${(i * 0.07).toFixed(2)}s"><p>“${q}”</p><footer><span class="avatar">${name.split(" ").map((w) => w[0]).join("")}</span><b>${name}</b><span>${tag} · ${p.name}</span></footer></blockquote>`).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="p-section related" id="related">
    <div class="wrap">
      <h2 data-reveal>Keep the night going.</h2>
      <div class="cards">
        ${related.map((r) => `<a class="rel-card" href="${r.slug}" data-reveal>
          <img src="${IMG[r.id]}" alt="${ALT[r.id]}" loading="lazy">
          <span class="rel-txt"><b>${r.name}</b><span>${r.notes.join(" · ")}</span></span>
        </a>`).join("\n        ")}
      </div>
    </div>
  </section>
</main>

${footer}

${drawer}

<script src="assets/cart.js" defer></script>
<script src="assets/site.js" defer></script>
</body>
</html>
`;
}

for (const key of Object.keys(products)) {
  const p = products[key];
  const html = page(p);
  writeFileSync(p.slug, html);
  console.log("wrote", p.slug, html.length);
}
