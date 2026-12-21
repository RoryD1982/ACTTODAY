/* =========================================================
   ACT — site scripts (no dependencies)
   ========================================================= */

/* ---- FORM CONFIG -------------------------------------------------------
   Paste your HubSpot portal + form IDs to send submissions straight into
   HubSpot. Leave blank and forms fall back to opening an email draft.     */
const ACT_FORMS = {
  hubspotPortalId: "",          // e.g. "1234567"
  b2bFormId: "",                // HubSpot form GUID for sales enquiries
  careersFormId: "",            // HubSpot form GUID for candidate enquiries
  b2bEmail: "info@acttoday.com",
  careersEmail: "recruiting@acttoday.com"
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DPR = Math.min(window.devicePixelRatio || 1, 2);

/* ---------- header + menu ---------- */
(() => {
  const h = $(".site-header");
  if (!h) return;
  const onScroll = () => h.classList.toggle("scrolled", scrollY > 30);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  const btn = $(".menu-btn");
  btn && btn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    btn.setAttribute("aria-expanded", open);
  });
  $$(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
})();

/* ---------- reveal on scroll ---------- */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));
})();

/* ---------- headline rotator ---------- */
$$(".rotator").forEach(r => {
  const items = $$("span", r); if (items.length < 2 || reduced) return;
  let i = 0;
  setInterval(() => {
    const cur = items[i]; i = (i + 1) % items.length; const nxt = items[i];
    cur.classList.remove("on"); cur.classList.add("off");
    nxt.classList.remove("off"); nxt.classList.add("on");
    setTimeout(() => cur.classList.remove("off"), 700);
  }, 2600);
});

/* ---------- count-up stats ---------- */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), suf = el.dataset.suffix || "", pre = el.dataset.prefix || "";
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = pre + (end % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    reduced ? (el.textContent = pre + end.toLocaleString() + suf) : requestAnimationFrame(step);
    io.unobserve(el);
  }), { threshold: .5 });
  $$("[data-count]").forEach(el => io.observe(el));
})();

/* ---------- canvas helpers ---------- */
function fitCanvas(c) {
  const r = c.getBoundingClientRect();
  c.width = Math.max(1, r.width * DPR); c.height = Math.max(1, r.height * DPR);
  return { w: c.width, h: c.height };
}
function whenVisible(el, onChange) {
  new IntersectionObserver(es => es.forEach(e => onChange(e.isIntersecting))).observe(el);
}

/* ---------- network canvas (hero, page heroes, CTA) ----------
   Nodes = people/channels; pulses travel along links = conversations. */
$$("canvas[data-network]").forEach(c => {
  const ctx = c.getContext("2d");
  const density = parseFloat(c.dataset.network) || 1;
  let W, H, nodes = [], pulses = [], visible = true, mouse = { x: -1e4, y: -1e4 };
  const cols = ["#5C7BFF", "#8EA2FF", "#FFFFFF"];
  function init() {
    ({ w: W, h: H } = fitCanvas(c));
    const n = Math.round((W * H) / (16000 * DPR * DPR) * density);
    nodes = Array.from({ length: Math.min(n, 140) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25 * DPR, vy: (Math.random() - .5) * .25 * DPR,
      r: (Math.random() * 1.6 + .8) * DPR, c: cols[Math.floor(Math.random() * cols.length)]
    }));
    pulses = [];
  }
  const LINK = 150 * DPR;
  function frame() {
    if (!visible) return requestAnimationFrame(frame);
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140 * DPR) { n.x += dx / d * .8; n.y += dy / d * .8; }
    }
    ctx.lineWidth = DPR * .8;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(142,162,255,${(1 - d / LINK) * .22})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!reduced && Math.random() < .0009 && pulses.length < 40) pulses.push({ a, b, t: 0, c: a.c });
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.c; ctx.globalAlpha = .9;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    pulses = pulses.filter(p => {
      p.t += .012;
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9 * DPR);
      g.addColorStop(0, p.c); g.addColorStop(1, "transparent");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9 * DPR, 0, 7); ctx.fill();
      return p.t < 1;
    });
    if (!reduced) requestAnimationFrame(frame);
  }
  init(); frame();
  new ResizeObserver(init).observe(c);
  const host = c.parentElement;
  host.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) * DPR, y: (e.clientY - r.top) * DPR }; });
  host.addEventListener("pointerleave", () => mouse = { x: -1e4, y: -1e4 });
  whenVisible(c, v => visible = v);
});

