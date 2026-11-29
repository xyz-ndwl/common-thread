const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const DEFAULT_BODY = { type: "masc", height: 170, weight: 65 };
const PAGE = { shop: !!document.getElementById("newGrid"), fit: !!document.getElementById("fit") };
const SHOP_URL = "#new";
const FIT_URL = "#fit";

const FIT_KEY = "fitform-fit";
const FREE_SHIP = 2500;

const state = {
  body: { ...DEFAULT_BODY, ...Fit.estimate("masc", 170, 65) },
  outfit: { top: null, bottom: null, head: null },
  manualSize: {},
  model: null,
  view: "3d",
  active: null,
  bag: [],
};

const SLIDERS = [
  { key: "height", label: "Height", unit: "cm", min: 145, max: 200 },
  { key: "weight", label: "Weight", unit: "kg", min: 40, max: 130 },
  { key: "chest", label: "Chest", unit: "cm", min: 70, max: 140 },
  { key: "waist", label: "Waist", unit: "cm", min: 55, max: 135 },
  { key: "hips", label: "Hips", unit: "cm", min: 75, max: 145 },
];

const GROUPS = [
  { key: "top", label: "Tops" },
  { key: "bottom", label: "Bottoms" },
  { key: "head", label: "Headwear" },
];

function setSearch(open) {
  const panel = $("#searchPanel");
  panel.hidden = !open;
  $("#searchBtn").setAttribute("aria-expanded", String(open));
  if (open) {
    const input = $("#searchInput");
    input.value = "";
    renderSearch("");
    input.focus();
  }
}

function renderSearch(query, showAll = false) {
  const q = query.trim().toLowerCase();
  const list = $("#searchResults");
  if (!q && !showAll) {
    list.innerHTML = `<li class="search-hint">Try “hoodie”, “cargo” or “black”.</li>`;
    return;
  }
  const hits = PRODUCTS.filter((p) =>
    [p.name, p.color, p.category, ...(p.features || [])].join(" ").toLowerCase().includes(q)
  );
  list.innerHTML = hits.length
    ? hits
        .map(
          (p) => `
      <li><button type="button" class="search-hit" data-goto="${p.id}">
        <span class="bag-thumb"><img class="${p.isCutout ? "is-cutout" : "is-photo"}" src="${p.cardSrc}" alt="" /></span>
        <span><b>${p.name}</b><small>${p.color}</small></span>
        <span class="price">${peso(p.price)}</span>
      </button></li>`
        )
        .join("")
    : `<li class="search-hint">No pieces match “${query.replace(/[<>&"]/g, "")}”.</li>`;
}

