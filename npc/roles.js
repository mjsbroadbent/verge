/* The trades. id | label m//f | kind | places | standing 0-3 | needs | share of women | skills | belongings | weight
   kind: land craft trade house guard hall faith inn road sea poor child. places: v village, k camp, t town, c city, f fort, h hub, o holy place.
   needs: what the place has to live by ("" for anywhere). A list in skills or belongings is split on ";". */
(function () {
'use strict';
window.NPC_ROLES = `
ploughman | Farmer | land | vtcfho | 1 | grain | .4 | ploughing; ditching; judging soil; driving oxen; mending tools; reading weather | sickle; wooden hoe; sack of seed grain; ox goad; whetstone; hank of twine | 10
labourer | Farm labourer | land | vtcfho | 0 | grain | .45 | reaping; digging; carrying; sleeping anywhere | sickle, borrowed; bread wrapped in a cloth; rolled blanket; pair of spare sandals | 6
gardener | Market gardener | land | vtcfho | 1 | | .55 | growing greens; grafting; selling; keeping slugs off | basket of onions; hand fork; seeds in folded cloth; pruning knife | 3
drover | Cowherd | land | vtcfho | 1 | herd cattle | .3 | driving cattle; calving; throwing a rope; tracking strays | long goad; coil of rope; horn; pot of hoof grease | 9
milk | Dairy hand | land | vtcfho | 1 | herd cattle goat sheep | .8 | milking; making cheese; doctoring udders | wooden pail; cheese cloth; round of new cheese; pot of butter | 4
shepherd | Shepherd | land | vtcfho | 1 | sheep | .35 | keeping sheep; shearing; slinging stones; whistling for dogs | crook; pair of shears; sling; bag of salt for the flock; bone pipe | 9
goatherd | Goatherd | land | vtcfho | 0 | goat | .5 | keeping goats; climbing; milking; slinging stones | staff; sling; skin of milk; goat bell | 8
horseherd | Horse-herder | land | vtchfo | 1 | horse | .35 | breaking horses; riding; doctoring colic; catching strays | rope halter; hoof pick; saddle blanket; twist of salt | 9
camelherd | Camel-herder | land | vtchfok | 1 | camel | .3 | handling camels; finding grazing; loading packs; finding wells | nose-rope; pot of mange tar; camel stick; pack saddle pin | 9
reindeer | Reindeer herder | land | vtchfok | 1 | reindeer | .45 | herding on skis; driving sleds; marking calves; reading snow | plaited lasso; pair of skis; ear-marking knife; coil of harness | 12
yak | Yak-herder | land | vtchok | 1 | yak | .4 | leading yaks; churning; crossing passes; spinning | yak-hair rope; butter tub; wool sling | 7
elephants | Mahout//Mahout | land | vtchok | 1 | elephant | .15 | handling elephants; reading tempers; clearing timber | hook; bundle of cane; pot of skin oil; brush | 8
vinedresser | Vinedresser | land | vtcho | 1 | vine | .4 | pruning; treading grapes; grafting; tasting wine | hooked vine knife; bundle of willow ties; skin of new wine; straw hat | 8
olive | Olive-grower | land | vtcho | 1 | olive | .4 | pruning; pressing oil; beating trees; storing jars | long beating pole; small jar of oil; pruning saw; press mat | 7
orchard | Orchard-keeper | land | vtcho | 1 | orchard | .45 | grafting; picking; drying fruit; scaring birds | pruning knife; basket of fruit; ladder hook; rattle for birds | 8
dates | Palm-grower | land | vtchfo | 1 | date | .35 | climbing palms; watering; pressing dates; mending channels | climbing rope; hooked knife; basket of dates; clay pipe plug | 8
rice | Rice-farmer | land | vtcfho | 1 | rice | .5 | transplanting; flooding fields; mending dikes; threshing | short sickle; wide hat; seed rice in a bag; eel basket | 10
flax | Flax-grower | land | vtcho | 1 | flax | .55 | pulling flax; retting; combing fibre; spinning | iron comb; bundle of flax; spindle | 7
hemp | Hemp-grower | land | vtcho | 1 | hemp | .4 | retting hemp; beating stalks; twisting cord; standing the smell | wooden beater; hank of raw hemp; iron comb; clogs | 8
bees | Bee-keeper | land | vtcho | 1 | bees | .4 | taking honey; calming bees; making candles; brewing mead | smoke pot; veil; comb of honey in a leaf; block of wax | 9
silk | Silk-raiser | land | vtc | 1 | silk | .75 | raising silkworms; reeling silk; picking leaves | tray of cocoons; reel; silk scraps | 6
melon | Melon-grower | land | vtcho | 1 | melon | .5 | growing melons; brewing; storing seed | seed pouch; heavy melon; short hoe | 7
mushroom | Mushroom-gatherer | land | vtcho | 1 | mushroom | .55 | telling good from deadly; walking quietly; drying food | flat basket; small knife; string of dried caps | 6
root | Root-digger | land | vtho | 0 | root | .6 | finding roots; digging; baking in embers | digging stick; net bag of roots; fire-drill | 6
fisher | Fisherman//Fisherwoman | land | vtcfho | 1 | fish | .25 | netting fish; handling boats; mending nets; reading weather; gutting | net needle; gutting knife; bait box; hand line; string of fish | 11
fishwife | Fish-curer | land | vtcfho | 1 | fish squid | .75 | salting; smoking; selling; haggling | gutting knife; sack of salt; split fish; oilcloth apron | 5
eeler | Eel-catcher | land | vtcho | 1 | reed fish | .3 | setting traps; poling a boat; telling marsh ground from mud | eel trap; three-pronged spear; bag of live eels; pole | 3
reed | Reed-cutter | land | vtcho | 0 | reed | .4 | cutting reeds; thatching; poling boats; weaving mats | long sickle; bundle of reeds; rush mat; knee-pads | 6
clam | Shell-gatherer | land | vto | 0 | fish turtle pearl | .7 | knowing tides; digging clams; diving | rake; net bag of shells; short knife | 2
squid | Squid-fisher | land | vto | 1 | squid | .3 | night fishing; making lures; drying squid | torch; barbed lure; string of dried squid | 7
pearl | Pearl-diver | land | vtho | 1 | pearl | .5 | diving; holding breath; opening shells; judging pearls | sinking stone; nose clip of horn; shell knife; very small pearl | 7
turtle | Turtle-catcher | land | vto | 1 | turtle | .3 | handling canoes; diving; carving shell | noose pole; piece of shell; net | 4
sealer | Sealer | land | vtcho | 1 | seal | .15 | reading ice; harpooning; flensing; waiting | harpoon; seal knife; coil of hide rope; bladder float | 9
whaler | Whaler | land | vtcho | 1 | whale | .12 | harpooning; rowing; flensing; carving bone | harpoon head; flensing knife; lump of blubber; bone pin | 10
ice | Ice-cutter | land | vtch | 1 | ice | .2 | sawing ice; judging cracks; driving sleds | ice saw; iron hook; bone crampons | 6
salt | Salt-worker | land | vtcfho | 1 | salt | .4 | raking pans; boiling brine; packing salt; judging tides | wooden rake; block of salt; grease for cracked hands; bast sack | 10
miner | Miner | land | vtcfho | 1 | mine | .12 | cutting rock; timbering; reading a seam; working in the dark | short pick; lamp; leather cap; lump of ore; wedge | 11
orewasher | Ore-washer | land | vtcfho | 0 | mine | .6 | sorting ore; panning streams; carrying | shallow pan; sieve; bag of bright grit | 4
firesalt | Fire-salt miner | land | vtcfho | 1 | firesalt | .2 | cutting fire salt; keeping dry; knowing gas; packing casks | bronze pick; stoppered horn; wet hide apron; felt slippers | 12
quarry | Quarryman//Quarrywoman | land | vtcfho | 1 | quarry | .1 | splitting stone; rigging; moving great loads | mallet; iron wedge; roller strap; dust mask | 9
brick | Brick-maker | land | vtcfho | 0 | brick | .25 | moulding brick; firing kilns; carrying hods | brick mould; bundle of straw; hod strap | 9
clay | Clay-digger | land | vtco | 0 | clay | .35 | digging clay; washing clay; telling good clay by taste | short spade; wet bag of clay; flat board for drying | 8
peat | Peat-cutter | land | vtcho | 0 | peat | .35 | cutting peat; stacking; finding firm ground | long narrow spade; sled rope; block of dry peat | 8
woodcutter | Woodcutter | land | vtcfho | 1 | timber cedar | .1 | felling; splitting; rigging logs; sharpening | long axe; wedge; coil of rope; pot of pitch | 9
charcoal | Charcoal-burner | land | vfho | 0 | timber mine | .25 | burning charcoal; watching all night; building with turf | long rake; sack of charcoal; turf spade | 4
logdriver | Raftsman//Raftswoman | land | vtch | 1 | timber | .08 | riding logs; poling; breaking jams | iron-shod pole; nailed boots; wooden wedge | 4
hunter | Hunter | land | vkfho | 1 | hunt fur | .2 | tracking; shooting; skinning; moving quietly | bow; skinning knife; length of snare wire; brace of small game | 9
trapper | Trapper | land | vtkfho | 1 | fur | .15 | setting traps; curing pelts; reading snow; living alone | iron trap; bundle of pelts; stretching frame; scent pot | 8
amber | Amber-gatherer | land | vto | 1 | amber | .5 | wading; netting weed; polishing | long net; pouch of rough amber; cloth for polishing | 5
pepper | Pepper-gatherer | land | vtch | 1 | pepper | .4 | climbing vines; drying spice; dealing with forest folk | climbing belt; bag of green pepper; bush knife | 9
hail | Hail-turner | land | vtfh | 1 | hail | .4 | turning hail; reading the sky; blowing a horn; shouting | red coat; thigh-bone horn; bag of black mustard seed; wide straw hat with holes in it | .8
lacquer | Lacquer-tapper | land | vtc | 1 | lacquer | .35 | tapping trees; working by lamplight; not scratching | tapping knife; bamboo cup of sap; jar of salve; pair of thick gloves | 5
goldbeat | Gold-beater | craft | tc | 1 | gold | .3 | hammering leaf; drawing wire; sweeping up every grain | small hammer; square of soft leather; pinch of gold dust in a quill | 8
paper | Papermaker | craft | vtc | 1 | paper | .5 | pulping bark; drying sheets; matching colour | fine reed screen; bundle of mulberry bark; quire of blank sheets | 5
ropecut | Vine-cutter | land | vh | 1 | rope | .4 | climbing; choosing vines; twisting rope | hooked knife; coil of new rope; foot loop | 8
kerinth | Shell-metal gatherer | land | vtc | 1 | kerinth | .4 | diving; prising shell-metal; swimming in currents | pry bar; net bag; sharkskin gloves | 4
dye | Dye-gatherer | land | vtc | 1 | dye | .6 | finding dye plants; steeping; mixing colour | stained basket; packet of madder; wooden paddle | 6
digger | Ruin-digger | land | vtho | 1 | dig | .2 | digging; propping tunnels; telling old from faked | short spade; basket; piece of old glass; knotted rope | 10
wrecker | Wreck-picker | land | vtho | 0 | wreck | .3 | breaking hulls; diving; judging timber; carrying | crowbar; sack of bent nails; coil of old rope | 9
glassg | Shard-gatherer | land | vto | 0 | glass | .5 | climbing cliffs; handling sharp things; sorting glass | hide gloves; pouch of shards; hooked pole | 9
tow | Tow-hand | land | vtch | 1 | tow | .1 | hauling lines; rowing; judging dead air | palm leathers; tow hook; salt rag for the neck | 9
ferry | Ferryman//Ferrywoman | land | vtho | 1 | ferry | .2 | poling; swimming; judging a river; collecting fares | long pole; coil of rope; bailing scoop | 5
firekeeper | Fire-tender | land | vfo | 1 | fire | .4 | keeping a great fire; stacking wood; signalling | long iron poker; oilskin cape; polished signal mirror | 8
dragonpick | Scale-picker | land | vkho | 1 | dragon | .25 | climbing; hiding; moving quietly; judging wind | climbing rope; bag of shed scales; pot of mud for the skin | 12
bone | Bone-carver | craft | vktco | 1 | whale seal reindeer hunt | .4 | carving; polishing; telling old stories | set of small gravers; half-carved comb; bag of teeth | 3
smith | Smith | craft | vtcfho | 1 | | .06 | forging; mending tools; shoeing; judging iron | hammer; tongs; leather apron; bag of nails | 6
weaver | Weaver | craft | vktcho | 1 | | .75 | weaving; spinning; dyeing; mending | shuttle; spindle; ball of yarn; bone needle | 7
potter | Potter | craft | vtco | 1 | | .45 | throwing pots; firing kilns; mixing glaze | wire cutter; wooden rib; small glazed dish | 4
carpenter | Carpenter | craft | vtcfho | 1 | | .05 | joinery; roofing; sharpening; estimating | adze; saw; bag of pegs; marking line | 5
wheel | Wheelwright | craft | vtfh | 1 | grain herd horse | .05 | bending ash; fitting tyres; mending carts | spokeshave; hub reamer; pot of axle grease | 3
mason | Mason | craft | tcfo | 1 | | .06 | cutting stone; mixing mortar; raising arches; surveying | trowel; plumb line; stone chisel; dusty hat | 4
tanner | Tanner | craft | vktcf | 1 | | .25 | curing hides; scraping; cutting leather | curved scraper; roll of leather; bag of bark | 3
shoe | Shoemaker | craft | tcfh | 1 | | .25 | cutting soles; stitching; judging a gait | awl; waxed thread; wooden last; scraps of good leather | 4
saddler | Saddler | craft | tcfh | 1 | horse camel herd | .2 | stitching harness; fitting saddles; tooling leather | awl; harness needle; strap with a new buckle | 3
basket | Basket-maker | craft | vktco | 0 | | .7 | weaving baskets; cutting willow; thatching | bundle of withies; bodkin; nest of small baskets | 3
cooper | Cooper | craft | tch | 1 | vine salt fish port | .04 | shaping staves; hooping; tasting for leaks | croze; hoop driver; short bench hook | 3
boat | Boatwright | craft | vtch | 1 | port fish ferry whale seal | .05 | planking; caulking; bending ribs; swimming | iron for caulking; mallet; pot of pitch; roll of oakum | 5
rope | Ropemaker | craft | tch | 1 | port rope hemp | .4 | twisting rope; splicing; walking backwards all day | fid; hank of hemp; rope gauge | 3
sail | Sailmaker | craft | tc | 1 | port | .35 | cutting canvas; stitching; judging wind | palm and needle; beeswax; roll of twine | 3
net | Netmaker | craft | vt | 0 | fish | .65 | knotting nets; mending; gossip | net needle; ball of twine; cork floats | 4
miller | Miller | craft | vtfh | 2 | grain | .15 | grinding; dressing millstones; keeping a sluice | mill pick; bag of flour; peg for the hopper | 4
baker | Baker | craft | vtcfho | 1 | | .5 | baking; rising before dawn; judging flour | wooden peel; cloth of dough starter; two fresh loaves | 5
brewer | Brewer | craft | vtcfho | 1 | | .6 | malting; brewing; tasting; rolling barrels | long paddle; jug of beer; bag of herbs | 3
butcher | Butcher | craft | tcfh | 1 | | .15 | slaughtering; jointing; sharpening; judging stock | cleaver; sharpening steel; leg of mutton in sacking | 3
tailor | Tailor//Seamstress | craft | tc | 1 | | .6 | cutting cloth; stitching; guessing at a purse | shears; pin cushion; tape of linen; roll of cloth | 4
dyer | Dyer | craft | tc | 1 | | .5 | mixing dye; wringing cloth; matching colour | stained gloves; packet of indigo; dye stick | 3
glass | Glassblower | craft | tc | 1 | | .1 | blowing glass; tending furnaces; mixing sand | iron blowpipe; pair of long pincers; small green bottle | 2
gold | Goldsmith | craft | tc | 2 | | .15 | working gold; setting stones; judging metal; keeping secrets | touchstone; fine hammer; half-made ring in a pouch | 2
armour | Armourer | craft | cft | 2 | | .04 | riveting; hardening steel; fitting mail; judging wounds by dents | rivet hammer; pliers; handful of mail rings | 3
bow | Bowyer | craft | tcfk | 1 | | .1 | tillering bows; fletching; choosing wood | drawknife; bowstave; bundle of feathers | 3
candle | Chandler | craft | tco | 1 | | .5 | dipping candles; rendering tallow; selling | bundle of candles; ball of wick thread; lump of tallow | 2
bookb | Copyist | craft | co | 1 | | .35 | fair writing; ruling lines; forging a little | pen case; block of ink; half-copied page | 2
painter | Sign-painter | craft | tco | 1 | | .25 | drawing; mixing paint; flattery | brushes in a roll; pot of red; charcoal stick | 2
drum | Drum-maker | craft | vk | 1 | | .2 | stretching hides; carving; keeping time | small drum; hide thongs; tuning peg | 1
farrier | Farrier | craft | fh | 1 | | .04 | shoeing; doctoring horses; calming beasts | rasp; bag of shoes; clinch hammer; pot of hoof tar | 4
pedlar | Pedlar | trade | vtchof | 1 | | .35 | haggling; carrying news; mending pots; walking | pack of needles and ribbon; walking staff; small mirror for sale; bag of buttons | 4
stall | Stallholder | trade | tcho | 1 | | .5 | haggling; shouting; remembering faces; spotting bad coin | folding stall cloth; box of small goods; apron with deep pockets | 9
grocer | Grain-dealer | trade | tch | 2 | grain rice | .2 | judging grain; bargaining; keeping a ledger | sample bags of grain; ledger; good belt knife | 3
fishm | Fishmonger | trade | tch | 1 | fish port | .55 | gutting; haggling; waking early | filleting knife; wet basket; oilcloth apron | 3
cloth | Cloth merchant | trade | tc | 2 | | .3 | judging cloth; keeping a ledger; bargaining; languages | swatches on a ring; bronze shears; ledger | 4
spice | Spice-seller | trade | tch | 2 | | .35 | judging spice; mixing remedies; bargaining | box of small drawers; bag of pepper; brass spoon | 2
winem | Wine-seller | trade | tcho | 2 | | .3 | tasting; bargaining; watering without being caught | tasting horn; skin of better wine; spigot | 3
horsed | Horse-dealer | trade | tchk | 2 | horse herd camel | .12 | judging horses; riding; lying cheerfully | halter; hoof pick; bag of dried apple | 3
factor | Merchant's factor | trade | ch | 2 | | .2 | ledgers; contracts; languages; waiting for ships | writing case; sealed letters; ledger; good cloak | 4
lender | Moneylender | trade | tch | 3 | | .25 | reckoning interest; judging character; law | bond-box; touchstone; list of debtors | 2
shipper | Shipowner | trade | tc | 3 | port | .2 | judging ships; hiring crews; bargaining; weather | bundle of cargo papers; ring with a ship on it; sea cloak | 2
sutler | Sutler | trade | f | 1 | | .4 | buying cheap; selling dear; keeping on terms with sergeants | handcart; keg of beer; box of laces, needles and dice | 9
slaver | Slave-dealer | trade | tch | 3 | slave | .12 | bargaining; judging health; not being liked | ledger; ring of keys; scented cloth | 2
fence | Pawnbroker | trade | tc | 1 | | .35 | judging goods; forgetting faces; bargaining | reading stone; bag of odd rings; heavy stick | 2
apoth | Apothecary | trade | tcho | 2 | | .4 | compounding; herbs; dosing; knowing poisons | pestle and mortar; row of stoppered jars; packet of dried poppy | 3
barterer | Trader | trade | vk | 1 | | .3 | barter; languages; carrying; remembering who owes whom | pack of furs or cloth; bundle of needles; small gifts | 4
innkeep | Innkeeper | inn | tchof | 2 | | .4 | keeping an inn; cooking; watering beer; hearing things | ring of keys; bung mallet; apron; stout cudgel | 6
tapster | Potboy//Tavern maid | inn | tchof | 0 | | .65 | carrying six mugs; dodging; knowing everybody | wet cloth; apron; spigot; saved tips in a pouch | 6
cookshop | Cookshop keeper | inn | tch | 1 | | .5 | frying; seasoning; shouting orders | long fork; pan; bag of pepper | 4
singer | Singer | inn | tcho | 1 | | .5 | singing; remembering verses; reading a room | small harp; coloured scarf; honey for the throat | 3
whore | Harlot | inn | tcf | 1 | | .85 | charm; listening; judging men quickly | pot of rouge; good comb; small sharp knife; little bottle of scent | 3
gambler | Gambler | inn | tch | 1 | | .2 | dice; cards; leaving by windows | pair of dice; second pair of dice; fine coat, slightly torn | 3
stabler | Stable hand | inn | tchfo | 0 | | .15 | mucking out; harnessing; sleeping lightly | pitchfork; curry comb; straw hat | 5
bathkeep | Bath attendant | inn | tc | 0 | | .5 | heating water; scraping backs; keeping quiet | towel; skin-scraper; pot of oil | 2
wrestler | Prize-fighter | inn | tc | 1 | | .1 | wrestling; taking a blow; showing off | hand wraps; jar of liniment; belt won somewhere | 2
wife | Householder//Housewife | house | vtcf | 1 | | .85 | cooking; spinning; managing money; nursing | basket; bunch of keys; spindle; list of errands | 9
servant | Servant | house | tcoh | 0 | | .6 | cleaning; serving at table; hearing without listening | feather duster; borrowed shoes; folded livery | 8
cook | Cook | house | tcfoh | 1 | | .5 | cooking for many; butchery; stretching a stew | ladle; good knife; bag of herbs | 6
laundress | Launderer//Laundress | house | tcfoh | 0 | | .92 | washing; mending; knowing whose shirt is whose | bar of lye soap; washing bat; basket of linen | 6
midwife | Bonesetter//Midwife | house | vktc | 1 | | .93 | delivering babies; setting bones; herbs; calm | clean linen; small shears; bag of herbs; flask of spirit | 5
nurse | Tutor//Nurse | house | tc | 1 | | .75 | minding children; telling stories; patience | rag doll; honey sweets; clean cloth | 3
groom | Groom | house | cf | 0 | | .1 | tending horses; driving a cart; betting | curry comb; whip; apple | 3
healer | Healer | house | vktcfho | 1 | | .6 | stitching wounds; herbs; judging fevers | needle and gut; bitter herbs; roll of bandage; leech jar | 4
gravedig | Gravedigger | house | tco | 0 | | .1 | digging; carrying; keeping a straight face | spade; flask; gloves | 2
porter | Porter | house | tcho | 0 | | .1 | carrying; knowing every street; settling arguments | carrying strap; padded cap; heel of bread | 5
guard | {g} | guard | vktcfho | 1 | | .1 | spear work; marching; standing watch; dice | {arms}; {arms}; {armour}; rolled blanket | 14
recruit | {g}, a recruit | guard | tcf | 0 | | .1 | digging ditches; running; doing as told | {arm1}; {armour0}; new boots that do not fit | 3
veteran | {g}, a veteran | guard | tcf | 1 | | .06 | fighting in line; foraging; judging officers; staying alive | {arms}; {arms}; {armour}; old issue blanket | 4
archer | {g}, an archer | guard | tcf | 1 | | .15 | shooting; fletching; range-finding; patience | {bow}; belt knife; {armour0}; spare strings in wax | 4
sergeant | {g}, a sergeant | guard | tcf | 1 | | .06 | drill; shouting; settling fights; finding boots | {arms}; {arms}; {armour}; short stick | 2
officer | Captain of the guard | guard | tcf | 2 | | .08 | command; swordplay; writing reports; riding | {fine}; {armour2}; writing case; folded map | 2
scout | Scout | guard | fk | 1 | | .2 | tracking; riding; hiding; drawing maps | {bow}; long knife; drab cloak; dried meat | 3
engineer | Engineer | guard | f | 2 | | .06 | building walls; siege engines; surveying; arithmetic | folding rule; plumb line; roll of plans | 1
watchman | Night watchman//Night watchwoman | guard | vtch | 0 | | .1 | walking rounds; knowing locks; staying mostly awake | cudgel; lantern; rattle | 4
bravo | Hired blade | guard | tch | 1 | | .1 | knife-work; looming; following people | {fine}; second knife in the boot; dark cloak | 3
headman | {v} | hall | vk | 2 | | .3 | settling quarrels; talking to officials; remembering boundaries | staff of office; good cloak; petition, unanswered | 10
reeve | Tax-gatherer | hall | vtch | 2 | | .08 | reckoning; law; not being stopped at the door | strongbox; ledger; short sword | 2
clerk | {o} | hall | tcfho | 2 | | .2 | writing; law; ledgers; keeping people waiting | pen case; seal of office; bundle of petitions | 7
scribe | Scribe | hall | tcfo | 1 | | .25 | writing letters; reading aloud; old hands | pen case; block of ink; bundle of clean sheets | 6
judge | Magistrate | hall | tc | 3 | | .15 | law; weighing testimony; long lunches | robe of office; case-roll; signet ring | 2
noble | Landholder | hall | vtc | 3 | | .3 | riding; hunting; giving orders; genealogy | signet ring; {fine}; letter from a cousin at court | 3
herald | Crier | hall | tc | 1 | | .2 | being heard; memory; keeping a straight face | staff with a brass end; roll of notices; honey drops | 2
speaker | {v} | hall | f | 2 | | .15 | settling quarrels; talking to officers; buying supplies | list of what is short; staff; good cloak | 1
quarterm | Quartermaster | hall | f | 2 | | .12 | stores; ledgers; saying no | ring of keys; ledger; hidden flask | 7
priest | {p} | faith | vktcfho | 1 | | .35 | rites; preaching; burial; advice | holy sign; small jar of oil; prayers, much handled | 9
acolyte | Acolyte | faith | tco | 0 | | .4 | sweeping; chanting; fetching; keeping awake | broom; candle ends; prayer book, borrowed | 5
hermit | Hermit | faith | vo | 0 | | .3 | fasting; herbs; keeping silence | begging bowl; staff; blanket with holes | 2
seer | Fortune-teller | faith | tcho | 0 | | .7 | reading faces; reading palms; guessing | painted sticks; scarf; box of oddments | 2
relic | Relic-keeper | faith | co | 1 | | .25 | guarding; explaining; taking offerings | ring of keys; velvet cloth; box with a glass lid | 2
beggar | Beggar | poor | tcho | 0 | | .35 | begging; knowing kitchens; sleeping rough | wooden bowl; crutch, not strictly needed; somebody's old coat | 5
thief | Cutpurse | poor | tch | 0 | | .35 | picking pockets; running; climbing | small hooked knife; length of string; purse that is not {hers} | 4
burglar | Housebreaker | poor | c | 0 | | .15 | locks; climbing; patience | roll of bent wire; soft shoes; thin rope | 2
ragpick | Rag-picker | poor | tc | 0 | | .5 | sorting rubbish; finding things; bargaining small | sack; hooked stick; odd shoe | 3
drunk | Day-labourer | poor | vtchf | 0 | | .15 | lifting; digging; finding the bottom of a jug | jug; blanket; spade with a cracked haft | 4
widow | Pauper | poor | vtc | 0 | | .7 | mending; minding children; making soup from nothing | darning needle; covered pot; somebody's ring on a string | 4
smuggler | Smuggler | poor | tch | 1 | port fish ferry | .2 | night sailing; hiding cargo; bribery | dark lantern; false-bottomed box; long knife | 2
gangr | Gang tough | poor | c | 1 | | .12 | intimidation; brawling; errands | cudgel; brass knuckles; ring too good for {him} | 3
child | Child | child | vktcfho | 0 | | .5 | running errands; climbing; hiding; asking questions | wooden toy; pocket of stones; stolen pear; length of string; live beetle in a box | 10
apprentice | Apprentice | child | tcf | 0 | | .3 | fetching; sweeping; learning a trade slowly | broom; master's second-best knife; crust | 6
deckhand | Deckhand | sea | tch | 1 | port | .08 | hauling; climbing rigging; knots; swimming badly | belt knife; palm and needle; rolled hammock; tarred hat | 9
rower | Oarsman//Oarswoman | sea | tc | 0 | port | .06 | rowing; keeping time; sleeping upright | sheepskin cushion; oar leathers; grease for blisters | 5
steers | Steersman//Steerswoman | sea | tc | 1 | port | .1 | steering; stars; reading weather; languages | brass sun-ring; thick cloak; whistle | 3
pilot | Pilot | sea | tc | 2 | port | .15 | knowing rocks and tides; sounding; bargaining | sounding line; roll of charts; bag of sand and shell from known sea-beds | 3
captain | Ship's captain | sea | tc | 2 | port | .12 | command; navigation; bargaining; swordplay | {fine}; charts in a case; strongbox key; good hat | 2
shipcook | Ship's cook | sea | tc | 1 | port | .1 | making salt meat bearable; butchery; remedies | big ladle; bag of pepper; cleaver | 2
shipwr | Ship's carpenter | sea | tc | 1 | port | .02 | patching hulls; swimming; caulking; sawing in a swell | adze; mallet; oakum; wooden plugs | 2
marine | Marine | sea | tc | 1 | port | .08 | boarding; swordplay; shooting; climbing | {arms}; {arms}; {armour0}; rope with a hook | 3
stevedore | Dockhand | sea | tch | 0 | port | .06 | carrying; working a crane; brawling | cargo hook; shoulder pad; jug | 7
barge | Bargeman//Bargewoman | sea | th | 1 | ferry port grain | .15 | poling; handling mules; sandbars | long pole; mule harness; pot of tar | 2
shipboy | Ship's boy//Ship's girl | sea | tc | 0 | port | .12 | climbing; fetching; dodging | tin whistle; belt knife too big for {him}; dried fruit | 2
pilgrim | Pilgrim | road | tcho | 1 | | .45 | walking; praying; blisters | staff; pilgrim's token; blanket roll; offering in a cloth | 8
caravan | Caravan hand | road | tch | 1 | | .1 | loading beasts; knots; standing watch | pack rope; cudgel; bedroll; fire-striker | 6
carter | Carter | road | tch | 1 | | .1 | driving wagons; mending wheels; swearing | whip; axle grease; oilcloth; spare linchpin | 6
courier | Courier | road | tcfh | 1 | | .15 | hard riding; short cuts; keeping letters dry | letter satchel; spurs; riding cloak; oilskin | 3
tinker | Tinker | road | vh | 0 | | .2 | mending pots; sharpening; hearing news | small brazier; solder; bundle of scrap; whetstone | 3
player | Travelling player | road | tch | 1 | | .4 | acting; juggling; quick changes; singing | wooden mask; bag of paint; false beard; costume, moth-eaten | 3
sellsword | Sellsword | road | tch | 1 | | .1 | fighting; camping; reading contracts | {arms}; {fine}; {armour}; folded contract | 5
scholar | Wandering scholar | road | co | 1 | | .25 | old tongues; argument; copying; getting lost | satchel of books; pen case; reading stone; stale cake | 3
guide | Guide | road | ho | 1 | | .2 | knowing the country; languages; finding water; bargaining | staff; coil of rope; waterskin; signal whistle | 5
exile | Exile | road | tch | 1 | | .3 | manners of a better house; swordplay; not saying from where | one good ring; {fine}; sealed letter never sent | 2
runaway | Runaway | road | thc | 0 | | .4 | hiding; walking at night; lying | stolen blanket; stale bread; file | 2
hunterr | Bounty-hunter | road | thc | 1 | | .12 | tracking; asking questions; rope-work | manacles; list of names; {fine}; net | 2
settler | Settler | road | th | 1 | | .5 | farming; carpentry; hoping | seed in a jar; axe-head; household pot; hen in a basket | 4
quack | Travelling doctor | road | tch | 1 | | .2 | talk; pulling teeth; mixing coloured water | case of bottles; pliers; testimonials, all in one hand; clean collar | 2
musician | Wandering fiddler | road | tcho | 0 | | .3 | fiddling; songs in four tongues; sleeping in barns | fiddle in a sack; spare gut; ribbon | 3
mercht | Travelling merchant | road | tch | 2 | | .2 | bargaining; languages; judging roads | sample case; ledger; hidden money belt; good boots | 5
huntert | Road-warden | road | h | 1 | | .1 | patrolling; mending bridges; settling right of way | spear; horn; mallet | 2
`.trim().split('\n').map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); return { id: p[0], n: p[1], c: p[2], at: p[3], r: +p[4], eco: p[5] ? p[5].split(' ') : null, w: +p[6], sk: p[7].split('; '), kit: p[8].split('; '), p: +p[9] }; });

