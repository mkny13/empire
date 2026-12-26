# Empire design doc

Empire is a phone-only, single-player strategy game in the Civilization tradition. You set direction, and mayors, generals and scouts carry it out. You can step in close whenever you want.

This is the reference for anyone building Empire. It describes the version in this repository as of December 25, 2026. Only the sections named “Full game” and “Roadmap” describe things not built yet. If the game and this document disagree, one of them has a bug.

## Decisions

The owner made these choices between December 23 and 25, 2026. Build to them, and ask before changing one.

| Question | Decision | In the game today |
| --- | --- | --- |
| Should commanding a battle beat the quick roll? | The base odds are the same. A smart player can make better decisions within them | Built |
| How well should the realm run if you do nothing? | Balanced, shading toward well, and depending on difficulty | Built: a council steers when you don’t |
| Should peace have a second way to win? | Yes. Four peaceful ambitions: leadership, trade, culture and a long peace | Built |
| How big should the game grow? | Bigger, and then bigger again | Yes: the large real map is 100 by 106 tiles, with nine rivals and about 65 independent peoples. Large random land is 26 by 34, with up to seven |

| Other questions | Decision | In the game today |
| --- | --- | --- |
| What stays in the player’s hands? | Grand strategy, with deep delegation. Detail is fractal: close up when small or at war, zoomed out otherwise | Built |
| What is Freeciv for? | A foundation to build on. Some simplification is expected | Built |
| Who is it for? | Private, solo play on a phone. Public code and ideas from any game may be used | Built |
| Are typing and Claude needed? | No. The game works fully without either | Built |
| Which ideas from newer games? | All seven: towns, improvements tied to growth, generals with promotions, influence, battles that unfold, a 30-turn game, and calling a decided game | Built |
| Where do names come from? | Real history. Never invent them | Built |
| Different nations, a real map, or one era? | Options for all three | Built |
| Who can you play in the full game? | A deep roster of countries and rulers | First draft below |
| How do nations differ? | Some differences belong to the country, others change with the ruler | Designed below |
| When does the ruler change? | With each age | Designed below |
| What is a city for? | Nobody chooses. It follows from circumstances, geography and how the place develops | Built |
| Must you declare war to attack? | No. Surprise attacks are possible; declaring war is a diplomatic tool | Built |
| Can goals be combined? | Yes. Several target victories at once, and two priorities blended | Built |
| How fine is the real map? | Fine enough that Rome is one city in Italy | Built |
| How should a long game begin? | Slowly, with quiet stretches of building and gathering, one scout, and one company on foot or horse | Built |
| Where does the player see the state of the realm? | Influence always in view, and a page each for economy, government, culture, and diplomacy and spies | Built |

## Design pillars

A feature belongs in Empire only if it fits all five.

1. **Grand strategy, carried out by people.** You give a goal and a temperament. Named mayors, generals and scouts work out the moves and explain themselves.
2. **Fewer controls, not fewer rules.** Terrain, troop pay, research, diplomacy and siege all exist underneath. The phone shows the decision, not the bookkeeping.
3. **Detail follows attention.** One early city is run by hand. A large realm runs itself. A war can be fought company by company or left to the general.
4. **Buttons are enough.** Every order and every negotiation works by tapping. Typed orders and Claude are extras.
5. **Rivals play by your rules.** They use the same mayors and generals as you. Difficulty only changes what they earn.

## Three zoom levels

The same game runs at every level. Zooming in changes who makes the decision, not the rules.

*Diagram: You can step into a city or a battle, or leave either alone (zoom levels · empire, city, battlefield)*

Empire · You set priorities, objectives, research and treaties · Mayors, generals, scouts and scholars do the rest\
tap a city or town\
choose to command a battle\
City · You pick buildings and worked land · Left alone, the mayor decides\
Battlefield · You move companies or pick a plan · Left alone, the general fights it

- **Early game:** with one city, the mayor asks you what to build after every project, for up to 25 turns.
- **Later:** mayors stop asking, except in cities you mark to run by hand.
- **On the map:** pinching or zooming in shows troops, workers and townsfolk as individual figures.

## Starting a game

| Choice | Options |
| --- | --- |
| When | Mixed, about 210 BC, about 1190, or about 1590. A dated era keeps everyone within roughly one lifetime |
| Who | Your nation, how many rivals, and each rival by name or “Surprise me”. The real maps start with as many as fit, up to nine. Large random land has up to seven, five to start with, and small random land up to four, three to start with |
| Where | Random land or a real map of Europe and the Mediterranean, each in two sizes. Large random land is the first choice |
| How long | 250 turns to start with, or 150, 400, or a quick 70. A 70-turn game has three ages, the longer ones five |
| Against | Gentle, Fair or Hard. Rivals earn less, the same or more |

The nations in each era:

| Era | Traders | Warriors |
| --- | --- | --- |
| About 210 BC | Carthage (Hanno the Great), Ptolemaic Egypt (Ptolemy IV), Pergamon (Attalus I) | Rome (Fabius Maximus), Macedon (Philip V), Numidia (Masinissa), Seleucid Empire (Antiochus III) |
| About 1190 | France (Philip Augustus), Byzantium (Isaac II Angelos), Castile (Alfonso VIII), Hungary (Béla III) | England (Richard I), Holy Roman Empire (Frederick Barbarossa), Ayyubids (Saladin), Almohads (Yaqub al-Mansur), Denmark (Canute VI) |
| About 1590 | England (Elizabeth I), Spain (Philip II), Poland-Lithuania (Sigismund III), Sweden (John III), Denmark (Christian IV), Venice (Pasquale Cicogna) | France (Henry IV), Ottomans (Murad III), Morocco (Ahmad al-Mansur), Russia (Boris Godunov) |
| Mixed | Everyone above, with Carthage’s people drawn from several generations | The same, with Rome under Julius Caesar and Macedon under Philip II |