function showProduct(id) {
  setSearch(false);
  if (!PAGE.shop) return;
  const el = document.querySelector(`#newGrid [data-id="${id}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("is-flash");
  void el.offsetWidth;
  el.classList.add("is-flash");
}

function sizeTable() {
  const rows = (cat, cols) =>
    PRODUCTS.filter((p) => p.category === cat && Object.keys(p.sizes).length > 1)
      .map(
        (p) => `<tr><th scope="row">${p.name}</th>${Object.entries(p.sizes)
          .map(([size, m]) => `<td><b>${size}</b> ${cols.map((c) => m[c]).join(" / ")}</td>`)
          .join("")}</tr>`
      )
      .join("");
  return `
    <p>All measurements in cm. Use <a href="${FIT_URL}" data-close-info>Virtual Fit</a> to see your best size.</p>
    <h3>Tops <small>chest (pit to pit) / length</small></h3>
    <div class="table-wrap"><table>${rows("top", ["chest", "length"])}</table></div>
    <h3>Bottoms <small>waist / hip / outseam</small></h3>
    <div class="table-wrap"><table>${rows("bottom", ["waist", "hip", "length"])}</table></div>
    <p class="muted">Caps and bags are one size.</p>`;
}

const INFO = {
  shipping: {
    title: "Shipping & Returns",
    html: () => `
      <h3>Shipping</h3>
      <p>Free nationwide shipping on orders over ${peso(FREE_SHIP)}. Metro Manila orders arrive in 2–3 working days; provincial orders in 3–7 working days.</p>
      <h3>Returns</h3>
      <p>Changed your mind or got the wrong size? Return unworn pieces with tags within 30 days for a refund or exchange.</p>`,
  },
  sizes: { title: "Size Guide", html: sizeTable },
  faq: {
    title: "FAQ",
    html: () => `
      <details open><summary>How accurate is Virtual Fit?</summary><p>It compares your height, weight and measurements with each garment's real size chart, so it's a strong guide to how a piece will sit. Fabric drape can still vary a little.</p></details>
      <details><summary>Can I exchange a size?</summary><p>Yes. Exchanges are free within 30 days for unworn pieces with tags.</p></details>
      <details><summary>What payment methods do you accept?</summary><p>Cards, e-wallets and cash on delivery.</p></details>
      <details><summary>How do I care for my pieces?</summary><p>Wash cold inside out and hang dry to keep the shape and colour.</p></details>`,
  },
  contact: {
    title: "Contact us",
    html: () => `
      <p>Questions about sizing, an order or a return? Send us a message and we'll reply within one working day.</p>
      <form class="contact-form" id="contactForm">
        <label>Name<input name="name" required autocomplete="name" /></label>
        <label>Email<input type="email" name="email" required autocomplete="email" /></label>
        <label>Message<textarea name="message" rows="4" required></textarea></label>
        <button type="submit" class="btn btn-solid btn-block">Send message</button>
        <p class="form-note" id="contactNote" hidden>Thanks! This is a demo site, so the message wasn't sent anywhere.</p>
      </form>`,
  },
};

function openInfo(key) {
  const info = INFO[key];
  if (!info) return;
  $("#infoTitle").textContent = info.title;
  $("#infoBody").innerHTML = info.html();
  const dlg = $("#infoDialog");
  if (!dlg.open) dlg.showModal();
}

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 2200);
}

const bagKey = (email) => `fitform-bag:${email}`;

function loadBag() {
  const u = Auth.user();
  if (!u) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(bagKey(u.email)) || "[]");
    return Array.isArray(saved) ? saved.filter((i) => findProduct(i.id)) : [];
  } catch {
    return [];
  }
}

function saveBag() {
  const u = Auth.user();
  if (!u) return;
  try {
    localStorage.setItem(bagKey(u.email), JSON.stringify(state.bag));
  } catch {
  }
}

function defaultSize(p) {
  const sizes = Object.keys(p.sizes);
  if (sizes.length === 1) return sizes[0];
  return state.manualSize[p.id] || (p.idealEase ? Fit.recommend(p, state.body) : sizes[0]);
}

function addToBag(entries, message) {
  Auth.require("Log in or create an account to add pieces to your bag.", () => {
    for (const { id, size } of entries) {
      const line = state.bag.find((i) => i.id === id && i.size === size);
      if (line) line.qty += 1;
      else state.bag.push({ id, size, qty: 1 });
    }
    saveBag();
    renderBag();
    toast(message);
  });
}

function renderBag() {
  const count = state.bag.reduce((n, i) => n + i.qty, 0);
  const badge = $("#bagCount");
  badge.textContent = count;
  badge.hidden = count === 0;
  $("#bagTitleCount").textContent = count ? `(${count})` : "";

  const subtotal = state.bag.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
  $("#bagSubtotal").textContent = peso(subtotal);
  $("#checkoutBtn").disabled = count === 0;

  const left = FREE_SHIP - subtotal;
  $("#shipMeter").innerHTML = count
    ? `<p>${left > 0 ? `You're <b>${peso(left)}</b> away from free shipping.` : "You've unlocked <b>free shipping</b>."}</p>
       <span class="ship-bar"><span style="width:${Math.min(100, (subtotal / FREE_SHIP) * 100)}%"></span></span>`
    : "";

  $("#bagList").innerHTML = count
    ? state.bag
        .map((i, idx) => {
          const p = findProduct(i.id);
          return `
      <li class="bag-item">
        <div class="bag-thumb"><img class="is-cutout" src="${p.cardSrc}" alt="" /></div>
        <div class="bag-info">
          <p class="bag-name">${p.name}</p>
          <p class="bag-meta">${p.color} · ${i.size}</p>
          <div class="qty" role="group" aria-label="Quantity for ${p.name}">
            <button type="button" data-qty="-1" data-line="${idx}" aria-label="Decrease">−</button>
            <span>${i.qty}</span>
            <button type="button" data-qty="1" data-line="${idx}" aria-label="Increase">+</button>
          </div>
        </div>
        <div class="bag-side">
          <p class="price">${peso(p.price * i.qty)}</p>
          <button type="button" class="text-btn" data-remove="${idx}">Remove</button>
        </div>
      </li>`;
        })
        .join("")
    : `<li class="bag-empty">
        <p>Your bag is empty.</p>
        <a href="${SHOP_URL}" class="btn btn-solid" data-close-bag>Shop new arrivals</a>
      </li>`;
}

function setBag(open) {
  const drawer = $("#bagDrawer");
  drawer.classList.toggle("is-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  drawer.inert = !open;
  $("#scrim").hidden = !open;
  $("#bagBtn").setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("no-scroll", open);
  if (open) $("#bagClose").focus();
}

function syncAccount(user) {
  const btn = $("#accountBtn");
  const initials = $("#accountInitials");
  btn.classList.toggle("is-in", !!user);
  btn.setAttribute("aria-label", user ? `Account: ${user.name}` : "Log in or sign up");
  initials.hidden = !user;
  initials.textContent = user
    ? user.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "";
  state.bag = loadBag();
  renderBag();
  if (!user) setBag(false);
}

function bindBag() {
  $("#bagBtn").addEventListener("click", () =>
    Auth.require("Log in to see your bag.", () => setBag(true))
  );
  $("#bagClose").addEventListener("click", () => setBag(false));
  $("#scrim").addEventListener("click", () => setBag(false));
  $("#bagList").addEventListener("click", (e) => {
    if (e.target.closest("[data-close-bag]")) {
      setBag(false);
      return;
    }
    const qtyBtn = e.target.closest("[data-qty]");
    const removeBtn = e.target.closest("[data-remove]");
    if (qtyBtn) {
      const line = state.bag[Number(qtyBtn.dataset.line)];
      line.qty += Number(qtyBtn.dataset.qty);
      if (line.qty < 1) state.bag.splice(Number(qtyBtn.dataset.line), 1);
    } else if (removeBtn) {
      state.bag.splice(Number(removeBtn.dataset.remove), 1);
    } else return;
    saveBag();
    renderBag();
  });
  $("#checkoutBtn").addEventListener("click", () => toast("Demo site: checkout isn't live."));

  $("#accountBtn").addEventListener("click", () => Auth.open());
  $("#profileBag").addEventListener("click", () => {
    Auth.close();
    setBag(true);
  });

  Auth.bind();
  Auth.onChange((user) => {
    syncAccount(user);
    if (user) toast(`Hi, ${user.name}!`);
  });
  syncAccount(Auth.user());
}

function card(p) {
  const canFit = !!p.fitSrc && GROUPS.some((g) => g.key === p.category);
  const kind = p.isCutout ? "is-cutout" : p.hasPhoto ? "is-photo" : "";
  const swatches = (p.swatches || [])
    .map((c) => `<span class="swatch" style="background:${c}"></span>`)
    .join("");
  return `
  <article class="card" data-id="${p.id}">
    <div class="card-media">
      ${NEW_IDS.includes(p.id) ? `<span class="card-badge">New</span>` : ""}
      <img class="${kind}" src="${p.cardSrc}" alt="${p.name}, ${p.color}" loading="lazy" />
      <div class="card-actions">
        ${canFit ? `<button type="button" class="chip-btn" data-try="${p.id}">Try on</button>` : ""}
        <button type="button" class="chip-btn chip-dark" data-add="${p.id}">Add to bag</button>
      </div>
    </div>
    <h3>${p.name}</h3>
    <p class="price">${peso(p.price)}</p>
    ${swatches ? `<p class="swatches" aria-label="Colors">${swatches}</p>` : `<p class="color">${p.color}</p>`}
  </article>`;
}

function renderGrids() {
  $("#newGrid").innerHTML = NEW_IDS.map((id) => card(findProduct(id))).join("");
}

document.addEventListener("click", (e) => {
  const tryBtn = e.target.closest("[data-try]");
  if (tryBtn) {
    const p = findProduct(tryBtn.dataset.try);
    state.outfit[p.category] = p.id;
    state.active = p.id;
    renderFit();
    $("#fit").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    const p = findProduct(addBtn.dataset.add);
    const size = defaultSize(p);
    addToBag([{ id: p.id, size }], `${p.name} (${size}) added to bag`);
    return;
  }
  const info = e.target.closest("[data-info]");
  if (info) {
    e.preventDefault();
    openInfo(info.dataset.info);
    return;
  }
  if (e.target.closest("[data-view-all]")) {
    setSearch(true);
    renderSearch("", true);
    return;
  }
  const goto = e.target.closest("[data-goto]");
  if (goto) {
    showProduct(goto.dataset.goto);
    return;
  }
  const closeInfo = e.target.closest("[data-close-info]");
  if (closeInfo) $("#infoDialog").close();
});

function wornItems() {
  return GROUPS.map((g) => state.outfit[g.key])
    .filter(Boolean)
    .map((id) => {
      const product = findProduct(id);
      const rec = Fit.recommend(product, state.body);
      const size = state.manualSize[id] || rec;
      return { product, size, rec };
    });
}

function renderSliders() {
  $("#sliders").innerHTML = SLIDERS.map(
    (s) => `
    <label class="slider">
      <span class="slider-top"><span>${s.label}</span><output id="out-${s.key}">${state.body[s.key]} ${s.unit}</output></span>
      <input type="range" id="in-${s.key}" data-key="${s.key}" min="${s.min}" max="${s.max}" value="${state.body[s.key]}" />
    </label>`
  ).join("");
}

function syncSliders() {
  for (const s of SLIDERS) {
    const input = $(`#in-${s.key}`);
    input.value = state.body[s.key];
    input.style.setProperty("--p", `${((state.body[s.key] - s.min) / (s.max - s.min)) * 100}%`);
    $(`#out-${s.key}`).textContent = `${state.body[s.key]} ${s.unit}`;
  }
  const bmi = state.body.weight / (state.body.height / 100) ** 2;
  $("#bmi").textContent = bmi.toFixed(1);
}