/* Who lives in each kind of place, in every hundred. */
window.NPC_KINDS = {
 village: { n: 'Farming village', s: { land: 57, craft: 11, house: 9, trade: 2, hall: 3, faith: 2, guard: 3, poor: 3, child: 10 } },
 camp:    { n: 'Camp', s: { land: 60, craft: 9, house: 4, trade: 3, hall: 4, faith: 3, guard: 8, child: 9 } },
 town:    { n: 'Market town', s: { land: 15, craft: 25, trade: 15, house: 14, inn: 7, guard: 6, hall: 4, faith: 3, poor: 5, child: 6 } },
 city:    { n: 'City', s: { land: 3, craft: 25, trade: 17, house: 16, inn: 8, guard: 7, hall: 6, faith: 4, poor: 8, road: 2, child: 4 } },
 fort:    { n: 'Fort', s: { guard: 64, house: 12, craft: 10, hall: 5, trade: 3, faith: 2, land: 2, inn: 1, child: 1 } },
 hub:     { n: 'Market and way-stop', s: { trade: 21, road: 17, inn: 15, craft: 13, house: 9, land: 8, guard: 7, poor: 3, hall: 3, faith: 1, child: 3 } },
 holy:    { n: 'Holy place', s: { faith: 26, road: 22, house: 15, craft: 11, trade: 7, inn: 6, land: 5, guard: 3, hall: 2, poor: 2, child: 1 } },
 site:    { n: 'Outpost', s: { land: 48, guard: 14, craft: 12, house: 10, faith: 5, trade: 5, hall: 4, child: 2 } }
};
window.NPC_CATS = { land: 'Work the land', craft: 'Craftspeople', trade: 'Traders', house: 'Households and servants', inn: 'Inns and taverns', guard: 'Guards and soldiers', hall: 'Rulers and clerks', faith: 'Priests and temple folk', road: 'Passing through', sea: 'Ships and docks', poor: 'The poor and the crooked', child: 'Children and apprentices' };
})();
