/* =========================================================
   AfiyaLife — landing interactions
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------------------------------------------------------
     PRODUCTS — yangi mahsulot qo'shish uchun shu ro'yxatga
     obyekt qo'shing. soon: true — "Tez kunda" kartochkasi.
     Narx saytda ko'rsatilmaydi — operator qo'ng'iroq qilib aytadi.
     --------------------------------------------------------- */
  const PRODUCTS = [
    {
      id: "prostamiks",
      title: "Prostamiks for Men",
      cat: "men",
      catLabel: "Erkaklar salomatligi",
      meta: "90 kapsula · 500 mg",
      img: "assets/product-prostamiks.jpg",
      link: "#featured",
    },
    { id: "s1", soon: true, title: "Ayollar uchun kompleks", cat: "women", catLabel: "Ayollar salomatligi" },
    { id: "s2", soon: true, title: "Immuno Shield", cat: "immunity", catLabel: "Immunitet" },
    { id: "s3", soon: true, title: "Multivitamin Daily", cat: "vitamins", catLabel: "Vitaminlar" },
    { id: "s4", soon: true, title: "Kollagen Glow", cat: "beauty", catLabel: "Go'zallik" },
    { id: "s5", soon: true, title: "Omega-3 Premium", cat: "vitamins", catLabel: "Vitaminlar" },
  ];

  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------------------------------------------------------
     SPLIT WORDS (keeps <em> and <br>)
     --------------------------------------------------------- */
  let wordIndex = 0;
  function splitNode(node, host) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--i", wordIndex++);
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") {
        splitNode(child, host);
      }
    });
  }
  $$(".split-words").forEach((el) => { wordIndex = 0; splitNode(el, el); });

  /* ---------------------------------------------------------
     PRELOADER
     --------------------------------------------------------- */
  const preloader = $("#preloader");
  document.body.classList.add("is-loading");
  const start = performance.now();
  const MIN_TIME = reduceMotion ? 0 : 2100;

  function finishLoading() {
    const wait = Math.max(0, MIN_TIME - (performance.now() - start));
    setTimeout(() => {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      setTimeout(() => preloader.classList.add("is-gone"), 1300);
      startObservers();
    }, wait);
  }
  if (document.readyState === "complete") finishLoading();
  else window.addEventListener("load", finishLoading);
  // safety net if some asset hangs
  setTimeout(() => { if (!preloader.classList.contains("is-done")) finishLoading(); }, 3500);

  /* ---------------------------------------------------------
     REVEAL ON SCROLL
     --------------------------------------------------------- */
  let observersStarted = false;
  function startObservers() {
    if (observersStarted) return;
    observersStarted = true;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const d = +e.target.dataset.delay || 0;
        setTimeout(() => e.target.classList.add("is-in"), d);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal, .split-words").forEach((el) => io.observe(el));

    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        animateCounter(e.target);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$(".counter").forEach((el) => cio.observe(el));
  }

  function animateCounter(el) {
    const to = +el.dataset.to;
    const dur = 1800;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------
     HEADER — scrolled / hide on scroll down / active link
     --------------------------------------------------------- */
  const header = $("#header");
  let lastY = 0;
  function onScrollHeader() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 30);
    const goingDown = y > lastY && y > 400;
    header.classList.toggle("is-hidden", goingDown && !document.body.classList.contains("nav-open"));
    lastY = y;
  }

  const navLinks = $$(".nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  function onScrollNav() {
    const mid = window.innerHeight * 0.4;
    let current = null;
    sections.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) current = s.id; });
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + current));
  }

  $("#burger").addEventListener("click", () => document.body.classList.toggle("nav-open"));
  navLinks.forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  /* ---------------------------------------------------------
     STORY — stars + golden thread drawn by scroll
     --------------------------------------------------------- */
  const stars = $(".stars");
  if (stars) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 90; i++) {
      const s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.setProperty("--d", 2 + Math.random() * 4 + "s");
      s.style.setProperty("--dl", -Math.random() * 5 + "s");
      const size = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1;
      s.style.width = s.style.height = size + "px";
      frag.appendChild(s);
    }
    stars.appendChild(frag);
  }
  const thread = $("#thread");
  const tale = $(".tale");
  if (thread) thread.setAttribute("pathLength", "1");
  function onScrollThread() {
    if (!thread || !tale) return;
    const r = tale.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
    thread.style.strokeDashoffset = 1 - p;
  }

  /* ---------------------------------------------------------
     SCROLL LOOP
     --------------------------------------------------------- */
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollHeader(); onScrollNav(); onScrollThread();
      ticking = false;
    });
  }, { passive: true });
  onScrollHeader(); onScrollNav(); onScrollThread();

  /* ---------------------------------------------------------
     HERO PARALLAX + CURSOR GLOW + PORTAL TILT
     --------------------------------------------------------- */
  const glow = $("#cursorGlow");
  const parallaxEls = $$(".parallax");
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;

  if (finePointer && !reduceMotion) {
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      glow.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      const nx = mx / window.innerWidth - 0.5;
      const ny = my / window.innerHeight - 0.5;
      if (window.scrollY < window.innerHeight) {
        parallaxEls.forEach((el) => {
          const d = +el.dataset.depth || 10;
          el.style.translate = `${nx * d}px ${ny * d}px`;
        });
      }
    });

    const portal = $("#portal");
    const frame = portal && $(".portal__frame", portal);
    if (portal) {
      portal.addEventListener("mousemove", (e) => {
        const r = portal.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        frame.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg)`;
        frame.style.setProperty("--mx", x * 100 + "%");
        frame.style.setProperty("--my", y * 100 + "%");
      });
      portal.addEventListener("mouseleave", () => { frame.style.transform = ""; });
    }

    // magnetic buttons
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  } else if (glow) {
    glow.style.display = "none";
  }

  /* ---------------------------------------------------------
     MAGIC CANVAS — floating pomegranate seeds + gold dust
     and a sparkle trail behind the cursor ("ertak" effect)
     --------------------------------------------------------- */
  const canvas = $("#magic");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let W, H, DPR;
    const seeds = [];
    const sparks = [];
    const SEEDS = window.innerWidth < 700 ? 9 : 16;

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.width = innerWidth * DPR;
      H = canvas.height = innerHeight * DPR;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
    }
    resize();
    window.addEventListener("resize", resize);

    const rand = (a, b) => a + Math.random() * (b - a);
    function newSeed(initial) {
      return {
        x: rand(0, W), y: initial ? rand(0, H) : -20 * DPR,
        r: rand(3, 7) * DPR, vy: rand(0.15, 0.45) * DPR, vx: rand(-0.15, 0.15) * DPR,
        rot: rand(0, Math.PI * 2), vr: rand(-0.01, 0.01), sway: rand(0, Math.PI * 2),
        a: rand(0.25, 0.6),
      };
    }
    for (let i = 0; i < SEEDS; i++) seeds.push(newSeed(true));

    function addSpark(x, y, burst) {
      sparks.push({
        x: x * DPR, y: y * DPR,
        vx: rand(-0.6, 0.6) * DPR * (burst ? 3 : 1), vy: rand(-0.8, 0.2) * DPR * (burst ? 3 : 1),
        life: 1, decay: rand(0.012, 0.025), s: rand(1, 2.6) * DPR,
        hue: Math.random() < 0.7 ? "gold" : "ruby",
      });
    }
    window.__afiyaSparkBurst = (x, y) => { for (let i = 0; i < 26; i++) addSpark(x, y, true); };

    let lastSpark = 0;
    if (finePointer) {
      window.addEventListener("mousemove", (e) => {
        const now = performance.now();
        if (now - lastSpark > 28) { addSpark(e.clientX, e.clientY); lastSpark = now; }
      });
    }
    // ambient gold dust
    setInterval(() => {
      if (document.hidden || sparks.length > 160) return;
      addSpark(rand(0, innerWidth), rand(0, innerHeight * 0.9));
    }, 260);

    function drawSeed(s) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = s.a;
      const g = ctx.createRadialGradient(-s.r * 0.35, -s.r * 0.4, s.r * 0.1, 0, 0, s.r * 1.3);
      g.addColorStop(0, "#ffb3bf");
      g.addColorStop(0.45, "#c8102e");
      g.addColorStop(1, "#5c0714");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 0.82, s.r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = s.a * 0.9;
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.ellipse(-s.r * 0.3, -s.r * 0.4, s.r * 0.18, s.r * 0.28, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawSpark(p) {
      const col = p.hue === "gold" ? "232,207,156" : "255,120,140";
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = `rgba(${col},1)`;
      ctx.shadowColor = `rgba(${col},.9)`;
      ctx.shadowBlur = 8 * DPR;
      // 4-point star
      const s = p.s * (0.6 + p.life * 0.8);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s * 2.2);
      ctx.quadraticCurveTo(p.x, p.y, p.x + s * 2.2, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s * 2.2);
      ctx.quadraticCurveTo(p.x, p.y, p.x - s * 2.2, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s * 2.2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function loop() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        seeds.forEach((s, i) => {
          s.sway += 0.01;
          s.x += s.vx + Math.sin(s.sway) * 0.25 * DPR;
          s.y += s.vy;
          s.rot += s.vr;
          if (s.y > H + 30 * DPR) seeds[i] = newSeed(false);
          drawSeed(s);
        });
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.01 * DPR; p.life -= p.decay;
          if (p.life <= 0) { sparks.splice(i, 1); continue; }
          drawSpark(p);
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------
     MARKETPLACE — render + filter
     --------------------------------------------------------- */
  const grid = $("#productGrid");
  const cartSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/><path d="M12 11v5M9.5 13.5h5"/></svg>';

  function renderGrid() {
    grid.innerHTML = PRODUCTS.map((p, i) => {
      if (p.soon) {
        return `
          <article class="card card--soon" data-cat="${p.cat}" style="--i:${i}">
            <div class="card__media">
              <img src="assets/logo-mark.png" alt="" />
              <span class="card__lock">Tez kunda…</span>
            </div>
            <div class="card__body">
              <span class="card__cat">${p.catLabel}</span>
              <span class="card__title">${p.title}</span>
              <div class="card__row">
                <button class="notify" data-notify="${p.title}">✦ Xabar berish</button>
              </div>
            </div>
          </article>`;
      }
      return `
        <article class="card" data-cat="${p.cat}" style="--i:${i}">
          <span class="badge badge--gold">Yangi</span>
          <a class="card__media" href="${p.link}">
            <img src="${p.img}" alt="${p.title}" loading="lazy" />
          </a>
          <button class="card__quick" data-add="${p.id}" aria-label="${p.title} — savatga qo'shish">${cartSvg}</button>
          <div class="card__body">
            <span class="card__cat">${p.catLabel}</span>
            <a class="card__title" href="${p.link}">${p.title}</a>
            <span class="card__meta">${p.meta}</span>
            <div class="card__row">
              <a class="card__price" href="#contact">Narxi — so'rov bo'yicha</a>
              <a class="card__link" href="${p.link}">Batafsil</a>
            </div>
          </div>
        </article>`;
    }).join("") + `<p class="grid__empty" hidden>Bu bo'limdagi mahsulotlar tez orada paydo bo'ladi ✦</p>`;
  }
  renderGrid();

  const filters = $("#filters");
  const ink = $("#filterInk");
  function moveInk(btn) {
    ink.style.left = btn.offsetLeft + "px";
    ink.style.top = btn.offsetTop + "px";
    ink.style.width = btn.offsetWidth + "px";
    ink.style.height = btn.offsetHeight + "px";
  }
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    $$(".filter", filters).forEach((b) => b.classList.toggle("is-active", b === btn));
    moveInk(btn);
    const f = btn.dataset.filter;
    let shown = 0;
    $$(".card", grid).forEach((c) => {
      const show = f === "all" || c.dataset.cat === f;
      c.classList.toggle("is-hidden", !show);
      if (show) {
        c.style.setProperty("--i", shown++);
        c.style.animation = "none"; void c.offsetWidth; c.style.animation = "";
      }
    });
    $(".grid__empty", grid).hidden = shown > 0;
  });
  const placeInk = () => moveInk($(".filter.is-active", filters));
  window.addEventListener("resize", placeInk);
  document.fonts && document.fonts.ready.then(placeInk);
  placeInk();

  grid.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { addToCart(add.dataset.add, 1, add); return; }
    const n = e.target.closest("[data-notify]");
    if (n) toast(`"${n.dataset.notify}" chiqqanda sizga xabar beramiz`);
  });

  /* ---------------------------------------------------------
     FEATURED — price + qty
     --------------------------------------------------------- */

  function bindQty(wrap, onChange) {
    const input = $("[data-qty-input]", wrap);
    const set = (v) => {
      v = Math.max(1, Math.min(20, parseInt(v, 10) || 1));
      input.value = v;
      onChange && onChange(v);
    };
    $("[data-qty-minus]", wrap).addEventListener("click", () => set(+input.value - 1));
    $("[data-qty-plus]", wrap).addEventListener("click", () => set(+input.value + 1));
    input.addEventListener("change", () => set(input.value));
    return input;
  }
  const featuredQty = bindQty($(".buybox [data-qty]"));
  $("#featuredAdd").addEventListener("click", (e) => addToCart("prostamiks", +featuredQty.value, e.currentTarget));

  /* ---------------------------------------------------------
     CART
     --------------------------------------------------------- */
  const KEY = "afiyalife-cart";
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { cart = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (_) {} };

  const cartCount = $("#cartCount");
  const cartItems = $("#cartItems");

  function renderCart() {
    const ids = Object.keys(cart).filter((id) => byId(id) && cart[id] > 0);
    const count = ids.reduce((s, id) => s + cart[id], 0);
    cartCount.textContent = count;
    cartCount.classList.toggle("has-items", count > 0);
    $("#checkoutBtn").toggleAttribute("aria-disabled", count === 0);

    if (!ids.length) {
      cartItems.innerHTML = `
        <div class="drawer__empty">
          <img src="assets/logo-mark.png" alt="" />
          <p>Savatingiz hozircha bo'sh</p>
          <small>Ertakni birinchi mahsulotdan boshlang ✦</small>
        </div>`;
      return;
    }
    cartItems.innerHTML = ids.map((id) => {
      const p = byId(id);
      return `
        <div class="line" data-line="${id}">
          <img src="${p.img}" alt="" />
          <div>
            <b>${p.title}</b>
            <small>${p.meta}</small>
            <div class="qty" data-qty>
              <button type="button" data-qty-minus aria-label="Kamaytirish">−</button>
              <input type="number" value="${cart[id]}" min="1" max="20" aria-label="Miqdor" data-qty-input />
              <button type="button" data-qty-plus aria-label="Ko'paytirish">+</button>
            </div>
          </div>
          <button class="line__remove" data-remove="${id}" aria-label="O'chirish">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>`;
    }).join("");
    $$(".line", cartItems).forEach((line) => {
      const id = line.dataset.line;
      bindQty($("[data-qty]", line), (v) => { cart[id] = v; save(); updateTotalsOnly(); });
    });
  }
  function updateTotalsOnly() {
    const ids = Object.keys(cart).filter((id) => byId(id) && cart[id] > 0);
    const count = ids.reduce((s, id) => s + cart[id], 0);
    cartCount.textContent = count;
  }
  cartItems.addEventListener("click", (e) => {
    const r = e.target.closest("[data-remove]");
    if (!r) return;
    delete cart[r.dataset.remove];
    save(); renderCart();
  });

  function addToCart(id, qty, sourceEl) {
    const p = byId(id);
    if (!p || p.soon) return;
    cart[id] = Math.min(20, (cart[id] || 0) + qty);
    save();
    flyToCart(sourceEl, () => {
      renderCart();
      cartCount.classList.remove("bump"); void cartCount.offsetWidth; cartCount.classList.add("bump");
    });
    toast(`${p.title} savatga qo'shildi`);
  }

  function flyToCart(fromEl, done) {
    const target = $("#cartOpen");
    header.classList.remove("is-hidden");
    if (reduceMotion || !fromEl) { done(); return; }
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2;
    const ex = b.left + b.width / 2, ey = b.top + b.height / 2;
    window.__afiyaSparkBurst && window.__afiyaSparkBurst(sx, sy);
    const n = 5;
    let landed = 0;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.className = "fly";
      document.body.appendChild(el);
      const cx = (sx + ex) / 2 + (Math.random() - 0.5) * 200;
      const cy = Math.min(sy, ey) - 120 - Math.random() * 120;
      const dur = 750 + i * 90;
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * ex;
        const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ey;
        el.style.transform = `translate(${x - 9}px, ${y - 11}px) scale(${1 - p * 0.5}) rotate(${p * 360}deg)`;
        if (p < 1) requestAnimationFrame(step);
        else {
          el.remove();
          if (++landed === n) { window.__afiyaSparkBurst && window.__afiyaSparkBurst(ex, ey); done(); }
        }
      };
      requestAnimationFrame(step);
    }
  }

  const openCart = () => { document.body.classList.add("cart-open"); $("#drawer").setAttribute("aria-hidden", "false"); };
  const closeCart = () => { document.body.classList.remove("cart-open"); $("#drawer").setAttribute("aria-hidden", "true"); };
  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  $("#drawerBackdrop").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); document.body.classList.remove("nav-open"); } });
  $("#checkoutBtn").addEventListener("click", (e) => {
    if (!Object.keys(cart).length) { e.preventDefault(); toast("Avval mahsulot tanlang"); return; }
    closeCart();
    setTimeout(() => $("#leadForm input[name=name]").focus({ preventScroll: true }), 900);
  });
  renderCart();

  /* ---------------------------------------------------------
     LEAD FORM
     --------------------------------------------------------- */
  /* Lead API. Yuboriladigan JSON:
     { name: "Ali", phone: "+998901234567", age: 27 (1–120), problem: "..." (≤3000) }
     Saytda so'rov o'zimizning /api/lead manzilimizga ketadi, Vercel uni
     server tomonda backendga uzatadi (vercel.json → rewrites), shuning
     uchun CORS kerak bo'lmaydi. Lokal serverda esa to'g'ridan-to'g'ri.
     Productionga o'tganda manzilni vercel.json va shu yerda almashtiring. */
  const LEAD_API_DIRECT = "https://staging.calora.uz/api/leads/consultation";
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  const LEAD_API_URL = isLocal ? LEAD_API_DIRECT : "/api/lead";

  async function sendLead(payload) {
    if (!LEAD_API_URL) {
      console.info("[AfiyaLife] API hali ulanmagan. Lead:", payload);
      await new Promise((r) => setTimeout(r, 700));
      return;
    }
    const res = await fetch(LEAD_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${body.slice(0, 300)}`);
    }
  }

  const form = $("#leadForm");
  const formBody = $(".form-body", form);
  const success = $(".form-success", form);
  const { name: nameInput, phone, age: ageInput, problemText } = form.elements;
  const chips = $$(".chip", form);
  const otherChip = $("[data-other]", form);
  const fieldBox = (key) => $(`[data-field="${key}"]`, form);
  const setError = (key, on) => fieldBox(key).classList.toggle("has-error", on);

  // problem chips — tap to toggle, "Boshqa" opens a text box
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const on = chip.getAttribute("aria-pressed") !== "true";
    chip.setAttribute("aria-pressed", on);
    if (chip === otherChip) {
      problemText.hidden = !on;
      if (on) problemText.focus();
    }
    setError("problem", false);
  }));
  problemText.addEventListener("input", () => setError("problem", false));

  // phone mask: +998 90 123 45 67
  const formatPhone = () => {
    const raw = phone.value.replace(/\D/g, "");
    const local = raw.startsWith("998") ? raw.slice(3) : raw;
    const d = ("998" + local).slice(0, 12);
    const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
    phone.value = "+" + p.join(" ") + (d.length === 3 ? " " : "");
  };
  phone.addEventListener("input", () => { formatPhone(); setError("phone", false); });
  phone.addEventListener("focus", () => {
    if (!phone.value.trim()) phone.value = "+998 ";
    requestAnimationFrame(() => phone.setSelectionRange(phone.value.length, phone.value.length));
  });

  ageInput.addEventListener("input", () => {
    ageInput.value = ageInput.value.replace(/\D/g, "").slice(0, 2);
    setError("age", false);
  });
  nameInput.addEventListener("input", () => setError("name", false));

  // Enter moves to the next field instead of submitting early
  [nameInput, ageInput].forEach((el, i, arr) => el.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    (arr[i + 1] || phone).focus();
  }));

  function collect() {
    const picked = chips.filter((c) => c !== otherChip && c.getAttribute("aria-pressed") === "true").map((c) => c.dataset.value);
    const other = otherChip.getAttribute("aria-pressed") === "true" ? problemText.value.trim() : "";
    if (other) picked.push(other);
    return {
      name: nameInput.value.trim(),
      phone: "+" + phone.value.replace(/\D/g, ""),
      age: parseInt(ageInput.value, 10),
      problem: picked.join(", ").slice(0, 3000),
    };
  }

  function validate(d) {
    const errors = {
      problem: !d.problem,
      name: d.name.length < 2,
      age: !(d.age >= 18 && d.age <= 99),
      phone: !/^\+998\d{9}$/.test(d.phone),
    };
    Object.entries(errors).forEach(([k, v]) => setError(k, v));
    const first = Object.keys(errors).find((k) => errors[k]);
    if (first) {
      const box = fieldBox(first);
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = $("input, textarea:not([hidden]), .chip", box);
      input && input.focus({ preventScroll: true });
    }
    return !first;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.classList.contains("is-sending")) return;
    const data = collect();
    if (!validate(data)) { toast("Iltimos, belgilangan maydonlarni to'ldiring"); return; }

    form.classList.add("is-sending");
    try {
      await sendLead(data);
      const r = $("#leadSubmit").getBoundingClientRect();
      window.__afiyaSparkBurst && window.__afiyaSparkBurst(r.left + r.width / 2, r.top + r.height / 2);
      $("[data-success-name]", form).textContent = data.name;
      $("[data-success-phone]", form).textContent = phone.value;
      formBody.hidden = true;
      success.hidden = false;
    } catch (err) {
      console.error("[AfiyaLife] lead yuborilmadi:", err);
      toast("Yuborib bo'lmadi. Qayta urinib ko'ring yoki qo'ng'iroq qiling");
    } finally {
      form.classList.remove("is-sending");
    }
  });

  $("[data-reset]", form).addEventListener("click", () => {
    form.reset();
    chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
    problemText.hidden = true;
    phone.value = "+998 ";
    success.hidden = true;
    formBody.hidden = false;
  });

  /* ---------------------------------------------------------
     TOAST
     --------------------------------------------------------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2800);
  }

  $("#year").textContent = new Date().getFullYear();
})();
