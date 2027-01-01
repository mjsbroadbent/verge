/* The page of the NPC generator. What you asked for is kept in the address, so a link brings back the same people:
   npcs.html#nevweik-6-k3f9 or #traveller-the-red-desert-12-k3f9, with -2x1 for a third person drawn again once. */
(function () {
'use strict';
var D = window.NPC_DATA, G = window.NPC(D), BASE = window.NPC_BASE || '', CLIPS = window.NPC_CLIPS !== false, $ = function (id) { return document.getElementById(id); };
var LAND = { 'the-heartland': 'The Heartland', 'the-sea-cities': 'The Sea Cities', 'the-towerlands': 'The Towerlands', 'the-oaklands': 'The Oaklands', 'the-wolfmarch': 'The Wolfmarch', 'the-thunder-hills': 'The Thunder Hills', 'the-hungering-white': 'The Hungering White', 'the-pilgrim-coast': 'The Pilgrim Coast', 'the-lands-under-the-sun': 'The Lands Under the Sun', 'the-wyrm-sea': 'The Wyrm Sea', 'the-red-desert': 'The Red Desert', 'the-coils': 'The Coils', 'the-wildering': 'The Wildering', 'the-gilding': 'The Gilding' };
var MANY = { traveller: 'Travellers', soldier: 'Soldiers', sailor: 'Sailors' };
var S = { mode: 'place', place: null, land: 'the-heartland', n: 6, seed: '', turns: {} }, now = [];
function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function add(to) { for (var i = 1; i < arguments.length; i++) if (arguments[i] != null) to.appendChild(typeof arguments[i] === 'string' ? document.createTextNode(arguments[i]) : arguments[i]); return to; }
function link(x, to) { if (!to) return document.createTextNode(x); var a = el('a', '', x); a.href = BASE + to; return a; }
function plain(s) { return s.normalize('NFKD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase(); }
function slug(s) { return plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function low(s) { return s.replace(/^The /, 'the '); }
function fresh() { return Math.random().toString(36).slice(2, 7).replace(/[^a-z0-9]/g, '') + 'k'; }
var bySlug = {}; G.places.forEach(function (p) { p.q = plain(p.n).replace(/^the /, ''); p.s1 = slug(p.n); bySlug[p.s1] = p; });

// ---------- a tongue and its voice ----------
var voice = new Audio(), playing = null;
function hush() { voice.pause(); if (playing) { playing.classList.remove('playing'); playing.setAttribute('aria-pressed', 'false'); } playing = null; }
voice.addEventListener('ended', hush); voice.addEventListener('error', hush);
function tongue(t) {
  var d = D.tongues[t[0]] || [], s = el('span', 'tongue'), b; add(s, link(t[0], d[0] && 'tongues-of-the-world.html#' + d[0]));
  if (d[1] && CLIPS) { b = el('a', 'row-clip'); b.href = BASE + 'tongues-of-the-world.html?clip=' + d[1] + '#' + d[0]; b.setAttribute('role', 'button'); b.setAttribute('aria-pressed', 'false'); b.title = 'Hear ' + t[0] + ' spoken'; b.setAttribute('aria-label', b.title);
    var go = function () { var was = playing === b; hush(); if (was) return; playing = b; b.classList.add('playing'); b.setAttribute('aria-pressed', 'true'); voice.src = BASE + 'assets/tongues/' + d[1] + '.mp3'; var p = voice.play(); if (p) p.catch(function () { if (playing === b) hush(); }); };
    b.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(); }); b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); go(); } }); add(s, ' ', b); }
  return add(s, t[1] ? ' (' + t[1] + ')' : null);
}
function copy(btn, text) { var was = btn.textContent; function say(x) { btn.textContent = x; setTimeout(function () { btn.textContent = was; }, 1600); }
  function old() { var t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); say(ok ? 'Copied' : 'Copy failed'); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Copied'); }, old); else old(); }

// ---------- what is shown ----------
function placeLink(n) { var p = G.find(n); return p && p.u ? link(low(n), p.u + '.html') : document.createTextNode(low(n)); }
function where(at) { var p = el('p', 'at'); add(p, at.say, at.ship ? add(el('i'), at.ship) : null, at.ship ? at.mid : null, placeLink(at.p), at.ship ? null : at.mid || null, at.p2 ? placeLink(at.p2) : null, at.end); return p; }
function card(x, i) {
  var a = el('article', 'npc'), dl = el('dl'); var nm = el('h3', '', x.name); nm.tabIndex = -1; add(a, nm); add(a, add(el('p', 'who'), x.role + '. ', link(x.people, x.page), ', ' + (x.f ? 'female' : 'male') + ', ' + x.age)); if (x.at) add(a, where(x.at));
  function row(t, v) { add(dl, add(el('div'), el('dt', '', t), typeof v === 'string' ? el('dd', '', v) : v)); }
  row('Looks', x.look + ' ' + x.wear); var dd = el('dd'); x.tongues.forEach(function (t, k) { add(dd, k ? ', ' : null, tongue(t)); }); row('Speaks', dd);
  var sk = x.skills.join(', '); row('Skills', sk.charAt(0).toUpperCase() + sk.slice(1)); var kit = x.kit.join('; '); row('Carries', kit ? kit.charAt(0).toUpperCase() + kit.slice(1) : 'Nothing'); row('Character', x.traits.join('. ') + '.'); if (x.ties.length) { var td = el('dd'); x.ties.forEach(function (t, k) { var l = el('a', '', t.n); l.href = '#'; l.onclick = function (e) { e.preventDefault(); var c = $('people').querySelectorAll('.npc')[t.i]; c.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); c.querySelector('h3').focus({ preventScroll: true }); document.querySelectorAll('.npc.seen').forEach(function (y) { y.classList.remove('seen'); }); c.classList.add('seen'); }; add(td, k ? ' ' : null, t.a, l, t.b); }); row('Ties', td); } add(a, dl);
  if (x.odd) add(a, el('p', 'odd', x.odd + '.'));
  var d = el('div', 'do'), again = el('button', 'quiet', 'Someone else'), cp = el('button', 'quiet', 'Copy'); again.type = cp.type = 'button'; again.setAttribute('aria-label', 'Someone else in place of ' + x.name); cp.setAttribute('aria-label', 'Copy ' + x.name);
  again.onclick = function () { S.turns[i] = (S.turns[i] || 0) + 1; show(true); var b = $('people').querySelectorAll('.npc')[i].querySelector('button'); if (b) b.focus({ preventScroll: true }); }; cp.onclick = function () { copy(cp, G.text(x)); }; add(d, again, cp); return add(a, d);
}
function nation(p) { return D.title[p.c] || ''; }
function sizeOf(p) { return p.p ? (p.p < 100 ? String(p.p) : 'about ' + p.p.toLocaleString('en-CA')) + ' people' : ''; }
function folk(p) { var m = G.country(p).mix.split(' ').map(function (x) { var a = x.split(':'); return [a[0], +a[1]]; }), t = m.reduce(function (a, b) { return a + b[1]; }, 0); return m.sort(function (a, b) { return b[1] - a[1]; }).filter(function (x) { return x[1] / t > .03; }).slice(0, 6).map(function (x) { var q = window.NPC_PEOPLES[x[0]]; return [q.adj || q.n.split('//')[0], q.page + '.html' + (q.hash ? '#' + q.hash : '')]; }); }
function about() {
  var a = $('about'); a.textContent = ''; a.className = S.mode === 'place' ? '' : 'one';
  if (S.mode !== 'place') { var h = el('h2'); add(h, MANY[S.mode] + ' of ', link(low(LAND[S.land]), S.land + '.html')); return add(a, add(el('div'), h, el('p', 'small', { traveller: 'Whoever you might meet on the road there, from near or far.', soldier: 'The land\u2019s own soldiers and the swords it hires, each with a post.', sailor: 'Crews that work these waters, each with a ship.' }[S.mode]))); }
  var p = S.place, l = el('div'), r = el('div'), h2 = el('h2'), n = nation(p), c = G.country(p); add(h2, link(p.n, p.u && p.u + '.html'));
  var line = G.kindName(p) + (n && plain(n) !== plain(p.n) ? ' in ' + low(n) : '') + ', ' + low(LAND[p.land]) + (p.p ? ', ' + sizeOf(p) : ''); add(l, h2, el('p', 'small', line + '.')); if (p.d) add(l, el('p', '', p.d));
  var who = el('p', 'small'); add(who, 'Peoples: '); folk(p).forEach(function (x, i) { add(who, i ? ', ' : null, link(x[0], x[1])); }); add(who, c.b ? '. About ' + c.b + ' in 100 are ' + (c.bname ? low(c.bname.split('//')[0]).toLowerCase().replace(/man$/, 'men') + (/man$/.test(c.bname.split('//')[0]) ? '' : 's') : 'slaves') + '.' : '.'); add(l, who);
  var lv = G.lives(p); if (lv.length) add(l, el('p', 'small', 'Lives by: ' + lv.join(', ') + '.'));
  var s = G.shares(p), k = Object.keys(s).sort(function (x, y) { return s[y] - s[x]; }), dl = el('dl', 'shares'), top = s[k[0]]; add(r, el('p', 'shares-h', 'In every hundred people'));
  k.forEach(function (x) { var d = el('div'), i = el('i'), b = el('dd'); i.style.width = Math.max(1, s[x] * 100 / top) + '%'; add(b, i); add(dl, add(d, el('dt', '', G.cats[x]), b, el('dd', '', s[x] < 1 ? '<1' : String(Math.round(s[x]))))); }); add(r, dl); add(a, l, r);
}
function hash() { var t = Object.keys(S.turns).map(function (i) { return '-' + i + 'x' + S.turns[i]; }).join(''); return '#' + (S.mode === 'place' ? S.place.s1 : S.mode + '-' + S.land) + '-' + S.n + '-' + S.seed + t; }
function show(same) {
  hush(); press(); var box = $('people'); if (S.mode === 'place' && !S.place) { $('about').textContent = ''; box.textContent = ''; return; }
  if (!same) about(); now = S.mode === 'place' ? G.ofPlace(S.place, S.n, S.seed, S.turns) : G.ofLand(S.land, S.mode, S.n, S.seed, S.turns);
  box.textContent = ''; var bar = el('div', 'bar'), cp = el('button', 'quiet', S.n > 1 ? 'Copy all ' + S.n : 'Copy'); cp.type = 'button'; cp.onclick = function () { copy(cp, now.map(G.text).join('\n\n')); };
  if (S.n > 1) { add(bar, el('p', 'small', 'The address of this page keeps these ' + S.n + ' people.'), cp); add(box, bar); }
  var g = el('div', 'folk' + (S.n === 1 ? ' solo' : '')); now.forEach(function (x, i) { add(g, card(x, i)); }); add(box, g);
  var h = hash(); if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { location.hash = h; } }
}
function draw() { S.seed = fresh(); S.turns = {}; show(); }
function press() { [['mode', S.mode], ['count', String(S.n)]].forEach(function (x) { $(x[0]).querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === x[1] ? 'true' : 'false'); }); }); $('f-place').hidden = S.mode !== 'place'; $('f-land').hidden = S.mode === 'place'; $('land').value = S.land; if (document.activeElement !== $('place')) $('place').value = S.place ? S.place.n : ''; }