/* ---------- 3D globe with ACT sites ---------- */
const ACT_SITES = [
  { n: "Berwyn, PA", lat: 40.04, lon: -75.44, hq: true, r: "us" },
  { n: "Blountville, TN", lat: 36.53, lon: -82.33, r: "us" },
  { n: "Johnson City, TN", lat: 36.31, lon: -82.35, r: "us" },
  { n: "Shreveport, LA", lat: 32.52, lon: -93.75, r: "us" },
  { n: "Harlingen, TX", lat: 26.19, lon: -97.7, r: "us" },
  { n: "Pharr, TX", lat: 26.19, lon: -98.18, r: "us" },
  { n: "Norman, OK", lat: 35.22, lon: -97.44, r: "us" },
  { n: "San Luis, AZ", lat: 32.49, lon: -114.78, r: "us" },
  { n: "Douglas, AZ", lat: 31.34, lon: -109.55, r: "us" },
  { n: "Carmichael, CA", lat: 38.62, lon: -121.33, r: "us" },
  { n: "Logan, UT", lat: 41.74, lon: -111.83, r: "us" },
  { n: "Montego Bay, Jamaica", lat: 18.47, lon: -77.92, r: "near", ly: -12 },
  { n: "Guatemala City, Guatemala", lat: 14.63, lon: -90.51, r: "near" },
  { n: "Johannesburg, South Africa", lat: -26.2, lon: 28.05, r: "off" },
  { n: "Manila, Philippines", lat: 14.6, lon: 120.98, r: "off" }
];
$$("canvas[data-globe]").forEach(c => {
  const ctx = c.getContext("2d");
  let W, H, R, R0, zoom = 1, zoomT = 1, rotY = 0.15, rotX = .45, target = null, drag = null, visible = true, t = 0, focus = "all";
  const dots = [];
  const N = 1400, phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = phi * i;
    dots.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  const toV = (lat, lon) => {
    const la = lat * Math.PI / 180, lo = -lon * Math.PI / 180;
    return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
  };
  const sites = ACT_SITES.map(s => ({ ...s, v: toV(s.lat, s.lon) }));
  const hq = sites.find(s => s.hq);
  function proj(v) {
    let [x, y, z] = v;
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    [x, z] = [x * cy - z * sy, x * sy + z * cy];
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    return { x: W / 2 + x * R, y: H / 2 - y * R, z };
  }
  function slerp(a, b, k) {
    const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) || 1e-6, s = Math.sin(d);
    const f1 = Math.sin((1 - k) * d) / s, f2 = Math.sin(k * d) / s;
    const v = [a[0] * f1 + b[0] * f2, a[1] * f1 + b[1] * f2, a[2] * f1 + b[2] * f2];
    const lift = 1 + Math.sin(Math.PI * k) * d * .22;
    return v.map(q => q * lift);
  }
  function resize() { ({ w: W, h: H } = fitCanvas(c)); R0 = Math.min(W, H) * .4; R = R0 * zoom; }
  function draw() {
    if (!visible) return requestAnimationFrame(draw);
    t += 1; zoom += (zoomT - zoom) * .06; R = R0 * zoom;
    if (!drag) {
      if (target != null) { rotY += (target - rotY) * .05; if (Math.abs(target - rotY) < .002) target = null; }
      else if (!reduced) rotY += .0022;
    }
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2 - R * .3, H / 2 - R * .4, R * .1, W / 2, H / 2, R * 1.25);
    g.addColorStop(0, "rgba(12,52,235,.35)"); g.addColorStop(.7, "rgba(21,41,90,.6)"); g.addColorStop(1, "rgba(6,16,58,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.25, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(92,123,255,.35)"; ctx.lineWidth = DPR;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, 7); ctx.stroke();
    for (const d of dots) {
      const p = proj(d); if (p.z < 0) continue;
      ctx.fillStyle = `rgba(160,180,255,${.12 + p.z * .45})`;
      ctx.fillRect(p.x, p.y, 1.4 * DPR, 1.4 * DPR);
    }
    // arcs
    sites.forEach((s, i) => {
      if (s.hq) return;
      const on = focus === "all" || focus === s.r;
      ctx.beginPath(); let started = false;
      for (let k = 0; k <= 1.0001; k += .04) {
        const p = proj(slerp(hq.v, s.v, k));
        if (p.z < -.1) { started = false; continue; }
        started ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); started = true;
      }
      ctx.strokeStyle = on ? "rgba(142,162,255,.6)" : "rgba(142,162,255,.12)"; ctx.lineWidth = 1.2 * DPR; ctx.stroke();
      if (on && !reduced) {
        const k = ((t * .006) + i * .13) % 1, p = proj(slerp(hq.v, s.v, k));
        if (p.z > 0) { ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * DPR, 0, 7); ctx.fill(); }
      }
    });
    // pins
    ctx.font = `600 ${11 * DPR}px Plus Jakarta Sans, sans-serif`;
    sites.forEach(s => {
      const p = proj(s.v); if (p.z < .05) return;
      const on = focus === "all" || focus === s.r || s.hq;
      const pulse = (t * .02 + s.lat) % 1;
      ctx.strokeStyle = s.hq ? `rgba(255,255,255,${1 - pulse})` : `rgba(142,162,255,${(1 - pulse) * (on ? 1 : .2)})`;
      ctx.lineWidth = 1.5 * DPR; ctx.beginPath(); ctx.arc(p.x, p.y, (4 + pulse * 12) * DPR, 0, 7); ctx.stroke();
      ctx.fillStyle = s.hq ? "#FFFFFF" : on ? "#8EA2FF" : "rgba(142,162,255,.3)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 4 * DPR, 0, 7); ctx.fill();
      if (on && (focus !== "all" || s.hq || s.r !== "us")) {
        ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillText(s.n, p.x + 9 * DPR, p.y + (4 + (s.ly || 0)) * DPR);
      }
    });
    if (!reduced || drag) requestAnimationFrame(draw);
  }
  resize(); draw(); new ResizeObserver(resize).observe(c);
  whenVisible(c, v => visible = v);
  c.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX }; c.setPointerCapture(e.pointerId); });
  c.addEventListener("pointermove", e => { if (!drag) return; rotY = drag.ry - (e.clientX - drag.x) * .008; rotX = Math.max(-1.2, Math.min(1.2, drag.rx - (e.clientY - drag.y) * .006)); });
  c.addEventListener("pointerup", () => drag = null);
  // region tabs
  const tabs = $$(`[data-globe-tab]`);
  const centres = { all: 0.15, us: -0.08, near: 0.12, off: 2.06 };
  tabs.forEach(b => b.addEventListener("click", () => {
    tabs.forEach(x => x.classList.toggle("on", x === b));
    focus = b.dataset.globeTab; zoomT = { all: 1, us: 1.55, near: 1.35, off: 1 }[focus];
    let tgt = centres[focus]; while (tgt - rotY > Math.PI) tgt -= 2 * Math.PI; while (rotY - tgt > Math.PI) tgt += 2 * Math.PI;
    target = tgt;
    $$("[data-region]").forEach(el => el.style.opacity = (focus === "all" || el.dataset.region === focus) ? 1 : .3);
    if (reduced) requestAnimationFrame(draw);
  }));
});

