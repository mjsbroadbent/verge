/* The zoomable map of Verge. Data comes from map-data.js, made from the map file by build_webmap.py. */
(function () {
  'use strict';
  var D = window.VMAP, P = D.places;
  var BASE = window.VMAP_BASE || '';            // where the setting pages are; empty on the site itself
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = function () { return innerWidth <= 640; };

  // Each kind of name shows from one closeness (screen pixels per map unit) to another.
  var SHOW = { land: [0, 1.75], capital: [0, 99], nation: [.74, 99], feature: [.74, 99], city: [.74, 99], verge: [.88, 99],
    hub: [1.05, 99], vergeplace: [1.05, 99], town: [1.4, 99], fort: [1.4, 99], recourse: [1.4, 99], site: [1.4, 99], village: [1.4, 99], camp: [1.4, 99],
    ocean: [0, 99], lake: [1.18, 99], range: [1.18, 99], water: [1.4, 99],
    // lines that come with closeness: the great roads and sea lanes are there from the start
    byroad: [.7, 99], barge: [.7, 99], path: [1.18, 99], villagepath: [2.35, 99] };
  // The smallest places (p.m) come later, are found after the others in a search, and are looked at from closer by.
  var LATER = { town: [1.6, 99], recourse: [1.6, 99], hub: [1.6, 99], fort: [2, 99], site: [2, 99], camp: [2, 99], village: [2.35, 99] };
  var GROUPS = [['Nations and peoples', ['nation']], ['Cities', ['capital', 'city']], ['Towns and forts', ['town', 'fort']],
    ['Hubs and recourses', ['hub', 'recourse']], ['Ruins and sites', ['site']], ['Verges', ['verge', 'vergeplace']]];
  if ((D.routes || []).length) GROUPS.push(['Roads', ['road', 'track', 'byroad', 'path', 'villagepath']], ['Sea lanes', ['sea', 'barge', 'risk']]);
  if (P.some(function (p) { return p.k === 'village'; })) GROUPS.push(['Villages and camps, close up', ['village', 'camp', 'villagepath']]);
  if (P.some(function (p) { return p.k === 'water'; })) GROUPS.push(['Rivers and ranges', ['water', 'range', 'lake']]);
  var hiddenKinds = {};

  function nice(n) {
    if (n === n.toUpperCase() && n.length > 3) n = n.toLowerCase().replace(/(^|[\s-])\S/g, function (c) { return c.toUpperCase(); }).replace(/ (Of|Under) /g, function (c) { return c.toLowerCase(); }).replace(/ Under The /i, ' Under the ');
    return n.charAt(0).toUpperCase() + n.slice(1);
  }
  P.forEach(function (p) { p.t = nice(p.n); });
  function where(p) { return p.w ? ' in ' + p.w.replace(/(^|, )The /g, '$1the ') : ''; }

  // ---------- map ----------
  // Places keep the map file's own numbers. The sheet may start above and left of zero (D.y is its
  // top, D.x its left edge), so the pixel grid is moved to start there and the first tile is always 0-0.
  var top = D.y || 0, left = D.x || 0, bounds = L.latLngBounds([-top - D.h, left], [-top, left + D.w]);
  var crs = L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(1, -left, -1, -top) });
  var hiDpi = devicePixelRatio > 1.4;
  var map = L.map('map', { crs: crs, minZoom: -2.5, maxZoom: 2.75, zoomSnap: .25, zoomDelta: .75, wheelPxPerZoomLevel: 90,
    zoomControl: false, attributionControl: false, maxBounds: bounds.pad(.25), maxBoundsViscosity: .8, renderer: L.svg({ padding: .4 }) });
  // A phone starts on the Inner Sea; a wide screen starts on the whole world.
  var fit = map.getBoundsZoom(bounds);
  map.setMinZoom(Math.min(fit, 0));
  if (phone()) map.setView([-760, 1200], Math.max(map.getBoundsZoom(bounds, true), -1.25));
  else map.setView(bounds.getCenter(), fit);
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  var tilePx = hiDpi ? 512 : 1024;
  document.documentElement.style.setProperty('--tile', tilePx + 'px');
  // Two pictures of the same map: the nations' colours, or the colours of the ground (the Terrain button).
  var page = document.documentElement, bare = page.classList.contains('terrain'), rim;
  var Tiles = L.TileLayer.extend({
    initialize: function (u, o) { this.of = bare ? 'terrain/' : 'tiles/'; L.TileLayer.prototype.initialize.call(this, u, o); },
    getTileUrl: function (c) { return 'map/' + this.of + (c.z + (hiDpi ? 2 : 1)) + '/' + c.x + '-' + c.y + '.webp'; }
  });
  function sheet() { return new Tiles('', { tileSize: tilePx, minZoom: -3, maxZoom: 3, minNativeZoom: hiDpi ? -2 : -1, maxNativeZoom: hiDpi ? 1 : 2, bounds: bounds, keepBuffer: 1 }).addTo(map); }
  var tiles = [sheet()], coat = 1;
  // The paper carries on past the map's edge and thins out, so there is no straight cut.
  if (D.edge) {
    map.createPane('edge').style.zIndex = 250; map.getPane('edge').style.pointerEvents = 'none';
    rim = L.imageOverlay(bare ? 'map/edge-terrain.webp' : 'map/edge.webp', [[-top - D.h - D.edge, left - D.edge], [D.edge - top, left + D.w + D.edge]], { pane: 'edge', interactive: false }).addTo(map);
  }

  // The ring round a chosen place lies under the names, so it never covers a letter.
  map.createPane('ring').style.zIndex = 350; map.getPane('ring').style.pointerEvents = 'none';

  // ---------- names and nation shapes, in one drawing that moves with the map ----------
  var renderer = map.getRenderer(L.rectangle(bounds)).addTo(map);
  var NS = 'http://www.w3.org/2000/svg', root = document.createElementNS(NS, 'g');
  root.setAttribute('class', 'names');
  // Roads and sea lanes lie between the two: a light edge, the line itself, and a wide unseen line that takes the click.
  var KINDS = Object.keys(D.looks || {}), ROUTE = /^(road|track|byroad|path|sea|barge|risk)$/;
  // A line with no name (r.i below zero) has no card, so it takes no click.
  function lines(k, cls) { return '<g class="' + cls + ' r-' + k + '">' + D.routes.filter(function (r) { return r.k === k && (cls !== 'rh' || r.i >= 0); }).map(function (r) { return '<path data-i="' + r.i + '" d="' + r.d + '"/>'; }).join('') + '</g>'; }
  var ways = KINDS.map(function (k) { return lines(k, 're'); }).join('') + KINDS.map(function (k) { return lines(k, 'rl'); }).join('') + KINDS.map(function (k) { return lines(k, 'rh'); }).join('');
  root.innerHTML = window.VMAP_SHAPES + '<g class="ways">' + ways + '</g>' + window.VMAP_LABELS;
  renderer._container.appendChild(root);
  var labels = [].slice.call(root.querySelectorAll('.lb')), areas = [].slice.call(root.querySelectorAll('.ar'));
  // data-from on a mark: it shows later than its kind does (the smaller cities and hubs).
  labels.forEach(function (g) { g._k = /k-(\w+)/.exec(g.getAttribute('class'))[1]; g._r = g.dataset.from ? [+g.dataset.from, 99] : g.classList.contains('sm') ? LATER[g._k] : SHOW[g._k]; });
  var scale = function () { return Math.pow(2, map.getZoom()); };

  function place() {
    var o = map.latLngToLayerPoint([0, 0]), s = scale();
    root.setAttribute('transform', 'translate(' + o.x + ' ' + o.y + ') scale(' + s + ')');
    // Names grow more slowly than the land does.
    root.style.setProperty('--k', s < 1 ? Math.pow(s, -.4) : Math.pow(s, -.8));
    root.style.setProperty('--kl', s < .45 ? .45 / s : 1);
    root.classList.toggle('near', s >= 1);
    // Lines grow more slowly than the land too, so they can be seen from far out and stay thin close up.
    var t = s < 1 ? Math.pow(s, -.6) : Math.pow(s, -.5);
    KINDS.forEach(function (k) {
      var v = D.looks[k], e = root.querySelector('.re.r-' + k), l = root.querySelector('.rl.r-' + k), h = root.querySelector('.rh.r-' + k);
      e.setAttribute('stroke-width', v.e * t); l.setAttribute('stroke-width', v.w * t); h.setAttribute('stroke-width', 14 / s);
      l.setAttribute('stroke', v.c); l.setAttribute('stroke-linecap', v.cap);
      if (v.d.length) l.setAttribute('stroke-dasharray', v.d.map(function (n) { return n * t; }).join(' '));
      var far = SHOW[k] && s < SHOW[k][0], gone = hiddenKinds[k] ? 'none' : '';
      [e, l, h].forEach(function (g) { g.style.display = gone; g.classList.toggle('far', !!far); });
      if (!v.e) e.style.display = 'none';
    });
    labels.forEach(function (g) {
      // A chosen name stays on show, but the smallest ones still go when the map is drawn back; the ring marks the spot.
      var r = g._r, on = +g.dataset.i === sel && !(P[sel].m && s < r[0]);
      g.classList.toggle('off', !on && (hiddenKinds[g._k] || s < r[0] || s >= r[1]));
    });
  }
  map.on('zoomend viewreset', place);

  // ---------- choosing a place ----------
  var sel = -1, pin = null, card = $('card');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function fill(p) {
    card.textContent = '';
    var row = el('div', 'row'), box = el('div', 'in');
    if (p.p) { var im = el('img'); im.src = (window.VMAP_PICS || {})[p.p] || p.p; im.alt = ''; im.onerror = function () { im.remove(); }; row.appendChild(im); }
    box.appendChild(el('h1', '', p.t));
    box.appendChild(el('p', 'what', D.kinds[p.k] + where(p)));
    if (p.u) box.appendChild(el('p', 'what', p.u === 1 ? 'One person' : (p.c ? 'City of about ' : 'About ') + p.u.toLocaleString('en') + ' people'));
    if (p.b) box.appendChild(el('p', 'say', p.b));
    if (window.VMAP_TRIP && window.VMAP_TRIP.takes(p)) box.appendChild(window.VMAP_TRIP.buttons(P.indexOf(p)));
    p.l.forEach(function (l, i) {
      var a = el('a', i ? '' : 'go', i ? l[0] : (p.f ? 'Found under ' : 'Read: ') + l[0]);
      a.href = BASE + l[1];
      if (!i) return box.appendChild(a);
      if (i === 1) { box.appendChild(el('h2', '', 'Also')); box.appendChild(el('ul')); }
      var li = el('li'); li.appendChild(a); box.lastChild.appendChild(li);
    });
    row.appendChild(box); card.appendChild(row);
    var x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = function () { choose(-1); $('map').focus(); };
    card.appendChild(x); card.scrollTop = 0; card.hidden = false;
  }

  function choose(i, move) {
    sel = i;
    root.querySelectorAll('.on').forEach(function (e) { e.classList.remove('on'); });
    if (pin) { pin.remove(); pin = null; }
    document.body.classList.toggle('carded', i >= 0);
    var p = P[i];
    if (!p) { card.hidden = true; place(); return setHash(''); }
    root.querySelectorAll('[data-i="' + i + '"]').forEach(function (e) { e.classList.add('on'); });
    fill(p); place(); setHash(p.s);
    var area = ROUTE.test(p.k) || /^(land|nation|verge|feature|water|range|lake|ocean)$/.test(p.k);
    if (!area) pin = L.marker([-p.y, p.x], { pane: 'ring', icon: L.divIcon({ className: p.m ? 'pin small' : 'pin', iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(map);
    if (move) go(p, i, area); else reveal(p);
  }

  function pads() { if (window.VMAP_TRIP && window.VMAP_TRIP.open()) return window.VMAP_TRIP.pads(sel >= 0); return phone() ? { paddingTopLeft: [20, 70], paddingBottomRight: [20, innerHeight * .46 + 10] } : { paddingTopLeft: [372, 40], paddingBottomRight: [70, 40] }; }
  function go(p, i, area) {
    var o = pads(), b, a = areas.filter(function (e) { return +e.dataset.i === i; });
    if (ROUTE.test(p.k)) a = [].slice.call(root.querySelectorAll('.rh [data-i="' + i + '"]'));
    if (a.length) {
      b = L.latLngBounds([]);
      a.forEach(function (e) { var r = e.getBBox(); b.extend([-r.y, r.x]).extend([-r.y - r.height, r.x + r.width]); });
    } else { var m = p.k === 'land' ? 330 : p.m ? 40 : area ? 170 : 150; b = L.latLngBounds([-p.y - m, p.x - m], [-p.y + m, p.x + m]); }
    o.maxZoom = Math.max(p.m ? 1.5 : 1, Math.min(map.getZoom(), 2));
    if (p.k === 'land') o.maxZoom = .5;
    if (still) o.animate = false; else o.duration = .9;
    map[still ? 'fitBounds' : 'flyToBounds'](b, o);
  }
  // A clicked place stays put unless the card covers it.
  function reveal(p) {
    var o = pads();
    map.panInside([-p.y, p.x], { paddingTopLeft: o.paddingTopLeft, paddingBottomRight: o.paddingBottomRight, animate: !still });
  }

  map.on('click', function (e) {
    if (window.VMAP_BUSY) return;              // the notes tools are using the click
    var t = e.originalEvent.target, h = t.closest && t.closest('[data-i]');
    if (window.VMAP_TRIP && window.VMAP_TRIP.pick(h ? +h.dataset.i : -1, e.latlng)) return;      // choosing where a journey starts or ends
    if (document.activeElement === $('mq')) $('mq').blur();
    choose(h ? +h.dataset.i : -1);
  });

  // ---------- address: map.html#pergos opens at Pergos ----------
  var own = '';
  function setHash(s) { s = window.VMAP_TRIP && window.VMAP_TRIP.hash() || s; own = s; try { history.replaceState(null, '', s ? '#' + s : location.pathname + location.search); } catch (e) {} }
  function fromHash() {
    var s = decodeURIComponent(location.hash.slice(1)), i = -1;
    if (!s || s === own) return false;
    P.forEach(function (p, n) { if (p.s === s) i = n; });
    if (i < 0) P.forEach(function (p, n) { if (i < 0 && !p.f && p.l[0] && p.l[0][1].replace('.html', '') === s) i = n; });
    if (i >= 0) choose(i, true);
    return i >= 0;
  }
  addEventListener('hashchange', fromHash);

  // ---------- search ----------
  var q = $('mq'), hits = $('hits'), found = [], cur = 0;
  function plain(s) { return s.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase(); }
  P.forEach(function (p) { p.q = plain(p.t).replace(/^the /, ''); p.q2 = plain(p.l.map(function (l) { return l[0]; }).join(' ')); });
  // The places a few letters could mean, best first. only: a test a place has to pass.
  function seek(text, only) {
    var s = plain(text.trim()).replace(/^the (?=.)/, '');
    if (!s) return null;
    return P.map(function (p, i) {
      if (only && !only(p)) return [9, i];
      var r = p.q.indexOf(s) === 0 ? 0 : (' ' + p.q).indexOf(' ' + s) >= 0 ? 1 : p.q.indexOf(s) >= 0 ? 2 : s.length > 2 && !p.f && (' ' + p.q2).indexOf(' ' + s) >= 0 ? 3 : 9;
      return [r < 9 && p.m ? r + .5 : r, i];
    }).filter(function (r) { return r[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || P[a[1]].q.length - P[b[1]].q.length; }).slice(0, 12);
  }
  function look() {
    found = seek(q.value); if (!found) { found = []; return shut(); }
    cur = 0; hits.textContent = '';
    found.forEach(function (r, n) {
      var p = P[r[1]], li = el('li'); li.setAttribute('role', 'option'); li.id = 'hit' + n;
      li.appendChild(el('b', '', p.t)); li.appendChild(el('span', '', D.kinds[p.k] + where(p)));
      li.onmousedown = function (e) { e.preventDefault(); take(n); };
      hits.appendChild(li);
    });
    if (!found.length) hits.appendChild(el('li', 'none', 'Nothing on the map has that name.'));
    hits.hidden = false; q.setAttribute('aria-expanded', 'true'); mark();
  }
  function mark() {
    [].forEach.call(hits.children, function (li, n) { li.setAttribute('aria-selected', n === cur && found.length ? 'true' : 'false'); if (n === cur) li.scrollIntoView({ block: 'nearest' }); });
    if (found.length) q.setAttribute('aria-activedescendant', 'hit' + cur); else q.removeAttribute('aria-activedescendant');
  }
  function shut() { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
  function take(n) { if (!found[n]) return; var i = found[n][1]; q.value = P[i].t; shut(); q.blur(); choose(i, true); }
  q.addEventListener('input', look); q.addEventListener('focus', function () { q.select(); });
  q.addEventListener('blur', shut);
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; mark(); } }
    else if (e.key === 'Enter') { if (hits.hidden) look(); take(cur); }
    else if (e.key === 'Escape') { shut(); q.blur(); e.stopPropagation(); }
  });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sel >= 0) choose(-1);
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });

  // ---------- key ----------
  GROUPS.forEach(function (g, n) {
    var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = true; c.id = 'show' + n;
    g.box = c;
    c.onchange = function () { hiddenKinds = {}; GROUPS.forEach(function (h) { if (!h.box.checked) h[1].forEach(function (k) { hiddenKinds[k] = true; }); }); place(); };
    l.appendChild(c); l.appendChild(document.createTextNode(g[0])); $('shows').appendChild(l);
  });
  $('keybtn').onclick = function () { var h = !$('key').hidden; $('key').hidden = h; this.setAttribute('aria-expanded', String(!h)); };

  // ---------- terrain ----------
  (D.ground || []).forEach(function (g) {
    var p = el('p'), i = p.appendChild(el('i')); i.style.background = 'linear-gradient(135deg,' + g[1] + ',' + g[2] + ')'; p.appendChild(el('span', '', g[0])); $('ground').appendChild(p);
  });
  var lb = $('landbtn'), view = function () {
    lb.setAttribute('aria-pressed', String(bare)); lb.title = bare ? 'Show the nations in their colours' : 'Show the ground without the nations\u2019 colours';
  };
  lb.onclick = function () {
    bare = !bare; page.classList.toggle('terrain', bare); try { localStorage.setItem('verge-map-view', bare ? 'terrain' : 'nations'); } catch (e) {}
    // The old picture stays until the new one has loaded, so the ground never goes blank.
    var now = sheet(); tiles.push(now); now.setZIndex(++coat);
    now.once('load', function () { while (tiles.indexOf(now) > 0) tiles.shift().remove(); });
    if (rim) rim.setUrl(bare ? 'map/edge-terrain.webp' : 'map/edge.webp'); view();
  };
  view();

  // ---------- full screen ----------
  // Opened from a site page by open-map.js, the map is already full screen and the button goes back to that page.
  var opened = window.name === 'verge-map' && parent !== window;
  if (opened) {
    document.querySelector('.brand').target = '_top';
    card.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) a.target = '_top'; }, true);
  }
  if (opened || document.fullscreenEnabled) {
    var full = L.control({ position: 'bottomright' }), fb = el('button', 'full');
    fb.type = 'button';
    var face = function () {
      var on = opened || !!document.fullscreenElement, t = on ? 'Leave full screen' : 'Full screen';
      fb.title = t; fb.setAttribute('aria-label', t);
      fb.innerHTML = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="' +
        (on ? 'M7 1v6H1M11 1v6h6M7 17v-6H1M11 17v-6h6' : 'M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5') + '"/></svg>';
    };
    fb.onclick = function () {
      if (opened) parent.postMessage('verge-map-close', '*');
      else if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(function () { full.remove(); });
    };
    full.onAdd = function () { L.DomEvent.disableClickPropagation(fb); return fb; };
    full.addTo(map); face();
    document.addEventListener('fullscreenchange', face);
  }

  // ---------- scale ----------
  // D.km is kilometres to one unit of the map. Three bars: a round number of kilometres, and a week (or, close up, a day)
  // on foot and by galley. A week on foot is six days of 30 km; a galley makes 80 km and goes ashore every night.
  if (D.km) {
    var ruler = L.control({ position: 'bottomleft' }), rb = el('div', 'ruler'), rows = ['km', 'foot', 'sea'].map(function (c) {
      var r = rb.appendChild(el('p', c)); return [r.appendChild(el('i')), r.appendChild(el('span'))];
    });
    rb.setAttribute('role', 'img'); ruler.onAdd = function () { return rb; }; ruler.addTo(map);
    var rule = function () {
      var px = scale() / D.km, most = phone() ? 110 : 190, n = most / px, ten = Math.pow(10, Math.floor(Math.log(n) / Math.LN10)), km = ten * (n / ten >= 5 ? 5 : n / ten >= 2 ? 2 : 1);
      var way = function (day, week, how) { return week * px <= most ? [week, 'A week ' + how] : [day, 'A day ' + how]; };
      var say = [[km, km.toLocaleString('en-CA') + ' km, ' + (+(km * .6214).toPrecision(2)).toLocaleString('en-CA') + ' miles'], way(30, 180, 'on foot'), way(80, 560, 'by galley')];
      rows.forEach(function (r, i) { r[0].style.width = say[i][0] * px + 'px'; r[1].textContent = say[i][1]; });
      rb.setAttribute('aria-label', 'Scale: the first bar is ' + say[0][1]);
    };
    map.on('zoom zoomend resize', rule); rule();
  }

  window.VMAP_UI = { map: map, places: P, areas: areas, kinds: D.kinds, close: function () { choose(-1); }, choose: choose, seek: seek, where: where, el: el, root: root, scale: scale, phone: phone, hash: setHash, base: BASE, still: still };
  place(); fromHash();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
