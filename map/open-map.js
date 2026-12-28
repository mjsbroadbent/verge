/* Links to map.html open the map over the page in full screen. Leaving full screen returns to the page.
   Where a browser has no full screen (iPhone), the link opens map.html as usual. */
(function () {
  'use strict';
  var frame = null;
  function close() {
    if (!frame) return;
    var f = frame; frame = null;
    if (document.fullscreenElement) document.exitFullscreen();
    f.remove();
  }
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !/(^|\/)map\.html(#.*)?$/.test(a.getAttribute('href')) || !document.fullscreenEnabled) return;
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    close();
    var f = frame = document.createElement('iframe');
    f.name = 'verge-map'; f.title = 'Map'; f.allow = 'fullscreen'; f.src = a.href;
    f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#e6d6ab';
    f.onload = function () { f.focus(); };
    document.body.appendChild(f);
    f.requestFullscreen().catch(function () { location.href = a.href; });
  });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) close(); });
  addEventListener('message', function (e) { if (frame && e.source === frame.contentWindow && e.data === 'verge-map-close') close(); });
})();