- **Temperament matters.** An even mix of traders and warriors makes the most even game, so “Surprise me” alternates them. Two traders alone are much easier. On the real map, the first two are picked from your nearest neighbours.
- **One nation per place.** Two nations that held the same capital cannot meet, such as Byzantium and the Ottomans.
- **The real map** is 100 by 106 tiles of about 33 km each in its large size and 74 by 78 tiles of about 45 km in the other. People move and see further on both. Nations start at their real capitals, and new towns take the name of the nearest real city still free. The straits at Dover, Gibraltar, Messina and the Bosporus can be walked across, so nobody is cut off.
- **Random land** is 26 by 34 tiles in its large size and 15 by 20 in the small one. Starts on the large one are at least 7 to 12 steps apart, depending on how many nations play.
- **You begin with one city, one scout and one company.** Peoples known above all for their cavalry start with horse instead of foot: Macedon, Numidia, the Ayyubids, the Almohads, Castile, Hungary, the Ottomans, Poland-Lithuania and Morocco. The same goes for every rival.

## A turn, and how a game ends

A turn is a short stack of cards, any orders you want to change, then End turn. A standard game is 150 turns, a long one 250 and an epic 400; a quick game is 70. The ▸▸ button plays on for up to 15 turns and stops for a card, bad news or the end. A 70-turn game can be carried on to 250, even after its last turn, unless a conquest ended it.

1. **Answer the cards.** Each is one question from one person, with two to four buttons.
2. **Change orders if you want.** Standing orders keep running until you replace them.
3. **End the turn.** Your side moves first, then each rival: armies, scouts, settlers, cities, treasury and research.

Skipping a card is allowed. Promotions and policies wait for you. A battle is fought by the general. A rival’s offer lapses, and a scout left without an answer plays it safe, which can still go wrong. The council changes some of this when it is steering.

| Ending | How it happens |
| --- | --- |
| Learning | A nation finishes the last research project: The Scientific Revolution in 70 turns, The Moon Landing in longer games |
| Peaceful ambition | A nation keeps up leadership, trade, culture or a long peace for long enough |
| Conquest | A nation holds every capital, or more than half of them when there are more than three nations. Longer games also ask for half of all cities. You also lose if your last city falls |
| Score | The turns run out; people, cities, buildings, research and land all count |
| Called early | From turn 20, every 10 turns, the council may offer to call a decided game, won or lost |

## The pace of a long game

A game longer than 70 turns opens slowly. There should be stretches where nothing happens but building and gathering, and speed should come from what the realm has built up.

| What | At first | Later |
| --- | --- | --- |
| Growth and building | Cost about twice as much | The extra cost shrinks to nothing over the first 40% of the game |
| Research | The first three projects cost 40%, 60% and 80%, so something arrives early | Listed prices |
| First build | Each capital starts with 14 work already stored | |
| Offers from rivals | Held back for the first tenth of the game. Peace and trade pacts always reach you | At most one every few turns |
| First meetings | Rivals nearby come calling from turn 14. After you know three nations, a meeting is a report, not a question | |
| Wars between nations | None started before turn 30 | Full eagerness by turn 80 |
| Peaceful ambitions | Closed | Countdowns open at 60% of the game |

- **Small news stays small.** Events far from home go to Reports without covering the map.
- **A quiet turn says what is coming:** the next building, project or growth, and in how many turns.
- **Armies are not slowed.** Only growth, building and events are.

Turns with nothing to answer and nothing to read, in games of 250 turns on Fair:

| Turns | Small random land, before | After | Real map, before | After |
| --- | --- | --- | --- | --- |
| 1 to 10 | 29% | 53% | 10% | 55% |
| 11 to 20 | 24% | 49% | 5% | 55% |
| 21 to 40 | 11% | 48% | 1% | 25% |
| 41 to 70 | 7% | 41% | 0% | 20% |
| 71 to 110 | Not compared | Not compared | 0% | 11% |

The real-map figures after the change come from two games. For comparison, 45 turns of Freeciv were played by hand against five computer rivals: about 30 of those turns needed no decision, the second city was a gift found by exploring, and no battle was fought. In logs of three computer-only Freeciv games, 80% to 88% of the first 20 turns under the slower rules held nothing but growth, falling to about 40% by turns 41 to 70. The two counts are not made the same way, so compare the shape, not the numbers.

## Delegation

Orders are standing instructions. Each person reports what they are doing and why, and comes back when a choice is close.

| Who | What you can order | What they work out | When they ask you |
| --- | --- | --- | --- |
| Mayors | One of seven priorities, or two blended, for the realm or one city: balanced, growth, production, science, war, wealth, expand. A city keeps its own order until you lift it | What to build, which land to work, when to send settlers | Builds in hands-on cities |
| Generals, broad | Defend the realm, conquer a nation, raid its farms, or clear the way for settlers by beating unfriendly peoples one by one | Which target first, the route, when to gather or join forces. They look for enemy cities nobody has found yet | Battles, near-miss assaults, promotions |
| Generals, narrow | Take a named city or village, or hold a place on the map | The route and the timing | The same |
| Scouts | Explore anywhere, explore a direction, or watch a rival’s border | Where to look next, sweeping outward from the capital with little backtracking; troop counts at the border | Encounters |
| Settlers | Go to a tile you pick, settle on the spot, or go home | The best land they can reach. If they know of none, they look for up to six turns | Never; they report |
| Scholars | One research goal | The steps to reach it | A new goal when one is done |

**Risk is part of the order.** A careful general wants a 66% chance before attacking, a steady one 52%, a bold one 36%. A careful or daring personality shifts that by 6 or 7 points.

**Two settings control interruptions.** “Only big choices” stops the smaller cards. “Generals handle it” turns battle cards into reports.

### When you give no orders

A council steers from the first turn until you set a priority for the realm. Cities with an order of their own keep it. You can hand control back to it in Court. It reports each thing it does.

- **Direction:** it expands first, arms if an enemy is near or the realm is far weaker than its neighbours, and otherwise favours science.
- **Waiting choices:** promotions and policies are settled after five turns.
- **Plain offers:** peace, or a trade pact with nothing else attached, is accepted instead of lapsing.
- **Gold:** it raises towns to cities and finishes building work, but only after three turns without any order from you.

