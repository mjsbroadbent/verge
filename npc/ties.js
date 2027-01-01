/* Ties between two people of a group. [kind, weight, where, test(a, b), what a's card says, what b's card says].
   where: p people of one place, t travellers, s soldiers, m sailors. On b's card "=" is the same line the other way round, and null means b doesn't know.
   {o} the other's name, {ohe} {ohim} {ohis} the other; {he} {him} {his} {himself} the one whose card it is; {m} a sum of money.
   kinds: blood and wed (one of each to a person), love, work, debt, bad, good, secret. */
(function () {
'use strict';
function grown(a, b) { return a.age >= 18 && b.age >= 18; }
function free(a, b) { return grown(a, b) && !a.bound && !b.bound; }
function paid(a, b) { return free(a, b) && !a.tribe; }
function kin(a, b) { return a.id === b.id && !a.made && a.bound === b.bound && (!a.sn || !b.sn || a.sn === b.sn); }
function near(a, b, n) { return Math.abs(a.age - b.age) <= n * (a.long && b.long ? 3 : 1); }
function elder(a, b, lo, hi) { var d = a.age - b.age; return d >= lo && d <= hi * (a.long ? 3 : 1); }
function parent(a, b) { return kin(a, b) && elder(a, b, 18, a.f ? 40 : 48) && !/^(whore|acolyte)$/.test(a.role) && a.id !== 'qaryami'; }
function bare(a) { return a.f && a.id === 'savari' && (a.cat === 'guard' || a.age < 21); }  // a married Savari woman doesn't fight in the line
function couple(a, b) { return a.id !== 'tanrong' && b.id !== 'tanrong' && !bare(a) && !bare(b) && a.f !== b.f && a.age >= 20 && b.age >= 20 && near(a, b, 12) && !a.made && !b.made && a.bound === b.bound && a.cat !== 'faith' && b.cat !== 'faith' && !/^(widow|whore)$/.test(a.role) && !/^(widow|whore)$/.test(b.role); }
function hearts(a, b) { return a.f !== b.f && a.age >= 20 && b.age >= 20 && near(a, b, 14) && !a.made && !b.made && !a.bound && !b.bound; }
function is(x, c) { return c.split(' ').indexOf(x.cat) >= 0; }
function rol(x, c) { return c.split(' ').indexOf(x.role) >= 0; }
function kid(x) { return x.age < 18; }
function and(f, g) { return function (a, b) { return f(a, b) && g(a, b); }; }
function all() { return true; }

window.NPC_TIES = [
// ---------- family ----------
['blood', 9, 'p', function (a, b) { return parent(a, b) && kid(b) && !a.f; }, 'Father of {o}, and worries about {ohim}.', '{o} is {his} father.'],
['blood', 9, 'p', function (a, b) { return parent(a, b) && kid(b) && a.f; }, 'Mother of {o}, and rarely lets {ohim} out of earshot.', '{o} is {his} mother.'],
['blood', 5, 'p', function (a, b) { return parent(a, b) && !kid(b) && !a.f; }, 'Father of {o}, and thinks {ohe} could have done better.', '{o} is {his} father. They eat together most evenings.'],
['blood', 5, 'p', function (a, b) { return parent(a, b) && !kid(b) && a.f; }, 'Mother of {o}, and proud of {ohim} to anyone who will listen.', '{o} is {his} mother, and still tells {him} what to wear.'],
['blood', 1, 'tsm', function (a, b) { return parent(a, b) && !kid(b) && !a.f; }, 'Father of {o}, who left home after a quarrel.', '{o} is {his} father. They have not met in years.'],
['blood', 3, 'p', function (a, b) { return kin(a, b) && grown(a, b) && near(a, b, 12) && !a.f && !b.f; }, 'Brother of {o}. They look nothing alike.', '='],
['blood', 3, 'p', function (a, b) { return kin(a, b) && grown(a, b) && near(a, b, 12) && a.f && b.f; }, 'Sister of {o}. They share a house and most of their clothes.', '='],
['blood', 3, 'p', function (a, b) { return kin(a, b) && grown(a, b) && near(a, b, 12) && !a.f && b.f; }, '{o} is {his} sister, and the only person {he} listens to.', '{o} is {his} brother. {He} has got {ohim} out of trouble twice.'],
['blood', 1.5, 'tsm', function (a, b) { return kin(a, b) && grown(a, b) && near(a, b, 12); }, 'Grew up in the same house as {o}, a cousin.', '='],
['blood', 2, 'p', function (a, b) { return kin(a, b) && grown(a, b) && near(a, b, 12) && !a.bound; }, 'Will not share a table with {o}, a cousin, since their grandfather\u2019s land was divided.', 'Got the better half of the family land. {o}, a cousin, has not forgiven it.'],
['blood', 5, 'p', function (a, b) { return kin(a, b) && kid(b) && elder(a, b, 12, 40) && a.age > 19; }, 'Has raised {o}, a dead sister\u2019s child, for some years.', 'An orphan, brought up by {o}.'],
['blood', 5, 'p', function (a, b) { return kin(a, b) && kid(b) && elder(a, b, 38, 65); }, 'Grandparent of {o}, and spoils {ohim}.', '{o} is {his} favourite grandparent.'],
['blood', 6, 'p', function (a, b) { return kin(a, b) && kid(a) && kid(b) && elder(a, b, 0, 6); }, 'Minds {o}, who is family, and would rather not.', 'Follows {o}, who is family, everywhere.'],
['blood', 2, 'psm', function (a, b) { return free(a, b) && a.id === b.id && near(a, b, 20) && !a.f && !a.made; }, 'Married a sister of {o}, who thinks she could have done better.', '{o} married {his} sister. {He} is polite about it.'],
['wed', 7, 'p', function (a, b) { return couple(a, b) && a.id === b.id; }, 'Married to {o}, happily enough.', '='],
['wed', 4, 'p', function (a, b) { return couple(a, b) && a.id === b.id; }, 'Married to {o}. They are not speaking this week.', '='],
['wed', 2, 'p', function (a, b) { return couple(a, b) && a.id !== b.id && !a.bound; }, 'Married to {o}, against the wishes of both families.', '='],
['wed', 2, 'p', function (a, b) { return couple(a, b) && !a.bound && a.age < 34; }, 'Promised to {o}. The wedding has been put off twice.', 'Promised to {o}, and in no hurry.'],
['wed', 1, 'tsm', function (a, b) { return couple(a, b) && !a.bound && a.id === b.id; }, 'Was married to {o} until {ohe} walked out.', 'Walked out on a marriage to {o}, and does not regret it.'],

// ---------- love ----------
['love', 2, 'p', hearts, 'In love with {o}, and has told everyone but {ohim}.', 'Has no idea what to do about {o}, who blushes.'],
['love', 1.5, 'p', hearts, 'Meets {o} after dark. It would cause trouble if it came out.', '='],
['love', 1.2, 'p', function (a, b) { return hearts(a, b) && !a.tribe; }, 'Asked {o} to marry {him} last year, and was refused.', 'Turned down an offer of marriage from {o}.'],
['love', 1, 'tsm', hearts, 'Spent one good summer with {o}, and still asks after {ohim}.', 'Remembers {o} fondly, when reminded.'],
['love', .8, 'psm', function (a, b) { return grown(a, b) && a.f === b.f && near(a, b, 15) && !a.bound && !b.bound && !a.made && !b.made && a.age >= 20 && b.age >= 20; }, 'Shares a bed with {o}. Most people know, and nobody mentions it.', '='],

// ---------- work ----------
['work', 6, 'p', function (a, b) { return b.bound && !a.bound && b.id !== 'tengrut' && a.id !== 'tengrut' && a.rank >= 2 && a.age > 24; }, 'Owns {o}, and thinks {himself} a kind master.', 'Belongs to {o}, and is planning to change that.'],
['work', 4, 'p', function (a, b) { return b.bound && !a.bound && b.id !== 'tengrut' && a.id !== 'tengrut' && a.rank === 1 && a.age > 24; }, 'Hires {o} from {ohis} owner by the season.', 'Hired out to {o}, who is easier than the owner.'],
['work', 4, 'p', function (a, b) { return a.bound && b.bound && grown(a, b); }, 'Plans to run with {o} before winter.', 'Has been asked by {o} to run, and has not answered.'],
['work', 5, 'p', function (a, b) { return kid(b) && !a.bound && !b.bound && is(a, 'craft trade inn') && a.role !== 'whore'; }, 'Pays {o} to run errands and sweep up.', 'Runs errands for {o}, for supper and a coin or two.'],
['work', 9, 'p', function (a, b) { return b.role === 'apprentice' && !b.bound && a.cat === 'craft' && !a.bound && a.age > 26; }, 'Took on {o} as an apprentice, and has hopes of {ohim}.', 'Bound to {o} as an apprentice for two more years.'],
['work', 4, 'p', function (a, b) { return paid(a, b) && a.rank >= 2 && b.rank < 2 && is(b, 'land house craft inn poor'); }, 'Has {o} do odd jobs, and pays late.', 'Does odd jobs for {o}, who pays late.'],
['work', 3, 'p', function (a, b) { return paid(a, b) && is(a, 'land') && is(b, 'trade inn craft'); }, 'Sells most of what {he} brings in to {o}.', 'Buys from {o}, and grumbles about the price.'],
['work', 3, 'p', function (a, b) { return paid(a, b) && is(a, 'trade craft inn') && is(b, 'trade craft inn'); }, 'Went into business with {o} this year. The money is running short.', 'Went into business with {o} this year, and is certain it will come right.'],
['work', 4, 'p', function (a, b) { return grown(a, b) && a.cat === b.cat && is(a, 'land craft house sea') && a.role === b.role; }, 'Works beside {o} most days.', '='],
['work', 3, 'p', function (a, b) { return grown(a, b) && !a.bound && is(a, 'guard') && is(b, 'guard') && a.rank <= b.rank; }, 'Stands watch with {o}, and does most of {ohis} share.', 'Stands watch with {o}, and sleeps through half of it.'],
['work', 5, 'psm', function (a, b) { return rol(a, 'sergeant officer') && rol(b, 'recruit guard archer'); }, 'Means to make a soldier of {o}, whatever it takes.', 'Singled out by {o} for every dirty job.'],
['work', 5, 'p', function (a, b) { return paid(a, b) && is(a, 'poor') && is(b, 'guard') && rol(a, 'thief burglar smuggler gangr'); }, 'Pays {o} to look the other way.', 'Takes money from {o} to look the other way.'],
['work', 4, 'p', function (a, b) { return paid(a, b) && rol(a, 'thief burglar smuggler') && is(b, 'trade inn'); }, 'Sells stolen goods through {o}.', 'Buys from {o}, and never asks where it came from.'],
['work', 3, 'p', function (a, b) { return grown(a, b) && a.cat === 'faith' && b.cat !== 'faith' && b.age < 60 && !b.bound; }, 'Is trying to get {o} to pray more often.', 'Hides from {o}, who wants {him} to pray more often.'],
['work', 4, 'p', function (a, b) { return grown(a, b) && rol(a, 'healer midwife apoth') && !b.bound; }, 'Treats {o} for an old complaint, and keeps quiet about it.', 'Under the care of {o} for something {he} won\u2019t discuss.'],
['work', 4, 'p', function (a, b) { return paid(a, b) && b.cat === 'inn' && rol(b, 'innkeep tapster cookshop') && a.age > 20; }, 'Eats and drinks at {o}\u2019s, always at the same table.', 'Keeps a table for {o}, and hears all {ohis} news.'],
['work', 3, 'p', function (a, b) { return paid(a, b) && a.cat === 'hall' && b.cat !== 'hall'; }, 'Has {o} report what people are saying.', 'Tells {o} what people are saying, and leaves some of it out.'],
['work', 4, 'p', function (a, b) { return free(a, b) && a.cat === 'road' && is(b, 'inn house land craft'); }, 'Is lodging with {o}.', 'Has taken in {o} as a lodger.'],

// ---------- debts ----------
['debt', 3, 'ptsm', function (a, b) { return paid(a, b) && a.rank < 3 && b.rank >= a.rank; }, 'Owes {o} {m}, and avoids {ohim}.', 'Is owed {m} by {o}, and has started asking around.'],
['debt', 2, 'ptsm', function (a, b) { return paid(a, b) && b.rank <= a.rank; }, 'Lost {m} to {o} at dice, and says {ohe} cheated.', 'Won {m} from {o} at dice. The dice were crooked.'],
['debt', 2, 'm', free, 'Owes {his} life to {o}, who pulled {him} out of deep water.', 'Once pulled {o} out of deep water, and brings it up often.'],
['debt', 1.5, 'psm', free, 'Lent {o} a good knife and wants it back.', 'Lost a knife that belongs to {o}, and hasn\u2019t said so.'],
['debt', 2, 'p', function (a, b) { return free(a, b) && a.tribe; }, 'Promised {o} a share of the next kill, and has not paid it.', 'Is waiting for a share of meat {o} promised.'],
['debt', 1.5, 'p', function (a, b) { return paid(a, b) && a.rank >= 1 && b.rank < 2; }, 'Paid a fine for {o}, and has not said what {he} wants for it.', 'Was spared a flogging when {o} paid the fine.'],
['debt', 1, 'ts', function (a, b) { return free(a, b); }, 'Carried {o} for a day with a broken leg.', 'Limps in cold weather. {o} carried {him} to safety when the leg was broken.'],

['debt', 1.5, 'pts', free, 'Hid from a mob in {o}\u2019s house for two nights.', 'Hid {o} from a mob for two nights, and would like it remembered.'],
['debt', 1.5, 'pts', free, 'Owes {his} life to {o}, who dragged {him} out of a burning barn.', 'Has scarred arms from dragging {o} out of a burning barn.'],
['debt', 1.5, 'ptsm', paid, 'Told a magistrate that {o} was elsewhere on a certain night. It was a lie.', 'Walks free because {o} lied for {him}.'],
['debt', 1.2, 'ptsm', free, 'Gave {o} {his} word on something, and now regrets it.', 'Is holding {o} to a promise.'],
['debt', 1.2, 'ptsm', function (a, b) { return paid(a, b) && a.rank >= b.rank; }, 'Bought a sick animal from {o}, and wants the money back.', 'Sold {o} a sick animal, and says it was well when it left.'],
['debt', 1.2, 'ptsm', free, 'Nursed {o} through a fever.', 'Was nursed through a fever by {o}, and talked while it lasted.'],

// ---------- bad blood ----------
['bad', 1.5, 'ptsm', free, 'Made a joke about {o} that everyone still repeats.', 'Has not forgiven {o} for a joke.'],
['bad', 1.5, 'ptsm', grown, 'Does not trust {o}, and can\u2019t say why.', 'Goes out of {his} way to be pleasant to {o}, and it isn\u2019t working.'],
['bad', 1.2, 'ptsm', free, 'Backs down whenever {o} raises {ohis} voice.', 'Bullies {o}, mostly from habit.'],
['bad', 1.2, 'ptsm', function (a, b) { return free(a, b) && near(a, b, 12); }, 'Has to do everything better than {o}.', 'Finds it easy to make {o} lose {ohis} temper.'],
['bad', 1, 'ptsm', function (a, b) { return free(a, b) && a.id !== b.id; }, 'Insulted {o}\u2019s people once, drunk, and never apologised.', 'Heard what {o} said about {his} people.'],
['bad', 1, 'psm', free, 'Beat {o} at wrestling in front of a crowd.', 'Lost to {o} at wrestling, and wants another match.'],
['bad', 2, 'ptsm', free, 'Broke {o}\u2019s nose in a brawl, and would do it again.', 'Had {his} nose broken by {o}, and is waiting for a chance.'],
['bad', 2, 'p', function (a, b) { return free(a, b) && !is(a, 'child') && a.cat === b.cat && is(a, 'craft trade inn'); }, 'Says {o} sells rubbish, and says it loudly.', 'Has lost customers to things {o} says.'],
['bad', 2, 'p', function (a, b) { return free(a, b) && is(a, 'land') && is(b, 'land'); }, 'In a long dispute with {o} over a strip of ground.', '='],
['bad', 1.5, 'p', grown, 'Blames {o} for a fire that nobody was ever punished for.', 'Is blamed by {o} for a fire, and did not start it.'],
['bad', 1.5, 'p', function (a, b) { return free(a, b) && !a.tribe; }, 'Gave evidence against {o} in a court case.', 'Lost a court case on the word of {o}.'],
['bad', 1.2, 'tsm', free, 'Was left behind by {o} when things went badly.', 'Ran and left {o} behind, and has never told it straight.'],
['bad', 1.2, 'sm', free, 'Fought on the other side from {o} once. Neither has raised it.', '='],
['bad', 1.5, 'ptsm', function (a, b) { return free(a, b) && !a.tribe; }, 'Is sure {o} stole a purse from {him}. {He} can\u2019t prove it.', 'Suspected by {o} of stealing a purse, and rather enjoys it.'],
['bad', 1.2, 'p', function (a, b) { return grown(a, b) && !a.tribe && a.rank < b.rank && b.rank >= 2; }, 'Spits when {o} walks past.', 'Would like to know why {o} hates {him}.'],
['bad', 2.5, 'p', function (a, b) { return kid(a) && !kid(b) && !b.bound; }, 'Steals fruit from {o}, and has nearly been caught.', 'Is lying in wait for whoever steals the fruit. It is {o}.'],
['bad', 1, 'p', function (a, b) { return grown(a, b) && near(a, b, 14); }, 'Used to be close to {o}. They fell out over a dog.', '='],

// ---------- good company ----------
['good', 2, 'ptsm', function (a, b) { return grown(a, b) && a.age > 26 && b.age > 26 && near(a, b, 15); }, 'An old friend of {o}. They argue about everything.', '='],
['good', 1.5, 'tsm', function (a, b) { return free(a, b) && a.age > 26 && b.age > 26; }, 'Served in the same company as {o} years ago.', '='],
['good', 2, 't', free, 'Has walked with {o} for the last few days, for safety.', '='],
['good', 1.5, 't', free, 'Is following {o} without wanting to be seen.', 'Has noticed {o} behind {him} three days running.'],
['good', 2, 'm', free, 'Sailed with {o} on another ship, before it was lost.', '='],
['good', 1.5, 'm', function (a, b) { return free(a, b) && a.age > b.age + 8; }, 'Taught {o} the ropes, and takes credit for {ohim}.', 'Learned the work from {o}, and does it better now.'],
['good', 1.5, 's', function (a, b) { return free(a, b); }, 'Took a wound meant for {o}.', 'Is alive because {o} stepped in front of a spear.'],
['good', 2, 'p', function (a, b) { return grown(a, b) && a.age > b.age + 20; }, 'Gives {o} advice {ohe} did not ask for.', 'Gets a good deal of advice from {o}, and has started to need it.'],
['good', 1.5, 'p', grown, 'Goes drinking with {o} when the work is done.', '='],
['good', 1.5, 'p', function (a, b) { return grown(a, b) && a.id !== b.id; }, 'Is teaching {o} to swear in {his} own language.', 'Is learning to swear from {o}.'],
['good', 3, 'p', function (a, b) { return kid(a) && !kid(b) && is(b, 'guard road sea') && !b.bound; }, 'Wants to grow up to be {o}.', 'Is followed about by {o}, and shows off a little for it.'],
['good', 4, 'p', function (a, b) { return kid(a) && kid(b); }, 'Has a hiding place with {o}, and both have sworn not to tell.', '='],
['good', 2, 'p', function (a, b) { return grown(a, b) && a.age > 55 && b.age < 45; }, 'Would go hungry some weeks if {o} did not bring food.', 'Takes food to {o}, and says it was left over.'],

['good', 1.5, 'ptsm', grown, 'Tells {o} things {he} tells nobody else.', 'Knows more about {o} than {he} wants to.'],
['good', 1.5, 'ptsm', function (a, b) { return grown(a, b) && a.age < b.age - 12; }, 'Copies the way {o} talks.', 'Has noticed {o} copying {him}, and is flattered.'],
['good', 1.5, 'ptsm', free, 'Plays dice with {o} most nights, for buttons.', '='],
['good', 1.2, 'ptsm', free, 'Has a plan to get rich, and {o} is part of it.', 'Has heard {o} explain a plan to get rich, and is tempted.'],
['good', 1.2, 'pts', free, 'Hunts with {o}. They are good at it.', '='],
['good', 1.2, 'ptsm', grown, 'Sings with {o} when there is drink about.', '='],
['good', 1.2, 'p', grown, 'Laughs at everything {o} says.', 'Says things to make {o} laugh.'],
['good', 1.2, 'p', grown, 'Asks {o} before deciding anything important.', 'Is asked for advice by {o}, and makes most of it up.'],
['good', 1.2, 'ptsm', grown, 'Comes from the next village to {o}, and knows the same gossip.', '='],

// ---------- what the other doesn't know ----------
['secret', .8, 'ptsm', paid, 'Opened a letter meant for {o}, and burned it.', null],
['secret', .8, 'ptsm', grown, 'Dreamed that {o} drowned, and has told {ohim} nothing.', null],
['secret', .8, 'ptsm', paid, 'Was offered money to keep an eye on {o}, and took it.', null],
['secret', .8, 'p', function (a, b) { return paid(a, b) && is(a, 'trade inn'); }, 'Waters down what {he} sells to {o}.', null],
['secret', 1, 'p', function (a, b) { return grown(a, b) && !a.tribe && a.rank < 2 && b.rank >= 2; }, 'Is selling what {he} knows about {o} to a rival.', null],
['secret', 1, 'ptsm', function (a, b) { return free(a, b) && a.age > 30; }, 'Knew {o} under another name, and is waiting for the right time to say so.', null],
['secret', .8, 'p', function (a, b) { return a.id === b.id && elder(a, b, 20, 40) && !a.f && !a.made && grown(a, b) && !a.bound; }, 'Believes {o} is his child, and has never told {ohim}.', null],
['secret', 1, 'ptsm', free, 'Found something {o} lost, and is keeping it.', null],
['secret', .8, 'p', function (a, b) { return grown(a, b) && !b.bound; }, 'Saw {o} burying something at night.', null],
['secret', .8, 'ptsm', free, 'Knows who killed a friend of {o}, and is afraid to say.', null],
['secret', .8, 'p', function (a, b) { return hearts(a, b); }, 'Leaves small gifts for {o}, who thinks they come from someone else.', null]
];
})();
