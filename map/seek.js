/* Finding a place by the first letters of its name: for the map's search box, the directions panel and the journey page.
   VMAP_SEEK(places) gives { seek, where }. Every place must already have its name as shown, p.t. */
window.VMAP_SEEK = function (P) {
  'use strict';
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
  function where(p) { return p.w ? ' in ' + p.w.replace(/(^|, )The /g, '$1the ') : ''; }
  return { seek: seek, where: where };
};
