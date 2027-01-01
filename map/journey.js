/* The journey page. journey.html alone opens with two empty fields, a start and a finish; journey.html#from/to/foot/ship is
   one journey, with the same fields above it. The way comes from travel-core.js, the prices, tongues, foods and tolls
   from travel-facts.js, and what is said of each place from map-data.js. */
(function () {
  'use strict';
  var D = window.VMAP, P = D.places, F = window.VMAP_FACTS || {}, BASE = window.VMAP_BASE || '', MAP = window.VMAP_MAP || 'map.html', page = document.getElementById('page');
  var T = null, S;
  function ready() { if (!T) { T = window.VMAP_TRAVEL.Travel(D, window.VMAP_GROUND, window.VMAP_SHAPES, window.VMAP_CURRENTS); S = T.say; T.shut(F); } }
  var WAYS = [['foot', 'On foot'], ['horse', 'On horseback'], ['wagon', 'By wagon']], SEAS = [['ship', 'Any ship'], ['galley', 'Galleys only'], ['none', 'No boats']],
    PACES = [['safe', 'Safe'], ['quick', 'Quick']], FOODS = [['rations', 'Rations'], ['tavern', 'Tavern meals'], ['fine', 'Fine meals']];
  var CAPS = /( (Of|Under|The) )/g;
  P.forEach(function (p) { var n = p.n; if (n === n.toUpperCase() && n.length > 3) n = n.toLowerCase().replace(/(^|[\s-])\S/g, function (c) { return c.toUpperCase(); }).replace(CAPS, function (c) { return c.toLowerCase(); }); p.t = n.charAt(0).toUpperCase() + n.slice(1); });

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(to) { for (var i = 1; i < arguments.length; i++) { var a = arguments[i]; if (a != null) to.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); } return to; }
  function link(i, text) { var p = P[i], a; if (!p.l[0] || p.f) { a = el('a', '', text || S.named(i)); a.href = MAP + '#' + p.s; } else { a = el('a', '', text || S.named(i)); a.href = BASE + p.l[0][1]; } return a; }
  // A tongue's name with the button that plays it, the same as in the site's place tables. Without a clip it is only the name.
  var voice = new Audio(), playing = null;
  function hush() { voice.pause(); if (playing) { playing.classList.remove('playing'); playing.setAttribute('aria-pressed', 'false'); } playing = null; }
  voice.addEventListener('ended', hush); voice.addEventListener('error', hush);
  function tongue(name, to) {
    var at = (to || '').split('#')[1], id = (F.clips || {})[at], s = el('span', 'tongue'), b; if (!id) return out(name, to);
    b = el('a', 'row-clip'); b.href = BASE + 'tongues-of-the-world.html?clip=' + id + '#' + at; b.setAttribute('role', 'button'); b.setAttribute('aria-pressed', 'false'); b.title = 'Hear ' + name + ' spoken'; b.setAttribute('aria-label', b.title);
    function go() { var was = playing === b; hush(); if (was) return; playing = b; b.classList.add('playing'); b.setAttribute('aria-pressed', 'true'); voice.src = 'assets/tongues/' + id + '.mp3'; var p = voice.play(); if (p) p.catch(function () { if (playing === b && voice.error) hush(); }); }
    b.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); go(); } });
    return add(s, out(name, to), ' ', b);
  }
  function out(text, to) { if (!to) return document.createTextNode(text); var a = el('a', '', text); a.href = BASE + to; return a; }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function dot(s) { return /[.!?]$/.test(s) ? s : s + '.'; }
  function list(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
  function money(b) { b = Math.round(b); return b < 20 || (b < 100 && b % 5) ? (b === 1 ? '1 bit' : b + ' bits') : b < 100 && b % 10 ? Math.floor(b / 10) + '\u00bd silver' : Math.round(b / 10).toLocaleString('en-CA') + ' silver'; }
  function decode(s) { var m = /^@(-?\d+),(-?\d+)$/.exec(s), r = null; if (m) return [+m[1], +m[2]]; P.forEach(function (p, i) { if (p.s === s) r = i; }); return r; }
  function kind(p) { return D.kinds[p.k].toLowerCase(); }
  function find(name) { var r = -1; P.forEach(function (p, i) { if (p.n === name && r < 0) r = i; }); return r; }

  // ---------- the fields: a start and a finish, with names offered as you type ----------
  var TAKES = /^(capital|city|town|fort|hub|recourse|camp|market|village|site|bridge|feature|vergeplace)$/, SK = window.VMAP_SEEK(P), title = document.getElementById('title'), plan = document.getElementById('plan');
  var ends = [null, null], by = 'foot', water = 'ship', pace = 'safe', food = 'tavern', box = [], drop, ways, told_, found = [], cur = 0, turn = 0;
  var GREAT = P.map(function (p, i) { return [0, i]; }).filter(function (r) { return P[r[1]].k === 'capital' || P[r[1]].k === 'city'; }).sort(function (a, b) { return (P[a[1]].k === 'city') - (P[b[1]].k === 'city') || (P[a[1]].t < P[b[1]].t ? -1 : 1); });
  function code(e) { return e == null ? '' : typeof e === 'number' ? P[e].s : '@' + Math.round(e[0]) + ',' + Math.round(e[1]); }
  function hash(b, w, q, f, back) { q = q || pace; f = f || food; return '#' + [code(ends[back ? 1 : 0]), code(ends[back ? 0 : 1]), b || by, w || water].concat(q === 'quick' ? ['quick'] : [], f === 'tavern' ? [] : [f]).join('/'); }
  function shown(e) { return e == null ? '' : name(e); }
  function fields() { box.forEach(function (i, n) { i.value = shown(ends[n]); }); }
  function build() {
    var f = el('div', 'ends'); plan.onsubmit = function (e) { e.preventDefault(); };
    ['Start', 'Finish'].forEach(function (t, n) {
      var l = el('label'), i = el('input'); l.appendChild(el('span', '', t)); i.type = 'text'; i.id = n ? 'finish' : 'start'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = 'Type a place name'; i.setAttribute('role', 'combobox'); i.setAttribute('aria-autocomplete', 'list'); i.setAttribute('aria-expanded', 'false'); i.setAttribute('aria-controls', 'names');
      i.onfocus = function () { i.select(); if (!i.value) offer(n); }; i.oninput = function () { offer(n); }; i.onclick = function () { if (!i.value && drop.hidden) offer(n); };
      i.onkeydown = function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (drop.hidden) offer(n); else if (found.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; light(n); } }
        else if (e.key === 'Enter') { e.preventDefault(); if (i.value.trim() && drop.hidden && i.value !== shown(ends[n])) offer(n); if (!drop.hidden && found[cur]) set(n, found[cur][1], true); }
        else if (e.key === 'Tab' && !drop.hidden && i.value.trim() && found[cur]) set(n, found[cur][1]);
        else if (e.key === 'Escape') { if (!drop.hidden) hide(); else { i.value = shown(ends[n]); i.select(); } }
      };
      // Leaving a field with a name half typed takes the first place offered; leaving it empty clears that end.
      i.onblur = function () { setTimeout(function () { if (document.activeElement === i) return; var s = i.value.trim(); if (document.activeElement !== box[1 - n]) hide(); if (s === shown(ends[n])) return; if (!s) return set(n, null); var r = SK.seek(s, takes); if (r && r[0]) set(n, r[0][1]); }, 120); };
      l.appendChild(i); f.appendChild(l); box[n] = i;
    });
    var sw = el('button', 'swap'); sw.type = 'button'; sw.title = 'Swap start and finish'; sw.setAttribute('aria-label', sw.title); sw.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/></svg>';
    sw.onclick = function () { ends.reverse(); go(); }; f.appendChild(sw);
    drop = el('ul', 'drop'); drop.id = 'names'; drop.setAttribute('role', 'listbox'); drop.setAttribute('aria-label', 'Places'); drop.hidden = true; f.appendChild(drop); plan.appendChild(f);
    ways = el('div', 'tabs'); plan.appendChild(ways);
    told_ = el('p', 'small pace'); plan.appendChild(told_);
  }
  function takes(p) { return TAKES.test(p.k); }
  function offer(n) {
    var i = box[n], any = i.value.trim(), r = i.parentNode; found = any ? (SK.seek(i.value, takes) || []).slice(0, 8) : GREAT; cur = 0; drop.textContent = '';
    found.forEach(function (v, k) { var p = P[v[1]], li = el('li'); li.id = 'name' + k; li.setAttribute('role', 'option'); li.appendChild(el('b', '', p.t)); li.appendChild(el('span', '', D.kinds[p.k] + SK.where(p))); li.onmousedown = function (e) { e.preventDefault(); set(n, v[1], true); }; drop.appendChild(li); });
    if (!found.length) drop.appendChild(el('li', 'none', 'No place on the map has that name.'));
    drop.style.left = r.offsetLeft + 'px'; drop.style.width = r.offsetWidth + 'px'; drop.style.top = r.offsetTop + r.offsetHeight + 2 + 'px'; drop.hidden = false; box[1 - n].setAttribute('aria-expanded', 'false'); i.setAttribute('aria-expanded', 'true'); light(n);
  }
  function light(n) { [].forEach.call(drop.children, function (li, k) { var on = k === cur && !!found.length; li.setAttribute('aria-selected', String(on)); if (on) { li.scrollIntoView({ block: 'nearest' }); box[n].setAttribute('aria-activedescendant', li.id); } }); }
  function hide() { drop.hidden = true; box.forEach(function (i) { i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); }); }
  function set(n, e, on) { ends[n] = e; box[n].value = shown(e); hide(); if (on) { if (ends[1 - n] == null) box[1 - n].focus(); else box[n].blur(); } go(); }
  // The address always says what is asked. A whole journey is a step the Back button can undo; half of one is not.
  function go() {
    var h = ends[0] == null && ends[1] == null && by === 'foot' && water === 'ship' && pace === 'safe' && food === 'tavern' ? '' : hash(); if (h === location.hash) return start();
    if (ends[0] != null && ends[1] != null) location.hash = h; else { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) {} start(); }
  }
  function start() {
    var asked = decodeURIComponent(location.hash.slice(1)).split('/'), mine = ++turn; ends = [decode(asked[0] || ''), decode(asked[1] || '')];
    by = WAYS.some(function (w) { return w[0] === asked[2]; }) ? asked[2] : 'foot'; water = SEAS.some(function (w) { return w[0] === asked[3]; }) ? asked[3] : 'ship'; var more = asked.slice(4); pace = more.indexOf('quick') >= 0 || more.indexOf('bold') >= 0 ? 'quick' : 'safe'; food = more.indexOf('rations') >= 0 ? 'rations' : more.indexOf('fine') >= 0 ? 'fine' : 'tavern';
    hush(); page.textContent = ''; box.forEach(function (i, n) { if (document.activeElement !== i || ends[n] != null) i.value = shown(ends[n]); }); tabs();
    var whole = ends[0] != null && ends[1] != null; document.querySelector('.tomap').href = MAP + (whole ? '#route=' + hash().slice(1) : '');
    if (!whole) { title.textContent = 'Plan a Journey'; document.title = 'Plan a Journey · Verge'; page.appendChild(el('p', 'lead', ends[0] == null && ends[1] == null ? 'Choose a start and a finish to see the way there, how long it takes, and the tongues, food, tolls and dangers on the road.' : ends[0] == null ? 'Now choose where you start.' : 'Now choose where you finish.')); return; }
    if (code(ends[0]) === code(ends[1])) { title.textContent = shown(ends[0]); page.appendChild(el('p', 'lead', 'You are already there.')); return; }
    page.appendChild(el('p', 'lead', 'Working out the way…')); setTimeout(function () { if (mine !== turn) return; ready(); page.textContent = ''; write(ends[0], ends[1], mine); }, 30);
  }
  function name(e) { var n; if (typeof e === 'number') return P[e].t; ready(); n = T.placeNear(e[0], e[1], 90); return n >= 0 ? 'A Spot near ' + S.named(n) : 'A Spot on the Map'; }

  // ---------- what applies to this journey ----------
  function mode(s) { return s.t === 'sea' ? (water === 'galley' ? 'galley' : 'ship') : s.t === 'boat' ? 'barge' : /snow|glacier/.test(S.most(s.ground)) || (s.way >= 0 && /sled/.test(P[s.way].n)) ? 'sled' : by; }
  function applies(t, m) { return !t.modes || t.modes.indexOf(m) >= 0 || (m === 'sled' && t.modes.indexOf(by) >= 0); }
  function landFacts(i) { var w = (P[i].w || '').split(', '); return (F.lands || {})[w[w.length - 1].toUpperCase()] || {}; }
  function nationFacts(i) { var a = landFacts(i), b = (F.nations || {})[P[i].n] || {}, r = {}, k; for (k in a) if (k !== 'tolls') r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  function way(a, b, q) { return T.trip(a, b, { by: by, water: water, wary: q !== 'quick' }); }
  function write(a, b, mine) {
    var j = way(a, b, pace);
    title.textContent = name(a) + ' to ' + (typeof b === 'number' ? S.named(b) : S.low(name(b))); document.title = title.textContent + ' · Verge';
    if (!j) { ways.querySelectorAll('[data-pace] span').forEach(function (e) { e.textContent = 'no way'; }); page.appendChild(el('p', 'lead', T.hides(a, b) >= 0 ? F.nations[P[T.hides(a, b)].n].closed : water === 'none' ? 'There is no way there by land. Try it with boats.' : 'There is no way there.')); return; }
    var ia = typeof a === 'number' ? a : -1, ib = typeof b === 'number' ? b : -1, d = T.describe(j, ia, ib), steps = d.steps, last = steps.length - 1;
    var end = ib < 0 ? S.low(name(b)) : '';

    // Countries in the order they are met: those walked through, and those of the ports called at.
    var lands = d.lands.map(function (e) { return { i: e.i, d0: e.d0, d1: e.d1, days: e.d1 - e.d0, boat: !e.foot }; });
    function call(pi, day) { if (pi == null || pi < 0) return; var n = T.nationAt(P[pi].x, P[pi].y); if (n < 0 || lands.some(function (l) { return l.i === n; })) return; lands.push({ i: n, d0: day, d1: day, days: 0, port: pi }); }
    call(ia, 0); steps.forEach(function (s) { if (s.t === 'sea') { call(s.from, s.d0); call(s.to, s.d1); } }); call(ib, j.days);
    lands.sort(function (p, q) { return p.d0 - q.d0; });
    var met = []; lands.forEach(function (l) { var o = met.filter(function (m) { return m.i === l.i; })[0]; if (o) { o.days += l.days; o.again = true; o.d1 = l.d1; } else met.push(l); });

    var T1 = tolls(j, d, met, ia, ib), N1 = T.needs(j, d, F, pace === 'safe'), C1 = costs(j, d, met, T1, N1, ia), G1 = tongues(met);

    // ---------- at a glance ----------
    var pic = picture(j, d, a, b); page.appendChild(pic);
    var g = el('table', 'glance'), row = function (h) { var tr = el('tr'), td = el('td'); tr.appendChild(el('th', '', h)); for (var i = 1; i < arguments.length; i++) add(td, arguments[i]); tr.appendChild(td); g.appendChild(tr); return tr; };
    row('Time', up(S.span(j.days)) + (j.days >= 14 ? ', about ' + Math.round(j.days / 7) + ' weeks' : '') + (j.rests.length ? ', with ' + (j.rests.length === 1 ? 'a day' : j.rests.length + ' days') + ' of rest' : ''));
    row('Distance', S.length(j.km) + ', or ' + S.miles(j.km));
    if (C1.total) row('Cost', 'About ' + money(C1.total) + ' for one traveller' + (C1.gear ? ', of which ' + money(C1.gear) + ' is equipment' : ''));
    var take = N1.gear.filter(function (o) { return o.need; }); if (take.length) row('Take', up(list(take.map(function (o) { return o.g.n; }))));
    if (N1.guides.length) row(N1.guides.length > 1 ? 'Guides' : 'Guide', up(list(N1.guides.map(function (q) { return 'required for ' + days_(q.hire.reduce(function (n, h) { return n + h.days; }, 0)) + ' in ' + q.m.names; }))));
    if (G1.need.length) {
      var tn = el('span'); G1.need.forEach(function (t, n) { var r = G1.rows.filter(function (q) { return q.n === t; })[0]; add(tn, n ? (n === G1.need.length - 1 ? ' and ' : ', ') : '', tongue(t, r.page)); });
      row('Tongues', add(tn, G1.need.length === 1 ? ' is enough the whole way' : ' between them serve the whole way'));
    }
    var c = el('span'); met.forEach(function (m, n) { add(c, n ? (n === met.length - 1 ? ' and ' : ', ') : '', link(m.i, n ? S.named(m.i) : up(S.named(m.i)))); }); if (met.length) row(met.length === 1 ? 'Country' : 'Countries', c);
    var onceV = {}, inV = d.verges.filter(function (v) { var k = v.i != null ? v.i : v.name; return onceV[k] ? false : (onceV[k] = true); });      // a verge entered twice is named once
    [[inV.filter(function (v) { return !v.tame; }), 'Verge', 'Verges'], [inV.filter(function (v) { return v.tame; }), 'Bad ground', 'Bad ground']].forEach(function (g3) {
      var L3 = g3[0]; if (!L3.length) return; var c3 = el('span'); L3.forEach(function (v, n) { add(c3, n ? (n === L3.length - 1 ? ' and ' : ', ') : '', v.i != null ? link(v.i, n ? S.named(v.i) : up(S.named(v.i))) : v.name); }); row(L3.length === 1 ? g3[1] : g3[2], c3);
    });
    var wrap = el('div', 'wide'); wrap.appendChild(g); page.appendChild(wrap);
    var jump = el('p', 'jump'); [['stages', 'The way'], ['tongues', 'Tongues'], ['take', 'What to take'], ['food', 'Food'], ['costs', 'Costs and tolls'], ['countries', 'Countries'], ['dangers', 'Dangers']].forEach(function (v) { var l = el('button', '', v[1]); l.type = 'button'; l.onclick = function () { var e = document.getElementById(v[0]); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; jump.appendChild(l); }); page.appendChild(jump);

    // ---------- the way, stage by stage ----------
    head('stages', 'The Way, Stage by Stage');
    var told = {};
    steps.forEach(function (s, n) {
      var sec = el('section', 'stage s-' + s.t), R = s.way >= 0 && F.routes && F.routes[P[s.way].n], ln = S.lanes(s), p;
      sec.appendChild(el('h3', '', S.step(s, j.options, n === last ? end : '')));
      sec.appendChild(el('p', 'when', S.days(s.d0, s.d1) + '. ' + S.length(s.km) + ', ' + S.span(s.d1 - s.d0) + (ln ? ', by ' + ln : '') + '.'));
      var ways = s.way >= 0 ? [s.way] : s.ways.filter(function (w) { return w.km >= 30; }).map(function (w) { return w.i; });
      ways.forEach(function (w) {
        var f = F.routes && F.routes[P[w].n]; if (told['w' + w]) return; told['w' + w] = 1;
        p = el('p'); if (s.t !== 'road') add(p, link(w, P[w].t), ': '); add(p, f && f.say ? dot(f.say) : P[w].b || ''); if (p.textContent) sec.appendChild(p);
        if (f && f.season) sec.appendChild(note('Season', f.season)); if (f && f.beware) sec.appendChild(note('Beware', f.beware)); if (f && f.closed) sec.appendChild(note('Closed', f.closed));
      });
      if (S.stream(s)) sec.appendChild(el('p', '', S.stream(s)));
      if (s.t === 'road' || s.t === 'wild') N1.guides.forEach(function (q) { q.hire.forEach(function (h) { if (h.told || h.d0 >= s.d1 - .01 || h.d1 <= s.d0 + .01) return; h.told = true; sec.appendChild(note('Guide required', up(h.who.what) + ', ' + money(h.who.cost) + ' a day')); }); });
      if (s.wait >= .4 && n) sec.appendChild(el('p', 'small', s.how === 'wild' ? 'There is no harbour here. Allow ' + S.span(s.wait) + ' for a boat to pass that will take you.' : s.how === 'hail' ? 'Allow a day or two on the bank before a barge comes by.' : 'Allow half a day in port to find a ship and get aboard.'));
      if (s.shore === 'beach') sec.appendChild(el('p', 'small', 'There is no harbour here. A boat has to put you ashore on an empty beach.'));
      var dl = el('dl', 'stops'), seen = {};
      function stop(pi, day, tail) {
        if (pi == null || pi < 0 || seen[pi]) return; seen[pi] = 1; var q = P[pi], f = F.places && F.places[q.n], dt = el('dt'), dd = el('dd');
        add(dt, el('span', '', 'Day ' + S.day(day)), link(pi, q.t), el('i', '', kind(q))); dl.appendChild(dt);
        var x = []; if (!told[pi]) { if (q.b) x.push(dot(q.b)); if (f && f.say && !same(q.b, f.say)) x.push(dot(f.say)); told[pi] = 1; } if (f && f.beware) x.push(dot(f.beware)); if (tail) x.push(tail); if (f && f.inn && s.t !== 'sea') x.push('Lodging: ' + S.low(f.inn.n) + ', ' + money(f.inn.cost) + '.'); dd.textContent = x.join(' '); if (x.length) dl.appendChild(dd);
      }
      if (!n && ia >= 0) stop(ia, s.d0);
      s.places.forEach(function (o) { if (o.i !== s.to && o.i !== s.from) stop(o.i, o.day); });
      stop(s.to, Math.max(s.d0, s.d1 - .02));
      if (dl.children.length) sec.appendChild(dl);
      [[s.markets, 'Market town'], [s.villages, 'Village']].forEach(function (r) { if (!r[0].length) return; p = el('p', 'small', r[1] + (r[0].length === 1 ? '' : 's') + ' on the way: '); r[0].forEach(function (o, k) { add(p, k ? ', ' : '', link(o.i, P[o.i].t), ' (day ' + S.day(o.day) + ')'); }); sec.appendChild(add(p, '.')); });
      if (s.sights.length) { p = el('p', 'small', 'Near the way: '); s.sights.forEach(function (o, k) { add(p, k ? ', ' : '', link(o.i, S.named(o.i)), ' (day ' + S.day(o.day) + ')'); }); sec.appendChild(add(p, '.')); }
      page.appendChild(sec);
    });

    // ---------- tongues ----------
    if (G1.rows.length) {
      head('tongues', 'Tongues');
      page.appendChild(el('p', '', G1.need.length === 1 ? 'With ' + G1.need[0] + ' you can ask for bread and a bed in every country on this road.' : 'No one tongue serves the whole way. ' + G1.how));
      table(['Tongue', 'Heard as', 'Where'], G1.rows.map(function (r) { return [tongue(r.n, r.page), list(r.use), list(r.at)]; }));
    }

    // ---------- equipment and guides ----------
    if (N1.gear.length || N1.guides.length) {
      head('take', 'What to Take');
      var kit = function (o) { return [add(el('span'), out(up(o.g.n), o.g.page), el('span', 'say', dot(o.g.say || ''))), list(o.kits.map(function (k) { return k.n.replace(/^For /, ''); }).filter(function (t, n, a) { return a.indexOf(t) === n; })), money(o.cost) + (o.g.day ? ' for ' + days_(Math.max(1, Math.ceil(o.days - .15))) : '') + (o.g.per === 'band' ? ', one for the band' : '')]; };
      if (take.length) { page.appendChild(el('p', '', 'This way cannot be made without these. ' + (pace === 'quick' ? 'Someone in a hurry buys nothing else.' : ''))); table(['Item', 'For', 'Cost'], take.map(kit), 'sums'); }
      var extra = N1.gear.filter(function (o) { return !o.need; }); if (extra.length) { h3('Worth Having'); table(['Item', 'For', 'Cost'], extra.map(kit), 'sums'); }
      if (N1.guides.length) { h3(N1.guides.length > 1 ? 'Guides' : 'A Guide'); N1.guides.forEach(function (q) { page.appendChild(el('p', '', dot(q.m.say))); }); var gr = []; N1.guides.forEach(function (q) { q.hire.forEach(function (h) { gr.push([out(up(h.who.what), h.who.page), up(q.m.names) + ', ' + days_(h.days), money(h.cost) + ', at ' + money(h.who.cost) + ' a day']); }); }); table(['Guide', 'Where', 'Cost'], gr, 'sums'); }
    }

    // ---------- food ----------
    head('food', 'Food on the Road');
    var E1 = C1.eaten, kinds_ = { rations: 'rations', tavern: 'tavern meals', fine: 'fine meals' }, whole_ = E1.rations + E1.tavern + E1.fine;
    page.appendChild(el('p', '', food === 'rations' ? 'You carry your own food the whole way.' : E1[food] ? 'You eat ' + kinds_[food] + ' on ' + (E1[food] === whole_ ? 'every day of the way.' : days_(E1[food]) + ' out of ' + whole_ + '. ' + (E1.rations ? 'On the rest there is no table to sit down at, and you live on rations' + (food === 'fine' && E1.tavern ? ' or on what the tavern has.' : '.') : 'On the rest you take what the tavern has.')) : !C1.nights ? 'No day of this way ends at an inn, so you live on rations.' : 'No house on this way sells ' + kinds_[food] + ', so you live on ' + (food === 'fine' && E1.tavern ? 'tavern meals and rations.' : 'rations.')));
    var cell = function (m, each) { return m ? add(el('span'), el('b', '', up(m.n)), el('span', 'say', dot(m.say || '')), el('span', 'say', money(m.cost) + each)) : 'Nobody sells one.'; };
    var ft = table(['Kitchen', 'Rations', 'A tavern meal', 'A fine meal'], C1.kitchens.map(function (k) { return [out(k.m.n.charAt(0).toUpperCase() + k.m.n.slice(1), (k.m.rations || {}).page), cell(k.m.rations, ' a day'), cell(k.m.tavern, ''), cell(k.m.fine, '')]; }), 'meals pick-' + food);
    steps.forEach(function (s) { (s.way >= 0 ? [s.way] : s.ways.map(function (w) { return w.i; })).forEach(function (w) { var f = F.routes && F.routes[P[w].n]; if (f && f.foods && !told['f' + w]) { told['f' + w] = 1; page.appendChild(add(el('p', 'small'), 'Sold on ' , link(w, S.named(w)), ': ', foods(f.foods), '.')); } }); });
    if (F.living) page.appendChild(el('p', 'small', F.living.say));

    // ---------- costs ----------
    head('costs', 'Costs and Tolls');
    page.appendChild(el('p', '', 'For one traveller, eating ' + { rations: 'rations', tavern: 'tavern meals where there are any', fine: 'fine meals where there are any' }[food] + ', about ' + money(C1.total) + '. ' + (F.money ? F.money.say : '')));
    table(['What', 'For', 'Cost'], C1.rows.concat([[el('b', '', 'Altogether'), '', el('b', '', money(C1.total))]]), 'sums');
    if (T1.list.length) {
      h3('Tolls and Dues');
      table(['Where', 'What', 'Cost'], T1.list.map(function (t) { return [t.at, dot(t.what), t.say]; }), 'sums');
    }
    if (C1.choices.length) { h3('Other Ways to Pay for It'); var ul = el('ul'); C1.choices.forEach(function (t) { ul.appendChild(el('li', '', t)); }); page.appendChild(ul); }

    // ---------- countries ----------
    if (met.length) {
      head('countries', met.length === 1 ? 'The Country' : 'Countries on the Way');
      var coin = ''; met.forEach(function (m) {
        var f = nationFacts(m.i), h = el('h3'); h.appendChild(link(m.i, P[m.i].t)); page.appendChild(h);
        page.appendChild(el('p', 'when', m.port != null ? 'You come ashore at ' + S.named(m.port) + ' on day ' + S.day(m.d0) + '.' : S.days(m.d0, m.d1) + (m.again ? ', ' + S.span(m.days) + ' of it in this country.' : '.') + (m.boat ? ' You pass by water.' : '')));
        if (P[m.i].b) page.appendChild(el('p', '', P[m.i].b));
        if (f.closed) page.appendChild(note('Closed', f.closed)); if (f.beware) page.appendChild(note('Custom', f.beware)); if (f.coin && f.coin !== coin) page.appendChild(note('Coin', f.coin)); coin = f.coin || coin;
      });
    }

    // ---------- dangers ----------
    head('dangers', 'Dangers'); var any = false;
    d.verges.forEach(function (v) {
      any = true; var f = F.verges && (F.verges[v.name] || v.i != null && F.verges[P[v.i].n]) || {}, h = el('h3'); h.appendChild(v.i != null ? link(v.i, P[v.i].t) : document.createTextNode(v.name)); page.appendChild(h);
      page.appendChild(el('p', 'when', S.days(v.d0, v.d1) + (v.tame ? '. Dangerous ground, crossed ' : '. A verge, crossed ') + (v.road ? 'by road' : v.water ? 'by water' : 'on open ground') + ' for ' + S.length(v.km) + '.'));
      page.appendChild(el('p', '', f.danger || (v.i != null ? P[v.i].b : ''))); if (f.do) page.appendChild(note('What to do', f.do));
      if (f.guides) page.appendChild(note('Guide', up(list(f.guides.map(function (q) { return q.what + (q.cost ? ' for ' + money(q.cost) + ' ' + (q.per === 'day' ? 'a day' : 'the ' + q.per) : ''); }))) + '.'));
    });
    d.seas.forEach(function (v) { any = true; var h = el('h3'); h.appendChild(v.i >= 0 ? link(v.i, P[v.i].t) : document.createTextNode(up(v.n))); page.appendChild(h); page.appendChild(el('p', 'when', S.days(v.d0, v.d1) + '. Broken water, crossed for ' + S.length(v.km) + '.')); if (v.i >= 0) page.appendChild(el('p', '', P[v.i].b || '')); });
    d.risks.forEach(function (v) { any = true; var h = el('h3'); h.appendChild(link(v.i, P[v.i].t)); page.appendChild(h); page.appendChild(el('p', '', P[v.i].b || '')); });
    var more = [];
    d.shut.forEach(function (v) { more.push(P[v.i].t + ' is closed to travellers. ' + nationFacts(v.i).closed); });
    d.gaps.forEach(function (v) { more.push(S.days(v.d0, v.d1) + ': no settlement for ' + S.span(v.d1 - v.d0) + '. Carry food and water.'); });
    var high = d.heights.reduce(function (n, v) { return n + v.km; }, 0); if (high) more.push(S.length(high) + ' of the way is in high mountains, on ' + list(d.heights.map(function (v) { return S.days(v.d0, v.d1).toLowerCase(); })) + '.');
    d.rough.forEach(function (v) { more.push(S.days(v.d0, v.d1) + ': ' + S.length(v.km) + ' of ' + { desert: 'desert', dunes: 'dunes', marsh: 'marsh', jungle: 'jungle', glacier: 'glacier' }[v.k] + ' without a road.'); });
    d.open.forEach(function (v) { if (v.d1 - v.d0 >= 1.5) more.push(S.days(v.d0, v.d1) + (water === 'galley' ? ': open sea for ' + S.span(v.d1 - v.d0) + ', with no beach for the night.' : ': out of sight of land for ' + S.span(v.d1 - v.d0) + '.')); });
    if (more.length) { if (any) h3('On the Rest of the Way'); ul = el('ul'); more.forEach(function (t) { ul.appendChild(el('li', '', t)); }); page.appendChild(ul); } else if (!any) page.appendChild(el('p', '', 'Nothing worse than weather, dogs and other travellers.'));

    page.appendChild(el('p', 'small reck', 'How the time is reckoned: a day is 30 km on foot by road, 50 on horseback, 25 by wagon, about 65 by barge downstream and 28 up, 80 by galley and 220 under sail. Mountains, forest, marsh and verges slow you, and every seventh day on the road is a rest. At sea the currents drawn on the map count too: the strong ones carry a ship about 75 km a day, with you or against you, and most a good deal less. So the way back is often longer or shorter than the way out, and may take another course.'));
    later(mine, a, b, j, pic, row, steps);

    function head(id, t) { var h = el('h2', '', t); h.id = id; page.appendChild(h); }
    function h3(t) { page.appendChild(el('h3', '', t)); }
    function table(hs, rows, cls) { var t = el('table', cls || ''), r = el('tr'), w = el('div', 'wide'); hs.forEach(function (h) { r.appendChild(el('th', '', h)); }); t.appendChild(r); rows.forEach(function (v) { var tr = el('tr'); v.forEach(function (c) { add(tr, add(el('td'), typeof c === 'string' ? c : c)); }); t.appendChild(tr); }); w.appendChild(t); page.appendChild(w); return t; }
  }
  function days_(n) { return n === 1 ? 'a day' : n + ' days'; }
  // Worked out once the page is on show: how long the other choice takes, and the way back when there is sea to cross.
  function later(mine, a, b, j, pic, row, steps) {
    function tell(q, k) { var e = ways.querySelector('[data-pace="' + q + '"] span'); if (e) e.textContent = k ? S.span(k.days) : 'no way'; }
    tell(pace, j); setTimeout(function () {
      if (mine !== turn) return; var o = pace === 'safe' ? 'quick' : 'safe', k = way(a, b, o); tell(o, k);
      if ((pace === 'quick' ? j : k) && (pace === 'quick' ? j : k).safest) told_.textContent = 'The safe way is the quickest here, so both are the same.';
      var sea = steps.reduce(function (n, s) { return n + (s.t === 'sea' ? s.km : 0); }, 0); if (sea < 250) return;
      setTimeout(function () {
        if (mine !== turn) return; var r = way(b, a, pace); if (!r) return; var d = r.days - j.days, w = r.days >= 9.75 && j.days >= 9.75 ? Math.round(r.days) - Math.round(j.days) : d, off = S.apart(j, r) >= 90, s = el('span'), l = el('a', '', up(S.span(r.days))); l.href = hash(by, water, pace, food, true);
        add(s, l, Math.abs(d) < .75 && Math.abs(d) < j.days * .04 ? ', much the same' : w > 0 ? ', ' + S.span(w) + ' longer' : ', ' + S.span(-w) + ' shorter', off ? ', and by another course at sea. It is the red line on the map' : ''); var tr = row('The way back', s), g = tr.parentNode; g.insertBefore(tr, g.children[1]);
        if (off && pic.back) pic.back(r);
        setTimeout(function () {      // what the currents do to the whole way, the course round them included
          if (mine !== turn) return; var n = T.trip(a, b, { by: by, water: water, wary: pace !== 'quick', currents: false }); if (!n) return; var t = n.days - j.days; if (Math.abs(t) < .3) return;
          var q = S.apart(n, j) >= 90; g.insertBefore(row('Currents', t > 0 ? 'They save you ' + S.span(t) + (q ? ', and your course bends to ride them' : '') : 'They cost you ' + S.span(-t) + (q ? ', counting the longer course that keeps out of the worst of them' : '')), g.children[2]);
        }, 60);
      }, 60);
    }, 60);
  }
  // Two notes on one place often say the same thing; the second is then left out.
  function same(a, b) { if (!a) return false; var w = function (t) { return (t.toLowerCase().match(/[a-z\u00c0-\u024f']{4,}/g) || []).map(function (x) { return x.slice(0, 6); }); }, A = w(a), B = w(b); return B.filter(function (x) { return A.indexOf(x) >= 0; }).length >= B.length * .38; }
  function note(h, t) { var p = el('p', 'note'); add(p, el('b', '', h + '. '), dot(t)); return p; }
  function foods(a) { var s = el('span'); a.forEach(function (f, n) { add(s, n ? '; ' : '', out(n ? f.n : up(f.n), f.page), f.say ? ', ' + f.say : ''); }); return s; }
  function tabs() {
    ways.textContent = '';
    [[WAYS, by, function (v) { return hash(v); }], [SEAS, water, function (v) { return hash(by, v); }], [PACES, pace, function (v) { return hash(by, water, v); }], [FOODS, food, function (v) { return hash(by, water, pace, v); }]].forEach(function (g, n) {
      var d = el('div', n === 2 ? 'paces' : ''); d.setAttribute('role', 'group'); d.setAttribute('aria-label', ['Over land', 'Over water', 'The way', 'Food'][n]);
      g[0].forEach(function (v) { var on = g[1] === v[0], l = el('a', on ? 'on' : '', v[1]); if (on) l.setAttribute('aria-current', 'true'); l.href = g[2](v[0]) ; if (n === 2) { l.dataset.pace = v[0]; add(l, el('span')); l.title = v[0] === 'safe' ? 'Goes round verges, closed country and dangerous crossings' : 'Takes the shortest time through all of them'; } d.appendChild(l); }); ways.appendChild(d);
    });
    told_.textContent = pace === 'safe' ? 'Safe goes round verges, closed country and dangerous crossings wherever there is a way round.' : 'Quick takes the shortest time, through verges, closed country and dangerous crossings.';
  }

  // ---------- tongues: what is heard, and the fewest that will do ----------
  function tongues(met) {
    var rows = [], sets = [];
    met.forEach(function (m) {
      var f = nationFacts(m.i), serve = []; (f.tongues || []).forEach(function (t) {
        var r = rows.filter(function (q) { return q.n === t.n; })[0]; if (!r) rows.push(r = { n: t.n, page: t.page, use: [], at: [], days: 0 });
        var u = { everyday: 'everyday speech', trade: 'the trade tongue', court: 'the tongue of the court' }[t.use] || t.use; if (r.use.indexOf(u) < 0) r.use.push(u); r.at.push(S.named(m.i)); r.days += m.days + .1; if (t.use !== 'court') serve.push(t.n);
      });
      if (serve.length) sets.push({ i: m.i, t: serve, w: m.days + .1 });
    });
    rows.sort(function (a, b) { return b.days - a.days; });
    var need = [], left = sets.slice(), how = [];
    while (left.length) {
      var best = null, bs = -1; rows.forEach(function (r) { var hit = left.filter(function (s) { return s.t.indexOf(r.n) >= 0; }), v = hit.length + hit.reduce(function (n, s) { return n + s.w; }, 0) * .02; if (v > bs) { bs = v; best = r.n; } });
      var got = left.filter(function (s) { return s.t.indexOf(best) >= 0; }); need.push(best); how.push(best + (need.length === 1 ? ' will do in ' : ' in ') + list(got.map(function (s) { return S.named(s.i); }))); left = left.filter(function (s) { return got.indexOf(s) < 0; });
    }
    return { rows: rows, need: need, how: how.length > 1 ? how.slice(0, -1).join(', ') + ', and ' + how[how.length - 1] + '.' : '' };
  }

  // ---------- tolls ----------
  function tolls(j, d, met, ia, ib) {
    var list = [], sum = 0, seen = {}, been = {}, passed = {}, when = {};
    [ia, ib].forEach(function (i) { if (i >= 0) passed[P[i].n] = 'land'; });
    d.steps.forEach(function (s) { s.places.concat(s.markets, s.villages).forEach(function (o) { var n = P[o.i].n; if (!passed[n]) passed[n] = s.t === 'sea' || s.t === 'boat' ? 'pass' : 'land'; if (when[n] == null) when[n] = o.day; }); [s.from, s.to].forEach(function (i) { if (i != null && i >= 0) { passed[P[i].n] = 'land'; if (when[P[i].n] == null) when[P[i].n] = i === s.from ? s.d0 : s.d1; } }); });
    function put(t, at, m, days, landed, day, spot) {
      if (!m.some(function (x) { return applies(t, x); })) return; if (t.when === 'land' && !landed) return;
      var key = t.what + '|' + t.cost, own = key + '|' + (spot || ''); if (seen[own] || (spot && seen[key + '|'])) return; seen[own] = 1;
      var say, n = t.each === 'day' ? Math.max(1, Math.ceil(days || 1)) : 1, riding = by === 'horse' && m.some(function (x) { return x === 'horse'; }), mine = t.per === 'head' || (t.per === 'beast' && riding);
      if (t.per === 'beast' && by === 'foot') return; if (t.per === 'wagon' && by !== 'wagon') return; if (t.per === 'ship' && !m.some(function (x) { return /ship|galley|barge/.test(x); })) return;
      if (t.cost) { say = money(t.cost * n) + (n > 1 ? ' over ' + n + ' days' : ''); if (mine) sum += t.cost * n; else say += t.per === 'ship' ? ', paid by the master' : t.per === 'wagon' || t.per === 'beast' ? ', paid by the carter' : ''; }
      else if (t.share) say = (t.share >= .099 && t.share <= .101 ? 'A tenth' : t.share === .05 ? 'A twentieth' : t.share === .02 ? 'A fiftieth' : Math.round(t.share * 100) + ' in the hundred') + ' of ' + (t.per === 'ship' ? 'the cargo' : t.per === 'head' ? 'your purse' : 'the goods'); else say = '';
      list.push({ what: t.what, at: at, say: say, day: day });
    }
    d.steps.forEach(function (s) { var m = [mode(s)]; (s.way >= 0 ? [{ i: s.way, km: s.km }] : s.ways).forEach(function (w) { var f = F.routes && F.routes[P[w.i].n]; if (f && f.tolls && w.km >= 30) f.tolls.forEach(function (t) { if (!t.at || t.at === 'border' || passed[t.at]) put(t, link(w.i, P[w.i].t), m, s.d1 - s.d0, s.t !== 'sea', s.d0); }); }); });
    met.forEach(function (m) {
      var ms = {}; d.steps.forEach(function (s) { if (m.port != null ? s.t === 'sea' : s.d0 < m.d1 && s.d1 > m.d0) ms[mode(s)] = 1; }); ms = Object.keys(ms); var w = (P[m.i].w || '').split(', '), key = w[w.length - 1].toUpperCase(), L = (F.lands || {})[key], N = (F.nations || {})[P[m.i].n];
      if (L && L.tolls && !been[key]) { been[key] = 1; L.tolls.forEach(function (t) { if (!t.at || t.at === 'border' || passed[t.at]) put(t, find(key) >= 0 ? link(find(key), P[find(key)].t) : key, ms, m.days, !m.boat, m.d0); }); }
      if (N && N.tolls) N.tolls.forEach(function (t) { if (!t.at || t.at === 'border' || passed[t.at]) put(t, link(m.i, P[m.i].t), ms, m.days, !m.boat, m.d0); });
    });
    Object.keys(passed).forEach(function (n) { var f = F.places && F.places[n]; if (!f || !f.tolls) return; var i = find(n), ms = {}; d.steps.forEach(function (s) { if ([s.from, s.to].indexOf(i) >= 0 || s.places.some(function (o) { return o.i === i; })) ms[mode(s)] = 1; }); if (i === ia) ms[mode(d.steps[0])] = 1; f.tolls.forEach(function (t) { put(t, link(i, P[i].t), Object.keys(ms), 1, passed[n] === 'land', i === ia ? -1 : i === ib ? 1e6 : when[n], n); }); });
    list.sort(function (x, y) { return x.day - y.day; });
    return { list: list, sum: sum };
  }

  // ---------- fares, food and beds ----------
  function costs(j, d, met, tl, nd, ia) {
    var rows = [], total = 0, used = {}, L = F.living || { road: 4, inn: 8 };
    if (!F.fares) return { rows: [], total: 0, choices: [], kitchens: [], eaten: { rations: 0, tavern: 0, fine: 0 } };
    var runs = []; d.steps.forEach(function (s) { var m = mode(s), l = runs[runs.length - 1]; if (m === 'horse' && F.fares.camel && /desert|dunes/.test(S.most(s.ground))) m = 'camel'; if (l && l.m === m && s.t !== 'sea' && s.t !== 'boat') { l.d1 = s.d1; l.to = s; l.days += s.d1 - s.d0; } else runs.push({ m: m, s: s, to: s, d0: s.d0, d1: s.d1, days: s.d1 - s.d0 - (s.wait || 0) }); });
    var NAME = { foot: 'On foot', horse: 'Hire of a horse', camel: 'Hire of a riding camel', wagon: 'A seat on a wagon', barge: 'Barge', galley: 'Galley', ship: 'Ship', sled: 'A place on a sled' };
    runs.forEach(function (r) {
      var f = F.fares[r.m]; if (!f) return; used[r.m] = 1; if (!f.day) return; var day = f.day, times = 1;
      if (r.m === 'barge' && r.s.up > (r.s.stream || 0) / 2) { day *= 2; }
      r.s.ways.forEach(function (w) { var q = F.routes && F.routes[P[w.i].n]; if (q && q.fare_times && w.km > 30) times = Math.max(times, q.fare_times); });
      var c = Math.max(f.min || 0, day * Math.max(.5, r.days)) * times; total += c; rows.push([NAME[r.m] + (r.to.to >= 0 ? ' to ' + S.named(r.to.to) : '') + (r.m === 'barge' ? (day > f.day ? ', upstream' : '') : r.m === 'galley' || r.m === 'ship' ? ', on deck' : ''), S.span(r.days), money(c)]);
    });
    // Each day's bread and bed. A meal at a table needs a house: where the day ends far from one, or on deck, it is rations.
    var eaten = { rations: [0, 0], tavern: [0, 0], fine: [0, 0] }, beds = [0, 0], kitchens = [], M = F.meals || {}, last = null;
    function kitchen(pi, ni) { var p = pi != null && pi >= 0 && F.places && F.places[P[pi].n], w = ni >= 0 ? (P[ni].w || '').split(', ') : [], k = p && p.meals || ni >= 0 && (nationFacts(ni).meals || (F.meals_of || {})[(w[w.length - 1] || '').toUpperCase()]) || null; return M[k] ? k : null; }
    function cook(k, day) { if (k && !kitchens.some(function (o) { return o.k === k; })) kitchens.push({ k: k, m: M[k], day: day }); }
    if (ia >= 0) last = kitchen(ia, T.nationAt(P[ia].x, P[ia].y));
    for (var n = 0; n < Math.max(1, Math.ceil(j.days - .3)); n++) {
      var s = d.steps.filter(function (q) { return q.d0 <= n + .8 && q.d1 > n + .8; })[0] || d.steps[d.steps.length - 1], m = mode(s), at = met.filter(function (q) { return q.d0 <= n + .8 && q.d1 >= n + .8; })[0], NF = at ? nationFacts(at.i) : {}, N = NF.living || L, RF = s.way >= 0 && F.routes && F.routes[P[s.way].n] || {}, R = RF.living || N;
      var house = s.places.concat(s.markets).filter(function (o) { return Math.abs(o.day - n - .8) < .7 && (F.places && F.places[P[o.i].n] ? F.places[P[o.i].n].inn : P[o.i].k !== 'camp'); })[0], deck = m === 'ship' || m === 'barge', open = m === 'galley' && d.open.some(function (o) { return o.d0 <= n + .8 && o.d1 >= n + .8; }), inn = !deck && !open && (m === 'galley' || !!house);
      last = kitchen(inn && house ? house.i : -1, at ? at.i : -1) || last || 'oremi'; if (!M[last]) last = Object.keys(M)[0]; cook(last, n);
      var K = M[last] || {}, times = (at && !deck ? NF.food_times || 1 : 1) * (RF.food_times || 1), f = food; if (!inn || NF.rations_only) f = 'rations'; if (f === 'fine' && !K.fine) f = 'tavern'; if (f === 'tavern' && !K.tavern) f = 'rations';
      eaten[f][0]++; eaten[f][1] += (f === 'rations' ? (K.rations ? K.rations.cost : 3) : 2 * K[f].cost) * times;
      if (inn) { var hb = house && F.places && F.places[P[house.i].n], b = hb && hb.inn && hb.inn.bed || R.bed || N.bed || L.bed || 3; beds[0]++; beds[1] += f === 'fine' ? Math.max(b, L.fine_bed || 10) : b; }
    }
    if (eaten.rations[0]) rows.push(['Rations', days_(eaten.rations[0]), money(eaten.rations[1])]);
    if (eaten.tavern[0]) rows.push(['Tavern meals, two a day', days_(eaten.tavern[0]), money(eaten.tavern[1])]);
    if (eaten.fine[0]) rows.push(['Fine meals, two a day', days_(eaten.fine[0]), money(eaten.fine[1])]);
    if (beds[0]) rows.push([eaten.fine[0] ? 'Beds, in a room with a door' : 'Beds', beds[0] === 1 ? 'a night' : beds[0] + ' nights', money(beds[1])]);
    total += eaten.rations[1] + eaten.tavern[1] + eaten.fine[1] + beds[1];
    var gear = nd.gear.reduce(function (t, o) { return t + o.cost; }, 0), led = nd.guides.reduce(function (t, q) { return t + q.hire.reduce(function (u, h) { return u + h.cost; }, 0); }, 0);
    if (gear) { rows.push(['Equipment', '', money(gear)]); total += gear; }
    if (led) { rows.push(['Guides, for the whole band', days_(nd.guides.reduce(function (t, q) { return t + q.hire.reduce(function (u, h) { return u + h.days; }, 0); }, 0)), money(led)]); total += led; }
    if (tl.sum) { rows.push(['Tolls and dues', '', money(tl.sum)]); total += tl.sum; }
    var choices = []; ['foot', 'horse', 'camel', 'wagon', 'sled', 'barge', 'galley', 'ship'].forEach(function (m) { if (used[m] && F.fares[m].say) choices.push({ foot: 'On foot: ', horse: 'Horses: ', camel: 'Camels: ', wagon: 'Wagons: ', sled: 'Sleds: ', barge: 'Barges: ', galley: 'Galleys: ', ship: 'Ships: ' }[m] + low1(F.fares[m].say) + (F.fares[m].classes && F.fares[m].classes.length > 1 ? ' By the day: ' + list(F.fares[m].classes.map(function (c) { return c.n + ' ' + money(c.day); })) + '.' : '')); });
    ['guide', 'guard'].forEach(function (m) { if (F.fares[m]) choices.push(up(m) + 's: ' + low1(F.fares[m].say)); });
    return { rows: rows, total: total, choices: choices, kitchens: kitchens, nights: beds[0], gear: gear, eaten: { rations: eaten.rations[0], tavern: eaten.tavern[0], fine: eaten.fine[0] } };
  }
  function low1(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  // ---------- the picture of the way ----------
  function picture(j, d, a, b) {
    var f = el('figure'), m = el('div', 'mini'); f.appendChild(m); var cap = el('figcaption'), l = el('a', '', 'Open this journey on the map'); l.href = MAP + '#route=' + hash().slice(1); cap.appendChild(l); f.appendChild(cap); m.setAttribute('role', 'img'); m.setAttribute('aria-label', 'Map of the way');
    setTimeout(function () {
      var top = D.y || 0, left = D.x || 0, bounds = L.latLngBounds([-top - D.h, left], [-top, left + D.w]), hi = devicePixelRatio > 1.4, px = hi ? 512 : 1024;
      var map = L.map(m, { crs: L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(1, -left, -1, -top) }), minZoom: -2.5, maxZoom: 1.5, zoomSnap: .25, zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false, zoomAnimation: false, fadeAnimation: false });
      var q = L.latLngBounds([]); j.track.forEach(function (p) { q.extend([-p[1], p[0]]); }); map.fitBounds(q, { padding: [46, 46], maxZoom: 1.25 });
      new (L.TileLayer.extend({ getTileUrl: function (c) { return 'map/tiles/' + (c.z + (hi ? 2 : 1)) + '/' + c.x + '-' + c.y + '.webp'; } }))('', { tileSize: px, minZoom: -3, maxZoom: 3, minNativeZoom: hi ? -2 : -1, maxNativeZoom: hi ? 1 : 2, bounds: bounds }).addTo(map);
      VMAP_FRAME(map, D, hi);
      function lines(o) { j.runs.forEach(function (r) { if (!r.km) return; L.polyline(j.track.slice(Math.max(0, r.at - (r.at ? 1 : 0)), r.to + 1).map(function (p) { return [-p[1], p[0]]; }), o(r)).addTo(map); }); }
      lines(function () { return { color: '#fff', weight: 8, opacity: .9, interactive: false }; }); lines(function (r) { return { color: '#1c55b8', weight: 4.5, interactive: false, dashArray: r.t === 'wild' ? '9 8' : r.t === 'road' ? null : '.1 8' }; });
      f.back = function (r) {      // the way home, where it takes another course: a thin red line under the blue one
        r.runs.forEach(function (q) { if (!q.km || q.t !== 'sea') return; var l = r.track.slice(Math.max(0, q.at - (q.at ? 1 : 0)), q.to + 1).map(function (p) { return [-p[1], p[0]]; }); L.polyline(l, { color: '#fff', weight: 5, opacity: .8, interactive: false }).addTo(map).bringToBack(); L.polyline(l, { color: '#b3261e', weight: 2.5, interactive: false }).addTo(map); });
        var all = L.latLngBounds(q); r.track.forEach(function (p) { all.extend([-p[1], p[0]]); }); map.fitBounds(all, { padding: [46, 46], maxZoom: 1.25, animate: false }); cap.insertBefore(document.createTextNode('Blue is the way there, red the way back. '), l);
      };
      // Names for the ends and for the greater places on the way, where there is room.
      var put = []; function name(x, y, t, cls) { var pt = map.latLngToContainerPoint([-y, x]), w = t.length * 7 + 14, r = pt.x + w > m.clientWidth - 8, box = [r ? pt.x - w : pt.x, pt.y - 11, r ? pt.x : pt.x + w, pt.y + 11]; if (cls !== 'end' && (put.some(function (o) { return box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]; }))) return; put.push(box); var h = el('span', r ? 'l' : '', t); L.marker([-y, x], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'nm ' + cls, iconSize: [0, 0], html: h.outerHTML }) }).addTo(map); }
      [a, b].forEach(function (e) { var p = typeof e === 'number' ? P[e] : { x: e[0], y: e[1], t: '' }; name(p.x, p.y, p.t, 'end'); });
      var RANK = { capital: 0, city: 1, hub: 2, town: 3, fort: 4, recourse: 5, camp: 6 }; d.places.slice().concat(d.steps.map(function (s) { return { i: s.to }; })).filter(function (o) { return o.i != null && o.i >= 0 && o.i !== a && o.i !== b; }).sort(function (p, q) { return RANK[P[p.i].k] - RANK[P[q.i].k]; }).forEach(function (o) { name(P[o.i].x, P[o.i].y, P[o.i].t, 'by'); });
    }, 0);
    return f;
  }

  document.querySelector('.theme-btn').onclick = function () { var r = document.documentElement, t = r.dataset.theme === 'dark' ? 'light' : 'dark'; r.dataset.theme = t; try { localStorage.setItem('verge-theme', t); } catch (e) {} };
  addEventListener('hashchange', function () { start(); scrollTo(0, 0); }); build(); start();
})();
