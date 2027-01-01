/* Traits, small marks, odd things, reasons to be on the road. {he} {He} {his} {him} {himself} follow the person. */
(function () {
'use strict';
function L(s) { return s.trim().split('\n'); }
window.NPC_WORDS = {
traits: L(`
Laughs before the end of {his} own jokes
Cannot leave a quarrel alone, even a stranger's
Generous with food and mean with money
Slow to speak, and usually right
Agrees with everyone and does as {he} pleases
Afraid of horses and hides it badly
Remembers every slight for years
Kind to animals and short with people
Always certain that {he} is being cheated
Proud of {his} singing, without cause
Never sits with {his} back to a door
Asks blunt questions and does not notice the silence after
Homesick, though home is an hour's walk away
Greedy for news of anywhere else
Lies about small things for the pleasure of it
Honest to the point of rudeness
Falls asleep wherever {he} sits down
Works hard and lets everyone know it
Cheerful in bad weather and gloomy in good
Superstitious about thresholds, crows and the left hand
In love with somebody who has not been told
Will not be hurried by anyone
Speaks softly when angry
Cannot keep a secret past supper
Keeps other people's secrets and none of {his} own
Has an opinion on how to cook everything
Dotes on one child and is stern with the rest
Would rather be fishing
Looks for the exit in every bargain
Thinks {he} would have made a great general
Gives good advice and takes none
Flatters anyone with a better cloak
Has a temper that is over in a moment
Has a temper that takes three days to arrive
Jealous of a more successful brother
Bears pain well and boredom badly
Always hungry
Eats slowly, looking at the food with respect
Drinks alone and never to excess
Drinks in company and always to excess
Has sworn off drink, this time for good
Gambles on anything that moves
Pious in public
Pious in private and embarrassed by it
Scoffs at priests and pays them anyway
Fussy about clean hands
Talks to {his} tools
Talks to the dead, politely, as most people do
Nurses a plan to leave
Came back after years away and will not say why
Trusts a face quickly and regrets it slowly
Trusts nobody under thirty
Fond of puzzles and riddles
Tells long stories with no ending
Mends things that are not {his}
Collects debts of kindness and calls them in
Stubborn as a gatepost
Brave when watched
Brave when nobody is looking
A coward, and at peace with it
Walks out rather than argue
Has to win, even against children
Blushes easily
Never apologises, but brings a gift the next day
Apologises too much
Thinks well of strangers
Thinks the last generation was better at everything
Thinks the next generation will be cleverer
Keeps a tidy house and a messy ledger
Hates to see food wasted
Wastes nothing, not even string
Will do anything for a good pair of boots
Vain about {his} hair
Vain about {his} hands
Good with children and nobody else
Hums when nervous
Goes quiet around soldiers
Goes loud around soldiers
Has a weakness for gossip and an excellent memory
Pretends to be deaf when it suits
Pretends to understand more than {he} does
Pretends to understand less than {he} does
Cannot tell a lie without scratching {his} neck
Holds {his} own work in contempt and does it perfectly
Loyal to a master who does not deserve it
Loyal to old friends beyond all sense
Dreams of owning one good field
Dreams of seeing the sea, or if from the sea, a mountain
Gets up before everyone and resents them for it
Late for everything
Sentimental about an old dog
Bargains even when the price is fair
Pays the first price asked, out of pride
Warm at first and cold by the third meeting
Cold at first and a friend for life after
Treats every day as a holiday that has been spoiled
Finds everything funny
Finds nothing funny
Sleeps badly and is sharp in the mornings
Stands too close
Picks up accents without meaning to
Wants to be asked about {his} travels
Ashamed of a cousin
Has never owed anyone a bit, and says so
Owes money to half the people here
Protective of the weak and tiresome about it
Suspicious of anything written down
Reads anything, even labels on jars
Has read one book and quotes it
Reckless with {his} own neck, careful of everyone else's
Thorough, slow and proud of both
Cuts corners and is good at it
Holds a grudge against the weather
Quick to share a pipe or a blanket
Weeps at songs
Good company until the subject of land comes up
Has buried more kin than most and speaks of it plainly
Expects the worst and packs for it
Has a soft spot for thieves
Has no patience for thieves
Always chewing something
Practises speeches when alone
Will bet on {his} own bad luck
Bored, and dangerous because of it
Content, which annoys people
`),
kidtraits: L(`
Asks why until somebody walks away
Will do anything for a dare
Shy until fed
Wants to be a soldier
Wants to be a pirate
Has decided to follow the first interesting stranger
Knows every hiding place for a mile
Tells enormous lies with a straight face
Bossy with smaller children
Has a dog that is not supposed to be here
Repeats whatever the grown-ups said last night
Afraid of the dark and furious about it
Steals fruit and shares it
Very serious for {his} age
Cannot stand still
Keeps finding injured birds
`),
marks: L(`
a broken nose, set crooked
a scar through one eyebrow
a chipped front tooth
a gap between the front teeth
a burn scar on the left forearm
two fingers short on the right hand
freckles across the shoulders
a limp in wet weather
pockmarks on both cheeks
a mole beside the mouth
one ear torn at the lobe
a deep crease between the brows
ears that stick out
a voice much deeper than expected
a voice like a creaking hinge
very fine hands
big scarred knuckles
a bitten thumbnail
a squint
long eyelashes
a crooked little finger
a double chin and dainty feet
a hooked nose
a snub nose
a dimple in one cheek only
a stiff neck that turns the whole body
a rope burn round one wrist
bad teeth and a ready smile
excellent teeth
hollow cheeks and bright eyes
a sunburned neck
a dog bite on the calf
a scar like a crescent on the chin
a rolling walk
a stoop from years at the work
a missing toe and a story about it
one shoulder higher than the other
heavy eyelids that make {him} look bored
a birthmark the shape of a leaf on the neck
a cough that comes and goes
a faded tattoo of a bird
a strong jaw
a weak chin
a wide mouth
thin lips
a high forehead
a flat, friendly face
a narrow, clever face
a nose that has been broken twice
an old whip mark across the shoulder
eyebrows that meet
no eyebrows to speak of
calluses on both palms
cracked lips
a splint on one finger
one cloudy eye
a black eye, a few days old
a graceful neck
a slight tremor in the left hand
a face that is hard to remember
`),
kidmarks: L(`
scabbed knees
a missing front tooth
ears too big for {his} head
a runny nose
hair cut with a knife
a grazed chin
a splinter {he} will show to anyone
bare feet as hard as horn
a borrowed coat with the sleeves rolled
a fading bruise from a fall out of a tree
`),
items: L(`
a short knife
a fire-striker and dry tinder
a handkerchief that was once fine
a wooden comb
a spare bootlace
a heel of bread
a hard-boiled egg
a bundle of dried mint
a small pot of salve
a letter {he} cannot read
a child's drawing on a bit of bark
a pair of dice
a copper ring
a ball of twine
a horn button from a better coat
a pebble from home
a lock of somebody's hair
a small flute
a stub of candle
a clay pipe
a strip of dried meat
a pocketful of nuts
an apple, bruised
a tin whistle
a key to a door that burned down
a good-luck charm from a sister
a needle in a cork
a bird's feather, blue
a wooden spoon
a pouch of dried fish
a debt note for six bits
a brass thimble
a dried flower, pressed flat
a foreign coin with a hole in it
a set of knucklebones
a scrap of silk
a small carved horse
a lump of beeswax
a small bag of salt
a jar of honey, nearly empty
a spare shirt
a mitten without its pair
a bottle of something for the cough
a stone with a fossil shell in it
`),
odd: L(`
Dogs will not go near {him}, and cats will not leave {him} alone
Has not slept in eleven years and feels quite well
Knows the way to a town that nobody else has heard of
Hears rain a full day before it falls
Is exactly as {he} was twenty years ago, and the neighbours have begun to mention it
Always knows when {he} is being talked about, and by whom
Leaves wet footprints, even in dry country
Weighs far less than {he} should
Has a twin whom only {he} can see, and saves a place for the twin at table
Can put {his} hand in a fire and feels only that it is warm
Speaks a language in {his} sleep that no scholar has been able to name
Has a heartbeat that can be heard across a quiet room
Remembers being somebody else, a fuller, in a town far away, and is right about the street names
Has a small second mouth on the back of the neck, which is polite
Bleeds sea water
Candles and hourglasses run a little slow near {him}
Has a door in the cellar that was not there last winter
Finds a fresh egg in {his} left boot every morning and has stopped wondering
Does not appear in mirrors until a moment after {he} should
Can be seen perfectly well in the dark
Bees settle on {him} and do no harm
Has been struck by lightning four times and is only annoyed
Knows the name of every stranger's mother on sight
Carries a stone that is always warm and grows a little each year
Smells of the sea, though {he} has never been within a week of it
Once walked into a fog and came out before {he} went in
Is certain that {he} died at the age of nine, and has a grave to show for it
Grows a new tooth every spring and sells the old ones
Has a tame moth the size of a plate
Answers questions a moment before they are asked, and thinks everybody does
Cannot be drawn: every portrait comes out as somebody else
Can whistle a tune that makes milk turn
Has a birthmark that moves, slowly, over the course of a year
Has never once been bitten by an insect and is asked to sleep nearest the window
Owns a coat whose pockets are deeper than the coat
Hears the last thing said in any room before {he} came in
Has eyes that change colour with the tide
Keeps a jar with a voice in it, and will not say whose
Throws a shadow with one arm too many
Is followed at a distance by the same grey goose, everywhere, for years
Can read any letter by touch without breaking the seal
Has moss growing behind {his} ears and trims it on feast days
Was found as a baby inside a very large fish
Forgets every face by morning except one, which {he} has never met
Can taste where a thing was made
Has hair that must be cut twice a day
Has a ring that cannot be taken off, and a finger that is no longer {his}
Makes plants lean toward {him}
Is owed a favour by something in the well
Cannot cross running water unless carried
Has a wooden hand that sometimes makes gestures of its own
Stopped speaking a year ago, and the parrot now does it for {him}, accurately
Sheds {his} skin in one piece each autumn and is embarrassed about it
Finds that knots come undone in {his} presence
Knows the hour of everyone's death but {his} own, and is bad at hiding it
Was buried by mistake for three days and came back fond of the quiet
Swears that the moon followed {him} home once, and has a scorched roof to prove it
Can hold {his} breath for the length of a meal
Has a scar that opens and shows stars
Has met {himself}, older, on the road, and was not told anything useful
Sneezes sparks
Has a locked box that knocks from the inside each evening
Never gets wet in the rain
Wakes each morning with mud on {his} boots and no memory of it
Has horses kneel to {him}, to everyone's embarrassment
Dreams what the next person through the door had for supper
Has a tongue as blue as ink
Lost {his} voice in a wager and is still looking for the winner
Once a year, for an hour, speaks with a crowd's voice
Can find anything lost, provided that {he} is not told what it is
Turns the milk white hot by looking at it
Has six fingers on each hand and plays the pipes beautifully
Has a tooth of green glass that grew there naturally
Has never cast a stone that missed, and refuses to throw at anything living
Tells the same stranger's life story whenever {he} is drunk, one year further each time
Is slightly transparent on cold mornings
Keeps a pet stone, which has moved house twice
Cannot say the word for yes
Has a pocket full of teeth, none of them human, and does not remember collecting them
Owns a map of this very place with one street more than there is
Gives off a faint hum when standing still
Always finds {his} own name scratched somewhere in any new town
Has an extra day in {his} week, and seems tired
`),
road: L(`
to sell what {he} can carry
to bury a brother
to be married to somebody {he} has never met
to collect an old debt
to get away from an old debt
to see a healer about a cough
to deliver a letter {he} has been told not to read
to keep a vow made in a storm
to find work before winter
to claim a house left by an aunt
to look for a missing son
to pay a dead man's debt
to fetch medicine
to buy a horse, if the price is right
to give evidence before a magistrate
to avoid giving evidence before a magistrate
to join a company that is hiring
to see it once before {he} dies
to bring home a runaway cousin
to try a new trade
to return a borrowed sword
to visit a daughter
to learn whether a rumour is true
to pray where {his} grandmother prayed
to sell a secret
to find the man who sold {him} a lame mule
because the last town asked {him} to leave
because the harvest failed
because a fortune-teller said so
because {he} took the wrong fork and will not admit it
`),
posts: L(`
owed two months' pay
eight years in, and good at staying out of sight
newly posted and miserable
hoping for a transfer south
just back from the infirmary
on punishment watch for something a friend did
up for promotion
three weeks from the end of {his} term
here because it was this or the magistrate
the third of {his} family to serve here
saving to buy a farm
the best shot in the company, by {his} own account
writing letters home for half the barracks
known to every tavern keeper within a mile
the only one left of the squad {he} joined with
still sore about a lost wager
quietly teaching two others to read
thinking about desertion, in a calm sort of way
`),
berths: L(`
working off a fine
saving for a share in a boat
newly signed and still sick
between ships and running out of money
the only one aboard who can cook
looking for a captain who is not mad
twice wrecked and not bothered by it
wanted in one port and married in another
owed wages by a ship that sank
the oldest hand aboard
fond of the ship and nobody on it
hiding from a brother-in-law
learning the stars from the steersman
on {his} last voyage, as {he} says before each one
running a small trade of {his} own in the bilge
nursing a cracked rib
`),
ships: L(`
Patient Wife
Grey Heron
Second Chance
Widow's Portion
Morning Debt
Salt Sister
Good Neighbour
Long Reach
Blind Mule
Red Plum
Honest Thief
Sea Oxen
Lucky Orphan
Proud Beggar
Dancing Bear
Green Lantern
Old Promise
Barley Queen
Wet Dog
Swift Regret
Golden Carp
Three Cousins
Late Supper
White Hare
Storm Petrel
Quiet Uncle
`)
};
/* What each people fights with: weapons | bow | a fine blade | armour | light armour | good armour. */
var A = { 
oremi: 'long spear; round bronze-faced shield; short sword|self bow|good short sword|bronze cap and stiffened linen coat|leather cap|bronze helm and breastplate',
wegian: 'horse lance; two javelins; short sword|horn bow|long riding sword|bronze cap and leather coat|leather cap|bronze helm and scale coat',
svir: 'ash spear; round limewood shield; bearded axe; long knife|yew bow|silver-hilted long knife|iron cap and padded coat|padded coat|iron helm and mail shirt',
gani: 'lance; light axe; hide shield|horn bow|curved riding sword|felt coat sewn with horn plates|thick felt coat|scale coat and a fox-tail helm',
hill: 'sika, the great hooked sword; three javelins; long knife; small slung shield|short bow|sika with gold wire at the grip|none, by choice|none, by choice|bronze helm with a wolf\u2019s ears',
izen: 'pair of javelins; short heavy chopping sword; sling; small round shield|short bow|well-kept duelling sword|boiled leather vest|sheepskin vest|bronze disc breastplate',
halfelf: 'spear; long iron sword; oval shield|hunting bow|long iron sword, an heirloom|padded coat and iron cap|padded coat|bronze helm and mail shirt',
halfling: 'billhook; boar spear; sling|small bow|good billhook|sheepskin vest|sheepskin vest|leather coat with horn buttons',
halfgiant: 'sling for fist-sized stones; heavy staff; boar spear|great sling|staff shod with bronze|sheepskin coat|sheepskin coat|coat of layered hide',
nashwa: 'long spear; curved sword; hide shield|horn bow|curved sword with a silver hilt|padded cotton coat|padded cotton coat|fine mail under a silk robe',
horse: 'long lance; curved sword; light javelins|horn bow|curved sword with a silver hilt|padded riding coat|padded riding coat|lamellar coat under the robe',
vamani: 'long spear; tall hide shield; short sword|horn bow|plain good sword|thick hide coat|goat-wool coat|scale coat dulled with clay',
kelmelh: 'mule lance; short spear; mattock|short bow|broad short sword|wetted hide coat|hide coat|scale coat faced with wet felt',
jamar: 'long leaf-bladed spear; short heavy sword|brass-bound bow|red-gold sword|brass scale coat|quilted coat|brass scale coat with ruby clasps',
imanen: 'spear; wicker shield; sling; bag of clay sling bullets|reed-wood bow|bronze sickle-sword|quilted linen vest|none|quilted linen and a bronze cap',
elatu: 'tower shield; short thrusting spear; bronze short sword|composite bow|gilded bronze sword|bronze cap and studded cloak|leather cap|bronze scale coat and crested helm',
coastfolk: 'long cattle spear; hide shield; throwing club|long bow|copper-bound club|hide cape|hide cape|bronze cap and leopard cape',
tameri: 'bronze-headed spear; hide shield; short axe|long bow|gilt sickle-sword|quilted linen corselet|none|scale corselet',
baju: 'broad-bladed spear; long knife; rattan shield|blowpipe and poisoned darts|long curved knife with a carved hilt|rattan vest|bark-cloth coat|lacquered rattan coat',
islander: 'stone-headed club; two fire-hardened spears; shark-tooth knife|long bow|club carved with a face|none|none|thick bark breastplate',
yavanan: 'curved cutting sword; small round shield; boarding pike|horn bow|curved sword with a jewelled hilt|padded jacket|none|fine mail and a peacock plume',
serpent: 'long curved blade; short stabbing spear|slim black bow|curved blade in a snakeskin sheath|bronze scale skirt|none|gilded scale coat',
kulmat: 'hunting spear; long knife; harpoon|short horn-backed bow|knife with a carved tusk hilt|thick reindeer coat|reindeer coat|coat sewn with bone plates',
nehkat: 'whalebone club; spear; bone dagger|cedar bow|club carved with the house crest|bark armour|hide shirt|bark armour and a carved helmet',
goblin: 'fish spear; sling; weighted net|small bow|good iron knife|eel-skin vest|eel-skin vest|eel-skin coat with shell plates',
gnome: 'long wrench; hammer|small spring-bow|clever folding knife|leather apron|leather apron|leather coat with brass plates',
haltami: 'long-hafted axe; tower shield; short sword|heavy bolt-caster|axe inlaid with silver|scale coat and bronze-bound helm|leather coat|full scale and a carved helm',
orc: 'tall shield; thrusting spear; short sword|heavy bow|short sword of old legion bronze|bronze scale coat|thick wool and leather|scale coat and crested helm',
bear: 'bearded axe; two throwing spears; round shield|yew bow|axe with a name and a history|cross-laced leather|bearskin|captured mail shirt',
aretite: 'curved sword; lance; small round shield|horn bow|sword with a silver scabbard|thick felt coat|felt coat|scale coat edged with fur',
arune: 'broad spear; iron-bossed shield; long knife|yew bow|iron sword inlaid with silver|leather coat|hooded cloak|iron helm and mail shirt',
ilmaqi: 'slim spear; curved knife; small dark shield|long dark bow|narrow sword engraved with stars|dark quilted coat|dark quilted coat|blackened scale under a robe',
starchild: 'long spear; hide shield; throwing stick|long horn bow|spear with a burnt-gold collar|none|none|collar and belt of thick hide',
qaryami: 'spear; sling; curved sea-knife|short bow|bronze sword gone green, very old|oiled wool coat|oiled wool coat|fish-leather coat with bronze discs',
raven: 'club; broad spear; copper dagger; tall hide shield|cedar bow|copper dagger with a carved pommel|collar of whale hide|hide shirt|whale-hide collar and a carved helm',
whalebone: 'harpoon; long knife; hide shield|short horn bow|long knife hilted in kin-bone|sealskin coat|sealskin coat|walrus-hide coat',
sallutu: 'three-tined eel-spear; sling; long knife|bog-oak bow|old bronze sword, long in the peat|eel-skin coat|nettle-cloth coat|dark bronze scales on eel-skin',
savari: 'long lance; short iron sword; light axe; two javelins|short horn bow|short sword with a gold hilt|iron scale coat washed with gold|thick felt coat|gilded scale coat and a tall gilded helm',
sartava: 'long straight sword; spear; round shield; whip|horn bow|straight sword in a silver-plated sheath|lamellar coat|padded cotton coat|lamellar coat under silk',
tengrut: 'long spear, one of ten thousand alike; short straight sword; square shield|crossbow|straight sword with a plain black sheath|coat of lacquered leather plates|padded blue coat|black lacquered armour, laced in red',
garpa: 'short lance; broad straight sword; light axe; sling|short horn bow|old riding sword with the gold picked off the hilt|iron scale coat, scraped bare of its gilding|thick goatskin coat|iron scale coat under white wool',
tsenra: 'long spear; broad straight sword; round cane shield; sling|long bow of yak horn|straight sword with amber in the hilt|lamellar coat, rust-proofed with butter|thick wool coat|lamellar coat and a plumed iron helm',
pelgasian: 'fish-spear; diving knife; sling|sling|knife with a kerinth blade|none|none|scraps of shell-metal scale'
};
var S = { baltan: 'svir', mugard: 'izen', muskman: 'gani', gaxarak: 'izen', losorr: 'izen', hillset: 'hill', coast: 'nashwa', desert: 'nashwa', marsati: 'horse', qadan: 'horse', riatherni: 'nashwa', muravit: 'oremi', ismaven: 'imanen', sushani: 'imanen', hollowborn: 'pelgasian', exile: 'elatu', esha: 'elatu', holdfolk: 'coastfolk', namgul: 'tameri', sehti: 'tameri', hetmi: 'tameri', sahri: 'coastfolk', meng: 'yavanan', byagri: 'goblin', monkey: 'goblin', rgoblin: 'goblin', dreamer: 'goblin', sayis: 'goblin', portelf: 'yavanan', odwarf: 'haltami', anzani: 'haltami', uruda: 'haltami', northorc: 'orc', freeorc: 'orc', legionorc: 'orc', tiyessari: 'aretite', ascetic: 'aretite', reef: 'pelgasian', glassg: 'pelgasian', lumar: 'svir', mezhat: 'svir', arvaq: 'kulmat', jangota: 'kulmat', jangwarm: 'kulmat', siren: 'raven', owl: 'raven', quarry: 'baju', shellborn: 'baju', nightbaju: 'baju', elephant: 'baju', tanrong: 'baju', grang: 'baju' };
window.NPC_ARMS = function (id) { return (A[id] || A[S[id]]).split('|').map(function (x) { return x.split('; '); }); };
window.NPC_ARMS.has = function (id) { return !!(A[id] || A[S[id]]); };
/* The broad options for each land: whom you meet on the road, under arms, and at sea.
   road and sea: outsiders and their weights beside the land's own people. at: how often a soldier's post is a fort. */
window.NPC_LANDS = {
'the-heartland': { road: 'oremi:4 svir:3 yavanan:2 nashwa:1 izen:1 odwarf:2 muravit:1 sartava:.5', hired: 'svir:4 freeorc:1 hill:1', sea: 'oremi:6 yavanan:4 portelf:1' },
'the-sea-cities': { road: 'yavanan:4 oremi:4 nashwa:2 ilmaqi:1 izen:2 odwarf:1 sartava:1', hired: 'svir:3 freeorc:2 izen:1', sea: 'oremi:5 yavanan:5 portelf:1 meng:1' },
'the-towerlands': { road: 'nashwa:3 oremi:3 yavanan:2 gnome:1 ilmaqi:1 freeorc:1 sartava:1', hired: 'freeorc:3 nashwa:3 svir:1', sea: 'coast:4 imanen:3 yavanan:3 portelf:2' },
'the-oaklands': { road: 'oremi:3 izen:3 yavanan:1 halfling:1 hill:1 svir:1 sartava:1', hired: 'svir:2 oremi:1 hill:2', sea: 'izen:5 gaxarak:4 yavanan:3 oremi:1 mugard:1' },
'the-wolfmarch': { road: 'svir:4 oremi:3 yavanan:2 northorc:1 gani:1 rgoblin:1', hired: 'northorc:3 svir:4 hillset:1', sea: 'yavanan:5 svir:4 oremi:2' },
'the-thunder-hills': { road: 'svir:4 oremi:2 anzani:1 arune:1 lumar:1 mezhat:1', hired: 'svir:3 hill:3 aretite:1', sea: 'svir:6 arune:2 lumar:2 mezhat:2 yavanan:1' },
'the-hungering-white': { road: 'svir:4 lumar:3 kulmat:2', hired: 'svir:3', sea: 'kulmat:3 lumar:4 svir:3 arvaq:2 yavanan:1' },
'the-pilgrim-coast': { road: 'tameri:3 nashwa:3 oremi:2 elatu:2 ilmaqi:1 imanen:1 vamani:1', hired: 'aretite:3 freeorc:2 nashwa:2', sea: 'tameri:3 oremi:3 yavanan:3 ilmaqi:2 coast:2' },
'the-lands-under-the-sun': { road: 'elatu:4 tameri:3 nashwa:1 yavanan:1 aretite:1', hired: 'aretite:2 freeorc:1 coastfolk:1', sea: 'elatu:3 sahri:3 whalebone:2 yavanan:2 tameri:2' },
'the-wyrm-sea': { road: 'nashwa:3 yavanan:2 namgul:2 elatu:1', hired: 'freeorc:3 nashwa:2 yavanan:1', sea: 'yavanan:4 nashwa:4 namgul:2' },
'the-red-desert': { road: 'desert:3 nashwa:3 yavanan:2 oremi:1 riatherni:2 vamani:1', hired: 'freeorc:4 horse:2 riatherni:1', sea: 'coast:4 yavanan:4 riatherni:3 oremi:2 portelf:1' },
'the-coils': { road: 'baju:5 yavanan:4 nashwa:1 oremi:1', hired: 'yavanan:3 freeorc:1', sea: 'yavanan:6 shellborn:4 baju:2 meng:1' },
'the-wildering': { road: 'yavanan:6 baju:2 byagri:1 oremi:1 rgoblin:1', hired: 'yavanan:3 svir:2 freeorc:1', sea: 'yavanan:9 meng:3 baju:1' },
'the-gilding': { road: 'sartava:6 savari:2 yavanan:2 vamani:2 tengrut:1 garpa:1', hired: 'savari:6 yavanan:1 freeorc:1', sea: 'yavanan:6 sartava:3 tengrut:2' }
};
})();