## The realm at a glance

The top bar shows the turn, gold, influence and research. The Realm button opens four pages, and the game remembers which one you used last. Each shows figures next to the choices that change them.

| Page | What it shows | What you can do there |
| --- | --- | --- |
| Economy | Gold, production, people and science; where gold comes from and goes; key goods; every city’s people, food, production, gold and current work | Set priorities, open a city, raise a town to a city |
| Government | Influence, policies held and coming, how many places the realm can hold with ease, places close to rising, troop pay | Let the council steer or take over, rally the realm, set priorities, choose ambitions |
| Culture | Culture and its sources, every known nation’s total, wonders built, under way and open, what each city is known for | Start a wonder in the city that would finish it soonest, pursue a culture win |
| Diplomacy | Influence, the spymaster, every nation met, independent peoples | Talk, send envoys or agents, end pacts, declare war |

## Cities, towns and growth

A few cities do the building, and towns support them. That keeps a large realm down to a handful of real decisions.

- **Cities** have a mayor and a building queue. Borders start at the tiles around a new town and widen as it grows. Each person works one tile within two steps and eats 2 food a turn.
- **Improvements** come from growth. People improve the land they work, so there are no worker units to manage.
- **Character** develops; nobody picks it. Land, neighbours, buildings, troops raised, trade pacts and the mayor’s priorities each pull a place one way, and the past fades by 6% a turn. From 4 people a city can become known as a city of scholars, an arsenal or a trading city. Its bonus grows with that reputation, and it can change.
- **Towns** are how every new settlement starts. They have no queue and turn their work into gold. Raising one to a city costs 30 gold plus 20 for each city you already have.

Towns develop the same way:

| Town character | What it gives |
| --- | --- |
| Farming | Extra food for the nearest city |
| Mining | Production for the nearest city |
| Market | Half as much gold again |
| Fort | Walls, and troops recover faster there |

Research has 18 projects across three ages, and 15 more across the industrial and modern ages in games longer than 70 turns. Entering each age after the first lets you choose one of three permanent policies. In long games, 15% of any gold above 300 goes to research each turn, at 0.4 science per gold.

## War

### The campaign

War is meant to be a run of quick campaigns, not a slow wave. Armies are groups of companies under a named general. Generals gather at least five companies before a distant assault, join forces when they share a target, and fall back on cities when outnumbered. They earn a promotion after their first, third and fifth wins.

An army on campaign keeps its pace:

- **Speed.** A turn’s march is three steps, or six on the real map, up from two and four. Horse, a swift general, Steam and the Combustion Engine each add more. Land you own costs half as much to cross, and a quarter once you have Railways.
- **Reinforcements travel by themselves.** Up to three companies a turn leave nearby cities for an army on the attack, so it need not walk home.
- **Winning keeps you moving.** An army that wins may act again the same turn. When a city falls to a strong army, weakly held places nearby may open their gates: 35% each, or 60% if a capital fell. A place does this only once.
- **No road is not the end.** If peaceful neighbours block the way, a general crosses their land. That costs 3 trust a turn, or 1 with a trade pact.
- **Crowds are wasteful.** A general can use 16 companies at once in the first age and 4 more in each later age. Any beyond that fight at a quarter of their worth, so two armies on two roads beat one crowd.
- **Overstretch.** Past a size that grows with each age, 12 places on the real map and 8 on random land in the first, conquered places with no troops nearby may rise and return to their founders. A captured city keeps one company as its garrison for eight turns.

The last three apply only to games longer than 70 turns.

**Surprise attacks.** A general can march on a nation you are at peace with. War begins when they cross the border or strike. They fight 20% stronger for three turns, but the victim’s trust falls by 55 instead of 30, and every other nation’s by 20. Declaring war first avoids both extra costs, and pleases anyone already fighting that nation.

When armies meet, a card gives the odds. You can leave the battle to the general, who settles it at once, or command it yourself.

Both start from the odds on the card. Before a commanded battle opens, the game tries it out 70 times and adjusts how hard each side hits. If you then leave it all to the general, you win about as often as the card says. Your own decisions can beat those odds, or fall short of them.

### The battlefield

A commanded battle is fought on a 9 by 11 field over at most 12 rounds. Each side fields up to 12 companies and keeps the rest in reserve.

| Company | Moves | Reach | Role |
| --- | --- | --- | --- |
| Foot | 2 | 1 | Holds the line; braced, it stops horse |
| Archers | 2 | 2 | Shoot over the line; weak up close |
| Horse | 4 | 1 | Hits flanks, archers and siege engines |
| Siege engine | 1 | 3 | Breaks walls |

Five rules add what older Civilization combat lacked:

- **Facing:** a hit from the side does 30% more damage, from the rear 60% more.
- **Nerve:** companies break before they die, and shaken neighbours may follow. They can rally if nobody is on them.
- **Contact:** a company cannot slip past an enemy it is touching.
- **Ground:** hills, woods, marsh, streets and walls all change a fight.
- **Time:** if the attacker has not won by dusk, the defender holds. A city also falls if its keep is taken.

You can order single companies, or pick a plan for everyone else: press forward, strike left, strike right, hold the line, or withdraw. You can hand the rest to the general at any point.

## Diplomacy and influence

Every rival is either a trader or a warrior, and that drives how they bargain and when they fight. In the first set, Carthage, under Hanno the Great, is a cautious trading power that remembers broken promises. Macedon, under Philip II, is a warlike one that respects strength. Cities, generals, city leaders and scouts carry real names too.

