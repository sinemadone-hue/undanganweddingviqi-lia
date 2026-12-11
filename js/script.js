(function () {
  var $ = function (s, r) {
      return (r || document).querySelector(s);
    },
    $$ = function (s, r) {
      return Array.prototype.slice.call((r || document).querySelectorAll(s));
    };
  var reduce =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nama tamu */
  try {
    var n = decodeURIComponent(
      (location.search.match(/[?&]to=([^&]+)/) || [])[1] || "",
    ).replace(/\+/g, " ");
    if (n) $("#tamu").textContent = n;
  } catch (e) {}

  /* acara, peta, kalender */
  function embedSrc(v) {
    if (!v) return "";
    var m = String(v).match(/src\s*=\s*["']([^"']+)["']/i);
    var u = (m ? m[1] : String(v)).trim().replace(/&amp;/g, "&");
    return /^https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(u) ||
      /^https:\/\/maps\.google\.[a-z.]+\//i.test(u)
      ? u
      : "";
  }
  function icsDate(s) {
    return new Date(s).toISOString().replace(/[-:]|\.\d{3}/g, "");
  }
  $$("[data-ev]").forEach(function (card) {
    var k = card.getAttribute("data-ev"),
      e = CONFIG.events[k];
    if (!e) return;
    var title = (k === "akad" ? "Akad Nikah" : "Resepsi") + " Viqi & Lia";
    $$("[data-f=time]", card).forEach(function (x) {
      x.textContent = e.time;
    });
    $$("[data-f=venue]", card).forEach(function (x) {
      x.textContent = e.venue;
    });
    $$("[data-f=address]", card).forEach(function (x) {
      x.textContent = e.address;
    });
    var src = embedSrc(e.mapEmbed),
      q = (e.mapQuery || "").trim(),
      box = $("[data-f=map]", card);
    if (!src && q)
      src =
        "https://maps.google.com/maps?q=" +
        encodeURIComponent(q) +
        "&hl=id&z=16&output=embed";
    if (src) {
      var f = document.createElement("iframe");
      f.src = src;
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.allowFullscreen = true;
      f.title = "Peta lokasi " + (k === "akad" ? "Akad Nikah" : "Resepsi");
      box.appendChild(f);
    } else {
      box.innerHTML =
        '<div class="map-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#pin"/></svg><b>Peta menyusul</b><span>Lokasi ' +
        (k === "akad" ? "akad nikah" : "resepsi") +
        " akan tampil di sini</span></div>";
    }
    var link =
      (e.mapLink || "").trim() ||
      (q
        ? "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(q)
        : "https://www.google.com/maps");
    $("[data-f=maplink]", card).href = link;
    $("[data-f=cal]", card).href =
      "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent(title) +
      "&dates=" +
      icsDate(e.start) +
      "/" +
      icsDate(e.end) +
      "&details=" +
      encodeURIComponent("Pernikahan Viqi & Lia") +
      "&location=" +
      encodeURIComponent((e.venue + " " + e.address).trim());
  });

  /* bunga sudut */
  var tpl = $("#tpl-spray");
  $$("[data-flora]").forEach(function (host, idx) {
    host
      .getAttribute("data-flora")
      .split(" ")
      .forEach(function (c, i) {
        var d = document.createElement("div");
        d.className = "cf " + c;
        d.setAttribute("aria-hidden", "true");
        d.style.setProperty("--dl", (-(idx * 1.3 + i * 1.9)).toFixed(1) + "s");
        d.appendChild(tpl.content.firstElementChild.cloneNode(true));
        host.appendChild(d);
      });
  });

  /* amplop digital */
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext)
      return navigator.clipboard.writeText(t);
    return new Promise(function (ok, no) {
      var a = document.createElement("textarea");
      a.value = t;
      a.setAttribute("readonly", "");
      a.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(a);
      a.select();
      try {
        document.execCommand("copy") ? ok() : no();
      } catch (e) {
        no();
      }
      document.body.removeChild(a);
    });
  }
  var gl = $("#giftList");
  (CONFIG.gifts || []).forEach(function (g) {
    var d = document.createElement("div");
    d.className = "gift";
    d.innerHTML =
      '<div class="band thin"></div><p class="gift-bank"></p><p class="gift-no"></p><p class="gift-an"></p><button class="btn ghost" type="button">Salin nomor rekening</button>';
    $(".gift-bank", d).textContent = g.bank;
    $(".gift-no", d).textContent = g.number;
    $(".gift-an", d).textContent = g.name;
    var b = $("button", d);
    b.addEventListener("click", function () {
      copyText(String(g.number).replace(/\s+/g, "")).then(
        function () {
          b.textContent = "Nomor tersalin";
        },
        function () {
          b.textContent = "Salin manual: tahan nomor di atas";
        },
      );
      setTimeout(function () {
        b.textContent = "Salin nomor rekening";
      }, 2400);
    });
    gl.appendChild(d);
  });
  var eb = $("#envBtn"),
    gf = $("#gifts"),
    eh = $("#envHint");
  eb.addEventListener("click", function () {
    var o = eb.classList.toggle("open");
    gf.classList.toggle("open", o);
    eb.setAttribute("aria-expanded", o);
    eb.setAttribute(
      "aria-label",
      o ? "Tutup amplop digital" : "Buka amplop digital",
    );
    eh.textContent = o
      ? "Ketuk lagi untuk menutup"
      : "Ketuk amplop untuk membuka";
  });

  /* hitung mundur */
  var t = new Date(CONFIG.countdownTo).getTime(),
    cd = $("#cd"),
    last = [];
  cd.innerHTML = ["Hari", "Jam", "Menit", "Detik"]
    .map(function (l) {
      return "<div><b>0</b><span>" + l + "</span></div>";
    })
    .join("");
  var bs = $$("b", cd);
  function tick() {
    var d = Math.max(0, t - Date.now()),
      v = [
        Math.floor(d / 864e5),
        Math.floor((d % 864e5) / 36e5),
        Math.floor((d % 36e5) / 6e4),
        Math.floor((d % 6e4) / 1e3),
      ];
    v.forEach(function (x, i) {
      if (last[i] !== x) {
        bs[i].textContent = x;
        last[i] = x;
        if (!reduce) {
          bs[i].classList.remove("pop");
          void bs[i].offsetWidth;
          bs[i].classList.add("pop");
        }
      }
    });
  }
  tick();
  setInterval(tick, 1000);

  /* animasi: tirai tiap bagian, foto, ayat */
  $$(".ar").forEach(function (p) {
    var i = 0;
    p.innerHTML = p.textContent
      .trim()
      .split(/\s+/)
      .map(function (w) {
        return '<span class="w" style="--i:' + i++ + '">' + w + "</span> ";
      })
      .join("");
  });
  var secs = $$(".sec"),
    items = [],
    started = false,
    qt = false;
  secs.forEach(function (s) {
    ["l", "r"].forEach(function (c) {
      var v = document.createElement("i");
      v.className = "veil " + c;
      v.setAttribute("aria-hidden", "true");
      s.appendChild(v);
    });
  });
  function check() {
    qt = false;
    var vh = innerHeight;
    secs.forEach(function (s) {
      if (s.classList.contains("open")) return;
      if (s.getBoundingClientRect().top < vh * 0.82) {
        s.classList.add("open");
        setTimeout(
          function () {
            s.classList.add("go");
            queue();
          },
          reduce ? 0 : 500,
        );
      }
    });
    items = items.filter(function (el) {
      var sec = el.closest(".sec");
      if (sec && !sec.classList.contains("go")) return true;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) {
        el.classList.add("in");
        return false;
      }
      return true;
    });
  }
  function queue() {
    if (!qt) {
      qt = true;
      requestAnimationFrame(check);
    }
  }
  function startReveal() {
    if (started) return;
    started = true;
    items = $$(".rv,.arch,.gk,.orn,.bagas,.ar");
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    check();
  }

  /* paralaks foto */
  var px = $$(".px"),
    ticking = false;
  function par() {
    ticking = false;
    var vh = innerHeight;
    px.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var d = (r.top + r.height / 2 - vh / 2) * -0.05;
      el.style.setProperty("--py", d.toFixed(1) + "px");
    });
  }
  if (!reduce) {
    addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(par);
        }
      },
      { passive: true },
    );
    addEventListener("resize", par);
    par();
  }

  /* debu emas */
  var cv = $("#dust"),
    cx = cv.getContext && cv.getContext("2d"),
    ps = [],
    W = 0,
    H = 0,
    run = false;
  function size() {
    var r = cv.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function mk(init) {
    return {
      x: Math.random() * W,
      y: init ? Math.random() * H : H + 10,
      r: 0.6 + Math.random() * 1.8,
      v: 0.15 + Math.random() * 0.45,
      a: Math.random() * 6.28,
      s: 0.4 + Math.random() * 1.2,
      o: 0.25 + Math.random() * 0.6,
    };
  }
  function loop() {
    if (!run) return;
    cx.clearRect(0, 0, W, H);
    ps.forEach(function (p, i) {
      p.y -= p.v;
      p.a += 0.01 * p.s;
      var x = p.x + Math.sin(p.a) * 14,
        tw = 0.55 + 0.45 * Math.sin(p.a * 3);
      cx.beginPath();
      cx.fillStyle = "rgba(240,212,138," + (p.o * tw).toFixed(3) + ")";
      cx.arc(x, p.y, p.r, 0, 6.283);
      cx.fill();
      if (p.r > 1.6) {
        cx.fillStyle = "rgba(240,212,138," + (p.o * tw * 0.25).toFixed(3) + ")";
        cx.beginPath();
        cx.arc(x, p.y, p.r * 3, 0, 6.283);
        cx.fill();
      }
      if (p.y < -10) ps[i] = mk(false);
    });
    requestAnimationFrame(loop);
  }
  if (cx && !reduce) {
    size();
    for (var i = 0; i < 34; i++) ps.push(mk(true));
    run = true;
    loop();
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () {
      var was = run;
      run = !document.hidden;
      if (run && !was) loop();
    });
  }

  /* musik */
  var mb = $("#music"),
    au = null,
    wantPlay = false;
  function fadeTo(v, ms) {
    var from = au.volume,
      t0 = performance.now();
    (function st(n) {
      var k = Math.min(1, (n - t0) / ms);
      au.volume = from + (v - from) * k;
      if (k < 1) requestAnimationFrame(st);
    })(t0);
  }
  function playMusic() {
    var p = au.play();
    wantPlay = true;
    au.volume = 0;
    var ok = function () {
      mb.classList.add("play");
      fadeTo(0.85, 1800);
    };
    if (p && p.then)
      p.then(ok).catch(function () {
        wantPlay = false;
        mb.classList.remove("play");
      });
    else ok();
  }
  function pauseMusic() {
    wantPlay = false;
    au.pause();
    mb.classList.remove("play");
  }
  if (CONFIG.musicUrl) {
    mb.classList.add("on");
    au = new Audio(CONFIG.musicUrl);
    au.loop = true;
    au.preload = "auto";
    mb.addEventListener("click", function () {
      if (au.paused) playMusic();
      else pauseMusic();
    });
    /* jeda saat tab/aplikasi disembunyikan, lanjut saat kembali */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (!au.paused) au.pause();
      } else if (wantPlay) {
        au.play().catch(function () {});
      }
    });
  }

  /* buka pintu */
  var gate = $("#gate"),
    root = document.documentElement,
    opened = false;
  root.classList.add("locked", "js");
  function openIt() {
    if (opened) return;
    opened = true;
    if (au) playMusic();
    gate.classList.add("opening");
    var wait = reduce ? 50 : 2100;
    setTimeout(startReveal, reduce ? 0 : 1100);
    setTimeout(function () {
      gate.classList.add("done");
      root.classList.remove("locked");
      scrollTo(0, 0);
      par();
    }, wait);
  }
  $("#openBtn").addEventListener("click", openIt);
  $("#openBtn").focus({ preventScroll: true });
})();
