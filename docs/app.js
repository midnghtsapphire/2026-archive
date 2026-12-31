/* 2026 Archive, cinematic edition. Renders the static snapshot in data/archive.json.
   Motion is added only when JavaScript, GSAP and ScrollTrigger load and the visitor has not asked for reduced motion.
   Without motion, every number and chart is shown in its final state. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var motion = !reduceQuery.matches && !!window.gsap && !!window.ScrollTrigger;
  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("motion");
  }

  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function longDate(iso) {
    var p = iso.split("-");
    return MONTHS_LONG[Number(p[1]) - 1] + " " + Number(p[2]) + ", " + p[0];
  }
  function shortDate(iso) {
    var p = iso.split("-");
    return MONTHS_LONG[Number(p[1]) - 1] + " " + Number(p[2]);
  }
  function level(count, max) {
    if (count <= 0) return 0;
    var q = count / max;
    if (q <= 0.05) return 1;
    if (q <= 0.15) return 2;
    if (q <= 0.4) return 3;
    return 4;
  }

  /* Count-up helper. The final value is always the accessible text. */
  function countUp(node, to, opts) {
    opts = opts || {};
    node.textContent = fmt(to) + (opts.suffix || "");
    if (!motion) return null;
    var state = { v: 0 };
    node.textContent = "0" + (opts.suffix || "");
    return { state: state, node: node, to: to, suffix: opts.suffix || "" };
  }
  function playCount(c, duration, delay) {
    if (!c) return;
    gsap.to(c.state, {
      v: c.to, duration: duration || 1.8, delay: delay || 0, ease: "power2.out",
      onUpdate: function () { c.node.textContent = fmt(Math.round(c.state.v)) + c.suffix; },
      onComplete: function () { c.node.textContent = fmt(c.to) + c.suffix; }
    });
  }
  function scrollCount(c, trigger) {
    if (!c) return;
    c.node.textContent = fmt(c.to) + c.suffix;
    ScrollTrigger.create({ trigger: trigger, start: "top 75%", once: true, onEnter: function () { playCount(c, 1.6); } });
  }

  /* ---------- Hero ---------- */
  function renderHero(d) {
    var t = d.totals;
    var items = [
      [t.contributions, "", "contributions"],
      [t.activeDays, "", "active days of " + t.daysInYear],
      [t.longestStreak, "", "day longest streak"],
      [t.publicReposCreatedInYear, "", "public repos started"]
    ];
    var ul = document.getElementById("hero-stats");
    var counters = [];
    items.forEach(function (it) {
      var li = el("li");
      var num = el("span", "num");
      counters.push(countUp(num, it[0]));
      li.appendChild(num);
      li.appendChild(el("span", "label", it[2]));
      ul.appendChild(li);
    });
    if (!motion) return;
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(".hero-eyebrow", { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: .6 })
      .fromTo(".year-digits span", { opacity: 0, y: 120, rotateX: -80, scale: .6 },
        { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.1, stagger: .14, ease: "back.out(1.6)" }, "-=.2")
      .fromTo(".hero-sub", { opacity: 0, letterSpacing: "1em" }, { opacity: 1, letterSpacing: window.innerWidth < 560 ? ".18em" : ".3em", duration: .9 }, "-=.4")
      .fromTo(".hero-lede", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6 }, "-=.4")
      .fromTo(".hero-stats li", { opacity: 0, y: 40, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .6, stagger: .1 }, "-=.3")
      .add(function () { counters.forEach(function (c, i) { playCount(c, 1.8, i * .12); }); }, "-=.5")
      .fromTo(".hero .nav-list", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .5 }, "-=.2")
      .fromTo(".scroll-cue", { opacity: 0 }, { opacity: 1, duration: .5 }, "-=.2");
    // Parallax: hero content drifts up and fades slightly as you scroll away.
    gsap.to(".hero-inner", {
      yPercent: -18, opacity: .25, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero .mesh", {
      yPercent: 20, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* ---------- Seasons ---------- */
  var SEASONS = [
    { key: "s-winter", name: "Winter", months: [1, 2, 3], range: "January to March",
      story: "The year starts quietly, then February explodes: more public repositories were started that month than in any other." },
    { key: "s-spring", name: "Spring", months: [4, 5, 6], range: "April to June",
      story: "April brings the busiest single day of the year, and in June the longest streak begins." },
    { key: "s-summer", name: "Summer", months: [7, 8, 9], range: "July to September",
      story: "July is the busiest month of 2026, and the long streak runs all the way to late August." },
    { key: "s-autumn", name: "Autumn", months: [10, 11, 12], range: "October to December",
      story: "A strong finish: November surges, the Linear A research goes public, and December brings a run of contest builds." }
  ];

  function renderSeasons(d) {
    var holder = document.getElementById("season-list");
    SEASONS.forEach(function (s, idx) {
      var ms = d.months.filter(function (m) { return s.months.indexOf(Number(m.month.slice(5, 7))) !== -1; });
      var contrib = ms.reduce(function (a, m) { return a + m.contributions; }, 0);
      var pub = ms.reduce(function (a, m) { return a + m.publicCommits; }, 0);
      var repos = ms.reduce(function (a, m) { return a + m.publicReposCreated; }, 0);
      var active = ms.reduce(function (a, m) { return a + m.activeDays; }, 0);

      var sec = el("article", "season " + s.key);
      sec.setAttribute("aria-labelledby", "season-" + idx);
      var pin = el("div", "season-pin");
      var word = el("div", "season-bg-word", s.name);
      word.setAttribute("aria-hidden", "true");
      pin.appendChild(word);
      var grid = el("div", "season-grid wrap");
      var left = el("div", "season-text");
      left.appendChild(el("p", "season-kicker", "Season " + (idx + 1) + " of 4"));
      var h = el("h3", "", s.name); h.id = "season-" + idx;
      left.appendChild(h);
      left.appendChild(el("p", "season-range", s.range + " " + d.year));
      left.appendChild(el("p", "season-story", s.story));
      grid.appendChild(left);
      var ul = el("ul", "season-stats");
      var counters = [];
      [[contrib, "contributions"], [pub, "commits to public repositories"], [repos, "public repositories started"], [active, "active days"]].forEach(function (it) {
        var li = el("li");
        var num = el("span", "num");
        counters.push({ c: countUp(num, it[0]), li: li });
        li.appendChild(num);
        li.appendChild(el("span", "label", it[1]));
        ul.appendChild(li);
      });
      grid.appendChild(ul);
      pin.appendChild(grid);
      sec.appendChild(pin);
      holder.appendChild(sec);

      if (motion) {
        // Pin the season while its numbers and title animate in.
        // Pin the season for a short stretch; the text itself stays fully visible the whole time.
        ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=70%", pin: pin, anticipatePin: 1 });
        gsap.fromTo(word, { xPercent: 18 }, { xPercent: -6, ease: "none",
          scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(left.children, { y: 40, opacity: 0, duration: .8, stagger: .1, ease: "power3.out",
          scrollTrigger: { trigger: sec, start: "top 70%", once: true } });
        gsap.from(ul.children, { y: 50, opacity: 0, scale: .95, duration: .7, stagger: .12, ease: "power3.out",
          scrollTrigger: { trigger: sec, start: "top 70%", once: true } });
        counters.forEach(function (x) { scrollCount(x.c, sec); });
      }
    });
  }

  /* ---------- Timeline heatmap ---------- */
  function renderCalendar(d) {
    var days = d.calendar;
    var max = days.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
    var cal = document.getElementById("calendar");
    var first = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    var lastMonth = -1;
    var labels = [];
    var cells = [];
    for (var i = 0; i < first; i++) cal.appendChild(el("div", "cell empty"));
    days.forEach(function (x, idx) {
      var date = new Date(x.date + "T00:00:00Z");
      var c = el("div", "cell lvl-" + level(x.count, max));
      c.title = longDate(x.date) + ": " + fmt(x.count) + (x.count === 1 ? " contribution" : " contributions");
      c.style.gridRow = String(date.getUTCDay() + 2);
      cal.appendChild(c);
      cells.push(c);
      if (date.getUTCMonth() !== lastMonth) {
        lastMonth = date.getUTCMonth();
        labels.push([Math.floor((idx + first) / 7) + 1, MONTHS[lastMonth]]);
      }
    });
    labels.forEach(function (l) {
      var s = el("span", "month-label", l[1]);
      s.style.gridColumn = String(l[0]) + " / span 3";
      cal.appendChild(s);
    });
    var total = days.reduce(function (s, x) { return s + x.count; }, 0);
    cal.setAttribute("aria-label", "Contribution calendar for " + d.year + ": " + fmt(total) + " contributions across " + days.length + " days. The same counts are in the table below.");

    var section = document.getElementById("timeline");
    var readoutDate = document.getElementById("day-date");
    var readoutCount = document.getElementById("day-count");
    readoutDate.textContent = "December 31";
    readoutCount.textContent = fmt(total) + " contributions in the year";

    if (motion) {
      readoutDate.textContent = shortDate(days[0].date);
      readoutCount.textContent = "Scroll to fill the year";
      cells.forEach(function (c) { c.classList.add("pending"); });
      var shown = 0;
      var pin = section.querySelector(".timeline-pin");
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=160%",
        pin: pin,
        scrub: .4,
        anticipatePin: 1,
        onUpdate: function (self) {
          var target = Math.round(self.progress * cells.length);
          if (target === shown) return;
          if (target > shown) {
            for (var i = shown; i < target; i++) cells[i].classList.remove("pending");
          } else {
            for (var j = target; j < shown; j++) cells[j].classList.add("pending");
          }
          shown = target;
          if (target <= 0) {
            readoutDate.textContent = shortDate(days[0].date);
            readoutCount.textContent = "0 days shown";
          } else if (target >= cells.length) {
            readoutDate.textContent = "December 31";
            readoutCount.textContent = fmt(total) + " contributions in the year";
          } else {
            var day = days[target - 1];
            var running = 0;
            for (var k = 0; k < target; k++) running += days[k].count;
            readoutDate.textContent = shortDate(day.date);
            readoutCount.textContent = fmt(day.count) + (day.count === 1 ? " contribution that day · " : " contributions that day · ") + fmt(running) + " so far";
          }
        }
      });
    }

    var holder = document.getElementById("daily-tables");
    var grid = el("div", "daily-grid");
    for (var m = 1; m <= 12; m++) {
      var md = days.filter(function (x) { return Number(x.date.slice(5, 7)) === m; });
      if (!md.length) continue;
      var table = el("table");
      table.appendChild(el("caption", "", MONTHS_LONG[m - 1] + " " + d.year));
      var thead = el("thead"); var tr = el("tr");
      var th1 = el("th", "", "Day"); th1.scope = "col"; tr.appendChild(th1);
      var th2 = el("th", "n", "Contributions"); th2.scope = "col"; tr.appendChild(th2);
      thead.appendChild(tr); table.appendChild(thead);
      var tb = el("tbody");
      md.forEach(function (x) {
        var r = el("tr");
        var h = el("th", "", String(Number(x.date.slice(8, 10)))); h.scope = "row";
        r.appendChild(h);
        r.appendChild(el("td", "n", fmt(x.count)));
        tb.appendChild(r);
      });
      table.appendChild(tb);
      grid.appendChild(table);
    }
    holder.appendChild(grid);
  }

  /* ---------- Months ---------- */
  function renderMonths(d) {
    var chart = document.getElementById("month-chart");
    var max = d.months.reduce(function (m, x) { return Math.max(m, x.contributions, x.publicCommits); }, 1);
    var tb = document.querySelector("#month-table tbody");
    var bars = [];
    d.months.forEach(function (m) {
      var row = el("div", "month-row");
      row.appendChild(el("div", "m-name", m.name));
      var wrap = el("div");
      [["bar-all", m.contributions, "all contributions"], ["bar-public", m.publicCommits, "public commits"]].forEach(function (b) {
        var line = el("div", "bar-line");
        var bar = el("div", "bar " + b[0]);
        bar.style.width = (100 * b[1] / max).toFixed(2) + "%";
        bar.setAttribute("aria-hidden", "true");
        bars.push(bar);
        line.appendChild(bar);
        var v = el("span", "bar-val", fmt(b[1]));
        v.setAttribute("aria-label", m.name + ": " + fmt(b[1]) + " " + b[2]);
        line.appendChild(v);
        wrap.appendChild(line);
      });
      row.appendChild(wrap);
      chart.appendChild(row);

      var tr = el("tr");
      var h = el("th", "", m.name); h.scope = "row"; tr.appendChild(h);
      [m.contributions, m.publicCommits, m.publicReposCreated, m.activeDays].forEach(function (v) { tr.appendChild(el("td", "n", fmt(v))); });
      tb.appendChild(tr);
    });
    if (motion) {
      gsap.from(bars, {
        scaleX: 0, duration: 1.1, ease: "power3.out", stagger: .06,
        scrollTrigger: { trigger: chart, start: "top 80%", once: true }
      });
      gsap.from("#month-chart .bar-val", {
        opacity: 0, x: -10, duration: .6, stagger: .06, delay: .3,
        scrollTrigger: { trigger: chart, start: "top 80%", once: true }
      });
    }
  }

  /* ---------- Languages ---------- */
  var LANG_COLORS = ["#bfe0ff", "#ffd1ea", "#fff1a8", "#c9f7dc", "#e4d9ff", "#ffd9c2"];
  function renderLanguages(d) {
    var list = d.primaryLanguages;
    var ol = document.getElementById("lang-list");
    list.forEach(function (l, i) {
      var li = el("li");
      var dot = el("span", "dot"); dot.style.background = LANG_COLORS[i % LANG_COLORS.length]; dot.setAttribute("aria-hidden", "true");
      li.appendChild(dot);
      li.appendChild(document.createTextNode(l.name + ": " + fmt(l.repos) + (l.repos === 1 ? " repository" : " repositories")));
      ol.appendChild(li);
    });

    var orbit = document.getElementById("orbit");
    orbit.appendChild(el("div", "orbit-ring"));
    var core = el("div", "orbit-core", d.year);
    orbit.appendChild(core);
    var rotor = el("div", "orbit-rotor");
    var max = list.reduce(function (m, x) { return Math.max(m, x.repos); }, 1);
    var n = list.length;
    list.forEach(function (l, i) {
      var angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      var radius = 38; // percent of orbit size
      var size = 18 + 16 * Math.sqrt(l.repos / max); // percent
      var b = el("div", "bubble");
      var inner = el("div", "bubble-inner");
      inner.appendChild(document.createTextNode(l.name));
      inner.appendChild(el("small", "", fmt(l.repos)));
      b.appendChild(inner);
      b.style.width = size + "%";
      b.style.aspectRatio = "1";
      b.style.background = LANG_COLORS[i % LANG_COLORS.length];
      b.style.fontSize = size > 26 ? "1rem" : ".85rem";
      b.style.transform = "translate(-50%, -50%) translate(" + (Math.cos(angle) * radius) + "cqw, " + (Math.sin(angle) * radius) + "cqw)";
      rotor.appendChild(b);
    });
    orbit.appendChild(rotor);

    var tb = document.querySelector("#lang-table tbody");
    d.languages.forEach(function (l) {
      var tr = el("tr");
      var h = el("th", "", l.name); h.scope = "row"; tr.appendChild(h);
      tr.appendChild(el("td", "n", l.share + "%"));
      tr.appendChild(el("td", "n", fmt(l.reposPrimary)));
      tb.appendChild(tr);
    });
    if (motion) {
      gsap.from("#orbit .bubble", {
        scale: 0, opacity: 0, duration: .8, stagger: .1, ease: "back.out(1.8)",
        scrollTrigger: { trigger: orbit, start: "top 80%", once: true }
      });
      gsap.from(".orbit-core", { scale: 0, duration: .8, ease: "back.out(1.6)", scrollTrigger: { trigger: orbit, start: "top 80%", once: true } });
    }
  }

  /* ---------- Projects ---------- */
  function renderProjects(d) {
    var ol = document.getElementById("top-projects");
    d.topProjects.forEach(function (p, i) {
      var li = el("li");
      li.appendChild(el("div", "rank", String(i + 1).padStart(2, "0")));
      var h = el("h3");
      var a = el("a", "", p.name); a.href = p.url;
      h.appendChild(a);
      li.appendChild(h);
      var c = el("p", "count");
      var b = el("b", "", fmt(p.commits));
      c.appendChild(b);
      c.appendChild(document.createTextNode(" commits in " + d.year));
      li.appendChild(c);
      if (p.note) li.appendChild(el("p", "", p.note));
      li.appendChild(el("p", "meta", [p.language, "started " + p.created].filter(Boolean).join(" · ")));
      ol.appendChild(li);
    });
    var tb = document.querySelector("#all-projects tbody");
    d.projectsStarted.forEach(function (p) {
      var tr = el("tr");
      tr.appendChild(el("td", "", p.created));
      var td = el("td"); var a = el("a", "", p.name); a.href = p.url; td.appendChild(a); tr.appendChild(td);
      tr.appendChild(el("td", "", p.language || "Not detected"));
      tr.appendChild(el("td", "n", fmt(p.commits)));
      tb.appendChild(tr);
    });
    document.querySelector("#all-projects caption").textContent =
      "Original public repositories started in " + d.year + " (" + d.projectsStarted.length + "), in date order";

    if (motion) {
      gsap.fromTo("#top-projects li", { y: 60, opacity: 0, rotateX: -12 }, { y: 0, opacity: 1, rotateX: 0, duration: .8, stagger: .08, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: "#top-projects", start: "top 85%", once: true }
      });
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        Array.prototype.forEach.call(ol.children, function (card) {
          card.addEventListener("pointermove", function (e) {
            var r = card.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - .5;
            var py = (e.clientY - r.top) / r.height - .5;
            gsap.to(card, { rotateY: px * 12, rotateX: -py * 12, y: -6, duration: .3, ease: "power2.out", transformPerspective: 900 });
          });
          card.addEventListener("pointerleave", function () {
            gsap.to(card, { rotateY: 0, rotateX: 0, y: 0, duration: .5, ease: "power2.out" });
          });
        });
      }
    }
  }

  /* ---------- Milestones ---------- */
  function renderMilestones(d) {
    var ol = document.getElementById("milestone-list");
    d.milestones.forEach(function (m) {
      var li = el("li");
      li.appendChild(el("div", "when", longDate(m.date)));
      li.appendChild(el("h3", "", m.title));
      li.appendChild(el("p", "", m.text));
      ol.appendChild(li);
    });
    if (motion) {
      gsap.from("#milestone-list li", {
        x: -40, opacity: 0, duration: .7, stagger: .12, ease: "power3.out",
        scrollTrigger: { trigger: "#milestone-list", start: "top 85%", once: true }
      });
    }
  }

  /* ---------- Finale ---------- */
  function renderFinale() {
    if (!motion) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: ".finale", start: "top 70%", once: true } });
    tl.from(".finale-year span", { opacity: 0, y: 140, scale: .5, rotate: -8, duration: 1, stagger: .15, ease: "back.out(1.6)" })
      .from(".finale h2", { opacity: 0, y: 30, duration: .7 }, "-=.3")
      .from(".finale-copy", { opacity: 0, y: 20, duration: .6 }, "-=.4")
      .from(".finale-links .btn", { opacity: 0, y: 20, scale: .9, duration: .5, stagger: .12 }, "-=.3");
    gsap.from(".finale .mesh", { scale: .8, ease: "none", scrollTrigger: { trigger: ".finale", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  /* ---------- Progress bar and particles ---------- */
  function progressBar() {
    var bar = document.getElementById("progress-bar");
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)).toFixed(4) + ")";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function particles() {
    if (!motion) return;
    var canvas = document.getElementById("particles");
    var ctx = canvas.getContext("2d");
    var colors = ["#0b3d91", "#9d174d", "#9a3412", "#0f5f3a"];
    var parts = [];
    var running = true;
    function size() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return r;
    }
    var rect = size();
    var count = window.innerWidth < 600 ? 26 : 55;
    for (var i = 0; i < count; i++) {
      parts.push({ x: Math.random() * rect.width, y: Math.random() * rect.height, r: 2 + Math.random() * 4,
        vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, c: colors[i % colors.length], a: .25 + Math.random() * .35 });
    }
    function frame() {
      if (!running) return;
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(frame); }
        if (!vis) running = false;
      }).observe(canvas);
    }
  }

  function fail(msg) {
    var s = document.getElementById("status");
    s.hidden = false;
    s.textContent = msg;
  }

  fetch("data/archive.json")
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      renderHero(d);
      renderSeasons(d);
      renderCalendar(d);
      renderMonths(d);
      renderLanguages(d);
      renderProjects(d);
      renderMilestones(d);
      renderFinale();
      progressBar();
      particles();
      var g = document.getElementById("generated");
      if (d.generatedAt) g.textContent = "Snapshot saved " + d.generatedAt.slice(0, 10) + ".";
      if (motion) ScrollTrigger.refresh();
    })
    .catch(function (e) { fail("The archive data could not be loaded (" + e.message + ")."); });
})();
