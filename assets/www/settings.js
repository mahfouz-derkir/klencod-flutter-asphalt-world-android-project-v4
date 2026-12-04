/* أسفلت العالم — الإعدادات العربية وتحسينات الرسوم
 * طريقة الدخول: زر ⚙️ العائم (يمكن سحبه) أو حرف O على لوحة المفاتيح.
 */
(function () {
  "use strict";
  var KEY = "aw_settings_v2";
  var DEF = {
    preset: "auto",   // auto | low | medium | high | ultra
    res: 100,         // دقة الرسم %
    shadows: true,
    aa: true,
    fov: 62,
    fog: 100,         // %
    bright: 100,      // %
    contrast: 106,    // %
    sat: 114,         // %
    vignette: 35,     // %
    speedfx: true,
    cinema: true,
    shake: 100,       // %
    vol: 100,         // %
    fps: false
  };
  var S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  for (var k in DEF) if (!(k in S)) S[k] = DEF[k];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var CAP = { low: 1, medium: 1.5, high: 2, ultra: 2.5 };
  var SHADOW = { low: 512, medium: 1024, high: 2048, ultra: 4096 };
  var game = null;

  var AWS = {
    s: S,
    quality: function (q) { return S.preset === "auto" ? q : S.preset; },
    pr: function (q) {
      var dpr = window.devicePixelRatio || 1;
      return Math.max(0.5, Math.min(3, Math.min(dpr, CAP[q] || 1.5) * (S.res / 100)));
    },
    aa: function (q) { return !!S.aa && q !== "low"; },
    shadowsOn: function () { return !!S.shadows; },
    shadowSize: function (q) { return SHADOW[q] || 1024; },
    exposure: function () { return S.bright / 100; },
    fog: function () { return S.fog / 100; },
    fov: function () { return S.fov; },
    shake: function () { return S.shake / 100; },
    vol: function () { return S.vol / 100; },
    attach: function (g) { game = g; window.__awGame = g; setTimeout(apply, 50); },
    apply: apply
  };
  window.AWS = AWS;

  function alive() { return game && !game.disposed && game.renderer; }

  function apply() {
    document.documentElement.style.setProperty("--aw-vig", String(S.vignette / 100));
    if (!alive()) return;
    var g = game, r = g.renderer;
    try {
      r.setPixelRatio(AWS.pr(g.quality));
      if (g.resize) g.resize();
      var wasOn = r.shadowMap.enabled;
      var want = !!S.shadows && (g.quality !== "low") && g.sun && g.sun.castShadow;
      if (wasOn !== !!want) {
        r.shadowMap.enabled = !!want;
        g.scene.traverse(function (o) {
          var m = o.material;
          if (m) (Array.isArray(m) ? m : [m]).forEach(function (x) { x.needsUpdate = true; });
        });
      }
      r.toneMappingExposure = (g.country && g.country.night ? 1.35 : 1) * AWS.exposure();
      if (g.scene.fog && g.country) g.scene.fog.density = g.country.fog * AWS.fog();
      if (g.audio && g.audio.master && !g.audio.muted) g.audio.master.gain.value = 0.55 * AWS.vol();
      r.domElement.style.filter = S.cinema
        ? "contrast(" + S.contrast / 100 + ") saturate(" + S.sat / 100 + ")"
        : "none";
    } catch (e) { /* لا نكسر اللعبة */ }
  }

  /* ---------- الأنماط ---------- */
  var css = [
    "#aw-fab{position:fixed;z-index:2147483000;left:6px;top:38%;width:44px;height:44px;border-radius:14px;",
    "border:1px solid rgba(255,255,255,.22);background:rgba(10,14,22,.72);backdrop-filter:blur(8px);color:#fff;",
    "font-size:22px;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;",
    "box-shadow:0 4px 18px rgba(0,0,0,.45)}",
    "#aw-fab:active{transform:scale(.94)}",
    "#aw-ov{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.62);display:none;",
    "align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));",
    "font-family:'Segoe UI',Tahoma,'Noto Sans Arabic','Noto Naskh Arabic',Arial,sans-serif;direction:rtl}",
    "#aw-ov.on{display:flex}",
    "#aw-box{width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:20px;",
    "background:linear-gradient(160deg,#121826,#0a0e16);border:1px solid rgba(255,255,255,.12);color:#e8ecf4;",
    "box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden}",
    "#aw-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;",
    "border-bottom:1px solid rgba(255,255,255,.08)}",
    "#aw-head h2{margin:0;font-size:18px;font-weight:900;color:#ffc24a}",
    "#aw-x{border:0;background:rgba(255,255,255,.08);color:#fff;width:34px;height:34px;border-radius:10px;font-size:18px}",
    "#aw-body{overflow-y:auto;padding:6px 16px 10px;-webkit-overflow-scrolling:touch}",
    ".aw-g{margin:14px 0 4px;font-size:12px;font-weight:800;color:#7fb2ff;letter-spacing:.3px}",
    ".aw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;",
    "border-bottom:1px solid rgba(255,255,255,.05);font-size:13.5px}",
    ".aw-row small{display:block;color:rgba(255,255,255,.45);font-size:10.5px;margin-top:2px}",
    ".aw-row input[type=range]{width:46%;accent-color:#ffb020;direction:ltr}",
    ".aw-val{min-width:44px;text-align:left;color:#ffd27a;font-weight:800;font-size:12px;direction:ltr}",
    ".aw-seg{display:flex;flex-wrap:wrap;gap:6px}",
    ".aw-seg button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#cdd5e4;",
    "padding:7px 12px;border-radius:10px;font-size:12.5px;font-weight:700}",
    ".aw-seg button.on{background:rgba(255,176,32,.2);border-color:#ffb020;color:#ffd98a}",
    ".aw-sw{position:relative;width:46px;height:26px;border-radius:13px;background:rgba(255,255,255,.15);flex:none;",
    "border:0;transition:.2s}",
    ".aw-sw::after{content:'';position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;",
    "background:#fff;transition:.2s}",
    ".aw-sw.on{background:#ffb020}.aw-sw.on::after{right:23px}",
    "#aw-foot{display:flex;gap:8px;padding:12px 16px;border-top:1px solid rgba(255,255,255,.08)}",
    "#aw-foot button{flex:1;border:0;border-radius:12px;padding:12px;font-size:14px;font-weight:900}",
    "#aw-go{background:linear-gradient(90deg,#ff9d1c,#ff6a00);color:#111}",
    "#aw-rs{background:rgba(255,255,255,.09);color:#fff}",
    ".aw-note{font-size:11px;color:rgba(255,255,255,.5);padding:8px 0 2px;line-height:1.7}",
    "#aw-vig{position:fixed;inset:0;z-index:3;pointer-events:none;",
    "background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(0,0,0,calc(.75*var(--aw-vig,.35))) 100%)}",
    "#aw-fx{position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}",
    "#aw-fps{position:fixed;z-index:2147482900;right:8px;top:8px;padding:3px 8px;border-radius:8px;display:none;",
    "background:rgba(0,0,0,.55);color:#9dff9d;font:700 11px monospace;direction:ltr}"
  ].join("");
  var st = document.createElement("style"); st.textContent = css;

  /* ---------- الواجهة ---------- */
  var ov, fab, fx, fxc, vig, fpsEl, wasRunning = false;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  var PRESETS = [["auto", "تلقائي (من القائمة)"], ["low", "سريعة"], ["medium", "متوازنة"], ["high", "عالية"], ["ultra", "فائقة"]];
  var SLIDERS = [
    ["g", "الرسوميات"],
    ["res", "دقة الرسم", 50, 130, 5, "%", "ارفعها لحدّة أعلى (تحتاج جوالاً قوياً) أو اخفضها لسلاسة أكثر"],
    ["fov", "زاوية الرؤية", 50, 85, 1, "°", ""],
    ["fog", "كثافة الضباب والغبار", 0, 200, 10, "%", "تعطي إحساس العمق والمسافة"],
    ["g", "الألوان والمؤثرات السينمائية"],
    ["bright", "السطوع (التعريض)", 70, 140, 5, "%", ""],
    ["contrast", "التباين", 90, 130, 2, "%", ""],
    ["sat", "تشبّع الألوان", 80, 145, 2, "%", ""],
    ["vignette", "تظليل الحواف (فينيت)", 0, 100, 5, "%", ""],
    ["g", "القيادة والصوت"],
    ["shake", "اهتزاز الكاميرا", 0, 150, 10, "%", "إحساس السرعة والطرق الوعرة"],
    ["vol", "مستوى الصوت", 0, 100, 5, "%", ""]
  ];
  var SWITCHES = [
    ["shadows", "الظلال الواقعية", "ظلال ديناميكية للسيارات والمباني"],
    ["cinema", "فلتر الألوان السينمائي", "تباين وتشبّع أعمق"],
    ["speedfx", "خطوط السرعة والتربو", "تأثير حركة عند السرعات العالية"],
    ["aa", "تنعيم الحواف (AA)", "يُطبَّق عند بدء رحلة جديدة"],
    ["fps", "عرض معدّل الإطارات (FPS)", ""]
  ];

  function build() {
    document.head.appendChild(st);

    fab = el("div", "", "⚙️"); fab.id = "aw-fab"; fab.setAttribute("aria-label", "الإعدادات");
    document.body.appendChild(fab);

    vig = el("div"); vig.id = "aw-vig"; document.body.appendChild(vig);
    fx = el("canvas"); fx.id = "aw-fx"; document.body.appendChild(fx); fxc = fx.getContext("2d");
    fpsEl = el("div"); fpsEl.id = "aw-fps"; document.body.appendChild(fpsEl);

    ov = el("div"); ov.id = "aw-ov";
    var box = el("div"); box.id = "aw-box";
    var head = el("div"); head.id = "aw-head";
    head.appendChild(el("h2", "", "⚙️ الإعدادات"));
    var x = el("button", "", "✕"); x.id = "aw-x"; head.appendChild(x);
    var body = el("div"); body.id = "aw-body";

    body.appendChild(el("div", "aw-g", "جودة الرسوم"));
    var seg = el("div", "aw-seg"); seg.style.padding = "8px 0";
    PRESETS.forEach(function (p) {
      var b = el("button", "", p[1]); b.dataset.p = p[0];
      b.onclick = function () { S.preset = p[0]; save(); refresh(); apply(); };
      seg.appendChild(b);
    });
    body.appendChild(seg);
    body.appendChild(el("div", "aw-note", "الجودة المختارة هنا تُطبَّق عند بدء رحلة جديدة. بقية الخيارات تعمل فوراً."));

    SLIDERS.forEach(function (d) {
      if (d[0] === "g") { body.appendChild(el("div", "aw-g", d[1])); return; }
      var row = el("div", "aw-row");
      var lab = el("div", "", d[1] + (d[6] ? "<small>" + d[6] + "</small>" : ""));
      var inp = el("input"); inp.type = "range"; inp.min = d[2]; inp.max = d[3]; inp.step = d[4]; inp.dataset.k = d[0];
      var val = el("span", "aw-val"); val.dataset.v = d[0];
      inp.oninput = function () { S[d[0]] = +inp.value; val.textContent = inp.value + d[5]; apply(); };
      inp.onchange = save;
      row.appendChild(lab); row.appendChild(inp); row.appendChild(val); body.appendChild(row);
    });

    body.appendChild(el("div", "aw-g", "خيارات إضافية"));
    SWITCHES.forEach(function (d) {
      var row = el("div", "aw-row");
      row.appendChild(el("div", "", d[1] + (d[2] ? "<small>" + d[2] + "</small>" : "")));
      var sw = el("button", "aw-sw"); sw.dataset.k = d[0];
      sw.onclick = function () { S[d[0]] = !S[d[0]]; save(); refresh(); apply(); };
      row.appendChild(sw); body.appendChild(row);
    });

    body.appendChild(el("div", "aw-note",
      "طريقة فتح الإعدادات: اضغط زر ⚙️ على جانب الشاشة (يمكنك سحبه لمكان آخر) أو اضغط حرف O من لوحة المفاتيح."));

    var foot = el("div"); foot.id = "aw-foot";
    var rs = el("button", "", "استعادة الافتراضي"); rs.id = "aw-rs";
    var go = el("button", "", "متابعة اللعب ▶"); go.id = "aw-go";
    foot.appendChild(rs); foot.appendChild(go);

    box.appendChild(head); box.appendChild(body); box.appendChild(foot); ov.appendChild(box);
    document.body.appendChild(ov);

    x.onclick = go.onclick = close;
    ov.addEventListener("pointerdown", function (e) { if (e.target === ov) close(); });
    rs.onclick = function () { for (var k in DEF) S[k] = DEF[k]; save(); refresh(); apply(); };

    // سحب الزر العائم + نقرة للفتح
    var sx, sy, ox, oy, moved = false, drag = false;
    fab.addEventListener("pointerdown", function (e) {
      drag = true; moved = false; sx = e.clientX; sy = e.clientY;
      var r = fab.getBoundingClientRect(); ox = r.left; oy = r.top; fab.setPointerCapture(e.pointerId);
    });
    fab.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) {
        fab.style.left = Math.max(0, Math.min(innerWidth - 44, ox + dx)) + "px";
        fab.style.top = Math.max(0, Math.min(innerHeight - 44, oy + dy)) + "px";
      }
    });
    fab.addEventListener("pointerup", function () { drag = false; if (!moved) open(); });

    window.addEventListener("keydown", function (e) {
      if (e.key && e.key.toLowerCase() === "o" && !e.ctrlKey && !e.metaKey) { ov.classList.contains("on") ? close() : open(); }
    });
    window.addEventListener("resize", sizeFx);
    sizeFx(); refresh(); apply();
    requestAnimationFrame(loop);
  }

  function refresh() {
    var i, n;
    n = ov.querySelectorAll(".aw-seg button");
    for (i = 0; i < n.length; i++) n[i].classList.toggle("on", n[i].dataset.p === S.preset);
    n = ov.querySelectorAll("input[type=range]");
    for (i = 0; i < n.length; i++) {
      var k = n[i].dataset.k; n[i].value = S[k];
      var v = ov.querySelector('[data-v="' + k + '"]');
      var u = (k === "fov") ? "°" : "%"; if (v) v.textContent = S[k] + u;
    }
    n = ov.querySelectorAll(".aw-sw");
    for (i = 0; i < n.length; i++) n[i].classList.toggle("on", !!S[n[i].dataset.k]);
    fpsEl.style.display = S.fps ? "block" : "none";
  }

  function open() {
    refresh();
    wasRunning = !!(alive() && !game.paused && game.started);
    if (wasRunning) game.setPaused(true);
    ov.classList.add("on");
  }
  function close() {
    ov.classList.remove("on"); save(); apply();
    if (wasRunning && alive()) game.setPaused(false);
    wasRunning = false;
  }

  /* ---------- خطوط السرعة + FPS ---------- */
  var W = 0, H = 0, streaks = [], i0;
  for (i0 = 0; i0 < 34; i0++) streaks.push({ a: Math.random() * 6.283, p: Math.random(), l: .4 + Math.random() * .6 });
  function sizeFx() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    W = fx.width = Math.floor(innerWidth * d * .5); H = fx.height = Math.floor(innerHeight * d * .5);
  }
  var last = 0, frames = 0, fpsT = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    frames++;
    if (t - fpsT > 500) { if (S.fps) fpsEl.textContent = Math.round(frames * 1000 / (t - fpsT)) + " FPS"; frames = 0; fpsT = t; }
    if (t - last < 33) return; // ~30fps للمؤثر
    var dt = Math.min(0.1, (t - last) / 1000); last = t;
    fxc.clearRect(0, 0, W, H);
    if (!S.speedfx || !alive() || game.paused || !game.started) return;
    var p = game.player, kmh = Math.hypot(p.vx, p.vz) * 3.6;
    var boost = game.input && game.input.boost && kmh > 40;
    var k = Math.max(0, Math.min(1, (kmh - 110) / 150)) + (boost ? .35 : 0);
    if (k <= 0.02) return;
    k = Math.min(1, k);
    var cx = W / 2, cy = H * 0.46, R = Math.hypot(W, H) / 2;
    fxc.lineCap = "round";
    for (var i = 0; i < streaks.length; i++) {
      var s = streaks[i];
      s.p += dt * (1.2 + k * 2.6); if (s.p > 1) { s.p = 0; s.a = Math.random() * 6.283; s.l = .4 + Math.random() * .6; }
      var r1 = R * (.28 + s.p * .72), r2 = r1 + R * .16 * s.l * (0.4 + k);
      var ca = Math.cos(s.a), sa = Math.sin(s.a);
      fxc.strokeStyle = boost ? "rgba(140,200,255," + (0.30 * k * s.p) + ")" : "rgba(255,255,255," + (0.20 * k * s.p) + ")";
      fxc.lineWidth = 1 + s.p * 2;
      fxc.beginPath(); fxc.moveTo(cx + ca * r1, cy + sa * r1 * .8); fxc.lineTo(cx + ca * r2, cy + sa * r2 * .8); fxc.stroke();
    }
  }

  /* مراقبة إنشاء لعبة جديدة (تُطبّق الإعدادات تلقائياً) */
  setInterval(function () { if (alive()) apply(); }, 4000);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