- **The table:** gold, gold per turn, influence, research, maps, cities, war on a third nation, trade pacts and peace can all be traded. The Seal button says whether they would agree.
- **Tone:** once a turn with each rival you can be friendly, reason with them, or press them. What works depends on the leader.
- **Trust:** deals raise it. Declaring war lowers it, and breaking an agreement costs trust with the third nation too.
- **Influence** is always shown beside gold. Each turn brings 1, plus 0.75 for each trade pact, 0.25 for each town and each policy, and more from some wonders, the Telegraph and the League of nations. It buys envoys to a rival for 15, envoys to an independent people for 10, a rally for 20 (armies 15% stronger over 6 turns), agents’ missions, and the union of a friendly people. Tapping it shows where it comes from, what each thing costs and how many turns away that is.

## Key goods

In games longer than 70 turns, five goods decide how well an army or an industry works. Whoever controls them can hold others back. Each matters from the project that first needs it, and saltpetre, coal and oil appear on the map only then.

| Good | Needed from | Without it |
| --- | --- | --- |
| Horses | Riding | Horse troops cost 60% more |
| Iron | Ironwork | Ironwork adds 15% to armies instead of 45% |
| Saltpetre | Siegecraft | Powder and Rifled Arms give half their strength |
| Coal | Steam | Steam, Railways, Electricity and factories give about half, and trains are slower |
| Oil | Electricity | The Combustion Engine gives half its strength and no speed, and Flight adds 10% against cities instead of 25% |

- **One source supplies a whole realm.** Land you own around a city is enough; nobody has to work it.
- **Trade fills gaps.** Each source beyond the first supplies one nation with a trade pact and none of its own, starting with those the owner trusts most. The buyer pays the owner 3 gold a turn.
- **Selling can be refused.** You can refuse any nation, at a cost of 10 trust. Rivals refuse those they distrust, and leaders they are not fond of. Talks can put selling back on the table.
- **Sources can be fought over.** Rivals are 60% more eager to attack a nation that holds a good they lack. Settlers favour land near a good their realm lacks.
- **The real map uses real places:** coal in South Wales, the Ruhr and Silesia, oil at Ploiești and in Galicia, saltpetre in La Mancha, Apulia and Egypt. Some regions have little, so much of Italy’s coal has to come from Sardinia or abroad. Random land has at least three sources each of saltpetre, coal and oil.

## Encounters

Scouts meet people as they explore. There are seven kinds, and none returns within the next three meetings. The people named are real ones for the era, and on the real map, the ones who lived nearest.

| Encounter | What can happen |
| --- | --- |
| Families in old ruins | Gold, science, or a new person for your nearest city |
| A toll | Pay for a guide, bluff, or slip away and risk being followed |
| An ambush | Fight and maybe lose the scout, or lose supplies and start again from home |
| A war band for hire | Three companies for 25 gold, or a chance they raid you |
| A village with fever | Help for influence, or take people in and risk the fever |
| An unguarded shrine | A lot of gold and probably a raid, or a little influence |
| Traders | A map of the area, or horses to buy |

A raid arrives three turns after it is provoked, and a black flag shows where. An army within two steps (four on the real map) or city walls stop it. Otherwise the city loses gold, defences and an improvement.

## Independent peoples and the cost of expanding

Most of the real map belongs to someone when a game starts. Between the nations live 50 to 60 independent peoples, such as Samnites, Helvetii and Thracians, each where they lived in that period. Random land has three.

- **They hold land.** Each keeps the ground two steps around its village, or one step on random land. Nobody can settle there while they hold it.
- **They mind new neighbours.** Found a town close by and they say the land is theirs. You can pay, send envoys, or refuse.
- **They raid.** An angry people gathers for three turns, then strikes a town nearby. An army close by, a garrison or walls turn them back. Otherwise you lose gold, fields and people, and a new town may be burned down.
- **You can win them over.** Gifts add 25 goodwill and envoys 20. At 50 goodwill, influence brings them in, and the village becomes your town. While the realm is set to expand, envoys do this on their own.
- **You can beat them.** A general takes the village and makes it a town, which angers other peoples nearby.
- **Rivals face the same.** They win over, conquer and get raided too.

On the real map with more than three nations, every place beyond the fourth also makes research 3.5% dearer and settlers cost 3 more work. Rivals nearby send envoys even if your scouts have missed them. In trial games the first rival was met between turns 4 and 14.

## Peaceful ways to win

A nation can pursue several peaceful ambitions at once, and everyone can see them. Each has its own countdown, which runs while its conditions are met and starts again if one slips. The first to finish wins. Mayors split their effort between them.

| Ambition | Conditions in a full game | Hold for |
| --- | --- | --- |
| Leadership | Trust at 60 or more with every rival, or with 55% of them when there are more than two; 40 influence in hand; no wars | 8 turns |
| Trade | A trade pact with every rival, or 55% of them when there are more than two, and half the world’s gold income. That share falls as nations are added, to 27% among ten | 8 turns |
| Culture | Four wonders, and 75% more culture than any rival | 8 turns |
| Long peace | 25% more people than any rival, and no wars | 20 turns |

In a 70-turn game, countdowns can start from turn 30. In longer games that turn grows with the length, so it is 150 in a game of 250, and hold times grow with its square root, so 8 turns become 15.

- **Your people lean toward it.** Envoys go out on their own for leadership and trade. Mayors favour markets, wonders or granaries.
- **Wonders** are real and one of a kind, from the Great Library to the Taj Mahal. A captured city brings its wonders with it.
- **Culture spreads.** A small, ungarrisoned town may join a neighbour with far greater culture.
- **Rivals can be stopped, and so can you.** Trading nations pursue trade or culture; warriors pursue neither. A card warns you when a rival’s countdown starts. Rivals who don’t trust you may end pacts, send agents or declare war when yours does.

## Agents and sabotage

In games longer than 70 turns, every way of winning can be held back in secret, by you and by rivals alike. A spymaster runs one mission at a time. It costs 20 influence in the first age and 5 more in each later age, and takes three turns.

