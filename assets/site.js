// Sections moved to another page: send old links on.
(function () {
  var moved = {
    "the-oaklands#oinokis-the-island-of-cyclopes": "the-sea-cities.html#oinokis-the-island-of-cyclopes",
    "the-south-shore#awwadiya-the-coastal-empire": "the-red-desert.html#awwadiya-the-coastal-empire",
    "the-south-shore#toi-riathern": "the-red-desert.html#toi-riathern",
    "the-thunder-hills#the-roof-and-the-eyries": "the-roof.html",
    "the-thunder-hills#the-roof": "the-roof.html",
    "the-thunder-hills#the-eyries": "the-eyries.html",
    "the-red-desert#asla-the-city-of-the-first-pillar": "asla-the-city-of-the-first-pillar.html",
    "the-pilgrim-coast#the-ascetics-of-the-peaks": "the-pilgrim-coast.html#tasesh-the-land-of-the-ascetics"
  };
  var page = location.pathname.split("/").pop().replace(/\.html$/, "");
  var to = moved[page + location.hash];
  if (to) location.replace(to);
})();
// Menu toggle on small screens and full-text search over every page.
(function () {
  var btn = document.querySelector(".menu-btn");
  if (btn) btn.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.querySelectorAll(".sidebar a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  });

  var tb = document.querySelector(".theme-btn");
  function syncTheme() {
    var dark = document.documentElement.dataset.theme === "dark";
    if (tb) { tb.textContent = dark ? "☀" : "☾"; tb.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); }
  }
  syncTheme();
  if (tb) tb.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("verge-theme", next); } catch (e) {}
    syncTheme();
  });

  // Sidebar filter: show only entries (pages and section links) whose text matches.
  var nf = document.querySelector(".nav-filter");
  var side = document.querySelector(".sidebar");
  if (nf && side) {
    var lis = Array.prototype.slice.call(side.querySelectorAll("li"));
    var dets = Array.prototype.slice.call(side.querySelectorAll("details"));
    dets.forEach(function (d) { d.dataset.wasOpen = d.open ? "1" : ""; });
    var fnorm = function (s) { return s.toLowerCase().replace(/[’']/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    nf.addEventListener("input", function () {
      var t = fnorm(nf.value.trim());
      lis.forEach(function (li) { li.classList.remove("hit"); });
      if (!t) {
        side.classList.remove("filtering");
        dets.forEach(function (d) { d.open = !!d.dataset.wasOpen; });
        return;
      }
      side.classList.add("filtering");
      for (var i = lis.length - 1; i >= 0; i--) {
        var li = lis[i];
        if (li.classList.contains("nav-group")) continue;
        var own = li.querySelector(":scope > a, :scope > details > summary");
        var hit = own && fnorm(own.textContent).indexOf(t) >= 0;
        if (hit && li.classList.contains("nav-subgroup"))
          li.querySelectorAll("li").forEach(function (c) { c.classList.add("hit"); });
        if (!hit && li.querySelector("li.hit")) hit = true;
        if (hit) li.classList.add("hit");
      }
      dets.forEach(function (d) { d.open = !!d.parentNode.classList.contains("hit"); });
      // Keep a group heading when anything under it matched.
      var head = null, any = false;
      side.querySelectorAll(".nav-section > ul > li").forEach(function (li) {
        if (li.classList.contains("nav-group")) {
          if (head && any) head.classList.add("hit");
          head = li; any = false;
        } else if (li.classList.contains("hit")) any = true;
      });
      if (head && any) head.classList.add("hit");
    });
  }

  var data = window.SEARCH_INDEX || [];
  var q = document.getElementById("q");
  var box = document.getElementById("results");
  if (!q || !box) return;
  var active = -1;

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function norm(s) { return s.toLowerCase().replace(/[’']/g, ""); }
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }
  function snippet(text, terms) {
    var low = norm(text), at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = low.indexOf(terms[i]);
    if (at < 0) return text.slice(0, 160) + (text.length > 160 ? "…" : "");
    var start = Math.max(0, at - 60);
    return (start > 0 ? "…" : "") + text.slice(start, start + 180) + (start + 180 < text.length ? "…" : "");
  }
  function search(query) {
    var terms = norm(query).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var hits = [];
    data.forEach(function (d) {
      var h = norm(d.h), x = norm(d.x), score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], inH = h.indexOf(t) >= 0, inX = x.indexOf(t) >= 0;
        if (!inH && !inX) return;
        score += (inH ? 10 : 0) + (inX ? 1 : 0);
        if (h === t) score += 20;
        if (new RegExp("\\b" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(x)) score += 1;
      }
      if (/design-notes/.test(d.p)) score -= 0.5;
      hits.push({ d: d, s: score });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    return hits.slice(0, 30).map(function (h) { return h.d; });
  }
  function show() {
    var query = q.value.trim();
    active = -1;
    if (query.length < 2) { box.hidden = true; box.innerHTML = ""; return; }
    var terms = norm(query).split(/\s+/).filter(Boolean);
    var hits = search(query);
    if (!hits.length) {
      box.innerHTML = '<div class="r-none">Nothing found for “' + esc(query) + '”.</div>';
    } else {
      box.innerHTML = hits.map(function (d) {
        var href = d.p + (d.a ? "#" + d.a : "");
        return '<a href="' + href + '"><div class="r-title">' + highlight(d.h, terms) + '</div>' +
          '<div class="r-page">' + esc(d.t) + '</div>' +
          '<div class="r-snip">' + highlight(snippet(d.x, terms), terms) + '</div></a>';
      }).join("");
    }
    box.hidden = false;
  }
  function move(step) {
    var links = box.querySelectorAll("a");
    if (!links.length) return;
    if (active >= 0) links[active].classList.remove("active");
    active = (active + step + links.length) % links.length;
    links[active].classList.add("active");
    links[active].scrollIntoView({ block: "nearest" });
  }
  q.addEventListener("input", show);
  q.addEventListener("focus", show);
  q.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") {
      var links = box.querySelectorAll("a");
      var target = links[active >= 0 ? active : 0];
      if (target) { e.preventDefault(); window.location.href = target.getAttribute("href"); box.hidden = true; }
    } else if (e.key === "Escape") { box.hidden = true; q.blur(); }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".search")) box.hidden = true;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });
})();

// Keep the sidebar where it was when a link in it is clicked (Chief 2026-12-18).
// The clicked link's distance from the sidebar's top is remembered, and on the next page
// the sidebar is scrolled so that the same link (or the current page) sits at that spot.
(function () {
  var side = document.querySelector(".sidebar");
  if (!side) return;
  var KEY = "verge-sidebar";
  side.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var off = a.getBoundingClientRect().top - side.getBoundingClientRect().top;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ href: a.getAttribute("href"), off: off, top: side.scrollTop }));
    } catch (err) {}
  });
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch (err) {}
  if (!saved) return;
  var target = null;
  side.querySelectorAll("a").forEach(function (a) {
    if (!target && a.getAttribute("href") === saved.href) target = a;
  });
  if (!target) target = side.querySelector("li.current > a");
  if (target) {
    var now = target.getBoundingClientRect().top - side.getBoundingClientRect().top;
    side.scrollTop += now - saved.off;
  } else {
    side.scrollTop = saved.top;
  }
})();
