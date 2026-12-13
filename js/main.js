/* Sane-Sec portfolio — interactions */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var $ = function (q, c) { return (c || document).querySelector(q); };
  var $$ = function (q, c) { return [].slice.call((c || document).querySelectorAll(q)); };

  /* ---------- nav, progress, back-to-top, active link ---------- */
  var nav = $("#nav"), bar = $("#progress"), top = $("#totop");
  var links = $$(".nav-links a");
  var secs = links.map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 10);
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    if (top) top.classList.toggle("show", y > 700);
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y + 140) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === cur); });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  links.forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); }); });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- reveal with stagger ---------- */
  $$(".services,.offers,.projects,.certs,.tools,.edu,.timeline").forEach(function (g) {
    $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--d", (i % 6) * 0.07 + "s"); });
  });
  var onIn = function (el) {
    el.classList.add("in");
    var term = el.querySelector && el.querySelector(".term");
    if (term) typeTerm(term);
    if (el.querySelector) $$(".count", el).forEach(countUp);
  };
  var targets = $$(".reveal, .proof");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  } else { targets.forEach(onIn); }

  /* ---------- counters ---------- */
  function countUp(el) {
    var to = +el.dataset.to, t0 = null;
    if (reduce) { el.textContent = to; return; }
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- terminal thumbnails ---------- */
  $$(".term").forEach(function (t) {
    var parts = t.innerHTML.split(/<br\s*\/?>/i);
    t.innerHTML = parts.map(function (p) { return '<span class="ln">' + (p || "&nbsp;") + "</span>"; }).join("");
  });
  function typeTerm(t) {
    if (t.classList.contains("on")) return;
    t.classList.add("on");
    $$(".ln", t).forEach(function (l, i) { l.style.animationDelay = 0.3 + i * 0.55 + "s"; });
  }

  /* ---------- typed roles ---------- */
  var typedEl = $("#typed");
  var roles = ["web app pentest", "mobile pentest (Android / iOS)", "Active Directory attacks", "API & network testing", "AI / LLM security testing", "SOC monitoring", "incident response / DFIR", "freelance blue team"];
  if (typedEl) {
    if (reduce) typedEl.textContent = roles.join(" · ");
    else {
      var ri = 0, ci = 0, del = false;
      (function tick() {
        var w = roles[ri];
        typedEl.textContent = w.slice(0, ci);
        if (!del && ci < w.length) { ci++; setTimeout(tick, 55); }
        else if (!del) { del = true; setTimeout(tick, 1600); }
        else if (ci > 0) { ci--; setTimeout(tick, 25); }
        else { del = false; ri = (ri + 1) % roles.length; setTimeout(tick, 300); }
      })();
    }
  }

  /* ---------- portrait tilt + scanline ---------- */
  var tilt = $("#tilt");
  if (tilt) {
    var sc = document.createElement("div"); sc.className = "scan"; tilt.appendChild(sc);
    if (fine && !reduce) {
      tilt.addEventListener("mousemove", function (e) {
        var r = tilt.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = "perspective(900px) rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)";
      });
      tilt.addEventListener("mouseleave", function () { tilt.style.transform = ""; });
    }
  }

  /* ---------- spotlight cards ---------- */
  if (fine) {
    $$(".card,.proj,.cert,.offer").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  /* ---------- offer buttons pre-select the form ---------- */
  $$("[data-service]").forEach(function (b) {
    b.addEventListener("click", function () {
      var sel = $("#f-service"); if (!sel) return;
      [].forEach.call(sel.options, function (o) { if (o.text === b.dataset.service) sel.value = o.value; });
      setTimeout(function () { var n = $("#f-name"); if (n) n.focus({ preventScroll: true }); }, 600);
    });
  });

  /* ---------- ticker: duplicate for seamless loop ---------- */
  var track = $(".ticker-track");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- hero network canvas ---------- */
  var cv = $("#net");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), hero = cv.parentElement, pts = [], W, H, dpr, mouse = { x: -999, y: -999 }, running = true;
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 16000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, red: Math.random() < 0.4 });
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 120) { p.x += dxm / dm * 0.8; p.y += dym / dm * 0.8; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 15000) {
            ctx.strokeStyle = (p.red && q.red ? "rgba(255,74,90," : "rgba(47,214,232,") + (0.22 * (1 - d / 15000)) + ")";
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = p.red ? "rgba(255,74,90,.8)" : "rgba(47,214,232,.8)";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    size(); addEventListener("resize", size);
    hero.addEventListener("mousemove", function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
    }).observe(hero);
    requestAnimationFrame(frame);
  }
})();