function renderPicker() {
  $("#picker").innerHTML = GROUPS.map((g) => {
    const items = PRODUCTS.filter((p) => p.category === g.key && p.fitSrc);
    return `
    <div class="pick-group">
      <p class="pick-label">${g.label}</p>
      <div class="pick-row">
        ${items
          .map(
            (p) => `
          <button type="button" class="pick ${state.outfit[g.key] === p.id ? "is-on" : ""}" data-pick="${p.id}" aria-pressed="${state.outfit[g.key] === p.id}" title="${p.name}, ${p.color}">
            <img src="${p.thumbSrc}" alt="${p.name}, ${p.color}" />
          </button>`
          )
          .join("")}
      </div>
    </div>`;
  }).join("");
}

function renderWorn(items) {
  const active = activeItem(items);
  $("#worn").innerHTML = items.length
    ? items
        .map(({ product, size, rec }) => {
          const v = Fit.verdict(product, size, state.body);
          const sizes = Object.keys(product.sizes);
          const on = active && active.product === product;
          return `
        <div class="worn-item ${on ? "is-active" : ""}" data-active-id="${product.id}" title="Show in 3D">
          <div class="worn-head">
            <span class="worn-name">${product.name}</span>
            <span class="badge badge-${v.key}">${v.label}</span>
          </div>
          ${
            sizes.length > 1
              ? `<div class="sizes">${sizes
                  .map(
                    (s) =>
                      `<button type="button" class="size ${s === size ? "is-on" : ""} ${s === rec ? "is-rec" : ""}" data-size="${s}" data-for="${product.id}" aria-pressed="${s === size}">${s}</button>`
                  )
                  .join("")}<span class="rec-note">• best match</span></div>`
              : ""
          }
          <p class="worn-note">${v.note}</p>
        </div>`;
        })
        .join("")
    : `<p class="worn-note">Pick a piece above to see it in 3D and get your size.</p>`;
  $("#total").textContent = peso(items.reduce((sum, i) => sum + i.product.price, 0));
  $("#addOutfit").disabled = items.length === 0;
}

