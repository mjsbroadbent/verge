/* The living parts of the map: the verge swirls turn, a star twinkles beside each, and the colours of
   shifting ground (the Quicklands) wander, and the plateau of Grang fades in and out of sight. Data comes
   from map-data.js (verges, swirls, shift, fade). */
(function () {
  'use strict';
  var D = window.VMAP, U = window.VMAP_UI, V = D.verges || [], S = D.shift || [], map = U && U.map;
  if (!map || !(V.length || S.length)) return;
  var KEY = 'verge-map-still', dpr = Math.min(2, window.devicePixelRatio || 1), T = Math.PI * 2;
  var moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { var kept = localStorage.getItem(KEY); if (kept) moving = kept === 'move'; } catch (e) {}
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

  // ---------- swirls and stars ----------
  var R = 13;                                    // half the size of a mark's own little picture, in map units
  var marks = V.map(function (v) {
    return { x: v[0], y: v[1], k: v[2], n: v[3], sea: v.length < 5, sx: v[4], sy: v[5], sk: v[6], a: rnd(-.35, .35), w: T / rnd(9, 17), b: rnd(0, T), bw: rnd(.7, 1.3),
      p: rnd(0, T), pw: rnd(1.1, 2.3), q: rnd(0, T), qw: rnd(.45, .95), r: rnd(0, T) };
  });
  var pics = [], picsAt = 0;
  function draw_swirls(s) {                      // the six swirls at this closeness
    if (picsAt === s) return;
    picsAt = s; var f = Math.max(.6, s) * dpr * 1.1;
    pics = D.swirls.map(function (w) {
      var c = canvas(2 * R * f, 2 * R * f), g = c.getContext('2d');
      g.scale(f, f); g.translate(R, R); g.lineCap = g.lineJoin = 'round';
      w.forEach(function (p) { g.strokeStyle = p[1]; g.lineWidth = p[2]; g.stroke(new Path2D(p[0])); });
      return c;
    });
  }
  function star(g, x, y, r, a, turn, glow) {
    if (glow > .02) {
      var h = g.createRadialGradient(x, y, 0, x, y, r * 2.1);
      h.addColorStop(0, 'rgba(255,250,214,' + (.85 * glow).toFixed(3) + ')'); h.addColorStop(1, 'rgba(255,250,214,0)');
      g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 2.1, 0, T); g.fill();
    }
    var c = r * .12, w = r * .77;
    g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = a; g.beginPath();
    g.moveTo(0, -r); g.quadraticCurveTo(c, -c, w, 0); g.quadraticCurveTo(c, c, 0, r); g.quadraticCurveTo(-c, c, -w, 0); g.quadraticCurveTo(-c, -c, 0, -r); g.closePath();
    g.lineWidth = Math.max(.7, r * .16); g.lineJoin = 'round'; g.strokeStyle = '#3f2670'; g.stroke(); g.fillStyle = '#fff3b8'; g.fill(); g.restore();
  }

  // One canvas that moves and grows with the map the way Leaflet's own drawing layers do.
  var Swirls = L.Renderer.extend({
    _initContainer: function () { this._container = canvas(1, 1); this._container.style.pointerEvents = 'none'; this._g = this._container.getContext('2d'); },
    _destroyContainer: function () { this._container.remove(); },
    _updatePaths: function () {},
    _update: function () {
      if (this._map._animatingZoom && this._bounds) return;
      L.Renderer.prototype._update.call(this);
      var b = this._bounds, z = b.getSize(), c = this._container;
      L.DomUtil.setPosition(c, b.min);
      c.width = Math.round(z.x * dpr); c.height = Math.round(z.y * dpr); c.style.width = z.x + 'px'; c.style.height = z.y + 'px';
      var s = Math.pow(2, map.getZoom()), o = map.latLngToLayerPoint([0, 0]);
      draw_swirls(s); this._s = s;
      this._seen = marks.filter(function (m) {
        m.px = o.x + m.x * s - b.min.x; m.py = o.y + m.y * s - b.min.y; m.qx = o.x + m.sx * s - b.min.x; m.qy = o.y + m.sy * s - b.min.y;
        return m.px > -40 && m.py > -40 && m.px < z.x + 40 && m.py < z.y + 40;
      });
      this.paint();
    },
    paint: function () {
      var g = this._g, s = this._s, t = clock;
      if (!g || !this._seen) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, this._container.width, this._container.height);
      this._seen.forEach(function (m) {
        var r = R * s * m.k * (1 + .07 * Math.sin(m.bw * t + m.b));
        g.save(); g.translate(m.px, m.py);
        if (m.sea) { r = R * s * m.k; g.translate(r * .07 * Math.sin(.5 * m.bw * t + m.p), r * .09 * Math.sin(m.bw * t + m.b)); g.rotate(.13 * Math.sin(m.bw * t + m.b + 1.2)); } else g.rotate(m.a + m.w * t);
        g.drawImage(pics[m.n], -r, -r, 2 * r, 2 * r); g.restore();
      });
      this._seen.forEach(function (m) {
        if (m.sea) return;
        // mostly a soft flicker, now and then a bright flash
        var f = moving ? .42 * Math.pow(.5 + .5 * Math.sin(m.pw * t + m.p), 2) + .75 * Math.pow(Math.max(0, Math.sin(m.qw * t + m.q)), 14) : .45;
        star(g, m.qx, m.qy, Math.max(2.4, 3 * s * m.sk) * (.66 + .74 * f), Math.min(1, .5 + .9 * f), .22 * Math.sin(.6 * t + m.r), Math.min(1, Math.max(0, f - .3) * 1.5));
      });
    }
  });

  // ---------- ground whose colours wander ----------
  var HUES = ['#ea96b7', '#f5ae74', '#ecd76c', '#a6d883', '#74d0ba', '#84b4ee', '#b394ec', '#e88a80', '#dcb0ea', '#97dfe2'].map(function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); });
  function other(c) { var n; do n = HUES[Math.random() * HUES.length | 0]; while (n === c); return n; }
  var grounds = S.map(function (a) {
    var gw = 34, gh = Math.max(4, Math.round(34 * a.h / a.w)), c = canvas(a.w * 2, a.h * 2), low = canvas(gw, gh), o = { c: c, g: c.getContext('2d'), low: low, lg: low.getContext('2d'), gw: gw, gh: gh, on: false };
    o.px = o.lg.createImageData(gw, gh); o.box = L.latLngBounds([-a.y - a.h, a.x], [-a.y, a.x + a.w]);
    o.spots = []; for (var i = 0; i < 18; i++) { var h = other(null); o.spots.push({ x: Math.random(), y: Math.random(), ax: rnd(.04, .13), ay: rnd(.04, .13), fx: rnd(.1, .32), fy: rnd(.1, .32), p: rnd(0, T), q: rnd(0, T), from: h, to: other(h), t0: -rnd(0, 4), len: rnd(2.2, 6) }); }
    o.mask = new Image(); o.mask.onload = function () { o.on = true; o.paint(); }; o.mask.src = a.m;
    o.paint = function () {
      if (!o.on) return;
      var t = clock, d = o.px.data, k = 0, x, y, i, q, w, W, r, g, b, e, now = o.spots.map(function (p) {
        while (t - p.t0 > p.len) { p.t0 += p.len; p.from = p.to; p.to = other(p.from); p.len = rnd(2.2, 6); }
        var u = Math.max(0, (t - p.t0) / p.len); u = u * u * (3 - 2 * u);
        return [(p.x + p.ax * Math.sin(p.fx * t + p.p)) * gw, (p.y + p.ay * Math.sin(p.fy * t + p.q)) * gh, p.from[0] + (p.to[0] - p.from[0]) * u, p.from[1] + (p.to[1] - p.from[1]) * u, p.from[2] + (p.to[2] - p.from[2]) * u];
      });
      for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) {
        W = r = g = b = 1e-6;
        for (i = 0; i < now.length; i++) { q = now[i]; e = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y); w = 1 / (1 + e * e * .035); W += w; r += w * q[2]; g += w * q[3]; b += w * q[4]; }
        d[k++] = r / W; d[k++] = g / W; d[k++] = b / W; d[k++] = 255;
      }
      o.lg.putImageData(o.px, 0, 0);
      o.g.globalCompositeOperation = 'copy'; o.g.imageSmoothingEnabled = true; o.g.drawImage(low, 0, 0, c.width, c.height);
      o.g.globalCompositeOperation = 'destination-in'; o.g.drawImage(o.mask, 0, 0, c.width, c.height);
    };
    return o;
  });

  // ---------- ground that fades in and out of sight: the plateau of Grang, and the jungle the world sees in its place ----------
  // It is there for a while, goes, and comes back. It stays for anyone who has chosen something on it, and when nothing on the map moves.
  var veil = D.fade && (function (f) {
    var SEEN = 11, GOING = 4, GONE = 10, all = SEEN + 2 * GOING + GONE, at = 0, v = 0, shown = -1, box = L.latLngBounds([-f.y - f.h, f.x], [-f.y, f.x + f.w]), d = document.createElement('div'), pane = map.createPane('veil');
    pane.style.zIndex = 250; pane.style.pointerEvents = 'none'; d.className = 'veil'; d.style.opacity = 0;
    ['tiles', 'terrain'].forEach(function (k) { var i = new Image(); i.className = 'of-' + k; i.alt = ''; i.src = 'map/fade/' + k + '.webp'; d.appendChild(i); });
    new L.SVGOverlay(d, box, { pane: 'veil', interactive: false }).addTo(map);
    var root = document.querySelector('.names'), pick = function (c, i) { return root.querySelector(c + '[data-i="' + i + '"]'); };
    var names = f.i.map(function (i) { return pick('.lb', i); }).filter(Boolean), lands = f.i.map(function (i) { return pick('.ar', i); }).filter(Boolean), ring = pick('.ar', f.u), ways = ring && ring.getAttribute('d'), outer = ways && ways.match(/M[^M]*/g).sort(function (a, b) { return b.length - a.length; })[0];
    function show() {
      var q = Math.round(v * 60) / 60; if (q === shown) return;
      var was = shown > .5, now = q > .5; shown = q; d.style.opacity = q;
      names.forEach(function (e) { e.style.opacity = q ? Math.max(0, 1 - q * 1.25) : ''; });
      if (was === now) return;
      names.concat(lands).forEach(function (e) { e.style.pointerEvents = now ? 'none' : ''; });
      if (ring) ring.setAttribute('d', now ? outer : ways);      // out of sight, the hills have no hole in them
    }
    return { box: box, step: function (dt) {
      if (!moving || names.some(function (e) { return e.classList.contains('on'); })) { at = 0; v = moving ? Math.max(0, v - dt / 1.2) : 0; return show(); }
      if (at || v < .01) at = (at + dt) % all; else { v = Math.max(0, v - dt / 1.2); return show(); }
      var u = at < SEEN ? 0 : at < SEEN + GOING ? (at - SEEN) / GOING : at < SEEN + GOING + GONE ? 1 : (all - at) / GOING;
      v = u * u * (3 - 2 * u); show();
    } };
  })(D.fade);

  var clock = 0, last = 0, turn = 0, busy = false;
  if (S.length) {
    var pn = map.createPane('shift'); pn.style.zIndex = 260; pn.style.pointerEvents = 'none'; pn.style.mixBlendMode = 'multiply';
    grounds.forEach(function (o) { new L.SVGOverlay(o.c, o.box, { pane: 'shift', interactive: false }).addTo(map); });
  }
  map.createPane('swirls').style.zIndex = 300; map.getPane('swirls').style.pointerEvents = 'none';
  var swirls = new Swirls({ pane: 'swirls', padding: .15 }).addTo(map);

  // ---------- the clock: about 30 pictures a second, and nothing at all while the page is out of sight ----------
  function tick(ms) {
    if (!moving) { busy = false; return; }
    requestAnimationFrame(tick);
    if (ms - last < 31) return;
    var dt = Math.min(.1, (ms - last) / 1000); clock += dt; last = ms; turn++;
    swirls.paint(); if (veil) veil.step(dt);
    if (turn % 2) return;
    var seen = map.getBounds();
    grounds.forEach(function (o) { if (seen.intersects(o.box)) o.paint(); });
  }
  function go() { if (moving && !busy) { busy = true; last = performance.now(); requestAnimationFrame(tick); } else if (!moving) { swirls.paint(); if (veil) veil.step(0); } }

  var l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.id = 'moving'; c.checked = moving;
  c.onchange = function () { moving = c.checked; try { localStorage.setItem(KEY, moving ? 'move' : 'still'); } catch (e) {} go(); };
  l.appendChild(c); l.appendChild(document.createTextNode('Moving verges')); document.getElementById('shows').appendChild(l);
  go();
})();
