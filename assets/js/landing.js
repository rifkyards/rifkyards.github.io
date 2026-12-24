// Landing page motion. With reduced motion on, or without JS, everything stays static.
(() => {
  const term = document.querySelector(".hero");
  if (!term || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NOISE = "01<>/\\|{}[]#$%&*+=?;:";
  const noise = () => NOISE[(Math.random() * NOISE.length) | 0];
  const rand = Math.random;

  /* ---------- Portrait ---------- */
  const art = document.querySelector(".art"), pre = art.querySelector("pre");
  const SHADES = ["#4a4a4a", "#767676", "#a3a3a3", "#d0d0d0", "#ffffff"];
  const cells = [];
  let cx = 0, cy = 0, cols = 0;
  for (const node of pre.childNodes) {
    const shade = node.nodeType === 1 ? +node.className.slice(1) : -1;
    for (const g of node.textContent) {
      if (g === "\n") { cy++; cx = 0; continue; }
      if (g !== " ") cells.push({ x: cx, y: cy, g, s: shade });
      cols = Math.max(cols, ++cx);
    }
  }
  const rows = cy + 1;
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  canvas.setAttribute("aria-hidden", "true");
  art.append(canvas);
  art.classList.add("live");

  // Glyphs are pre-rendered once; drawing the portrait is then only image copies.
  const glyphs = [...new Set(NOISE + cells.map((c) => c.g).join(""))], index = new Map(glyphs.map((g, i) => [g, i]));
  const atlas = document.createElement("canvas"), actx = atlas.getContext("2d");
  let cw = 1, ch = 1, top = 0, dpr = 1, aw = 1, ah = 1, mouse = null;
  const resize = () => {
    const s = getComputedStyle(pre);
    dpr = devicePixelRatio || 1;
    ch = parseFloat(s.fontSize); top = parseFloat(s.paddingTop);
    canvas.width = Math.ceil(pre.clientWidth * dpr); canvas.height = Math.ceil(pre.clientHeight * dpr);
    canvas.style.width = pre.clientWidth + "px"; canvas.style.height = pre.clientHeight + "px";
    const font = `${ch * dpr}px ${s.fontFamily}`;
    actx.font = font;
    cw = actx.measureText("M").width / dpr;
    aw = Math.ceil(cw * dpr) + 1; ah = Math.ceil(ch * dpr) + 1;
    atlas.width = aw * glyphs.length; atlas.height = ah * SHADES.length;
    actx.font = font; actx.textBaseline = "middle";
    SHADES.forEach((c, j) => { actx.fillStyle = c; glyphs.forEach((g, i) => actx.fillText(g, i * aw, (j + 0.5) * ah)); });
  };
  const put = (g, s, x, y) =>
    ctx.drawImage(atlas, index.get(g) * aw, Math.max(0, Math.min(4, s)) * ah, aw, ah, Math.round(x * cw * dpr), Math.round((top + y * ch) * dpr), aw, ah);

  const near = (c, r) => (mouse ? Math.hypot((c.x - mouse.x) * 0.6, c.y - mouse.y) / r : 9);
  const rain = Array.from({ length: cols }, () => ({ y: -rand() * 90, v: 14 + rand() * 22 }));
  let bands = [], nextGlitch = 0;
  const FX = {
    decode(t) {
      const front = (t / 2200) * (rows + 12), scan = t < 2200 ? -99 : (((t - 2200) % 5200) / 5200) * (rows + 24) - 12;
      for (const c of cells) {
        let { g, s } = c;
        const ahead = c.y - front + 12, d = scan - c.y, r = near(c, 9);
        if (ahead > 12) continue;
        if (ahead > 0) { if (rand() < ahead / 12) g = noise(); s++; }
        else {
          if (d >= 0 && d < 4) s += d < 1.5 ? 2 : 1;
          if (rand() < 0.004) g = noise();
          if (r < 1) { if (rand() > r + 0.15) g = noise(); s++; }
        }
        put(g, s, c.x, c.y);
      }
    },
    rain(t, dt) {
      for (const d of rain) { d.y += (d.v * dt) / 1000; if (d.y > rows + 18) { d.y = -rand() * 30; d.v = 14 + rand() * 22; } }
      for (const c of cells) {
        const d = rain[c.x].y - c.y, r = near(c, 9);
        if (t < 2600 && d < 0 && rand() > t / 2600) continue;
        if (d >= 0 && d < 1) put(noise(), 4, c.x, c.y);
        else if (d >= 1 && d < 14) put(rand() < 0.12 ? noise() : c.g, c.s + (d < 6 ? 2 : 1), c.x, c.y);
        else put(r < 1 ? noise() : c.g, r < 1 ? c.s + 1 : c.s - 1, c.x, c.y);
      }
    },
    glitch(t) {
      if (t > nextGlitch) {
        bands = Array.from({ length: 2 + ((rand() * 4) | 0) }, () => ({ y: rand() * rows, h: 1 + rand() * 7, dx: (rand() - 0.5) * 26 }));
        nextGlitch = t + 1100 + rand() * 1500;
        bands.end = t + 160 + rand() * 220;
      }
      const on = t < bands.end || t < 700;
      for (const c of cells) {
        let dx = 0, { g, s } = c;
        if (on) for (const b of bands) if (c.y >= b.y && c.y < b.y + b.h) { dx = b.dx; s++; if (rand() < 0.15) g = noise(); }
        if (mouse && Math.abs(c.y - mouse.y) < 4) dx += Math.sin(c.y * 1.7 + t / 60) * 4;
        put(g, s, c.x + dx, c.y);
      }
    },
  };
  let fx = "decode", clock = 0;
  const nav = document.querySelector(".art-nav"), buttons = [...nav.querySelectorAll("[data-fx]")];
  const choose = (name) => {
    fx = name; clock = 0; nextGlitch = 0;
    if (name === "rain") for (const d of rain) d.y = -rand() * 60;
    for (const b of buttons) b.setAttribute("aria-pressed", b.dataset.fx === name);
  };
  pre.addEventListener("pointermove", (e) => {
    const b = pre.getBoundingClientRect();
    mouse = { x: (e.clientX - b.left) / cw, y: (e.clientY - b.top - top) / ch };
  });
  for (const ev of ["pointerleave", "pointercancel"]) pre.addEventListener(ev, () => (mouse = null));

  /* ---------- Page background: characters light up along the cursor ---------- */
  const grid = document.querySelector(".page-grid"), gctx = grid.getContext("2d"), SIZE = 20;
  let lit = new Map(), accent = "";
  const sizeGrid = () => {
    const r = devicePixelRatio || 1;
    grid.width = innerWidth * r; grid.height = innerHeight * r;
    gctx.setTransform(r, 0, 0, r, 0, 0);
    gctx.font = "13px ui-monospace, Menlo, Consolas, monospace";
    accent = getComputedStyle(document.querySelector(".cmd b")).color;
  };
  const light = (x, y, v) => { const k = x + "," + y, o = lit.get(k); if (!o || o.v < v) lit.set(k, { x, y, v, g: o ? o.g : noise() }); };
  addEventListener("pointermove", (e) => {
    const x = (e.clientX / SIZE) | 0, y = (e.clientY / SIZE) | 0;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = Math.hypot(i, j); if (d < 4.5 && rand() < 0.35) light(x + i, y + j, 1 - d / 5); }
  }, { passive: true });
  const drawGrid = (dt) => {
    if (rand() < 0.35) light((rand() * innerWidth / SIZE) | 0, (rand() * innerHeight / SIZE) | 0, 0.6);
    gctx.clearRect(0, 0, innerWidth, innerHeight);
    gctx.fillStyle = accent;
    for (const [k, o] of lit) {
      o.v -= dt / 1300;
      if (o.v <= 0) { lit.delete(k); continue; }
      if (rand() < 0.05) o.g = noise();
      gctx.globalAlpha = o.v * 0.38;
      gctx.fillText(o.g, o.x * SIZE, o.y * SIZE + 14);
    }
    gctx.globalAlpha = 1;
  };

  /* ---------- Tagline: scrambles from one phrase to the next ---------- */
  const PHRASES = [["cloud &", "security"], ["devops &", "open source"], ["security", "consultant"]];
  const lines = [...document.querySelectorAll(".tagline .line")];
  const HOLD = 4200, MORPH = 700;
  let phrase = 0, tagClock = 0, shown = "";
  const drawTag = (dt) => {
    tagClock += dt;
    if (tagClock > HOLD + MORPH) { tagClock = 0; phrase = (phrase + 1) % PHRASES.length; }
    const next = PHRASES[(phrase + 1) % PHRASES.length], p = (tagClock - HOLD) / MORPH;
    const out = PHRASES[phrase].map((from, i) => {
      if (p <= 0) return from;
      const len = Math.round(from.length + (next[i].length - from.length) * p);
      return Array.from({ length: len }, (_, k) => (k < p * next[i].length ? next[i][k] || "" : noise())).join("");
    });
    if (out.join("|") !== shown) { shown = out.join("|"); lines.forEach((l, i) => (l.textContent = out[i])); }
  };

  /* ---------- Post rows slide in ---------- */
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("wait"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll(".term .post-row").forEach((r) => { if (r.getBoundingClientRect().top > innerHeight) { r.classList.add("wait"); seen.observe(r); } });

  /* ---------- One loop, one pause button ---------- */
  let last = 0, raf = 0, paused = false, onScreen = true;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 32) return;
    const dt = Math.min(now - last, 100);
    last = now; clock += dt;
    if (onScreen) { ctx.clearRect(0, 0, canvas.width, canvas.height); FX[fx](clock, dt); }
    drawTag(dt); drawGrid(dt);
  };
  const sync = () => { cancelAnimationFrame(raf); if (!paused && !document.hidden) raf = requestAnimationFrame(tick); };
  const toggle = document.querySelector(".art-toggle");
  const setPaused = (v) => {
    paused = v;
    art.classList.toggle("live", !v); canvas.hidden = v; grid.hidden = v;
    toggle.textContent = v ? "[play]" : "[pause]";
    sync();
  };
  toggle.addEventListener("click", () => setPaused(!paused));
  buttons.forEach((b) => b.addEventListener("click", () => { choose(b.dataset.fx); if (paused) setPaused(false); }));
  nav.hidden = false;
  new ResizeObserver(resize).observe(pre);
  new IntersectionObserver(([e]) => (onScreen = e.isIntersecting)).observe(pre);
  addEventListener("resize", sizeGrid);
  new MutationObserver(sizeGrid).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", sync);
  resize(); sizeGrid(); choose("decode"); sync();
})();