| Mission | Works against | What it does |
| --- | --- | --- |
| Sabotage research | Learning | Burns 40% of the current project, then halves research for a while |
| Wreck their works | Industry and culture | Ruins a wonder under way, or else idles a source of key goods, or else burns workshops |
| Break up their trade | Trade | Ends one of their pacts, and they earn less for a while |
| Spread a scandal | Culture | They lose 15% of their culture |
| Turn others on them | Leadership and long peace | Two nations trust them 25 less, which can bring war |
| Stir up a revolt | Conquest and long peace | A conquered city may break away; otherwise their three largest cities lose people |

“A while” is 5 turns × the square root of length, so 9 turns in a game of 250. The same mission cannot hit the same nation again for one and a half times as long, so a leader is slowed but never frozen.

- **Odds** start at 60%, 5% better or worse for each age between the two nations. A guard takes away 20%, and a recent attempt 10%. Against you, rivals have 12% less on Gentle and 8% more on Hard.
- **Getting caught** costs about 20 trust. A failed mission is caught three times in four, and one that succeeds is traced one time in four.
- **Guarding** costs 1 influence a turn. Rivals guard themselves when they are close to winning.
- **Rivals choose targets by who is closest to winning**, then by who they trust least. That can be you or each other.
- **Delegation:** tell the spymaster to hold back whoever leads, and they choose the target and the mission. A council left to steer does this only when someone is about to win.
- **Caught spies bring a card:** demand gold, send them home for goodwill, or show the world.
- **Warnings:** cards now also appear when a rival starts the last project or nears conquest, and offer the mission that fits.

## Optional extras

Both are off by default and switch on separately in Court.

- **Typed orders:** “Mayors, science first. Scouts go north.” Without Claude, the game matches key words. With Claude, it can follow freer wording.
- **Claude:** rival leaders answer in their own voice, propose deals and remember promises. This counts toward your Claude usage. If Claude is unavailable, leaders use set lines.

Claude never decides an outcome. Its proposals pass through the same checks as a tapped order, so it cannot invent gold or force a deal. A good argument can improve a rival’s view of an offer, within a fixed limit.

## Rules reference

These numbers come from engine.js. Change both together.

### Research

A project takes its cost in science. Cities make science; 65% of it counts. The costs below are for 70 turns. The next section covers longer games.

| Age | Project | Cost | Needs | Gives |
| --- | --- | --- | --- | --- |
| 1 | Tillage | 22 | None | +1 food on worked plains |
| 1 | Bronze | 22 | None | Armies 25% stronger |
| 1 | Letters | 24 | None | Libraries |
| 1 | Masonry | 26 | None | Walls |
| 1 | Riding | 30 | Bronze | Horse, faster armies |
| 1 | Coinage | 30 | Letters | Markets |
| 1 | Sailing | 34 | Tillage | Everyone can cross water; +1 food from coastal waters |
| 2 | Ironwork | 60 | Bronze, Masonry | Armies 30% stronger, 45% with an iron mine |
| 2 | Siegecraft | 62 | Masonry, Letters | Siege engines |
| 2 | Common Law | 60 | Letters, Coinage | +1 gold for every 2 people |
| 2 | Medicine | 64 | Tillage, Letters | Cities need a quarter less food to grow |
| 2 | Guilds | 70 | Coinage, Masonry | Workshops |
| 2 | Inquiry | 76 | Common Law | +20% science |
| 3 | Powder | 130 | Ironwork, Siegecraft | Armies 50% stronger |
| 3 | Printing | 130 | Inquiry, Guilds | Academies |
| 3 | Banking | 130 | Common Law, Guilds | +25% gold |
| 3 | Steam | 170 | Guilds, Medicine | +30% production, faster armies |
| 3 | The Scientific Revolution | 900 | Printing, Steam | Wins the game |

Army bonuses from Bronze, Ironwork and Powder add together.

### Longer games

These rules apply past 70 turns. “Length” below means the number of turns divided by 70.

- **Research costs** are the listed cost × length to the power 1.2 × an age factor: 0.45, 0.9, 1.7, 2.8 and 4.2 from the first age to the fifth. The Scientific Revolution is listed at 240 instead of 900 and no longer ends the game. The Moon Landing does.
- **Conquest** needs every capital with up to three nations, 70% of them with four to six, and more than half with seven or more. It also needs half of all cities.
- **Capitals** defend at 1.7 times strength instead of 1.25.
- **Giants draw enemies.** Rivals go to war more readily with a nation far larger than the average.
- **Rivals on the real map** aim for 8 places at the start, or 10 on the large one, and one more every 10, 7 or 4.5 turns, from Gentle to Hard. For everyone there, each place beyond the twelfth adds another 8 work to the price of settlers.

| Age | Project | Listed cost | Needs | Gives |
| --- | --- | --- | --- | --- |
| 4 | Public Schooling | 260 | The Scientific Revolution | Universities: +6 science, then +25% |
| 4 | Sanitation | 260 | The Scientific Revolution, Medicine | Hospitals: +5 food |
| 4 | Economics | 280 | The Scientific Revolution, Banking | Stock exchanges: +6 gold, then +25% |
| 4 | Rifled Arms | 300 | The Scientific Revolution, Powder | Armies 70% stronger |
| 4 | Railways | 320 | The Scientific Revolution | Own land crossed four times as fast; +10% production |
| 4 | Steel | 340 | Railways, Ironwork | Factories: +5 production, then +25% |
| 4 | Electricity | 380 | Public Schooling, Steel | +20% production |
| 4 | Telegraph | 380 | Public Schooling, Railways | +2 influence; museums: +3 culture, +2 gold |
| 5 | Radio | 480 | Telegraph, Electricity | Culture grows half as fast again |
| 5 | Antibiotics | 480 | Sanitation, Public Schooling | Cities grow a quarter faster |
| 5 | The Combustion Engine | 520 | Electricity, Rifled Arms | Armies 90% stronger and two steps faster |
| 5 | Flight | 600 | The Combustion Engine | Armies see farther and hit cities 25% harder |
| 5 | Atomic Physics | 640 | Electricity, Public Schooling | Laboratories: +10 science, then +25% |
| 5 | Computers | 760 | Radio, Atomic Physics | +25% science |
| 5 | The Moon Landing | 1800 | Computers, Flight | Wins the game |

