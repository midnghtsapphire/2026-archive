/* 2026 Archive — renders the static snapshot in data/archive.json. No network calls beyond that file. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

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
  function level(count, max) {
    if (count <= 0) return 0;
    var q = count / max;
    if (q <= 0.05) return 1;
    if (q <= 0.15) return 2;
    if (q <= 0.4) return 3;
    return 4;
  }

  function renderStats(d) {
    var t = d.totals;
    var items = [
      [fmt(t.contributions), "contributions in " + d.year, "Commits, issues, pull requests and reviews"],
      [fmt(t.activeDays) + " of " + t.daysInYear, "days with activity", "I showed up almost every day"],
      [fmt(t.longestStreak) + " days", "longest streak", t.longestStreakSpan ? longDate(t.longestStreakSpan[0]) + " to " + longDate(t.longestStreakSpan[1]) : ""],
      [fmt(t.publicReposCreatedInYear), "public repositories started", fmt(t.publicOriginalReposCreatedInYear) + " of my own, the rest forks"],
      [fmt(t.publicCommits), "commits to public repositories", "On default branches"],
      [fmt(t.pullRequests), "pull requests opened", fmt(t.issues) + " issues and " + fmt(t.reviews) + " reviews"]
    ];
    var ul = document.getElementById("stats");
    items.forEach(function (it) {
      var li = el("li");
      li.appendChild(el("span", "num", it[0]));
      li.appendChild(el("span", "label", it[1]));
      if (it[2]) li.appendChild(el("span", "sub", it[2]));
      ul.appendChild(li);
    });
  }

  function renderCalendar(d) {
    var days = d.calendar;
    var max = days.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
    var cal = document.getElementById("calendar");
    var first = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    var col = 1;
    var lastMonth = -1;
    // Month labels row.
    var labels = [];
    for (var i = 0; i < first; i++) cal.appendChild(el("div", "cell empty"));
    days.forEach(function (x, idx) {
      var date = new Date(x.date + "T00:00:00Z");
      var dow = date.getUTCDay();
      var c = el("div", "cell lvl-" + level(x.count, max));
      c.title = longDate(x.date) + ": " + fmt(x.count) + (x.count === 1 ? " contribution" : " contributions");
      c.style.gridRow = String(dow + 2);
      cal.appendChild(c);
      var weekCol = Math.floor((idx + first) / 7) + 1;
      if (date.getUTCMonth() !== lastMonth) {
        lastMonth = date.getUTCMonth();
        labels.push([weekCol, MONTHS[lastMonth]]);
      }
    });
    labels.forEach(function (l) {
      var s = el("span", "month-label", l[1]);
      s.style.gridColumn = String(l[0]) + " / span 3";
      cal.appendChild(s);
    });
    var total = days.reduce(function (s, x) { return s + x.count; }, 0);
    cal.setAttribute("aria-label", "Contribution calendar for " + d.year + ": " + fmt(total) + " contributions across " + days.length + " days. The same counts are in the table below.");

    // Legend with ranges.
    var legend = document.getElementById("legend");
    legend.appendChild(el("span", "", "Fewer"));
    ["0", "1", "2", "3", "4"].forEach(function (lv, i) {
      legend.appendChild(el("span", "cell lvl-" + i));
    });
    legend.appendChild(el("span", "", "More (darkest = busiest days)"));

    // Tables by month.
    var holder = document.getElementById("daily-tables");
    var grid = el("div", "daily-grid");
    for (var m = 1; m <= 12; m++) {
      var md = days.filter(function (x) { return Number(x.date.slice(5, 7)) === m; });
      if (!md.length) continue;
      var table = el("table");
      table.appendChild(el("caption", "", MONTHS_LONG[m - 1] + " " + d.year));
      var thead = el("thead"); var tr = el("tr");
      tr.appendChild(el("th", "", "Day")); var th = el("th", "n", "Contributions"); th.scope = "col"; tr.firstChild.scope = "col";
      tr.appendChild(th); thead.appendChild(tr); table.appendChild(thead);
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

  function renderMonths(d) {
    var chart = document.getElementById("month-chart");
    var max = d.months.reduce(function (m, x) { return Math.max(m, x.contributions, x.publicCommits); }, 1);
    var tb = document.querySelector("#month-table tbody");
    d.months.forEach(function (m) {
      var row = el("div", "month-row");
      row.appendChild(el("div", "m-name", m.name));
      var bars = el("div");
      [["bar-all", m.contributions, "all contributions"], ["bar-public", m.publicCommits, "public commits"]].forEach(function (b) {
        var line = el("div", "bar-line");
        var bar = el("div", "bar " + b[0]);
        bar.style.width = (100 * b[1] / max).toFixed(2) + "%";
        bar.setAttribute("aria-hidden", "true");
        line.appendChild(bar);
        var v = el("span", "bar-val", fmt(b[1]));
        v.setAttribute("aria-label", m.name + ": " + fmt(b[1]) + " " + b[2]);
        line.appendChild(v);
        bars.appendChild(line);
      });
      row.appendChild(bars);
      chart.appendChild(row);

      var tr = el("tr");
      var h = el("th", "", m.name); h.scope = "row"; tr.appendChild(h);
      [m.contributions, m.publicCommits, m.publicReposCreated, m.activeDays].forEach(function (v) { tr.appendChild(el("td", "n", fmt(v))); });
      tb.appendChild(tr);
    });
  }

  function renderLanguages(d) {
    var chart = document.getElementById("lang-chart");
    var list = d.primaryLanguages;
    var max = list.reduce(function (m, x) { return Math.max(m, x.repos); }, 1);
    list.forEach(function (l) {
      var row = el("div", "bar-row");
      row.appendChild(el("div", "b-name", l.name));
      var line = el("div", "bar-line");
      var bar = el("div", "bar bar-lang");
      bar.style.width = (100 * l.repos / max).toFixed(2) + "%";
      bar.setAttribute("aria-hidden", "true");
      line.appendChild(bar);
      var v = el("span", "bar-val", fmt(l.repos) + (l.repos === 1 ? " repo" : " repos"));
      line.appendChild(v);
      row.appendChild(line);
      chart.appendChild(row);
    });
    var tb = document.querySelector("#lang-table tbody");
    d.languages.forEach(function (l) {
      var tr = el("tr");
      var h = el("th", "", l.name); h.scope = "row"; tr.appendChild(h);
      tr.appendChild(el("td", "n", l.share + "%"));
      tr.appendChild(el("td", "n", fmt(l.reposPrimary)));
      tb.appendChild(tr);
    });
  }

  function renderProjects(d) {
    var ol = document.getElementById("top-projects");
    d.topProjects.forEach(function (p) {
      var li = el("li");
      var h = el("h3");
      var a = el("a", "", p.name); a.href = p.url;
      h.appendChild(a);
      li.appendChild(h);
      var c = el("p");
      c.appendChild(el("span", "count", fmt(p.commits)));
      c.appendChild(document.createTextNode(" commits in " + d.year));
      li.appendChild(c);
      if (p.note) li.appendChild(el("p", "", p.note));
      var meta = [p.language, "started " + p.created].filter(Boolean).join(" · ");
      li.appendChild(el("p", "meta", meta));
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
  }

  function renderMilestones(d) {
    var ol = document.getElementById("milestone-list");
    d.milestones.forEach(function (m) {
      var li = el("li");
      li.appendChild(el("div", "when", longDate(m.date)));
      li.appendChild(el("h3", "", m.title));
      li.appendChild(el("p", "", m.text));
      ol.appendChild(li);
    });
  }

  function fail(msg) {
    var s = document.getElementById("status");
    s.hidden = false;
    s.textContent = msg;
  }

  fetch("data/archive.json")
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      renderStats(d);
      renderCalendar(d);
      renderMonths(d);
      renderLanguages(d);
      renderProjects(d);
      renderMilestones(d);
      var g = document.getElementById("generated");
      if (d.generatedAt) g.textContent = "Snapshot saved " + d.generatedAt.slice(0, 10) + ".";
    })
    .catch(function (e) { fail("The archive data could not be loaded (" + e.message + ")."); });
})();
