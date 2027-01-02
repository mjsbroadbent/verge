/* The countries: who lives in each, who rules, who carries the spears, and what the ground gives.
   mix/hall/guard/bound: peoples and weights. b: share of slaves in every hundred. eco: what the country lives by when a
   place's own card does not say. st: 'tribe' = no coin to speak of and no clerks. */
(function () {
'use strict';
var N = window.NPC_NATIONS = {};
function D(land, s) { s.trim().split('\n').forEach(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }), o = { land: land };
  o.mix = p[1]; o.hall = p[2] || ''; o.guard = p[3] || ''; o.eco = p[4]; o.lord = p[5]; o.gname = p[6];
  (p[7] || '').split(';').forEach(function (kv) { var a = kv.trim().split('='); if (a[1]) o[a[0]] = a[1]; }); N[p[0]] = o; }); }
// name | mix | hall | guard | eco | village head, town official | soldiers | extras
D('the-heartland', `
halia | oremi:86 svir:8 odwarf:5 | svir:5 oremi:5 | svir:7 oremi:3 | salt fish olive goat | Village elder, Seal's clerk | Hegemony spearman, Salt warden
kresia | oremi:88 svir:9 odwarf:3 | svir:6 oremi:4 | svir:7 oremi:3 | grain vine herd | Village elder, Granary clerk | Hegemony spearman, Granary guard
wegia | wegian:90 svir:7 odwarf:3 | svir:3 wegian:7 | svir:4 wegian:6 | herd horse grain | Drove-master, Seal's clerk | Wagon Hills horseman, Hegemony spearman
telia | oremi:85 svir:10 odwarf:5 | svir:6 oremi:4 | svir:7 oremi:3 | grain vine orchard | Village elder, Seal's clerk | Hegemony spearman, Valley guard
pergos | oremi:74 odwarf:12 nashwa:4 ilmaqi:3 yavanan:5 svir:2 sartava:1 | oremi:9 odwarf:1 | oremi:9 svir:1 | fish vine grain | Village elder, Guild factor | City spearman, Tower guard
semna league | oremi:70 odwarf:14 halfelf:4 freeorc:4 ilmaqi:3 yavanan:3 oremi:2 | oremi:8 odwarf:2 | oremi:6 freeorc:3 halfelf:1 | timber fish grain | Hall-reeve, Hall master | Hall guard, League marine | b=5; bound=oremi:8 izen:2; bname=Debt-slave
rivats | oremi:50 nashwa:46 muravit:4 | muravit:1 | muravit:6 nashwa:2 oremi:2 | fish vine goat | Village headman, Order's steward | Sworn brother of the star//Sworn sister of the star, Order's spearman
beacon coast | oremi:80 nashwa:18 odwarf:2 | muravit:3 oremi:7 | muravit:5 oremi:5 | fish goat salt | Headman//Headwoman, Warden's clerk | Beacon watchman, Red War spearman
balta | baltan:97 svir:3 | baltan:9 sallutu:1 | baltan:1 | reed peat fish | Pole-elder, Bog-reeve's clerk | Barge guard, Village watchman
zabuven | svir:55 oremi:45 | svir:1 | svir:7 oremi:3 | goat grain sheep | Well-keeper, Keeper of the wells | Well guard, Hired spearman
navigard | sallutu:80 baltan:14 hollowborn:6 | sallutu:1 | sallutu:9 baltan:1 | reed peat fish | Bog-reeve, Hall-keeper | Stilt-walker, Causeway guard
irsalatar | hollowborn:55 sallutu:15 svir:12 oremi:10 baltan:8 | hollowborn:5 sallutu:5 | hollowborn:4 svir:6 | peat reed craft | Attendant-elder, Attendant of the houses | Stair guard, Hired spearman
lekna | wegian:60 oremi:40 | oremi:1 | oremi:1 | hunt timber herd | Village elder, Druid's speaker | Woodward, Woodward
ankort | oremi:62 svir:14 yavanan:12 odwarf:7 nashwa:5 | svir:6 oremi:4 | svir:7 oremi:3 | fish goat | Headman//Headwoman, Seal's clerk | Hegemony spearman, Harbour guard
eyries | oremi:60 odwarf:25 svir:15 | oremi:7 odwarf:3 | oremi:6 odwarf:4 | goat mine | Rigger-boss, Rigger-boss | Rigger's guard, Hired spearman
`);
D('the-sea-cities', `
budon | oremi:92 odwarf:3 yavanan:5 | oremi:1 | oremi:1 | fish vine olive | Village elder, King's steward | King's spearman, Night watchman
gwenara | oremi:84 yavanan:8 nashwa:4 odwarf:4 | oremi:1 | oremi:1 | fish vine olive | Village elder, Speaker for the Faces | Gate spearman, Harbour guard | hallsex=f
ausona | oremi:80 yavanan:8 odwarf:6 nashwa:3 portelf:3 | oremi:1 | oremi:8 svir:2 | fish vine olive | Village elder, Clerk of the Nine | Golden City spearman, Harbour guard | b=8; bound=oremi:3 izen:3 svir:4
kanna | oremi:78 yavanan:18 odwarf:4 | oremi:8 yavanan:2 | oremi:8 yavanan:2 | fish vine olive | Village elder, King's steward | King's spearman, Harbour guard
sontagor | oremi:82 yavanan:8 nashwa:4 pelgasian:3 odwarf:3 | oremi:1 | oremi:8 svir:2 | fish vine olive | Village almoner, Almoner's clerk | Temple guard, Harbour guard
aidnes | oremi:88 ilmaqi:3 odwarf:4 yavanan:5 | oremi:1 | oremi:1 | fish olive goat | Village elder, Library clerk | King's spearman, Causeway guard
penkort | yavanan:52 oremi:40 meng:3 portelf:3 odwarf:2 | yavanan:6 oremi:4 | yavanan:6 oremi:4 | fish vine | Headman//Headwoman, Year-Captain's clerk | Year-Captain's guard, Marine | b=14; bound=oremi:3 izen:3 svir:2 baju:2
teknes | odwarf:70 oremi:26 yavanan:4 | odwarf:8 oremi:2 | odwarf:7 oremi:3 | mine fish quarry | Shift elder, Clerk of the works | Works guard, Harbour guard
`);
D('the-towerlands', `
thamana | imanen:94 oremi:4 gnome:2 | imanen:1 | imanen:7 freeorc:2 nashwa:1 | rice flax reed | Dike-elder, House scribe | House spearman, Dike slinger
hus'un | imanen:80 coast:12 freeorc:5 yavanan:3 | coast:1 | coast:6 freeorc:3 imanen:1 | fish grain date | Headman//Headwoman, Suk's steward | Suk's spearman, Galley marine
thagelda | imanen:72 oremi:28 | oremi:5 imanen:5 | imanen:6 oremi:4 | reed fish rice | Village elder, Clerk of the Quiet Bench | Quiet guard, House spearman
isara | oremi:35 yavanan:25 imanen:25 gnome:5 freeorc:5 odwarf:5 | oremi:1 | oremi:4 freeorc:4 yavanan:2 | dig fish | Digger-boss, Tower King's clerk | Tower King's bravo, Digger's guard
ismaven | ismaven:1 | ismaven:1 | ismaven:1 | hunt goat | Lion-mother//Lion-mother, Speaker for the caves | Cave spearman, Cave hunter | st=tribe
wastkort | oremi:55 ismaven:40 odwarf:5 | oremi:1 | oremi:8 ismaven:2 | grain goat horse | Headman//Headwoman, Horn-Bearer's clerk | Horn-Bearer's horseman, Town spearman
thamenta | imanen:97 oremi:3 | imanen:1 | imanen:1 | bees orchard goat | Ring-speaker, Ring-speaker | Village slinger, Night watchman
thilella | imanen:66 nashwa:4 freeorc:4 oremi:4 | imanen:1 | imanen:7 freeorc:3 | sheep grain olive | Fold-elder, Shepherd's clerk | Shepherd's spearman, Arena-trained spearman | b=26; bound=nashwa:8 desert:2
neiber vama | vamani:95 freeorc:3 yavanan:2 | vamani:1 | vamani:8 freeorc:2 | goat grain date | Village cleric, High Cleric's clerk | Soldier of the Line, Fire-tower keeper
glass ford | vamani:50 imanen:40 nashwa:10 | vamani:5 imanen:5 | vamani:1 | goat reed | Hearth-mother's hand, Hearth-mother's hand | Ferry guard, Ferry guard
tharga | imanen:88 yavanan:4 oremi:4 gnome:4 | imanen:1 | imanen:8 freeorc:2 | orchard grain olive | Water-share elder, Clerk of the shares | Orchard guard, King's spearman
lake of lehdna | imanen:78 oremi:18 nashwa:4 | imanen:1 | imanen:7 oremi:3 | fish reed orchard | Lake-elder, Matriarch's clerk | Lake guard, Lake guard
sushan | imanen:95 sushani:3 gnome:2 | sushani:1 | sushani:8 freeorc:2 | rice reed orchard | Dike-elder, Tower steward | Tower guard, Dike watchman
sushan city | sushani:55 gnome:13 imanen:8 hollowborn:4 portelf:5 yavanan:4 oremi:3 nashwa:2 rgoblin:2 ilmaqi:2 odwarf:1 freeorc:1 sartava:2 | sushani:9 gnome:1 | sushani:7 freeorc:3 | rice fish | Ward elder, Tower steward | Tower guard, Lift warden
gazur | ilmaqi:22 gnome:22 oremi:16 imanen:14 yavanan:12 nashwa:8 odwarf:6 | ilmaqi:7 gnome:3 | ilmaqi:5 freeorc:3 oremi:2 | fish | Harbour elder, Princess's clerk | Princess's guard, Causeway guard
`);
D('the-oaklands', `
ardanx | izen:97 oremi:2 yavanan:1 | izen:1 | izen:1 | sheep orchard grain | Village elder, Druid's speaker | Valley javelin-man//Valley javelin-woman, Woodward
suriac | izen:88 yavanan:5 oremi:4 ilmaqi:3 | izen:1 | izen:1 | vine olive fish | House bailiff, House steward | House blade, Fleet marine | b=5; bound=nashwa:3 coast:3 yavanan:1
gaxar | gaxarak:94 izen:4 oremi:2 | gaxarak:1 | gaxarak:1 | salt fish | Temple-reader, Captain's clerk | Temple marine, Sea-wall guard | b=5; bound=yavanan:4 nashwa:4 oremi:2
hannierr | izen:97 halfling:3 | izen:1 | izen:1 | sheep hunt grain | Village elder, Singer to the king | Henge guard, Slinger
onnoac | halfgiant:1 | halfgiant:1 | halfgiant:1 | sheep mushroom goat | Valley elder, Valley elder | Cliff slinger, Cliff watcher | st=tribe
losorr | losorr:88 halfling:9 oremi:3 | losorr:1 | losorr:1 | cattle mine sheep | Sleep-keeper's hand, Sleep-keeper's clerk | Town guard, Pass guard
vertana | izen:84 oremi:10 yavanan:4 ilmaqi:1 portelf:1 | oremi:8 izen:2 | izen:5 oremi:5 | vine olive orchard | Lord's bailiff, King's clerk | King's spearman, House guard | b=5; bound=nashwa:4 yavanan:3 svir:3
mugard | mugard:92 izen:5 svir:3 | mugard:1 | mugard:1 | herd timber sheep | Village elder, King's clerk | King's spearman, Night guard
tirdava | hillset:98 oremi:2 | hillset:1 | hillset:1 | grain vine sheep | Village elder, Capped steward | Capped guard, Sika-man//Sika-woman
fallow | izen:60 halfelf:30 oremi:10 | halfelf:1 | halfelf:7 izen:3 | grain sheep | Village elder, Steward of the Furrow | Rider of the Furrow, Rider of the Furrow
sagaran | halfling:97 izen:3 | halfling:1 | halfling:1 | orchard sheep vine | Village witch's helper, Table-elder | Valley slinger, Hedge guard
sustrai | izen:80 halfelf:18 oremi:2 | halfelf:1 | halfelf:6 izen:4 | cattle orchard grain | Hall reeve, Hall steward | Horse of the hall, Hedge warden
odlar | izen:76 halfelf:19 oremi:2 svir:2 qaryami:1 | halfelf:1 | halfelf:7 izen:3 | horse grain fish | Hall reeve, Zarath\u2019s clerk | King's Horse, Border spearman
lenar | izen:80 halfelf:20 | halfelf:1 | halfelf:7 izen:3 | cattle grain orchard | Hall reeve, King's steward | King's Horse, House spearman
ainxos | izen:78 halfelf:19 oremi:3 | halfelf:1 | halfelf:7 izen:3 | horse vine grain | Hall reeve, Hall steward | Queen's Horse, House spearman
elxaris | izen:79 halfelf:19 oremi:2 | halfelf:1 | halfelf:7 izen:3 | cattle hunt grain | Hall reeve, King's steward | Horse of the Cauldron, Company spearman
saurina | izen:78 halfelf:14 oremi:8 | halfelf:6 oremi:4 | halfelf:5 izen:3 oremi:2 | fish sheep grain | Hall reeve, Port clerk | King's Horse, Port guard
`);
D('the-wolfmarch', `
varnak | svir:97 oremi:3 | oremi:4 svir:6 | svir:1 | grain fish herd | Headman//Headwoman, Prince's reeve | Prince's axeman, Road guard
varnak city | svir:46 oremi:26 yavanan:9 freeorc:5 northorc:3 odwarf:4 nashwa:3 ilmaqi:1 rgoblin:2 portelf:1 | oremi:7 svir:3 | svir:6 northorc:3 oremi:1 | fish fur | Row elder, Door's clerk | Prince's axeman, Gang bravo
klewos | svir:93 oremi:7 | oremi:7 svir:3 | svir:8 oremi:2 | grain timber herd | Headman//Headwoman, Princess's reeve | Princess's axeman, Road guard
mitrena | svir:86 oremi:8 rgoblin:6 | oremi:1 | svir:7 oremi:3 | cattle grain reed | Estate bailiff, Prince's reeve | Prince's axeman, Estate guard | b=4; bound=svir:1; bname=Bondsman//Bondswoman
egnos | oremi:55 svir:43 gani:2 | oremi:1 | oremi:7 svir:3 | horse grain herd | Headman//Headwoman, Prince's reeve | Fire rider, Prince's axeman
gani | gani:98 svir:2 | gani:1 | gani:1 | horse herd | Camp elder, Lead herdsman//Lead herdswoman | Gani lancer, Gani horse-archer | st=tribe
kwenos | svir:68 oremi:32 | oremi:6 svir:4 | svir:5 oremi:4 muravit:1 | grain sheep timber | Headman//Headwoman, Prince's reeve | Blight watchman, Prince's axeman
akava | svir:90 oremi:6 yavanan:4 | oremi:4 svir:6 | svir:9 oremi:1 | goat timber hunt | Headman//Headwoman, Pass clerk | Pass guard, Questioner's man//Questioner's woman
aldiya | mugard:55 svir:33 yavanan:12 | svir:6 oremi:4 | svir:6 mugard:4 | fish timber sheep | Headman//Headwoman, Harbour clerk | Prince's axeman, Marine
miglana | svir:78 oremi:10 northorc:3 halfelf:4 rgoblin:5 | svir:6 oremi:4 | svir:7 northorc:2 oremi:1 | timber fish fur | Headman//Headwoman, Harbour-lord's clerk | Harbour guard, Timber-lord's axeman
wolf clans | svir:55 northorc:45 | northorc:8 svir:2 | northorc:1 | hunt herd timber | Headman//Headwoman, Clan speaker | Clan shield, Standard guard
siren clans | siren:1 | siren:1 | siren:1 | fish seal | Song-keeper's voice, Song-keeper's voice | Canoe warrior, Canoe warrior | st=tribe
camp rows | northorc:55 svir:30 oremi:8 freeorc:7 | northorc:7 oremi:3 | northorc:1 | herd | Row elder, Taini clerk | Badgard shield, Hired spearman
`);
D('the-thunder-hills', `
long-hairs | hill:1 | hill:1 | hill:1 | sheep goat hunt | Clan elder, Priest-king's hand | Sika-man//Sika-woman, Wolf-banner raider | st=tribe
sargedava | hillset:86 svir:10 oremi:4 | hillset:8 svir:2 | hillset:8 svir:2 | sheep grain goat | Village elder, Captain's clerk | Tower guard, Sika-man//Sika-woman
marodava | hillset:92 svir:8 | hillset:1 | hillset:1 | grain sheep timber | Village elder, Paymaster's clerk | Rented wolf, Sika-man//Sika-woman
anzan | anzani:88 haltami:12 | haltami:4 anzani:6 | anzani:7 haltami:3 | grain goat mine | Terrace elder, Contract clerk | Valley spearman, Wall-warden
haltam | haltami:72 anzani:28 | haltami:1 | haltami:1 | mine quarry | Bench elder, Contract clerk | Wall-warden, Tower-shield//Tower-shield
klaitva | svir:94 lumar:3 kulmat:3 | svir:1 | svir:1 | fish timber fur | Headman//Headwoman, Ship's captain ashore | Runesworn oarsman, Village axeman
zimaun | svir:91 lumar:7 muskman:2 | svir:1 | svir:1 | fur timber fish | Headman//Headwoman, King's reeve | King's axeman, River guard
trapper coast | svir:80 lumar:18 muskman:2 | svir:1 | svir:1 | fur fish timber | Headman//Headwoman, Trader-reeve | Fort axeman, Fort axeman
arunes | arune:97 odwarf:1 svir:2 | arune:1 | arune:1 | sheep peat fish | House-elder, Lord's steward | Island spearman, Ward-guard
mezhat | mezhat:94 svir:3 nehkat:3 | mezhat:1 | mezhat:1 | fish port ferry | Strip-elder, Venture captain | Boat guard, Landing watchman//Landing watchwoman | no=noble slaver judge reeve
nehkat | nehkat:96 svir:3 mezhat:1 | nehkat:1 | nehkat:1 | fish hunt timber | House-head, House-head | Canoe warrior, Canoe warrior | st=tribe; b=5; bound=svir:6 kulmat:4
`);
D('the-hungering-white', `
talvar | kulmat:96 svir:1 dreamer:3 | kulmat:1 | kulmat:1 | reindeer hunt fish | Herd-elder, Herd-elder | Herd guard, Ski hunter | st=tribe
pebbles | lumar:94 svir:6 | lumar:1 | lumar:1 | seal fish fur | Islet chief, Islet chief | Sealer with a spear, Chief's man//Chief's woman
jangota | jangwarm:76 kulmat:12 svir:6 lumar:4 yavanan:2 | jangwarm:1 | jangwarm:9 kulmat:1 | seal fish ice | Portioner's hand, Portioner's hand | Ice guard, Outlaw-hunter
jangota land | jangota:92 kulmat:8 | jangota:1 | jangota:1 | seal ice fish | Portioner's hand, Portioner's hand | Ice guard, Ice guard | st=tribe
qikirta | arvaq:1 | arvaq:1 | arvaq:1 | whale seal | Crew elder, Crew elder | Harpooner, Harpooner | st=tribe
`);
D('the-pilgrim-coast', `
nuara | tameri:92 elatu:4 nashwa:3 ilmaqi:1 | tameri:7 elatu:3 | tameri:8 elatu:2 | grain fish date | Village headman//Village headwoman, King's scribe | Gate guard, River patrolman//River patrolwoman
somayt | ilmaqi:96 portelf:2 tameri:2 | ilmaqi:1 | ilmaqi:1 | fish goat date | Village elder, King's scribe | Night spearman, King's archer
nevmora | nashwa:50 oremi:42 ilmaqi:4 yavanan:4 | oremi:1 | oremi:6 nashwa:3 freeorc:1 | fish vine olive | Village elder, Council clerk | Council spearman, Sellsword
aret | aretite:98 nashwa:2 | aretite:1 | aretite:1 | orchard goat horse | Valley headman//Valley headwoman, Lord's steward | Valley horse-archer, Ram-rider
tasesh | ascetic:92 tameri:8 | ascetic:1 | ascetic:1 | sheep goat grain | Valley headman//Valley headwoman, Doorkeeper's hand | Village slinger, Pass watcher
west thuvan | marsati:86 freeorc:6 yavanan:4 oremi:4 | marsati:1 | marsati:7 freeorc:3 | grain horse date | Village elder, Clerk to the Bench | Judge's rider, Well guard | b=6; bound=izen:3 svir:3 oremi:3
qada | qadan:97 freeorc:3 | qadan:1 | qadan:8 freeorc:2 | goat grain orchard | Village elder, Suk's steward | Highland horseman, Pass guard
`);
D('the-lands-under-the-sun', `
eudna | elatu:88 tameri:6 odwarf:1 ilmaqi:1 | elatu:9 tameri:1 | elatu:9 legionorc:1 | grain date reed | Village magister, Magister's scribe | Legion spearman, Canal guard | b=14; bound=exile:3 holdfolk:3 baju:2 svir:2
kengir | tameri:95 elatu:4 ilmaqi:1 | tameri:8 elatu:2 | tameri:9 elatu:1 | grain flax fish | Village headman//Village headwoman, King's scribe | Gate guard, River patrolman//River patrolwoman
shegur | tameri:88 elatu:12 | elatu:6 tameri:4 | elatu:5 tameri:5 | grain cattle | Threshing-floor elder, Granary scribe | Granary guard, Canal guard | b=6; bound=exile:5 holdfolk:5
gadala | sehti:91 elatu:8 yavanan:1 | elatu:7 sehti:3 | elatu:6 sehti:4 | flax silk dye | Loom-elder, Mill scribe | Loom guard, Canal guard
dubsara | hetmi:62 elatu:26 tameri:8 ilmaqi:4 | elatu:7 hetmi:3 | elatu:6 hetmi:4 | clay reed fish | Clay-pit elder, Under-keeper of the Seals | Seal guard, School beadle
utuwe | sahri:88 elatu:10 whalebone:2 | elatu:8 sahri:2 | elatu:6 sahri:4 | fish squid salt | Village elder, Temple scribe | Temple guard, Coast watchman
ushuma | coastfolk:88 elatu:12 | elatu:6 coastfolk:4 | coastfolk:6 elatu:4 | cattle goat | Village elder, Cattle-lord's scribe | Cattle guard, Lord's spearman
zagura | exile:88 elatu:12 | elatu:1 | elatu:9 legionorc:1 | brick quarry | Gang-boss, Watch-king's scribe | Wall spearman, Wall spearman
esha | esha:84 elatu:14 holdfolk:2 | esha:1 | esha:1 | date orchard | Under-steward, Steward | House guard, House guard
erindu | elatu:85 bear:7 odwarf:2 legionorc:6 | elatu:1 | elatu:6 legionorc:4 | timber mine grain | Village magister, Legate's scribe | Legion spearman, Cohort scout
badkur | legionorc:90 elatu:10 | elatu:1 | legionorc:1 | grain | Overseer, Keeper's scribe | Legionary, Legionary
uruda | uruda:93 elatu:7 | elatu:8 uruda:2 | elatu:1 | mine | Overseer, Overseer's scribe | Shaft-head guard, Shaft-head guard | b=0
kurnug | elatu:70 portelf:12 yavanan:10 exile:8 | elatu:1 | elatu:7 yavanan:3 | fish vine | Village headman//Village headwoman, Exile court's steward | House bravo, Harbour guard
namkua | whalebone:97 elatu:3 | whalebone:9 elatu:1 | whalebone:1 | whale fish amber | Bench-elder, King's steward | Bench harpooner, Harbour guard
raven clans | raven:1 | raven:1 | raven:1 | fish cedar hunt | House-chief's speaker, House-chief's speaker | Canoe warrior, Canoe warrior | st=tribe
owl clans | owl:1 | owl:1 | owl:1 | hunt mushroom | Listener's grandson//Listener's daughter, Listener's voice | Night hunter, Night hunter | st=tribe
bear tribes | bear:97 northorc:3 | bear:1 | bear:1 | hunt bees herd | House-father//House-mother, War-leader's friend | Bear clan axeman, Bear clan spearman | st=tribe
`);
D('the-wyrm-sea', `
holds | holdfolk:82 uruda:4 | elatu:1 | elatu:3 holdfolk:7 | mine goat grain | Overseer, Citadel scribe | Citadel guard, Roost guard | b=14; bound=svir:2 baju:3 exile:3 izen:2
namgul | namgul:92 elatu:5 exile:3 | elatu:6 namgul:4 | namgul:1 | grain flax fish | Village elder, Palace scribe | Linen-coat spearman, Veil guard
star children | starchild:1 | starchild:1 | starchild:1 | goat fish | House-uncle//House-mother, Speaker for the mothers | Cliff archer, Cliff archer | st=tribe; hallsex=f
thuvan | nashwa:90 freeorc:4 yavanan:4 desert:2 | nashwa:1 | nashwa:7 freeorc:3 | date fish goat | Village elder, Suk's steward | Suk's spearman, Roost guard
perches | nashwa:45 yavanan:15 freeorc:10 sayis:12 riatherni:10 oremi:8 | nashwa:1 | nashwa:5 freeorc:5 | dragon | Rope-boss, Rope-Mother's hand | Camp guard, Camp guard
tanrong | tanrong:88 baju:9 nashwa:2 oremi:1 | tanrong:1 | tanrong:9 baju:1 | timber clay rope | Elder's hand, Elder's hand | Stair guard, Stair guard | robe=tanrong; no=slaver lender whore noble judge winem fishm spice cloth gambler
`);
D('the-red-desert', `
awwadiya | oremi:60 coast:26 freeorc:5 yavanan:7 odwarf:2 | coast:8 oremi:2 | coast:7 freeorc:3 | fish olive date | Village elder, Suk's steward | Suk's spearman, Siphon marine | b=6; bound=oremi:3 izen:3 svir:3
tiyessar | tiyessari:90 nashwa:6 odwarf:4 | tiyessari:6 nashwa:4 | nashwa:7 tiyessari:3 | timber goat sheep | Village elder, Warden's clerk | Tinder House guard, Forest warden
toi riathern | riatherni:85 yavanan:6 freeorc:5 nashwa:4 | riatherni:1 | riatherni:8 freeorc:2 | fish olive date | Village elder, Bench clerk | Harbour blade, Caravan guard | b=5; bound=izen:3 oremi:3 svir:2
city of brass | jamar:50 nashwa:12 yavanan:20 coast:8 | jamar:1 | jamar:1 | pier | Pier-clerk, Pier-Weigher's clerk | Brass-scale spearman, Brass-scale spearman | b=30; bound=izen:2 svir:3 oremi:2 baju:2 sayis:1
second pier | nashwa:40 yavanan:35 desert:25 | nashwa:1 | nashwa:6 freeorc:4 | pier | Camp boss, Slaver's clerk | Slaver's guard, Caravan guard | b=20; bound=izen:2 svir:3 oremi:2 baju:2
kel hamar | desert:95 freeorc:3 yavanan:2 | desert:1 | desert:9 freeorc:1 | camel date goat | Tent elder, Suk's man//Suk's woman | Camel rider, Well guard | b=3; bound=izen:2 svir:3 oremi:2
kel ayis | horse:96 freeorc:4 | horse:1 | horse:9 freeorc:1 | horse goat date | Tent elder, Suk's steward | Veiled lancer, Horse-archer | b=4; bound=izen:2 svir:3 oremi:2
kel melh | kelmelh:97 nashwa:3 | kelmelh:1 | kelmelh:1 | firesalt mine | Gallery-head, Gallery clerk | Siphon guard, Mule lancer
salt coves | nashwa:58 riatherni:32 yavanan:10 | nashwa:6 riatherni:4 | nashwa:5 riatherni:5 | salt fish | Eldest of the pans, Smugglers' clerk | Cove watchman, Smuggler's blade
glass-gatherers | glassg:1 | glassg:1 | glassg:1 | glass fish | Cavern elder, Cavern elder | Cavern slinger, Cavern slinger | st=tribe
ship-breaking coast | yavanan:40 oremi:15 nashwa:15 svir:8 izen:7 freeorc:8 baju:7 | yavanan:1 | freeorc:4 yavanan:6 | wreck fish | Gang-boss, Scrap-boss's clerk | Scrap-boss's bravo, Salvage guard
dead wind pilots | yavanan:55 oremi:12 nashwa:13 baju:10 freeorc:5 svir:5 | yavanan:1 | yavanan:1 | tow fish | Line-boss, Tow-master's clerk | Boat guard, Boat guard
sunken pillar | nashwa:70 vamani:30 | vamani:1 | nashwa:6 vamani:4 | fish pearl date | Village elder, Keeper's hand | Shrine guard, Shrine guard
moon reef | reef:97 yavanan:3 | reef:1 | reef:1 | fish pearl orchard | House elder, House elder | Catamaran crewman//Catamaran crewwoman, Cliff archer
`);
D('the-coils', `
tiger court | baju:48 yavanan:5 elatu:1 | baju:1 | baju:1 | rice orchard cattle | Storykeeper, Court clerk | Striped spearman, Company spearman | b=44; bound=quarry:8 nashwa:1 oremi:1
honey houses | baju:98 yavanan:2 | baju:1 | baju:1 | bees orchard | Storykeeper, Comb's voice | House spearman, Dart-hunter
long memory | elephant:96 namgul:4 | elephant:1 | elephant:1 | cattle grain elephant | Storykeeper, Cord-keeper | Elephant rider, Grass spearman
night market | nightbaju:78 baju:18 yavanan:4 | nightbaju:1 | nightbaju:1 | cavefish pearl | Storykeeper, Mouth's hand | Hooded guard, Hooded guard
sting-sworn | baju:94 yavanan:4 nashwa:2 | baju:1 | baju:1 | fish goat | Judge of the oath, Judge's clerk | Oath-sworn blade, Coast watcher
river teeth | baju:93 yavanan:7 | baju:1 | baju:1 | fish rice ferry | Storykeeper, Judge's clerk | River spearman, Boat guard
shell-born | shellborn:95 yavanan:5 | shellborn:1 | shellborn:1 | fish turtle | Fleet storykeeper, Fleet storykeeper | Boat spearman, Boat spearman
walled voice | baju:96 namgul:4 | baju:1 | baju:1 | rice orchard | Storykeeper, Apprentice's voice | Wall guard, Dart-hunter
blessed prey | quarry:95 baju:5 | quarry:1 | baju:1 | rice orchard | House elder, House elder | Striped spearman, Striped spearman
serpent empire | yavanan:12 baju:26 | serpent:1 | baju:5 yavanan:2 serpent:3 | jewel rice | Overseer, Under-priest's clerk | Slave-spearman, Coast guard | b=62; bound=baju:4 nashwa:2 oremi:1 izen:1 svir:1 riatherni:1
hundred tongues | islander:1 | islander:1 | islander:1 | hunt fish root | Tribe's teller, Tribe's teller | Tribe hunter, Tribe hunter | st=tribe
zibapyra | yavanan:50 islander:26 oremi:12 nashwa:12 | yavanan:1 | yavanan:7 freeorc:3 | fish slave | Stockade boss, Captain's clerk | Stockade guard, Slaver | b=20; bound=islander:1
shed skin | baju:86 nashwa:10 yavanan:4 | baju:1 | baju:1 | fish rice | Storykeeper, Storykeeper | Boat spearman, Boat spearman
tithe isles | yavanan:42 oremi:12 izen:7 svir:8 nashwa:9 baju:8 freeorc:7 portelf:4 meng:3 | yavanan:6 oremi:4 | yavanan:5 freeorc:5 | pirate fish | Captain ashore, Tithe-Master's clerk | Boarder, Boarder
kesrang | horse:38 baju:16 oremi:12 izen:8 svir:8 yavanan:14 freeorc:4 | horse:7 yavanan:1 oremi:2 | horse:7 freeorc:3 | grain rice fish | Village headman//Village headwoman, King's clerk | King's lancer, Freed spearman
stormblooded | qaryami:1 | qaryami:1 | qaryami:1 | fish turtle | Hold-elder, Hold-lord's steward | Hold spearman, Hold spearman | st=tribe
feather tribes | baju:1 | baju:1 | baju:1 | hunt | Elder, Elder | Dart-hunter, Dart-hunter | st=tribe
`);
D('the-wildering', `
samuthra | yavanan:82 meng:14 odwarf:1 baju:3 | yavanan:8 meng:2 | yavanan:9 meng:1 | fish pearl kerinth | Headman//Headwoman, Steersman's clerk | Samuthran marine, Harbour guard
nabatira | yavanan:85 byagri:5 rgoblin:3 baju:5 meng:2 | yavanan:1 | yavanan:1 | pepper timber fish | Clan-uncle//Clan-aunt, Wall-Moot clerk | Wall guard, Forest guard
byagri | byagri:1 | byagri:1 | byagri:1 | hunt rope | Tree elder, Tree elder | Blowpipe hunter, Blowpipe hunter | st=tribe
razopyra | byagri:48 yavanan:52 | yavanan:1 | yavanan:1 | rope | Tree elder, Rope-house clerk | Rope-house guard, Rope-house guard
jokunta | rgoblin:98 yavanan:2 | rgoblin:1 | rgoblin:1 | melon fish reed | Oathspeaker, Oathspeaker | Bank watcher, Fish-spear fighter
marigard | yavanan:30 svir:26 oremi:30 izen:8 halfelf:6 | oremi:4 svir:6 | svir:6 yavanan:4 | fish | Ward elder, Clerk to the Sleepless | Dream-street guard, Harbour guard
nistaranka | yavanan:86 meng:8 oremi:6 | yavanan:1 | yavanan:1 | fish wreck | Hull elder, Hull elder | Deck guard, Deck guard
tether isles | yavanan:88 baju:6 meng:6 | yavanan:1 | yavanan:1 | fish fire | Rock elder, Voice of the Gantas | Fire-watch, Fire-watch
yoon | baju:93 monkey:7 | baju:1 | baju:1 | hunt fish rice | Storykeeper, First player's hand | Dart-hunter, Dart-hunter | st=tribe
phlang | baju:86 yavanan:10 monkey:4 | baju:1 | baju:1 | fish rice | Storykeeper, First player's hand | Dart-hunter, Trader's guard
gwan | baju:92 monkey:8 | baju:1 | baju:1 | hunt root | Village elder, Village elder | Collector, Collector
grang | grang:97 yavanan:3 | grang:1 | grang:1 | rice goat | Village elder, Court clerk | Seat guard, Seat guard
`);
D('the-gilding', `
savari | savari:97 sartava:3 | savari:1 | savari:1 | horse sheep cattle | Wagon-elder, Wagon-elder | Gilt lancer//Bare lance, Horse-archer | st=tribe; b=9; bound=savari:7 sartava:2 tengrut:1; bname=Captive
sartava | sartava:90 yavanan:4 savari:3 tengrut:2 vamani:1 | sartava:1 | sartava:5 savari:4 tengrut:1 | orchard grain silk camel | Ditch-warden, Clerk of the caravan leaders | Wall guard, Hired rider | b=9; bound=savari:5 baju:1 nashwa:1 svir:1 sartava:1
tengrut | tengrut:97 yavanan:3 | tengrut:1 | tengrut:1 | rice silk lacquer paper | Head of ten households, Examined clerk | Spearman of the ranks, Crossbowman | b=5; bound=tengrut:9 yavanan:1; bname=Convict
garpa | garpa:96 tsenra:4 | garpa:1 | garpa:1 | yak goat grain horse | Eldest husband//Tower-mother, Husband at the queen’s table//Tower-mother | Tower guard, Ridge watchman//Ridge watchwoman | st=tribe; hallsex=f
tsenra | tsenra:1 | tsenra:1 | tsenra:1 | grain yak hail sheep | Village elder, King's steward | Castle guard, Crag archer | no=scribe clerk bookb judge
`);
})();
/* Places whose own pages say who lives there: these replace what the country says. */
(function () {
'use strict';
var M = window.NPC_PLACES = {};
`Kreskort | oremi:75 svir:19 odwarf:4 | svir:8 oremi:2 | svir:8 oremi:2
Tankort | oremi:78 svir:12 odwarf:5 nashwa:5 | svir:6 oremi:4 | svir:8 oremi:2
Agerna | oremi:58 odwarf:14 freeorc:8 halfelf:7 ilmaqi:5 nashwa:4 yavanan:5 | oremi:7 odwarf:3 | oremi:4 freeorc:4 halfelf:2
Irsalatar | hollowborn:62 sallutu:12 svir:10 oremi:12 baltan:4 | hollowborn:5 sallutu:5 | hollowborn:4 svir:6
Navigard | svir:42 oremi:30 hollowborn:6 baltan:8 yavanan:8 sallutu:4 nashwa:2 | sallutu:4 oremi:6 | svir:8 sallutu:2
Studna | svir:55 oremi:45 | svir:6 oremi:4 | svir:7 oremi:3
Second Heaven | nashwa:36 ilmaqi:20 oremi:14 imanen:12 yavanan:12 gnome:3 baju:3 | ilmaqi:7 nashwa:3 | ilmaqi:5 freeorc:3 nashwa:2
Ausona | oremi:78 odwarf:12 yavanan:6 nashwa:2 portelf:2 | oremi:9 odwarf:1 | oremi:6 svir:3 freeorc:1
Sontagor | oremi:72 pelgasian:6 yavanan:6 nashwa:5 izen:5 svir:3 odwarf:3 | oremi:1 | oremi:8 svir:2
Awwadiya | oremi:68 coast:12 freeorc:6 yavanan:9 kelmelh:3 odwarf:2 | coast:6 oremi:4 | coast:7 freeorc:3
Thigrem | imanen:86 oremi:4 riatherni:2 ilmaqi:4 gnome:4 | imanen:1 | imanen:8 freeorc:2 | 5 | imanen:1
Kerdon | izen:66 oremi:14 nashwa:7 yavanan:7 sartava:1 ilmaqi:2 portelf:2 halfling:1 odwarf:1 | oremi:8 izen:2 | izen:5 oremi:5
Khantaru | tameri:74 elatu:6 nashwa:6 oremi:5 yavanan:4 ilmaqi:3 imanen:2 | tameri:6 elatu:4 | tameri:7 elatu:3
Kibabar | elatu:82 tameri:10 ilmaqi:3 yavanan:2 nashwa:2 namgul:1 | elatu:9 tameri:1 | elatu:9 legionorc:1
Karidda | elatu:78 tameri:8 yavanan:6 sahri:4 ilmaqi:4 | elatu:9 tameri:1 | elatu:1
Marigard | svir:32 oremi:28 yavanan:28 rgoblin:8 izen:4 | svir:6 oremi:4 | svir:7 yavanan:3 | 8 | svir:3 baju:3 izen:2
Asl'a | horse:78 nashwa:10 qadan:2 vamani:3 riatherni:4 freeorc:3 | horse:1 | horse:9 freeorc:1
Brendava | hillset:35 svir:28 arune:9 oremi:10 mezhat:2 lumar:5 kulmat:3 ilmaqi:3 yavanan:3 aretite:2 | hillset:8 svir:2 | hillset:7 svir:3
Marsat | marsati:66 freeorc:9 horse:8 yavanan:5 oremi:5 elatu:3 vamani:2 nashwa:2 | marsati:1 | marsati:6 freeorc:4 | 25 | izen:3 svir:3 oremi:2 baju:2
Madaf | nashwa:82 freeorc:6 yavanan:10 desert:2 | nashwa:1 | nashwa:7 freeorc:3
Kesrang | horse:20 baju:22 oremi:12 izen:8 svir:9 yavanan:17 nashwa:6 freeorc:3 serpent:3 | horse:6 serpent:2 baju:2 | horse:6 freeorc:2 baju:2
Zimaun | svir:93 lumar:3 oremi:2 muskman:2 | svir:1 | svir:1
Penkort | yavanan:56 oremi:32 coast:6 meng:2 portelf:2 odwarf:2 | yavanan:6 oremi:4 | yavanan:6 oremi:4
Woiknes | oremi:72 ilmaqi:10 yavanan:6 nashwa:6 tameri:2 izen:2 odwarf:2 | oremi:1 | oremi:1
Afraga | imanen:70 freeorc:9 oremi:9 nashwa:6 svir:3 baju:1 coast:2 | imanen:1 | imanen:6 freeorc:4 | 34 | nashwa:8 desert:2
Raspyra | riatherni:75 yavanan:11 desert:5 kelmelh:3 coast:3 oremi:3 | riatherni:1 | riatherni:8 freeorc:2
Arcibai | izen:92 yavanan:4 oremi:4 | izen:1 | izen:1
Egurkai | gaxarak:56 izen:20 halfelf:6 svir:7 oremi:8 yavanan:3 | gaxarak:6 oremi:3 halfelf:1 | gaxarak:1
Stegkort | svir:80 oremi:18 yavanan:2 | oremi:7 svir:3 | svir:8 oremi:2
Gwonagor | svir:66 oremi:20 mugard:6 gani:2 hillset:3 odwarf:3 | oremi:1 | svir:6 oremi:4 | 8 | svir:1
Ulhish | anzani:94 haltami:3 odwarf:1 arune:2 | anzani:6 haltami:4 | anzani:7 haltami:3
Siyankush | haltami:80 anzani:16 odwarf:4 | haltami:1 | haltami:1
Stanlim | nashwa:34 oremi:52 ilmaqi:8 yavanan:4 aretite:2 | oremi:1 | oremi:5 svir:2 freeorc:2 aretite:1
Merinu | tameri:86 elatu:6 ilmaqi:4 sehti:3 oremi:1 | tameri:7 elatu:3 | tameri:8 elatu:2
Kizimah | holdfolk:70 sayis:12 elatu:12 nashwa:6 | elatu:1 | elatu:3 holdfolk:7
Utnusha | namgul:80 elatu:8 coastfolk:6 exile:3 yavanan:3 | elatu:6 namgul:4 | namgul:1 | 12 | rgoblin:1
Nadak | baju:44 yavanan:26 nashwa:16 shellborn:8 oremi:4 jamar:2 | baju:1 | baju:1 | 46 | quarry:7 nashwa:1 oremi:1 svir:1
Tukho | serpent:42 yavanan:40 nashwa:18 | serpent:1 | baju:5 yavanan:2 serpent:3 | 76 | baju:4 nashwa:2 oremi:1 izen:1 svir:1 riatherni:1
Kar-Udzal | sahri:58 elatu:30 whalebone:5 tameri:5 yavanan:2 | elatu:8 sahri:2 | elatu:6 sahri:4
Thamdina | imanen:76 oremi:18 yavanan:4 vamani:2 | oremi:6 imanen:4 | imanen:6 oremi:3 muravit:1
Kabkar | ilmaqi:92 portelf:5 tameri:3 | ilmaqi:1 | ilmaqi:1
Anukh'ra | horse:30 desert:30 nashwa:25 riatherni:8 vamani:7 | desert:1 | horse:5 desert:5
Thaghar | qaryami:1 | qaryami:1 | qaryami:1
Bergava | svir:66 oremi:12 rgoblin:9 northorc:5 yavanan:6 halfelf:2 | svir:5 oremi:5 | svir:7 northorc:3
Hekur | arune:95 anzani:2 svir:3 | arune:1 | arune:1
Kernavad | baltan:88 svir:8 oremi:4 | baltan:9 sallutu:1 | baltan:1
Meldstas | izen:70 oremi:16 yavanan:8 halfelf:6 | oremi:6 izen:4 | izen:6 oremi:4
Skerweik | oremi:74 nashwa:18 yavanan:6 odwarf:2 | oremi:6 muravit:4 | oremi:6 muravit:4
Kar-Urudu | uruda:52 elatu:42 yavanan:4 ilmaqi:2 | elatu:1 | elatu:1
Irlax | izen:55 vamani:10 oremi:7 yavanan:9 sartava:7 imanen:9 ilmaqi:1 portelf:2 | izen:1 | izen:1
Drayakand | sartava:72 yavanan:11 savari:6 vamani:5 tengrut:4 sushani:2 | sartava:1 | sartava:4 savari:4 yavanan:2
Varzakand | sartava:84 vamani:9 savari:3 yavanan:3 imanen:1 | sartava:1 | sartava:6 savari:4
Kwengha | tengrut:85 yavanan:13 sartava:2 | tengrut:1 | tengrut:1
Ngwatlin | tengrut:86 baju:8 yavanan:6 | tengrut:1 | tengrut:1
Tengtsui | tengrut:76 sartava:24 | tengrut:1 | tengrut:1
Huvarta | savari:94 sartava:6 | savari:1 | savari:1 | 40 | savari:6 sartava:2 tengrut:1 vamani:1
Leavings | yavanan:42 oremi:12 izen:7 svir:8 nashwa:9 baju:8 freeorc:7 portelf:4 meng:3 | yavanan:6 oremi:4 | yavanan:5 freeorc:5`.split('\n').forEach(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); M[p[0]] = { mix: p[1], hall: p[2], guard: p[3] }; if (p[4]) M[p[0]].b = p[4]; if (p[5]) M[p[0]].bound = p[5]; });
})();