function modelDistance(m, b) {
  return (
    Math.abs(m.height - b.height) / 4 +
    Math.abs(m.chest - b.chest) / 4 +
    Math.abs(m.waist - b.waist) / 4 +
    Math.abs(m.hips - b.hips) / 4
  );
}

function rankedModels() {
  return FIT_MODELS.filter((m) => m.type === state.body.type)
    .map((m) => ({ m, d: modelDistance(m, state.body) }))
    .sort((a, z) => a.d - z.d);
}

function modelSize(m, p) {
  if (m.wears?.[p.id]) return m.wears[p.id];
  return p.idealEase ? Fit.recommend(p, m) : Object.keys(p.sizes)[0];
}

const FAR_MATCH = 8;

function matchLabel(d) {
  if (d < 2.5) return "Very close to you";
  if (d < 5) return "Close to you";
  if (d < FAR_MATCH) return "Nearest to you";
  return "No close match yet";
}

function diff(you, them) {
  const d = Math.round(you - them);
  if (Math.abs(d) <= 1) return "same";
  return d > 0 ? `+${d}` : `−${-d}`;
}

let lastModelSrc = null;

function renderModels(items) {
  const ranked = rankedModels();
  if (!ranked.length) {
    $("#modelView").innerHTML = "";
    $("#modelStrip").innerHTML = "";
    return;
  }
  const best = ranked[0];
  const pick = ranked.find((r) => r.m.id === state.model) || best;
  const m = pick.m;
  const isBest = pick === best;
  const far = best.d >= FAR_MATCH;
  const b = state.body;
  const own = items.map((i) => m.photos?.[i.product.id]).find(Boolean);
  const src = own || m.photo;

  const wears = items.length
    ? `<ul class="model-wears">${items
        .map(({ product, size }) => {
          const theirs = modelSize(m, product);
          const same = theirs === size;
          return `<li>
            <span class="mw-name">${product.name}</span>
            <span class="mw-size"><small>${m.name}</small><b>${theirs}</b></span>
            <span class="mw-size mw-you ${same ? "" : "is-diff"}"><small>You</small><b>${size}</b></span>
          </li>`;
        })
        .join("")}</ul>`
    : `<p class="model-empty">Pick a piece to see what size ${m.name} wears.</p>`;

  $("#modelView").innerHTML = `
    <figure class="model-photo">
      <div class="model-pic ${m.cover ? "is-cover" : ""} ${src === lastModelSrc ? "is-same" : ""}" style="--src:url('${new URL(src, location.href).href}')">
        <img src="${src}" alt="${m.name}, ${m.height} cm, ${m.weight} kg" style="object-position:${m.focus || "center top"}" />
        <span class="model-tag ${isBest && !far ? "is-best" : ""} ${isBest && far ? "is-far" : ""}">${isBest ? matchLabel(pick.d) : "Fit model"}</span>
      </div>
      <figcaption class="model-card">
        ${
          far
            ? `<p class="model-far">No model is close to your size yet. Your sizes below still come from your own measurements.</p>`
            : ""
        }
        <div class="model-head">
          <b>${m.name}</b>
          <span>${m.height} cm · ${m.weight} kg</span>
        </div>
        <div class="model-diff" aria-label="You compared with ${m.name}, in cm">
          <span class="md-label">You vs ${m.name}</span>
          <span><b>${diff(b.height, m.height)}</b>Height</span>
          <span><b>${diff(b.chest, m.chest)}</b>Chest</span>
          <span><b>${diff(b.waist, m.waist)}</b>Waist</span>
          <span><b>${diff(b.hips, m.hips)}</b>Hips</span>
        </div>
        ${wears}
      </figcaption>
    </figure>`;
  lastModelSrc = src;

  $("#modelStrip").innerHTML = ranked
    .map(
      ({ m: x }) => `
      <button type="button" class="model-thumb ${x === m ? "is-on" : ""}" data-model="${x.id}" aria-pressed="${x === m}">
        <img src="${x.photo}" alt="" style="object-position:${x.focus || "center top"}" />
        <span><b>${x.name}</b>${x.height} cm</span>
        ${x === best.m ? '<i class="model-dot" title="Closest to you"></i>' : ""}
      </button>`
    )
    .join("");
}