// ---------- finding a place ----------
var inp = $('place'), drop = $('names'), found = [], cur = 0;
function seek(t) { var s = plain(t.trim()).replace(/^the (?=.)/, ''), a; if (!s) return G.places.filter(function (p) { return p.k === 'city'; }).sort(function (x, y) { return y.p - x.p; }).slice(0, 14);
  a = G.places.map(function (p) { var i = p.q.indexOf(s), l = plain(LAND[p.land] + ' ' + nation(p)); return [i === 0 ? 0 : i > 0 && /[\s-]/.test(p.q[i - 1]) ? 1 : i > 0 ? 2 : s.length > 2 && l.indexOf(s) >= 0 ? 3 : 9, p]; }).filter(function (x) { return x[0] < 9; }); return a.sort(function (x, y) { return x[0] - y[0] || (x[0] === 3 ? y[1].p - x[1].p : x[1].q.length - y[1].q.length || (x[1].q < y[1].q ? -1 : 1)); }).slice(0, 40).map(function (x) { return x[1]; }); }
function offer() { found = seek(inp.value); cur = 0; drop.textContent = ''; found.forEach(function (p, i) { var li = el('li'); li.id = 'nm' + i; li.setAttribute('role', 'option'); add(li, el('b', '', p.n), el('span', '', G.kindName(p) + (nation(p) && nation(p) !== p.n ? ', ' + low(nation(p)) : '') + ', ' + low(LAND[p.land]))); li.onmousedown = function (e) { e.preventDefault(); take(p); }; add(drop, li); });
  if (!found.length) add(drop, add(el('li'), el('span', '', 'No place of that name has people in it.'))); var r = $('f-place').getBoundingClientRect(), f = $('ask').getBoundingClientRect(); drop.style.top = r.bottom - f.top + 'px'; drop.style.right = f.right - r.right + 'px'; drop.hidden = false; inp.setAttribute('aria-expanded', 'true'); light(); }
