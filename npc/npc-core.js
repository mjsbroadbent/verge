/* Makes the people. No page code here: NPC(data) gives { place, land, one, group, text }. Runs in a browser or in node. */
window.NPC = function (D) {
'use strict';
var P = window.NPC_PEOPLES, N = window.NPC_NATIONS, OWN = window.NPC_PLACES, R = window.NPC_ROLES, K = window.NPC_KINDS, CATS = window.NPC_CATS, W = window.NPC_WORDS, LANDS = window.NPC_LANDS, ARMS = window.NPC_ARMS;
var byName = {}, byLand = {}; D.places.forEach(function (p) { byName[p.n] = p; p.land = N[p.c].land; (byLand[p.land] = byLand[p.land] || []).push(p); });
var byId = {}; R.forEach(function (r) { byId[r.id] = r; });

// ---------- chance: the same seed always gives the same people ----------
function dice(seed) { var h = 1779033703, i; for (i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h ^= h >>> 13; var f = function () { h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f(); f(); return f; }
function pick(r, a) { return a[Math.floor(r() * a.length)]; }
function weigh(r, a, w) { var s = 0, i, x; for (i = 0; i < a.length; i++) s += w(a[i]); x = r() * s; for (i = 0; i < a.length; i++) { x -= w(a[i]); if (x < 0) return a[i]; } return a[a.length - 1]; }
function some(r, a, n) { a = a.slice(); var o = []; while (n-- && a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; }
function mix(s) { return (s || '').split(' ').filter(Boolean).map(function (x) { var a = x.split(':'); return [a[0], +a[1] || 1]; }); }
function from(r, s) { return weigh(r, mix(s), function (x) { return x[1]; })[0]; }
function split(s) { return (s || '').split('|'); }
// "for men // for women"
function sexed(s, f) { var a = (s || '').split(/\s*\/\/\s*/); return a.length > 1 ? a[f ? 1 : 0] : a[0]; }
function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function pro(s, f) { return s.replace(/\{He\}/g, f ? 'She' : 'He').replace(/\{he\}/g, f ? 'she' : 'he').replace(/\{his\}/g, f ? 'her' : 'his').replace(/\{him\}/g, f ? 'her' : 'him').replace(/\{hers\}/g, f ? 'hers' : 'his').replace(/\{himself\}/g, f ? 'herself' : 'himself'); }
var MASS = /^(grease|cross-laced|bark armour|stale bread|soft leather|caulking cotton|dried|smoked|cooked|salt fish|spare|bread|flat bread|dry|hard sheep|fog-cured|sworn|waxed|clean|frozen|roasted|stained gloves|goat cheese|good rope|solder|oakum|prayers|scraps|silk scraps|new boots|good boots|palm wine|crowberries|undyed|smoked|offering|flour|linen|wax|beeswax|honey|axle grease|straw|leather scraps|sail twine|oilcloth$|rope with|oar|master|costume|charts|caulking|testimonials|seed|seeds|papyrus|thick wool|quilted linen|scale coat and|full scale|fine mail|fresh indigo|blackened|scented)/i;
function an(s) { if (/^(a|an|the|some|two|three|five|six|half|one|no|two|every|somebody's|somebody|his|her|their|{his})\b/i.test(s) || /^master's/.test(s)) return s; var head = s.split(/,| of | that | with | and | for | in | from | to | on | not /)[0];
  if (/^(clean cloth|clean collar|smoked-glass|smoked glass|dry-|waxed-|seed pouch|salt rag|scale coat|spare linchpin|spare shirt|scented cloth|offering in|straw hat|costume|rope halter|rope gauge|rope with|rope harness|honey cake|leather cap|leather apron|leather coat|leather satchel|oilcloth apron|flour)/.test(s)) return (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  if (MASS.test(s) || /[^su]s$/.test(head) && !/(brass|glass)$/.test(head)) return s; return (/^[aeiou]/i.test(s) && !/^(one|use|uni)/i.test(s) ? 'an ' : 'a ') + s; }

// ---------- what a place is ----------
function country(p) { var n = N[p.c], o = OWN[p.n]; if (!o) return n; var m = {}; for (var k in n) m[k] = n[k]; for (k in o) if (o[k]) m[k] = o[k]; if (!o.b && !n.b) delete m.b; return m; }
var SEA = { fish: 1, salt: 0 };
function eco(p, n) { var e = {}; var own = (p.e || []).length; n.eco.split(' ').forEach(function (t, i) { e[t] = (i ? 1 : 1.6) * (own ? .45 : 1); }); if (n.st !== 'tribe' && /village|town/.test(p.k) && !/white|coils|wildering/.test(n.land)) e.grain = Math.max(e.grain || 0, .5); (p.e || []).forEach(function (t, i) { e[t] = (e[t] || 0) + 3.4 - i * .7; }); if (p.s) e[p.s > 1 ? 'port' : 'ferry'] = 2; return e; }
function shares(p) {
  var n = country(p), s = {}, base = K[p.k].s, k, sum = 0; for (k in base) s[k] = base[k];
  if (p.k === 'town' && p.p && p.p < 1500) { s.land += 12; s.inn -= 2; s.trade -= 5; s.poor -= 2; }
  if (p.s && /city|town|hub|holy/.test(p.k)) s.sea = (p.k === 'city' ? 13 : 16) * (p.s > 1 ? 1 : .4);
  if (n.st === 'tribe') { s.land = (s.land || 0) + (p.k === 'fort' ? 10 : 20); s.trade = Math.min(s.trade || 0, 4); s.inn = 0; s.road = Math.min(s.road || 0, 4); s.poor = 1; delete s.sea; s.craft = Math.min(s.craft || 0, 12); s.house = Math.min(s.house || 0, 10); s.hall = 3; s.child = 9; }
  for (k in s) { if (!(s[k] > 0)) delete s[k]; else sum += s[k]; }
  for (k in s) s[k] = s[k] * 100 / sum; return s;
}
var LIFE = { grain: 'farming', cattle: 'cattle', herd: 'cattle', fish: 'fishing', salt: 'salt', vine: 'vines', olive: 'olives', orchard: 'orchards', sheep: 'sheep', goat: 'goats', horse: 'horses', camel: 'camels', reindeer: 'reindeer', mine: 'mines', quarry: 'quarries', timber: 'timber', rice: 'rice', reed: 'reeds', date: 'dates', flax: 'flax', silk: 'silk', dye: 'dye', bees: 'honey', hunt: 'hunting', hemp: 'hemp', fur: 'furs', seal: 'seals', whale: 'whales', amber: 'amber', pearl: 'pearls', pepper: 'pepper', brick: 'brick', clay: 'clay', peat: 'peat', ferry: 'the crossing', wreck: 'wrecks', dig: 'old ruins', glass: 'glass', mushroom: 'mushrooms', melon: 'melons', squid: 'squid', turtle: 'turtles', firesalt: 'fire salt', elephant: 'elephants', rope: 'rope', ice: 'ice', tow: 'towing', pirate: 'plunder', slave: 'slaves', yak: 'yaks', cedar: 'cedar', kerinth: 'kerinth', root: 'foraging', fire: 'the great fire', dragon: 'dragon scale', lacquer: 'lacquer', gold: 'goldwork', paper: 'paper' };
function lives(p) { var e = eco(p, country(p)), own = (p.e || []).filter(function (k) { return LIFE[k]; }); return own.length ? own.slice(0, 3).map(function (k) { return LIFE[k]; }) : Object.keys(e).filter(function (k) { return LIFE[k] && (k !== 'ferry' || /ferry/.test(country(p).eco)); }).sort(function (a, b) { return e[b] - e[a]; }).slice(0, 3).map(function (k) { return LIFE[k]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
function kindName(p) { var e = p.e || [], n = country(p), first = e[0] || n.eco.split(' ')[0]; if (p.k === 'village') { if (n.st === 'tribe') return 'Tribal village'; return /^(fish|squid|turtle|seal|whale|pearl)$/.test(first) ? 'Fishing village' : /^(mine|quarry|firesalt|salt)$/.test(first) ? up(first === 'firesalt' ? 'fire-salt' : first === 'mine' ? 'mining' : first) + ' village' : /^(sheep|goat|cattle|herd|horse|reindeer|camel)$/.test(first) ? 'Herding village' : /^(timber|cedar)$/.test(first) ? 'Logging village' : 'Farming village'; }
  if (p.k === 'city' && p.z) return up(p.z.replace('city', p.s > 1 ? 'port city' : 'city'));
  if (p.k === 'city' || p.k === 'town') return up((p.s > 1 ? 'port ' : p.k === 'town' ? 'market ' : '') + p.k); return K[p.k].n; }

// ---------- the trade ----------
var AT = { village: 'v', camp: 'k', town: 't', city: 'c', fort: 'f', hub: 'h', holy: 'o', site: 'v' };
var TRIBE = /^(weaver|bone|basket|drum|net|boat|tanner|bow|smith|potter|barterer|healer|midwife|guard|scout|archer|headman|priest|seer|child|wife|hermit|veteran|widow|guide|hunterr|drunk)$/;
function choose(r, cat, p, n, e, used) {
  var at = AT[p.k]; var no = (n.no || '').split(' '); function ok(x) { return x.c === cat && no.indexOf(x.id) < 0 && (x.at.indexOf(at) >= 0 || p.k === 'site' && /[ho]/.test(x.at) && cat === 'land') && (!x.eco || x.eco.some(function (t) { return e[t]; })) && (n.st !== 'tribe' || cat === 'land' || TRIBE.test(x.id)); }
  var a = R.filter(ok); if (!a.length) a = R.filter(function (x) { return x.c === cat && no.indexOf(x.id) < 0 && (!x.eco || x.eco.some(function (t) { return e[t]; })) && (n.st !== 'tribe' || cat === 'land' || TRIBE.test(x.id)); });
  if (!a.length) return null;
  return weigh(r, a, function (x) { var m = !x.eco ? (cat === 'land' ? .25 : 1) : Math.max.apply(null, x.eco.map(function (t) { return e[t] || 0; })); return x.p * m / (1 + (used[x.id] || 0) * (cat === 'land' || x.id === 'guard' || x.id === 'child' ? .8 : 12)); });
}
// Shares out a group by the hundreds: a village gets its farmers and a fort its soldiers, and what is left over is drawn.
function quota(r, s, n) {
  var k = Object.keys(s), out = [], rest = []; if (n < 3) { while (n--) out.push(weigh(r, k, function (x) { return s[x]; })); return out; }
  k.forEach(function (c) { var x = s[c] * n / 100, f = Math.floor(x); for (var i = 0; i < f; i++) out.push(c); rest.push([c, x - f]); });
  while (out.length < n) { var g = weigh(r, rest, function (x) { return x[1] + .001; }); out.push(g[0]); g[1] = 0; }
  return out;
}

// ---------- the person ----------
function named(r, id, p, f, used) {
  var c = P[id], t, i, n; for (i = 0; i < 14; i++) {
    if (c.num) { n = c.num === 2 ? 'File ' + (2 + Math.floor(r() * 90)) + '-' + (1 + Math.floor(r() * 10)) : String(11 + Math.floor(r() * 980)) + ' ' + pick(r, ['Slow Tap', 'Two Knocks', 'Soft Palm', 'Long Scratch', 'Quick Tap', 'Flat Hand', 'Rolling Knuckle', 'Double Rap', 'Thumb Turn', 'Brush of Fingers']); }
    else { var g = f ? c.gf : c.gm, u = c.u || (f ? c.f : c.m); if (g && r() < .55) { var a = pick(r, g[0].split(' ')), b = pick(r, g[1].split(' ')); n = a + b; if (/(.)\1\1/.test(n)) continue; if (/a$/.test(a) && /^a/.test(b)) n = a + b.slice(1); } else n = pick(r, u.split(' ')).replace(/-/g, c.gm || c.gf || /-(nahun|Not)/i.test(u) && !/Little/.test(u) ? '-' : ' '); if (/^Not /.test(n)) n = n.replace(' ', '-'); }
    if (!used[n]) break; }
  if (used[n]) n += f || r() < .5 ? ' the Younger' : ' the Elder'; used[n] = 1; t = pick(r, split(p.rank > 1 && c.rich || c.full)); p.short = n; p.sn = '';
  return pro(t.replace('{n}', n).replace('{two}', function () { return pick(r, (f ? P[c.two].f : P[c.two].m).split(' ')); }).replace('{h}', pick(r, ['Yoon', 'Sei', 'Hra', 'Rok', 'Zang', 'Puk', 'Ngwa', 'Phong', 'Ngak', 'Hrat', 'Kwra', 'Tiu'])).replace('{bin}', f ? 'bittu' : 'bin').replace('{s}', function () { return p.sn = pick(r, c.sur.indexOf('|') >= 0 ? split(c.sur) : / of the /.test(t) && /[A-Z]\w+ [A-Z]/.test(c.sur) && c.sur.indexOf('|') < 0 && /Kel /.test(c.sur) ? [c.sur] : c.sur.split(' ')); }), f);
}
function age(r, c, role) {
  if (role.c === 'child') return role.id === 'apprentice' ? 11 + Math.floor(r() * 6) : 6 + Math.floor(r() * 8); if (role.id === 'shipboy') return 11 + Math.floor(r() * 5);
  var lo = 18, hi = 66, o = c.old, x = Math.pow(r(), 1.35); if (role.id === 'recruit') return 17 + Math.floor(r() * 5);
  if (/^(veteran|sergeant|headman|judge|officer|captain|noble)$/.test(role.id)) x = .32 + x * .68; if (role.c === 'guard' || role.c === 'sea') hi = 56; if (role.c === 'faith' || role.c === 'hall') hi = 74;
  if (o) { lo = Math.max(18, o[0]); hi = o[1]; if (hi > 90) x = x * .8 + .05; } return Math.round(lo + x * (hi - lo));
}
function hairOf(r, c, f, a, kid) {
  var hi = c.old ? c.old[1] : 78, h = pick(r, split(sexed(c.hair, f))), col = pick(r, split(c.hc)), shaved = /shaved head|no hair|tagelmust that|cropped skull/.test(h);
  if (kid && h && !shaved) { h = 'untidy {c} hair'; } if (!h || shaved) return h;
  if (a > hi * .8 && !/white|silver/.test(col)) col = pick(r, ['white', 'grey', 'iron-grey']); else if (a > hi * .62 && r() < .6 && !/white|silver|grey/.test(col)) h += pick(r, [', going grey', ', grey at the temples', ', thinning']);
  return h.replace('{c}', col).replace(/\ba iron/, 'an iron');
}
function coin(r, rank, n, bound, kid) {
  if (bound) return r() < .6 ? '' : (2 + Math.floor(r() * 3)) + ' bits, hidden'; if (n.st === 'tribe') return ''; if (kid) return r() < .5 ? '' : (2 + Math.floor(r() * 3)) + ' bits';
  var b = Math.round([[1, 9], [6, 42], [50, 220], [250, 1100]][rank].reduce(function (x, y) { return x + Math.pow(r(), 1.6) * (y - x); })); return money(b);
}
function money(b) { var s = Math.floor(b / 10), t = b % 10; if (b >= 100) t = 0; return (s ? s.toLocaleString('en-CA') + ' silver' : '') + (s && t ? ' and ' : '') + (t ? t + (t === 1 ? ' bit' : ' bits') : ''); }
function tongues(r, id, list, role, bound) {
  var c = P[id], fam = split(c.fam), have = [], o = []; function add(t, how) { t = t.replace(/\u2019/g, "'"); if (have.indexOf(t) < 0) { have.push(t); o.push([t, how || '']); } }
  // The way their own tongue is spoken here, or else as their people speak it.
  var kin = list.filter(function (t) { return fam.some(function (x) { return x !== '-' && t[0].indexOf(x) >= 0; }); }), here = kin.filter(function (t) { return t[1] === 'e'; })[0] || kin.filter(function (t) { return t[0] !== 'Old Nashwa'; })[0]; add(here ? here[0] : c.tongue);
  if (c.second && r() < .8) add(c.second);
  var home = !!here || list.some(function (t) { return t[0] === c.tongue.replace(/\u2019/g, "'"); }), day = list.filter(function (t) { return t[1] === 'e'; }), trade = list.filter(function (t) { return t[1] === 't'; }), court = list.filter(function (t) { return t[1] === 'c'; });
  if (!home && day.length) add(day[0][0], bound ? (r() < .5 ? 'a little' : '') : r() < .3 ? 'a little' : ''); else if (day.length > 1 && r() < .28) add(day[1][0], r() < .5 ? 'a little' : '');
  var far = { trade: .7, sea: .7, road: .65, inn: .45, hall: .6, faith: .35, guard: .3, poor: .22, house: .18, craft: .18, land: .08, child: .06 }[role.c] || .1; if (role.r >= 2) far += .15;
  trade.forEach(function (t, i) { if (r() < far / (1 + i * .7)) add(t[0], r() < (role.c === 'trade' || role.c === 'hall' ? .2 : .45) ? 'a little' : ''); });
  court.forEach(function (t) { if (r() < (role.c === 'hall' ? .7 : role.r > 1 ? .3 : role.c === 'faith' ? .3 : .04)) add(t[0]); });
  if (role.id === 'scholar') add(pick(r, ['Old Nashwa', 'High Speech', 'Haltam', 'Old Speech']));
  if (role.c === 'sea' && role.id !== 'shipboy' && r() < .5) add('Common Yavana', r() < .5 ? 'a little' : '');
  return o.slice(0, 5);
}
function person(r, o) {
  var role = o.role, n = o.n, id = o.id, c = P[id], bound = o.bound, kid = role.c === 'child' || role.id === 'shipboy', wf = role.w;
  if (n.hallsex === 'f' && role.c === 'hall') wf = .9; if (bound) wf = Math.min(wf, .5); if (c.page.indexOf('northern-orcs') >= 0 && role.c === 'guard') wf = .25; if (kid && role.id === 'child') wf = .5; if (id === 'savari' && role.c === 'guard') wf = .35;
  var f = r() < wf, a = age(r, c, role), rank = bound ? 0 : role.r, me = { rank: rank }, x = {}; if (id === 'legionorc') a = Math.min(a, 45);
  x.f = f; x.people = sexed(c.n, f); x.id = id; x.page = c.page + '.html' + (c.hash ? '#' + c.hash : ''); x.age = a; x.cat = role.c; x.name = named(r, id, me, f, o.used); x.short = me.short; x.sn = me.sn; x.rid = role.id; x.rank = rank; x.tribe = n.st === 'tribe';
  // trade
  var title = sexed(role.n, f), lords = (n.lord || '').split(',').map(function (s) { return s.trim(); }), g = (n.gname || '').split(',').map(function (s) { return s.trim(); }), priests = split(n.robe && role.c !== 'road' ? P[n.robe].priest : c.priest || 'Priest');
  title = title.replace(/\{g\}(, an archer)?/, function (all, arch) { var w = sexed(o.hired || (r() < .68 ? g[0] : g[1]), f); if (!arch) return w; return /archer|slinger|crossbow/i.test(w) ? w : /^Sika/.test(w) ? 'Hill archer' : / (spearman|axeman|lancer|shield|javelin-(man|woman)|blade|swordsman)$/.test(w) ? w.replace(/[^ ]+$/, 'archer') : w + all.replace('{g}', ''); }).replace('{v}', sexed(lords[0], f)).replace('{o}', sexed(lords[1], f)).replace('{p}', function () { var t = pick(r, priests); return f ? t.replace(/^Priest\b/, 'Priestess').replace(/\bpriest\b/, 'priestess') : t; });
  if (role.id === 'officer' && o.at === 'fort') title = r() < .5 ? 'Captain of the fort' : 'Captain of a company';
  if (bound) { var b = sexed(n.bname || 'Slave', f); title = b + ', ' + title.charAt(0).toLowerCase() + title.slice(1); }
  else if (!kid && role.c !== 'guard' && role.c !== 'faith' && a > (c.old ? c.old[1] * .85 : 66)) title = title + (r() < .5 ? ', mostly retired' : ', long past the best of it');
  x.role = title; x.bound = !!bound;
  // looks
  if (n.robe && !/^(sea|road)$/.test(role.c)) { var R = P[n.robe]; c = Object.assign({}, c, { hair: R.hair, beard: '', w0: R.w0, w1: R.w1, w2: R.w2, wguard: R.wguard, wpass: R.wpass, kit: R.kit }); }
  // Those who have passed an examination wear white in Tengrut; those who pray wear black in Tanrong. A Savari girl has no gold until she marries.
  var passed = c.wpass && !bound && !kid && (id === 'tengrut' ? role.c === 'hall' && role.id !== 'herald' || role.id === 'scholar' : role.c === 'faith' || role.id === 'scholar' || role.id === 'scribe'), bare = c.barehair && f && (role.c === 'guard' || a < 21);
  if (bare && !kid) c = Object.assign({}, c, { hair: c.barehair });
  if (c.hair.indexOf('{knot}') >= 0) c = Object.assign({}, c, { hair: bound ? '{c} hair cropped short as a punishment' : c.hair.replace('{knot}', role.id === 'judge' ? 'on the crown of the head' : passed ? 'on the right side' : 'on the left side') });
  var build = pick(r, split(rank > 1 && c.tallrich ? c.tallrich : c.build)), skin = pick(r, split(c.skin)), eyes = pick(r, split(c.eyes)), hair = !bound && rank > 1 && c.richhair ? sexed(c.richhair, f).replace('{c}', pick(r, split(c.hc))) : hairOf(r, c, f, a, kid), beard = !f && !kid && a > 21 && !(rank > 1 && c.richhair) ? pick(r, split(c.beard)) : '';
  if (!f && a > 60 && c.oldbeard && r() < .7) beard = c.oldbeard; if (kid) build = /^A dwarf/.test(build) ? 'A dwarf child, square and solid' : /(feet tall|head shorter|Hip-high|Under four|waist-high)/.test(build) ? 'Very small, even for one of {his} people' : pick(r, ['Small and quick', 'Thin and long-legged', 'Sturdy', 'All elbows and knees', 'Tall for {his} age', 'Small for {his} age']);
  var mark = c.cmark && !kid && r() < .3 ? pick(r, split(c.cmark)) : pick(r, kid ? W.kidmarks : W.marks); if (/no hair|shaved|tagelmust/.test(hair) && /eyebrow/.test(mark)) mark = 'a crooked little finger'; if (c.skin.indexOf('fur') >= 0 && /freckles|sunburned|birthmark|tattoo/.test(mark)) mark = 'a torn ear'; if (/tagelmust/.test(hair) && /tooth|teeth|chin|jaw|nose|lips|mouth|dimple|cheek|face/.test(mark)) mark = 'big scarred knuckles'; if (/^(jamar|sallutu|hollowborn|jangota|jangwarm|nightbaju|meng)$/.test(id) && /sunburned|freckles|tattoo/.test(mark)) mark = 'a stiff neck that turns the whole body';
  var look = [build + '. ' + up([skin, eyes].concat(hair ? [hair] : [], beard ? [beard] : []).join(', ').replace(/, ([^,]*)$/, ' and $1'))];
  if ((role.c === 'guard' || bare) && c.wguard && sexed(c.wguard, f)) { c = Object.assign({}, c, { w0: c.wguard, w1: c.wguard, w2: c.wguard }); }
  if (passed) c = Object.assign({}, c, { w0: c.wpass, w1: c.wpass, w2: c.wpass }); if (c.wturn && /Hail-turner/.test(title)) c = Object.assign({}, c, { w0: c.wturn, w1: c.wturn, w2: c.wturn });
  var wear = rank === 0 && (bound || role.c === 'poor' || r() < .5) ? c.w0 : rank > 1 ? c.w2 : c.w1; x.wear = up(pro(pick(r, split(sexed2(wear, f))), f)) + '.'; if (bound && !/baltan/.test(id)) x.wear = pick(r, ['A plain issued tunic, mended at the shoulder.', 'Undyed cloth and a rope belt.', 'A master\u2019s cast-offs, taken in.', x.wear]);
  if (role.id === 'recruit' || role.c === 'guard' && o.issue) x.wear = x.wear;
  x.look = pro(look[0], f) + '. ' + up(pro(mark, f)) + '.';
  // tongues
  x.tongues = tongues(r, id, o.speak, role, bound);
  // belongings
  var arms = ARMS(id), kitted = [], main = arms[0].slice(); role.kit.slice().forEach(function (k) { kitted.push(k); }); var fixed = kitted.filter(function (k) { return /\{(arm|arms|armour|bow|fine)/.test(k); }), loose = kitted.filter(function (k) { return fixed.indexOf(k) < 0; });
  var things = fixed.map(function (k) { return k.replace('{arms}', function () { return main.length ? main.shift() : 'belt knife'; }).replace('{arm1}', arms[0][0]).replace('{bow}', arms[1][0]).replace('{fine}', arms[2][0]).replace('{armour2}', arms[5][0]).replace('{armour0}', arms[4][0]).replace('{armour}', arms[3][0]); }).filter(function (k) { return !/^none/.test(k); });
  things = things.concat(some(r, loose, fixed.length > 1 ? 1 : kid ? 1 : bound ? 1 : 2)); if (c.kit && r() < (kid ? .35 : .85)) things = things.concat(some(r, split(c.kit), 1)); if (r() < (kid ? .7 : .6)) things.push(pick(r, W.items));
  if (n.st === 'tribe') things = things.filter(function (k) { return !/debt note|foreign coin|tin whistle|letter|key to/.test(k); });
  if (bound) things = things.filter(function (k) { return !/sword|silver|gold|amber|horse/.test(k); });
  var seen = {}; x.kit = things.map(function (k) { return an(pro(k, f)); }).filter(function (k) { if (seen[k]) return false; seen[k] = 1; return true; });
  var m = coin(r, rank, n, bound, kid); if (m) x.kit.push(m); else if (n.st === 'tribe' && !kid && c.barter && r() < .6) x.kit.push(c.barter);
  // skills and character
  x.skills = some(r, role.sk, Math.min(role.sk.length, kid ? 2 : 2 + (r() < .55 ? 1 : 0))); if (a > 30 && !kid && !bound && r() < .22) { var was = pick(r, ['soldiering', 'sailing', 'herding', 'cooking', 'singing', 'swimming', 'dice', 'hunting', 'carpentry', 'letters', 'midwifery', 'wrestling', 'riding', 'brewing', 'poaching', 'reading the weather', 'locks', 'mending clothes']); if (x.skills.join(' ').indexOf(was) < 0) x.skills.push(was); }
  var tp = (kid ? W.kidtraits : W.traits).filter(function (t) { return !o.said[t]; }); x.traits = some(r, tp, r() < .45 ? 2 : 1); x.traits.forEach(function (t) { o.said[t] = 1; }); x.traits = x.traits.map(function (t) { return pro(t, f); });
  // One in fifty.
  if (r() < 1 / 50) x.odd = pro(pick(r, W.odd), f);
  return x;
}
function sexed2(s, f) { return sexed(s, f); }

// ---------- people of a place ----------
var BOUND = /^(land|house|craft|sea|inn)$/, NOTB = /^(wife|midwife|healer|gold|bookb|innkeep|gambler|captain|pilot|steers|marine|singer|shipboy|gravedig|hunter|trapper|noble)$/;
function whose(r, n, role, p) {
  if (role.c === 'sea' && r() < .45) return from(r, LANDS[p.land].sea); if (role.c === 'road') return r() < .35 ? from(r, n.mix) : from(r, LANDS[p.land].road);
  if (role.c === 'hall') return from(r, n.hall || n.mix); if (role.id === 'watchman' || role.id === 'bravo') return from(r, n.mix); if (role.c === 'guard') return from(r, n.guard || n.mix); if (role.r === 3) return from(r, n.hall || n.mix);
  return from(r, n.mix);
}
function ofPlace(p, n, seed, turns) {
  var c = country(p), e = eco(p, c), s = shares(p), r = dice('g|' + p.n + '|' + n + '|' + seed), cats = quota(r, s, n), used = {}, names = {}, said = {}, out = [], seq = cats.map(function (x) { return [r(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
  seq.forEach(function (cat, i) {
    var q = dice('p|' + p.n + '|' + n + '|' + seed + '|' + i + '|' + ((turns || {})[i] || 0)), role = choose(q, cat, p, c, e, used) || choose(q, 'land', p, c, e, used); used[role.id] = (used[role.id] || 0) + 1;
    var bound = c.b && BOUND.test(role.c) && !NOTB.test(role.id) && q() * 100 < Math.min(92, c.b * 100 / 62), id = bound ? from(q, c.bound || c.mix) : whose(q, c, role, p);
    out.push(person(q, { role: role, n: c, id: id, bound: bound, speak: D.speak[p.c] || D.landspeak[p.land], used: names, said: said, at: p.k }));
  }); return tie(out, 'p', p.n + '|' + seed, turns);
}

// ---------- who knows whom ----------
// Every pair is tried against every tie, each with its own luck, and the luckiest are kept. So drawing one person again leaves the ties of the others alone.
function tie(g, way, seed, turns) {
  var n = g.length, T = window.NPC_TIES, all = [], i, j, k; g.forEach(function (x) { x.ties = []; }); if (n < 2) return g; turns = turns || {};
  var q = g.map(function (x) { return { age: x.age, f: x.f, id: x.id, sn: x.sn, cat: x.cat, role: x.rid, rank: x.rank, bound: x.bound, tribe: x.tribe, long: !!P[x.id].old, made: !!P[x.id].num }; });
  for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (i !== j) { var r = dice('t|' + way + '|' + seed + '|' + i + 'x' + (turns[i] || 0) + '|' + j + 'x' + (turns[j] || 0)); for (k = 0; k < T.length; k++) { var u = r(), t = T[k]; if (t[2].indexOf(way) >= 0 && t[3](q[i], q[j])) all.push([-Math.log(1 - u) / t[1], i, j, k]); } }
  var fits = {}; all.forEach(function (c) { fits[c[3]] = (fits[c[3]] || 0) + 1; }); all.forEach(function (c) { c[0] *= Math.pow(fits[c[3]], .75); });  // a tie that fits any two people shouldn't crowd out one that fits only a few
  all.sort(function (a, b) { return a[0] - b[0]; });
  var want = Math.round(n * .8), max = { blood: Math.ceil(n / 4), wed: Math.ceil(n / 8), love: Math.ceil(n / 8), work: Math.ceil(n / 3), debt: Math.ceil(n / 5), bad: Math.ceil(n / 5), good: Math.ceil(n / 4), secret: Math.ceil(n / 8) }, had = {}, pairs = {}, deg = g.map(function () { return 0; }), one = {}, got = 0;
  [1, 0].forEach(function (first) { all.forEach(function (c) {
    var a = c[1], b = c[2], t = T[c[3]], kind = t[0], pr = Math.min(a, b) + '-' + Math.max(a, b); if (got >= want || had[c[3]] || pairs[pr] || !max[kind] || deg[a] > 1 || deg[b] > 1 || first && deg[a] && deg[b]) return;
    if ((kind === 'blood' || kind === 'wed') && (one[kind + a] || one[kind + b])) return; if (kind === 'love' && (one['love' + a] || one['love' + b])) return;
    had[c[3]] = pairs[pr] = one[kind + a] = one[kind + b] = 1; max[kind]--; got++; deg[a]++; if (t[5]) deg[b]++;
    var m = dice('m|' + seed + '|' + pr), sum = (q[a].rank > 1 ? 40 : 3) + Math.floor(m() * (q[a].rank > 1 ? 160 : 22)); sum = (sum > 40 ? Math.round(sum / 10) * 10 : sum) + ' silver';
    g[a].ties.push(line(t[4], g[a], g[b], b, sum)); if (t[5]) g[b].ties.push(line(t[5] === '=' ? t[4] : t[5], g[b], g[a], a, sum));
  }); }); return g;
}
// A line in parts, so that the page can make the name a link: before, after, whose number and what name.
function line(s, me, o, i, sum) { s = pro(s.replace(/\{o(he|him|his)\}/g, function (all, w) { return o.f ? { he: 'she', him: 'her', his: 'her' }[w] : w; }).replace('{m}', sum), me.f).split('{o}'); return { a: s[0], b: s[1], i: i, n: o.short }; }

var STAY = /^(jamar|serpent|uruda|legionorc|monkey|halfgiant|sallutu|islander|byagri|starchild|reef|dreamer|quarry|tanrong)$/;
function free(r, s) { var i, x; for (i = 0; i < 12; i++) { x = from(r, s); if (!STAY.test(x)) return x; } return ''; }
// ---------- travellers, soldiers and sailors of a land ----------
function anywhere(r, land, test) { var a = byLand[land].filter(test || function () { return true; }); if (!a.length) a = byLand[land]; return weigh(r, a, function (p) { return Math.pow(p.p || 1000, .45); }); }
function home(r, id, land) { var a = D.places.filter(function (p) { return p.k !== 'fort' && p.k !== 'site' && mix(country(p).mix).some(function (m) { return m[0] === id && m[1] > (id === 'odwarf' || id === 'freeorc' ? 2 : 24); }); }), b = a.filter(function (p) { return p.land === land; }); if (b.length && r() < .7) a = b; return a.length ? weigh(r, a, function (p) { return Math.pow(p.p || 1000, .5); }) : null; }
var SOLD = [['guard', 40], ['recruit', 12], ['veteran', 14], ['archer', 13], ['sergeant', 8], ['scout', 9], ['officer', 4]], SAIL = [['deckhand', 30], ['rower', 13], ['steers', 8], ['pilot', 7], ['captain', 6], ['shipcook', 8], ['shipwr', 7], ['marine', 13], ['shipboy', 5], ['smuggler', 4]];
function mustHave(r, w, n) { var s = {}; w.forEach(function (x) { s[x[0]] = x[1]; }); var t = 0, k; for (k in s) t += s[k]; for (k in s) s[k] = s[k] * 100 / t; return quota(r, s, n); }
var CREW = [[/yavanan|meng|baju|shellborn/, 'the tall ship'], [/oremi|coast|nashwa|riatherni|izen|gaxarak|portelf|ilmaqi|tameri|elatu|sahri|namgul|mugard/, 'the galley'], [/mezhat/, 'the wide boat'], [/svir|arune|lumar/, 'the longship'], [/tengrut/, 'the tall ship'], [/sartava|sushani/, 'the galley'], [/kulmat|arvaq/, 'the skin boat'], [/whalebone/, 'the hide-sheathed ship']];
function ofLand(land, kind, n, seed, turns) {
  var L = LANDS[land], r = dice('l|' + land + '|' + kind + '|' + n + '|' + seed), ids, used = {}, names = {}, said = {}, out = [], i, id;
  if (kind === 'soldier') ids = mustHave(r, SOLD, n); else if (kind === 'sailor') ids = mustHave(r, SAIL, n); else ids = null;
  if (ids) ids = ids.map(function (x) { return [r(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
  for (i = 0; i < n; i++) {
    id = ''; var q = dice('q|' + land + '|' + kind + '|' + n + '|' + seed + '|' + i + '|' + ((turns || {})[i] || 0)), role, p, c, x, hired = '', to, from_;
    if (kind === 'soldier') {
      role = byId[ids[i]]; p = anywhere(q, land, function (p) { return p.k === 'fort' || p.k === 'city' || p.k === 'town' && p.p > 4000 || p.c === 'gani' || p.k === 'camp'; }); c = country(p);
      if (q() < .22 && c.st !== 'tribe' && role.id !== 'officer') { id = from(q, L.hired); hired = pick(q, ['Hired spearman', 'Sellsword', 'Contract soldier']); if (role.id === 'recruit') role = byId.guard; } else id = from(q, c.guard || c.mix);
      x = person(q, { role: role, n: c, id: id, speak: D.speak[p.c] || D.landspeak[land], used: names, said: said, at: p.k, hired: hired }); x.at = { say: 'Posted at ', p: p.n, end: ', ' + pro(pick(q, W.posts), x.f) + '.' };
    } else if (kind === 'sailor') {
      role = byId[ids[i]]; id = from(q, L.sea); p = home(q, id, land) || anywhere(q, land); c = country(p); to = anywhere(q, land, function (p) { return p.s > 1; });
      x = person(q, { role: role, n: { lord: c.lord, gname: c.gname }, id: id, speak: D.speak[to.c] || D.landspeak[land], used: names, said: said, at: 'city' }); var ship = CREW.filter(function (w) { return w[0].test(id); })[0]; ship = ship ? ship[1] : 'the ship';
      x.at = { say: 'Of ' + ship + ' ', ship: pick(q, W.ships), mid: ', now at ', p: to.n, end: ', ' + pro(pick(q, W.berths), x.f) + '.' };
    } else {
      role = weigh(q, R.filter(function (y) { return y.c === 'road' || /^(pedlar|healer|singer|gambler|horsed|priest|factor|thief|noble|courier|smith|drover)$/.test(y.id); }), function (y) { return y.p * (y.c === 'road' ? 1 : .4) / (1 + (used[y.id] || 0) * 14); }); used[role.id] = 1;
      p = q() < .6 ? anywhere(q, land) : null; if (p) { c = country(p); id = '' || free(q, role.c === 'hall' && c.hall || c.mix); } if (!id) { id = from(q, L.road); p = home(q, id, land); c = p ? country(p) : N[byLand[land][0].c]; }
      to = anywhere(q, land, function (t) { return !p || t.n !== p.n; }); x = person(q, { role: role, n: c, id: id, speak: D.speak[to.c] || D.landspeak[land], used: names, said: said, at: 'hub' });
      x.at = { say: p ? 'From ' : 'On the road to ', p: p ? p.n : to.n, mid: p ? ', going to ' : '', p2: p ? to.n : '', end: ' ' + pro(pick(q, W.road), x.f) + '.' };
    }
    out.push(x);
  } return tie(out, { traveller: 't', soldier: 's', sailor: 'm' }[kind], land + '|' + seed, turns);
}

// ---------- a plain copy to paste elsewhere ----------
function list(a) { return a.join(', '); }
function low(s) { return s ? s.replace(/^The /, 'the ') : ''; }
function said(at) { return at ? at.say + (at.ship || '') + (at.mid && at.ship ? at.mid : '') + low(at.p) + (at.mid && !at.ship ? at.mid : '') + low(at.p2) + at.end : ''; }
function text(x) { return [x.name + '. ' + x.role + '. ' + x.people + ', ' + (x.f ? 'female' : 'male') + ', ' + x.age + '.', said(x.at), 'Appearance: ' + x.look + ' ' + x.wear, 'Languages: ' + list(x.tongues.map(function (t) { return t[0] + (t[1] ? ' (' + t[1] + ')' : ''); })) + '.', 'Skills: ' + list(x.skills) + '.', 'Carries: ' + x.kit.join('; ') + '.', 'Character: ' + x.traits.join('. ') + '.', x.ties && x.ties.length ? 'Ties: ' + x.ties.map(function (t) { return t.a + t.n + t.b; }).join(' ') : '', x.odd ? 'Odd: ' + x.odd + '.' : ''].filter(Boolean).join('\n'); }
return { places: D.places, find: function (n) { return byName[n]; }, ofPlace: ofPlace, ofLand: ofLand, shares: shares, lives: lives, kindName: kindName, country: country, text: text, cats: CATS, said: said };
};