const failed3d = new Set();
let lastStageUrl;

function model3dUrl(p) {
  const m = p.model3d;
  if (!m) return null;
  const url = typeof m === "string" ? m : m[state.body.type] || m.masc || m.fem;
  return url && !failed3d.has(url) ? url : null;
}

function activeItem(items) {
  return items.find((i) => i.product.id === state.active) || items[0] || null;
}

function renderStage(items) {
  const it = activeItem(items);
  const url = it && state.view === "3d" ? model3dUrl(it.product) : null;
  $("#stageEmpty").hidden = !!it;
  $("#viewer3d").hidden = !url;

  const photo = $("#stagePhoto");
  photo.hidden = !it || !!url;
  if (it && !url) {
    const img = photo.querySelector("img");
    if (img.getAttribute("src") !== it.product.cardSrc) img.src = it.product.cardSrc;
    img.alt = `${it.product.name}, ${it.product.color}`;
  }

  const info = $("#stageInfo");
  info.hidden = !it;
  if (it) {
    const { product, size } = it;
    const v = Fit.verdict(product, size, state.body);
    info.innerHTML = `
      <div class="si-text">
        <span class="si-kind">${url ? "3D · drag to rotate" : "Photo · 3D coming soon"}</span>
        <b>${product.name}</b>
      </div>
      <div class="si-size">
        <span class="badge badge-${v.key}">${v.label}</span>
        <span class="si-yours"><small>Your size</small><b>${size}</b></span>
      </div>
      ${url ? '<button type="button" class="si-reset" data-reset-view>Reset view</button>' : ""}`;
  }

  window.fitformStage = { url };
  if (url !== lastStageUrl) {
    lastStageUrl = url;
    window.dispatchEvent(new CustomEvent("fitform:stage", { detail: { url } }));
  }
}