function light() { for (var i = 0; i < drop.children.length; i++) drop.children[i].setAttribute('aria-selected', i === cur && found.length ? 'true' : 'false'); if (found.length) { inp.setAttribute('aria-activedescendant', 'nm' + cur); drop.children[cur].scrollIntoView({ block: 'nearest' }); } }
function hide() { drop.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); }
function take(p) { hide(); S.place = p; inp.value = p.n; inp.blur(); draw(); }
inp.onfocus = function () { inp.select(); if (!inp.value) offer(); }; inp.oninput = offer; inp.onclick = function () { if (drop.hidden && !inp.value) offer(); };
inp.onkeydown = function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (drop.hidden) offer(); else if (found.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; light(); } } else if (e.key === 'Enter' && !drop.hidden) { e.preventDefault(); if (found[cur]) take(found[cur]); } else if (e.key === 'Escape') { hide(); inp.value = S.place ? S.place.n : ''; } };
inp.onblur = function () { hide(); var v = inp.value.trim(); if (S.place && plain(v) !== plain(S.place.n) || !S.place && v) { var f = v && seek(v)[0]; if (f && f !== S.place) take(f); else inp.value = S.place ? S.place.n : ''; } };

// ---------- the controls ----------
Object.keys(LAND).forEach(function (k) { var o = el('option', '', LAND[k]); o.value = k; add($('land'), o); });
$('mode').onclick = function (e) { var v = e.target.dataset.v; if (!v || v === S.mode) return; if (v !== 'place' && S.mode === 'place' && S.place) S.land = S.place.land; S.mode = v; if (v === 'place' && !S.place) { show(); inp.focus(); } else draw(); };
$('count').onclick = function (e) { var v = +e.target.dataset.v; if (!v) return; S.n = v; draw(); };
$('land').onchange = function () { S.land = this.value; draw(); };
$('ask').onsubmit = function (e) { e.preventDefault(); if (S.mode === 'place' && !S.place) return inp.focus(); draw(); };
var root = document.documentElement; document.querySelector('.theme-btn') && (document.querySelector('.theme-btn').onclick = function () { var t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('verge-theme', t); } catch (e) {} });
function read() { var h = decodeURIComponent(location.hash.slice(1)), m = /^(.+)-(12|1|6)-([a-z0-9]{3,8})((?:-\d+x\d+)*)$/.exec(h), l, p; if (!m) { p = bySlug[slug(h)]; if (h && p) { S.mode = 'place'; S.place = p; draw(); return true; } return false; }
  l = /^(traveller|soldier|sailor)-(.+)$/.exec(m[1]); if (l && LAND[l[2]]) { S.mode = l[1]; S.land = l[2]; } else if (bySlug[m[1]]) { S.mode = 'place'; S.place = bySlug[m[1]]; } else return false;
  S.n = +m[2]; S.seed = m[3]; S.turns = {}; (m[4].match(/\d+x\d+/g) || []).forEach(function (x) { var a = x.split('x'); if (+a[0] < S.n) S.turns[+a[0]] = Math.min(+a[1], 999); }); show(); return true; }
addEventListener('hashchange', function () { var h = location.hash; if (h !== (S.seed ? hash() : '')) read(); });
if (!read()) { S.place = bySlug[window.NPC_START || 'kreskort'] || null; draw(); }
})();