| Wonder | Cost | Needs | Gives |
| --- | --- | --- | --- |
| Suez Canal | 260 | Economics | +10 gold |
| Eiffel Tower | 280 | Steel | +4 gold, +2 influence |
| Statue of Liberty | 280 | Telegraph | +3 influence |
| Hoover Dam | 320 | Electricity | +12 production |
| Empire State Building | 360 | The Combustion Engine | +12 gold, +1 influence |
| Sydney Opera House | 380 | Radio | +4 influence |

| Policy | Options |
| --- | --- |
| Fourth age | Public works: +2 production in every city. Conscription: troops a quarter cheaper. Public health: +2 food in every city |
| Fifth age | Mass production: production +20%. League of nations: +3 influence. Research grants: science +20% |

### Land and growth

| Land | Worked by one person | After improvement |
| --- | --- | --- |
| Plain | 2 food | +1 food |
| Forest | 1 food, 1 production | +1 production |
| Hills | 1 food, 1 production | +1 production |
| Mountain | 1 production | None |
| Sea | 2 food, 1 gold | None |
| Coastal sea, with Sailing | 3 food, 1 gold | None |
| Desert | 0.5 gold | None |

- **Resources** add to a tile: grain 2 food, gems 3 gold, iron 2 production, horses 1 food and 1 production. Once the project that needs them is known, saltpetre adds 1 production, coal 3 production, and oil 2 production and 2 gold.
- **Growth** needs 8 food plus 4 for each person already there. In long games it takes more at first; see The pace of a long game.
- **Troop pay** is free for the first 4 companies, then 0.55 gold each per turn.
- **Trade pacts** pay each side 3 gold plus 1 for each city of the nation with fewer.

### Buildings and troops

| Item | Cost | Needs | Gives |
| --- | --- | --- | --- |
| Granary | 18 | None | +2 food |
| Barracks | 22 | None | Troops cost a quarter less |
| Library | 24 | Letters | +2 science, then +25% |
| Market | 26 | Coinage | +2 gold, then +25% |
| Walls | 28 | Masonry | City 45% stronger |
| Workshop | 45 | Guilds | +2 production, then +25% |
| Academy | 70 | Printing | +4 science, then +25% |
| Scout | 10 | None | Explores |
| Settler | 26 | None | Founds a town, costs 1 person |
| Foot | 9 | None | One company |
| Archers | 10 | None | One company |
| Horse | 13, or 21 without a source of horses in longer games | Riding | One company |
| Siege engine | 16 | Siegecraft | One company |

### Wonders

There is one of each in the world, and the first to finish keeps it.

| Wonder | Cost | Needs | Gives |
| --- | --- | --- | --- |
| Hanging Gardens | 60 | Tillage | +3 food |
| Great Library | 65 | Letters | +4 science |
| Lighthouse of Alexandria | 70 | Sailing | +5 gold |
| Colosseum | 75 | Masonry | +1 influence |
| Pantheon | 100 | Common Law | +1.5 influence |
| Notre-Dame | 120 | Guilds | +3 gold, +1 influence |
| Forbidden City | 150 | Printing | +4 science, +4 gold |
| Taj Mahal | 150 | Banking | +6 gold, +1 influence |

Culture per turn is 0.5 for each city, 0.25 for each town, 1 for each library, 2 for each academy, 1 for each city of scholars and 3 for each wonder.

### Permanent choices

City character is not one of these. At full reputation, a city of scholars makes 50% more science and a trading city 50% more gold. An arsenal raises troops a third cheaper and new armies start experienced.

| Choice | Options |
| --- | --- |
| Policy, second age | Levy: troop pay halved. Commons: +1 food in every city. Temple schools: +1 science in every city |
| Policy, third age | Marshalate: armies 15% stronger. Free exchange: trade pacts pay double. Learned society: science +20% |
| Promotion | Flanker: side and rear attacks 25% harder. Inspiring: troops hold their nerve longer. Engineer: 25% stronger against cities. Forager: recovers troops for free. Shield wall: 20% stronger when attacked |

Generals are also born with one trait: careful, daring, besieger (20% stronger against cities), swift (one extra step) or drillmaster (troops recover faster).

### Odds on the battle card

Each side’s strength is raised to the power 1.9, and the attacker’s share of the total is its chance to win.

| Company | Attacking | Defending | Against a city |
| --- | --- | --- | --- |
| Foot | 1 | 1.15 | 1 |
| Archers | 0.95 | 1.2 | 0.95 |
| Horse | 1.6 on plains, 0.9 elsewhere | Same | 0.6 |
| Siege engine | 0.4 | 0.4 | 2.6 |

- **Experience** adds 8% per win, up to five wins.
- **A mixed army** of foot, archers and either horse or siege engines is 10% stronger.
- **Defending ground** adds 30% on hills and mountains, 15% in forest.

### What a deal is worth

Rivals add up the value of every item, and agree if the total clears a bar that trust and good arguments lower. Gold counts at face value, and gold per turn at about ten turns’ worth, less if trust is low. Traders value a trade pact at 32 gold, warriors at 14. Peace depends on relative army strength.

## Balance

**Long games** of 250 turns were measured with the usual number of rivals: five on large random land, three on small, and nine on the real maps. Random land has 12 to 18 games per figure, the real maps 4. Chance alone would give 17%, 25% and 10%.

| Ruler | Map | Gentle | Fair | Hard |
| --- | --- | --- | --- | --- |
| Expands, spends well, aims for research | Large random land | 75% | 17% | 0% |
| Same | Small random land | 67% | 33% | 8% |
| Same | Large real map | 50% | 0% | 0% |
| Same | Real map | 100% | 0% | 0% |
| Attacks early and keeps attacking | Small random land | Not measured | 67% | Not measured |
| Builds for 70 turns, then conquers | Large random land | Not measured | 33% | Not measured |
| Same | Small random land | Not measured | 67% | Not measured |
| Same | Real map | Not measured | 0%, before key goods, agents and the slower opening | Not measured |