function renderFit() {
  const items = wornItems();
  renderStage(items);
  renderModels(items);
  renderPicker();
  renderWorn(items);
  syncSliders();
  $$("#fit .seg button").forEach((b) => b.classList.toggle("is-on", b.dataset.type === state.body.type));
  try {
    localStorage.setItem(
      FIT_KEY,
      JSON.stringify({
        body: state.body, outfit: state.outfit, manualSize: state.manualSize, model: state.model, view: state.view,
      })
    );
  } catch {
  }
}

window.addEventListener("fitform:viewer-error", (e) => {
  failed3d.add(e.detail.url);
  renderFit();
});

function setView(view) {
  state.view = view === "real" ? "real" : "3d";
  const real = state.view === "real";
  $("#fitStage").classList.toggle("is-real", real);
  $("#fitReal").hidden = !real;
  $("#stage3d").hidden = real;
  $$(".view-toggle button").forEach((b) => {
    const on = b.dataset.view === state.view;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", String(on));
  });
}

function bindFit() {
  $("#sliders").addEventListener("input", (e) => {
    const key = e.target.dataset.key;
    if (!key) return;
    state.body[key] = Number(e.target.value);
    state.model = null;
    if (key === "height" || key === "weight") {
      Object.assign(state.body, Fit.estimate(state.body.type, state.body.height, state.body.weight));
    }
    renderFit();
  });

  $$("#fit .seg button").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.body.type = btn.dataset.type;
      state.model = null;
      Object.assign(state.body, Fit.estimate(state.body.type, state.body.height, state.body.weight));
      renderFit();
    })
  );

  $("#resetBody").addEventListener("click", () => {
    const type = state.body.type;
    state.body = { ...DEFAULT_BODY, type, ...Fit.estimate(type, DEFAULT_BODY.height, DEFAULT_BODY.weight) };
    state.manualSize = {};
    state.model = null;
    renderFit();
  });

  $("#modelStrip").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-model]");
    if (!btn) return;
    state.model = btn.dataset.model;
    renderFit();
  });

  $(".view-toggle").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn) return;
    setView(btn.dataset.view);
    renderFit();
  });

  $("#picker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick]");
    if (!btn) return;
    const p = findProduct(btn.dataset.pick);
    const on = state.outfit[p.category] !== p.id;
    state.outfit[p.category] = on ? p.id : null;
    if (on) state.active = p.id;
    renderFit();
  });

  $("#worn").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-size]");
    if (btn) {
      state.manualSize[btn.dataset.for] = btn.dataset.size;
      state.active = btn.dataset.for;
      renderFit();
      return;
    }
    const item = e.target.closest("[data-active-id]");
    if (item && state.active !== item.dataset.activeId) {
      state.active = item.dataset.activeId;
      renderFit();
    }
  });

  $("#stageInfo").addEventListener("click", (e) => {
    if (e.target.closest("[data-reset-view]")) window.dispatchEvent(new Event("fitform:reset-view"));
  });

  $("#addOutfit").addEventListener("click", () => {
    const items = wornItems();
    addToBag(
      items.map(({ product, size }) => ({ id: product.id, size })),
      `${items.length} ${items.length === 1 ? "piece" : "pieces"} added to bag`
    );
  });
}

