/* darsh. — interactions */
(() => {
  "use strict";

  // Media lives on the current site. When this replaces it, set BASE = "".
  const BASE = "";
  const m = (p) => BASE + p;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------------- data ---------------- */
  const films = [
    { title: "Curtain Theory", kind: "Social video", fmt: "9:16 · Reel", ar: "9/16",
      line: "One curtain. One room. One suspiciously strong vibe.",
      video: "/portfolio/video/curtain-theory.mp4", poster: "/portfolio/still/curtain.jpg" },
    { title: "Payday", kind: "Motion campaign", fmt: "4:5 · Film", ar: "4/5",
      line: "A sale film cut to feel like the day the salary lands.",
      video: "/portfolio/video/payday.mp4", poster: "/portfolio/still/payday.jpg" },
    { title: "Dreamy Aesthetic", kind: "Motion edit", fmt: "9:16 · 00:26", ar: "9/16",
      line: "Soft light, slow cuts, a room you want to stay in.",
      video: "/portfolio/video/dreamy-aesthetic.mp4", poster: "/portfolio/still/dreamy.jpg" },
  ];

  const g = (slug, n) => Array.from({ length: n }, (_, i) => `/graphics/${slug}/${i + 1}.webp`);
  const campaigns = [
    { name: "Rakhi Gifting System", type: "Campaign system", fmt: "1:1", frames: ["01","02","03","04","05","06"].map(n => `/portfolio/rakhi/${n}.png`) },
    { name: "Diwali Special Collection", type: "Festival campaign", fmt: "9:16", frames: g("diwali", 4) },
    { name: "Payday Sale", type: "Sale campaign", fmt: "1:1", frames: g("payday", 5) },
    { name: "Winter Comforters", type: "Seasonal campaign", fmt: "1:1", frames: g("winter", 4) },
    { name: "Gold Foil Curtain Series", type: "Premium line", fmt: "1.91:1", frames: g("gold-foil-curtains", 3) },
    { name: "Sheer Digital Printed Curtains", type: "Product showcase", fmt: "1:1", frames: g("sheer-curtains", 4) },
    { name: "Embroidered Curtain Series", type: "Digital campaign", fmt: "4:5", frames: g("curtains", 3) },
    { name: "Fresh Bedsheet Launch", type: "Product launch", fmt: "1:1", frames: g("fresh-bedsheets", 5) },
    { name: "Bedsheet Collection", type: "Product ads", fmt: "9:16", frames: g("bedsheets", 4) },
    { name: "Window Blinds Launch", type: "Product launch", fmt: "1:1", frames: g("blinds", 3) },
    { name: "Fitted Bedsheet Branding", type: "Branding", fmt: "9:16", frames: g("fitted-bedsheets", 3) },
    { name: "Instagram Story Ads", type: "Social media", fmt: "9:16", frames: g("story-ads", 3) },
    { name: "September Collection", type: "Monthly drop", fmt: "4:5", frames: g("september", 3) },
    { name: "Tofy Bedsheet Ads", type: "E-commerce", fmt: "9:16", frames: g("tofy", 3) },
  ];

  const tools = [
    { name: "AE Auto-Caption", desc: "Whisper transcription, a clean-up pass, then styled text layers with hold keyframes — straight into After Effects.",
      input: "interview.wav", output: "comp with styled captions", tags: ["After Effects", "ExtendScript", "Whisper"], repo: "ae-auto-caption" },
    { name: "AI Rough-Cut Assistant", desc: "Transcripts in; best takes and in/out points out, as a Premiere-ready XML.",
      input: "raw takes + transcript", output: "rough_cut.xml", tags: ["Premiere Pro", "XML", "Claude"], repo: "ai-rough-cut-assistant" },
    { name: "Figma → AE Bridge", desc: "Layer transfer from layout to animation that survives auto-layout, components, text and blend modes.",
      input: "Figma frame", output: "editable AE layers", tags: ["Figma plugin", "CEP panel"], repo: "figma-ae-bridge" },
    { name: "Brand Consistency Checker", desc: "Lint for brand design: checks colour, type and voice of generated assets against YAML rules.",
      input: "brand.yaml + assets", output: "compliance report", tags: ["Python", "YAML", "Reports"], repo: "brand-consistency-checker" },
    { name: "NL Motion Builder", desc: "Describe motion in plain English, get ExtendScript that builds the whole composition.",
      input: "“logo drops, settles, glows”", output: "built AE comp", tags: ["After Effects", "LLM"], repo: "nl-motion-builder" },
    { name: "AE Project Auditor", desc: "Finds orphaned assets, broken expressions and slow layers before the render does.",
      input: "project.aep", output: "audit list", tags: ["After Effects", "Audit"], repo: "ae-project-auditor" },
  ];


  /* ---------------- build DOM ---------------- */
  const track = $(".films__track");
  films.forEach((f, i) => {
    const el = document.createElement("article");
    el.className = "film";
    el.dataset.cursor = "Play";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `Play ${f.title}`);
    el.innerHTML = `
      <div class="film__media" style="aspect-ratio:${f.ar};--ar:${f.ar}">
        <span class="film__num">0${i + 1}</span>
        <span class="film__fmt">${f.fmt}</span>
        ${f.poster ? `<img src="${m(f.poster)}" alt="${f.title} still" loading="lazy">` : ""}
        <video muted loop playsinline preload="none" data-src="${m(f.video)}"></video>
      </div>
      <div class="film__info">
        <div><h3 class="film__title">${f.title}</h3><p class="film__line">${f.line}</p></div>
        <span class="film__kind mono">${f.kind}</span>
      </div>`;
    track.appendChild(el);

    const v = $("video", el);
    const load = () => { if (!v.src) v.src = v.dataset.src; };
    if (!f.poster) {
      // no still image: show the film's own first frame instead
      v.preload = "metadata";
      v.src = v.dataset.src + "#t=0.5";
      el.classList.add("is-playing");
    }
    el.addEventListener("mouseenter", () => { load(); v.play().then(() => el.classList.add("is-playing")).catch(() => {}); });
    el.addEventListener("mouseleave", () => { v.pause(); if (f.poster) el.classList.remove("is-playing"); });
    const open = () => openVideo(f);
    el.addEventListener("click", open);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  const outro = document.createElement("div");
  outro.className = "films__outro";
  outro.innerHTML = `<p>Need one of these <em>for your brand</em>?</p><a href="#contact" class="btn btn--ghost mono" data-magnetic>Start a brief →</a>`;
  track.appendChild(outro);

  const index = $(".index");
  campaigns.forEach((c, i) => {
    const row = document.createElement("button");
    row.className = "index__row index__item";
    row.setAttribute("role", "listitem");
    row.dataset.cursor = "View";
    row.innerHTML = `
      <span class="index__no">${String(i + 1).padStart(2, "0")}</span>
      <span class="index__name">${c.name}</span>
      <span class="index__type">${c.type}</span>
      <span class="index__fmt">${c.fmt}</span>
      <span class="index__frames">${String(c.frames.length).padStart(2, "0")}</span>`;
    row.addEventListener("click", () => openGallery(c, 0));
    row.addEventListener("mouseenter", () => peekOn(c));
    row.addEventListener("mouseleave", peekOff);
    index.appendChild(row);
  });
  $("[data-count-campaigns]").textContent = campaigns.length;
  $("[data-count-frames]").textContent = campaigns.reduce((n, c) => n + c.frames.length, 0);

  const toolList = $(".tools");
  tools.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = "tool";
    li.innerHTML = `
      <div class="tool__top mono"><span>fx ${String(i + 1).padStart(2, "0")}</span><span class="tool__arrow">↗</span></div>
      <h3 class="tool__name">${t.name}</h3>
      <p class="tool__desc">${t.desc}</p>
      <div class="tool__tags">${t.tags.map(x => `<span>${x}</span>`).join("")}</div>
      <div class="pipe">
        <div class="pipe__row"><span class="pipe__k">In</span><span class="pipe__v">${t.input}</span></div>
        <div class="pipe__flow"></div>
        <div class="pipe__row"><span class="pipe__k">Out</span><span class="pipe__v">${t.output}</span></div>
      </div>
      <a class="tool__link" href="https://github.com/darshd9941/${t.repo}" target="_blank" rel="noopener" data-cursor="Repo" aria-label="${t.name} on GitHub"></a>`;
    toolList.appendChild(li);
  });

  /* ---------------- WebGL hero: films bent by the cursor ---------------- */
  const heroGL = (() => {
    const canvas = $(".hero__gl");
    const fallback = $(".hero__fallback");
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    const vids = films.map(f => {
      const v = document.createElement("video");
      v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
      v.setAttribute("playsinline", ""); v.src = m(f.video);
      return v;
    });
    let cur = 0;
    const setLabel = () => {
      $(".hero__idx").textContent = `0${cur + 1} / 0${films.length}`;
      $(".hero__name").textContent = films[cur].title;
    };
    if (!gl) {
      document.body.classList.add("no-gl");
      fallback.src = m(films[0].video);
      fallback.addEventListener("click", () => { cur = (cur + 1) % films.length; fallback.src = m(films[cur].video); setLabel(); });
      return { start() {} };
    }

    const vs = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
    const fs = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D t0, t1;
      uniform vec2 r0, r1, res, mouse, vel;
      uniform float mixv, time, hover;
      vec2 cover(vec2 uv, vec2 tr){
        float sa = res.x / res.y, ta = tr.x / max(tr.y, 1.);
        vec2 s = sa > ta ? vec2(1., ta / sa) : vec2(sa / ta, 1.);
        return (uv - .5) * s + .5;
      }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+1.), f.x), f.y); }
      vec3 samp(sampler2D t, vec2 tr, vec2 uv, float k){
        return vec3(texture2D(t, cover(uv + vec2(k, 0.), tr)).r,
                    texture2D(t, cover(uv, tr)).g,
                    texture2D(t, cover(uv - vec2(k, 0.), tr)).b);
      }
      void main(){
        vec2 uv = vUv;
        vec2 asp = vec2(res.x / res.y, 1.);
        float d = distance(uv * asp, mouse * asp);
        float infl = smoothstep(.42, 0., d) * hover;
        // liquid lens around the cursor, pushed by cursor speed
        vec2 n = vec2(noise(uv * 3.5 + time * .15), noise(uv * 3.5 - time * .15)) - .5;
        vec2 disp = vel * infl * .9 + n * infl * .06 + (uv - mouse) * infl * -.08;
        // cut transition: noisy smear that peaks halfway
        float tr = sin(mixv * 3.14159);
        vec2 tn = (vec2(noise(uv * 5. + time), noise(uv * 5. - time)) - .5) * tr * .35;
        float k = length(vel) * infl * .12 + infl * .006 + tr * .025;
        vec3 a = samp(t0, r0, uv - disp + tn * mixv, k);
        vec3 b = samp(t1, r1, uv - disp - tn * (1. - mixv), k);
        float edge = smoothstep(.0, 1., mixv * 1.6 - .3 + n.x * .8);
        vec3 col = mix(a, b, clamp(edge, 0., 1.));
        // grade: crush blacks a touch, vignette, grain
        col = pow(col, vec3(1.08)) * .92;
        float vig = smoothstep(1.25, .35, length((uv - .5) * vec2(asp.x * .8, 1.)));
        col *= mix(.55, 1., vig);
        col += (hash(uv * res + time * 60.) - .5) * .06;
        gl_FragColor = vec4(col, 1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ["t0","t1","r0","r1","res","mouse","vel","mixv","time","hover"].forEach(k => (U[k] = gl.getUniformLocation(prog, k)));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const texs = vids.map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10,10,9,255]));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; });
    gl.uniform1i(U.t0, 0); gl.uniform1i(U.t1, 1);

    const size = () => { const dpr = Math.min(devicePixelRatio, 1.75); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
    size(); addEventListener("resize", size);

    const mouse = { x: .5, y: .5, tx: .5, ty: .5, vx: 0, vy: 0, h: 0, th: 0 };
    canvas.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = 1 - (e.clientY - r.top) / r.height; mouse.th = 1; });
    canvas.addEventListener("pointerleave", () => (mouse.th = 0));

    let next = 1, mixv = 0, cutting = false, visible = true;
    const cut = () => {
      if (cutting) return; cutting = true;
      next = (cur + 1) % vids.length; vids[next].currentTime = 0; vids[next].play().catch(() => {});
      const o = { v: 0 };
      const done = () => { vids[cur].pause(); cur = next; mixv = 0; cutting = false; setLabel(); };
      if (window.gsap) gsap.to(o, { v: 1, duration: 1.3, ease: "expo.inOut", onUpdate: () => (mixv = o.v), onComplete: done });
      else done();
    };
    canvas.addEventListener("click", cut);
    let auto = setInterval(cut, 9000);
    canvas.addEventListener("click", () => { clearInterval(auto); auto = setInterval(cut, 12000); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; vids.forEach((v, i) => (visible && (i === cur || cutting) ? v.play().catch(() => {}) : v.pause())); }).observe(canvas);

    const upload = (i, unit) => {
      const v = vids[i]; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texs[i]);
      if (v.readyState >= 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
      gl.uniform2f(unit ? U.r1 : U.r0, v.videoWidth || 9, v.videoHeight || 16);
    };
    const t0 = performance.now();
    const frame = () => {
      requestAnimationFrame(frame);
      if (!visible) return;
      const px = mouse.x, py = mouse.y;
      mouse.x += (mouse.tx - mouse.x) * .12; mouse.y += (mouse.ty - mouse.y) * .12;
      mouse.vx += ((mouse.x - px) * 6 - mouse.vx) * .15; mouse.vy += ((mouse.y - py) * 6 - mouse.vy) * .15;
      mouse.h += ((reduced ? 0 : mouse.th) - mouse.h) * .06;
      upload(cur, 0); upload(cutting ? next : cur, 1);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform2f(U.mouse, mouse.x, mouse.y);
      gl.uniform2f(U.vel, mouse.vx, mouse.vy);
      gl.uniform1f(U.mixv, mixv);
      gl.uniform1f(U.hover, finePointer ? mouse.h : .35);
      gl.uniform1f(U.time, (performance.now() - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    if (!finePointer) { mouse.tx = .5; mouse.ty = .45; }
    return { start() { vids[0].play().catch(() => {}); frame(); } };
  })();
  heroGL.start();

  /* ---------------- clock ---------------- */
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const tick = () => $$("[data-clock]").forEach(el => (el.textContent = fmt.format(new Date())));
  tick(); setInterval(tick, 15000);

  /* ---------------- toast & copy ---------------- */
  const toast = $(".toast");
  let toastT;
  const say = (msg) => { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-on"), 2200); };
  $$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say("Email copied — talk soon"); }
    catch { say(b.dataset.copy); }
  }));

  /* ---------------- modals ---------------- */
  const vModal = $(".modal--video"), vEl = $("video", vModal), vCap = $(".modal__caption", vModal);
  const gModal = $(".modal--gallery"), gImg = $(".gallery__fig img", gModal);
  let lenis, gState = null, lastFocus = null;

  function showModal(mod) { lastFocus = document.activeElement; mod.hidden = false; lenis && lenis.stop(); document.body.style.overflow = "hidden"; $(".modal__close", mod).focus();
    if (!reduced && window.gsap) gsap.fromTo(mod, { opacity: 0 }, { opacity: 1, duration: .35 }); }
  function hideModal(mod) { mod.hidden = true; lenis && lenis.start(); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); }

  function openVideo(f) {
    vEl.src = m(f.video); if (f.poster) vEl.poster = m(f.poster); else vEl.removeAttribute("poster"); vEl.muted = false;
    vCap.textContent = `${f.title} — ${f.kind} · ${f.fmt}`;
    showModal(vModal); vEl.play().catch(() => {});
  }
  function closeVideo() { vEl.pause(); vEl.removeAttribute("src"); vEl.load(); hideModal(vModal); }

  function openGallery(c, i) { gState = { c, i }; renderGallery(); showModal(gModal); }
  function renderGallery() {
    const { c, i } = gState;
    gImg.src = m(c.frames[i]); gImg.alt = `${c.name}, frame ${i + 1}`;
    $(".gallery__title", gModal).textContent = `${c.name} — ${c.type}`;
    $(".gallery__count", gModal).textContent = `${String(i + 1).padStart(2, "0")} / ${String(c.frames.length).padStart(2, "0")}`;
    c.frames.forEach(f => { const p = new Image(); p.src = m(f); });
  }
  const step = (d) => { if (!gState) return; const n = gState.c.frames.length; gState.i = (gState.i + d + n) % n; renderGallery(); };
  $(".gallery__nav--prev").addEventListener("click", () => step(-1));
  $(".gallery__nav--next").addEventListener("click", () => step(1));
  gImg.addEventListener("click", () => step(1));
  $$("[data-close]").forEach(b => b.addEventListener("click", () => (b.closest(".modal") === vModal ? closeVideo() : (hideModal(gModal), gState = null))));
  [vModal, gModal].forEach(mod => mod.addEventListener("click", e => { if (e.target === mod) $("[data-close]", mod).click(); }));
  addEventListener("keydown", e => {
    if (!vModal.hidden && e.key === "Escape") closeVideo();
    if (!gModal.hidden) {
      if (e.key === "Escape") { hideModal(gModal); gState = null; }
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
  });

  /* ---------------- campaign peek ---------------- */
  const peek = $(".peek"), peekImg = $("img", peek);
  let peekTimer, peekX, peekY;
  function peekOn(c) {
    if (!finePointer) return;
    let k = 0;
    peekImg.src = m(c.frames[0]);
    clearInterval(peekTimer);
    peekTimer = setInterval(() => { k = (k + 1) % c.frames.length; peekImg.src = m(c.frames[k]); }, 650);
    if (window.gsap) gsap.to(peek, { opacity: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: .45, ease: "power3.out" });
  }
  function peekOff() { clearInterval(peekTimer); if (window.gsap) gsap.to(peek, { opacity: 0, scale: .6, duration: .3, ease: "power2.in" }); }
  // rows slide under a still cursor while scrolling: re-check what is actually under the pointer
  addEventListener("scroll", () => {
    if (peekX == null) return;
    const el = document.elementFromPoint(peekX, peekY);
    if (!el || !el.closest(".index__item")) peekOff();
  }, { passive: true });

  /* ---------------- without GSAP (CDN blocked) just show everything ---------------- */
  if (!window.gsap) {
    document.body.classList.remove("is-loading");
    $(".loader").remove();
    $$(".about__big").forEach(p => (p.style.opacity = 1));
    return;
  }

  gsap.registerPlugin(ScrollTrigger, Draggable);
  if (window.InertiaPlugin) gsap.registerPlugin(InertiaPlugin);

  /* ---------------- smooth scroll ---------------- */
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    const t = id === "#top" ? 0 : $(id);
    if (t === null) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(t, { duration: 1.4 }) : (t === 0 ? scrollTo({ top: 0, behavior: "smooth" }) : t.scrollIntoView({ behavior: "smooth" }));
  }));

  /* ---------------- cursor ---------------- */
  gsap.set(peek, { xPercent: -50, yPercent: -50 });
  if (finePointer) {
    const cur = $(".cursor"), label = $(".cursor__label");
    const cx = gsap.quickTo(cur, "x", { duration: .35, ease: "power3" });
    const cy = gsap.quickTo(cur, "y", { duration: .35, ease: "power3" });
    const px = gsap.quickTo(peek, "x", { duration: .6, ease: "power3" });
    const py = gsap.quickTo(peek, "y", { duration: .6, ease: "power3" });
    addEventListener("pointermove", e => { cx(e.clientX); cy(e.clientY); px(e.clientX); py(e.clientY); peekX = e.clientX; peekY = e.clientY; });
    document.addEventListener("pointerover", e => {
      const t = e.target.closest("[data-cursor]");
      const h = e.target.closest("a, button");
      cur.classList.toggle("is-label", !!t);
      cur.classList.toggle("is-hover", !t && !!h);
      label.textContent = t ? t.dataset.cursor : "";
    });
    document.documentElement.style.cursor = "";
  }

  /* ---------------- magnetic ---------------- */
  if (finePointer) $$("[data-magnetic]").forEach(el => {
    const xT = gsap.quickTo(el, "x", { duration: .5, ease: "elastic.out(1,.4)" });
    const yT = gsap.quickTo(el, "y", { duration: .5, ease: "elastic.out(1,.4)" });
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); xT((e.clientX - r.left - r.width / 2) * .3); yT((e.clientY - r.top - r.height / 2) * .4); });
    el.addEventListener("pointerleave", () => { xT(0); yT(0); });
  });

  /* hero title drifts slower than the page: a little depth on the way out */
  if (!reduced) {
    gsap.to(".hero__title", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------------- intro ---------------- */
  const heroLines = $$(".hero__title .line > span");
  const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  intro
    .to(".loader__inner", { opacity: 0, duration: .4, ease: "power2.in" })
    .to(".loader__panel--l", { xPercent: -100, duration: 1.2, ease: "expo.inOut" }, "<.1")
    .to(".loader__panel--r", { xPercent: 100, duration: 1.2, ease: "expo.inOut" }, "<")
    .from(heroLines, { yPercent: 115, duration: 1.4, stagger: .08 }, "-=.55")
    .from(".hero__gl, .hero__fallback", { scale: 1.35, duration: 2, ease: "expo.out" }, "<-.5")
    .from(".reveal-up", { opacity: 0, y: 24, duration: 1, stagger: .08 }, "<.3")
    .from(".nav", { opacity: 0, duration: 1, clearProps: "opacity" }, "<")
    .add(() => { document.body.classList.remove("is-loading"); $(".loader").remove(); ScrollTrigger.refresh(); });

  if (reduced) { intro.progress(1); }
  else {
    const n = { v: 0 }, countEl = $("#count");
    const ready = Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 1300))]);
    gsap.to(n, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => (countEl.textContent = Math.round(n.v)) });
    ready.then(() => setTimeout(() => intro.play(), 150));
  }

  /* ---------------- nav behaviour ---------------- */
  const nav = $(".nav");
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle("is-solid", y > 40);
      nav.classList.toggle("is-hidden", y > lastY && y > 400);
      lastY = y;
    },
  });
  $$(".nav__links a").forEach(a => {
    const sec = $(a.getAttribute("href"));
    ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%", onToggle: s => a.classList.toggle("is-active", s.isActive) });
  });

  /* ---------------- films horizontal ---------------- */
  gsap.from(".film", { y: 80, opacity: 0, duration: 1.2, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: ".films__track", start: "top 85%" } });

  /* ---------------- section reveals ---------------- */
  $$(".sec-title").forEach(t => gsap.from(t, { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 85%" } }));
  gsap.from(".index__item", { y: 30, opacity: 0, duration: .9, stagger: .04, ease: "expo.out", scrollTrigger: { trigger: ".index", start: "top 80%" } });
  gsap.from(".flagship", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".flagship", start: "top 85%" } });
  gsap.from(".shot", { y: 80, rotate: 0, opacity: 0, duration: 1.3, stagger: .12, ease: "expo.out", scrollTrigger: { trigger: ".flagship__shots", start: "top 85%" } });
  gsap.from(".tool", { y: 50, opacity: 0, duration: 1, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: ".tools", start: "top 80%" } });
  gsap.from(".contact__title .line > span", { yPercent: 115, duration: 1.3, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: ".contact__title", start: "top 85%" } });
  gsap.from(".footer__word", { yPercent: 40, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 95%" } });

  /* about: words light up as you read */
  const big = $("[data-scrub]");
  big.innerHTML = big.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
  gsap.to($$(".w", big), { opacity: 1, stagger: .05, ease: "none", scrollTrigger: { trigger: big, start: "top 80%", end: "bottom 45%", scrub: true } });

  /* marquee reacts to scroll velocity */
  const mq = $(".marquee__track");
  ScrollTrigger.create({ onUpdate: s => gsap.to(mq, { skewX: gsap.utils.clamp(-8, 8, s.getVelocity() / -300), duration: .4, overwrite: true }) });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