/* ---------- AI + human chat demo ---------- */
$$(".flow").forEach(f => {
  const items = $$(".bubble, .handoff", f);
  let i = 0, timer;
  const run = () => {
    if (i >= items.length) { timer = setTimeout(() => { items.forEach(x => x.classList.remove("show")); i = 0; run(); }, 3500); return; }
    items[i++].classList.add("show"); timer = setTimeout(run, 1300);
  };
  if (reduced) { items.forEach(x => x.classList.add("show")); return; }
  let started = false;
  whenVisible(f, v => { if (v && !started) { started = true; run(); } });
});

/* ---------- HTML "film" player ----------
   Each .film has .scene children with data-dur (seconds). If the .film has
   data-src="video.mp4" a real video is used instead.                       */
$$(".film").forEach(film => {
  const scenes = $$(".scene", film);
  const bar = $(".track i", film), time = $(".time", film), btn = $(".bar button", film), cover = $(".cover", film);
  const ico = { play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>' };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // real video mode
  if (film.dataset.src) {
    const v = document.createElement("video");
    Object.assign(v, { src: film.dataset.src, muted: true, playsInline: true, loop: true, preload: "metadata" });
    if (film.dataset.poster) v.poster = film.dataset.poster;
    $(".stage", film).replaceWith(v);
    const sync = () => { bar.style.width = (v.currentTime / v.duration * 100 || 0) + "%"; time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration || 0)}`; };
    v.addEventListener("timeupdate", sync);
    const toggle = () => { v.paused ? v.play() : v.pause(); };
    v.addEventListener("play", () => { film.classList.add("playing", "started"); btn.innerHTML = ico.pause; });
    v.addEventListener("pause", () => { film.classList.remove("playing"); btn.innerHTML = ico.play; });
    btn.addEventListener("click", toggle); cover && cover.addEventListener("click", toggle);
    $(".track", film).addEventListener("click", e => { const r = e.currentTarget.getBoundingClientRect(); v.currentTime = (e.clientX - r.left) / r.width * v.duration; });
    return;
  }

  const durs = scenes.map(s => parseFloat(s.dataset.dur || 4));
  const total = durs.reduce((a, b) => a + b, 0);
  let pos = 0, playing = false, last = 0, cur = -1;
  const sceneAt = p => { let acc = 0; for (let i = 0; i < durs.length; i++) { acc += durs[i]; if (p < acc) return i; } return durs.length - 1; };
  function show(i) {
    if (i === cur) return; cur = i;
    scenes.forEach((s, k) => s.classList.toggle("on", k === i));
    film.dispatchEvent(new CustomEvent("scene", { detail: i }));
  }
  function render() {
    bar.style.width = (pos / total * 100) + "%";
    time.textContent = `${fmt(pos)} / ${fmt(total)}`;
    show(sceneAt(pos));
  }
  function loop(t) {
    if (!playing) return;
    if (last) pos += (t - last) / 1000; last = t;
    if (pos >= total) { pos = 0; cur = -1; }
    render(); requestAnimationFrame(loop);
  }
  function play() { if (playing) return; playing = true; last = 0; film.classList.add("playing", "started"); btn.innerHTML = ico.pause; requestAnimationFrame(loop); }
  function pause() { playing = false; film.classList.remove("playing"); btn.innerHTML = ico.play; }
  btn.addEventListener("click", () => playing ? pause() : play());
  cover && cover.addEventListener("click", play);
  $(".track", film).addEventListener("click", e => { const r = e.currentTarget.getBoundingClientRect(); pos = (e.clientX - r.left) / r.width * total; cur = -1; render(); });
  film.addEventListener("keydown", e => { if (e.key === " " || e.key === "k") { e.preventDefault(); playing ? pause() : play(); } });
  render();
  if (!reduced) whenVisible(film, v => v ? play() : pause());

  // particle backdrop that shifts mood per scene
  const c = $(".stage canvas", film);
  if (!c) return;
  const ctx = c.getContext("2d");
  let W, H, ps = [], hue = ["#8EA2FF", "#5C7BFF", "#FFFFFF"], mode = 0;
  const resize = () => { ({ w: W, h: H } = fitCanvas(c)); ps = Array.from({ length: 120 }, () => ({ x: Math.random() * W, y: Math.random() * H, a: Math.random() * 6.28, s: (Math.random() * .6 + .2) * DPR, r: Math.random() * 2 * DPR + .5 })); };
  resize(); new ResizeObserver(resize).observe(c);
  film.addEventListener("scene", e => mode = e.detail);
  (function tick(t) {
    if (playing || !film.classList.contains("started")) {
      ctx.fillStyle = "rgba(6,16,58,.22)"; ctx.fillRect(0, 0, W, H);
      const col = hue[mode % hue.length];
      for (const p of ps) {
        const ang = p.a + Math.sin((p.y / H) * 4 + t / 1600) * 1.2 + mode;
        p.x += Math.cos(ang) * p.s; p.y += Math.sin(ang) * p.s;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.fillStyle = col; ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  })(0);
});

/* ---------- filters (articles + jobs) ---------- */
$$("[data-filter-group]").forEach(group => {
  const target = group.dataset.filterGroup;
  $$("button", group).forEach(b => b.addEventListener("click", () => {
    $$("button", group).forEach(x => x.classList.toggle("on", x === b));
    const f = b.dataset.f;
    $$(target).forEach(el => el.classList.toggle("hide", f !== "all" && !el.dataset.cat.split(" ").includes(f)));
  }));
});
(() => {
  const loc = $("#job-loc"), kw = $("#job-kw"), type = $("#job-type"), count = $("#job-count");
  if (!loc) return;
  const run = () => {
    let n = 0;
    $$(".role").forEach(r => {
      const ok = (loc.value === "all" || r.dataset.loc.includes(loc.value)) &&
        (type.value === "all" || r.dataset.type === type.value) &&
        (!kw.value || r.textContent.toLowerCase().includes(kw.value.toLowerCase()));
      r.classList.toggle("hide", !ok); if (ok) n++;
    });
    count.textContent = n;
  };
  const go = $("#job-go"), base = go ? go.getAttribute("href") : "";
  const sync = () => { if (go) go.href = kw.value.trim() ? `${base}?searchText=${encodeURIComponent(kw.value.trim())}` : base; };
  [loc, kw, type].forEach(el => el.addEventListener("input", () => { run(); sync(); })); run();
  kw.addEventListener("keydown", e => { if (e.key === "Enter" && go) { e.preventDefault(); location.href = go.href; } });
})();

/* ---------- form tabs + submit ---------- */
$$(".form-tabs").forEach(tabs => {
  const card = tabs.closest(".form-card");
  $$("button", tabs).forEach(b => b.addEventListener("click", () => {
    $$("button", tabs).forEach(x => x.classList.toggle("on", x === b));
    $$("form", card).forEach(f => f.hidden = f.dataset.kind !== b.dataset.kind);
  }));
  const want = new URLSearchParams(location.search).get("type");
  if (want) { const b = $(`button[data-kind="${want}"]`, tabs); b && b.click(); }
});
$$("form[data-kind]").forEach(form => form.addEventListener("submit", async e => {
  e.preventDefault();
  const kind = form.dataset.kind, data = new FormData(form);
  const fields = []; data.forEach((v, k) => { const f = fields.find(x => x.name === k); f ? (f.value += "; " + v) : fields.push({ name: k, value: v }); });
  const formId = kind === "careers" ? ACT_FORMS.careersFormId : ACT_FORMS.b2bFormId;
  const card = form.closest(".form-card");
  if (ACT_FORMS.hubspotPortalId && formId) {
    try {
      const r = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${ACT_FORMS.hubspotPortalId}/${formId}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields, context: { pageUri: location.href, pageName: document.title } })
      });
      if (!r.ok) throw 0;
      card.classList.add("sent"); return;
    } catch { /* fall through to email */ }
  }
  const to = kind === "careers" ? ACT_FORMS.careersEmail : ACT_FORMS.b2bEmail;
  const subj = kind === "careers" ? "Careers enquiry" : "New partnership enquiry";
  const body = fields.map(f => `${f.name}: ${f.value}`).join("\n");
  location.href = `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  card.classList.add("sent");
}));