- **The Fair figure is close to chance** for a ruler who only builds. That is what even terms should give. Only 4 games per figure were played on the real maps, so 0% there may only be bad luck.
- **Conquest moves.** Before the slower opening, conquerors on small random land won around turns 70 to 110. On the real map the conqueror took 48 cities a game on average, against none before armies sped up, but a rival finished the last project first. Winning there by conquest alone has not been seen yet.
- **Only pressing End turn** won none of 12 long games on Fair on small random land and none of 6 on large.
- **Research ends most long games** between turns 160 and 230 of 250.
- **Agents slow leaders without stalling the game.** A rival working on the last project needs about 18 turns. In the three real-map trials that got that far, striking it at every chance put its win between 3 turns earlier and 12 turns later, so whether the agents get through matters a lot. With agents switched off, the research-minded ruler won 42% to 50% of 24-game samples; with them, 33% to 54%, which is within chance.

The figures below are from 70-turn games, measured before armies sped up.

Both peaceful and warlike play can win at every difficulty on random land. These win rates come from simple computer-played rulers with random rivals, over 60 games per cell. Treat them as rough.

| Ruler | Gentle | Fair | Hard |
| --- | --- | --- | --- |
| Peaceful, aiming for research | 80% | 57% | 40% |
| Warlike | 78% | 55% | 30% |
| Only presses End turn | 80% | 48% | 20% |

- **Doing nothing** does as well as playing on Gentle and struggles on Hard. One of three nations would win a third of the time by chance.
- **Peaceful wins** are strong on Fair: leadership 88%, long peace 70%, culture 67% and trade 65%. All four beat plain research, so they may need to be harder.
- **The real map** was measured with as many rivals as fit, over only 12 games per figure. A ruler who expands and spends well wins about 100%, 83% and 33% from Gentle to Hard. Only pressing End turn wins 67%, 25% and 0%. Among ten equal nations, chance alone would give 10%. The warlike ruler won none of 12 on Fair: 70 turns is short for taking six capitals that far apart.

Card load is about 0.6 a turn in peaceful play and about 2.1 in warlike play.

Those games never command a battle by hand. Battles were tested apart, across 19 match-ups of 60 battles each. Leaving everything to the general came within one point of the card on average, though single match-ups missed by up to 14 points.

Decisions do matter within those odds. Each cell here is 40 battles:

| Battle | Card | Always press forward | Think ahead |
| --- | --- | --- | --- |
| Attack, 8 against 8 | 39% | 30% | 73% |
| Attack, 7 against 10 | 25% | 23% | 43% |
| Defend, 8 against 8 | 61% | 48% | 80% |

## How it is built

Empire is a web page with no server, no build step and no outside game code. Freeciv informed the shape of the rules, but none of its code or art is used. The art is original, and the real map comes from Natural Earth’s public-domain coastlines.

“Writ” was the first name, and the save key keeps it.

| File | Holds |
| --- | --- |
| engine.js | Rules, nations, maps, mayors, generals, scouts, rivals, council |
| battle.js | Company battles, and the step that matches them to the card’s odds |
| ui.js, style.css, index.html | The phone screens |
| ai.js | Typed orders and Claude, both optional |
| test.js | Thirty-five checks: rules, every map size, every nation, game lengths, key goods, agents, campaigns, independent peoples, battles, settlers, encounters, older saves |
| sim.js, battlesim.js | Computer-played games and battles for checking balance |
| README.md, AGENTS.md, ROADMAP.md | How to run it, rules for builders, what comes next |

Buttons, typed orders and Claude all feed the same rules. The rules never touch the screen, which is why hundreds of test games can run without a phone. The game saves on that device’s browser after each turn and during battles, and does not sync between devices.

### Rules for builders

1. **Buttons first.** Every feature must work without typing and without Claude.
2. **Real history only.** Check every name, and do not invent one.
3. **Keep rules off the screen.** engine.js and battle.js must run in Node, and the game state must stay plain JSON.
4. **Keep old saves working.** The save version is 7. Games keep the map they began on, so a new size needs a new entry in `MAPS`. When the state changes, raise it and extend `migrate`.
5. **Watch shared names.** The scripts share one scope, so a top-level name in one file cannot be reused in another.
6. **Do not trust Claude’s text.** Escape it, and pass its orders and deals through the same checks as a tap.
7. **Test before finishing.** Run `node test.js`, and check screens 360 pixels wide in light and dark.
8. **Measure balance changes.** Run `sim.js` at all three difficulties, then update the numbers here.

### Running it

```
python3 -m http.server 8123      # then open localhost:8123
node test.js                     # about 30 seconds
node sim.js 60 sensible 1        # games, ruler, difficulty 0 to 2
node battlesim.js                # battle match-ups
```

Saves need a web address, so opening index.html straight from disk can lose them.

## Full game: nations and rulers

The full game has a deep roster of real countries and rulers, as modern Civilization games do. The game today has 18 entries, each a nation under one ruler, listed under Starting a game. Its nations differ only in names, temperament and starting place.

Each nation needs its own cities, generals, city leaders and explorers. Each ruler needs a temperament that drives how they bargain and when they fight, with set lines that work without Claude.

This first draft has 33 nations and 66 rulers:

| Region | Nation | Rulers |
| --- | --- | --- |
| Africa | Carthage | Hanno the Great, Hannibal |
| Africa | Egypt | Hatshepsut, Ramesses II |
| Africa | Ethiopia | Zara Yaqob, Menelik II |
| Africa | Mali | Sundiata Keita, Mansa Musa |
| Africa | Ndongo | Ngola Kiluanje, Nzinga |
| Africa | Zulu | Shaka, Cetshwayo |
| Americas | Aztecs | Itzcoatl, Moctezuma I |
| Americas | Inca | Pachacuti, Huayna Capac |
| Americas | Lakota | Red Cloud, Sitting Bull |
| Americas | Maya | Pakal the Great, Lady Six Sky |
| Americas | United States | George Washington, Abraham Lincoln |
| Asia | China | Wu Zetian, Kangxi |
| Asia | India | Ashoka, Akbar |
| Asia | Japan | Oda Nobunaga, Tokugawa Ieyasu |
| Asia | Khmer | Suryavarman II, Jayavarman VII |
| Asia | Korea | Seondeok, Sejong the Great |
| Asia | Mongolia | Genghis Khan, Kublai Khan |
| Asia | Vietnam | Trung Trac, Le Loi |
| Europe | Athens | Themistocles, Pericles |
| Europe | England | Henry II, Elizabeth I |
| Europe | France | Louis XIV, Napoleon |
| Europe | Macedon | Philip II, Alexander the Great |
| Europe | Poland | Casimir III, Jadwiga |
| Europe | Prussia | Frederick the Great, Otto von Bismarck |
| Europe | Rome | Augustus, Trajan |
| Europe | Russia | Peter the Great, Catherine the Great |
| Europe | Spain | Isabella I, Charles III |
| Europe | Sweden | Gustavus Adolphus, Christina |
| Middle East | Arabia | Harun al-Rashid, Saladin |
| Middle East | Babylon | Hammurabi, Nebuchadnezzar II |
| Middle East | Ottomans | Mehmed II, Suleiman the Magnificent |
| Middle East | Persia | Cyrus the Great, Darius I |
| Pacific | Hawaii | Kamehameha I, Liliuokalani |

A nation passes through several rulers during a game. Some differences belong to the country and last throughout. Others belong to the ruler and change at each succession. Keeping country differences few makes a large roster quicker to build and easier to balance.

A proposed split:

| Belongs to the country | Changes with the ruler |
| --- | --- |
| City names, colours and people | Temperament in talks |
| One lasting strength | One strength while they rule |
| One special unit or building | What the nation pursues: war, trade, culture, peace |
| Reputation for keeping its word | Personal trust, which partly resets |

Macedon shows the idea. Its pike infantry would last all game. Philip II would bargain and build the army, then Alexander the Great would push for conquest.

Rulers change like this:

- **With each age**, a new ruler takes over. A nation has three rulers in a game, and its own research sets the timing.

Changing after a set number of turns, or by choice or event, was considered and not chosen.

The draft roster has two rulers per nation, so each needs a third. Some pairs are centuries apart, which will show once one follows the other.

## Roadmap

The owner put these on the roadmap: naval combat, religion, spies, more than two rivals, other map sizes, sound, and more than one saved game. More rivals, spies and other map sizes are now built. The deep roster joins the list. The order below is a suggestion, not a decision.

| Item | What it adds | What it touches |
| --- | --- | --- |
| Deep roster and successions | Countries with lasting strengths, rulers who change with each age | Roster data, trust, a succession card, balance per nation |
| Several saved games | More than one game at once | Save keys, a list of games, moving today’s save over |
| Sound | Cues for cards, battles and turn end | Screens only, with an off switch |
| Naval combat | Fleets, blockades and landings | Company types, battle ground at sea, general orders. Today armies simply cross water after Sailing |
| Religion | Faiths that spread between cities | Culture, trust, a possible fifth ambition |

## Ideas from the research

An outside research report compared the Civilization series and its rivals. Much of what it praises is already here: towns beside cities, generals who carry armies, influence, rulers who change with the ages, key goods, sabotage, land that improves without builders, and costs that rise with a large realm instead of a hard cap. The ideas below are not built and not decided.

| Idea | What it would add | What it would cost |
| --- | --- | --- |
| A plan for the realm every 20 turns | A regular big decision, and a rhythm of peaks and lulls | One more thing to remember between turns; overlaps with priorities |
| Two-way choices when a city reaches a size | Cities grow apart through quick choices | More cards. May clash with the decision that a city’s character is not chosen |
| A limited number of orders each turn | Makes what you attend to matter, and shortens late turns | Can feel like being held back; delegation already limits taps |
| Key goods as a must for the last projects | Makes sources worth a war or a pact late on | A nation with poor land could be shut out of a win |
| A goal from each new ruler | Gives successions a purpose | Another thing to track; needs the roster work first |
| War support and sanctions | Peaceful nations can hurt an aggressor | More trust rules to explain |
| Late crises | Keeps a decided game uncertain | Can feel unfair to a player who earned the lead |
| Previews before a choice, and one undo | Shows what a priority or policy would change; forgives a slip | A lot of screen work. Undo could also be used to peek |
| Limits on what mayors may spend | Nobody has to check on them | Mayors may stop when a push was wanted |

The report also warns against three things: religion that needs steering unit by unit, resets that take away what the player built when an age changes, and showing every system in the first 20 turns. Religion is on the roadmap, so the first warning bears on how it would be built.

## Known limits

- Nothing has been tested on a real phone. Tests used phone-sized browser windows.
- Claude’s live negotiating has been tested only with a stand-in.
- One game is saved at a time, on one device.
- Late turns on the large real map take about half a second to work out on the test computer. A phone will need longer; how much is not known.
- The large real map holds 350 to 400 places by turn 150. Once the lists of historical names run out, new towns take the names of real places as they are called today, whatever the era.
- Rivals do not send generals to seize a particular source; they only pick fights more readily with nations that hold what they lack.
- There are no warships. Ships only carry people, and raiders show as a flag beside the town they threaten, not as an army.
- With two trading nations as rivals, doing nothing won 94% of Fair games when last measured.
- Some match-ups between nations and maps have not been measured on their own.

## Open questions

The owner has not decided these. Each blocks only its own roadmap item.

| Question | Why it matters |
| --- | --- |
| Which ideas from the research should be built? | They pull in different directions; see Ideas from the research |
| How long should the usual game be? | New games start on 250 turns, a guess; 150 and 400 are one tap away |
| May rulers in one nation be centuries apart? | Close generations feel natural, but some nations lack three well-documented ones |
| Which roadmap item comes first? | Rivals and roster change the most code, so later items build on them |
