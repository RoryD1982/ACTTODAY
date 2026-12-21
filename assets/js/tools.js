/* =========================================================
   ACT — interactive tools: savings calculator + role quiz
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const short = n => n >= 1e6 ? "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + "M" : n >= 1e3 ? "$" + Math.round(n / 1e3) + "K" : usd(n);

  /* ---------------- Savings calculator ---------------- */
  const calc = $("#calc");
  if (calc) {
    const inputs = $$("input[data-k]", calc);
    const val = k => parseFloat($(`input[data-k="${k}"]`, calc).value);
    const shown = {};
    function tween(el, to, fmt) {
      const from = shown[el.id] ?? 0, t0 = performance.now(), d = 700;
      shown[el.id] = to;
      const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    function run() {
      inputs.forEach(i => { const o = $(`[data-out="${i.dataset.k}"]`, calc); if (o) o.textContent = (i.dataset.pre || "") + Number(i.value).toLocaleString("en-US") + (i.dataset.suf || ""); });
      const C = val("contacts"), A = val("aht"), R = val("rate"), P = val("ai") / 100, N = val("near") / 100;
      const occ = val("occ") / 100, assist = val("assist") / 100, aiCost = val("aicost"), nr = val("nr") / 100;
      const curHours = C * A / 60 / occ;
      const cur = curHours * R;
      const humanC = C * (1 - P);
      const newHours = humanC * A * (1 - assist) / 60 / occ;
      const onCost = newHours * (1 - N) * R, nearCost = newHours * N * R * nr, ai = C * P * aiCost;
      const next = onCost + nearCost + ai;
      const save = Math.max(0, cur - next);
      tween($("#r-save"), save * 12, short);
      const sm = $("#r-save-m"); if (sm) sm.textContent = short(save * 12);
      tween($("#r-pct"), cur ? save / cur * 100 : 0, v => Math.round(v) + "%");
      tween($("#r-cur"), cur * 12, short);
      tween($("#r-new"), next * 12, short);
      tween($("#r-ai"), C * P, v => Math.round(v).toLocaleString("en-US"));
      tween($("#r-fte"), (curHours - newHours) / 160, v => Math.max(0, Math.round(v)).toLocaleString("en-US"));
      // bars
      const max = Math.max(cur, next) || 1;
      $("#bar-cur").style.width = (cur / max * 100) + "%";
      $("#seg-on").style.width = (onCost / max * 100) + "%";
      $("#seg-near").style.width = (nearCost / max * 100) + "%";
      $("#seg-ai").style.width = (ai / max * 100) + "%";
      // carry the estimate into the enquiry form
      const msg = $("#calc-msg");
      if (msg) msg.value = `Savings calculator estimate\nMonthly contacts: ${C.toLocaleString()}\nAvg handle time: ${A} min\nOnshore cost/agent hour: $${R}\nAI-resolvable: ${Math.round(P * 100)}%\nNearshore share: ${Math.round(N * 100)}%\nCurrent annual cost (est.): ${usd(cur * 12)}\nWith ACT TX (est.): ${usd(next * 12)}\nEstimated annual savings: ${usd(save * 12)}`;
      // range fill
      inputs.forEach(i => { if (i.type === "range") i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min) * 100) + "%"); });
    }
    inputs.forEach(i => i.addEventListener("input", run));
    // phones: show a floating savings bar while the sliders are on screen
    const bar = $(".save-bar", calc), panel = $(".calc-in", calc), heroNum = $("#r-save-anchor");
    if (bar && "IntersectionObserver" in window) {
      let inPanel = false, numVis = false;
      const upd = () => bar.classList.toggle("on", inPanel && !numVis && innerWidth < 981);
      new IntersectionObserver(es => { inPanel = es[0].isIntersecting; upd(); }, { threshold: .05 }).observe(panel);
      new IntersectionObserver(es => { numVis = es[0].isIntersecting; upd(); }).observe(heroNum);
    }
    $$("[data-preset]", calc).forEach(b => b.addEventListener("click", () => {
      const p = JSON.parse(b.dataset.preset);
      Object.entries(p).forEach(([k, v]) => { const i = $(`input[data-k="${k}"]`, calc); if (i) i.value = v; });
      $$("[data-preset]", calc).forEach(x => x.classList.toggle("on", x === b)); run();
    }));
    run();
  }

  /* ---------------- Find your role quiz ---------------- */
  const DAYFORCE = "https://jobs.dayforcehcm.com/acttoday/CANDIDATEPORTAL";
  const SITES = {
    us: { label: "United States", sites: ["Berwyn, PA", "Bristol, TN", "Johnson City, TN", "Shreveport, LA", "Harlingen, TX", "Pharr, TX", "Norman, OK", "San Luis, AZ", "Carmichael, CA", "Logan, UT"] },
    jm: { label: "Jamaica", sites: ["Montego Bay"] },
    gt: { label: "Guatemala", sites: ["Guatemala City"] },
    za: { label: "South Africa", sites: ["Johannesburg"] },
    ph: { label: "Philippines", sites: ["Manila"] }
  };
  const ROLES = {
    care: { t: "Customer Care Representative", d: "Help customers of well-known brands by phone, chat and email. No experience needed: paid training gets you ready.", ic: "headset" },
    tech: { t: "Technical Support Agent", d: "Troubleshoot devices, apps and services and get people back up and running.", ic: "tool" },
    sales: { t: "Sales & Retention Advisor", d: "Help customers find the right plan and keep them happy, with bonus potential for results.", ic: "trend" },
    coll: { t: "Collections Specialist", d: "Have respectful, solution-focused conversations that help customers get back on track.", ic: "wallet" },
    lead: { t: "Team Lead / Supervisor", d: "Coach a team, own the numbers and grow towards site leadership.", ic: "users" }
  };
  const quiz = $("#quiz");
  if (quiz) {
    const steps = $$(".q-step", quiz), bar = $(".q-progress i", quiz), back = $(".q-back", quiz);
    const ans = {}; let i = 0;
    function go(n) {
      // skip the state step unless the candidate picked the US
      if (steps[n] && steps[n].dataset.when === "us" && ans.region !== "us") n += (n > i ? 1 : -1);
      i = Math.max(0, n);
      steps.forEach((s, k) => s.classList.toggle("on", k === i));
      bar.style.width = (Math.min(i, steps.length - 1) / (steps.length - 1) * 100) + "%";
      back.hidden = i === 0 || i === steps.length - 1;
      if (steps[i].classList.contains("q-result")) result();
      const top = quiz.getBoundingClientRect().top; if (top < 0) quiz.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    $$(".q-opt", quiz).forEach(b => b.addEventListener("click", () => {
      const step = b.closest(".q-step");
      ans[step.dataset.q] = b.dataset.v;
      $$(".q-opt", step).forEach(x => x.classList.toggle("on", x === b));
      setTimeout(() => go(i + 1), 220);
    }));
    back.addEventListener("click", () => go(i - 1));
    $(".q-restart", quiz).addEventListener("click", () => { Object.keys(ans).forEach(k => delete ans[k]); $$(".q-opt", quiz).forEach(x => x.classList.remove("on")); go(0); });
    function result() {
      let key = ans.vibe || "care";
      if (ans.exp === "lead" && key !== "lead") key = key; // keep their pick, but mention leadership below
      const role = ROLES[key];
      const bilingual = ans.lang === "es" && key !== "lead";
      const title = (bilingual ? "Bilingual " : "") + role.t + (bilingual ? " (English/Spanish)" : "");
      let site;
      if (ans.region === "us") site = ans.state && ans.state !== "any" ? ans.state : "one of our US sites";
      else site = SITES[ans.region].sites[0] + ", " + SITES[ans.region].label;
      $(".q-role", quiz).textContent = title;
      $(".q-desc", quiz).textContent = role.d;
      $(".q-site", quiz).textContent = site;
      const extras = [];
      if (ans.exp === "none") extras.push("No experience? Perfect. Training is paid and starts from the basics.");
      if (ans.exp === "lead") extras.push("With leadership experience, ask about Team Lead roles too. More than 90% of ACT's leaders were promoted from within.");
      if (ans.lang === "es") extras.push("Bilingual English/Spanish skills are in demand across our US and Guatemala sites.");
      if (ans.region === "gt") extras.push("Guatemala City roles need about 75% English and are on-site in Zona 10 or Zona 13. ¡Agenda tu entrevista virtual!");
      if (ans.region === "jm") extras.push("Montego Bay roles are on-site at Barnett Tech Park. Follow ACT Montego Bay on Facebook for hiring events.");
      if (ans.vet === "yes") extras.push("Veterans and military spouses: tell your recruiter. Your service experience counts.");
      $(".q-extra", quiz).innerHTML = extras.map(e => `<li>${e}</li>`).join("");
      // deep-link into Dayforce, pre-filtered to the candidate's nearest site
      const CITY = { jm: "Montego Bay", gt: "Guatemala", za: "Johannesburg", ph: "Manila" };
      let term = ans.region === "us" ? (ans.state && ans.state !== "any" ? (/TN/.test(ans.state) ? "Tri-Cities" : ans.state.split(/[,/]/)[0].trim()) : "") : CITY[ans.region];
      $(".q-apply", quiz).href = term ? `${DAYFORCE}?searchText=${encodeURIComponent(term)}` : DAYFORCE;
      $(".q-near", quiz).textContent = term ? `in ${term}` : "";
      $(".q-all", quiz).hidden = !term;
      // Guatemala City hires through a virtual-interview booking form (per ACT's careers FAQs)
      if (ans.region === "gt") {
        $(".q-apply", quiz).href = "https://60ghltvm.forms.app/applytoact-1";
        $(".q-near", quiz).textContent = "";
        $(".q-apply", quiz).firstChild.textContent = "Book your virtual interview ";
      } else {
        $(".q-apply", quiz).firstChild.textContent = "See live jobs ";
      }
      const f = $("#q-form"); if (f) {
        f.querySelector('[name="role"]').value = title;
        f.querySelector('[name="location"]').value = site;
        f.querySelector('[name="message"]').value = `Find-your-role quiz result: ${title} · ${site} · languages: ${ans.lang} · experience: ${ans.exp}${ans.vet === "yes" ? " · veteran/military" : ""}`;
      }
      const ico = $(`template#ico-${role.ic}`); $(".q-ico", quiz).innerHTML = ico ? ico.innerHTML : "";
      if (window.confettiBurst) window.confettiBurst($(".q-result", quiz));
    }
    go(0);
  }

  /* small celebration on quiz result (tile colours) */
  window.confettiBurst = host => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#8A4CEA", "#F14AB3", "#15CAD8", "#EF783F", "#198754", "#0C34EB"];
    for (let k = 0; k < 40; k++) {
      const s = document.createElement("i"); s.className = "confetti";
      s.style.cssText = `left:${50 + (Math.random() - .5) * 30}%;background:${cols[k % 6]};--x:${(Math.random() - .5) * 600}px;--y:${-200 - Math.random() * 260}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .15}s`;
      host.appendChild(s); setTimeout(() => s.remove(), 1600);
    }
  };
})();