/* ---------- reading progress (articles) ---------- */
(() => {
  const p = $(".progress"); if (!p) return;
  addEventListener("scroll", () => { const h = document.documentElement; p.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%"; }, { passive: true });
})();

/* year */
$$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

/* ---------- mega-menu: mobile toggles, keyboard, close on Escape ---------- */
(() => {
  const dds = $$(".nav .dd");
  dds.forEach(dd => {
    const t = $(".dd-tog", dd);
    t && t.addEventListener("click", () => {
      const open = !dd.classList.contains("open");
      dds.forEach(o => { o.classList.remove("open"); const b = $(".dd-tog", o); b && b.setAttribute("aria-expanded", "false"); });
      dd.classList.toggle("open", open); t.setAttribute("aria-expanded", open);
    });
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape") { dds.forEach(o => o.classList.remove("open")); document.activeElement && document.activeElement.closest(".dd") && document.activeElement.blur(); }
  });
})();

/* ---------- careers FAQ location tabs (also opens via #tn, #jm, #gt, #za, #us) ---------- */
(() => {
  const tabs = $$(".faq-tabs button"); if (!tabs.length) return;
  const show = k => { tabs.forEach(t => t.classList.toggle("on", t.dataset.loc === k)); $$(".faq-pane").forEach(p => p.classList.toggle("on", p.dataset.pane === k)); };
  tabs.forEach(t => t.addEventListener("click", () => { show(t.dataset.loc); history.replaceState(null, "", "#" + t.dataset.loc); }));
  const h = location.hash.slice(1); if (h && $(`.faq-pane[data-pane="${h}"]`)) show(h);
})();