function resolveImages() {
  for (const p of PRODUCTS) {
    if (p.cutout) {
      p.isCutout = true;
      p.cardSrc = p.thumbSrc = p.cutout;
      p.fitSrc = p.fit ? p.cutout : null;
    } else {
      p.hasPhoto = !!p.photo;
      p.cardSrc = p.photo || p.image;
      p.thumbSrc = p.image;
      p.fitSrc = null;
    }
  }
}

function bindActiveNav() {
  const links = $$("#nav a[href^='#']").filter((a) => a.getAttribute("href").length > 1 && $(a.getAttribute("href")));
  if (!links.length) return;
  const sections = links.map((a) => $(a.getAttribute("href")));
  const update = () => {
    const line = window.innerHeight * 0.35;
    let current = null;
    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) current = sec;
    }
    links.forEach((a) => {
      const on = current && a.getAttribute("href") === `#${current.id}`;
      a.classList.toggle("is-active", !!on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function bindChrome() {
  const header = $("#siteHeader");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const menuBtn = $("#menuBtn"), nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", () => nav.classList.remove("is-open"));

  $("#searchBtn").addEventListener("click", () => setSearch($("#searchPanel").hidden));
  $("#searchClose").addEventListener("click", () => setSearch(false));
  $("#searchInput").addEventListener("input", (e) => renderSearch(e.target.value));

  const dlg = $("#infoDialog");
  $("#infoClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener("submit", (e) => {
    if (e.target.id !== "contactForm") return;
    e.preventDefault();
    $("#contactNote").hidden = false;
    e.target.reset();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setSearch(false);
    setBag(false);
  });

  $("#contactSectionForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    $("#contactSectionNote").hidden = false;
    e.target.reset();
  });

  $("#newsletter")?.addEventListener("submit", (e) => {
    e.preventDefault();
    $("#newsNote").hidden = false;
    e.target.reset();
  });
}

function restoreFit() {
  try {
    const saved = JSON.parse(localStorage.getItem(FIT_KEY) || "null");
    if (saved?.body && SLIDERS.every((s) => Number.isFinite(saved.body[s.key]))) {
      state.body = { ...state.body, ...saved.body };
      if (saved.outfit) state.outfit = { ...state.outfit, ...saved.outfit };
      if (saved.manualSize) state.manualSize = saved.manualSize;
      if (FIT_MODELS.some((m) => m.id === saved.model)) state.model = saved.model;
      if (saved.view === "real") state.view = "real";
    }
  } catch {
  }
  for (const key of Object.keys(state.outfit)) {
    if (state.outfit[key] && !findProduct(state.outfit[key])) state.outfit[key] = null;
  }
}

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function bindReveal() {
  document.documentElement.classList.add("anim");
  if (REDUCED || !("IntersectionObserver" in window)) {
    $$("[data-reveal]").forEach((el) => el.classList.add("is-in"));
    return;
  }
  const groups = [
    [".section-head", 0],
    ["#newGrid .card", 90],
    [".gallery-grid .look", 90],
    [".fit-panel, .fit-stage", 120],
    [".why-photo, .why-grid li", 90],
    [".cta > *", 90],
    [".contact-info, .contact-card", 120],
    [".footer-brand, .footer-col", 80],
  ];
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  for (const [sel, step] of groups) {
    $$(sel).forEach((el, i) => {
      el.setAttribute("data-reveal", "");
      el.style.setProperty("--d", `${(i % 6) * step}ms`);
      io.observe(el);
    });
  }
}

function bindWordmark() {
  const mark = $(".footer-mark");
  if (!mark) return;
  const text = mark.textContent.trim();
  mark.textContent = "";
  const letters = [...text].map((ch) => {
    const span = document.createElement("span");
    span.className = "fm-letter";
    span.textContent = ch;
    mark.append(span);
    return { el: span, y: 0, r: 0, vy: 0, vr: 0, timer: 0 };
  });
  const COLORS = ["#111112"];
  letters.forEach((L, i) => { L.color = COLORS[i % COLORS.length]; L.el.style.setProperty("--c", L.color); });
  const light = (L) => {
    L.el.classList.add("lit");
    clearTimeout(L.timer);
    L.timer = setTimeout(() => L.el.classList.remove("lit"), 1400);
  };
  if (REDUCED) {
    mark.addEventListener("pointermove", (e) => {
      for (const L of letters) {
        const b = L.el.getBoundingClientRect();
        if (e.clientX >= b.left && e.clientX <= b.right) light(L);
      }
    });
    return;
  }

  let running = false;
  const tick = () => {
    let moving = false;
    for (const L of letters) {
      L.vy += -L.y * 0.075; L.vy *= 0.84; L.y += L.vy;
      L.vr += -L.r * 0.07; L.vr *= 0.82; L.r += L.vr;
      if (Math.abs(L.y) > 0.3 || Math.abs(L.vy) > 0.3 || Math.abs(L.r) > 0.2) moving = true;
      L.el.style.transform = `translateY(${L.y.toFixed(1)}px) rotate(${L.r.toFixed(1)}deg)`;
      L.el.style.opacity = (1 - Math.min(0.55, Math.abs(L.y) / 260)).toFixed(2);
    }
    if (moving) requestAnimationFrame(tick);
    else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };

  const sparkle = (L) => {
    const box = L.el.getBoundingClientRect(), host = mark.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const p = document.createElement("span");
      p.className = "fm-spark";
      p.style.background = L.color;
      p.style.left = `${box.left - host.left + Math.random() * box.width}px`;
      p.style.top = `${box.top - host.top + Math.random() * box.height * 0.4}px`;
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
      p.style.setProperty("--dy", `${-20 - Math.random() * 60}px`);
      mark.append(p);
      setTimeout(() => p.remove(), 800);
    }
  };

  let lastX = null;
  mark.addEventListener("pointermove", (e) => {
    const speed = lastX === null ? 0 : Math.min(40, Math.abs(e.clientX - lastX));
    lastX = e.clientX;
    for (const L of letters) {
      const b = L.el.getBoundingClientRect();
      const dist = Math.abs(e.clientX - (b.left + b.width / 2));
      const reach = b.width * 0.9;
      if (dist > reach) continue;
      const f = 1 - dist / reach;
      const before = Math.abs(L.vy);
      if (f > 0.25) light(L);
      L.vy -= f * (4 + speed * 0.5);
      L.vr += (Math.random() - 0.5) * f * (10 + speed);
      if (before < 2 && f > 0.6) sparkle(L);
    }
    kick();
  });
  mark.addEventListener("pointerleave", () => { lastX = null; });

  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    letters.forEach((L, i) => {
      L.y = -160 - i * 26;
      L.r = (Math.random() - 0.5) * 50;
      L.el.style.transform = `translateY(${L.y}px) rotate(${L.r}deg)`;
    });
    kick();
  }, { threshold: 0.35 });
  io.observe(mark);
}

resolveImages();
bindChrome();
bindActiveNav();
if (PAGE.shop) renderGrids();
restoreFit();
if (PAGE.fit) {
  renderSliders();
  bindFit();
  setView(state.view);
  renderFit();
}
bindBag();
bindReveal();
bindWordmark();
