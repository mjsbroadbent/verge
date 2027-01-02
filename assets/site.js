// Put the folded sidebar trees (kept once in nav-parts.js) back under their land or family.
(function () {
  var parts = window.NAV_PARTS || {};
  // "after:PAGE" lists stand beside their page's link, not inside it.
  Object.keys(parts).forEach(function (k) {
    if (k.slice(0, 6) !== "after:") return;
    var a = document.querySelector('.sidebar li:not([class]) > a[href="' + k.slice(6) + '"]');
    if (a) { a.parentNode.className = "parent"; a.parentNode.insertAdjacentHTML("afterend", parts[k]); }
  });
  document.querySelectorAll(".sidebar li.parent > a, .sidebar li.has-kin > a").forEach(function (a) {
    var h = parts[a.getAttribute("href")], n = a.nextElementSibling;
    if (h && !(n && /landtree|kinlist/.test(n.className))) a.insertAdjacentHTML("afterend", h);
  });
})();

// The zoomable map: "Map", "Plan a journey" and "NPC generator" links under The World (sidebar and home page), and open-map.js, which opens any link to
// map.html in full screen. Added here so that the sidebar in every page needn't change.
(function () {
  ['.sidebar', 'ul.chapters'].forEach(function (box) {
    var a = document.querySelector(box + ' a[href="the-world.html"]');
    if (a && !document.querySelector(box + ' a[href="map.html"]'))
      a.parentNode.insertAdjacentHTML("afterend", '<li><a href="map.html">Map</a></li><li><a href="journey.html">Plan a journey</a></li><li><a href="npcs.html">NPC generator</a></li>');
  });
  var s = document.createElement("script");
  s.src = "map/open-map.js";
  document.head.appendChild(s);
})();

