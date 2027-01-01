/* The directions panel on the map: from, to, how you travel, and the way step by step.
   The sums are in travel-core.js; that file and the ground (travel-data.js) are only fetched when the panel is first opened. */
(function () {
  'use strict';
  var D = window.VMAP, P = D.places, UI, el, T = null, panel = document.getElementById('trip'), open = false, busy = 0;
  var ends = [null, null], text = ['', ''], active = -1, by = 'foot', water = 'ship', pace = 'safe', food = '', now = null, told = null, layer = null, box = [], drop, cur = 0, found = [], ground = 0;
  var TAKES = /^(capital|city|town|fort|hub|recourse|camp|market|village|site|bridge|feature|vergeplace)$/;
  var WAYS = [['foot', 'On foot'], ['horse', 'On horseback'], ['wagon', 'By wagon']], SEAS = [['ship', 'Any ship'], ['galley', 'Galleys only'], ['none', 'No boats']], PACES = [['safe', 'Safe'], ['quick', 'Quick']];
  var ICON = { road: 'M7 21 10 3M17 21 14 3M12 6v2M12 11v2M12 16v2', wild: 'M3 18l5-8 4 6 3-4 6 6', sea: 'M4 15h16l-3 5H7zM12 15V3l6 9h-6', boat: 'M3 13h18l-3 5H6zM3 21c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0', end: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5', warn: 'M12 4 2.5 20h19zM12 10v5M12 17.5v.5' };
  function icon(k) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="' + ICON[k] + '"/></svg>'; }
  function load(src, then, or) { var s = document.createElement('script'); s.src = src; s.onload = then; s.onerror = or || function () { say('The route finder could not be loaded. Reload the page and try again.'); }; document.body.appendChild(s); }
  function ready(then) {
    if (T) return then();
    if (busy) return; busy = 1;
    say('Reading the ground\u2026');
    load('map/travel-core.js', function () { load('map/travel-data.js', function () { load('map/travel-currents.js', facts, facts); function facts() { load('map/travel-facts.js', go, go); } function go() { T = window.VMAP_TRAVEL.Travel(D, window.VMAP_GROUND, window.VMAP_SHAPES, window.VMAP_CURRENTS); if (window.VMAP_FACTS) T.shut(window.VMAP_FACTS); busy = 0; then(); } }); });
  }
  function name(e) { return e == null ? '' : typeof e === 'number' ? P[e].t : 'A spot ' + (near(e) >= 0 ? 'near ' + UIlow(P[near(e)].t) : 'on the map'); }
  function UIlow(s) { return s.replace(/^The /, 'the ').replace(/^A spot/, 'a spot'); }
  function near(e) { var b = -1, bd = 90; P.forEach(function (p, i) { if (!TAKES.test(p.k) || p.m) return; var d = Math.hypot(p.x - e[0], p.y - e[1]); if (d < bd) { bd = d; b = i; } }); return b; }
  function code(e) { return typeof e === 'number' ? P[e].s : '@' + Math.round(e[0]) + ',' + Math.round(e[1]); }
  function decode(s) { var m = /^@(-?\d+),(-?\d+)$/.exec(s), r = null; if (m) return [+m[1], +m[2]]; P.forEach(function (p, i) { if (p.s === s) r = i; }); return r; }
  function address() { return ends[0] == null || ends[1] == null ? '' : 'route=' + [code(ends[0]), code(ends[1]), by, water].concat(pace === 'quick' ? ['quick'] : [], food ? [food] : []).join('/'); }

  // ---------- the panel ----------
  var out, form, times = {}, asks = { gear: [], guides: [] };
  function build() {
    if (form) return;
    form = el('form', 'form'); out = el('div', 'way'); form.onsubmit = function (e) { e.preventDefault(); };
    var h = el('div', 'top'); h.appendChild(el('h1', '', 'Plan a journey'));
    var x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close the route finder'); x.onclick = shut; h.appendChild(x); form.appendChild(h);
    var f = el('div', 'ends'); ['From', 'To'].forEach(function (t, n) {
      var l = el('label', n ? 'to' : 'from'), i = el('input'); l.appendChild(el('span', '', t)); i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = 'Type a name or click the map'; i.setAttribute('role', 'combobox'); i.setAttribute('aria-expanded', 'false'); i.setAttribute('aria-controls', 'tripdrop');
      i.onfocus = function () { active = n; i.select(); mark(); }; i.oninput = function () { active = n; look(n); };
      i.onblur = function () { setTimeout(function () { if (document.activeElement !== i) { hide(); if (i.value.trim() === '') { if (ends[n] != null) { ends[n] = null; plan(); } } else i.value = name(ends[n]); } }, 120); };
      i.onkeydown = function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; light(); } }
        else if (e.key === 'Enter') { e.preventDefault(); if (drop.hidden) look(n); if (found[cur]) set(n, found[cur][1]); }
        else if (e.key === 'Escape') { e.stopPropagation(); if (drop.hidden) i.blur(); else hide(); }
      };
      l.appendChild(i); f.appendChild(l); box[n] = i;
    });
    var sw = el('button', 'swap'); sw.type = 'button'; sw.title = 'Swap the two ends'; sw.setAttribute('aria-label', 'Swap the two ends'); sw.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/></svg>';
    sw.onclick = function () { ends.reverse(); fields(); plan(); }; f.appendChild(sw);
    drop = el('ul', 'drop'); drop.id = 'tripdrop'; drop.setAttribute('role', 'listbox'); drop.hidden = true; f.appendChild(drop); form.appendChild(f);
    form.appendChild(pick('Over land', WAYS, function () { return by; }, function (v) { by = v; }, 'w')); form.appendChild(pick('Over water', SEAS, function () { return water; }, function (v) { water = v; }, 's'));
    var two = pick('The way', PACES, function () { return pace; }, function (v) { pace = v; }, 'p'); two.classList.add('two'); two.firstChild.title = 'Goes round verges, closed country and dangerous crossings'; two.lastChild.title = 'Takes the shortest time through all of them'; form.appendChild(two);
    panel.appendChild(form); panel.appendChild(out);
  }
  function pick(title, list, get, put, tag) {
    var g = el('div', 'pick'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', title);
    list.forEach(function (v) {
      var b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = v[0]; b.dataset.g = tag; b.appendChild(el('b', '', v[1])); b.appendChild(el('span', '', '\u00a0'));
      b.onclick = function () { put(v[0]); press(); plan(); }; g.appendChild(b);
    });
    return g;
  }
  function press() { form.querySelectorAll('.pick button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === (b.dataset.g === 'w' ? by : b.dataset.g === 's' ? water : pace))); }); }
  function fields() { box.forEach(function (i, n) { i.value = name(ends[n]); }); }
  function mark() { document.getElementById('map').dataset.trip = active >= 0 ? 'pick' : ''; form.querySelectorAll('.ends label').forEach(function (l, n) { l.classList.toggle('on', n === active); }); }
  function look(n) {
    found = UI.seek(box[n].value, function (p) { return TAKES.test(p.k); }) || []; cur = 0; drop.textContent = '';
    if (!box[n].value.trim()) return hide();
    found.slice(0, 8).forEach(function (r, k) { var p = P[r[1]], li = el('li'); li.setAttribute('role', 'option'); li.appendChild(el('b', '', p.t)); li.appendChild(el('span', '', D.kinds[p.k] + UI.where(p))); li.onmousedown = function (e) { e.preventDefault(); set(n, r[1]); }; drop.appendChild(li); });
    found = found.slice(0, 8); if (!found.length) drop.appendChild(el('li', 'none', 'No place on the map has that name.'));
    drop.style.top = box[n].parentNode.offsetTop + box[n].parentNode.offsetHeight + 2 + 'px'; drop.hidden = false; box[n].setAttribute('aria-expanded', 'true'); light();
  }
  function light() { [].forEach.call(drop.children, function (li, n) { li.setAttribute('aria-selected', String(n === cur && !!found.length)); }); }
  function hide() { if (!drop) return; drop.hidden = true; box.forEach(function (i) { i.setAttribute('aria-expanded', 'false'); }); }
  function set(n, e) {
    ends[n] = e; fields(); hide(); var other = ends[1 - n] == null; active = other ? 1 - n : -1; mark();
    if (other && !UI.phone()) box[1 - n].focus(); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (other) { active = 1 - n; mark(); } plan();
  }
  function say(s) { if (!out) return; out.textContent = ''; out.appendChild(el('p', 'hint', s)); }

  // ---------- finding and showing the way ----------
  function plan() {
    draw(); press(); UI.hash(address()); times = {}; form.querySelectorAll('.pick span').forEach(function (s) { s.textContent = '\u00a0'; });
    if (ends[0] == null || ends[1] == null) { now = told = null; panel.classList.remove('has'); draw(); var one = ends[0] == null ? ends[1] : ends[0]; if (one != null) { var at = typeof one === 'number' ? [-P[one].y, P[one].x] : [-one[1], one[0]], o = pads(false); o.animate = !UI.still; UI.map.panInside(at, o); } return say(ends[0] == null && ends[1] == null ? 'Choose where you start and where you are going. You can type a name, or click a place or any spot on the map.' : ends[0] == null ? 'Now choose where you start.' : 'Now choose where you are going.'); }
    panel.classList.add('has');
    if (code(ends[0]) === code(ends[1])) { now = told = null; draw(); return say('You are already there.'); }
    say('Finding the way\u2026');
    var mine = ++ground;
    ready(function () { setTimeout(function () { if (mine === ground) work(mine); }, 30); });
  }
  function run(b, w, q, back) { return T.trip(ends[back ? 1 : 0], ends[back ? 0 : 1], { by: b, water: w, wary: (q || pace) !== 'quick' }); }
  function idx(e) { return typeof e === 'number' ? e : -1; }
  function work(mine) {
    now = run(by, water); told = now && T.describe(now, idx(ends[0]), idx(ends[1]));
    show(); draw(true); note(by, water, now, pace);
    // How long the other ways of travelling would take, worked out after this one is on show.
    var rest = WAYS.map(function (w) { return [w[0], water]; }).concat(SEAS.map(function (s) { return [by, s[0]]; })).filter(function (r) { return r[0] !== by || r[1] !== water; }); rest.unshift([by, water, pace === 'safe' ? 'quick' : 'safe'], [by, water, pace, true]);
    (function more() { if (mine !== ground || !rest.length) return; var r = rest.shift(), k; if (!r[3]) note(r[0], r[1], run(r[0], r[1], r[2]), r[2] || pace); else if (now && told.steps.some(function (s) { return s.t === 'sea' && s.km > 250; }) && (k = run(by, water, pace, true))) { var b = document.getElementById('tripback'); if (b) b.textContent = 'Coming back takes ' + T.say.span(k.days) + (T.say.apart(now, k) >= 90 ? ', by another course.' : '.'); } setTimeout(more, 40); })();
  }
  function note(b, w, j, q) {
    var t = j ? T.say.span(j.days) : 'no way';
    form.querySelectorAll('.pick button').forEach(function (e) { if (e.dataset.g === 'p' ? b === by && w === water && e.dataset.v === q : q === pace && (e.dataset.g === 'w' ? w === water && e.dataset.v === b : b === by && e.dataset.v === w)) e.lastChild.textContent = t; });
  }
  function link(i, cls) { var b = el('button', 'at ' + (cls || ''), P[i].t); b.type = 'button'; b.onclick = function () { UI.choose(i, false); if (UI.phone()) return; }; return b; }
  function risk(day, i, title, words, verge) {
    var r = el('div', verge ? 'risk verge' : 'risk'); r.innerHTML = icon('warn'); var t = el('div'); if (i != null && i >= 0) { t.appendChild(link(i)); } else t.appendChild(el('b', '', title)); t.appendChild(el('span', '', (day ? day + '. ' : '') + words)); r.appendChild(t); return r;
  }
  function within(e, s) { return e.d0 < s.d1 - .01 && e.d1 > s.d0 + .01; }
  function dangers(s) {                          // what to beware of on one step
    var S = T.say, out = [], F = window.VMAP_FACTS || {};
    told.verges.forEach(function (v) { if (!within(v, s)) return; var f = F.verges && (F.verges[v.name] || v.i >= 0 && F.verges[P[v.i].n]); out.push(risk(S.days(Math.max(v.d0, s.d0), Math.min(v.d1, s.d1)), v.i, v.name, (v.tame ? 'Dangerous ground, ' : 'Verge, ') + (v.road ? 'crossed by road' : v.water ? 'crossed by water' : 'crossed on open ground') + ' for ' + S.length(v.km) + '.' + (f && f.danger ? ' ' + f.danger : ''), !v.tame)); });
    told.seas.forEach(function (v) { if (within(v, s)) out.push(risk(S.days(v.d0, v.d1), v.i, v.n, 'Broken water for ' + S.length(v.km) + '. ' + (v.i >= 0 ? P[v.i].b || '' : ''))); });
    if (s.t === 'road' || s.t === 'wild') asks.guides.forEach(function (g) { g.hire.forEach(function (h) { if (h.d0 < s.d1 - .01 && h.d1 > s.d0 + .01) out.push(risk('', null, 'Guide required', h.who.what.charAt(0).toUpperCase() + h.who.what.slice(1) + ', for the ' + g.m.names + '.')); }); });
    told.risks.forEach(function (v) { if (s.ways.some(function (w) { return w.i === v.i; })) out.push(risk('', v.i, '', 'A dangerous passage. ' + (P[v.i].b || ''))); });
    told.shut.forEach(function (v) { if (within(v, s) && s.t !== 'sea') { var f = F.nations[P[v.i].n]; out.push(risk(S.days(Math.max(v.d0, s.d0), Math.min(v.d1, s.d1)), v.i, '', 'Closed to travellers. ' + f.closed)); } });
    if (told.shutWays.indexOf(s) >= 0) out.push(risk('', s.way, '', 'Closed to travellers. ' + F.routes[P[s.way].n].closed));
    var gap = told.gaps.filter(function (v) { return within(v, s) && v.d0 >= s.d0 - .5; }); if (gap.length) { var far = gap.reduce(function (a, b) { return b.d1 - b.d0 > a.d1 - a.d0 ? b : a; }); out.push(risk(gap.length === 1 ? S.days(far.d0, far.d1) : '', null, 'No settlement for ' + S.span(far.d1 - far.d0), gap.length === 1 ? 'Carry food and water.' : S.days(far.d0, far.d1) + ', and again on ' + gap.filter(function (v) { return v !== far; }).map(function (v) { return S.days(v.d0, v.d1).toLowerCase(); }).join(' and ') + '. Carry food and water.')); }
    told.open.forEach(function (v) { if (s.t === 'sea' && within(v, s) && v.d1 - v.d0 >= 1.5) out.push(risk(S.days(v.d0, v.d1), null, water === 'galley' ? 'Open sea' : 'Out of sight of land', water === 'galley' ? 'No beach for the night for ' + S.span(v.d1 - v.d0) + '.' : 'About ' + S.span(v.d1 - v.d0) + ' of open sea.')); });
    var high = told.heights.filter(function (v) { return within(v, s) && s.t !== 'sea' && s.t !== 'boat'; }); if (high.length) { var km = high.reduce(function (n, v) { return n + v.km; }, 0); out.push(risk(high.length === 1 ? S.days(high[0].d0, high[0].d1) : '', null, 'High mountains', S.length(km) + (s.t === 'wild' ? ' without a road.' : ' of mountain road.'))); }
    told.rough.forEach(function (v) { if (within(v, s) && s.t === 'wild') out.push(risk(S.days(v.d0, v.d1), null, { desert: 'Desert', dunes: 'Dunes', marsh: 'Marsh', jungle: 'Jungle', glacier: 'Glacier' }[v.k], S.length(v.km) + ' without a road.')); });
    if (s.how === 'wild' && s.d0 > 0) out.push(risk('', null, 'No harbour', 'You would have to wait here for a passing boat.'));
    var at = s.to >= 0 && F.places && F.places[P[s.to].n]; if (at && at.beware) out.push(risk('', s.to, '', at.beware));      // the place at the end of the step
    if (s.shore === 'beach') out.push(risk('', null, 'No harbour', 'A boat has to put you ashore on an empty beach.'));
    return out;
  }
  function show() {
    var S = T.say; out.textContent = '';
    var lost = now ? -1 : T.hides(ends[0], ends[1]);
    if (!now) { out.appendChild(el('p', 'hint', lost >= 0 ? window.VMAP_FACTS.nations[P[lost].n].closed : water === 'none' ? 'There is no way there by land. Try it with boats.' : 'There is no way there.')); return; }
    var sum = el('div', 'sum'), d = Math.round(now.days);
    sum.appendChild(el('h2', '', S.span(now.days))); sum.appendChild(el('p', '', S.length(now.km) + ', ' + S.miles(now.km) + (d >= 14 ? '. About ' + Math.round(d / 7) + ' weeks' : '') + (now.rests.length ? ', with ' + (now.rests.length === 1 ? 'a day' : now.rests.length + ' days') + ' of rest.' : '.')));
    var go = el('a', 'go', 'Read the whole journey'); go.href = 'journey.html#' + address().replace('route=', ''); go.id = 'triplink'; if (window.name === 'verge-map' && parent !== window) go.target = '_top'; var bk = el('p', 'back'); bk.id = 'tripback'; sum.appendChild(bk);
    asks = T.needs(now, told, window.VMAP_FACTS, pace === 'safe'); var must = asks.gear.filter(function (o) { return o.need; }).map(function (o) { return o.g.n; }); if (must.length) sum.appendChild(el('p', '', 'You need: ' + must.join(', ') + '.'));
    sum.appendChild(go); out.appendChild(sum);
    var ol = el('ol', 'steps'), li = el('li', 's-end'); li.innerHTML = icon('end'); var b = el('div'); b.appendChild(typeof ends[0] === 'number' ? link(ends[0], 'big') : el('b', '', name(ends[0]))); li.appendChild(b); ol.appendChild(li);
    var last = told.steps.length - 1;
    told.steps.forEach(function (s, n) {
      var li = el('li', 's-' + s.t), bx = el('div'); li.innerHTML = icon(s.t); li.appendChild(bx);
      var h = el('button', 'step', S.step(s, now.options, n === last ? UIlow(name(ends[1])) : '')); h.type = 'button'; h.onclick = function () { frame(s.a, s.b); }; bx.appendChild(h);
      var ln = S.lanes(s); bx.appendChild(el('p', 'len', S.days(s.d0, s.d1) + '. ' + S.length(s.km) + ', ' + S.span(s.d1 - s.d0) + (ln ? ', by ' + ln : '') + (s.wait >= .4 && s.t === 'sea' ? ', counting the wait for a ship' : '') + '.' + (S.stream(s) ? ' ' + S.stream(s) : '')));
      var pl = s.places.filter(function (o) { return o.i !== s.to && o.i !== s.from; });
      if (pl.length || s.markets.length || s.villages.length) {
        var q, ul = el('ul', 'pass'); pl.forEach(function (o) { q = el('li'); q.appendChild(el('span', '', 'Day ' + S.day(o.day))); q.appendChild(link(o.i)); q.appendChild(el('i', '', D.kinds[P[o.i].k].toLowerCase())); ul.appendChild(q); });
        var few = [[s.markets, 'market town'], [s.villages, 'village']].filter(function (r) { return r[0].length; }).map(function (r) { return r[0].length === 1 ? 'the ' + r[1] + ' of ' + P[r[0][0].i].t : r[0].length + ' ' + r[1] + 's'; });
        if (few.length) { q = el('li', 'v'); q.appendChild(el('span')); q.appendChild(el('i', '', (pl.length ? 'and ' : '') + few.join(' and '))); ul.appendChild(q); }
        bx.appendChild(ul);
      }
      dangers(s).forEach(function (r) { bx.appendChild(r); });
      ol.appendChild(li);
    });
    li = el('li', 's-end'); li.innerHTML = icon('end'); b = el('div'); b.appendChild(typeof ends[1] === 'number' ? link(ends[1], 'big') : el('b', '', name(ends[1]))); b.appendChild(el('p', 'len', 'Day ' + S.day(now.days) + '.')); li.appendChild(b); ol.appendChild(li);
    out.appendChild(ol); out.appendChild(el('p', 'hint', 'A day is 30 km on foot by road, 50 on horseback, 25 by wagon, 80 by galley and 220 under sail, more with a current and less against one. Mountains, forest, marsh and verges slow you, and every seventh day on the road is a rest.')); out.scrollTop = 0;
  }

  // ---------- the line on the map ----------
  var NS = 'http://www.w3.org/2000/svg', pins = [];
  function draw(move) {
    if (layer) { layer.remove(); layer = null; } pins.forEach(function (p) { p.remove(); }); pins = [];
    if (!open) return;
    if (now && told && ends[0] != null && ends[1] != null) {
      layer = document.createElementNS(NS, 'g'); layer.setAttribute('class', 'tripline'); var a = '', b = '';
      now.runs.forEach(function (s) { if (!s.km) return; var d = now.track.slice(Math.max(0, s.at - (s.at ? 1 : 0)), s.to + 1).map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); if (!d) return; a += '<path d="' + d + '"/>'; b += '<path class="t-' + s.t + '" d="' + d + '"/>'; });
      layer.innerHTML = '<g class="under">' + a + '</g><g class="over">' + b + '</g>';
      UI.root.insertBefore(layer, UI.root.querySelector('.lb') ? UI.root.querySelector('.lb').parentNode === UI.root ? UI.root.querySelector('.lb') : UI.root.lastChild : null); wide();
    }
    ends.forEach(function (e, n) { if (e == null) return; var x = typeof e === 'number' ? P[e].x : e[0], y = typeof e === 'number' ? P[e].y : e[1]; pins.push(L.marker([-y, x], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'tpin t' + n, iconSize: [0, 0], html: '<svg viewBox="0 0 24 32" width="27" height="36"><path d="M12 31S23 19 23 11.5a11 11 0 0 0-22 0C1 19 12 31 12 31z"/><circle cx="12" cy="11.5" r="4"/></svg>' }) }).addTo(UI.map)); });
    if (move && now) frame(0, now.track.length - 1);
  }
  function wide() { if (!layer) return; var s = UI.scale(); layer.style.setProperty('--w', 1 / s); }
  function frame(a, b) {
    var q = L.latLngBounds([]); now.track.slice(Math.max(0, a), b + 1).forEach(function (p) { q.extend([-p[1], p[0]]); }); if (!q.isValid()) return;
    var o = pads(false); o.maxZoom = 1.5; if (UI.still) o.animate = false; else o.duration = .8; UI.map[UI.still ? 'fitBounds' : 'flyToBounds'](q.pad(.04), o);
  }
  function pads(card) { return UI.phone() ? { paddingTopLeft: [24, form.offsetHeight + 20], paddingBottomRight: [24, innerHeight * .4 + 14] } : { paddingTopLeft: [card ? 748 : 408, 40], paddingBottomRight: [70, 40] }; }

  function start(from, to) {
    UI = window.VMAP_UI; el = UI.el; build(); open = true; panel.hidden = false; document.body.classList.add('tripping'); if (from !== undefined) ends[0] = from; if (to !== undefined) ends[1] = to;
    if (UI.phone()) UI.close(); fields(); active = ends[0] == null ? 0 : ends[1] == null ? 1 : -1; mark(); plan(); if (active >= 0 && !UI.phone()) box[active].focus();
  }
  function shut() { ground++; open = false; panel.hidden = true; active = -1; mark(); document.body.classList.remove('tripping'); draw(); UI.hash(''); document.getElementById('tripbtn').focus(); }

  window.VMAP_TRIP = {
    takes: function (p) { return TAKES.test(p.k); },
    buttons: function (i) {
      var d = document.createElement('div'); d.className = 'togo';
      [['Route from here', 0], ['Route to here', 1]].forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = v[0]; b.onclick = function () { if (!open && ends[0] != null && ends[1] != null) ends = [null, null]; v[1] ? start(undefined, i) : start(i, undefined); }; d.appendChild(b); });
      return d;
    },
    open: function () { return open; }, hash: function () { return open ? address() : ''; }, pads: pads,
    pick: function (i, at) {                     // a click on the map while a box is waiting for a place
      if (!open || active < 0) return false;
      set(active, i >= 0 && TAKES.test(P[i].k) ? i : [Math.round(at.lng), Math.round(-at.lat)]); return true;
    }
  };
  addEventListener('DOMContentLoaded', function () {
    UI = window.VMAP_UI; document.getElementById('tripbtn').onclick = function () { start(); }; UI.map.on('zoomend viewreset', wide);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && open && document.body.classList.contains('carded') === false) shut(); });
    function fromHash() {
      var m = /^#route=(.+)$/.exec(decodeURIComponent(location.hash)); if (!m) return; var a = m[1].split('/'); if (open && m[0].slice(1) === address()) return;
      by = WAYS.some(function (w) { return w[0] === a[2]; }) ? a[2] : 'foot'; water = SEAS.some(function (w) { return w[0] === a[3]; }) ? a[3] : 'ship'; var more = a.slice(4); pace = more.indexOf('quick') >= 0 || more.indexOf('bold') >= 0 ? 'quick' : 'safe'; food = more.filter(function (v) { return v === 'rations' || v === 'fine'; })[0] || ''; start(decode(a[0]), decode(a[1]));
    }
    addEventListener('hashchange', fromHash); fromHash();
  });
})();
