(function () {
  document.documentElement.classList.remove("no-js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const COLORS = ["#ffa24c", "#79aaf0", "#ffd27a", "#2f6fd6", "#ff8526"];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- Menu ---------- */
  const btn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
  }
  btn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function toast(msg, ms = 3800) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
  }

  /* ---------- Scroll progress bar ---------- */
  const progress = document.getElementById("progress");
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Pause SVG packet motion for reduced motion ---------- */
  const logo = document.querySelector(".logo");
  if (reduceMotion) document.querySelectorAll("svg").forEach((s) => s.pauseAnimations && s.pauseAnimations());

  /* ---------- Project filters ---------- */
  const filterBtns = document.querySelectorAll(".filter");
  const projectCards = document.querySelectorAll(".project[data-cat]");
  filterBtns.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.filter;
    filterBtns.forEach((x) => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
    projectCards.forEach((card) => {
      const show = f === "all" || card.dataset.cat === f;
      card.classList.toggle("hide", !show);
      card.classList.remove("pop");
      if (show && !reduceMotion) { void card.offsetWidth; card.classList.add("pop"); }
    });
  }));

  /* ---------- "Updated X ago" from the GitHub API ---------- */
  function ago(iso) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [u, sec] of units) {
      const n = Math.floor(s / sec);
      if (n >= 1) return `${n} ${u}${n > 1 ? "s" : ""} ago`;
    }
    return "just now";
  }
  document.querySelectorAll(".updated[data-repo]").forEach(async (el) => {
    const repo = el.dataset.repo, key = "pushed:" + repo;
    let pushed = null;
    try { pushed = sessionStorage.getItem(key); } catch (e) {}
    if (!pushed) {
      try {
        const res = await fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: "application/vnd.github+json" } });
        if (!res.ok) return;                       // rate-limited or offline: just leave it blank
        pushed = (await res.json()).pushed_at;
        try { sessionStorage.setItem(key, pushed); } catch (e) {}
      } catch (e) { return; }
    }
    if (pushed) { el.textContent = "· updated " + ago(pushed); el.title = new Date(pushed).toLocaleString(); }
  });

  /* ---------- Timeline items reveal one by one ---------- */
  const tItems = document.querySelectorAll(".t-item");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); tio.unobserve(en.target); } });
    }, { threshold: 0.2 });
    tItems.forEach((el) => tio.observe(el));
  } else {
    tItems.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now(), dur = 1400;
    (function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  function onReveal(el) {
    el.classList.add("visible");
    el.querySelectorAll("[data-count]").forEach(countUp);
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { onReveal(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach(onReveal);
  }

  /* ---------- Typewriter ---------- */
  const typer = document.getElementById("typer");
  const phrases = [
    "I turn data into dependable systems",
    "I design databases that scale",
    "I stream live Twitch data through Kafka ⚡",
    "I ship apps people actually use",
    "Looking for a data engineering co-op ✦"
  ];
  if (!reduceMotion) {
    let pi = 0, ci = phrases[0].length, deleting = true;
    setTimeout(function tick() {
      const word = phrases[pi];
      ci += deleting ? -1 : 1;
      typer.textContent = word.slice(0, ci);
      let delay = deleting ? 28 : 55 + Math.random() * 45;
      if (!deleting && ci === word.length) { deleting = true; delay = 1900; }
      else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
      setTimeout(tick, delay);
    }, 2200);
  }

  /* ---------- Sparkle helpers ---------- */
  function burst(x, y, n = 14) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "burst";
      s.textContent = "✦";
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const dist = 50 + Math.random() * 60;
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.color = pick(COLORS);
      s.style.fontSize = 10 + Math.random() * 14 + "px";
      s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      document.body.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }
  }

  function confetti(n = 90) {
    if (reduceMotion) return;
    const shapes = ["✦", "★", "●", "✶", "◆"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.textContent = pick(shapes);
      c.style.left = Math.random() * 100 + "vw";
      c.style.color = pick(COLORS);
      c.style.fontSize = 12 + Math.random() * 18 + "px";
      c.style.animationDuration = 2.4 + Math.random() * 2.2 + "s";
      c.style.animationDelay = Math.random() * 0.8 + "s";
      c.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      document.body.appendChild(c);
      c.addEventListener("animationend", () => c.remove());
    }
  }

  function party(msg) {
    confetti();
    for (let i = 0; i < 6; i++) setTimeout(() => shootingStar(), i * 180);
    toast(msg, 5000);
  }

  /* ---------- Cursor sparkle trail (mouse only) ---------- */
  if (finePointer && !reduceMotion) {
    let last = 0, flip = false;
    addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - last < 45) return;
      last = now; flip = !flip;
      const s = document.createElement("span");
      s.className = "trail";
      s.textContent = "✦";
      s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.color = flip ? "#ffa24c" : "#79aaf0";
      document.body.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }, { passive: true });
  }

  /* ---------- 3D tilt on project cards ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".project").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- Star field + shooting stars ---------- */
  const hero = document.querySelector(".hero");
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [], meteors = [], w = 0, h = 0, dpr = 1, running = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 8000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: Math.random() * 1.6 + 0.4,
      cross: Math.random() < 0.18,
      warm: Math.random() < 0.15,           // a few orange-tinted stars
      speed: Math.random() * 0.002 + 0.0008,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function shootingStar(x, y) {
    if (reduceMotion) return;
    const fromClick = x !== undefined;
    const sx = fromClick ? x : Math.random() * w * 0.7;
    const sy = fromClick ? y : Math.random() * h * 0.35;
    const ang = (Math.PI / 180) * (20 + Math.random() * 25);
    const speed = 9 + Math.random() * 6;
    meteors.push({ x: sx, y: sy, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 1 });
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = reduceMotion ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.globalAlpha = a;
      ctx.fillStyle = ctx.strokeStyle = s.warm ? "#ffc98f" : "#ffffff";
      if (s.cross) {
        const L = s.r * 4;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x - L, s.y); ctx.lineTo(s.x + L, s.y);
        ctx.moveTo(s.x, s.y - L); ctx.lineTo(s.x, s.y + L);
        ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    // meteors
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx; m.y += m.vy; m.life -= 0.012;
      const tx = m.x - m.vx * 12, ty = m.y - m.vy * 12;
      const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${m.life})`);
      g.addColorStop(0.3, `rgba(255,190,120,${m.life * 0.8})`);
      g.addColorStop(1, "rgba(255,162,76,0)");
      ctx.globalAlpha = 1;
      ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
      if (m.life <= 0 || m.x > w + 200 || m.y > h + 200) meteors.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion && running) requestAnimationFrame(draw);
  }

  resize();
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); if (reduceMotion) draw(0); }, 150);
  });
  requestAnimationFrame(draw);

  // only animate while the hero is on screen
  if ("IntersectionObserver" in window && !reduceMotion) {
    new IntersectionObserver(([en]) => {
      const was = running;
      running = en.isIntersecting;
      if (running && !was) requestAnimationFrame(draw);
    }).observe(hero);
  }

  // random shooting stars every few seconds
  if (!reduceMotion) {
    (function schedule() {
      setTimeout(() => { if (running && !document.hidden) shootingStar(); schedule(); }, 2500 + Math.random() * 4500);
    })();
  }

  // click the sky: shooting star + sparkle burst
  hero.addEventListener("click", (e) => {
    if (e.target.closest("a, button, .name")) return;
    const r = canvas.getBoundingClientRect();
    shootingStar(e.clientX - r.left, e.clientY - r.top);
    burst(e.clientX, e.clientY, 10);
  });

  /* ---------- Secret #1: click the name ---------- */
  const nameEl = document.querySelector(".logo .name");
  let nameClicks = 0, nameTimer;
  nameEl.addEventListener("click", (e) => {
    burst(e.clientX, e.clientY, 16);
    logo.classList.remove("wiggle"); void logo.getBoundingClientRect(); logo.classList.add("wiggle");
    nameClicks++;
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => (nameClicks = 0), 1500);
    if (nameClicks === 5) { nameClicks = 0; party("🎉 Secret found: you clicked my name 5 times! Thanks for exploring ✦"); }
  });

  /* ---------- Secret #2: the avatar ---------- */
  const avatar = document.getElementById("avatar");
  const facts = [
    "Fun fact: I spent 3+ years as a supervisor at Bulk Barn 🛒",
    "Fun fact: I helped build the world's first mobile Sanskrit library system 📚",
    "Fun fact: my Twitch Pulse pipeline can spot raids even though Twitch's API never reports them 🕵️",
    "Fun fact: blue and orange are my favourite colours 💙🧡",
    "Fun fact: I can't resist a well-designed database schema 🗄️"
  ];
  let factIdx = 0;
  avatar.addEventListener("click", (e) => {
    avatar.classList.remove("spin"); void avatar.offsetWidth; avatar.classList.add("spin");
    burst(e.clientX || avatar.getBoundingClientRect().left + 60, e.clientY || avatar.getBoundingClientRect().top + 60, 12);
    toast(facts[factIdx++ % facts.length]);
  });

  /* ---------- Secret #3: Konami code ---------- */
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) { pos = 0; party("🕹️ ↑↑↓↓←→←→BA: Konami code unlocked! You're clearly my kind of person."); }
  });

  /* ---------- Secret #4: for the curious devs ---------- */
  console.log(
    "%c✦ Hey there, curious developer! ✦",
    "font: 700 18px Fredoka, sans-serif; color: #ff8526; text-shadow: 0 0 6px #ffd27a;"
  );
  console.log(
    "%cThanks for peeking under the hood. I'm Jeff, a Data Engineering student looking for a co-op.\nLet's talk: https://www.linkedin.com/in/jeffsu29/\n\nHint: there's a classic cheat code hidden on this page 🕹️",
    "font: 13px Nunito, sans-serif; color: #2f6fd6;"
  );
})();
