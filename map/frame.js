/* The sheet the map is drawn on, and its border (Chief, 2026-12-30: a decorative hand-drawn edge, and a straight edge like a map you would frame).
   D.frame is how far the sheet goes past the map on every side, in map units. The border is a set of see-through tiles of its own (map/frame/, made by
   frame.py), laid over the map's: one set for both views. They start one tile up and left of the map, so their first is 0-0 as well.
   The notes copy (VMAP_BASE is set) goes without the closest set, map/frame/3: an artifact holds 512 files at most.
   VMAP_FRAME(map, D, hiDpi) lays both and gives back the bounds of the whole sheet. */
window.VMAP_FRAME = function (map, D, hiDpi) {
  'use strict';
  var top = D.y || 0, left = D.x || 0, F = D.frame, LEAN = 30, px = hiDpi ? 512 : 1024;
  var full = L.latLngBounds([-top - D.h - F, left - F], [F - top, left + D.w + F]);
  function pane(n, z) { var p = map.createPane(n); p.style.zIndex = z; p.style.pointerEvents = 'none'; return n; }
  L.imageOverlay('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', full, { pane: pane('paper', 150), className: 'sheet', interactive: false }).addTo(map);
  // Whether a square u units wide at x, y from the map's corner holds any of the border: frame.py asks the same question.
  function wanted(x, y, u) {
    if (x < 0 || y < 0 || x + u > D.w || y + u > D.h) return x + u > -F && y + u > -F && x < D.w + F && y < D.h + F;
    return (x < LEAN || x + u > D.w - LEAN) && (y < LEAN || y + u > D.h - LEAN);
  }
  var Border = L.TileLayer.extend({
    getTileUrl: function (c) { return 'map/frame/' + (c.z + (hiDpi ? 2 : 1)) + '/' + (c.x + 1) + '-' + (c.y + 1) + '.webp'; },
    _isValidTile: function (c) { var u = px / Math.pow(2, this._tileZoom); return wanted(c.x * u, c.y * u, u) && L.TileLayer.prototype._isValidTile.call(this, c); }
  });
  new Border('', { pane: pane('border', 250), tileSize: px, minZoom: -3, maxZoom: 3, minNativeZoom: hiDpi ? -2 : -1, maxNativeZoom: (hiDpi ? 1 : 2) - (window.VMAP_BASE ? 1 : 0), bounds: full, keepBuffer: 1 }).addTo(map);
  return full;
};