// Sections moved to another page: send old links on.
(function () {
  var moved = {
    "tongues-of-the-world#sahrit-the-whaletongue-of-the-dawn-isles": "tongues-of-the-world.html#sahrit-the-whaletongue-of-the-dawn-coast",
    "the-lands-under-the-sun#utuwe-the-dawn-isles": "the-lands-under-the-sun.html#utuwe-the-dawn-coast",
    "flora-and-fauna-of-the-towerlands#the-lions-and-hawks-of-ismaven": "flora-and-fauna-of-the-towerlands.html#the-lions-of-ismaven", "flora-and-fauna-of-the-coils#tigers-snakes-and-bats": "flora-and-fauna-of-the-coils.html#tigers",
    "the-thunder-hills#tirdava-the-capped-forts": "the-oaklands.html#tirdava-the-capped-forts",
    "organizations-of-the-thunder-hills#the-capped-nobles-of-tirdava": "organizations-of-the-oaklands.html#the-capped-nobles-of-tirdava",
    "the-oaklands#miglana-the-timber-coast": "the-wolfmarch.html#miglana-the-timber-coast",
    "organizations-of-the-oaklands#miglana": "organizations-of-the-wolfmarch.html#miglana",
    "organizations-of-the-oaklands#the-tide-house-in-bergava": "organizations-of-the-wolfmarch.html#the-tide-house-in-bergava",
    "organizations-of-the-oaklands#the-edgeman-families-of-miglana": "organizations-of-the-wolfmarch.html#the-edgeman-families-of-miglana",
    "trade-of-the-oaklands#lilura-wine-and-the-blue-flowers": "trade-of-the-wolfmarch.html#lilura-wine-and-the-blue-flowers",
    "flora-and-fauna-of-the-pilgrim-coast#the-dragons-of-thuvan": "flora-and-fauna-of-the-wyrm-sea.html#the-dragons-of-thuvan",
    "organizations-of-the-pilgrim-coast#the-criers-of-thuvan": "organizations-of-the-wyrm-sea.html#the-criers-of-thuvan",
    "organizations-of-the-pilgrim-coast#the-pilots-of-madaf": "organizations-of-the-wyrm-sea.html#the-pilots-of-madaf",
    "organizations-of-the-pilgrim-coast#thuvan": "organizations-of-the-wyrm-sea.html#thuvan",
    "the-pilgrim-coast#thuvan-the-dragon-heresy": "the-wyrm-sea.html#thuvan-the-dragon-heresy",
    "metaphysics#anchors": "metaphysics.html#anchoring",
    "metaphysics#dreams": "metaphysics.html#shaping",
    "metaphysics#the-gods": "metaphysics.html#worship",
    "metaphysics#keiros": "metaphysics.html#the-dark",
    "metaphysics#death": "metaphysics.html#the-soul",
    "metaphysics#bonds": "metaphysics.html#binding",
    "metaphysics#what-is-failing": "metaphysics.html#the-network-of-the-old-race",
    "metaphysics#how-a-verge-ends-or-grows": "metaphysics.html#what-is-done-to-a-verge",
    "metaphysics#what-a-verge-makes": "metaphysics.html#verges",
    "metaphysics#the-red-pillars": "metaphysics.html#the-network-of-the-old-race",
    "metaphysics#the-cost-of-a-spell": "metaphysics.html#mana",
    "metaphysics#what-holds-the-world": "metaphysics.html#anchoring",
    "metaphysics#who-can-bind": "metaphysics.html#shaping",
    "metaphysics#verges-and-the-sheer": "metaphysics.html#the-states-of-the-world",
    "metaphysics#realms-of-the-sheer": "metaphysics.html#anchoring",
    "metaphysics#making-and-being-seen": "metaphysics.html#shaping",
    "metaphysics#what-happens-at-death": "metaphysics.html#the-soul",
    "metaphysics#oaths-names-and-pacts": "metaphysics.html#binding",
    "metaphysics#minds": "metaphysics.html#binding",
    "beyond-the-map#nistaranka-the-waveless": "the-wildering.html#nistaranka-the-waveless",
    "beyond-the-map#pidj-ng-the-cliff-without-thaw": "pidjang-the-rift-without-thaw.html",
    "beyond-the-map#the-valkad-the-herd-without-herders": "the-valkad-the-herd-without-herders.html",
    "beyond-the-map#p-ivm-the-summer-camp": "paivma-the-summer-camp.html",
    "tongues-of-the-world#lumkiel-the-speech-of-the-winter-lot": "tongues-of-the-world.html#lumkiel-the-speech-of-the-lumar",
    "the-hungering-white#the-pebbles-the-winter-lot": "the-hungering-white.html#the-pebbles-the-isles-of-the-black-stone",
    "kibabar-the-noon-city#the-rings": "kibabar-the-rings.html",
    "kibabar-the-noon-city#districts": "kibabar-the-rings.html",
    "kibabar-the-noon-city#the-temple-of-the-disc": "kibabar-the-rings.html#the-temple-of-the-disc",
    "kibabar-the-noon-city#the-step": "kibabar-the-rings.html#the-step",
    "kibabar-the-noon-city#the-noon-courts": "kibabar-the-rings.html#the-third-ring",
    "kibabar-the-noon-city#powers-and-figures": "kibabar-people.html",
    "kibabar-the-noon-city#city-hooks": "kibabar-at-the-table.html",
    "kibabar-the-noon-city#at-the-table": "kibabar-at-the-table.html",
    "beyond-the-map#mengmhe-the-sleeping-water": "mengmhe-the-sleeping-water.html",
    "beyond-the-map#saladiba-the-walking-isle": "saladiba-the-walking-isle.html",
    "the-wildering#the-childrens-river": "the-gilding.html#the-childrens-river",
    "organizations-of-the-towerlands#the-glass-ford": "organizations-of-the-towerlands.html#the-glass-ford-and-the-border",
    "tongues-of-the-world#khyung-the-baju-of-tanrong": "tongues-of-the-world.html#khyung-the-tsenke-of-tanrong",
    "organizations-of-the-gilding#the-plate-founders": "organizations-of-the-gilding.html#the-seal-casters",
    "scripts-of-the-world#hands-without-kin": "scripts-of-the-world.html#a-hand-without-kin",
    "the-old-clans-the-unblooded-elves#food-and-drink": "the-raven-clans-the-thieves-of-the-morning.html#food-and-drink",
    "the-old-clans-the-unblooded-elves#the-raven-clans-country": "the-raven-clans-the-thieves-of-the-morning.html#their-country",
    "the-old-clans-the-unblooded-elves#the-owl-clans-country": "the-owl-clans-the-wearers-of-the-dead.html#their-country",
    "organizations-of-the-heartland#the-keepers-of-the-pillar": "organizations-of-the-heartland.html#the-clerics-of-the-pillar",
    "organizations-of-the-towerlands#the-keepers-of-the-pillar": "organizations-of-the-towerlands.html#the-clerics-of-the-pillar",
    "organizations-of-the-wolfmarch#the-keepers-of-the-pillar": "organizations-of-the-wolfmarch.html#the-clerics-of-the-pillar",
    "organizations-of-the-red-desert#the-keepers-of-the-first-pillar": "organizations-of-the-red-desert.html#the-clerics-of-the-first-pillar",
    "the-red-desert#the-qnol": "flora-and-fauna-of-the-red-desert.html#the-qnol",
    "the-red-desert#the-ghuls": "flora-and-fauna-of-the-red-desert.html#the-ghuls",
    "faiths-of-the-world#cold-ashes": "flora-and-fauna-of-the-hungering-white.html#cold-ashes",
    "faiths-of-the-world#rime-walkers": "flora-and-fauna-of-the-hungering-white.html#rime-walkers",
    "faiths-of-the-world#drum-skins": "flora-and-fauna-of-the-hungering-white.html#drum-skins",
    "faiths-of-the-world#the-antlerbound": "flora-and-fauna-of-the-hungering-white.html#the-antlerbound",
    "faiths-of-the-world#split-bellies": "flora-and-fauna-of-the-hungering-white.html#split-bellies",
    "faiths-of-the-world#steaming-men": "flora-and-fauna-of-the-hungering-white.html#steaming-men",
    "the-wildering#the-season-snake": "flora-and-fauna-of-the-wildering.html#the-season-snake",
    "the-wildering#gut-striders": "flora-and-fauna-of-the-wildering.html#gut-striders",
    "the-wildering#jewel-eagles": "flora-and-fauna-of-the-wildering.html#jewel-eagles",
    "the-wildering#red-teeth": "flora-and-fauna-of-the-wildering.html#red-teeth",
    "the-coils#the-prey-the-tiger-courts-preserve": "the-coils.html#the-blessed-prey-the-tiger-courts-preserve",
    "varnak-districts#ember-street-egnos-the-ember-house": "varnak-districts.html#dragon-street-egnos-the-dragon-house", "varnak-people#pelos-steward-of-the-ember-house": "varnak-people.html#pelos-steward-of-the-dragon-house", "varnak-people#aidros-prince-of-the-ember-house": "varnak-people.html#aidros-prince-of-the-dragon-house", "varnak-people#the-ember-house": "varnak-people.html#the-dragon-house",
    "the-oaklands#the-giants": "flora-and-fauna-of-the-oaklands.html#the-giants", "the-oaklands#giants-of-note": "flora-and-fauna-of-the-oaklands.html#the-giants",
    "faiths-of-the-world#the-owed-tribute-of-the-stormblooded": "the-edat-of-the-stormblooded.html#the-owed-tribute", "faiths-of-the-world#the-owed-tribute": "the-edat-of-the-stormblooded.html#the-owed-tribute",
    "the-thunder-hills#the-debate-over-brendava": "siyankush-the-tablet-house.html#the-debate-over-brendava",
    "the-coils#the-court-of-hours": "kesrang-the-city-under-scaffold.html#the-court-of-hours",
    "the-coils#the-great-temple": "kesrang-the-city-under-scaffold.html#the-great-temple",
    "the-coils#the-freed": "kesrang-the-city-under-scaffold.html#the-freed-quarter",
    "the-coils#the-behemoth-yards": "kesrang-the-city-under-scaffold.html",
    "the-coils#the-causeways": "kesrang-the-city-under-scaffold.html",
    "the-coils#the-new-harbour": "kesrang-the-city-under-scaffold.html",
    "the-fallen-peoples#the-western-baju-the-baju-who-wrote": "the-fallen-peoples.html#the-kren-the-baju-who-wrote",
    "pergos-people#sair": "pergos-people.html#hazim",
    "tongues-of-the-world#camp-runes": "scripts-of-the-world.html#camp-runes",
    "tongues-of-the-world#hands-without-kin": "scripts-of-the-world.html#a-hand-without-kin",
    "tongues-of-the-world#orem-letters": "scripts-of-the-world.html#orem-letters",
    "tongues-of-the-world#scripts-of-the-world": "scripts-of-the-world.html#scripts-of-the-world",
    "tongues-of-the-world#svir-letters": "scripts-of-the-world.html#svir-letters",
    "tongues-of-the-world#the-cave-signs": "scripts-of-the-world.html#the-cave-signs",
    "tongues-of-the-world#the-coil-hand": "scripts-of-the-world.html#the-coil-hand",
    "tongues-of-the-world#the-command-signs": "scripts-of-the-world.html#the-command-signs",
    "tongues-of-the-world#the-dwarves-marks": "scripts-of-the-world.html#the-dwarves-marks",
    "tongues-of-the-world#the-gold-signs": "scripts-of-the-world.html#the-gold-signs",
    "tongues-of-the-world#the-hands-one-by-one": "scripts-of-the-world.html",
    "tongues-of-the-world#the-harash-marks": "scripts-of-the-world.html#the-harash-marks",
    "tongues-of-the-world#the-imperial-hand": "scripts-of-the-world.html#the-imperial-hand",
    "tongues-of-the-world#the-keel-runes": "scripts-of-the-world.html#the-keel-runes",
    "tongues-of-the-world#the-leaf-hand": "scripts-of-the-world.html#the-leaf-hand",
    "tongues-of-the-world#the-oath-marks": "scripts-of-the-world.html#the-oath-marks",
    "tongues-of-the-world#the-old-hand": "scripts-of-the-world.html#the-old-hand",
    "tongues-of-the-world#the-old-races-signs": "scripts-of-the-world.html#the-old-races-signs",
    "tongues-of-the-world#the-picture-signs": "scripts-of-the-world.html#the-picture-signs",
    "tongues-of-the-world#the-river-signs": "scripts-of-the-world.html#the-river-signs",
    "tongues-of-the-world#the-sand-cut-hand": "scripts-of-the-world.html#the-sand-cut-hand",
    "tongues-of-the-world#the-scale-hand": "scripts-of-the-world.html#the-scale-hand",
    "tongues-of-the-world#the-scripts-of-the-world": "scripts-of-the-world.html",
    "tongues-of-the-world#the-serpent-hands": "scripts-of-the-world.html#the-serpent-hands",
    "tongues-of-the-world#the-slate-hand": "scripts-of-the-world.html#the-slate-hand",
    "tongues-of-the-world#the-star-charts": "scripts-of-the-world.html#the-star-charts",
    "tongues-of-the-world#the-star-hand": "scripts-of-the-world.html#the-star-hand",
    "tongues-of-the-world#the-star-hand-in-the-round": "scripts-of-the-world.html#the-star-hand-in-the-round",
    "tongues-of-the-world#the-storm-hand": "scripts-of-the-world.html#the-storm-hand",
    "tongues-of-the-world#the-tablet-signs": "scripts-of-the-world.html#the-tablet-signs",
    "tongues-of-the-world#the-taharqi-signs": "scripts-of-the-world.html#the-taharqi-signs",
    "tongues-of-the-world#the-taught-hands": "scripts-of-the-world.html#the-taught-hands",
    "tongues-of-the-world#the-tower-hand": "scripts-of-the-world.html#the-tower-hand",
    "tongues-of-the-world#the-unsworn-letters": "scripts-of-the-world.html#the-unsworn-letters",
    "tongues-of-the-world#the-vine-hand": "scripts-of-the-world.html#the-vine-hand",
    "tongues-of-the-world#the-wall-script": "scripts-of-the-world.html#the-wall-script",
    "tongues-of-the-world#the-hill-speech": "tongues-of-the-world.html#dauska-the-hill-speech",
    "tongues-of-the-world#the-city-speech-of-sushan": "tongues-of-the-world.html#lishan-the-city-speech-of-sushan",
    "tongues-of-the-world#the-speech-of-the-sallutu": "tongues-of-the-world.html#sallit-the-speech-of-the-sallutu",
    "tongues-of-the-world#the-reef-tongue": "tongues-of-the-world.html#yarheto-the-reef-tongue",
    "tongues-of-the-world#the-tongue-of-the-harash": "tongues-of-the-world.html#harashat-the-tongue-of-the-harash",
    "tongues-of-the-world#the-whistled-tongue": "tongues-of-the-world.html#benuka-the-whistled-tongue",
    "tongues-of-the-world#the-little-dreamers-chatter": "tongues-of-the-world.html#tikkatik-the-little-dreamers-chatter",
    "the-heartland#the-uncounted-straits-with-ankort": "the-heartland.html#the-uncounted-straits",
    "the-oaklands#oinokis-the-island-of-cyclopes": "the-sea-cities.html#oinokis-the-island-of-cyclopes",
    "the-south-shore#awwadiya-the-coastal-empire": "the-red-desert.html#awwadiya-the-coastal-empire",
    "the-south-shore#toi-riathern": "the-red-desert.html#toi-riathern",
    "the-thunder-hills#the-roof-and-the-eyries": "the-roof.html",
    "the-thunder-hills#the-roof": "the-roof.html",
    "the-thunder-hills#the-eyries": "the-eyries.html",
    "the-red-desert#asla-the-city-of-the-first-pillar": "asla-the-city-of-the-first-pillar.html",
  "the-thunder-hills#brendava-the-port-under-the-roof": "brendava-the-port-under-the-roof.html",
    "the-pilgrim-coast#the-ascetics-of-the-peaks": "the-pilgrim-coast.html#tasesh-the-land-of-the-ascetics",
    "the-storm-coast#the-stormblooded-the-wrack-elves": "the-wildering.html#the-stormblooded-the-wrack-elves",
    "the-storm-coast#qaryam-the-lost-capital": "the-wildering.html#qaryam-the-lost-capital",
    "the-storm-coast#places": "the-wildering.html#places",
    "the-storm-coast#who-rules": "the-wildering.html#who-rules",
    "the-storm-coast#the-byagri-the-striped-folk": "the-wildering.html#the-byagri-the-striped-folk",
    "the-storm-coast#overview": "the-wildering.html#overview",
    "the-storm-coast#trade-goods": "the-wildering.html#trade-goods",
    "the-storm-coast#the-tribes-of-yoon": "the-wildering.html#the-tribes-of-yoon",
    "the-storm-coast#overview-2": "the-wildering.html#overview-2",
    "the-storm-coast#trade-goods-2": "the-wildering.html#trade-goods-2",
    "the-storm-coast#samuthra-the-storm-chasers-isle": "the-wildering.html#samuthra-the-storm-chasers-isle",
    "the-storm-coast#overview-3": "the-wildering.html#overview-3",
    "the-storm-coast#customs": "the-wildering.html#customs",
    "the-storm-coast#places-2": "the-wildering.html#places-2",
    "the-storm-coast#who-rules-2": "the-wildering.html#who-rules-2",
    "the-storm-coast#hooks-2": "the-wildering.html#hooks-2",
    "the-storm-coast#trade-goods-3": "trade-of-the-wildering.html",
    "the-storm-coast#jokunta-the-land-of-free-goblins": "the-wildering.html#jokunta-the-land-of-free-goblins",
    "the-storm-coast#overview-4": "the-wildering.html#overview-4",
    "the-storm-coast#customs-2": "the-wildering.html#customs-2",
    "the-storm-coast#places-3": "the-wildering.html#places-3",
    "the-storm-coast#who-rules-3": "the-wildering.html#who-rules-3",
    "the-storm-coast#hooks-3": "the-wildering.html#hooks-3",
    "the-storm-coast#trade-goods-4": "trade-of-the-wildering.html",
    "the-storm-coast#marigard-the-dreaming-city": "the-wildering.html#marigard-the-dreaming-city",
    "the-storm-coast#overview-5": "the-wildering.html#overview-5",
    "the-storm-coast#customs-3": "the-wildering.html#customs-3",
    "the-storm-coast#who-rules-4": "the-wildering.html#who-rules-4",
    "the-storm-coast#hooks-4": "the-wildering.html#hooks-4",
    "the-storm-coast#nabatira-the-landfall": "the-wildering.html#nabatira-the-landfall",
    "the-storm-coast#overview-6": "the-wildering.html#overview-6",
    "the-storm-coast#customs-4": "the-wildering.html#customs-4",
    "the-storm-coast#places-4": "the-wildering.html#places-4",
    "the-storm-coast#who-rules-5": "the-wildering.html#who-rules-5",
    "the-storm-coast#hooks-5": "the-wildering.html#hooks-5",
    "the-storm-coast#the-tether-isles": "the-wildering.html#the-tether-isles",
    "the-storm-coast#overview-7": "the-wildering.html#overview-7",
    "the-storm-coast#customs-5": "the-wildering.html#customs-5",
    "the-storm-coast#who-rules-6": "the-wildering.html#who-rules-6",
    "the-storm-coast#hooks-6": "the-wildering.html#hooks-6",
    "the-storm-coast#mandupyra-the-frog-village": "mandupyra-the-frog-village.html",
    "the-wildering#mandupyra-the-frog-village": "mandupyra-the-frog-village.html",
    "the-storm-coast#overview-8": "the-wildering.html#overview-8",
    "the-storm-coast#customs-6": "the-wildering.html#customs-6",
    "the-storm-coast#the-wet-mother": "mandupyra-the-frog-village.html#the-wet-mother",
    "the-storm-coast#hooks-7": "the-wildering.html#hooks-7",
    "the-storm-coast#nukheks-garden": "the-wildering.html#nukheks-garden",
    "the-storm-coast#overview-9": "the-wildering.html#overview-9",
    "the-storm-coast#customs-7": "the-wildering.html#customs-7",
    "the-storm-coast#places-5": "the-wildering.html#places-5",
    "the-storm-coast#who-rules-7": "the-wildering.html#who-rules-7",
    "the-storm-coast#hooks-8": "the-wildering.html#hooks-8",
    "the-storm-coast#grang-the-lost-nation": "the-wildering.html#grang-the-lost-nation",
    "the-storm-coast#overview-10": "the-wildering.html#overview-10",
    "the-storm-coast#customs-8": "the-wildering.html#customs-8",
    "the-storm-coast#places-6": "the-wildering.html#places-6",
    "the-storm-coast#who-rules-8": "the-wildering.html#who-rules-8",
    "the-storm-coast#hooks-9": "the-wildering.html#hooks-9",
    "the-storm-coast#the-childrens-river": "the-wildering.html#the-childrens-river",
    "the-storm-coast#dzeng-the-drowned-wells": "dzeng-the-drowned-wells.html",
    "the-wildering#dzeng-the-drowned-wells": "dzeng-the-drowned-wells.html"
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

/* Play buttons in the Languages rows of place tables (Chief 2026-12-28).
   The pages carry a plain link after each tongue: tongues-of-the-world.html?clip=ID#its-title.
   Without this script it goes to the tongue's title. With it, the link is a button that plays assets/tongues/ID.mp3 where it stands. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a[href*=".html?clip="]'));
  if (!links.length) return;
  var audio = new Audio(), now = null;
  function mark() {
    links.forEach(function (e) {
      var on = e.getAttribute('data-row-clip') === now;
      e.classList.toggle('playing', on);
      e.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function stop() { audio.pause(); now = null; mark(); }
  function go(k) {
    if (k === now) return stop();
    now = k; audio.src = 'assets/tongues/' + k + '.mp3'; mark();
    var p = audio.play();
    if (p) p.catch(function () { if (now === k && audio.error) stop(); });
  }
  audio.addEventListener('ended', stop);
  audio.addEventListener('error', stop);
  links.forEach(function (e) {
    var m = /[?&]clip=([a-z0-9-]+)/.exec(e.getAttribute('href'));
    if (!m) return;
    // The name is the link before the button, with the dialect's link before that when only a space parts them.
    var a = e.previousElementSibling, name = a ? a.textContent : 'this tongue', gap = a && a.previousSibling;
    if (gap && gap.nodeType === 3 && !gap.data.trim() && gap.previousSibling && gap.previousSibling.nodeName === 'A' && !/\?clip=/.test(gap.previousSibling.getAttribute('href'))) name = gap.previousSibling.textContent + ' ' + name;
    e.setAttribute('data-row-clip', m[1]);
    e.classList.add('row-clip');
    e.setAttribute('role', 'button');
    e.setAttribute('aria-label', 'Hear ' + name + ' spoken');
    e.title = 'Hear ' + name + ' spoken';
    e.textContent = '';
    e.addEventListener('click', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault(); go(m[1]);
    });
    e.addEventListener('keydown', function (ev) {
      if (ev.key === ' ') { ev.preventDefault(); go(m[1]); }
    });
  });
})();

/* The tab icon, for any page built before it was in the page head. */
if (!document.querySelector('link[rel="icon"]')) {
  const icon = document.createElement("link");
  icon.rel = "icon"; icon.type = "image/svg+xml"; icon.href = "assets/favicon.svg";
  document.head.append(icon);
}
