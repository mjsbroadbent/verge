/* The route finder's sums: the quickest way between two spots on the map, by road, by open country and by water.
   Used by the map (travel.js) and by the journey page (journey.js), and by the tests under node.
   VMAP is map-data.js. VMAP_GROUND is travel-data.js, made from the map file by travel.py: what every spot of ground is.
   VMAP_CURRENTS is travel-currents.js, made by currents.py from the flow behind the current lines on the map. */
(function (glob) {
  'use strict';
  var KM = 3;                                    // kilometres to one unit of the map

  // ---------- how far a day goes, in kilometres ----------
  // 30 a day on foot by road, 80 by galley and 220 under sail are the setting's own; the rest are set by them.
  var LAND = {
    foot:  { road: 30, byroad: 30, track: 29, path: 28, villagepath: 26, plain: 23, hills: 17, mountain: 9, peaks: 5, forest: 15, jungle: 8, marsh: 9, desert: 20, dunes: 14, snow: 24, glacier: 14, ford: .12, wade: .4 },
    horse: { road: 50, byroad: 47, track: 44, path: 36, villagepath: 34, plain: 40, hills: 26, mountain: 9, peaks: 3.5, forest: 20, jungle: 7, marsh: 8, desert: 30, dunes: 20, snow: 24, glacier: 14, ford: .06, wade: .3 },
    wagon: { road: 25, byroad: 23, track: 20, path: 12, villagepath: 14, plain: 13, hills: 8, mountain: 2, peaks: .7, forest: 5, jungle: 2, marsh: 2, desert: 11, dunes: 5, snow: 24, glacier: 12, ford: .4, wade: 1.2 }
  };
  // What the ground does to a road that crosses it.
  var ROUGH = { plain: 1, hills: 1, mountain: .85, peaks: .75, forest: 1, jungle: .85, marsh: .9, desert: 1, dunes: .9, snow: 1, glacier: .9 };
  var WATER = {
    galley: { lane: 80, risk: 80, shore: 80, sea: 60, 'ice sea': 25 },
    ship:   { lane: 220, risk: 220, shore: 160, sea: 200, 'ice sea': 45 }
  };
  var BOAT = { down: 65, up: 28, lake: 45 };
  var SLED = 45;                                 // on a sled road or the ice sledges
  var IN_VERGE = { off: .6, road: .75, water: .7 };
  // Days spent getting into a boat and out of one.
  var PORT = .5, MART = 1, FISHER = 1.5, WILD = 4, WILD_FELT = 12, ASHORE = .25, BEACH = .5, BEACH_FELT = 6, HAIL = 1.5, BARGE = .25;
  var WARY = 4, GUARDED = 2;                     // how much longer a way round may be before a verge is worth it, and before a road through one is
  var SHUT = 8, SHUT_QUICK = 2;                  // the same for a road or a country closed to travellers, going safely and going quickly
  var HASTE = .15, RESTED = 7 / 6;               // someone in a hurry: how much of PATHLESS is left, and every seventh day on the road counted as the rest it is
  var ONEWAY = 5;                                // how much longer a way round may be before a ship fights its way up a lane that runs one way only
  var ROUGH_SEA = .6;                            // how fast a ship goes in broken water
  var STEERAGE = .25;                            // however strong the stream against it, a ship makes this much of its speed (it waits for wind, or keeps to the edge)
  var PATHLESS = { plain: 1.2, hills: 1.25, forest: 1.3, desert: 1.25, dunes: 1.3, snow: 1.15, marsh: 1.5, jungle: 1.4, mountain: 2.2, peaks: 3, glacier: 1.4 };  // why people keep to roads
  var OFFSHORE = 1.6;                            // a galley far from a beach has nowhere to spend the night

  var ROADS = { road: 1, byroad: 1, track: 1, path: 1, villagepath: 1 }, LANES = { sea: 1, risk: 1, barge: 1 };
  var SETTLED = { capital: 1, city: 1, town: 1, fort: 1, hub: 1, recourse: 1, camp: 1, market: 1, village: 1 };
  var SPOTS = { capital: 1, city: 1, town: 1, market: 1, fort: 1, hub: 1, recourse: 1, camp: 1, village: 1, site: 1, bridge: 1, feature: 1, vergeplace: 1 };

  function unpack(s, n) {
    var b = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'), out = new Uint8Array(n), i = 0, o = 0, v, len, sh, c;
    while (i < b.length) {
      v = b.charCodeAt(i++); len = 0; sh = 0;
      do { c = b.charCodeAt(i++); len += (c & 127) << sh; sh += 7; } while (c & 128);
      out.fill(v, o, o + len); o += len;
    }
    return out;
  }
  // 'M1 2 C…' to a list of lines, each a list of points no closer than `gap`.
  function trace(d, gap) {
    return d.split('M').slice(1).map(function (s) {
      var pts = [], first = true, last;
      s.split('C').forEach(function (seg) {
        var n = (seg.match(/-?[\d.]+/g) || []).map(Number), k;
        if (first) { pts.push([n[0], n[1]]); first = false; return; }
        for (k = 0; k + 5 < n.length; k += 6) {
          var a = last || pts[pts.length - 1], far = Math.hypot(n[k + 4] - a[0], n[k + 5] - a[1]), m = Math.max(1, Math.round(far / 1.5)), q, t, u;
          for (q = 1; q <= m; q++) { t = q / m; u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * n[k] + 3 * u * t * t * n[k + 2] + t * t * t * n[k + 4], u * u * u * a[1] + 3 * u * u * t * n[k + 1] + 3 * u * t * t * n[k + 3] + t * t * t * n[k + 5]]); }
          last = [n[k + 4], n[k + 5]];
        }
      });
      var out = [pts[0]];
      pts.forEach(function (p, i) { var e = out[out.length - 1]; if (Math.hypot(p[0] - e[0], p[1] - e[1]) >= gap || (i === pts.length - 1 && i)) out.push(p); });
      return out;
    });
  }

  function Travel(D, G, shapes, flow) {
    var P = D.places, W = G.w, H = G.h, N = W * H, X0 = G.x, Y0 = G.y, C = G.cell;
    var ground = unpack(G.ground, N), verge = unpack(G.verge, N), river = unpack(G.river, N), kinds = G.kinds, id = {};
    var tame = {}; (G.dangers || []).forEach(function (n) { tame[G.verges.indexOf(n) + 1] = true; });      // bad ground that is no verge: to be warned of and gone round, but nobody is slower in it
    var slows = verge.map(function (v) { return v && !tame[v] ? v : 0; });
    // A verge nobody gets across (the Waking Hills round the plateau of Grang). `walled` says which of them a cell lies inside of, so that a way in or out is refused before the whole world is searched for it.
    var barred = {}, walled = new Uint8Array(N); (G.sealed || []).forEach(function (n) { barred[G.verges.indexOf(n) + 1] = true; });
    (G.sealed || []).forEach(function (n) {
      var v = G.verges.indexOf(n) + 1, x0 = W, x1 = 0, y0 = H, y1 = 0, c, x, y, out = {}, go = [];
      for (c = 0; c < N; c++) if (verge[c] === v) { x = c % W; y = (c - x) / W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      function see(x, y) { var k = y * W + x; if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && verge[k] !== v && !out[k]) { out[k] = 1; go.push(k); } }
      for (x = x0; x <= x1; x++) { see(x, y0); see(x, y1); } for (y = y0; y <= y1; y++) { see(x0, y); see(x1, y); }
      while (go.length) { c = go.pop(); x = c % W; y = (c - x) / W; for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) see(x + i, y + j); }
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { c = y * W + x; if (verge[c] === v || !out[c]) walled[c] = v; }
    });
    kinds.forEach(function (k, i) { id[k] = i; });
    var wet = kinds.map(function (k) { return k === 'sea' || k === 'shore' || k === 'ice sea' ? 1 : k === 'lake' ? 2 : 0; });
    function cellAt(x, y) { var c = Math.floor((x - X0) / C), r = Math.floor((y - Y0) / C); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; }
    function cx(c) { return X0 + (c % W + .5) * C; } function cy(c) { return Y0 + (Math.floor(c / W) + .5) * C; }

    // ---------- the ocean currents: how far they carry a ship in a day, east (cu) and south (cv), in kilometres ----------
    var cu = null, cv = null, swift = 0; (function () {
      if (!flow) return; var n = flow.w * flow.h, b = unpack(flow.flow, n), i, v; cu = new Float32Array(n); cv = new Float32Array(n);
      for (i = 0; i < n; i++) if (b[i]) { v = ((b[i] - 1) % flow.steps + 1) * flow.unit; var a = Math.floor((b[i] - 1) / flow.steps) / 32 * 2 * Math.PI; cu[i] = v * Math.cos(a); cv[i] = v * Math.sin(a); swift = Math.max(swift, v); }
    })();
    // Water that shakes a ship apart where two currents meet. It is slow, and a careful master goes round it.
    var roughSea = new Uint8Array(N), roughs = (flow && flow.rough) || []; roughs.forEach(function (o, n) {
      var i, d = o.d, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; d.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      for (var y = y0; y <= y1; y += C) for (var x = x0; x <= x1; x += C) { var c = cellAt(x, y), k = false, j; if (c < 0) continue; for (i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > y) !== (d[j][1] > y) && x < (d[j][0] - d[i][0]) * (y - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) k = !k; if (k) roughSea[c] = n + 1; }
    });
    function flowAt(x, y) { var c = Math.floor((x - flow.x) / flow.cell), r = Math.floor((y - flow.y) / flow.cell); return c < 0 || r < 0 || c >= flow.w || r >= flow.h ? -1 : r * flow.w + c; }
    // The way a ship of speed v makes good along (dx, dy), a line one long: it steers up into a stream from the side, so that costs it a little too.
    function madeGood(v, x, y, dx, dy) {
      var k = cu ? flowAt(x, y) : -1; if (k < 0 || (!cu[k] && !cv[k])) return v;
      var along = cu[k] * dx + cv[k] * dy, side = cu[k] * dy - cv[k] * dx; return Math.max(v * STEERAGE, along + Math.sqrt(Math.max(0, v * v - side * side)));
    }

    // ---------- the net of roads, lanes, rivers and places laid over the ground ----------
    var nx = [], ny = [], nt = [], nr = [], head = [], next = [], to = [], len = [], cls = [], cellHead = new Int32Array(N).fill(-1), cellNext = [], cellNode = [];
    function node(x, y, t, r) { nx.push(x); ny.push(y); nt.push(t); nr.push(r); head.push(-1); return nx.length - 1; }
    function arc(a, b, l, c) { to.push(b); len.push(l); cls.push(c); next.push(head[a]); head[a] = to.length - 1; }
    function both(a, b, l, c, back) { arc(a, b, l, c); arc(b, a, l, back || c); }
    // A tie between a cell and a node: `inn` is the kind of step from the cell to the node, `out` the way back.
    var tieIn = [], tieOut = [], tieLen = [];
    function tie(c, n, l, inn, out) { cellNode.push(n); tieIn.push(inn); tieOut.push(out); tieLen.push(l); cellNext.push(cellHead[c]); cellHead[c] = cellNode.length - 1; arc(n, N0(c), l, out); }
    function N0(c) { return -1 - c; }            // cells are kept as negative numbers in the net's own lists
    var hash = {}, HS = 4;
    function put(n) { var k = Math.floor(nx[n] / HS) + ',' + Math.floor(ny[n] / HS); (hash[k] = hash[k] || []).push(n); }
    function near(x, y, r, ok) {
      var out = [], a = Math.floor((x - r) / HS), b = Math.floor((x + r) / HS), c = Math.floor((y - r) / HS), d = Math.floor((y + r) / HS), i, j;
      for (i = a; i <= b; i++) for (j = c; j <= d; j++) (hash[i + ',' + j] || []).forEach(function (n) { var q = Math.hypot(nx[n] - x, ny[n] - y); if (q <= r && ok(n)) out.push([q, n]); });
      return out.sort(function (p, q) { return p[0] - q[0]; });
    }
    var line = [], ends = [], lines = 0;         // which single line a node is part of
    (D.routes || []).forEach(function (r, ri) {
      if (!ROADS[r.k] && !LANES[r.k]) return;
      trace(r.d, 1.2).forEach(function (pts) {
        var was = -1, ln = lines++;
        pts.forEach(function (p, i) {
          // A ship lane is water however narrow the strait is, even where the grid of cells is too coarse to show it.
          var under = LANES[r.k] && r.k !== 'barge' ? cellAt(p[0], p[1]) : -1; if (under >= 0 && !wet[ground[under]]) ground[under] = id.shore;
          var n = node(p[0], p[1], ROADS[r.k] ? 'road' : r.k === 'barge' ? 'river' : 'lane', ri); line[n] = ln; put(n);
          if (was >= 0) both(was, n, Math.hypot(nx[was] - p[0], ny[was] - p[1]), r.k);
          if (!i || i === pts.length - 1) ends.push(n);
          was = n;
        });
      });
    });
    var roadCount = nx.length, laneEnd = {}; ends.forEach(function (n) { if (nt[n] === 'lane') laneEnd[n] = 1; });
    (function () {
      for (var n = 0; n < roadCount; n++) {
        var end = ends.indexOf(n) >= 0, t = nt[n]; if (t === 'river') continue;
        var seen = {}, r = t === 'road' ? (end ? 3.5 : 1.6) : (end ? 7 : 2.5);
        near(nx[n], ny[n], r, function (m) { return nt[m] === t && line[m] !== line[n]; }).forEach(function (q) {
          if (seen[line[q[1]]]) return; seen[line[q[1]]] = 1; both(n, q[1], q[0], t === 'road' ? 'join' : 'sea');
        });
        var c = cellAt(nx[n], ny[n]); if (c < 0) continue;
        if (t === 'road' && !wet[ground[c]]) tie(c, n, 0, 'step', 'step');
        if (t === 'lane') { var w = shoreCell(nx[n], ny[n], 3, 1); if (w >= 0) tie(w, n, 0, 'step', 'step'); }
      }
    })();
    // The nearest cell of a kind of water (1 the sea, 2 a lake, 0 dry land) within r of a spot.
    function shoreCell(x, y, r, want) {
      var c0 = Math.floor((x - X0) / C), r0 = Math.floor((y - Y0) / C), m = Math.ceil(r / C), best = -1, bd = r + .01, i, j;
      for (j = Math.max(0, r0 - m); j <= Math.min(H - 1, r0 + m); j++) for (i = Math.max(0, c0 - m); i <= Math.min(W - 1, c0 + m); i++) {
        var c = j * W + i, d; if (wet[ground[c]] !== want) continue;
        d = Math.hypot(cx(c) - x, cy(c) - y); if (d < bd) { bd = d; best = c; }
      }
      return best;
    }
    // Rivers a barge can use. They run from the head down to the mouth.
    var streams = [];
    G.rivers.forEach(function (rv, ri) {
      var was = -1, last = -1;
      rv.forEach(function (p) {
        var rc = cellAt(p[0], p[1]), rk = rc < 0 ? '' : kinds[ground[rc]];
        if (p[2] < NAVIGABLE || rk === 'peaks' || rk === 'glacier' || (rk === 'mountain' && p[2] < 1.4)) { was = -1; return; }
        if (was >= 0 && Math.hypot(nx[was] - p[0], ny[was] - p[1]) < 1.2) return;
        var n = node(p[0], p[1], 'river', ri); line[n] = -1 - ri; put(n);
        if (was >= 0) { var l = Math.hypot(nx[was] - p[0], ny[was] - p[1]); arc(was, n, l, 'down'); arc(n, was, l, 'up'); }
        was = last = n;
      });
      if (last >= 0) streams.push(last);
    });
    var allRivers = nx.length;
    streams.forEach(function (n) {
      var x = nx[n], y = ny[n];
      near(x, y, 6, function (m) { return nt[m] === 'river' && line[m] !== line[n] && m >= roadCount; }).slice(0, 1).forEach(function (q) { both(n, q[1], q[0], 'down', 'up'); });
      var lake = shoreCell(x, y, 6, 2), sea = shoreCell(x, y, 6, 1);
      if (lake >= 0) tie(lake, n, 1, 'lake', 'lake');
      if (sea >= 0) tie(sea, n, 1, 'port', 'port');
    });
    (function () {
      // Every third spot of a river is a landing. It is counted along each river by itself, so that a new road elsewhere never moves one.
      var along = {}, landing = {}; nt.forEach(function (t, q) { if (t === 'river' && q < allRivers) { along[line[q]] = (along[line[q]] || 0) + 1; landing[q] = along[line[q]] % 3 === 0; } });
      for (var n = 0; n < allRivers; n++) {
        if (nt[n] !== 'river') continue;
        var c = cellAt(nx[n], ny[n]); if (c < 0) continue;
        if (wet[ground[c]] === 2) tie(c, n, 0, 'step', 'step');
        else if (landing[n] && !wet[ground[c]]) tie(c, n, 0, P.some(function (p) { return SETTLED[p.k] && p.k !== 'village' && p.k !== 'camp' && Math.abs(p.x - nx[n]) < 10 && Math.abs(p.y - ny[n]) < 10; }) ? 'quay' : 'hail', 'ashore');
        if (n < roadCount) near(nx[n], ny[n], 3, function (m) { return m >= roadCount && nt[m] === 'river'; }).slice(0, 1).forEach(function (q) { both(n, q[1], q[0], 'join-river'); });
      }
    })();
    // Every marked place: its own ground, the roads that touch it, and its harbour or landing.
    var spot = {};
    P.forEach(function (p, i) { if (SPOTS[p.k]) spot[i] = settle(p.x, p.y, 'place', i, SETTLED[p.k] ? (p.k === 'village' || p.k === 'camp' ? 'fisher' : p.k === 'market' ? 'mart' : 'port') : 'wild', p.k === 'capital' ? 17 : p.k === 'city' ? 8 : 5); });
    function settle(x, y, t, i, port, reachOut) {
      var n = node(x, y, t, i), c = cellAt(x, y), seen = {}, dry = c >= 0 && !wet[ground[c]] ? c : shoreCell(x, y, 5, 0), got = 0;
      near(x, y, 4, function (m) { return nt[m] === 'road'; }).forEach(function (q) { if (!seen[line[q[1]]]) { seen[line[q[1]]] = 1; both(n, q[1], q[0], 'join'); } });
      if (dry >= 0) tie(dry, n, Math.hypot(cx(dry) - x, cy(dry) - y) > 2 * C ? 2 : 0, 'step', 'step');
      if (port !== 'wild' || dry < 0) {
        var oct = {}, r = port === 'wild' ? 12 : reachOut || 5, m = Math.ceil(r / C), c0 = Math.floor((x - X0) / C), r0 = Math.floor((y - Y0) / C), a, b;
        for (b = Math.max(0, r0 - m); b <= Math.min(H - 1, r0 + m); b++) for (a = Math.max(0, c0 - m); a <= Math.min(W - 1, c0 + m); a++) {
          var q = b * W + a, w = wet[ground[q]], d; if (!w) continue;
          d = Math.hypot(cx(q) - x, cy(q) - y); if (d > r) continue;
          var o = w + ':' + Math.floor((Math.atan2(cy(q) - y, cx(q) - x) + Math.PI) / (Math.PI / 4)); if (!oct[o] || oct[o][0] > d) oct[o] = [d, q];
        }
        Object.keys(oct).forEach(function (o) { tie(oct[o][1], n, 0, 'ashore', o[0] === '2' ? 'quay' : port === 'wild' ? 'port' : port); got++; });
        // A sea lane that ends just off a town is its harbour's, even where the grid puts the water a little too far away (Vosakot).
        if (t === 'place' && SETTLED[P[i].k] && !Object.keys(oct).some(function (o) { return o[0] === '1'; })) near(x, y, 8, function (m) { return laneEnd[m]; }).slice(0, 1).forEach(function (q) { arc(n, q[1], q[0], port); arc(q[1], n, q[0], 'ashore'); got++; });
        near(x, y, reachOut || 5, function (m) { return nt[m] === 'river'; }).forEach(function (q) { if (!seen[line[q[1]]]) { seen[line[q[1]]] = 1; arc(n, q[1], q[0], 'quay'); arc(q[1], n, q[0], 'ashore'); } });
      }
      return n;
    }

    // ---------- what one step costs ----------
    // Returns the days a step takes; `wary` also gives the days it feels like to someone keeping out of trouble.
    function pace(o) {
      var L = LAND[o.by] || LAND.foot, S = o.water === 'none' ? null : WATER[o.water] || WATER.ship, v = kinds.map(function (k, i) {
        if (wet[i] === 2) return S ? BOAT.lake : 0;
        if (wet[i] === 1) return S ? S[k] : 0;
        return L[k] || 0;
      });
      var top = Math.max.apply(null, v.concat([L.road, SLED, S ? S.lane : 0])), wary = o.wary !== false; if (S && o.currents !== false) top += swift;
      return { L: L, S: S, slow: v.map(function (n) { return n ? KM / n : Infinity; }), far: kinds.map(function (k) { return S && o.water === 'galley' && k === 'sea' ? (wary ? OFFSHORE : 1) : PATHLESS[k] ? (wary ? PATHLESS[k] : RESTED * (1 + (PATHLESS[k] - 1) * HASTE)) : 1; }), top: top, wary: wary ? WARY : 1, guarded: wary ? GUARDED : 1, shut: wary ? SHUT : SHUT_QUICK, rested: wary ? 1 : RESTED, wild: wary ? WILD_FELT : WILD, beach: wary ? BEACH_FELT : BEACH, still: o.currents === false };
    }
    // A red pillar holds the water still along the calm lane: no current, and no verge reaches it.
    var calm = {}; (D.routes || []).forEach(function (r, i) { if (r.i >= 0 && P[r.i].n === 'The calm lane') calm[i] = 1; });
    // The fire that made the Glass Ford killed the verges under it: a mile is a mile there, and nothing beside it can reach a traveller who stays on it (`quiets` in travel-facts.json).
    var glass = {}; (D.routes || []).forEach(function (r, i) { if (r.i >= 0 && P[r.i].n === 'The Glass Ford road') glass[i] = 1; });
    function sled(r) { return r >= 0 && D.routes[r] && D.routes[r].i >= 0 && /sled/i.test(P[D.routes[r].i].n); }
    // days for one arc of the net from node n
    function arcDays(A, n, m, l, c) {
      var g, k, v, s, tide = false;
      if (c === 'step') return 0;
      if (c === 'lake') return A.S ? l * KM / BOAT.lake : Infinity;
      if (c === 'port') return A.S ? PORT : Infinity;
      if (c === 'mart') return A.S ? MART : Infinity;
      if (c === 'fisher') return A.S ? FISHER : Infinity;
      if (c === 'quay') return A.S ? BARGE : Infinity;
      if (c === 'hail') return A.S ? HAIL : Infinity;
      if (c === 'ashore') return A.S ? ASHORE : Infinity;
      if (c === 'down' || c === 'up') { v = A.S ? BOAT[c] : 0; s = 'water'; }
      else if (c === 'barge' || c === 'join-river') { v = A.S ? 40 : 0; s = 'water'; }
      else if (c === 'sea' || c === 'risk') { v = A.S ? A.S[c === 'sea' ? 'lane' : 'risk'] : 0; s = 'water'; tide = cu && !A.still && !calm[nr[n]]; }
      else {
        g = cellAt(nx[n], ny[n]); k = g < 0 ? 'plain' : kinds[ground[g]]; s = 'road';
        if (c === 'join') v = Math.max(A.L[k] || 0, A.L.path * (ROUGH[k] || .9)); else v = (sled(nr[n]) ? SLED : A.L[c]) * (ROUGH[k] || .9);
      }
      g = cellAt(nx[n], ny[n]); if (g >= 0 && slows[g] && !calm[nr[n]] && !glass[nr[n]]) v *= IN_VERGE[s];
      if (tide && v && m !== n) { k = Math.hypot(nx[m] - nx[n], ny[m] - ny[n]); if (k) v = madeGood(v, (nx[n] + nx[m]) / 2, (ny[n] + ny[m]) / 2, (nx[m] - nx[n]) / k, (ny[m] - ny[n]) / k); }
      return v ? l * KM / v : Infinity;
    }
    function feels(A, n, c, days) {
      var g = cellAt(nx[n], ny[n]), r = nr[n], f = c === 'risk' ? A.wary : g >= 0 && verge[g] && !(LANES[c] && calm[r]) && !(ROADS[c] && glass[r]) ? (ROADS[c] ? A.guarded : A.wary) : 1;
      if ((ROADS[c] && r >= 0 && shutWay[r]) || (g >= 0 && land && shutLand[land[g]] && nt[n] !== 'river')) f *= A.shut;
      return days * f * (ROADS[c] || c === 'join' ? A.rested : 1);
    }
    // Ways and countries a traveller may not use. land: which country each cell is in, by the order of `nations`.
    var shutWay = {}, shutLand = [], land = null, nations = [];
    (function () {
      var re = /<path class="ar a-nation" data-i="(\d+)" d="([^"]*)"/g, m; if (!shapes) return; land = new Uint8Array(N);
      nations.push(-1); shutLand.push(0);
      while ((m = re.exec(shapes))) {
        nations.push(+m[1]); shutLand.push(0); var no = nations.length - 1, edges = [], y0 = H, y1 = -1;
        m[2].split('M').slice(1).forEach(function (ring) {
          var q = ring.match(/-?[\d.]+/g).map(Number), i, n = q.length / 2;
          for (i = 0; i < n; i++) { var j = (i + 1) % n, ax = (q[2 * i] - X0) / C - .5, ay = (q[2 * i + 1] - Y0) / C - .5, bx = (q[2 * j] - X0) / C - .5, by = (q[2 * j + 1] - Y0) / C - .5; if (ay !== by) edges.push(ay < by ? [ay, by, ax, (bx - ax) / (by - ay)] : [by, ay, bx, (bx - ax) / (by - ay)]); y0 = Math.min(y0, ay, by); y1 = Math.max(y1, ay, by); }
        });
        for (var y = Math.max(0, Math.ceil(y0)); y <= Math.min(H - 1, y1); y++) {
          var xs = []; edges.forEach(function (e) { if (e[0] <= y && e[1] > y) xs.push(e[2] + (y - e[0]) * e[3]); }); xs.sort(function (a, b) { return a - b; });
          for (var k = 0; k + 1 < xs.length; k += 2) for (var x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(W - 1, xs[k + 1]); x++) if (!land[y * W + x]) land[y * W + x] = no;
        }
      }
    })();
    // facts: travel-facts.js. A country or a road marked closed there is gone round wherever it can be.
    function shut(facts) {
      nations.forEach(function (i, n) { var f = i >= 0 && facts.nations && facts.nations[P[i].n]; shutLand[n] = f && f.closed ? 1 : 0; });
      (D.routes || []).forEach(function (r, n) { var f = r.i >= 0 && facts.routes && facts.routes[P[r.i].n]; shutWay[n] = !!(f && f.closed); });
    }
    // The Tether road runs one way, towards Sushan: nobody sails home against the Wheel. Ships go back by the home coast, which leaves it and joins it again.
    // Between those two points the water on both sides of the lane carries the lane's direction, and a ship going against it counts every mile ONEWAY times.
    var laneU = new Float32Array(nx.length), laneV = new Float32Array(nx.length), waterU = null, waterV = null; (function () {
      var out = [], back = [], REACH = 50, KEEP = 16, i, n, lo = 1e9, hi = -1, r, near2 = new Float32Array(N).fill(1e9);
      for (n = 0; n < roadCount; n++) { r = nt[n] === 'lane' && nr[n] >= 0 && D.routes[nr[n]].i >= 0 ? P[D.routes[nr[n]].i].n : ''; if (r === 'The Tether road') out.push(n); else if (r === 'The home coast') back.push(n); }
      if (!out.length || !back.length) return; out = out.filter(function (n) { return line[n] === line[out[0]]; });
      back.forEach(function (b, k) { if (k && k < back.length - 1 && line[back[k - 1]] === line[b] && line[back[k + 1]] === line[b]) return; out.forEach(function (n, i) { if (Math.hypot(nx[n] - nx[b], ny[n] - ny[b]) < 6) { lo = Math.min(lo, i); hi = Math.max(hi, i); } }); });
      if (hi <= lo) return; waterU = new Float32Array(N); waterV = new Float32Array(N);
      function each(n, R, f) { for (var y = ny[n] - R; y <= ny[n] + R; y += C) for (var x = nx[n] - R; x <= nx[n] + R; x += C) { var c = cellAt(x, y), q = c < 0 ? 1e9 : Math.hypot(cx(c) - nx[n], cy(c) - ny[n]); if (q <= R) f(c, q); } }
      for (i = lo; i <= hi; i++) { n = out[i]; var a = out[Math.max(lo, i - 3)], z = out[Math.min(hi, i + 3)], k = Math.hypot(nx[z] - nx[a], ny[z] - ny[a]) || 1; laneU[n] = (nx[z] - nx[a]) / k; laneV[n] = (ny[z] - ny[a]) / k;
        each(n, REACH, function (c, q) { if (q < near2[c]) { near2[c] = q; waterU[c] = laneU[n]; waterV[c] = laneV[n]; } }); }
      back.forEach(function (b) { each(b, KEEP, function (c) { waterU[c] = waterV[c] = 0; }); });
    })();
    function against(u, v, dx, dy) { return u * dx + v * dy < -.3 ? ONEWAY : 1; }
    // A slow drift in how good the going is, so that a way over open country bends as a real one does.
    var drift = new Float32Array(N); (function () {
      var S = 14, w = Math.ceil(W / S) + 2, h = Math.ceil(H / S) + 2, v = new Float32Array(w * h), i, s = 7;
      for (i = 0; i < v.length; i++) { s = (s * 16807) % 2147483647; v[i] = s / 2147483647; }
      for (i = 0; i < N; i++) { var x = i % W / S, y = Math.floor(i / W) / S, a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, k = b * w + a; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q);
        drift[i] = .8 + .4 * ((v[k] * (1 - p) + v[k + 1] * p) * (1 - q) + (v[k + w] * (1 - p) + v[k + w + 1] * p) * q); }
    })();
    function mood(A, c, g, w) { return (verge[c] || roughSea[c] ? A.wary : 1) * (land && !w && shutLand[land[c]] ? A.shut : 1) * A.far[g] * drift[c]; }

    // ---------- the search ----------
    // Best-first over the cells and the net together, always taking the spot that could still give the quickest whole way.
    var cost, prev, stamp, turn = 0, heap = new Int32Array(1 << 16), key = new Float64Array(1 << 16), size = 0;
    function push(n, k) {
      if (size === heap.length) { var h = new Int32Array(size * 2), q = new Float64Array(size * 2); h.set(heap); q.set(key); heap = h; key = q; }
      var i = size++, p; while (i) { p = (i - 1) >> 1; if (key[p] <= k) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = n; key[i] = k;
    }
    function pop() {
      var n = heap[0], v, k, i = 0, c; size--; if (size) { v = heap[size]; k = key[size]; while ((c = 2 * i + 1) < size) { if (c + 1 < size && key[c + 1] < key[c]) c++; if (key[c] >= k) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = v; key[i] = k; }
      return n;
    }
    function within(n) { var c = cellAt(nx[n], ny[n]); return c < 0 ? 0 : walled[c]; }
    // The country behind a sealed verge that keeps two places apart, as a place of the map, or -1.
    function hides(a, b) {
      var i, n, c; for (i = 0; i < 2; i++) { n = [a, b][i]; c = typeof n === 'number' ? cellAt(P[n].x, P[n].y) : cellAt(n[0], n[1]); if (c >= 0 && walled[c] && land && land[c] && shutLand[land[c]]) return nations[land[c]]; }
      return -1;
    }
    function find(from, dest, o) {
      if (within(from) !== within(dest)) return null;
      var A = pace(o), T = N + nx.length, a = N + from, z = N + dest, zx = nx[dest], zy = ny[dest], hs = .8 * KM / A.top, i, k, count = 0;
      if (!cost || cost.length < T) { cost = new Float64Array(T + 64); prev = new Int32Array(T + 64); stamp = new Uint32Array(T + 64); turn = 0; }
      turn++; size = 0; stamp[a] = turn; cost[a] = 0; prev[a] = -1; push(a, 0);
      var done = new Uint8Array(T);
      var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], DL = [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2];
      function reach(n, was, d, x, y) {
        if (done[n] || !(d < Infinity) || (stamp[n] === turn && cost[n] <= d)) return;
        stamp[n] = turn; cost[n] = d; prev[n] = was; push(n, d + Math.hypot(x - zx, y - zy) * hs);
      }
      while (size) {
        var n = pop(); if (done[n]) continue; done[n] = 1; count++;
        if (n === z) break;
        var d0 = cost[n], m, e;
        if (n >= N) {
          m = n - N;
          for (e = head[m]; e >= 0; e = next[e]) {
            var days = arcDays(A, m, to[e], len[e], cls[e]); if (days === Infinity) continue;
            if (to[e] < 0) { k = -1 - to[e]; if (!barred[verge[k]] && A.slow[ground[k]] < Infinity) reach(k, n, d0 + feels(A, m, cls[e], days), cx(k), cy(k)); }
            else { if (laneU[m] || laneV[m]) { k = Math.hypot(nx[to[e]] - nx[m], ny[to[e]] - ny[m]); if (k) days *= against(laneU[m], laneV[m], (nx[to[e]] - nx[m]) / k, (ny[to[e]] - ny[m]) / k); } reach(N + to[e], n, d0 + feels(A, m, cls[e], days), nx[to[e]], ny[to[e]]); }
          }
          continue;
        }
        var g = ground[n], s0 = A.slow[g], x = n % W, y = (n - x) / W, w0 = wet[g], v0 = slows[n], f0 = s0 / (v0 ? (w0 ? IN_VERGE.water : IN_VERGE.off) : 1) / (roughSea[n] ? ROUGH_SEA : 1) * mood(A, n, g, w0);
        var tides = w0 === 1 && cu && !A.still, m0 = tides ? mood(A, n, g, w0) : 0, k0 = tides ? KM / s0 * (v0 ? IN_VERGE.water : 1) * (roughSea[n] ? ROUGH_SEA : 1) : 0;
        for (i = 0; i < 8; i++) {
          var x2 = x + DX[i], y2 = y + DY[i]; if (x2 < 0 || y2 < 0 || x2 >= W || y2 >= H) continue;
          k = y2 * W + x2; if (done[k] || barred[verge[k]]) continue;
          var g2 = ground[k], s2 = A.slow[g2]; if (s2 === Infinity) continue;
          if (i > 3) { if (wet[ground[y * W + x2]] !== w0 || wet[ground[y2 * W + x]] !== w0) continue; }
          var w2 = wet[g2], f2 = s2 / (slows[k] ? (w2 ? IN_VERGE.water : IN_VERGE.off) : 1) * mood(A, k, g2, w2), d;
          if (tides && w2 === 1) d = DL[i] * C * KM * (m0 / madeGood(k0, cx(n), cy(n), DX[i] / DL[i], DY[i] / DL[i]) + mood(A, k, g2, w2) / madeGood(KM / s2 * (slows[k] ? IN_VERGE.water : 1) * (roughSea[k] ? ROUGH_SEA : 1), cx(k), cy(k), DX[i] / DL[i], DY[i] / DL[i])) / 2;
          else d = DL[i] * C * (f0 + f2) / 2;
          if (waterU && w2 === 1 && (waterU[n] || waterV[n])) d *= against(waterU[n], waterV[n], DX[i] / DL[i], DY[i] / DL[i]);
          if (w0 !== w2) d += w2 ? (w0 ? PORT : A.wild) : A.beach;
          else if (!w2 && river[k] && !river[n]) d += river[k] === 2 ? A.L.wade : A.L.ford;
          reach(k, n, d0 + d, X0 + (x2 + .5) * C, Y0 + (y2 + .5) * C);
        }
        for (e = cellHead[n]; e >= 0; e = cellNext[e]) {
          m = cellNode[e]; var t = arcDays(A, m, m, tieLen[e], tieIn[e]); if (t < Infinity) reach(N + m, n, d0 + feels(A, m, tieIn[e], t), nx[m], ny[m]);
        }
      }
      if (!done[z]) return null;
      var way = []; for (n = z; n >= 0; n = prev[n]) way.push(n);
      return { way: way.reverse(), A: A, looked: count };
    }

    // ---------- from a string of steps to a journey ----------
    function kindOfStep(a, b) {                  // what the traveller is doing between two steps of the way
      var e, c = null, ra, rb;
      if (a < N && b < N) {
        ra = wet[ground[a]]; rb = wet[ground[b]];
        return { t: ra === rb ? (ra === 1 ? 'sea' : ra === 2 ? 'boat' : 'wild') : rb ? 'board' : 'ashore', how: ra === rb ? 'cell' : rb ? 'wild' : 'beach', r: -1 };
      }
      if (a >= N) { for (e = head[a - N]; e >= 0; e = next[e]) if (to[e] === (b < N ? -1 - b : b - N)) { if (c === null || arcRank(cls[e]) < arcRank(c)) { c = cls[e]; ra = len[e]; } } }
      else for (e = cellHead[a]; e >= 0; e = cellNext[e]) if (cellNode[e] === b - N) { c = tieIn[e]; ra = tieLen[e]; }
      var n = a >= N ? a - N : b - N, m = b >= N ? b - N : n;
      if (c === 'step') return { t: 'tie', how: c, r: -1, l: 0, n: n };
      if (ROADS[c]) return { t: 'road', how: c, r: nr[n], l: ra, n: n };
      if (c === 'join') return { t: 'road', how: c, r: -2, l: ra, n: n };
      if (c === 'sea' || c === 'risk') return { t: 'sea', how: c, r: nt[n] === 'lane' ? nr[n] : nr[m], l: ra, n: n, m: m };
      if (c === 'down' || c === 'up' || c === 'barge' || c === 'join-river' || c === 'lake') return { t: 'boat', how: c, r: n < roadCount ? nr[n] : -1, l: ra, n: n };
      if (c === 'ashore') return { t: 'ashore', how: c, r: -1, l: ra, n: n };
      return { t: 'board', how: c, r: -1, l: ra, n: n };
    }
    function arcRank(c) { return c === 'join' ? 1 : 0; }
    function xy(n) { return n < N ? [cx(n), cy(n)] : [nx[n - N], ny[n - N]]; }
    // Days per unit on open ground or open water at a spot, and what it feels like.
    function drag(A, x, y) {
      var c = cellAt(x, y); if (c < 0) return [Infinity, Infinity, 0];
      var g = ground[c], w = wet[g], s = A.slow[g], v = slows[c]; if (v) s /= w ? IN_VERGE.water : IN_VERGE.off; if (roughSea[c]) s /= ROUGH_SEA;
      return [s, s * mood(A, c, g, w), w];
    }
    function straight(A, a, b, w) {              // days and felt days along a straight line, or null if it leaves this kind of ground
      var l = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.max(1, Math.ceil(l / 1)), d = 0, f = 0, i, q, c, was = -1, tides = w === 1 && cu && !A.still && l > 0, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
      for (i = 0; i < n; i++) {
        var t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; q = drag(A, x, y);
        if (q[2] !== w || q[0] === Infinity) return null;
        if (tides) { c = KM / madeGood(KM / q[0], x, y, dx, dy); q = [c, q[1] * c / q[0], w]; }
        c = river[cellAt(x, y)]; if (!w && c && !was) { q = [q[0], q[1], q[2]]; d += c === 2 ? A.L.wade : A.L.ford; f += c === 2 ? A.L.wade : A.L.ford; } was = c;
        d += q[0] * l / n; f += q[1] * l / n;
      }
      return [d, f];
    }
    function pull(A, pts, w) {                   // open country and open sea are crossed in long reaches, not in the steps of the grid
      var out = [pts[0]], i = 0, sum = [0], j;
      for (j = 1; j < pts.length; j++) { var s = straight(A, pts[j - 1], pts[j], w); sum.push(sum[j - 1] + (s ? s[1] : 1e3)); }
      while (i < pts.length - 1) {
        var best = i + 1, jump = 2;
        for (j = i + 2; j < pts.length && j - i < 160; j += jump) { var q = straight(A, pts[i], pts[j], w); if (q && q[1] <= (sum[j] - sum[i]) * 1.004) best = j; else if (j - best > 14) break; if (j - i > 24) jump = 4; }
        if (pts.length - 1 - i < 160 && best < pts.length - 1) { q = straight(A, pts[i], pts[pts.length - 1], w); if (q && q[1] <= (sum[pts.length - 1] - sum[i]) * 1.004) best = pts.length - 1; }
        out.push(pts[best]); i = best;
      }
      // Round the corners a little.
      for (var round = 0; round < 2; round++) { var cut = [out[0]]; for (j = 1; j < out.length - 1; j++) { var a = out[j - 1], b = out[j], c = out[j + 1]; cut.push(mix(b, a, .22), mix(b, c, .22)); } if (out.length > 1) cut.push(out[out.length - 1]); out = cut; }
      return out;
    }
    function mix(a, b, t) { var l = Math.hypot(a[0] - b[0], a[1] - b[1]), m = Math.min(t, 6 / (l || 1)); return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]; }

    function journey(a, b, o) {                  // a and b: a place's number, or [x, y]
      var keep = nx.length, from = typeof a === 'number' ? spot[a] : settle(a[0], a[1], 'spot', -1, 'wild'), dest = typeof b === 'number' ? spot[b] : settle(b[0], b[1], 'spot', -1, 'wild');
      var r = from == null || dest == null ? null : find(from, dest, o), out = r && tell(r, o);
      forget(keep);
      return out;
    }
    // The same, remembered for a while, and never slower on the quick way than on the safe one.
    var kept = [];
    function trip(a, b, o) {
      var k = JSON.stringify([a, b, o.by, o.water, o.wary !== false, o.currents !== false]), i, j, q; for (i = 0; i < kept.length; i++) if (kept[i][0] === k) return kept[i][1];
      j = journey(a, b, o); if (o.wary === false) { q = trip(a, b, { by: o.by, water: o.water, currents: o.currents, wary: true }); if (q && (!j || q.days <= j.days + .05)) { j = {}; for (i in q) j[i] = q[i]; j.options = o; j.safest = true; } }
      kept.push([k, j]); if (kept.length > 30) kept.shift(); return j;
    }
    function forget(keep) {                      // take the clicked spots out of the net again
      if (nx.length === keep) return;
      var n, e, c;
      for (n = keep; n < nx.length; n++) for (e = head[n]; e >= 0; e = next[e]) if (to[e] < 0) { c = -1 - to[e]; while (cellHead[c] >= 0 && cellNode[cellHead[c]] >= keep) cellHead[c] = cellNext[cellHead[c]]; }
        else if (to[e] < keep) { while (head[to[e]] >= 0 && to[head[to[e]]] >= keep) head[to[e]] = next[head[to[e]]]; }
      nx.length = ny.length = nt.length = nr.length = head.length = keep;
    }

    function tell(r, o) {
      var A = r.A, way = r.way, runs = [], i, s, last;
      // 1. steps gathered into runs of one kind
      for (i = 1; i < way.length; i++) {
        s = kindOfStep(way[i - 1], way[i]); if (s.t === 'tie') { if (last && (last.t === 'road')) last.tail = xy(way[i]); continue; }
        if (!last || last.t !== s.t || (s.t === 'road' && s.r !== last.r && s.r !== -2 && last.r !== -2) || (s.t === 'sea' && s.r !== last.r) || (s.how === 'cell') !== (last.hows[last.hows.length - 1] === 'cell') || s.t === 'board' || s.t === 'ashore') {
          last = { t: s.t, r: s.r, pts: [xy(way[i - 1])], days: [], hows: [] }; runs.push(last);
        } else if (s.t === 'road' && last.r === -2) last.r = s.r;
        last.pts.push(xy(way[i])); last.hows.push(s.how); [way[i - 1], way[i]].forEach(function (n) { if ((s.t === 'board' || s.t === 'ashore') && n >= N && nt[n - N] === 'place') last.port = nr[n - N]; });
        last.days.push(s.how === 'cell' ? null : s.how === 'wild' ? WILD : s.how === 'beach' ? BEACH : arcDays(A, s.n, s.m == null ? s.n : s.m, s.l, s.how)); last.nodes = last.nodes || []; last.nodes[last.days.length - 1] = s.m == null ? null : s;
      }
      // 2. open country and open sea pulled straight, then every run cut into samples: [x, y, km so far, days so far]
      var km = 0, day = 0, since = 0, rests = [], track = [];
      runs.forEach(function (q) {
        q.day = day; q.km0 = km; q.at = track.length; q.tide = 0;
        if (q.t === 'board' || q.t === 'ashore') { day += q.days[0]; since = 0; q.end = day; q.km = 0; q.to = track.length; return; }
        var open = q.hows[0] === 'cell', pts = open ? pull(A, q.pts, q.t === 'sea' ? 1 : q.t === 'boat' ? 2 : 0) : q.pts; q.line = pts;
        if (!track.length) track.push([pts[0][0], pts[0][1], 0, 0, runs.indexOf(q)]);
        for (var j = 1; j < pts.length; j++) {
          var a = pts[j - 1], b = pts[j], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (!l) continue;
          var n = open ? Math.max(1, Math.ceil(l / 2)) : 1, d = open ? null : q.days[j - 1];
          for (var u = 1; u <= n; u++) {
            var x = a[0] + (b[0] - a[0]) * u / n, y = a[1] + (b[1] - a[1]) * u / n, e = d;
            if (open) { var g = straight(A, [a[0] + (b[0] - a[0]) * (u - 1) / n, a[1] + (b[1] - a[1]) * (u - 1) / n], [x, y], q.t === 'sea' ? 1 : q.t === 'boat' ? 2 : 0); e = g ? g[0] : l / n * drag(A, x, y)[0]; if (!(e < 9)) e = l / n * .3; }
            if (cu && q.t === 'sea' && !A.still) {      // the same water without its currents, to say what they give or take
              A.still = true; if (open) { g = straight(A, [a[0] + (b[0] - a[0]) * (u - 1) / n, a[1] + (b[1] - a[1]) * (u - 1) / n], [x, y], 1); q.tide += e - (g ? g[0] : e); }
              else { var ar = q.nodes[j - 1]; if (ar) q.tide += e - arcDays(A, ar.n, ar.m, ar.l, ar.how); } A.still = false;
            }
            km += l / n * KM; day += e;
            if (q.t === 'road' || q.t === 'wild') { since += e; if (since >= 6) { since = 0; rests.push({ day: day, x: x, y: y, at: track.length }); day += 1; } }
            track.push([x, y, km, day, runs.indexOf(q)]);
          }
        }
        q.km = km - q.km0; q.end = day; q.to = track.length - 1;
      });
      return { runs: runs, track: track, km: km, days: day, rests: rests, options: o, looked: r.looked, A: A };
    }

    // ---------- the journey in words: steps, places passed, countries, dangers ----------
    var RANK = { capital: 0, city: 1, hub: 2, town: 3, fort: 4, recourse: 5, camp: 6, market: 5.5, village: 7, site: 8, bridge: 8, feature: 9, vergeplace: 9 };
    var byName = {}; P.forEach(function (p, i) { if (p.k === 'verge' || p.k === 'vergeplace') byName[p.n.toLowerCase()] = i; }); (G.dangers || []).forEach(function (n) { P.forEach(function (p, i) { if (p.n.toLowerCase() === n.toLowerCase()) byName[n.toLowerCase()] = i; }); });
    function placeNear(x, y, r, all, not) {
      var best = -1, bs = 1e9; P.forEach(function (p, i) { if (!(all ? SPOTS : SETTLED)[p.k] || (not && not.indexOf(i) >= 0)) return; var d = Math.hypot(p.x - x, p.y - y); if (d <= r && d + RANK[p.k] * .5 < bs) { bs = d + RANK[p.k] * .5; best = i; } }); return best;
    }
    function named2(n) { for (var i = 0; i < P.length; i++) if (P[i].n.toLowerCase() === n.toLowerCase()) return i; return -1; }
    var lastDay = Infinity;
    function describe(j, a, b) {
      lastDay = j.days >= 9.75 ? Math.round(j.days) : Infinity;
      var steps = [], tr = j.track, g, i;
      j.runs.forEach(function (q) {
        var t = q.t, way = q.r >= 0 && D.routes[q.r] ? D.routes[q.r].i : -1, last = steps[steps.length - 1];
        if (t === 'board') { steps.push({ t: 'sea', ways: [], d0: q.day, d1: q.end, km: 0, a: q.at - 1, b: q.at - 1, wait: q.end - q.day, how: q.hows[0], fresh: true, grab: q.pts[0], port: q.port }); return; }
        if (t === 'ashore' && last && last.fresh) { steps.pop(); last = steps[steps.length - 1]; }      // in at a river's mouth and straight out on the bank: that is a landing, not a boat
        if (t === 'ashore') { if (last) { last.d1 = q.end; last.shore = q.hows[0]; last.done = true; if (q.port != null) last.end = q.port; } return; }
        if (last && last.fresh) { last.t = t === 'boat' ? 'boat' : 'sea'; last.fresh = false; }
        else if (!last || last.t !== t || last.done || (t === 'road' && last.way !== way)) { last = { t: t, ways: [], way: t === 'road' ? way : -1, d0: q.day, d1: q.end, km: 0, a: q.at === 0 ? 0 : q.at - 1, b: q.to }; steps.push(last); }
        if ((t === 'sea' || t === 'boat') && way >= 0) { g = last.ways.filter(function (w) { return w.i === way; })[0]; if (!g) last.ways.push(g = { i: way, km: 0, risk: D.routes[q.r].k === 'risk' }); g.km += q.km; }
        if (t === 'boat' && q.hows[0] !== 'cell') { last.up = (last.up || 0) + (q.hows.indexOf('up') >= 0 ? q.km : 0); last.stream = (last.stream || 0) + q.km; }
        last.d1 = q.end; last.km += q.km; last.b = q.to; last.tide = (last.tide || 0) + (q.tide || 0);
      });
      for (i = steps.length - 1; i >= 0; i--) if (steps[i].km < 2 && steps.length > 1) { if (steps[i + 1]) steps[i + 1].d0 = steps[i].d0; else steps[i - 1].d1 = steps[i].d1; steps.splice(i, 1); }
      // Short scraps join their neighbours: a traveller does not need telling about a kilometre between two roads.
      function join(n, m) { var A = steps[n], B = steps[m]; if (m < n) { B.b = A.b; B.d1 = A.d1; } else { B.a = A.a; B.d0 = A.d0; } B.km += A.km; B.tide = (B.tide || 0) + (A.tide || 0); steps.splice(n, 1); }
      function dry(q) { return q && (q.t === 'road' || q.t === 'wild'); }
      for (var again = true; again;) {
        again = false;
        for (i = 0; i < steps.length && !again; i++) {
          var q = steps[i], p = steps[i - 1], n = steps[i + 1];
          if (!dry(q)) continue;
          if (dry(p) && p.t === q.t && p.way === q.way) { join(i, i - 1); again = true; }
          else if (q.km < (q.t === 'wild' ? (dry(p) && dry(n) ? 45 : 20) : q.way >= 0 ? 15 : 45) && (dry(p) || dry(n))) { var to = !dry(p) ? i + 1 : !dry(n) ? i - 1 : p.way >= 0 && n.way < 0 ? i - 1 : n.way >= 0 && p.way < 0 ? i + 1 : p.km > n.km ? i - 1 : i + 1; join(i, to); again = true; }
        }
      }
      // Walk the line once, noting what is passed and what is under foot.
      var lands = [], verges = [], cell, v, l, last = {}, close = {}, order = [], ground0 = {}, gaps = [], seenAt = 0, deep = 0, deeps = [], heights = [], rough = [], seas = [];
      function stepOf(k) { for (var s = 0; s < steps.length; s++) if (k > steps[s].a && k <= steps[s].b) return steps[s]; return steps[steps.length - 1]; }
      function span(list, k, key, extra) {      // stretches of the same thing, with small breaks forgiven
        var e = last[key]; if (e && tr[k][2] - tr[e.b][2] <= (extra.slack || 20) && list.indexOf(e) >= 0) { e.b = k; e.km += tr[k][2] - tr[k - 1][2]; e.d1 = tr[k][3]; return e; }
        e = { a: k - 1, b: k, km: tr[k][2] - tr[k - 1][2], d0: tr[k - 1][3], d1: tr[k][3] }; for (var x in extra) e[x] = extra[x]; last[key] = e; list.push(e); return e;
      }
      var grid = {}; P.forEach(function (p, i) { if (!SPOTS[p.k]) return; var c = Math.floor(p.x / 8) + ',' + Math.floor(p.y / 8); (grid[c] = grid[c] || []).push(i); });
      for (i = 1; i < tr.length; i++) {
        var x = tr[i][0], y = tr[i][1], st = stepOf(i), sea = st.t === 'sea', boat = st.t === 'boat', dkm = tr[i][2] - tr[i - 1][2]; cell = cellAt(x, y); if (cell < 0) continue;
        l = land && nations[land[cell]]; if (l >= 0 && !sea) { var L = span(lands, i, 'l' + l, { i: l, slack: 60 }); if (!boat) L.foot = (L.foot || 0) + dkm; }
        v = j.runs[tr[i][4]].r >= 0 && calm[j.runs[tr[i][4]].r] && sea ? 0 : j.runs[tr[i][4]].r >= 0 && glass[j.runs[tr[i][4]].r] ? 0 : verge[cell]; if (v) { var V = span(verges, i, 'v' + v, { name: G.verges[v - 1], i: byName[G.verges[v - 1].toLowerCase()], tame: !!tame[v], slack: 90 }); V[sea ? 'water' : st.t === 'road' ? 'road' : 'off'] = (V[sea ? 'water' : st.t === 'road' ? 'road' : 'off'] || 0) + dkm; }
        var k = kinds[ground[cell]]; if (!sea && !boat) { st.ground = st.ground || {}; st.ground[k] = (st.ground[k] || 0) + dkm; ground0[k] = (ground0[k] || 0) + dkm; }
        if (!sea && !boat && (k === 'mountain' || k === 'peaks')) span(heights, i, 'h', { slack: 25, off: st.t === 'wild' });
        if (st.t === 'wild' && /desert|dunes|marsh|jungle|glacier/.test(k)) span(rough, i, 'r' + k, { slack: 30, k: k });
        if (sea && (k === 'sea' || k === 'ice sea')) { deep = deep || i; } else if (deep) { if (tr[i][3] - tr[deep][3] >= 1) deeps.push({ d0: tr[deep][3], d1: tr[i][3], km: tr[i][2] - tr[deep][2] }); deep = 0; }
        if (sea && roughSea[cell]) span(seas, i, 'q' + roughSea[cell], { n: roughs[roughSea[cell] - 1].n, i: named2(roughs[roughSea[cell] - 1].n), slack: 90 });
        var gx = Math.floor(x / 8), gy = Math.floor(y / 8), hit = false;
        for (var u = gx - 1; u <= gx + 1; u++) for (var w = gy - 1; w <= gy + 1; w++) (grid[u + ',' + w] || []).forEach(function (pi) {
          var p = P[pi], d = Math.hypot(p.x - x, p.y - y); if (SETTLED[p.k] && d < 6) hit = true;
          if (d > (sea ? 4 : SETTLED[p.k] ? 2.6 : 4)) return;
          if (!close[pi]) { close[pi] = { i: pi, d: d, day: tr[i][3], at: i, step: st }; order.push(close[pi]); } else if (d < close[pi].d) { close[pi].d = d; close[pi].day = tr[i][3]; close[pi].at = i; close[pi].step = st; }
        });
        if (hit || sea || boat) { if (seenAt && tr[i - 1][3] - tr[seenAt][3] >= 3) gaps.push({ d0: tr[seenAt][3], d1: tr[i - 1][3], a: seenAt, b: i }); seenAt = i; }
      }
      if (seenAt && tr.length && tr[tr.length - 1][3] - tr[seenAt][3] >= 3) gaps.push({ d0: tr[seenAt][3], d1: tr[tr.length - 1][3], a: seenAt, b: tr.length - 1 });
      if (deep && tr[tr.length - 1][3] - tr[deep][3] >= 1) deeps.push({ d0: tr[deep][3], d1: tr[tr.length - 1][3], km: tr[tr.length - 1][2] - tr[deep][2] });
      order = order.filter(function (o) { return o.i !== a && o.i !== b; }).sort(function (p, q) { return p.day - q.day; });
      steps.forEach(function (s, n) {
        s.places = order.filter(function (o) { return o.step === s && SETTLED[P[o.i].k] && P[o.i].k !== 'village' && P[o.i].k !== 'market'; });
        s.markets = order.filter(function (o) { return o.step === s && P[o.i].k === 'market'; });
        s.villages = order.filter(function (o) { return o.step === s && P[o.i].k === 'village'; });
        s.sights = order.filter(function (o) { return o.step === s && !SETTLED[P[o.i].k]; });
        var e = tr[Math.min(s.b, tr.length - 1)], f = tr[Math.max(0, s.a)]; if (!e || !f) return;
        s.to = n === steps.length - 1 && b >= 0 ? b : placeNear(e[0], e[1], 4); s.from = !n && a >= 0 ? a : placeNear(f[0], f[1], 4); if (s.end != null) s.to = s.end; if (s.port != null) { s.from = s.port; if (n && steps[n - 1].to < 0) steps[n - 1].to = s.port; }
        if (steps[n + 1]) { s.nextT = steps[n + 1].t; s.nextWay = steps[n + 1].way == null ? -1 : steps[n + 1].way; }
        if (s.to < 0) { s.by = placeNear(e[0], e[1], 30, false, s.places.map(function (o) { return o.i; }).concat(s.from)); if (s.by < 0) s.by = placeNear(e[0], e[1], 30); }
        if (n && s.port == null && steps[n - 1].to >= 0) s.from = steps[n - 1].to;
        if (s.t === 'boat') { var best = 14; P.forEach(function (p, i) { if (p.k !== 'water' && p.k !== 'lake') return; for (var k = Math.max(0, s.a); k <= s.b; k += 3) { var d = Math.hypot(tr[k][0] - p.x, tr[k][1] - p.y); if (d < best) { best = d; s.river = i; } } }); }
      });
      return { steps: steps, places: order.filter(function (o) { return SETTLED[P[o.i].k] && P[o.i].k !== 'village' && P[o.i].k !== 'market'; }), markets: order.filter(function (o) { return P[o.i].k === 'market'; }), villages: order.filter(function (o) { return P[o.i].k === 'village'; }), sights: order.filter(function (o) { return !SETTLED[P[o.i].k]; }),
        lands: lands.filter(function (e) { return e.km >= 12; }), verges: verges.filter(function (e) { return e.km >= 6; }), risks: steps.reduce(function (r, s) { return r.concat(s.ways.filter(function (w) { return w.risk && w.km > 15; }).map(function (w) { return { i: w.i, km: w.km, d0: s.d0, d1: s.d1 }; })); }, []),
        heights: heights.filter(function (e) { return e.km >= (e.off ? 15 : 45); }), rough: rough.filter(function (e) { return e.km >= 25; }), seas: seas.filter(function (e) { return e.km >= 12; }), gaps: gaps, open: deeps, ground: ground0,
        shut: lands.filter(function (e) { return shutLand[nations.indexOf(e.i)] && e.foot >= 6; }), shutWays: steps.filter(function (s) { return s.t === 'road' && s.way >= 0 && D.routes.some(function (r, n) { return r.i === s.way && shutWay[n]; }); }) };
    }

    // ---------- what the way asks of a traveller: equipment, and guides where nobody goes without one ----------
    // F: travel-facts.js (gear, kits, must_guide; see travel/README.md). safe: also what is only worth having.
    function needs(j, d, F, safe) {
      var tr = j.track, by = j.options.by, on = {}, rows = [], guides = [], seen = {}, i, seaKm = 0, wagonKm = 0; F = F || {};
      function landOf(n) { var w = n >= 0 ? (P[n].w || '').split(', ') : []; return (w[w.length - 1] || '').toUpperCase(); }
      function put(t, k, km, days, at) { var o = on[t + ':' + k.toLowerCase()] = on[t + ':' + k.toLowerCase()] || { km: 0, days: 0, d0: at }; o.km += km; o.days += days; }
      for (i = 1; i < tr.length; i++) {
        var c = cellAt(tr[i][0], tr[i][1]), q = j.runs[tr[i][4]], km = tr[i][2] - tr[i - 1][2], dy = tr[i][3] - tr[i - 1][3]; if (c < 0) continue;
        var wet_ = q.t === 'sea' || q.t === 'boat', k = kinds[ground[c]], n = land ? nations[land[c]] : -1, L = landOf(n), r = q.r >= 0 && D.routes[q.r] && D.routes[q.r].i >= 0 ? P[D.routes[q.r].i].n : '';
        if (q.t === 'sea') { seaKm += km; if (k === 'ice sea') { put('g', k, km, dy, tr[i - 1][3]); put('gl', L + '|' + k, km, dy, tr[i - 1][3]); } }
        if (verge[c] && !(q.r >= 0 && (calm[q.r] || glass[q.r]))) put('v', G.verges[verge[c] - 1], km, dy, tr[i - 1][3]);
        if (r) put('r', r, km, dy, tr[i - 1][3]);
        if (wet_) continue;
        put('g', k, km, dy, tr[i - 1][3]); put('gl', L + '|' + k, km, dy, tr[i - 1][3]); if (by === 'wagon') wagonKm += km;
        if (n >= 0) { put('n', P[n].n, km, dy, tr[i - 1][3]); put('n', L, km, dy, tr[i - 1][3]); }
        // a guide, by the day, for ground nobody crosses alone
        var R = F.routes && F.routes[r];
        (F.must_guide || []).forEach(function (m, x) {
          if (m.grounds.indexOf(k) < 0 || (R && R.guided) || (r && !(R && R.needs_guide))) return;
          var e = guides[x] = guides[x] || { m: m, km: 0, days: 0, hire: [] }; e.km += km; e.days += dy;
          var who = n >= 0 && m.by[P[n].n] || m.by[L] || m['else'], h = e.hire.filter(function (o) { return o.who.cost === who.cost && (o.who.page || o.who.what) === (who.page || who.what); })[0]; if (!h) e.hire.push(h = { who: who, km: 0, days: 0, d0: tr[i - 1][3], d1: 0 }); h.km += km; h.days += dy; h.d1 = tr[i][3];
        });
      }
      guides = guides.filter(function (g) { return g && g.km >= (g.m.min_km || 30); });
      guides.forEach(function (g) {        // a few kilometres of the next country need no second guide
        g.hire.sort(function (a, b) { return b.days - a.days; }); var keep = g.hire.filter(function (h, n) { return !n || h.km >= 24; }); g.hire.forEach(function (h) { if (keep.indexOf(h) < 0) keep[0].days += h.days; });
        g.hire = keep.sort(function (a, b) { return a.d0 - b.d0; }); g.hire.forEach(function (h) { h.days = Math.max(1, Math.ceil(h.days - .15)); h.cost = h.days * h.who.cost; });
      });
      (F.kits || []).forEach(function (K) {
        var km = 0, days = 0, hit = false, only = K.sea && !K.grounds && !K.verges && !K.routes && !K.modes && !K.lands_or_nations;
        (K.grounds || []).forEach(function (g) { (K.lands ? K.lands.map(function (l) { return on['gl:' + (l + '|' + g).toLowerCase()]; }) : [on['g:' + g]]).forEach(function (o) { if (o) { km += o.km; days += o.days; } }); }); if (km && km >= (K.min_km || 15)) hit = true;
        [['verges', 'v', 6], ['routes', 'r', 30], ['lands_or_nations', 'n', K.min_km || 15]].forEach(function (t) { (K[t[0]] || []).forEach(function (n) { var o = on[t[1] + ':' + n.toLowerCase()]; if (o && o.km >= t[2]) { hit = true; days = Math.max(days, o.days); } }); });
        if (K.modes && K.modes.indexOf(by) >= 0 && wagonKm >= (K.min_km || 30)) hit = true; if (only && seaKm >= 60) hit = true; if (!hit) return;
        [['need', true], ['want', false]].forEach(function (t) { if (!t[1] && !safe) return; (K[t[0]] || []).forEach(function (id) {
          var g = F.gear[id], o = seen[id]; if (!g) return; if (o) { o.need = o.need || t[1]; if (g.day) o.days += days; if (o.kits.indexOf(K) < 0) o.kits.push(K); return; }
          rows.push(seen[id] = { id: id, g: g, need: t[1], days: days, kits: [K] });
        }); });
      });
      function has(id) { return seen[id] && seen[id].need; }
      rows = rows.filter(function (o) { return !(o.id === 'boots' && (has('winterboots') || has('nailed'))) && !(o.id === 'cloak' && has('furcloak')) && !(o.g.per === 'wagon' && by !== 'wagon') && !(o.g.per === 'beast' && by === 'foot'); });
      rows.forEach(function (o) { o.cost = o.g.cost * (o.g.day ? Math.max(1, Math.ceil(o.days - .15)) : 1); }); rows.sort(function (a, b) { return b.need - a.need; });
      return { gear: rows, guides: guides };
    }

    // ---------- wording shared by the map's panel and the journey page ----------
    function low(s) { return s.replace(/^The /, 'the '); }
    function named(i) { return i >= 0 ? low(P[i].t || P[i].n) : ''; }
    function span2(d) {                          // a length of time, as a traveller would say it
      if (d < .3) return 'a few hours'; if (d < .75) return 'half a day'; if (d < 1.25) return 'a day';
      if (d < 9.75) { var h = Math.round(d * 2) / 2; return (h % 1 ? Math.floor(h) + '\u00bd' : h) + ' days'; }
      return Math.round(d) + ' days';
    }
    // The last day never runs past the whole time as it is given: 53.4 days is "53 days" and ends on day 53.
    function dayOf(d) { return Math.min(lastDay, Math.floor(d + 1e-6) + 1); }
    function daysOf(a, b) { a = dayOf(a); b = Math.max(a, dayOf(b - .02)); return a === b ? 'Day ' + a : 'Days ' + a + ' to ' + b; }
    function length(km) { return (km < 100 ? Math.round(km) : Math.round(km / 5) * 5).toLocaleString('en-CA') + ' km'; }
    function miles(km) { return (+(km * .6214).toPrecision(3)).toLocaleString('en-CA') + ' miles'; }
    var OVER = { plain: 'Across open country', hills: 'Over the hills', mountain: 'Over the mountains', peaks: 'Over the high mountains', forest: 'Through the forest', jungle: 'Through the jungle', marsh: 'Through the marsh', desert: 'Across the desert', dunes: 'Over the dunes', snow: 'Across the snow by sled', glacier: 'Over the ice by sled' };
    function most(g) { var b = 'plain', v = 0; for (var k in g || {}) if (g[k] > v) { v = g[k]; b = k; } return b; }
    function goal(s, end) {
      if (s.to >= 0) return 'to ' + named(s.to); if (end) return 'to ' + end;
      var a = s.t === 'boat' && s.nextT !== 'sea' ? 'a landing' : s.t === 'sea' || s.nextT === 'sea' ? 'the shore' : s.t === 'boat' || s.nextT === 'boat' ? 'the river' : s.nextWay >= 0 ? named(s.nextWay) : '';
      return a ? 'to ' + a + (s.by >= 0 ? ' near ' + named(s.by) : '') : s.by >= 0 ? 'towards ' + named(s.by) : 'and leave the road';
    }
    function stepText(s, o, end) {
      var to = goal(s, end), g;
      if (s.t === 'road') return (s.way >= 0 ? 'Take ' + named(s.way) + ' ' : 'By lesser roads ') + (/ to /.test(named(s.way)) ? to.replace(/^to /, 'as far as ') : to);
      if (s.t === 'wild') return OVER[most(s.ground)] + ' ' + (to === 'and leave the road' ? 'to a road' : to);
      if (s.t === 'sea') return (o.water === 'galley' ? 'By galley ' : 'By ship ') + to;
      g = s.river >= 0 ? named(s.river) : '';
      if ((s.stream || 0) < s.km * .3) return 'By boat over ' + (g || 'the lake') + ' ' + to;
      return 'By barge ' + (s.up > (s.stream || 0) / 2 ? 'up ' : 'down ') + (g || 'the river') + ' ' + to;
    }
    function lanes(s) { var a = s.ways.filter(function (w) { return w.km >= 30 && !w.risk; }).sort(function (x, y) { return y.km - x.km; }).slice(0, 3).map(function (w) { return named(w.i); }); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
    // What the currents give a ship on one stage, or take from it.
    function stream(s) { var t = s.tide || 0; return s.t !== 'sea' || Math.abs(t) < .2 ? '' : t < 0 ? 'The current runs with the ship here and saves ' + span2(-t) + '.' : 'The current runs against the ship here and costs ' + span2(t) + '.'; }
    // How far the way home strays from the way out by water, in kilometres.
    function apart(j, k) {
      function sea(q) { return q.track.filter(function (p) { return q.runs[p[4]].t === 'sea'; }).filter(function (p, i) { return i % 4 === 0; }); }
      var a = sea(j), b = sea(k), far = 0; if (!a.length || !b.length) return 0; b.forEach(function (p) { var m = 1e9; a.forEach(function (q) { m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); }); far = Math.max(far, m); }); return far * KM;
    }
    var say = { stream: stream, apart: apart, low: low, named: named, span: span2, day: dayOf, days: daysOf, length: length, miles: miles, step: stepText, goal: goal, lanes: lanes, most: most };

    function nationAt(x, y) { var c = cellAt(x, y), i = c >= 0 && land ? nations[land[c]] : -1, r, a, b; if (i >= 0) return i; for (r = 1; r < 7; r++) for (a = -r; a <= r; a++) for (b = -r; b <= r; b++) { c = cellAt(x + a * C, y + b * C); if (c >= 0 && land && nations[land[c]] >= 0) return nations[land[c]]; } return -1; }

    return { needs: needs, say: say, nationAt: nationAt, describe: describe, shut: shut, hides: hides, placeNear: placeNear, find: find, journey: journey, trip: trip, spot: spot, ground: ground, verge: verge, river: river, kinds: kinds, wet: wet, cellAt: cellAt, nodes: function () { return nx.length; }, arcs: function () { return to.length; },
      spots: SPOTS, settled: SETTLED };
  }
  var NAVIGABLE = 1.2;                          // how wide a river is drawn before a barge can use it
  glob.VMAP_TRAVEL = { Travel: Travel, LAND: LAND, WATER: WATER, BOAT: BOAT, SLED: SLED, IN_VERGE: IN_VERGE, KM: KM };
})(typeof window !== 'undefined' ? window : global);
