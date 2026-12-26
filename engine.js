// Empire: rules and the people who carry out orders. No DOM here, so sim.js can run it in node.
// State is plain JSON. Civ 0 is the player; the rivals use the same mayors and generals.
let W = 15, H = 20; // set per game by seat()
const MOVE = { desert: 2, plain: 1, forest: 2, hill: 2, mountain: 3, sea: 2 };
const LAND = { desert: 'Desert', plain: 'Plain', forest: 'Forest', hill: 'Hills', mountain: 'Mountain', sea: 'Sea' };
const GOODS = { grain: 'Grain', gems: 'Gems', iron: 'Iron', horses: 'Horses', salt: 'Saltpetre', coal: 'Coal', oil: 'Oil' };
// The goods an army or an industry cannot do without in a long game. A nation needs one from the project in t onward, and only then sees where it lies.
const VITAL = {
  horses: { t: 'riding', use: 'Horse troops at their usual price', lack: 'Horse troops cost 60% more' },
  iron: { t: 'iron', use: 'Full strength from Ironwork', lack: 'Ironwork gives a third of its strength' },
  salt: { t: 'siege', use: 'Full strength from Powder and Rifled Arms', lack: 'Powder and Rifled Arms give half their strength' },
  coal: { t: 'steam', use: 'Full production from Steam, Railways, Electricity and factories, and fast trains', lack: 'Steam, Railways, Electricity and factories give half, and trains are slower' },
  oil: { t: 'electricity', use: 'Full strength and speed from engines and aircraft', lack: 'Engines give half their strength and no speed, and aircraft barely help' },
};
// Where they were really found, by longitude and latitude
const VEINS = {
  horses: [[20.8, 47.3], [22.3, 39.6], [-5.6, 37.2], [5.8, 35.9], [33, 46.8], [21.8, 32.7], [34.9, 38.5], [5.7, 53.1], [9.6, 54.1], [.2, 48.9], [31.3, 30.8], [15.6, 41.5], [-5, 34.5], [26, 41.7], [-1, 53.9], [-6.5, 43.1], [36.4, 35.4], [22, 54], [-6.9, 53.2], [10, 36.5], [12, 45.5]],
  iron: [[10.7, 42.9], [14.9, 47.5], [-3, 43.2], [6, 49.2], [.4, 51.1], [-2.6, 51.8], [-1.1, 54.5], [20.6, 48.5], [8, 50.9], [10.5, 51.8], [21, 50.9], [33.4, 47.9], [-3.1, 37.2], [-1.8, 41.8], [8.1, 36], [23.5, 42.8], [22.9, 36.7], [35.7, 32.3], [35, 37.5], [37, 40.9], [21.4, 41.8], [-1.5, 47.8]],
  salt: [[-3.2, 39.4], [-.9, 41.6], [16.6, 41.2], [21.6, 47.5], [26.6, 48.7], [34.5, 49.6], [31.2, 29.9], [.7, 47.3], [35.5, 38.7], [12, 51.5]],
  coal: [[-1.6, 55], [-3.4, 51.7], [-2, 52.7], [-3.9, 55.8], [7.2, 51.5], [3.5, 50.4], [5.2, 50.6], [7, 49.3], [19, 50.3], [16.3, 50.8], [-5.8, 43.3], [4.4, 45.4], [31.8, 41.4], [23.2, 42.6], [23.4, 45.4], [18.2, 46.1], [8.5, 39.2]],
  oil: [[26, 44.9], [23.4, 49.3], [16.8, 48.5], [9.8, 52.7], [7.9, 48.9], [16.7, 46.6], [14.5, 37], [19.9, 40.8], [-1, 53.1], [6.9, 52.6], [33.1, 29.6], [6, 32]],
};

const TECH = {
  tillage:   { n: 'Tillage', age: 1, c: 22, need: [], d: '+1 food on worked plains' },
  bronze:    { n: 'Bronze', age: 1, c: 22, need: [], d: 'Armies 25% stronger' },
  letters:   { n: 'Letters', age: 1, c: 24, need: [], d: 'Mayors can build libraries' },
  masonry:   { n: 'Masonry', age: 1, c: 26, need: [], d: 'Mayors can build walls' },
  riding:    { n: 'Riding', age: 1, c: 30, need: ['bronze'], d: 'Horse troops, faster armies' },
  coinage:   { n: 'Coinage', age: 1, c: 30, need: ['letters'], d: 'Mayors can build markets' },
  sailing:   { n: 'Sailing', age: 1, c: 34, need: ['tillage'], d: 'Everyone can cross water, and fishing boats bring +1 food from coastal waters' },
  iron:      { n: 'Ironwork', age: 2, c: 60, need: ['bronze', 'masonry'], d: 'Armies 30% stronger, more with an iron mine' },
  siege:     { n: 'Siegecraft', age: 2, c: 62, need: ['masonry', 'letters'], d: 'Siege engines, deadly to cities' },
  law:       { n: 'Common Law', age: 2, c: 60, need: ['letters', 'coinage'], d: '+1 gold for every 2 people' },
  medicine:  { n: 'Medicine', age: 2, c: 64, need: ['tillage', 'letters'], d: 'Cities grow a third faster' },
  guilds:    { n: 'Guilds', age: 2, c: 70, need: ['coinage', 'masonry'], d: 'Mayors can build workshops' },
  inquiry:   { n: 'Inquiry', age: 2, c: 76, need: ['law'], d: '+20% science everywhere' },
  powder:    { n: 'Powder', age: 3, c: 130, need: ['iron', 'siege'], d: 'Armies 50% stronger' },
  press:     { n: 'Printing', age: 3, c: 130, need: ['inquiry', 'guilds'], d: 'Mayors can build academies' },
  banking:   { n: 'Banking', age: 3, c: 130, need: ['law', 'guilds'], d: '+25% gold everywhere' },
  steam:     { n: 'Steam', age: 3, c: 170, need: ['guilds', 'medicine'], d: '+30% production, faster armies' },
  theory:    { n: 'The Scientific Revolution', age: 3, c: 900, need: ['press', 'steam'], d: 'Finish this to win by learning' },
  // the industrial and modern ages open only in games longer than 70 turns, where the last project is the Moon Landing
  schooling: { n: 'Public Schooling', age: 4, c: 260, need: ['theory'], d: 'Mayors can build universities' },
  sanitation:{ n: 'Sanitation', age: 4, c: 260, need: ['theory', 'medicine'], d: 'Mayors can build hospitals' },
  economics: { n: 'Economics', age: 4, c: 280, need: ['theory', 'banking'], d: 'Mayors can build stock exchanges' },
  rifling:   { n: 'Rifled Arms', age: 4, c: 300, need: ['theory', 'powder'], d: 'Armies much stronger: line infantry, cavalry and field guns' },
  railway:   { n: 'Railways', age: 4, c: 320, need: ['theory'], d: 'Armies cross our own land four times as fast, +10% production' },
  steel:     { n: 'Steel', age: 4, c: 340, need: ['railway', 'iron'], d: 'Mayors can build factories' },
  electricity: { n: 'Electricity', age: 4, c: 380, need: ['schooling', 'steel'], d: '+20% production everywhere' },
  telegraph: { n: 'Telegraph', age: 4, c: 380, need: ['schooling', 'railway'], d: '+2 influence a turn, and mayors can build museums' },
  motor:     { n: 'The Combustion Engine', age: 5, c: 520, need: ['electricity', 'rifling'], d: 'Armies stronger and faster: tanks and motor columns' },
  radio:     { n: 'Radio', age: 5, c: 480, need: ['telegraph', 'electricity'], d: 'Culture grows half as fast again' },
  antibiotics: { n: 'Antibiotics', age: 5, c: 480, need: ['sanitation', 'schooling'], d: 'Cities grow a quarter faster' },
  flight:    { n: 'Flight', age: 5, c: 600, need: ['motor'], d: 'Armies see farther and hit cities harder' },
  atom:      { n: 'Atomic Physics', age: 5, c: 640, need: ['electricity', 'schooling'], d: 'Mayors can build laboratories' },
  computers: { n: 'Computers', age: 5, c: 760, need: ['radio', 'atom'], d: '+25% science everywhere' },
  space:     { n: 'The Moon Landing', age: 5, c: 1800, need: ['computers', 'flight'], d: 'Finish this to win by learning' },
};
const BUILD = {
  granary:  { n: 'Granary', c: 18, d: '+2 food' },
  library:  { n: 'Library', c: 24, t: 'letters', d: '+2 science, +25%' },
  market:   { n: 'Market', c: 26, t: 'coinage', d: '+2 gold, +25%' },
  barracks: { n: 'Barracks', c: 22, d: 'Troops cost a quarter less' },
  walls:    { n: 'Walls', c: 28, t: 'masonry', d: 'City much harder to take' },
  workshop: { n: 'Workshop', c: 45, t: 'guilds', d: '+2 production, +25%' },
  academy:  { n: 'Academy', c: 70, t: 'press', d: '+4 science, +25%' },
  university: { n: 'University', c: 130, t: 'schooling', d: '+6 science, +25%' },
  hospital: { n: 'Hospital', c: 110, t: 'sanitation', d: '+5 food' },
  exchange: { n: 'Stock exchange', c: 130, t: 'economics', d: '+6 gold, +25%' },
  factory:  { n: 'Factory', c: 150, t: 'steel', d: '+5 production, +25%' },
  museum:   { n: 'Museum', c: 120, t: 'telegraph', d: '+3 culture, +2 gold' },
  lab:      { n: 'Laboratory', c: 200, t: 'atom', d: '+10 science, +25%' },
};
const WONDER = { // one of each in the world; whoever finishes first keeps it, and a captured city brings its wonders along
  gardens:    { n: 'Hanging Gardens', c: 60, t: 'tillage', y: { f: 3 }, d: '+3 food here' },
  greatlib:   { n: 'Great Library', c: 65, t: 'letters', y: { s: 4 }, d: '+4 science here' },
  lighthouse: { n: 'Lighthouse of Alexandria', c: 70, t: 'sailing', y: { g: 5 }, d: '+5 gold here' },
  colosseum:  { n: 'Colosseum', c: 75, t: 'masonry', inf: 1, d: '+1 influence a turn' },
  pantheon:   { n: 'Pantheon', c: 100, t: 'law', inf: 1.5, d: '+1.5 influence a turn' },
  notredame:  { n: 'Notre-Dame', c: 120, t: 'guilds', y: { g: 3 }, inf: 1, d: '+3 gold here, +1 influence a turn' },
  forbidden:  { n: 'Forbidden City', c: 150, t: 'press', y: { s: 4, g: 4 }, d: '+4 science and gold here' },
  taj:        { n: 'Taj Mahal', c: 150, t: 'banking', y: { g: 6 }, inf: 1, d: '+6 gold here, +1 influence a turn' },
  suez:       { n: 'Suez Canal', c: 260, t: 'economics', y: { g: 10 }, d: '+10 gold here' },
  eiffel:     { n: 'Eiffel Tower', c: 280, t: 'steel', y: { g: 4 }, inf: 2, d: '+4 gold here, +2 influence a turn' },
  liberty:    { n: 'Statue of Liberty', c: 280, t: 'telegraph', inf: 3, d: '+3 influence a turn' },
  hoover:     { n: 'Hoover Dam', c: 320, t: 'electricity', y: { p: 12 }, d: '+12 production here' },
  empirestate: { n: 'Empire State Building', c: 360, t: 'motor', y: { g: 12 }, inf: 1, d: '+12 gold here, +1 influence a turn' },
  opera:      { n: 'Sydney Opera House', c: 380, t: 'radio', inf: 4, d: '+4 influence a turn' },
};
const PATH = { // peaceful wins: a nation pursues one at a time, in the open, and must keep it up for a while
  lead:    { n: 'Leadership', hold: 8, d: 'Every rival trusts you enough to follow you', win: 'as leader of all nations' },
  trade:   { n: 'Trade', hold: 8, d: 'Pacts with everyone, and the largest share of the gold', win: 'by trade' },
  culture: { n: 'Culture', hold: 8, d: 'Great wonders, and a culture others look up to', win: 'by culture' },
  peace:   { n: 'Long peace', hold: 20, d: 'The most people, and no wars', win: 'by a long peace' },
};
const TROOP = { foot: { n: 'foot', c: 9 }, bow: { n: 'bow', c: 10 }, horse: { n: 'horse', c: 13, t: 'riding' }, siege: { n: 'siege', c: 16, t: 'siege' } };
const TOWN = { // towns have no build queue: their work becomes gold, and what they send the nearest city follows from what they have become
  farms:  { n: 'Farming town', d: 'Sends extra food to the nearest city', why: 'People here live off good farmland and feed the nearest city.' },
  mines:  { n: 'Mining town', d: 'Sends production to the nearest city', why: 'Timber, stone and ore go from here to the nearest city.' },
  market: { n: 'Market town', d: 'Earns half as much gold again', why: 'Merchants meet here, and that brings gold.' },
  fort:   { n: 'Fort town', d: 'Walls, and troops recover faster', why: 'The border is close, so people here build walls.' },
};
const PERKS = { // generals choose one after battles 1, 3 and 5
  flanker: { n: 'Flanker', d: 'Attacks on the side and rear hit 25% harder' },
  inspire: { n: 'Inspiring', d: 'Troops hold their nerve much longer' },
  engineer:{ n: 'Engineer', d: '25% stronger against cities and walls' },
  forager: { n: 'Forager', d: 'Recovers troops for free' },
  guard:   { n: 'Shield wall', d: '20% stronger when attacked' },
};
const FOCUS = {
  balanced: { n: 'Balanced', d: 'A bit of everything' },
  growth:   { n: 'Growth', d: 'Food first, more people' },
  production: { n: 'Production', d: 'Mines, timber and workshops, so everything gets built sooner' },
  science:  { n: 'Science', d: 'Libraries and scholars' },
  war:      { n: 'War', d: 'Troops, barracks and walls' },
  wealth:   { n: 'Wealth', d: 'Markets and gold' },
  expand:   { n: 'Expand', d: 'Send settlers to new land' },
};
const CHARTER = { // what a grown city can become known for; how strong it is follows its reputation, "rep"
  scholars: { n: 'City of scholars', a: 'a city of scholars', d: 'Science here up to 50% higher' },
  arsenal:  { n: 'Arsenal', a: 'an arsenal', d: 'Troops here up to a third cheaper, and in time they start experienced' },
  traders:  { n: 'Trading city', a: 'a trading city', d: 'Gold here up to 50% higher' },
};
const POLICY = {
  2: { levy: { n: 'Levy', d: 'Troop upkeep halved' }, commons: { n: 'Commons', d: '+1 food in every city' }, schools: { n: 'Temple schools', d: '+1 science in every city' } },
  3: { marshal: { n: 'Marshalate', d: 'Armies 15% stronger' }, exchange: { n: 'Free exchange', d: 'Trade pacts pay double' }, society: { n: 'Learned society', d: 'Science +20%' } },
  4: { works: { n: 'Public works', d: '+2 production in every city' }, conscript: { n: 'Conscription', d: 'Troops a quarter cheaper' }, health: { n: 'Public health', d: '+2 food in every city' } },
  5: { mass: { n: 'Mass production', d: 'Production +20%' }, league: { n: 'League of nations', d: '+3 influence a turn' }, grants: { n: 'Research grants', d: 'Science +20%' } },
};
const TRAITS = {
  careful: { n: 'Careful', d: 'Wants better odds before a fight' },
  daring:  { n: 'Daring', d: 'Takes thinner odds than you asked for' },
  sapper:  { n: 'Besieger', d: '20% stronger against cities' },
  rider:   { n: 'Swift', d: 'Moves one step farther' },
  drill:   { n: 'Drillmaster', d: 'Troops recover faster' },
};
// Everyone and every place here is real, though not all of the same generation, and the map is not.
// Who can take part. Each entry is a nation at one time: era 'mix' holds the original trio, whose people come from different
// generations; the dated eras keep everyone within a lifetime or so. seat: only one nation can hold a place. Cities: name, longitude, latitude.
const ERAS = {
  mix:    { n: 'Mixed', d: 'Anyone from any time', scouts: ['Pytheas', 'Polybius', 'Eudoxus', 'Strabo', 'Posidonius'] },
  punic:  { n: 'About 210 BC', d: 'Rome and Hannibal', scouts: ['Eratosthenes', 'Fabius Pictor', 'Silenus', 'Sosylus'] },
  cross:  { n: 'About 1190', d: 'Richard and Saladin', scouts: ['Benjamin of Tudela', 'Ibn Jubayr', 'Gerald of Wales', 'Petachiah of Regensburg'] },
  armada: { n: 'About 1590', d: 'Elizabeth and Philip', scouts: ['Thomas Cavendish', 'Ralph Fitch', 'Jan Huyghen van Linschoten', 'Anthony Jenkinson'] },
};
const ROSTER = {
  rome: { era: 'mix', seat: 'rome', name: 'Roman Republic', adj: 'Roman', key: 'roman', leader: 'Julius Caesar', style: 'warrior',
    who: 'Roman general and statesman, dictator until 44 BC. Conquered Gaul and wrote his own account of it. Quick, charming, ambitious, and famously merciful to beaten enemies when it suits. Respects boldness and hates delay.',
    cities: [['Rome', 12.5, 41.9], ['Ostia', 12.3, 41.7], ['Capua', 14.2, 41.1], ['Tarentum', 17.2, 40.5], ['Brundisium', 17.9, 40.6], ['Ariminum', 12.6, 44.1], ['Placentia', 9.7, 45], ['Cremona', 10, 45.1], ['Massilia', 5.4, 43.3], ['Syracuse', 15.3, 37.1]],
    mayors: ['Cicero', 'Cornelia', 'Cato', 'Livia', 'Appius Claudius', 'Hortensia', 'Varro', 'Octavia', 'Maecenas', 'Fulvia', 'Frontinus', 'Vitruvius'],
    generals: ['Scipio Africanus', 'Fabius Maximus', 'Camillus', 'Marcellus', 'Marius', 'Cincinnatus', 'Sulla', 'Pompey', 'Agrippa', 'Lucullus', 'Sertorius', 'Aemilius Paullus'] },
  carthage: { era: 'mix', seat: 'carthage', name: 'Carthaginian Republic', adj: 'Carthaginian', key: 'carthag', leader: 'Hanno the Great', style: 'merchant',
    who: 'Statesman of Carthage in the third century BC, head of the faction that wanted land and trade in Africa rather than war overseas, and rival of the Barca family. Dry, courteous, always counting. Prizes reliable partners, never forgets a broken promise, and dislikes being rushed.',
    cities: [['Carthage', 10.3, 36.85], ['Utica', 10, 37.1], ['Hadrumetum', 10.6, 35.8], ['Leptis Magna', 14.3, 32.6], ['Lilybaeum', 12.4, 37.8], ['Panormus', 13.4, 38.1], ['Gades', -6.3, 36.5], ['Hippo Regius', 7.8, 36.9], ['Tingis', -5.8, 35.8], ['Caralis', 9.1, 39.2]],
    mayors: ['Mago the Agronomist', 'Sophonisba', 'Himilco the Navigator', 'Bostar', 'Adherbal'],
    generals: ['Hannibal Barca', 'Hamilcar Barca', 'Hasdrubal Barca', 'Mago Barca', 'Maharbal', 'Hasdrubal Gisco', 'Carthalo', 'Bomilcar'] },
  macedon: { era: 'mix', seat: 'macedon', name: 'Kingdom of Macedon', adj: 'Macedonian', key: 'macedon', leader: 'Philip II', style: 'warrior',
    who: 'King of Macedon from 359 to 336 BC, father of Alexander. Rebuilt the army around the long pike, lost an eye at the siege of Methone, and won as much by bargains and marriages as by battle. Blunt, funny, proud. Respects strength and nerve, sees through flattery, and enjoys a good argument even when losing it.',
    cities: [['Pella', 22.5, 40.8], ['Amphipolis', 23.8, 40.8], ['Aegae', 22.3, 40.5], ['Dion', 22.5, 40.2], ['Methone', 22.6, 40.4], ['Philippi', 24.3, 41], ['Thessalonica', 22.9, 40.6], ['Philippopolis', 24.8, 42.1]],
    mayors: ['Aristotle', 'Olympias', 'Callisthenes', 'Cynane', 'Nearchus', 'Eurydice'],
    generals: ['Parmenion', 'Antipater', 'Craterus', 'Antigonus', 'Ptolemy', 'Seleucus', 'Perdiccas', 'Lysimachus', 'Eumenes', 'Cleitus'] },
  rome2: { era: 'punic', seat: 'rome', name: 'Roman Republic', adj: 'Roman', key: 'roman', leader: 'Fabius Maximus', style: 'warrior',
    who: 'Five times consul of Rome and dictator in 217 BC, nicknamed the Delayer for wearing Hannibal down instead of meeting him in the open. Grave, patient, stubborn. Keeps his word, expects others to keep theirs, and never forgets who marched on Italy.',
    cities: [['Rome', 12.5, 41.9], ['Ostia', 12.3, 41.7], ['Capua', 14.2, 41.1], ['Neapolis', 14.3, 40.8], ['Tarentum', 17.2, 40.5], ['Brundisium', 17.9, 40.6], ['Ariminum', 12.6, 44.1], ['Placentia', 9.7, 45], ['Cremona', 10, 45.1], ['Syracuse', 15.3, 37.1]],
    mayors: ['Plautus', 'Aemilia Tertia', 'Naevius', 'Licinius Crassus', 'Busa of Canusium', 'Ennius', 'Valerius Laevinus', 'Claudia Quinta', 'Livius Andronicus'],
    generals: ['Scipio Africanus', 'Marcellus', 'Claudius Nero', 'Gaius Laelius', 'Livius Salinator', 'Fulvius Flaccus', 'Sempronius Gracchus', 'Gnaeus Scipio', 'Sulpicius Galba'] },
  carthage2: { era: 'punic', seat: 'carthage', name: 'Carthaginian Republic', adj: 'Carthaginian', key: 'carthag', leader: 'Hanno the Great', style: 'merchant',
    who: 'Statesman of Carthage, head of the faction that wanted land and trade in Africa rather than war with Rome, and rival of the Barca family. Dry, courteous, always counting. Prizes reliable partners, never forgets a broken promise, and dislikes being rushed.',
    cities: [['Carthage', 10.3, 36.85], ['Utica', 10, 37.1], ['Hadrumetum', 10.6, 35.8], ['Leptis Magna', 14.3, 32.6], ['New Carthage', -1, 37.6], ['Gades', -6.3, 36.5], ['Hippo Regius', 7.8, 36.9], ['Tingis', -5.8, 35.8], ['Lilybaeum', 12.4, 37.8]],
    mayors: ['Sophonisba', 'Bostar', 'Imilce', 'Hasdrubal Haedus', 'Himilco', 'Adherbal'],
    generals: ['Hannibal Barca', 'Hasdrubal Barca', 'Mago Barca', 'Maharbal', 'Hasdrubal Gisco', 'Carthalo', 'Bomilcar', 'Muttines'] },
  macedon2: { era: 'punic', seat: 'macedon', name: 'Kingdom of Macedon', adj: 'Macedonian', key: 'macedon', leader: 'Philip V', style: 'warrior',
    who: 'King of Macedon from 221 to 179 BC, crowned at seventeen. Made a treaty with Hannibal and fought Rome twice. Bold, clever, quick-tempered, with a biting wit. Admires daring and resents being told what to do by larger powers.',
    cities: [['Pella', 22.5, 40.8], ['Amphipolis', 23.8, 40.8], ['Thessalonica', 22.9, 40.6], ['Demetrias', 23, 39.4], ['Dion', 22.5, 40.2], ['Philippi', 24.3, 41], ['Chalcis', 23.6, 38.5], ['Corinth', 22.9, 37.9]],
    mayors: ['Heracleides of Tarentum', 'Polycrateia', 'Samus', 'Chrysogonus', 'Cycliadas', 'Brachylles'],
    generals: ['Philocles', 'Athenagoras', 'Demetrius of Pharos', 'Menippus', 'Taurion', 'Nicanor', 'Leontius', 'Didas'] },
  egypt: { era: 'punic', seat: 'egypt', name: 'Ptolemaic Kingdom', adj: 'Ptolemaic', key: 'ptolem', leader: 'Ptolemy IV', style: 'merchant',
    who: 'King of Egypt from 221 to 204 BC, victor at Raphia with elephants on the field. Loves feasts, plays and absurdly large ships, and built a shrine to Homer. Genial, vain, easily bored by detail, and very rich.',
    cities: [['Alexandria', 29.9, 31.2], ['Memphis', 31.2, 29.9], ['Naucratis', 30.6, 30.9], ['Paraetonium', 27.2, 31.4], ['Cyrene', 21.9, 32.8], ['Berenice', 20.1, 32.1], ['Itanos', 26.3, 35.3], ['Pelusium', 32.5, 31]],
    mayors: ['Sosibius', 'Arsinoe', 'Aristophanes of Byzantium', 'Agathocles', 'Agathoclea'],
    generals: ['Polycrates of Argos', 'Andromachus', 'Echecrates', 'Phoxidas', 'Tlepolemus', 'Scopas'] },
  pergamon: { era: 'punic', seat: 'bosporus', name: 'Kingdom of Pergamon', adj: 'Pergamene', key: 'pergam', leader: 'Attalus I', style: 'merchant',
    who: 'King of Pergamon from 241 to 197 BC. Refused to pay the Galatians, beat them, and took the title of king. Collector of art, faithful husband, careful friend of Rome. Warm, shrewd, and proud of having risen by his own merit.',
    cities: [['Pergamon', 27.2, 39.1], ['Elaea', 27, 38.9], ['Ephesus', 27.3, 37.9], ['Smyrna', 27.1, 38.4], ['Cyzicus', 27.9, 40.4], ['Sardis', 28, 38.5], ['Thyatira', 27.8, 38.9], ['Aegina', 23.5, 37.7]],
    mayors: ['Apollonis', 'Epigonus', 'Antigonus of Carystus', 'Philetaerus'],
    generals: ['Epigenes', 'Dionysodorus', 'Eumenes', 'Athenaeus'] },
  england: { era: 'cross', seat: 'london', name: 'Kingdom of England', adj: 'English', key: 'engl', leader: 'Richard I', style: 'warrior',
    who: 'King of England from 1189 to 1199, called the Lionheart, who spent most of his reign on crusade or defending his French lands. Soldier, poet, generous to brave enemies, hopeless with money. Loves a dare and despises cowardice.',
    cities: [['London', -.1, 51.5], ['York', -1.1, 54], ['Winchester', -1.3, 51.1], ['Bristol', -2.6, 51.5], ['Norwich', 1.3, 52.6], ['Exeter', -3.5, 50.7], ['Lincoln', -.5, 53.2], ['Rouen', 1.1, 49.4], ['Bordeaux', -.6, 44.8]],
    mayors: ['Eleanor of Aquitaine', 'Hubert Walter', 'William Longchamp', 'Joan of England', 'Walter of Coutances', 'Hugh of Lincoln', 'Roger of Howden'],
    generals: ['William Marshal', 'Robert de Breteuil', 'Mercadier', 'Robert of Thornham', 'Baldwin of Béthune', 'Andrew of Chauvigny', 'Ranulf de Blondeville'] },
  france: { era: 'cross', seat: 'paris', name: 'Kingdom of France', adj: 'French', key: 'fren', leader: 'Philip Augustus', style: 'merchant',
    who: 'King of France from 1180 to 1223, who paved Paris, walled it, and took Normandy from the English kings. Cold, patient, nervous of his health and very cunning. Prefers a clever treaty to a brave charge, and reads every line of it.',
    cities: [['Paris', 2.4, 48.9], ['Orléans', 1.9, 47.9], ['Reims', 4, 49.2], ['Bourges', 2.4, 47.1], ['Tours', .7, 47.4], ['Lyon', 4.8, 45.8], ['Toulouse', 1.4, 43.6], ['Amiens', 2.3, 49.9], ['Laon', 3.6, 49.6]],
    mayors: ['Maurice de Sully', 'Adela of Champagne', 'Brother Guérin', 'Marie de Champagne', 'Rigord', 'Peter the Chanter', 'Isabella of Hainault'],
    generals: ['William des Barres', 'Hugh of Burgundy', 'Philip of Dreux', 'Robert of Dreux', 'Philip of Alsace', 'Theobald of Blois', 'Cadoc'] },
  empire: { era: 'cross', seat: 'germany', name: 'Holy Roman Empire', adj: 'Imperial', key: 'imperial', leader: 'Frederick Barbarossa', style: 'warrior',
    who: 'Holy Roman Emperor from 1155 until he drowned on crusade in 1190, named for his red beard. Fought the cities of northern Italy for decades. Majestic, energetic, with a strong sense of rank and law. Forgives those who kneel.',
    cities: [['Nuremberg', 11.1, 49.5], ['Frankfurt', 8.7, 50.1], ['Aachen', 6.1, 50.8], ['Augsburg', 10.9, 48.4], ['Lübeck', 10.7, 53.9], ['Vienna', 16.4, 48.2], ['Regensburg', 12.1, 49], ['Milan', 9.2, 45.5], ['Mainz', 8.3, 50]],
    mayors: ['Herrad of Landsberg', 'Philip of Heinsberg', 'Hildegard of Bingen', 'Conrad of Wittelsbach', 'Beatrice of Burgundy', 'Wichmann of Magdeburg', 'Godfrey of Viterbo'],
    generals: ['Henry the Lion', 'Frederick of Swabia', 'Otto of Wittelsbach', 'Leopold of Austria', 'Markward of Annweiler', 'Henry of Kalden', 'Christian of Mainz'] },
  byzantium: { era: 'cross', seat: 'bosporus', name: 'Byzantine Empire', adj: 'Byzantine', key: 'byzant', leader: 'Isaac II Angelos', style: 'merchant',
    who: 'Byzantine emperor from 1185 to 1195, raised to the throne by a crowd in the great church. Loves buildings, baths and splendid clothes, fears plots, and bargains with everyone at once, Saladin and the crusaders included. Ornate, anxious, polite.',
    cities: [['Constantinople', 29, 41], ['Adrianople', 26.6, 41.7], ['Nicaea', 29.7, 40.4], ['Thessalonica', 22.9, 40.6], ['Philippopolis', 24.8, 42.1], ['Athens', 23.7, 38], ['Smyrna', 27.1, 38.4], ['Dyrrhachium', 19.5, 41.3], ['Corinth', 22.9, 37.9]],
    mayors: ['Niketas Choniates', 'Euphrosyne', 'Michael Choniates', 'Theodore Balsamon', 'Margaret of Hungary', 'Eustathius'],
    generals: ['Alexios Branas', 'Manuel Kamytzes', 'John Kantakouzenos', 'Basil Vatatzes', 'Constantine Angelos', 'Alexios Gidos'] },
  ayyubid: { era: 'cross', seat: 'egypt', name: 'Ayyubid Sultanate', adj: 'Ayyubid', key: 'ayyub', leader: 'Saladin', style: 'warrior',
    who: 'Sultan of Egypt and Syria from 1174 to 1193, who retook Jerusalem in 1187 and spared its people. Courteous even to enemies, generous until the treasury is empty, devout and determined. Takes an oath very seriously and expects the same.',
    cities: [['Cairo', 31.2, 30], ['Alexandria', 29.9, 31.2], ['Damietta', 31.8, 31.4], ['Barqa', 20.9, 32.5], ['Tripoli', 13.2, 32.9], ['Faiyum', 30.8, 29.3], ['Rosetta', 30.4, 31.4], ['Bilbeis', 31.6, 30.4]],
    mayors: ['al-Qadi al-Fadil', 'Sitt al-Sham', 'Maimonides', 'Baha ad-Din', 'Ismat ad-Din', 'Imad ad-Din', 'Ibn Mammati'],
    generals: ['al-Adil', 'Taqi al-Din', 'Gökböri', 'Qaraqush', 'al-Afdal', 'al-Mashtub'] },
  england2: { era: 'armada', seat: 'london', name: 'Kingdom of England', adj: 'English', key: 'engl', leader: 'Elizabeth I', style: 'merchant',
    who: 'Queen of England from 1558 to 1603, who saw off the Spanish Armada in 1588. Brilliant, thrifty, fluent in half a dozen languages, and a master of putting off a decision until it suits. Enjoys wit, punishes presumption, counts every penny.',
    cities: [['London', -.1, 51.5], ['York', -1.1, 54], ['Bristol', -2.6, 51.5], ['Plymouth', -4.1, 50.4], ['Norwich', 1.3, 52.6], ['Newcastle', -1.6, 55], ['Portsmouth', -1.1, 50.8], ['Dublin', -6.3, 53.3], ['Dover', 1.3, 51.1]],
    mayors: ['William Cecil', 'Bess of Hardwick', 'Francis Walsingham', 'William Shakespeare', 'Mary Sidney', 'John Dee', 'Francis Bacon', 'Robert Cecil'],
    generals: ['Francis Drake', 'Walter Raleigh', 'John Norreys', 'Francis Vere', 'Robert Devereux', 'Charles Howard', 'John Hawkins', 'Martin Frobisher', 'Peregrine Bertie'] },
  france2: { era: 'armada', seat: 'paris', name: 'Kingdom of France', adj: 'French', key: 'fren', leader: 'Henry IV', style: 'warrior',
    who: 'King of France from 1589 to 1610, who fought for his crown at the head of his cavalry and ended the wars of religion with the Edict of Nantes. Cheerful, informal, brave, fond of jokes and good food. Bears no grudges once a deal is done.',
    cities: [['Paris', 2.4, 48.9], ['Lyon', 4.8, 45.8], ['Rouen', 1.1, 49.4], ['Bordeaux', -.6, 44.8], ['Marseille', 5.4, 43.3], ['Nantes', -1.6, 47.2], ['Toulouse', 1.4, 43.6], ['Dijon', 5, 47.3], ['Orléans', 1.9, 47.9]],
    mayors: ['Maximilien de Béthune', 'Gabrielle d’Estrées', 'Michel de Montaigne', 'Catherine de Bourbon', 'Olivier de Serres', 'François Viète', 'Jean Bodin'],
    generals: ['François de La Noue', 'Armand de Biron', 'Lesdiguières', 'Henri de Turenne', 'Crillon', 'Jean d’Aumont', 'Charles de Biron', 'Henri de Montmorency'] },
  spain: { era: 'armada', seat: 'madrid', name: 'Kingdom of Spain', adj: 'Spanish', key: 'spa', leader: 'Philip II of Spain', style: 'merchant',
    who: 'King of Spain from 1556 to 1598, ruler of an empire on which the sun never set, run from a desk in the Escorial. Works through every paper himself, writes notes in the margins, and decides slowly. Formal, devout, courteous, relentless.',
    cities: [['Madrid', -3.7, 40.4], ['Seville', -6, 37.4], ['Barcelona', 2.2, 41.4], ['Valencia', -.4, 39.5], ['Valladolid', -4.7, 41.7], ['Lisbon', -9.1, 38.7], ['Zaragoza', -.9, 41.7], ['Granada', -3.6, 37.2], ['Toledo', -4, 39.9], ['Naples', 14.3, 40.8]],
    mayors: ['Juan de Herrera', 'Teresa of Ávila', 'Miguel de Cervantes', 'Isabella Clara Eugenia', 'El Greco', 'Ana de Mendoza', 'Juan de Idiáquez', 'Cristóbal de Moura'],
    generals: ['Alexander Farnese', 'Álvaro de Bazán', 'Medina Sidonia', 'Cristóbal de Mondragón', 'Francisco Verdugo', 'Juan del Águila', 'Alonso de Leyva'] },
  ottoman: { era: 'armada', seat: 'bosporus', name: 'Ottoman Empire', adj: 'Ottoman', key: 'ottoman', leader: 'Murad III', style: 'warrior',
    who: 'Ottoman sultan from 1574 to 1595, who rarely left his palace while his armies fought Persia and the Habsburgs. Poet, clock and book collector, interested in dreams and the stars. Speaks from a great height, listens to his mother and wife, and expects gifts.',
    cities: [['Constantinople', 29, 41], ['Edirne', 26.6, 41.7], ['Bursa', 29.1, 40.2], ['Salonica', 22.9, 40.6], ['Sofia', 23.3, 42.7], ['Belgrade', 20.5, 44.8], ['Athens', 23.7, 38], ['Buda', 19, 47.5], ['Cairo', 31.2, 30], ['Smyrna', 27.1, 38.4]],
    mayors: ['Safiye Sultan', 'Mimar Sinan', 'Nurbanu Sultan', 'Mustafa Âli', 'Taqi ad-Din', 'Ismihan Sultan', 'Bâkî'],
    generals: ['Koca Sinan Pasha', 'Ferhad Pasha', 'Osman Pasha', 'Uluç Ali', 'Lala Mustafa Pasha', 'Hasan Predojević'] },
  poland: { era: 'armada', seat: 'krakow', name: 'Polish-Lithuanian Commonwealth', adj: 'Polish', key: 'pol', leader: 'Sigismund III', style: 'merchant',
    who: 'King of Poland from 1587 to 1632 and for a while of Sweden too, elected by the nobles and forever bargaining with them. Paints, works gold and plays music. Reserved, devout, stiff in company, and stubborn about his rights.',
    cities: [['Kraków', 19.9, 50.1], ['Warsaw', 21, 52.2], ['Gdańsk', 18.7, 54.3], ['Vilnius', 25.3, 54.7], ['Poznań', 16.9, 52.4], ['Lwów', 24, 49.8], ['Kyiv', 30.5, 50.5], ['Riga', 24.1, 56.9], ['Lublin', 22.6, 51.2]],
    mayors: ['Anna Jagiellon', 'Lew Sapieha', 'Piotr Skarga', 'Sebastian Klonowic', 'Krystyna Radziwiłł', 'Jan Kochanowski'],
    generals: ['Jan Zamoyski', 'Stanisław Żółkiewski', 'Krzysztof Radziwiłł', 'Jan Karol Chodkiewicz', 'Konstanty Ostrogski'] },
  numidia: { era: 'punic', seat: 'cirta', name: 'Kingdom of Numidia', adj: 'Numidian', key: 'numid', leader: 'Masinissa', style: 'warrior',
    who: 'King of the Numidians from about 202 to 148 BC, who left Carthage for Rome and helped win Zama with his horsemen. United the tribes, planted fields where there had been pasture, and still rode bareback in old age. Bold, watchful, long in memory, and always ready to test a border.',
    cities: [['Cirta', 6.6, 36.4], ['Thugga', 9.2, 36.4], ['Zama', 9.1, 35.9], ['Theveste', 8.1, 35.4], ['Iol', 2.2, 36.6], ['Icosium', 3.1, 36.8], ['Siga', -1.5, 35.2], ['Capsa', 8.8, 34.4]],
    mayors: ['Micipsa', 'Mastanabal', 'Capussa', 'Hiempsal'],
    generals: ['Gulussa', 'Naravas', 'Vermina', 'Lacumazes', 'Jugurtha'] },
  seleucid: { era: 'punic', seat: 'antioch', name: 'Seleucid Empire', adj: 'Seleucid', key: 'seleuc', leader: 'Antiochus III', style: 'warrior',
    who: 'King from 222 to 187 BC, called the Great, who marched as far as the borders of India to win back his forefathers’ lands and later gambled on war with Rome. Tireless, grand, sure of his right to rule, and generous to cities that open their gates.',
    cities: [['Antioch', 36.2, 36.2], ['Laodicea', 35.8, 35.5], ['Tarsus', 34.9, 36.9], ['Damascus', 36.3, 33.5], ['Tyre', 35.2, 33.3], ['Side', 31.4, 36.8], ['Jerusalem', 35.2, 31.8], ['Apamea', 36.4, 35.4]],
    mayors: ['Hermeias', 'Laodice', 'Apollophanes', 'Hegesianax', 'Zeuxis'],
    generals: ['Achaeus', 'Polyxenidas', 'Theodotus the Aetolian', 'Diognetus', 'Minnion'] },
  castile: { era: 'cross', seat: 'madrid', name: 'Kingdom of Castile', adj: 'Castilian', key: 'castil', leader: 'Alfonso VIII', style: 'merchant',
    who: 'King of Castile from 1158 to 1214, crowned as a small child. Won Cuenca, was badly beaten at Alarcos and came back to win at Las Navas de Tolosa. Brought scholars to Palencia and married a daughter of Eleanor of Aquitaine. Patient, courteous, and unwilling to stay beaten.',
    cities: [['Toledo', -4, 39.9], ['Burgos', -3.7, 42.3], ['Segovia', -4.1, 40.9], ['Cuenca', -2.1, 40.1], ['Valladolid', -4.7, 41.7], ['Soria', -2.5, 41.8], ['Palencia', -4.5, 42], ['Ávila', -4.7, 40.7]],
    mayors: ['Eleanor of England', 'Rodrigo Jiménez de Rada', 'Berenguela of Castile', 'Martín López de Pisuerga', 'Gonzalo Pérez'],
    generals: ['Diego López de Haro', 'Nuño Pérez de Lara', 'Fernando Núñez de Lara', 'Álvaro Núñez de Lara', 'Gonzalo Núñez de Lara'] },
  hungary: { era: 'cross', seat: 'hungary', name: 'Kingdom of Hungary', adj: 'Hungarian', key: 'hungar', leader: 'Béla III', style: 'merchant',
    who: 'King of Hungary from 1172 to 1196, raised at the court of Constantinople, where he was once heir to the throne. Had petitions put in writing, and was among the richest rulers of his day. Tall, calm, worldly, and careful to stay friends with both east and west.',
    cities: [['Esztergom', 18.7, 47.8], ['Székesfehérvár', 18.4, 47.2], ['Pécs', 18.2, 46.1], ['Győr', 17.6, 47.7], ['Zagreb', 16, 45.8], ['Eger', 20.4, 47.9], ['Szeged', 20.1, 46.3], ['Buda', 19, 47.5]],
    mayors: ['Agnes of Antioch', 'Margaret of France', 'Lucas of Esztergom', 'Job of Esztergom'],
    generals: ['Ampud', 'Mog', 'Farkas Gatal', 'Dominic'] },
  almohad: { era: 'cross', seat: 'marrakesh', name: 'Almohad Caliphate', adj: 'Almohad', key: 'almohad', leader: 'Yaqub al-Mansur', style: 'warrior',
    who: 'Caliph from 1184 to 1199, lord of Morocco and al-Andalus, who beat Castile at Alarcos in 1195. Built the great towers of Seville and Rabat and kept the philosopher Ibn Rushd at his court. Stern, learned, exacting about justice, and quick to answer a challenge.',
    cities: [['Marrakesh', -8, 31.6], ['Fez', -5, 34], ['Rabat', -6.8, 34], ['Seville', -6, 37.4], ['Tlemcen', -1.3, 34.9], ['Ceuta', -5.3, 35.9], ['Meknes', -5.5, 33.9], ['Bougie', 5.1, 36.8]],
    mayors: ['Ibn Rushd', 'Ibn Zuhr', 'Ahmad ibn Baso', 'al-Jazuli'],
    generals: ['Abu Yahya ibn Abi Hafs', 'Ibn Sanadid', 'Abd al-Wahid ibn Abi Hafs', 'Ali ibn Reverter'] },
  denmark: { era: 'cross', seat: 'denmark', name: 'Kingdom of Denmark', adj: 'Danish', key: 'danish', leader: 'Canute VI', style: 'warrior',
    who: 'King of Denmark from 1182 to 1202, who refused homage to the Emperor and took that of Pomerania. Left much of the ruling to Archbishop Absalon and his own brother Valdemar. Quiet, pious, proud of his crown, and stubborn when a stronger neighbour leans on him.',
    cities: [['Roskilde', 12.1, 55.6], ['Ribe', 8.8, 55.3], ['Aarhus', 10.2, 56.2], ['Lund', 13.2, 55.7], ['Odense', 10.4, 55.4], ['Viborg', 9.4, 56.5], ['Aalborg', 9.9, 57], ['Schleswig', 9.6, 54.5]],
    mayors: ['Saxo Grammaticus', 'Gertrude of Bavaria', 'Anders Sunesen', 'Peder Sunesen', 'William of Æbelholt'],
    generals: ['Absalon', 'Esbern Snare', 'Valdemar of Schleswig', 'Albert of Orlamünde'] },
  sweden: { era: 'armada', seat: 'sweden', name: 'Kingdom of Sweden', adj: 'Swedish', key: 'swed', leader: 'John III', style: 'merchant',
    who: 'King of Sweden from 1568 to 1592, who took the crown from his brother Erik. Spent happily on castles and churches, wrote a church service of his own, and married a Polish princess. Learned, moody, fond of splendour, and touchy about his rank.',
    cities: [['Stockholm', 18.1, 59.3], ['Kalmar', 16.4, 56.7], ['Linköping', 15.6, 58.4], ['Örebro', 15.2, 59.3], ['Reval', 24.7, 59.4], ['Narva', 28.2, 59.4], ['Norrköping', 16.2, 58.6], ['Vadstena', 14.9, 58.4]],
    mayors: ['Gunilla Bielke', 'Erik Sparre', 'Hogenskild Bielke', 'Willem Boy'],
    generals: ['Pontus De la Gardie', 'Klas Fleming', 'Karl Horn', 'Gustaf Banér', 'Axel Leijonhufvud'] },
  denmark2: { era: 'armada', seat: 'denmark', name: 'Kingdom of Denmark', adj: 'Danish', key: 'danish', leader: 'Christian IV', style: 'merchant',
    who: 'King of Denmark and Norway from 1588 to 1648, a boy when he was crowned. Founded towns, built ships and palaces, and started trading companies, keeping an eye on every workman’s bill. Hearty, restless, loud, and certain he could do any job himself.',
    cities: [['Copenhagen', 12.6, 55.7], ['Aarhus', 10.2, 56.2], ['Ribe', 8.8, 55.3], ['Malmö', 13, 55.6], ['Aalborg', 9.9, 57], ['Odense', 10.4, 55.4], ['Flensburg', 9.4, 54.8], ['Visby', 18.3, 57.6]],
    mayors: ['Tycho Brahe', 'Sophie Brahe', 'Niels Kaas', 'Anne Catherine of Brandenburg', 'Christen Friis'],
    generals: ['Peder Munk', 'Heinrich Rantzau', 'Breide Rantzau', 'Steen Maltesen'] },
  venice: { era: 'armada', seat: 'venice', name: 'Republic of Venice', adj: 'Venetian', key: 'veneti', leader: 'Pasquale Cicogna', style: 'merchant',
    who: 'Doge of Venice from 1585 to 1595, in whose time the Rialto bridge was built in stone. Served the Republic on Crete before he was chosen. Modest, devout, dry in speech, and mindful that he speaks for a council of merchants who read the accounts.',
    cities: [['Venice', 12.3, 45.5], ['Padua', 11.9, 45.4], ['Verona', 11, 45.4], ['Zara', 15.2, 44.1], ['Corfu', 19.9, 39.6], ['Candia', 25.1, 35.3], ['Cattaro', 18.8, 42.4], ['Brescia', 10.2, 45.5]],
    mayors: ['Paolo Sarpi', 'Veronica Franco', 'Antonio da Ponte', 'Tintoretto', 'Morosina Morosini'],
    generals: ['Giacomo Foscarini', 'Giulio Savorgnan', 'Filippo Pasqualigo', 'Marcantonio Bragadin', 'Sebastiano Venier'] },
  morocco: { era: 'armada', seat: 'marrakesh', name: 'Sultanate of Morocco', adj: 'Moroccan', key: 'morocc', leader: 'Ahmad al-Mansur', style: 'warrior',
    who: 'Sultan of Morocco from 1578 to 1603, who came to the throne on the field of the battle of the three kings. Sent an army across the Sahara for the gold of Timbuktu and wrote to Elizabeth of England about sharing out Spain. Scholarly, secretive, magnificent, and patient in a game with many players.',
    cities: [['Marrakesh', -8, 31.6], ['Fez', -5, 34], ['Taroudant', -8.9, 30.5], ['Safi', -9.2, 32.3], ['Larache', -6.2, 35.2], ['Salé', -6.8, 34], ['Taza', -4, 34.2], ['Meknes', -5.5, 33.9]],
    mayors: ['Abd al-Aziz al-Fishtali', 'Lalla Masuda', 'Ahmad ibn al-Qadi', 'Abd el-Ouahed ben Messaoud'],
    generals: ['Judar Pasha', 'Mahmud ibn Zarqun', 'Mawlay Zaydan', 'Abu Faris'] },
  russia: { era: 'armada', seat: 'moscow', name: 'Tsardom of Russia', adj: 'Russian', key: 'russ', leader: 'Boris Godunov', style: 'warrior',
    who: 'Ruled Russia for the gentle Tsar Feodor from the 1580s, and was tsar himself from 1598 to 1605. Rose from a minor family, built forts along every frontier, and sent young men abroad to study. Able, soft-spoken, suspicious, and never quite sure of his seat.',
    cities: [['Moscow', 37.6, 55.8], ['Novgorod', 31.3, 58.5], ['Pskov', 28.3, 57.8], ['Smolensk', 32, 54.8], ['Tver', 35.9, 56.9], ['Tula', 37.6, 54.2], ['Kaluga', 36.3, 54.5], ['Bryansk', 34.4, 53.2]],
    mayors: ['Irina Godunova', 'Andrey Shchelkalov', 'Vasily Shchelkalov', 'Fyodor Kon'],
    generals: ['Dmitry Khvorostinin', 'Fyodor Mstislavsky', 'Ivan Shuisky', 'Peter Basmanov'] },
};
// Everyone who fits an era; the mix takes the original trio in place of its dated twins
const eraNations = e => Object.keys(ROSTER).filter(n => ROSTER[n].era === e || e === 'mix' && !['rome2', 'carthage2', 'macedon2'].includes(n));

// Real places for new towns once the lists above are used up, largest first, from Natural Earth (public domain)
const MORE = 'Casablanca,-7.6,33.6;Tel Aviv,34.8,32.1;Katowice,19,50.3;Mannheim,8.5,49.5;Birmingham,-1.9,52.5;Manchester,-2.2,53.5;Beirut,35.5,33.9;Brussels,4.3,50.8;Essen,7,51.4;Leeds,-1.6,53.8;The Hague,4.3,52.1;Adana,35.3,37;Sheffield,-1.5,53.4;Düsseldorf,6.8,51.2;Dnipro,35,48.5;Lille,3.1,50.7;Gaziantep,37.4,37.1;Rotterdam,4.5,51.9;Odessa,30.7,46.5;Salerno,14.8,40.7;Antwerpen,4.4,51.2;Tirana,19.8,41.3;Cardiff,-3.2,51.5;Nottingham,-1.2,52.9;Agadir,-9.6,30.4;Liverpool,-3,53.4;Zaporizhzhya,35.2,47.9;Saarbrücken,7,49.3;Łódź,19.5,51.8;Liège,5.6,50.6;Bonn,7.1,50.7;Ismaïlia,32.3,30.6;Kryvyy Rih,33.3,47.9;Irbid,35.8,32.5;Bur Said,32.3,31.3;Southend-on-Sea,0.7,51.6;Icel,34.6,36.8;El Mansura,31.4,31.1;Dortmund,7.5,51.5;Kenitra,-6.6,34.3;Eskişehir,30.5,39.8;Blida,2.8,36.4;Mykolayiv,32,47;Suez,32.5,30;Gliwice,18.7,50.3;Brighton,-0.2,50.8;Damanhûr,30.5,31.1;Beni Suef,31.1,29.1;Mariupol,37.6,47.1;Ostrava,18.2,49.8;Pristina,21.2,42.7;Hamah,36.7,35.2;Leicester,-1.1,52.6;Sfax,10.7,34.8;Sunderland,-1.4,54.9;Chlef,1.3,36.2;Bournemouth,-1.9,50.7;Middlesbrough,-1.2,54.6;Oujda,-1.9,34.7;Tanta,31,30.8;Khmelnytskyy,27,49.4;Eindhoven,5.5,51.4;Stoke,-2.2,53;Coventry,-1.5,52.4;Southampton,-1.4,50.9;Sevastopol,33.5,44.6;Vigo,-8.7,42.2;Karlsruhe,8.4,49;Kahramanmaraş,36.9,37.6;Palma,2.7,39.6;Denizli,29.1,37.8;La Coruña,-8.4,43.3;Reading,-1,51.5;Valletta,14.5,35.9;Bydgoszcz,18,53.1;Simferopol,34.1,44.9;Toulon,5.9,43.1;San Sebastián,-2,43.3;Haarlem,4.6,52.4;Charleroi,4.5,50.4;Belgorod,36.6,50.6;Orel,36.1,53;Bielefeld,8.5,52;Montpellier,3.9,43.6;Podolsk,37.5,55.4;Kherson,32.6,46.6;Alicante,-0.5,38.4;Gdynia,18.5,54.5;Koblenz,7.6,50.4;Galați,28,45.5;Ksar El Kebir,-5.9,35;Chemnitz,12.9,50.8;Kingston upon Hull,-0.3,53.8;Chernivtsi,25.9,48.3;İskenderun,36.2,36.6;Sumy,34.8,50.9;Swansea,-4,51.6;Sakarya,30.4,40.8;Zagazig,31.5,30.6;Batna,6.2,35.6;Al Khalil,35.1,31.5;Blackpool,-3.1,53.8;Kiel,10.1,54.3;Nancy,6.2,48.7;Lausanne,6.7,46.5;Saint-Étienne,4.4,45.4;Balıkesir,27.9,39.7;Rivne,26.3,50.6;Freiburg,7.9,48;Como,9.1,45.8;Luzern,8.3,47.1;Kirovohrad,32.3,48.5;Melun,2.7,48.5;Miskolc,20.8,48.1;Rzeszów,22,50;Ternopil,25.6,49.5;Braunschweig,10.5,52.2;Manisa,27.4,38.6;Le Havre,0.1,49.5;Ivano-Frankivsk,24.7,48.9;Luton,-0.4,51.9;Kremenchuk,33.4,49.1;Ploiești,26,44.9;Osnabrück,8,52.3;Er Rachidia,-4.4,31.9;Kolpino,30.7,59.7;Novi Sad,19.8,45.3;Skikda,6.9,36.9;Vitoria,-2.7,42.8;Banja Luka,17.2,44.8;Babruysk,29.2,53.1;Potsdam,13.1,52.4;Nablus,35.3,32.2;Kielce,20.7,50.9;Mulhouse,7.3,47.8;Oradea,21.9,47;Lutsk,25.3,50.7;Brăila,28,45.3;Kırıkkale,33.5,39.9;Santander,-3.8,43.4;Sidi bel Abbes,-0.6,35.2;Beer Sheva,34.8,31.3;Rostock,12.1,54.1;Az Zawiyah,12.7,32.8;Bergamo,9.7,45.7;Bacău,26.9,46.6;Bila Tserkva,30.1,49.8;Aydın,27.9,37.8;Burgas,27.5,42.5;Oxford,-1.2,51.8;Klaipėda,21.1,55.7;Angers,-0.5,47.5;Mostaganem,0.1,35.9;Gibraltar,-5.3,36.1;Olsztyn,20.5,53.8;Marbella,-4.9,36.5;Ruse,26,43.9;Tiarat,1.3,35.4;Kramatorsk,37.5,48.7;Corum,35,40.5;Mataró,2.5,41.5;Shibin el Kom,31,30.6;Castello,-0.1,40;El Jadida,-8.5,33.3;Zuwara,12.1,32.9;Almería,-2.4,36.8;El Arish,33.8,31.1;El Oued,6.9,33.4;Treviso,12.2,45.7;Nyíregyháza,21.7,48;Ouargla,5.3,32;Modena,10.9,44.7;Saida,35.4,33.6;Ulm,10,48.4;Isparta,30.5,37.8;Prizren,20.8,42.2;Kragujevac,20.9,44;Pitești,24.9,44.9;Rijeka,14.5,45.3;Djelfa,3.3,34.7;Čačak,20.3,43.9;Nîmes,4.4,43.8;Arad,21.3,46.2;Baranavichy,26,53.1;Würzburg,10,49.8;Oldenburg,8.2,53.1;Parma,10.3,44.8;Elbasan,20.1,41.1;Zenica,17.9,44.2;Ingolstadt,11.4,48.8;Mostar,17.8,43.4;Tartus,35.9,34.9;Lecce,18.1,40.4;Settat,-7.6,33;Zarzis,11.1,33.5;Albacete,-1.9,39;Melitopol,35.4,46.8;Tiraspol,29.6,46.9;Afyon,30.6,38.8;Zonguldak,31.8,41.4;Sibiu,24.1,45.8;Barysaw,28.5,54.2;Lemosos,33,34.7;Uşak,29.4,38.7;Kerch,36.5,45.4;Dundee,-3,56.5;Nazareth,35.3,32.7;Bălți,27.9,47.8;Uzhgorod,22.3,48.6;M’sila,4.5,35.7;Tirgu Mures,24.6,46.6;Jijel,5.8,36.8;Aix-en-Provence,5.4,43.5;Gharyan,13,32.2;Perpignan,2.9,42.7;Dar’a,36.1,32.6;Podgorica,19.3,42.5;Le Mans,0.2,48;Tuzla,18.7,44.6;Huelva,-6.9,37.3;Tizi-Ouzou,4,36.7;Kafr el Sheikh,30.9,31.1;Ipswich,1.2,52.1;Logroño,-2.4,42.5;Stara Zagora,25.6,42.4;Béchar,-2.2,31.6;Saïda,0.1,34.8;Arnhem,5.9,52;Melilla,-3,35.3;Peterborough,-0.2,52.6;Bordj Bou Arréridj,4.8,36.1;Bizerte,9.9,37.3;Göttingen,9.9,51.5;Bremerhaven,8.6,53.6;Baia Mare,23.6,47.7;Serpukhov,37.4,54.9;Orsha,30.4,54.5;Souk Ahras,7.9,36.3;Ravenna,12.2,44.4;’s-Hertogenbosch,5.3,51.7;Touggourt,6.1,33.1;Šiauliai,23.3,55.9;Opole,17.9,50.7;Ferrara,11.6,44.9;Buzău,26.8,45.2;Nikopol,34.4,47.6;Tokat,36.6,40.3;Idlib,36.6,35.9;Karabük,32.6,41.2;Cambridge,0.1,52.2;Besançon,6,47.2;Surt,16.6,31.2;Elbląg,19.4,54.2;Panevežys,24.4,55.7;Leeuwarden,5.8,53.3;Ghardaia,3.7,32.5;Zlín,17.7,49.2;Drohobych,23.5,49.3;Guelma,7.4,36.5;Maastricht,5.7,50.9;Tekirdağ,27.5,41;Karaman,33.2,37.2;Tetovo,21,42;Udine,13.2,46.1;Pleven,24.6,43.4;Zielona Góra,15.5,52;Berdyansk,36.8,46.8;Ourense,-7.9,42.3;Setúbal,-8.9,38.5;Jaén,-3.8,37.8;Nizhyn,31.9,51.1;Goulimine,-10.1,29;Nabeul,10.7,36.5;Botoșani,26.7,47.7;Maribor,15.7,46.5;Kecskemét,19.7,46.9;Satu Mare,22.9,47.8;Mazyr,29.3,52;Zwolle,6.1,52.5;Daugavpils,26.5,55.9;Bouïra,3.9,36.4;Szombathely,16.6,47.2;Szolnok,20.2,47.2;Kaposvár,17.8,46.4;Mascara,0.1,35.4;Barletta,16.3,41.3;Trento,11.1,46.1;Rimnicu Vilcea,24.4,45.1;Koszalin,16.2,54.2;Obninsk,36.6,55.1;Luxembourg,6.1,49.6;Västerås,16.6,59.6;Pardubice,15.8,50;Namur,4.9,50.5;Annecy,6.1,45.9;Lugano,9,46;Yevpatoriya,33.4,45.2;Pec,20.3,42.7;Focșani,27.2,45.7;Cottbus,14.3,51.8;Prijedor,16.7,45;Jena,11.6,50.9;Gera,12.1,50.9;Konotop,33.2,51.2;Velikiye Luki,30.5,56.3;Piatra-Neamt,26.4,46.9;Grudziądz,18.8,53.5;Liberec,15.1,50.8;Maladzyechna,26.9,54.3;Novara,8.6,45.5;Oum el Bouaghi,7.1,35.8;Lida,25.3,53.9;Subotica,19.7,46.1;České Budějovice,14.5,49;Zheleznogorsk,35.4,52.4;Slavonski Brod,18,45.2;Bafra,35.9,41.6;Târgu Jiu,23.3,45;Shostka,33.5,51.9;Schwerin,11.4,53.6;Bolu,31.6,40.7;Sliven,26.3,42.7;Bolzano,11.4,46.5;Catanzaro,16.6,38.9;Hradec Králové,15.8,50.2;Osijek,18.7,45.6;Al Aqabah,35.1,29.5;Dobrich,27.8,43.6;Prešov,21.2,49;Kırşehir,34.2,39.1;Usti Nad Labem,14.1,50.7;Samandagi,35.9,36.1;Polatlı,32.1,39.6;Bath,-2.4,51.4;Rosenheim,12.1,47.9;Tulcea,28.8,45.2;Calais,1.8,51;Ereğli,34.1,37.5;Arezzo,11.9,43.5;Helsingborg,12.7,56;Mons,3.9,50.4;Niğde,34.7,38;Lüleburgaz,27.4,41.4;Drammen,10.2,59.7;Klagenfurt,14.3,46.6;Gatchina,30.1,59.6;Vlorë,19.5,40.5;Brovary,30.8,50.5;Târgoviște,25.5,44.9;Yozgat,34.8,39.8;Çanakkale,26.4,40.1;Uman,30.2,48.8;Žilina,18.7,49.2;Shumen,26.9,43.3;Bitola,21.3,41;Lorca,-1.7,37.7;Shchekino,37.5,54;Versailles,2.1,48.8;Liepaga,21,56.5;Lorient,-3.4,47.8;Londonderry/Derry,-7.3,55;Reșița,21.9,45.3;Amasya,35.8,40.7;Wiener Neustadt,16.2,47.8;Pernik,23,42.6;Gießen,8.7,50.6;Banská Bystrica,19.1,48.7;Kilis,37.1,36.7;Fier,19.6,40.7;Qasserine,8.8,35.2;Béziers,3.2,43.4;Bistrița,24.5,47.1;Klin,36.7,56.3;Al Karak,35.7,31.2;Nabatiye et Tahta,35.5,33.4;Khaskovo,25.6,41.9;Yalta,34.2,44.5;Inowrocław,18.2,52.8;Slatina,24.4,44.4;Kupyansk,37.6,49.7;Biel,7.3,47.2;Zahlé,35.9,33.9;La Rochelle,-1.1,46.2;Nevşehir,34.7,38.6;Agrinio,21.4,38.6;Greenock,-4.8,55.9;Karlstad,13.5,59.4;Skien,9.6,59.2;Roanne,4.1,46;Călărași,27.3,44.2;Korosten,28.7,51;Guadalajara,-3.2,40.6;As Suwayda,36.6,32.7;Esbjerg,8.5,55.5;Kalamata,22.1,37;Vratsa,23.6,43.2;Çankırı,33.6,40.6;Kovel,24.7,51.2;Asti,8.2,44.9;Saint Gallen,9.4,47.4;Scarborough,-0.4,54.3;Tatabánya,18.4,47.5;Trnava,17.6,48.4;Ouezzane,-5.6,34.8;Vaslui,27.7,46.6;Hasselt,5.3,50.9;Potenza,15.8,40.6;Ayr,-4.6,55.5;Ragusa,14.7,36.9;L’Aquila,13.4,42.4;El Bayadh,1,33.7;Jelgava,23.7,56.7;Aleksin,37.1,54.5;Nalut,11,31.9;Klintsy,32.2,52.8;Bani Walid,14,31.8;Békéscsaba,21.1,46.7;Borås,12.9,57.7;Arras,2.8,50.3;Zrenjanin,20.4,45.4;Sefra,-0.6,32.8;Rzhev,34.3,56.3;Cahul,28.2,45.9;Zalău,23.1,47.2;Tataouine,10.5,33;Assen,6.6,53;Tikhvin,33.5,59.6;Veszprém,17.9,47.1;Zalaegerszeg,16.8,46.8;Benevento,14.7,41.1;Medenine,10.4,33.4;Pula,13.8,44.9;Stralsund,13.1,54.3;Civitavecchia,11.8,42.1;Portimão,-8.5,37.1;Coburg,11,50.3;Cherbourg,-1.6,49.7;Sfintu-Gheorghe,25.8,45.9;Crotone,17.1,39.1;Linares,-3.6,38.1;Växjö,14.8,56.9;Béja,9.2,36.7;Solnechnogorsk,37,56.2;Korçë,20.8,40.6;Kırklareli,27.2,41.7;Agen,0.6,44.2;Borovichi,33.9,58.4;Tiznit,-9.7,29.7;Al Mafraq,36.2,32.3;Roslavl,32.9,54;Hof,11.9,50.3;Seres,23.5,41.1;Ełk,22.3,53.8;Halmstad,12.9,56.7;Vyazma,34.3,55.2;Brive,1.5,45.2;Karlovac,15.5,45.5;Tarbes,0.1,43.2;Ajaccio,8.7,41.9;Aveiro,-8.7,40.6;Illichivsk,30.7,46.3;Andorra,1.5,42.5;Jihlava,15.6,49.4;Vyshnniy Volochek,34.6,57.6;St.-Brieuc,-2.8,48.5;Alexandroupoli,25.9,40.8;Slobozia,27.4,44.6;Siena,11.3,43.3;Kimry,37.3,56.9;Emden,7.2,53.4;Jendouba,8.7,36.5;Vejle,9.5,55.7;Kyustendil,22.7,42.3;Campobasso,14.7,41.6;Xanthi,24.9,41.1;Passau,13.4,48.6;Ma’an,35.7,30.2;Ad Nabk,36.7,34;Waterford,-7.1,52.3;Timimoun,0.3,29.2;Larnaka,33.6,34.9;Torzhok,35,57;Muğla,28.4,37.2;El Kef,8.7,36.2;Mtsensk,36.5,53.3;Montana,23.2,43.4;Lamia,22.4,38.9;Berat,20,40.7;Safonovo,33.2,55.1;Middelburg,3.6,51.5;Kohtla-Järve,27.3,59.4;Nevers,3.2,47;Komatini,25.4,41.1;Shebekino,36.9,50.4;Chernyakhovsk,21.8,54.6;Leiria,-8.8,39.7;Trollhättan,12.3,58.3;Pärnu,24.5,58.4;Voznesensk,31.3,47.6;Dzhankoy,34.4,45.7;Novozybkov,31.9,52.5;Sovetsk,21.9,55.1;Vichy,3.4,46.1;Ventspils,21.6,57.4;Dieppe,1.1,49.9;Lovec,24.7,43.1;Sdid Bouzid,9.5,35;Miercurea Cuic,25.5,46.4;Auxerre,3.6,47.8;Lushnjë,19.7,40.9;Faro,-7.9,37;Haugesund,5.3,59.4;Bilecik,30,40.1;Luga,29.8,58.7;Pogradec,20.7,40.9;Perth,-3.4,56.4;Salgótarján,19.8,48.1;Tozeur,8.1,33.9;Kirov,34.3,54.1;Tønsberg,10.4,59.3;Dundalk,-6.4,54;Rēzekne,27.3,56.5;Chur,9.5,46.9;Razgrad,26.5,43.5;Šibenik,15.9,43.7;Moss,10.7,59.4;Drogheda,-6.4,53.7;Vaduz,9.5,47.1;Slantsy,28.1,59.1;Paphos,32.4,34.8;Beja,-7.9,38;Douglas,-4.5,54.1;Vác,19.1,47.8;Karlskrona,15.6,56.2;Bezhetsk,36.7,57.8;Bragança,-6.8,41.8;Staraya Russa,31.4,58;Szekszárd,18.7,46.3;Aosta,7.3,45.7;Vibo Valentia,16.1,38.7;Schaffhausen,8.6,47.7;Dyatkovo,34.3,53.6;Castelo Branco,-7.5,39.8;Fribourg,7.1,46.8;Kristianstad,14.1,56;Guarda,-7.3,40.5;El Goléa,2.9,30.6;Neuchâtel,6.9,47;Dumfries,-3.6,55.1;Arendal,8.8,58.5;San Marino,12.4,43.9;Santarém,-8.7,39.2;Mitilini,26.6,39.1;Svendborg,10.6,55.1;Hillerød,12.3,55.9;Sion,7.4,46.2;Nyköping,17,58.8;Siliana,9.4,36.1;Bregenz,9.8,47.5;Hios,26.1,38.4;Tralee,-9.7,52.3;Viseu,-7.9,40.7;Arlon,5.8,49.7;Mizdah,13,31.4;At Tafilah,35.6,30.8;Nelidovo,32.8,56.2;Bologoye,34.1,57.9;Covilhã,-7.5,40.3;Frederikshavn,10.5,57.4;Lgov,35.3,51.7;Gjirokastër,20.1,40.1;Dubăsari,29.2,47.3;Siwa,25.5,29.2;Pirgos,21.4,37.7;Frauenfeld,8.9,47.6;Kilkenny,-7.3,52.7;Krujë,19.8,41.5;Omagh,-7.3,54.6;Penzance,-5.6,50.1;Viljandi,25.6,58.4;Kebili,9,33.7;Ben Gardane,11.2,33.1;Hun,15.9,29.1;Lezhë,19.7,41.8;Hassi Messaoud,6.1,31.7;Kukës,20.4,42.1;Vila Real,-7.7,41.3;Zaghouan,10.1,36.4;Portalegre,-7.4,39.3;Viana Do Castelo,-8.8,41.7;Aarau,8,47.4;Burrel,20,41.6;Sarandë,20,39.9;Mariestad,13.8,58.7;Peshkopi,20.4,41.7;Abadla,-2.7,31;El Daba,28.4,31;Schwyz,8.6,47;Çorovodë,20.2,40.5;Eisenstadt,16.5,47.8;Librazhd,20.4,41.2;Ermoupoli,24.9,37.5;Killarney,-9.5,52.1;Haapsalu,23.5,58.9;Gramsh,20.2,40.9;Përmet,20.4,40.2;An Nabk,37.3,31.3;Fort William,-5.1,56.8;Sarnen,8.2,46.9;Sitia,26.1,35.2;Shannon,-8.9,52.7;Kirkwall,-3,59;Bajram Curri,20.1,42.3;Ersekë,20.7,40.3;El Alamein,28.9,30.8;Salum,25.2,31.6;Sorø,11.6,55.4;Wick,-3.1,58.4;Awjilah,21.3,29.1;Pukë,19.9,42;Diekirch,6.2,49.9;Muineachan,-7,54.2;Glarus,9.1,47.1;Béni Ounif,-1.3,32;Qaminis,20,31.7;Polygyros,23.5,40.4;Ros Comain,-8.2,53.6;Al Qunaytirah,35.8,33.1;Grevenmacher,6.4,49.7;Dehibat,10.7,32;Donegal,-8.1,54.7;Maradah,19.2,29.2;Al Bayda,21.6,32.8;Al Jaghbub,24.5,29.8;Dirj,10.5,30.2;Gubkin,37.4,51.3;El Agheila,19.2,30.3;As Sidr,18.3,30.7;Chernobyl,30.1,51.4'.split(';').map(x => { const [n, a, b] = x.split(','); return [n, +a, +b]; });

// Europe and the Mediterranean, from Natural Earth coastlines, ranges and deserts (public domain), about 45 km to a hex. Narrow straits (Dover,
// Gibraltar, Messina, the Dardanelles, the Bosporus and the Danish belts) are joined. EUROPE_2 is the same land at about 33 km to a hex, for the large
// real map. EUROPE_1 is the first, coarse version, kept for games begun on it.
const EUROPE = { w: 74, h: 78, dx: .64, dy: .39, top: 59.6, left: -10.2, rows: [
  '........................hhmhmfpfpfffphfphfppf.........fhfppppfppphpphpfppp', '.........................mmmhhp..ffppppppfpp........fffffffffppfffffpphhff',
  '..........p..............phhhp...ffpphpppf.........p.pppphfpfppffppfffppfp', '.....f.ppp................hp.....ffpfhppfp........p...pppphphppppfpppffhff',
  '.......fff........................fffpffhp............ppfpfphfppffpfffffff', '.....ffmhhfhp..................p..fpppfff...f....pf...hpfpffffffffppppppff',
  '.......hhffpp................phf...ppfpfff.......ppppfffpfpfffpppfphhfpfpp', '......ffhhfp.................pfp...ppfffp.......fpffpffppppppppfphppffpfhf',
  '.......fhhf..................pfff...pppff........pphpffppppfffpppppphpfpfp', '........ppff................hfp...fhpf..........fphfffppfffpffffpppppffppf',
  '.......f.fpff................fppppfppp...........hppffhhpfpppppfffpffpfffp', '...pff..phffp................ffp..p..............fphfppfppfffffppfffpfffpp',
  '...ppff...fphp................f............hp..fpphfpfpppfpffppfffpfffppfp', '..pfppp...hhhhf..............fpf...fp....pppfphppfppffpfpfpfppffpffffpppfp',
  '.pphpp.....hpfpp..............ffppppff.ffhfhfppfppfpfffppphffpphppppfpfphf', 'fpfppf.....ffff............fhppppfppppfppfpfffpppfpffppppppppppppffpfpfffp',
  '.fffpp...phpppfp........pppfffpffpfffphfppppfppphppfpfpfffppfpppfphpfpffpp', '.pfppp...hffpfffpp.....ppphffpppfpppfppfffppffffpfffppfpfhppppfpffhfhppppp',
  '.phppp...hhpppppppf....ppfppphppfpphppfpfpppfpppppppppfphpfphffhfppphffppp', 'fph.....phfphppppf....pfhfpffpfffpppphppfpppfppffppffffphfppfpppppppfppppp',
  '.f........ppfpppp.....ppfppphppppfpphphpppfppppfphpfpppphffpppfpppffffpppp', '.........ppfffpppp..pffpfpppfhffppphmhppfppfpffffpfpfpffpfpffppppfppppfppf',
  '.........fhpppfph.pphppppffppfhppppfhfhphfpfffppppfppppfpppphfppfppfpppffp', '........pp........hpffphfppfphpffpphhfphfppphhhfffpppppfphfpfpppphpfppfffh',
  '..................ffpfffpfpffpfpppfpmfppphphfhmhpfhpfpffphfpfpfpfppfpfffhp', '................fppfpffppfffppffppppffphpfpmhhhmhhhhhphfhpfpppfpppfphpfppp',
  '.............ffppppfppffppffhfppfppfffhppphhhmmmhhhhhpfpppfpphpfppffpppppp', '.............ffpfpppfppffffhfffppppphppppphmmhmhmmhmhhhpfpffppfhppffppfhhp',
  '.........ppfpfppppppppphpppfhphfpppphhhfffphhhhmhhhhhhhphpppphhphpppfhhppp', '........ffpppfppppppffppffphhpfhhphfhhphffpfhfhhfhfhhmmmhpppffpfphfffpphph',
  '...........ppfppppfhpffpppffhhpmhmhmmmmhmhfffffhhphhhmhhhhhphpfppfpfpfpphf', '............hffpfpfphpffffhpmmhhhhmmmhhmhppfphpffphhmmmmmhffpfpppfpphfppff',
  '.............ppfppppppppfphhhmhmhhmhhhhmhpphpfpphphhhmmhmhhppphpppppfpphfp', '.............pppfpphpfpppphmmmmhhmmhhhmpppphppppppmmhhhhhhhpfppf.hppffp...',
  '..............pppphmhppppphhhmhhmhhhfmhpfhppfpppphhmmmhhmhhfpppp..fppfp...', '..............pfhpmhhpphhhhhpphhmpfphmhppfpfppfpfmmhhhmmmhhppp.....ppf....',
  '..............hppfhhhhppmhmmhphhfhp..fhhhhfpppppphhhhhmhhhfppp.....pphp.f.', '..............fhpphfhffhhmmhhhphhhp..hphhmhphhhpphhmmhfhfhfpfp......ppp..p',
  '..............ppppphffphhhmmpfhmhhp....hhmhmmmhphhphphfhppppf.......pp....', '.............ppppppfhpphhhmpp.pmhhh....hmhmmhmmhpppfhppfphpf..............',
  '..............hppfppppppphmh....hhhm....mmmmhhhmhhfhhphpphfph.............', '..pphhmhphh..mhphfppp..pph......phmhf....hhmhmmmmhhhmmphmmpf..............',
  '..fphmhhmhmmhmhhhhhfh...........pffhhp.....mhhmhhhffmhhhhmmp..............', '..hhhhhhfhphpfmmhmhm.........f...fpmh.......mmhhhhfhphmhmpf...............',
  '..fhffhphppfphphphhhm........hm...phhmf......hmphppfphfpfhf...............', '..phpphphppfhfhhhphp.........h....phhmfp......fppppppfpppfp........pph....',
  '..hppphphhphphpppppp................hmhhf.....pppfppppppfpff......fpfmmm..', '..hphphhpfhfppfpp............p.......fmhhp....ppppppfpppppppphhhpphpfhmhhm',
  '..pfppphhphhhhppp............ph........mhhhp..pppfppp....p....phppfphhhhph', '..hhppphfffhhfph.............hh........hhp.p..fphhp.p...phpppfphphhphhhffp',
  '..hhphhhhphppphp.............ff.........hh.....phhh......ppphhhppphfhpphhh', '.ppphhhppppppph.....f........f..........pp.....phhf......pppfhphpfpphppphp',
  '.hhphfppfphhpphh.............p...........pp.....hhhf......phfhppfhppphfhph', '.pphhhffhhmfpppp................................pfpp.....pfpphppppfppphhhp',
  '..pphhfhhhmmhph.........................pf.......pppfh...pphhhpfpphhhphpfp', '..hfhmmhhhphhh.....................hphfpp........hhpp.....phphhpfhpphhpphp',
  '..hpfhhpphhmhh......................phfp..........hf......hhhphhppphhhppfp', '..ph.hhpmmmmp.................h......hh..........hf.......phpfpphhhhhhffhp',
  '......phfhhp.........mhh.hhmmhhmh..................p........phph.phhpfphpp', '......h..........hhhmhmmhhhhmmhm.............................fp...hpp...pp',
  '.......p........mmmhmmhmmmmhhmmh........................................pp', '......m.......hhmhhhhhhmhmhmhmhhp......................................pph',
  '......fmm.p..hmhhhhmhhhmmhhmhhhhp....................fhm...........hp...ph', '......hmhhmhhhhhmhhmhhmmpfmhhhmp..................................hm....pp',
  '......hmhhhhmhhmmmhhmmhhhphhhhhm........................................mf', '.....mmhhhmhhmmmhhhmhhppfpphhpf........................................hpp',
  '....phmhhhhhhmhmmmhhpppphppppphpp......................................hhp', '..phhmhmhhhhhhhhmhpddddddddddddhp.....................................hfpd',
  '..pfhhhhhmmhhmhmmppdddddddddddddphp...............h....................php', '.hhmhhhhhhmmmmmfpddddddddddddddddpfpph.........fdhdh..................pppd',
  '.hhmhmhhhhmhhmmhddddddddddddddddddppffpp.......ddhhdd.................pppp', 'mmhhhhmhmmmhhhdddddddddddddddddddddppppp.......dddddddd..............phppd',
  '.hhmmhhmhhmmhddddddddddddddddddddddddpppp......dddddddddddd....ppp...ppppp', 'mmhmmhhmmddddddddddddddddddddddddddddddhppp....ddddddddddddd.ppppppfpppppp',
  '.hmhhhhhdddddddddddddddddddddddddddddddddpppp..ddddddddddddddddppppppppppp', 'hhmmhhmddddddddddddddddddddddddddddddddddpppfddddddddddddddddddppdhppfphph',
  'hmmhmddddddddddddddddddddddddddddddddddddddppdddddddddddddddddddpddppphphp', 'mhmmddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddpdphpppphh'] };
const EUROPE_1 = { w: 22, h: 26, dx: 1.92, dy: 1.17, top: 59.6, left: -10.2, rows: [
  '........mmmhfff..ffpff', '.hmh....h..ff...fffpff', '..hp.....pp.ff..fpffpf', '..hp.....ppp....ppffff', 'hp.hp.....ppfpffpfffpf', 'pp.hp..pppfppfpffpffpp', 'p..hpp.pppfpppfppffppp',
  '..hppppppphfhpfpppffpp', '......ppphfhfhpffppppp', '..hpppppfhfhphmfpppppp', '....ppphhhmhhppphmpppp', '....pphhmmmhhppphmmppp', '....ppphmppp.hhpphhpp.', '.h..ppphh.hp.hhmppph..',
  'phhphmh....ph..mhmhp..', 'hpphpp.....php.hphpp.h', 'phhppp...h...p.hpp.phh', 'phppp....h...h.hh..phh', 'ppphp.......hh..hp.phh', '.pph..hhhhp.p...h..hhm', '..p..hmmhpp.......h...',
  '.phhhmhhpp............', '.pmmhhhhpppp..........', 'pmmhhhhhhpppp..php....', 'hmhhhhhhhhppppphpppppp', 'mhhhhhhhhhhhhhhhhhhppp'] };
const EUROPE_2 = { w: 100, h: 106, dx: .474, dy: .287, top: 59.6, left: -10.2, rows: [
  '................................phhmhhmfhfppfppppfpffpfhfppp.............ppffpf.fffpfffpfhppppfffppf', '..................................mhhmhfffp.hhffffpffppfpfpp...........pppppfpfffffpphpppfffffppphpp',
  '.................................phmmmhpf....hpphppppfhffpf..........f.pppphpppphphppppfpppffhfffppp', '.............h...................phmhppf.....fphfpppfpfph...........ff.fpfffffppfhpfphhpfpppfpppffff',
  '.......p...hfhf....................hfhp.......ppfpppppfpp...........fp...phfpppppfpfffpfpphfhppppfff', '......p...phh................................ffpfppfpppf.................ppppppppfphppffpfhffppfpfpf',
  '.........fhmh.................................fppppfffpp....h............fppffpffhppphffppffhphfppff', '.......f.hfhhpfph.........................f...ffpfpffpph...pf......ff...ppffppfpfffppppffhppffhhpfpp',
  '.........phmmhfpp........................ppf...fpppfhppp....p......ppfp..ffffppfffpfffppfffppffpfffp', '.........hmfhpfp.......................fpfp....ffppfffpf..........pppfhphphhfphfpphfhffhfhpfpfpppfpf',
  '.........pfhffff.......................fppp......fppfphf..........ffphppffpffffffppfphfpfffpppfffppf', '.........fmfmpp.......................fppppf....fppfpff..........ppphppphppffpfpfffpffffppppfpfpppfp',
  '..........phffp........................fffp....pfhfp..............ffpfpfffppfpfhppppfffpppfhppfhpfff', '.........f.pfpffp.....................pphf...pppphf...............pfhpfpfpppfpppppppfpfpfpfpffffffhp',
  '............pphpfp.....................hhppfppfp.pf...............fpppppppfppphppfffhfhfhhppfphpppff', '....fppp...hpfpphp.....................pp.fp.pf.....p.............ffpppfpppffhfhppfpffppphffppphffpf',
  '....fpfpf..fpffphfp.....................hp...pp.................hpfppppfffhpppfppppfppppffppfppfpphf', '...hfppfp.....fhhhf.....................ph.......f......pfpf...ppppfhfppffffpppfppppffpppfppffffhfff',
  '.f.ffpfppp....pphhphp...................fppfh..ffp.....fpfpfpfffppfhpfpffppfffphffppppffpfpfpfpphfph', 'pffpfffp.......phpfpf...................pppf.pffhpf.ffppfppfppfhppfppfffhpppppfpppfhpfpfhpffpppppppf',
  '.fpfpppf.......pppfpp...................fffphpfhpfppfpfpffppfhppffppfhhppppppppppppfpfppppppppphpppf', 'hphfpppp.......fpppfp...............hpppfhhpppppppphppffpppfppppppffppffpphppfppfpffpppfppfpppppffpf',
  '..ppppffp...fffpphphfp...........fppppfhpffpppffhfpfpfphhffphfffffphfpffpfpppfhphpfppfpfpfpphfpfpfpp', '.phppfhf....hhhpfffffpfh.......pphpppfphpffpppfffffhffpfpppfpphfppffppfffpfppfphppffppppppppfppppfpf',
  '.pfppppf.....hhpffppphfpf......pppppffhffffppffphfffppfpppfppfpfpppppffffppffpppfpppffpfhphpffpppppp', 'ppffpfp.....hhhfppppfppph.....fpphfffppppppppfppfppppfhpffppfphpppphffppfpffpfppfpfppfhfpppppfppfphf',
  'pppfp......fphfpppppfphp......pfpfppfppffpppfffpfpfphfpppppfhfpppffpphpfphppfffppffhpphhfphfppffpffp', 'fpp.......p.hfppppfpppp......pphffhffppppfffffppphppffpphpppfppfffffpfhfpppfpppfpphffppppffpphphfpfp',
  '..............ffpfppppp......ppfpppfppffppphpfpffffppfphffppffpfppphppfpfpfphpfphpppfffpffppfpfpfppf', '............fphppfppfffpp..pffpfhppppfffhfpfpffphffpfhhpfppfhpphfpppfffffphphfpppppppphfpphhhfpfppfp',
  '............fpfpppppfpp..hpppfppfpfpppphhhpppppfhfhpppfmhppffffhpppfhppppppfphpfhhhffpffpfffpfppfppp', '...........ppf..........ppfpppppppppppphhfppppfhmfhfphmhppfppppppfhpfpffffppppffpppfffphppphpfppffph',
  '..........pp.............pffpfpfffppppfppffpfpffhhhfpffhpphhhfhhhhphffpfppppfhpppfppppfffppfpfpphppf', '.......................ffphpppffpfppfpfpphfhfffphffpppppfphhmmhmphfhfppffppfppphpppfpphffppfhfffhppp',
  '......................pppppppfpppfppfpffpfpppphppppphfpphpphmhmmhmhhmmhppfffppppfpfpffphfppphppppfpf', '.................pp..pphpppphpfppppppppfffppfppfhhpfpfpppfhhmhhhmmhhhmmhpfpffffhppffpffpffhhpffppppp',
  '..................hpfffpppppffppppphpphhphfpppppfhmppppphfmhhhmhhhhhhhhhhpppffppffffppphpfpffpfffppp', '..................pfppphppfppppfpfpfpppphfhffppphhffpppppphhmmmhhhmmmhhmhhhpppfffpppppppffppfffppppp',
  '............pfppffppppffphfpffpppppfpmhhppfpppfppmfpfhpppphhhhmmmhmfpfhmmmphppfpfpfpppfpppppppffpfhf', '............hfpppfhfpfpppfffpppphppppffppfpphphphphhhhhhppppphhmmmhhppmhhhhhhpfphppfpppphpppfffpffpp',
  '............ppppppffffhffpppfpfffhpppffhphphphhmmmhmhhhmhfphffhmhphphphhmmhmmpfhpfffhhpppfppffpfppff', '..............pppfppffpfffpppfpffphfpphhfhmhhhmhhhmhhhhhpffppfhhhffpfhmhmhmhhppppfpfppfpfhhpfhfpfpfp',
  '................hppppfphfpffffppppppphhmhhhhhmmhhmhmmmhffpppppfpppphphmhhmmhhmphppffffffhpfppphppfpf', '.................ppffppffffpfffppffppmmhmmhmmmmmhhmhhhhfppffphpfppffmhhhmmhhmmffpffpppfpffppppffpfff',
  '.................hfppppppffpppphpppphhhhhmhhmmhhmhhmmhppfpfpfppfffhhhmmhhmmmhmmppppppppppfhpfppppppf', '.................ppppppfhpppppppppphhmhmhmhmhmhhhmhhhffppppppphppfhmhmmmhmhmhhhppppppp...pppppph....',
  '...................ppphppphhhpfppfpmhhhhmhmmhhhhhpfhfphppppppffppphmhmhhmhhhhhmppfppff...pppppp.....', '...................pppppphhfhfpphfhmhmhhhhmmhhffhphmhhppfppppppppphmmhhmmmmhhmhphpfhf.......ppp.....',
  '...................pppppphffhhhfhhmhhmhpfhpfmhppp.hmmhhpppfpppppppphhmmmhhhhhhmpppfp.......pppp.....', '...................ppppphfhhhfphphhmhhhphhhpphp...hhmmhhhhhhppppphphhhhhhhmhhhphpppp......pppppp.h..',
  '...................ppppppfhfmmphhmhhhpppphhhpppf..fphmmhmphphhphpfphmhmmmhhhhffhpppp........ppppff.h', '..................fpfppppfhhhppphmmmhfffmhhhppp.....hmmmmmhhmhfhhphmmhhphhhhfhpppp..........pfp.....',
  '...................pppppphfhfhhhhmmhhhpphmhmhhp......mmmhhhhmhmmhpphhpffffpfpfpppp..........pp......', '..................fppfppphhhfpphmhhmhfp..fhhmmh......hmhmmhhmhhhmhhfpppppfppppfph...................',
  '...................ppphpppppfhppfhhmmfp....hhmhmh.....hhhmhhhhmhhhfhfhppppphppfppp..................', '....p.............hphppppphhpppphphp.......hphhhh......hmhmhmhmhhhfhhhppfphfphhpp...................',
  '....phffmhmhfhfp..hmhhhhhhppp...hhhh........phhhhh.......mhhhhmhhmmppmhhhhhmhhmfp...................', '..fphmhmhmhmhmhhmhmmmhhmhphh...............fpphmmh.......hhmmmhmhmhhfhmmhhhmhmhh....................',
  '..phpfhhmhmmhmhhmfmhhhmmhmhh................ppphhhh........mmmmhmhmpphmmhmmhmmhh....................', '..hfhpfpffppfhphhhpphhhhhhhm...........fh....hfhmhh.........hhmhphhffhhpfhhhfhh.....................',
  '...pfhpfhpppppphppppfhfhhhmm............hh....phmhmf.........hhhhhhpppfphhpphpph....................', '..phpphpphhhppphhhphhphfhhfp...........hh.....pfhmhhh.........phppppfppppppppppp...........phph.....',
  '...hffppppfhhppfpfffhpppfhh.............p.......pmmhhhh........hppppppppphppppfph........phphphhp...', '...fphhpppphphhmhpppfpphpp......................fhhhmhh.......pphfpfhpppppppppppp.......hphppmhhmf..',
  '...hhhphphpphhfhfhfphpph.................p.........phhhpp......ppppfppffpphfpppfppffhpfppphpphmhhmhm', '...pppppphmhhhhmpppppph................pp..........hhhmhpp....pppphfpppp....ppp....ppphpppphhphpfhhh',
  '...fhpphhhhhfphhhpphphf................phf...........phhhppp..fppppphhpp...........hhhppppphhhhppfhm', '..hhphphphfhhhffpphhhp.................hh............phh...f..fhphhhp.p.....pppphhhphfphpppphhppfhhp',
  '...hpppfpfffpfhpphhhp..................hfh.............p........pfmfh........phhhphhfhpppfhphpppphhh', '..ppphhhhhphppphppppp.....pp...........hh.............ph.......pphhfp.......fphpphphphhhppppppphpppp',
  '..pphphpphpfhfpfhhphh..................ppp.............ppp......phhhhp........pfpfpphhphhppppphhhfhp', '.hpfpfpphphhhphhhpphp..................f...............fp........hffpp......p.phfhppppphfppphpppfphh',
  '..fppphppfhfhmhpfphhph..................................f........phhppp.......hphhhpppfphpphfhphhhpp', '..phphhhhhhhmmhhhhpph..................................p.........fhppppp......hppphhhfffpfppppphhppp',
  '...phphhhmmhhmmhhfpp..................................pp...........p..pf.....ppphhphphpfphphhhhfpfph', '..hpfhhhmmmhfppphppp...........................hhpfhh.............phmp.p......phppfhppphhphpphfphfpp',
  '...hhfhhhphhhhhhmhhp............................pphmmp.............fmfp........phppphfphhpphhphphhpp', '..pppfhhfhhhhhhhmf...............................phhp..............fm..........phhppphhpfpphphpphppp',
  '....p..fhhhphmhmmh......................mhm........pph.............php.........hphphhhhpphppfppfhfpf', '........hhfhpppp............mhhh.hmhmhhmmhhp........p...............pp..........ppppph.pphpphfhphphp',
  '........pph.............hmmhmhmhmmhhmhhhhhhm.......................................hhp...phhpf...pph', '........pp............hhmhmmhhmhmhmmhmhmmmm........................................h.....hpf.....pph',
  '.........p............hhhhmhhmmhhhhhhhmhhmhh.....................................................ppp', '........pm.........hhhhmmmmhhmmhhhhmmmhmmhfp.....................................................ppp',
  '.........hm........mmhmmhhhhhmmmmmmhmhmmhmhpp..........................pfhf................hp....ppp', '........pmhhhhhhhmhmmmmmhhhhmhhhmmhhhmmhmhfp.............................ffp.............hfhp....pph',
  '........pmhmhhhmhhmhmhhmhhhhmhmhhhhhpmhmhhhp..............................................ff.....ppp', '.......hhhmhmmhhmhhhhmmhmhmhhhhhphhhhhhhmhh......................................................ppp',
  '.......pphhhhhmmhhmhmmhhhhhhhhpppppfpphhhmh......................................................fpp', '......mhhhmmmhmhhhmmmhmhmhhhpfhpppppppfhph......................................................hfpp',
  '.....phhhmhhhhhhhhhmmhmmhmphppppphpppppppppp....................................................phpp', '...pppmmmmmhmhhhhmhhmhmmpfpdddddddddddddddppp..................................................ppppd',
  '...phhmmmhmhmhhmhmhhmmmhppdddddddddddddddddpppp.................................................pphd', '..hhmhhmmhmhhhhmhhhhhhphddddddddddddddddddddpppppp................hfd..........................ppppd',
  '..phmmhmhmmhhhhhhhhmhhhddddddddddddddddddddddhppphppp............dhmhd.........................ppphd', '.phhmhhmmhhmhhhhmhmhpddddddddddddddddddddddddpppppfpp..........pddffddd.......................pfppfd',
  '.phmmmhmmhmhhhmmhmmfdddddddddddddddddddddddddddphppppp..........dddhdddddd.....................hhppp', '.hhhmmhhmhmhhmmhmhddddddddddddddddddddddddddddddpppppp.........ddddddddddd....................pmphpp',
  '.hmhhhmhhhhhhhmhhdddddddddddddddddddddddddddddddddpppph.........ddddddddddddddd......pppp.....pppppp', 'mmhmhhhmmhhhddddddddddddddddddddddddddddddddddddddddppphhp.....pddddddddddddddddd...ppppppfppppppphp',
  '.mhhmhmhhmhmddddddddddddddddddddddddddddddddddddddddddpppfhp....dddddddddddddddddddddpppppfppppphppp', '.phmhhmmmhdddddddddddddddddddddddddddddddddddddddddddddppppp..pddddddddddddddddddddddpppdppppppppppp',
  '.fmhhmmhhmddddddddddddddddddddddddddddddddddddddddddddddhppppdddddddddddddddddddddddddppddfpphpppppp', 'phmhhhhddddddddddddddddddddddddddddddddddddddddddddddddddpphpdddddddddddddddddddddddddppddpppppppppp',
  'fmmmhhmddddddddddddddddddddddddddddddddddddddddddddddddddddppddddddddddddddddddddddddddpdd.ppphppppp', 'hhhmmdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddppddpppppppppp',
] };
let GEO = EUROPE; // the real map in play
// far: distances and speeds stretch by this much; w and h are the size; seats is the most rivals there is land for, and usual how many come by default
const MAPS = {
  wide: { n: 'Large random land', d: 'A new continent each game, three times the size', w: 26, h: 34, seats: 7, usual: 5, wide: 1 },
  europe2: { n: 'Large real map', d: 'Europe and the Mediterranean in fine detail. A long game', geo: EUROPE_2, far: 2.2, seats: 9, usual: 9 },
  random: { n: 'Small random land', d: 'Rivals are close from the start', w: 15, h: 20, seats: 4, usual: 3 },
  europe: { n: 'Real map', d: 'The same lands with about half as many tiles', geo: EUROPE, far: 1.8, seats: 9, usual: 9 },
  europe1: { geo: EUROPE_1, old: 1 }, // no longer offered
};
const isReal = map => !!MAPS[map]?.geo;
const COLORS = [['#d8342b', '#8f1712'], ['#7a3fc0', '#46207a'], ['#e08a00', '#8a5200'], ['#0b7f83', '#064c50'], ['#2a5fd0', '#16377d'], ['#cf3d94', '#861f5d'], ['#7a4b22', '#472a10'], ['#23202e', '#0d0b14'], ['#6c7410', '#3f4406'], ['#6f7b8c', '#424b58']]; // by seat; the player is always the first
const NATIONS = []; // who is playing now: slot 0 is the player
const SCOUTS = []; // travellers and geographers of the time
const WOMEN = new Set(['Cornelia', 'Livia', 'Hortensia', 'Octavia', 'Fulvia', 'Sophonisba', 'Olympias', 'Cynane', 'Eurydice', 'Aemilia Tertia', 'Busa of Canusium', 'Claudia Quinta', 'Imilce', 'Polycrateia', 'Arsinoe', 'Agathoclea', 'Apollonis', 'Eleanor of Aquitaine', 'Joan of England', 'Adela of Champagne', 'Marie de Champagne', 'Isabella of Hainault', 'Herrad of Landsberg', 'Hildegard of Bingen', 'Beatrice of Burgundy', 'Euphrosyne', 'Margaret of Hungary', 'Sitt al-Sham', 'Ismat ad-Din', 'Elizabeth I', 'Bess of Hardwick', 'Mary Sidney', 'Gabrielle d’Estrées', 'Catherine de Bourbon', 'Teresa of Ávila', 'Isabella Clara Eugenia', 'Ana de Mendoza', 'Safiye Sultan', 'Nurbanu Sultan', 'Ismihan Sultan', 'Anna Jagiellon', 'Krystyna Radziwiłł', 'Laodice', 'Eleanor of England', 'Berenguela of Castile', 'Agnes of Antioch', 'Margaret of France', 'Gertrude of Bavaria', 'Gunilla Bielke', 'Sophie Brahe', 'Anne Catherine of Brandenburg', 'Veronica Franco', 'Morosina Morosini', 'Lalla Masuda', 'Irina Godunova']);
const nextName = (s, c, kind) => { const l = NATIONS[c][kind], at = kind + c; s.names[at] = (s.names[at] || 0) + 1; return l[(s.names[at] - 1) % l.length]; };

// ---------- basics ----------
const rnd = s => { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ s.seed >>> 15, 1 | s.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const X = i => i % W, Y = i => Math.floor(i / W);
const NB = [], CUBE = [], NEARS = {};
const dist = (a, b) => { const dq = CUBE[a][0] - CUBE[b][0], dr = CUBE[a][1] - CUBE[b][1]; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; };
let NEAR = [];
function grid(w, h) { // lay out the hexes for a map of this size; sizes already seen are kept
  W = w; H = h; const key = w + 'x' + h, g = NEARS[key] ??= {}; if (!g.nb) { g.nb = []; g.cube = [];
    for (let i = 0; i < W * H; i++) { const x = X(i), y = Y(i), o = y & 1; g.cube.push([x - (y - o) / 2, y]);
      g.nb.push([[x - 1, y], [x + 1, y], [x - 1 + o, y - 1], [x + o, y - 1], [x - 1 + o, y + 1], [x + o, y + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H).map(([a, b]) => b * W + a)); } }
  NB.splice(0, NB.length, ...g.nb); CUBE.splice(0, CUBE.length, ...g.cube);
  NEAR = g.near ??= [];
}
// Seat the nations of a game, and lay out its map. Every game loaded or begun passes through here.
const CLASSIC = ['rome', 'carthage', 'macedon'];
function seat(nat = CLASSIC, era = 'mix', map = 'random') {
  NATIONS.length = nat.length; nat.forEach((n, c) => { const [color, dark] = COLORS[c], r = ROSTER[n]; NATIONS[c] = { ...r, id: n, color, dark, cities: r.cities.map(x => x[0]), leader: c ? r.leader : 'You' }; });
  SCOUTS.splice(0, SCOUTS.length, ...ERAS[era].scouts); const m = MAPS[map]; GEO = m.geo || EUROPE; if (m.geo) grid(GEO.w, GEO.h); else grid(m.w, m.h);
}
seat();
// How many rivals there is room for: one nation to a seat, and only so much land to share
const seatsIn = era => new Set(eraNations(era).map(n => ROSTER[n].seat)).size;
const mostRivals = (map = 'random', era = 'mix') => Math.min(MAPS[map].seats, seatsIn(era) - 1), usualRivals = (map = 'random', era = 'mix') => Math.min(MAPS[map].usual, mostRivals(map, era));
// Fill in whatever the player left open: rivals from the same era, never two in one place, traders and warriors in turn. On the real map the
// first two come from among the player's nearest neighbours.
function lineup(o = {}) {
  const era = ERAS[o.era] ? o.era : 'mix', pool = eraNations(era), out = [pool.includes(o.nat?.[0]) ? o.nat[0] : pool[0]], n = Math.max(1, Math.min(mostRivals(o.map, era), o.rivals ?? Math.max(2, (o.nat?.length || 0) - 1)));
  const wish = (o.nat || []).slice(1, n + 1), seatOf = x => ROSTER[x].seat, clash = (x, l) => l.some(y => y && seatOf(y) === seatOf(x)), ways = x => { const [, a, b] = ROSTER[out[0]].cities[0], [, c, d] = ROSTER[x].cities[0]; return Math.hypot((a - c) * .72, b - d); };
  for (let c = 1; c <= n; c++) { const w = wish[c - 1]; if (w && pool.includes(w) && !clash(w, out)) { out.push(w); continue; }
    let l = pool.filter(x => !clash(x, out) && !clash(x, wish.slice(c))); if (!l.length) break; if (isReal(o.map) && c < 3) l = l.sort((a, b) => ways(a) - ways(b)).slice(0, 4);
    const rest = [...out.slice(1), ...wish.slice(c).filter(Boolean)], war = rest.filter(x => ROSTER[x].style === 'warrior').length * 2 - rest.length, mix = l.filter(x => !war || (ROSTER[x].style === 'warrior') === war < 0), from = mix.length ? mix : l; // an even mix of the two plays evenest
    out.push(from[Math.floor(Math.random() * from.length)]); } return out;
}
const within = (i, r) => { // every hex within r steps, worked out when first asked for
  const at = NEAR[i] ??= [[i]]; for (let k = at.length; k <= r; k++) { const seen = new Set(at[k - 1]); for (const j of at[k - 1]) for (const n of NB[j]) seen.add(n); at.push([...seen].sort((a, b) => a - b)); } return at[r]; };
const far = (s, n) => s.far ? Math.round(n * (s.far > 1 ? s.far : 1.8)) : n; // distances in the rules stretch on the real maps, where a hex covers less ground
const big = s => s.far > 1.8, pace = s => big(s) ? 6 : s.far ? 5 : 2; // steps a turn for scouts and settlers
const has = (s, c, t) => s.civs[c].tech.includes(t);
const pol = (s, c, p) => s.civs[c].policy.includes(p);
const citiesOf = (s, c) => s.cities.filter(k => k.civ === c);
const armiesOf = (s, c) => s.armies.filter(a => a.civ === c);
const city = (s, id) => s.cities.find(c => c.id === id);
const cityAt = (s, i) => s.cities.find(c => c.tile === i);
const armyAt = (s, i, c) => s.armies.find(a => a.tile === i && (c == null || a.civ === c));
const troops = u => u.foot + u.bow + u.horse + u.siege;
const rel = (s, a, b) => s.rel[Math.min(a, b) + '-' + Math.max(a, b)];
const atWar = (s, a, b) => a !== b && rel(s, a, b).war;
const alive = (s, c) => citiesOf(s, c).length > 0;
const others = (s, c) => s.civs.map((_, i) => i).filter(i => i !== c && alive(s, i));
const log = (s, civ, who, text, kind, tile, minor) => { if (civ === 0) s.log.push({ turn: s.turn, who, text, kind: kind || 'info', tile, ...(minor ? { off: 1 } : {}) }); }; // minor: kept in the list of reports, but not shown over the map
const news = (s, text, tile, minor) => s.log.push({ turn: s.turn, who: 'News', text, kind: 'news', tile, ...(minor ? { off: 1 } : {}) });
const afar = (s, i) => !citiesOf(s, 0).some(k => dist(k.tile, i) <= far(s, 6)); // too far from home for a small event there to matter
const ask = (s, card) => { card.id = s.next++; card.at = s.turn; s.cards.push(card); };
// In a long game the council keeps small matters off your desk if one like it came up only a few turns ago
const REST = { offer: 12, spend: 15, claim: 8, general: 12 };
function spare(s, k) { if (!long(s)) return false; const m = s.asked ??= {}; if (m[k] != null && s.turn - m[k] < REST[k]) return true; m[k] = s.turn; return false; }
// How long the game is. Up to 70 turns it ends with the third age; longer games go on to the fifth.
const long = s => s.last > 70, span = s => Math.max(1, s.last / 70), clock = s => s.turn * s.rate / span(s); // clock: the turn this would be in a game of 70
// A long game starts slowly: people, settlers and buildings take longer at first, and the realm gathers pace over its first two fifths
const DRAG = 1.1, drag = s => s.calm ? 1 + DRAG * Math.max(0, 1 - s.turn / (s.last * .4)) : 1;
const lastTech = s => long(s) ? 'space' : 'theory', techs = s => Object.keys(TECH).filter(t => long(s) || TECH[t].age < 4), ages = s => long(s) ? [1, 2, 3, 4, 5] : [1, 2, 3];
const room = s => (big(s) ? 8 : s.far || s.wide ? 6 : 4) + (long(s) ? s.far || s.wide ? 2 + Math.floor(s.turn / (s.calm ? [10, 7, 4.5] : [8, 5.5, 4])[s.level]) : Math.floor(s.turn / 30) : 0); // how many places a rival wants by now
const ageOf = (s, c) => Math.max(1, ...[2, 3, 4, 5].filter(a => s.civs[c].tech.filter(t => TECH[t].age === a).length >= 1));
const where = (s, i) => { const c = [...s.cities].sort((a, b) => dist(a.tile, i) - dist(b.tile, i))[0]; if (!c) return 'the wilds'; const d = dist(c.tile, i); return d === 0 ? 'at ' + c.name : d < 3 ? 'near ' + c.name : (Y(i) < Y(c.tile) ? 'north' : 'south') + ' of ' + c.name; };

// ---------- new game ----------
function newGame(seed, level = 1, last = 70, o = {}) { // o: nat (three roster ids, player first), era, map
  const nat = o.nat || CLASSIC, era = o.era || 'mix', map = o.map || 'random'; seat(nat, era, map);
  // level: 0 gentle, 1 fair, 2 hard; it scales what rivals earn
  for (let k = 0; ; k++) { const s = tryGame(seed + k * 101, MAPS[map], nat, era); if (s) { s.nat = nat; s.era = era; s.map = map; s.level = level; s.last = last; s.rate = last <= 30 ? 2 : 1; if (last > 70) { s.calm = 1; for (const k of s.cities) k.prod = 14; } lay(s, true); return s; } }
}
// Peoples known above all for their cavalry start with a company of horse where the others have one on foot
const RIDERS = ['macedon', 'macedon2', 'numidia', 'ayyubid', 'almohad', 'castile', 'hungary', 'ottoman', 'poland', 'morocco'];
function tryGame(seed, m, nat, era) { // m: the entry in MAPS
  const real = m.geo ? nat : null, count = nat.length, area = real ? 1 : W * H / 300; // real: the nations to put at their homes; area: how many small random lands would fit
  const s = { v: 7, far: m.far || 0, wide: m.wide, lead: 'ask', seed, turn: 1, next: 1, tiles: [], civs: [], cities: [], armies: [], scouts: [], settlers: [], rel: {}, log: [], cards: [], seen: Array(W * H).fill(0), over: null, names: {}, ask: 'normal', talks: Object.fromEntries(Array.from({ length: count - 1 }, (_, c) => [c + 1, []])), tribes: [] };
  const bumps = Array.from({ length: Math.round(11 * area) }, () => [1.5 + rnd(s) * (W - 3), 2 + rnd(s) * (H - 4), 2.4 + rnd(s) * 2.2]);
  const rough = Array.from({ length: Math.round(9 * area) }, () => [rnd(s) * W, rnd(s) * H, 1.3 + rnd(s) * 1.6]);
  if (real) for (let i = 0; i < W * H; i++) { const z = rnd(s), l = GEO.rows[Y(i)][X(i)]; s.tiles.push({ t: l === '.' ? 'sea' : l === 'd' ? 'desert' : l === 'm' ? 'mountain' : l === 'h' ? (z < .15 ? 'plain' : 'hill') : l === 'f' ? (z < .2 ? 'plain' : 'forest') : z < .14 ? 'forest' : 'plain', r: null, o: -1, imp: 0, hut: 0 }); }
  else for (let i = 0; i < W * H; i++) {
    const x = X(i) + (Y(i) & 1) / 2, y = Y(i);
    const h = Math.max(...bumps.map(([a, b, r]) => 1 - Math.hypot(x - a, y - b) / r)) + (rnd(s) - .5) * .25;
    const edge = x < .6 || y < 1 || x > W - 1.2 || y > H - 2;
    const m = Math.max(...rough.map(([a, b, r]) => 1 - Math.hypot(x - a, y - b) / r));
    let t = 'sea';
    if (h > 0 && !(edge && rnd(s) < .75)) { const z = rnd(s); t = m > .55 && z < .6 ? 'mountain' : m > .2 && z < .7 ? 'hill' : z < .3 ? 'forest' : 'plain'; }
    s.tiles.push({ t, r: null, o: -1, imp: 0, hut: 0 });
  }
  // main landmass, then three starts that are far apart on it
  const seen = new Set(); let main = [];
  for (let i = 0; i < W * H; i++) if (s.tiles[i].t !== 'sea' && !seen.has(i)) {
    const g = [i]; seen.add(i);
    for (const j of g) for (const n of NB[j]) if (s.tiles[n].t !== 'sea' && !seen.has(n)) { seen.add(n); g.push(n); }
    if (g.length > main.length) main = g;
  }
  if (!real && (main.length < (count > 3 ? 160 : 120) * area || main.length > 215 * area)) return null;
  let starts; if (real) starts = real.map(n => home(ROSTER[n].cities[0])); else {
  const ok = main.filter(i => s.tiles[i].t === 'plain' && within(i, 2).filter(j => s.tiles[j].t !== 'sea' && s.tiles[j].t !== 'mountain').length >= 13);
  let best = null, bd = 0;
  for (let k = 0; k < 400 * area && ok.length > count; k++) {
    const l = Array.from({ length: count }, () => pick(s, ok)), d = Math.min(...l.flatMap((a, n) => l.slice(n + 1).map(b => dist(a, b))));
    if (d > bd) { bd = d; best = l; }
  }
  if (bd < (m.wide ? [12, 12, 12, 12, 11, 10, 9, 8, 7] : [7, 7, 7, 7, 6, 5])[count]) return null;
  best.sort((a, b) => Y(b) - Y(a));
  starts = [best[0], ...(rnd(s) < .5 ? best.slice(1) : best.slice(1).reverse())]; }
  if (real) starts.forEach(i => { s.tiles[i].t = 'plain'; });
  for (const i of main) { const t = s.tiles[i].t, z = rnd(s);
    if (t === 'plain' && z < .1) s.tiles[i].r = z < .06 ? 'grain' : 'horses'; else if (t === 'hill' && z < .24) s.tiles[i].r = z < .14 ? 'iron' : 'gems'; else if (t === 'forest' && z < .06) s.tiles[i].r = 'gems'; else if (t === 'desert' && z < .05) s.tiles[i].r = z < .02 ? 'grain' : 'gems'; }
  for (let k = 0; k < (real ? big(s) ? 44 : 28 : Math.round(9 * area)); k++) { const i = pick(s, main); if (starts.every(j => dist(i, j) > 2) && !s.tiles[i].r) s.tiles[i].hut = 1; }
  NATIONS.forEach((n, c) => {
    s.civs.push({ gold: 20, sci: 0, tech: [], goal: null, now: null, policy: [], inf: 10, rally: 0, cul: 0, paths: [], held: {}, directive: 'balanced', auto: c ? 0 : 1, site: null, met: c ? [] : [], nCity: 0 });
    for (let d = 0; d < c; d++) s.rel[d + '-' + c] = { war: false, trust: 0, trade: 0, truce: 0, tribute: [], memo: [] };
  });
  if (real) s.real = real;
  starts.forEach((i, c) => {
    found(s, c, i, true);
    const rider = RIDERS.includes(NATIONS[c].id); raise(s, c, i, { foot: rider ? 0 : 1, bow: 0, horse: rider ? 1 : 0, siege: 0 });
    if (c === 0) s.scouts.push({ id: s.next++, civ: 0, name: SCOUTS[0], tile: NB[i].find(j => s.tiles[j].t !== 'sea') ?? i, order: { k: 'explore' }, note: 'Looking around' });
  });
  plant(s, era, real ? 0 : m.wide ? 11 : 3);
  s.civs[0].goal = 'letters'; for (let c = 1; c < count; c++) s.civs[c].goal = NATIONS[c].style === 'warrior' ? 'bronze' : 'coinage';
  s.civs.forEach((_, c) => aim(s, c));
  look(s);
  s.log.push({ turn: 1, who: SCOUTS[0], text: `I am off to see what lies around us. Tell me where to look, or leave it to me. One company of ${RIDERS.includes(NATIONS[0].id) ? 'horse' : 'foot'} stays to guard ${s.cities[0].name}.`, kind: 'info', tile: s.scouts[0]?.tile });
  return s;
}
// Lay down the goods of a long game: on the real map where they were really found, elsewhere a few of each, well apart
function lay(s, fresh) {
  if (s.deposits || !long(s)) return; s.deposits = 1; const land = s.tiles.map((_, i) => i).filter(i => !['sea', 'mountain'].includes(s.tiles[i].t)), free = i => !s.tiles[i].r && !cityAt(s, i), europe = isReal(s.map);
  if (europe) { if (fresh) for (const t of s.tiles) if (VITAL[t.r] && rnd(s) < .7) t.r = null;
    for (const r in VEINS) for (const [lon, lat] of VEINS[r]) { let best = null, d = 1.3; for (const i of land) { const m = miles(i, ['', lon, lat]); if (m < d && free(i)) { d = m; best = i; } } if (best != null) s.tiles[best].r = r; } }
  else for (const r of ['salt', 'coal', 'oil']) { const kind = r === 'coal' ? ['hill', 'forest'] : ['plain', 'desert'], put = []; for (let n = Math.max(3, Math.round(s.civs.length * .8)), k = 0; n && k < 400; k++) { const i = pick(s, land); if (free(i) && (k > 200 || kind.includes(s.tiles[i].t)) && put.every(j => dist(i, j) > 5 - k / 100)) { s.tiles[i].r = r; put.push(i); n--; } } }
  veins.delete(s.tiles);
}
// the hex on the real map nearest to a longitude and latitude
const lonlat = i => [GEO.left + (X(i) + (Y(i) & 1) / 2 + .5) * GEO.dx, GEO.top - (Y(i) + .5) * GEO.dy];
const miles = (i, [, lon, lat]) => { const [a, b] = lonlat(i); return Math.hypot((a - lon) * .72, b - lat); };
const HOMES = new Map(), home = at => { const key = GEO.w + ':' + at; if (!HOMES.has(key)) HOMES.set(key, seek(at)); return HOMES.get(key); };
const seek = at => { let best = 0, d = 1e9; for (let i = 0; i < W * H; i++) if (GEO.rows[Y(i)][X(i)] !== '.' && miles(i, at) < d) { d = miles(i, at); best = i; } return best; };
// Real places beyond a nation's own list, for realms that outgrow it: ancient name, later name, longitude, latitude
const PLACES = [['Lutetia', 'Paris', 2.4, 48.9], ['Londinium', 'London', -.1, 51.5], ['Eboracum', 'York', -1.1, 54], ['Deva', 'Chester', -2.9, 53.2], ['Isca', 'Exeter', -3.5, 50.7], ['Eblana', 'Dublin', -6.3, 53.3], ['Luguvalium', 'Carlisle', -2.9, 54.9], ['Lugdunum', 'Lyon', 4.8, 45.8], ['Burdigala', 'Bordeaux', -.6, 44.8], ['Tolosa', 'Toulouse', 1.4, 43.6], ['Narbo', 'Narbonne', 3, 43.2], ['Condate', 'Rennes', -1.7, 48.1], ['Durocortorum', 'Reims', 4, 49.2], ['Cenabum', 'Orléans', 1.9, 47.9], ['Divodurum', 'Metz', 6.2, 49.1], ['Colonia', 'Cologne', 7, 50.9], ['Mogontiacum', 'Mainz', 8.3, 50], ['Argentorate', 'Strasbourg', 7.7, 48.6], ['Vindobona', 'Vienna', 16.4, 48.2], ['Augusta Vindelicorum', 'Augsburg', 10.9, 48.4], ['Turicum', 'Zürich', 8.5, 47.4], ['Aquincum', 'Buda', 19, 47.5], ['Carnuntum', 'Pressburg', 17.1, 48.1], ['Singidunum', 'Belgrade', 20.5, 44.8], ['Sirmium', 'Mitrovica', 19.6, 45], ['Serdica', 'Sofia', 23.3, 42.7], ['Naissus', 'Niš', 21.9, 43.3], ['Salona', 'Split', 16.5, 43.5], ['Tergeste', 'Trieste', 13.8, 45.6], ['Aquileia', 'Venice', 12.3, 45.5], ['Mediolanum', 'Milan', 9.2, 45.5], ['Genua', 'Genoa', 8.9, 44.4], ['Florentia', 'Florence', 11.3, 43.8], ['Bononia', 'Bologna', 11.3, 44.5], ['Ancona', 'Ancona', 13.5, 43.6], ['Neapolis', 'Naples', 14.3, 40.8], ['Barium', 'Bari', 16.9, 41.1], ['Rhegium', 'Reggio', 15.7, 38.1], ['Agrigentum', 'Girgenti', 13.6, 37.3], ['Aleria', 'Bastia', 9.5, 42.4], ['Toletum', 'Toledo', -4, 39.9], ['Hispalis', 'Seville', -6, 37.4], ['Corduba', 'Córdoba', -4.8, 37.9], ['Olisipo', 'Lisbon', -9.1, 38.7], ['Bracara', 'Braga', -8.4, 41.5], ['Emerita', 'Mérida', -6.3, 38.9], ['Caesaraugusta', 'Zaragoza', -.9, 41.7], ['Tarraco', 'Tarragona', 1.2, 41.1], ['Barcino', 'Barcelona', 2.2, 41.4], ['Valentia', 'Valencia', -.4, 39.5], ['Malaca', 'Málaga', -4.4, 36.7], ['Pompaelo', 'Pamplona', -1.6, 42.8], ['Asturica', 'Astorga', -6, 42.5], ['Cirta', 'Constantine', 6.6, 36.4], ['Caesarea', 'Algiers', 3, 36.7], ['Volubilis', 'Fez', -5, 34.1], ['Sala', 'Rabat', -6.8, 34], ['Theveste', 'Tébessa', 8.1, 35.4], ['Oea', 'Tripoli', 13.2, 32.9], ['Thapsus', 'Mahdia', 11, 35.5], ['Capsa', 'Gafsa', 8.8, 34.4], ['Athens', 'Athens', 23.7, 38], ['Sparta', 'Mistra', 22.4, 37.1], ['Larissa', 'Larissa', 22.4, 39.6], ['Dodona', 'Ioannina', 20.8, 39.7], ['Epidamnus', 'Durazzo', 19.5, 41.3], ['Byzantium', 'Constantinople', 29, 41], ['Nicomedia', 'Izmit', 29.9, 40.8], ['Odessus', 'Varna', 27.9, 43.2], ['Tomis', 'Constanța', 28.6, 44.2], ['Olbia', 'Ochakiv', 31.5, 46.6], ['Apulum', 'Alba Iulia', 23.6, 46.1], ['Napoca', 'Cluj', 23.6, 46.8], ['Ancyra', 'Ankara', 32.9, 39.9], ['Iconium', 'Konya', 32.5, 37.9], ['Sinope', 'Sinop', 35.2, 42], ['Tarsus', 'Tarsus', 34.9, 36.9], ['Attalea', 'Antalya', 30.7, 36.9], ['Halicarnassus', 'Bodrum', 27.4, 37], ['Knossos', 'Candia', 25.2, 35.3], ['Salamis', 'Famagusta', 33.9, 35.1], ['Antioch', 'Antioch', 36.2, 36.2], ['Damascus', 'Damascus', 36.3, 33.5], ['Tyre', 'Tyre', 35.2, 33.3], ['Jerusalem', 'Jerusalem', 35.2, 31.8], ['Gaza', 'Gaza', 34.5, 31.5]];
// Medieval and later towns, in their own names whatever the era: first those north and east of the old empires, then others everywhere to fill the gaps
const NORTH = [['Hamburg', 10, 53.6], ['Bremen', 8.8, 53.1], ['Magdeburg', 11.6, 52.1], ['Leipzig', 12.4, 51.3], ['Prague', 14.4, 50.1], ['Brno', 16.6, 49.2], ['Wrocław', 17, 51.1], ['Szczecin', 14.6, 53.4], ['Gdańsk', 18.7, 54.3], ['Toruń', 18.6, 53], ['Kraków', 19.9, 50.1], ['Warsaw', 21, 52.2], ['Königsberg', 20.5, 54.7], ['Grodno', 23.8, 53.7], ['Vilnius', 25.3, 54.7], ['Riga', 24.1, 56.9], ['Pskov', 28.3, 57.8], ['Polotsk', 28.8, 55.5], ['Smolensk', 32, 54.8], ['Minsk', 27.6, 53.9], ['Pinsk', 26.1, 52.1], ['Kyiv', 30.5, 50.5], ['Chernihiv', 31.3, 51.5], ['Lwów', 24, 49.8], ['Kamianets', 26.6, 48.7], ['Iași', 27.6, 47.2], ['Novgorod', 31.3, 58.5], ['Lund', 13.2, 55.7], ['Visby', 18.3, 57.6], ['Kalmar', 16.4, 56.7], ['Ribe', 8.8, 55.3], ['Aarhus', 10.2, 56.2], ['Utrecht', 5.1, 52.1], ['Bruges', 3.2, 51.2], ['Edinburgh', -3.2, 55.9], ['Aberdeen', -2.1, 57.1], ['Galway', -9, 53.3], ['Cork', -8.5, 51.9], ['Berlin', 13.4, 52.5], ['Hanover', 9.7, 52.4], ['Kassel', 9.5, 51.3], ['Erfurt', 11, 51], ['Munich', 11.6, 48.1], ['Dresden', 13.7, 51], ['Münster', 7.6, 52], ['Stuttgart', 9.2, 48.8], ['Basel', 7.6, 47.6], ['Bern', 7.4, 46.9], ['Geneva', 6.1, 46.2], ['Innsbruck', 11.4, 47.3], ['Salzburg', 13, 47.8], ['Linz', 14.3, 48.3], ['Graz', 15.4, 47.1], ['Ljubljana', 14.5, 46.1], ['Debrecen', 21.6, 47.5], ['Košice', 21.3, 48.7], ['Olomouc', 17.3, 49.6], ['Plzeň', 13.4, 49.7], ['Białystok', 23.2, 53.1], ['Kaunas', 23.9, 54.9], ['Tallinn', 24.7, 59.4], ['Tartu', 26.7, 58.4], ['Vitebsk', 30.2, 55.2], ['Mogilev', 30.3, 53.9], ['Gomel', 31, 52.4], ['Zhytomyr', 28.7, 50.3], ['Vinnytsia', 28.5, 49.2], ['Poltava', 34.5, 49.6], ['Kharkiv', 36.2, 50], ['Kursk', 36.2, 51.7], ['Cherkasy', 32.1, 49.4], ['Chișinău', 28.8, 47], ['Suceava', 26.3, 47.6], ['Brașov', 25.6, 45.7], ['Bucharest', 26.1, 44.4], ['Craiova', 23.8, 44.3], ['Timișoara', 21.2, 45.8], ['Plovdiv', 24.7, 42.1], ['Tarnovo', 25.6, 43.1], ['Skopje', 21.4, 42], ['Sarajevo', 18.4, 43.9], ['Dubrovnik', 18.1, 42.6], ['Shkodër', 19.5, 42.1], ['Kütahya', 30, 39.4], ['Kayseri', 35.5, 38.7], ['Sivas', 37, 39.7], ['Samsun', 36.3, 41.3], ['Kastamonu', 33.8, 41.4], ['Aleppo', 37.2, 36.2], ['Homs', 36.7, 34.7], ['Tripoli of Lebanon', 35.8, 34.4], ['Acre', 35.1, 32.9], ['Amman', 35.9, 32], ['Marsa Matruh', 27.2, 31.4], ['Tobruk', 24, 32.1], ['Derna', 22.6, 32.8], ['Ajdabiya', 20.2, 30.8], ['Misrata', 15.1, 32.4], ['Ghadames', 9.5, 30.1], ['Gabès', 10.1, 33.9], ['Kairouan', 10.1, 35.7], ['Biskra', 5.7, 34.9], ['Sétif', 5.4, 36.2], ['Oran', -.6, 35.7], ['Tangier', -5.8, 35.8], ['Laghouat', 2.9, 33.8], ['Badajoz', -7, 38.9], ['Évora', -7.9, 38.6], ['Coimbra', -8.4, 40.2], ['Porto', -8.6, 41.2], ['Santiago', -8.5, 42.9], ['Oviedo', -5.8, 43.4], ['León', -5.6, 42.6], ['Salamanca', -5.7, 41], ['Murcia', -1.1, 38], ['Teruel', -1.1, 40.3], ['Bilbao', -2.9, 43.3], ['Bayonne', -1.5, 43.5], ['Limoges', 1.3, 45.8], ['Clermont', 3.1, 45.8], ['Troyes', 4.1, 48.3], ['Caen', -.4, 49.2], ['Brest', -4.5, 48.4], ['Poitiers', .3, 46.6], ['Grenoble', 5.7, 45.2], ['Avignon', 4.8, 43.9], ['Nice', 7.3, 43.7], ['Turin', 7.7, 45.1], ['Pisa', 10.4, 43.7], ['Perugia', 12.4, 43.1], ['Pescara', 14.2, 42.5], ['Foggia', 15.5, 41.5], ['Cosenza', 16.3, 39.3], ['Catania', 15.1, 37.5], ['Palermo', 13.4, 38.1], ['Cagliari', 9.1, 39.2], ['Sassari', 8.6, 40.7], ['Ghent', 3.7, 51], ['Amsterdam', 4.9, 52.4], ['Groningen', 6.6, 53.2], ['Shrewsbury', -2.8, 52.7], ['Cardigan', -4.7, 52.1], ['Glasgow', -4.3, 55.9], ['Inverness', -4.2, 57.5], ['Limerick', -8.6, 52.7], ['Belfast', -5.9, 54.6], ['Sligo', -8.5, 54.3], ['Jönköping', 14.2, 57.8], ['Gothenburg', 12, 57.7], ['Bergen op Zoom', 4.3, 51.5], ['Oslo', 10.7, 59.9], ['Stavanger', 5.7, 59], ['Kristiansand', 8, 58.1], ['Patras', 21.7, 38.2], ['Thessaloniki', 22.9, 40.6], ['Rhodes', 28.2, 36.4], ['Nicosia', 33.4, 35.2], ['Chania', 24, 35.5], ['Poznań', 16.9, 52.4], ['Lübeck', 10.7, 53.9], ['Nuremberg', 11.1, 49.5], ['Frankfurt', 8.7, 50.1], ['Zagreb', 16, 45.8], ['Pécs', 18.2, 46.1], ['Szeged', 20.1, 46.3], ['Lublin', 22.6, 51.2], ['Bryansk', 34.4, 53.2], ['Tver', 35.9, 56.9], ['Edirne', 26.6, 41.7], ['Bursa', 29.1, 40.2], ['Damietta', 31.8, 31.4], ['Cairo', 31.2, 30], ['Tlemcen', -1.3, 34.9], ['Meknes', -5.5, 33.9], ['Marrakesh', -8, 31.6], ['Taza', -4, 34.2], ['Granada', -3.6, 37.2], ['Valladolid', -4.7, 41.7], ['Burgos', -3.7, 42.3], ['Madrid', -3.7, 40.4], ['Cuenca', -2.1, 40.1], ['Dijon', 5, 47.3], ['Rouen', 1.1, 49.4], ['Nantes', -1.6, 47.2], ['Tours', .7, 47.4], ['Verona', 11, 45.4], ['Norwich', 1.3, 52.6], ['Lincoln', -.5, 53.2], ['Bristol', -2.6, 51.5], ['Newcastle', -1.6, 55], ['Copenhagen', 12.6, 55.7], ['Odense', 10.4, 55.4], ['Linköping', 15.6, 58.4], ['Smyrna', 27.1, 38.4]];
function townName(s, c, tile, cap) { // on the real map a town takes the name of the nearest real place still free; elsewhere a nation's own list comes first
  const later = ['cross', 'armada'].includes(s.era), used = new Set([...s.cities.map(k => k.name), ...(s.real || []).map(n => ROSTER[n].cities[0][0])]), own = ROSTER[s.real?.[c] || NATIONS[c].id].cities; if (cap) return own[0][0];
  const at = [...s.cities.map(k => k.spot).filter(Boolean)], open = (l, gap = .35) => l.filter(p => !used.has(p[0]) && !at.some(q => Math.hypot(q[0] - p[1], q[1] - p[2]) < gap)), all = open([...own, ...PLACES.map(p => [p[later ? 1 : 0], p[2], p[3]]), ...NORTH]);
  const spare = () => { const near = [...s.cities].sort((a, b) => dist(a.tile, tile) - dist(b.tile, tile))[0]; let n = 'New ' + (near?.name || own[0][0]).replace(/^New /, ''); while (used.has(n)) n = 'New ' + n; return [n]; }; // every real name is taken
  const more = () => { const l = open(MORE, .15); return s.real ? l.sort((a, b) => miles(tile, a) - miles(tile, b))[0] : l[0]; };
  if (!s.real) return (open(own)[0] || all[s.civs[c].nCity * 7 % all.length] || more() || spare())[0]; return (all.sort((a, b) => miles(tile, a) - miles(tile, b))[0] || more() || spare())[0]; }
const spotOf = n => { for (const r of Object.values(ROSTER)) for (const p of r.cities) if (p[0] === n) return [p[1], p[2]]; for (const p of PLACES) if (p[0] === n || p[1] === n) return [p[2], p[3]]; const q = NORTH.find(p => p[0] === n); return q ? [q[1], q[2]] : null; };
function found(s, c, tile, cap) {
  const v = s.civs[c], name = townName(s, c, tile, cap);
  const k = { id: s.next++, name, spot: spotOf(name), civ: c, first: c, tile, pop: cap ? 2 : 1, food: 0, prod: 0, work: 0, focus: null, make: null, b: [], hp: 100, cap: !!cap, charter: null, rep: 0, lean: {}, town: cap ? null : 'farms', locks: [], manual: false, pool: { foot: 0, bow: 0, horse: 0, siege: 0 }, mayor: nextName(s, c, 'mayors'), shock: 0, note: '' };
  v.nCity++; s.cities.push(k); s.tiles[tile].hut = 0; if (s.tiles[tile].t === 'forest') s.tiles[tile].t = 'plain';
  claim(s, k); if (!cap) settleIn(s, k); choose(s, k); return k;
}
// Borders start as a few fields around the first houses, and grow by two hexes with every person, up to two steps out
function claim(s, k) {
  s.tiles[k.tile].o = k.civ; delete s.tiles[k.tile].w; const near = within(k.tile, 2), want = Math.min(near.length, 1 + 2 * Math.max(1, k.pop)); let n = near.filter(i => s.tiles[i].o === k.civ && !s.cities.some(o => o !== k && o.civ === k.civ && dist(o.tile, i) < dist(k.tile, i))).length;
  const good = i => { const y = tileYield(s, k.civ, i); return y.f * 1.1 + y.p + y.g * .8 - (dist(i, k.tile) - 1) * 3 + (wants(s, k.civ, i) ? 8 : 0); };
  for (const i of near.filter(i => s.tiles[i].o < 0 && !s.tiles[i].w).sort((a, b) => good(b) - good(a))) { if (n >= want) break; s.tiles[i].o = k.civ; n++; } }
function raise(s, c, tile, u) {
  const t = Object.keys(TRAITS), a = { id: s.next++, civ: c, name: nextName(s, c, 'generals'), trait: pick(s, t), tile, ...u, xp: 0, perk: [], order: { k: 'defend' }, stance: 'steady', note: 'Guarding home', want: null };
  s.armies.push(a); return a;
}
// The first few nations we meet get a proper welcome. After that the envoys handle it, and it is only a report
function greeted(s, c, i) { if (!long(s) || s.civs[0].met.length <= 3) return false; rel(s, 0, c).trust += 5; news(s, `We have met the ${NATIONS[c].name}. ${NATIONS[c].leader} rules there.`, i); return true; }
function look(s) {
  const see = (i, r) => within(i, r).forEach(j => { s.seen[j] = s.turn; });
  s.cities.filter(k => k.civ === 0).forEach(k => see(k.tile, s.far ? 4 : 3)); s.armies.filter(a => a.civ === 0).forEach(a => see(a.tile, (s.far ? 3 : 2) + (has(s, 0, 'flight') ? 2 : 0))); s.scouts.forEach(u => see(u.tile, s.tiles[u.tile].t === 'hill' ? 3 : 2 + (s.far ? 1 : 0))); s.settlers.filter(u => u.civ === 0).forEach(u => see(u.tile, s.far ? 2 : 1));
  s.tiles.forEach((t, i) => { if (t.o === 0) s.seen[i] = s.turn; });
  for (const x of tribesOf(s)) if (!x.met && s.seen[x.tile] === s.turn) { x.met = 1; if (s.turn > 1) log(s, 0, 'Scouts', `The ${x.who} live ${where(s, x.tile)}, with ${x.men} war bands. Nobody can settle their land while they hold it.`, 'info', x.tile, long(s) && tribesOf(s).filter(y => y.met).length > 3); }
  for (const c of others(s, 0)) if (!s.civs[0].met.includes(c)) {
    const spot = s.tiles.findIndex((t, i) => s.seen[i] === s.turn && (t.o === c || armyAt(s, i, c)));
    if (spot >= 0) { s.civs[0].met.push(c); if (greeted(s, c, spot)) continue; ask(s, { k: 'meet', civ: c, who: NATIONS[c].leader, role: 'leader', title: `You have met the ${NATIONS[c].name}`, text: `${NATIONS[c].leader} sends greetings ${where(s, spot)}. You can talk whenever you like.`, tile: spot, opts: [{ n: 'Open talks', act: 'talk' }, { n: 'Send polite regards', act: 'ok', note: '+5 trust' }] }); }
  }
}
// Merchants and envoys from a nation not too far away find us in time, even when our scouts have missed them
function callers(s) { if (s.turn < (s.calm ? 14 : 6)) return; const mine = citiesOf(s, 0); for (const c of others(s, 0)) if (!s.civs[0].met.includes(c) && rnd(s) < .16 && citiesOf(s, c).some(k => mine.some(m => dist(m.tile, k.tile) <= (big(s) ? 22 : s.far ? 18 : s.wide ? 13 : 9)))) { const k = citiesOf(s, c).find(k => k.cap) || citiesOf(s, c)[0]; s.civs[0].met.push(c); if (!s.seen[k.tile]) s.seen[k.tile] = s.turn; if (greeted(s, c, k.tile)) return;
  ask(s, { k: 'meet', civ: c, who: NATIONS[c].leader, role: 'leader', title: `Envoys from the ${NATIONS[c].name}`, text: `They have found the road to our gates. ${NATIONS[c].leader} rules from ${k.name} and would like to know who we are.`, tile: k.tile, opts: [{ n: 'Open talks', act: 'talk' }, { n: 'Send polite regards', act: 'ok', note: '+5 trust' }] }); return; } }
const visible = (s, i) => s.seen[i] === s.turn;

// ---------- economy ----------
const shore = (s, i) => NB[i].some(j => s.tiles[j].t !== 'sea');
function tileYield(s, c, i) {
  const t = s.tiles[i], y = { f: 0, p: 0, g: 0 };
  if (t.t === 'plain') { y.f = 2 + (has(s, c, 'tillage') ? 1 : 0); if (t.imp) y.f++; } else if (t.t === 'forest') { y.f = 1; y.p = 1 + t.imp; } else if (t.t === 'hill') { y.f = 1; y.p = 1 + t.imp; } else if (t.t === 'mountain') y.p = 1; else if (t.t === 'desert') y.g = .5; else { y.f = 2 + (has(s, c, 'sailing') && shore(s, i) ? 1 : 0); y.g = 1; }
  if (t.r && !(t.out > s.turn)) { if (t.r === 'grain') y.f += 2; if (t.r === 'gems') y.g += 3; if (t.r === 'iron') y.p += 2; if (t.r === 'horses') { y.p++; y.f++; } if (has(s, c, VITAL[t.r]?.t)) { if (t.r === 'salt') y.p++; if (t.r === 'coal') y.p += 3; if (t.r === 'oil') { y.p += 2; y.g += 2; } } }
  return y;
}
// ---------- key goods ----------
// Owning one working source is enough for a whole realm. Each source beyond the first supplies one nation with a trade pact and none of its own:
// those the owner trusts most come first, and it can refuse to sell to anyone.
const veins = new WeakMap(), sources = (s, r) => { let o = veins.get(s.tiles); if (!o) { o = Object.fromEntries(Object.keys(VITAL).map(k => [k, []])); s.tiles.forEach((t, i) => { if (VITAL[t.r]) o[t.r].push(i); }); veins.set(s.tiles, o); } return o[r]; };
const working = (s, c, r) => sources(s, r).filter(i => s.tiles[i].o === c && !(s.tiles[i].out > s.turn));
const sells = (s, d, c, r) => { const x = rel(s, c, d), spare = x.trade && !x.ban?.[d] ? working(s, d, r).length - 1 : 0; if (spare < 1) return false;
  let before = 0; s.civs.forEach((_, e) => { if (e === c || e === d) return; const y = rel(s, e, d); if (y.trade && !y.ban?.[d] && has(s, e, VITAL[r].t) && (y.trust > x.trust || (y.trust === x.trust && e < c)) && !working(s, e, r).length) before++; }); return before < spare; };
const supply = (s, c, r) => working(s, c, r).length ? 'own' : s.civs.findIndex((_, d) => d !== c && sells(s, d, c, r)); // 'own', the nation it is bought from, or -1
const lacks = (s, c, r) => !!s.deposits && has(s, c, VITAL[r].t) && supply(s, c, r) === -1;
const wants = (s, c, i) => { const r = s.tiles[i].r; return !!VITAL[r] && !!s.deposits && has(s, c, VITAL[r].t) && !working(s, c, r).length; }; // a source here would give c something it does not own
const shows = (s, t, c = 0) => !['salt', 'coal', 'oil'].includes(t.r) || has(s, c, VITAL[t.r].t);
const FEE = 3; // gold a turn for each good bought abroad
const covets = (s, c, d) => Object.keys(VITAL).some(r => lacks(s, c, r) && sources(s, r).some(i => s.tiles[i].o === d));
function refuse(s, a, b, on) { const r = rel(s, a, b); if (!!r.ban?.[a] === on) return; r.ban = { ...r.ban, [a]: on ? 1 : 0 }; r.trust = Math.max(-100, r.trust + (on ? -10 : 5)); if (b === 0) news(s, on ? `The ${NATIONS[a].name} refuses to sell us key goods any longer.` : `The ${NATIONS[a].name} is willing to sell us key goods again.`); }
function runGoods(s) { // word for the player when something they need runs out or comes back, and rivals choosing whom to sell to
  if (!s.deposits) return; const v = s.civs[0], had = v.had || {}; v.had = {};
  for (const r in VITAL) { if (!has(s, 0, VITAL[r].t)) continue; const now = supply(s, 0, r) !== -1; v.had[r] = now; const n = GOODS[r].toLowerCase(), at = sources(s, r).filter(i => s.tiles[i].o !== 0 && s.seen[i])[0];
    if (!now && had[r] !== false) log(s, 0, 'The council', `${had[r] ? `We have lost our supply of ${n}` : `We need ${n} now, and have none`}. ${VITAL[r].lack}. ${at != null ? 'Settle, trade or fight for it' : 'Our scouts have not seen any yet'}.`, 'bad', at); if (now && had[r] === false) log(s, 0, 'The council', `We have ${n} again. ${VITAL[r].use}.`, 'good'); }
  for (let c = 1; c < s.civs.length; c++) if (alive(s, c)) for (const d of others(s, c)) { const r = rel(s, c, d); if (!r.trade) continue; const front = chasing(s, d) || giant(s, d) || s.civs[d].now === lastTech(s); if (!r.ban?.[c] && (r.trust < -15 || (front && r.trust < 40)) && rnd(s) < .15) refuse(s, c, d, true); else if (r.ban?.[c] && !front && r.trust > 5 && rnd(s) < .15) refuse(s, c, d, false); }
}
const focusOf = (s, k) => k.focus || s.civs[k.civ].directive; // one priority, or two joined by "+", which share the effort
const parts = f => f.split('+'), share = (f, x) => parts(f).includes(x) ? 1 / parts(f).length : 0, focusName = f => parts(f).map(x => FOCUS[x].n).join(' and ');
const mixed = (f, table) => { const l = parts(f).map(x => table[x]), o = Array.isArray(l[0]) ? [] : {}; for (const k in l[0]) o[k] = l.reduce((n, x) => n + x[k], 0) / l.length; return o; };
function blend(now, f) { const l = parts(now || 'balanced').filter(x => x !== 'balanced'); if (f === 'balanced') return f; return (l.includes(f) ? l.filter(x => x !== f) : [...l, f].slice(-2)).join('+') || 'balanced'; }
function income(s, k) {
  const c = k.civ, f = focusOf(s, k), w = mixed(f, { balanced: [1, 1, .7], growth: [2, .7, .4], production: [1.1, 2.2, .4], science: [1.3, .7, .7], war: [.9, 1.8, .4], wealth: [1, .7, 1.8], expand: [1.4, 1.4, .4] }), F = x => share(f, x);
  const spots = within(k.tile, 2).filter(i => i !== k.tile && s.tiles[i].o === c && !(s.cities.some(o => o !== k && o.civ === c && dist(o.tile, i) < dist(k.tile, i)))).map(i => ({ i, y: tileYield(s, c, i) }));
  spots.sort((a, b) => (b.y.f * w[0] + b.y.p * w[1] + b.y.g * w[2]) - (a.y.f * w[0] + a.y.p * w[1] + a.y.g * w[2]));
  if (k.locks.length) spots.sort((a, b) => k.locks.includes(b.i) - k.locks.includes(a.i)); const use = spots.slice(0, k.pop); const o = { f: 2, p: 1.5, g: 1.5, s: 1 + k.pop * .5, use: use.map(u => u.i) };
  use.forEach(u => { o.f += u.y.f; o.p += u.y.p; o.g += u.y.g; });
  o.g += k.pop * .4 + (has(s, c, 'law') ? k.pop * .5 : 0); const B = b => k.b.includes(b);
  if (B('granary')) o.f += 2; if (pol(s, c, 'commons')) o.f++; if (pol(s, c, 'schools')) o.s++;
  if (B('library')) o.s = (o.s + 2) * 1.25; if (B('academy')) o.s = (o.s + 4) * 1.25; if (B('market')) o.g = (o.g + 2) * 1.25; if (B('workshop')) o.p = (o.p + 2) * 1.25; if (B('university')) o.s = (o.s + 6) * 1.25; if (B('lab')) o.s = (o.s + 10) * 1.25; if (B('exchange')) o.g = (o.g + 6) * 1.25; const cold = has(s, c, 'steam') && lacks(s, c, 'coal'); if (B('factory')) o.p = (o.p + 5) * (cold ? 1.12 : 1.25); if (B('hospital')) o.f += 5; if (B('museum')) o.g += 2; if (pol(s, c, 'works')) o.p += 2; if (pol(s, c, 'health')) o.f += 2; for (const b of k.b) for (const z in WONDER[b]?.y) o[z] += WONDER[b].y[z];
  o.s *= 1 + .35 * F('science'); o.g *= 1 + .35 * F('wealth'); o.p *= 1 - .15 * F('science') - .15 * F('wealth') + .15 * F('war') + .25 * F('production'); o.f += F('growth');
  if (k.charter === 'scholars') o.s *= 1 + k.rep / 2; if (k.charter === 'traders') o.g *= 1 + k.rep / 2;
  if (has(s, c, 'inquiry')) o.s *= 1.2; if (pol(s, c, 'society')) o.s *= 1.2; if (has(s, c, 'banking')) o.g *= 1.25; if (has(s, c, 'steam')) o.p *= cold ? 1.15 : 1.3; if (has(s, c, 'railway')) o.p *= cold ? 1.05 : 1.1; if (has(s, c, 'electricity')) o.p *= cold ? 1.1 : 1.2; if (has(s, c, 'computers')) o.s *= 1.25; if (pol(s, c, 'mass')) o.p *= 1.2; if (pol(s, c, 'grants')) o.s *= 1.2;
  if (k.town) { if (k.town === 'market') o.g *= 1.5; } else for (const w of s.cities) if (w.civ === c && w.town && !w.shock && mothers(s, k, w)) { o.f += w.town === 'farms' ? 1.5 + w.pop * .4 : .5; if (w.town === 'mines') o.p += 1 + w.pop * .7; o.fed = (o.fed || 0) + 1; }
  if (k.shock > 0) { o.p *= .2; o.g *= .2; o.s *= .2; }
  o.grow = o.f - k.pop * 2; return o;
}
const motherOf = (s, w) => s.cities.filter(k => k.civ === w.civ && !k.town).sort((a, b) => dist(a.tile, w.tile) - dist(b.tile, w.tile))[0];
const mothers = (s, k, w) => { const d = dist(k.tile, w.tile); for (const x of s.cities) { if (x === k) { for (let i = s.cities.indexOf(k) + 1; i < s.cities.length; i++) { const y = s.cities[i]; if (y.civ === w.civ && !y.town && dist(y.tile, w.tile) < d) return false; } return true; } if (x.civ === w.civ && !x.town && dist(x.tile, w.tile) <= d) return false; } return false; }; // is this the city the town looks to? The same answer as motherOf, without sorting every city
const cityCost = (s, c) => 30 + 20 * citiesOf(s, c).filter(k => !k.town).length;
function charterTown(s, k) { const n = cityCost(s, k.civ); if (!k.town || s.civs[k.civ].gold < n) return false; s.civs[k.civ].gold -= n; k.town = null; choose(s, k); return true; }
const growNeed = (s, k) => (8 + k.pop * 4) * drag(s) * (has(s, k.civ, 'medicine') ? .75 : 1) * (has(s, k.civ, 'antibiotics') ? .75 : 1);
function totals(s, c) {
  const o = { g: 0, s: 0, up: 0, trade: 0, trib: 0, buy: 0, sold: 0 };
  citiesOf(s, c).forEach(k => { const y = income(s, k); o.g += y.g; o.s += y.s; });
  const n = armiesOf(s, c).reduce((a, u) => a + troops(u), 0) + citiesOf(s, c).reduce((a, k) => a + troops(k.pool), 0);
  o.up = Math.max(0, n - 4) * .55 * (pol(s, c, 'levy') ? .5 : 1);
  others(s, c).forEach(d => { const r = rel(s, c, d); if (r.trade) o.trade += (3 + Math.min(citiesOf(s, c).length, citiesOf(s, d).length)) * (pol(s, c, 'exchange') ? 2 : 1); r.tribute.forEach(t => { o.trib += t.to === c ? t.n : -t.n; }); });
  if (s.deposits) for (const r in VITAL) { const n = working(s, c, r).length; if (!n && has(s, c, VITAL[r].t) && supply(s, c, r) !== -1) o.buy += FEE; if (n > 1) for (const d of others(s, c)) if (has(s, d, VITAL[r].t) && rel(s, c, d).trade && supply(s, d, r) === c) o.sold += FEE; }
  if (s.civs[c].slump > s.turn) { o.trade *= .6; o.g *= .85; } if (s.civs[c].slowed > s.turn) o.s *= .5; o.trade += o.sold;
  o.net = o.g + o.trade + o.trib - o.up - o.buy; return o;
}

// ---------- mayors: decide what to build and say why ----------
const cost = (s, k, m) => baseCost(s, k, m) * drag(s), baseCost = (s, k, m) => { const t = TROOP[m]; if (t) return t.c * (m === 'horse' && lacks(s, k.civ, 'horses') ? 1.6 : 1) * (k.b.includes('barracks') ? .75 : 1) * (pol(s, k.civ, 'conscript') ? .75 : 1) * (k.charter === 'arsenal' ? 1 - k.rep / 3 : 1); if (m === 'settler') return 26 + (s.far && s.civs.length > 3 ? 3 * Math.max(0, citiesOf(s, k.civ).length - 4) + (long(s) ? 8 * Math.max(0, citiesOf(s, k.civ).length - 12) : 0) : 0); if (m === 'scout') return 10; return (BUILD[m] || WONDER[m]).c; };
const ARMS = [{ foot: 'foot', bow: 'archers', horse: 'horse', siege: 'siege engines' }, { foot: 'musketeers', bow: 'skirmishers', horse: 'cavalry', siege: 'cannon' }, { foot: 'line infantry', bow: 'riflemen', horse: 'lancers', siege: 'field guns' }, { foot: 'infantry', bow: 'machine guns', horse: 'tanks', siege: 'artillery' }];
const armsOf = (s, c) => ARMS[has(s, c, 'motor') ? 3 : has(s, c, 'rifling') ? 2 : has(s, c, 'powder') ? 1 : 0], roll = (s, a) => Object.keys(TROOP).filter(t => a[t]).map(t => a[t] + ' ' + armsOf(s, a.civ)[t]).join(', ');
const MAKE = (m, s, c = 0) => m === 'settler' ? 'Settlers' : m === 'scout' ? 'Scout' : TROOP[m] ? (s?.civs ? armsOf(s, c) : ARMS[0])[m].replace(/^./, x => x.toUpperCase()) : (BUILD[m] || WONDER[m]).n;
// Everywhere settlers could walk to from here, with the effort it takes. They cannot cross another nation's land in peace, or the sea before Sailing.
function walk(s, c, from, max = 1e9) {
  const D = new Map([[from, 0]]), q = heap(); q.put(0, from); const sail = has(s, c, 'sailing');
  while (q.size()) { const [d, i] = q.take(); if (d > D.get(i)) continue;
    for (const j of NB[i]) { const t = s.tiles[j]; if ((t.t === 'sea' && !sail) || (t.o >= 0 && t.o !== c && !atWar(s, c, t.o))) continue; const e = d + (s.far && t.t === 'sea' ? 1 : MOVE[t.t]); if (e <= max && e < (D.get(j) ?? 1e9)) { D.set(j, e); q.put(e, j); } } }
  return D; }
const openLand = (s, c, i, me) => { const t = s.tiles[i]; return t.t !== 'sea' && t.t !== 'mountain' && !t.w && (t.o < 0 || t.o === c) && !s.settlers.some(u => u !== me && u.civ === c && u.to != null && dist(u.to, i) < 3) && !s.cities.some(k => dist(k.tile, i) < 3); };
function site(s, c, from, me, max) { // the best open place that can actually be reached
  let best = null, bv = -1e9; const want = s.civs[c].site, real = s.real && ROSTER[s.real[c]].cities.filter(p => !s.cities.some(k => k.name === p[0])).map(p => home(p));
  const taken = new Set(s.cities.flatMap(k => within(k.tile, 2))), rich = s.deposits ? Object.keys(VITAL).flatMap(r => sources(s, r)).filter(i => s.tiles[i].o < 0 && (c || s.seen[i]) && wants(s, c, i)) : [];
  const foes = tribesOf(s).filter(x => moodOf(x, c) < 50), worth = new Map(), good = j => { let v = worth.get(j); if (v == null) { const y = tileYield(s, c, j); worth.set(j, v = y.f + y.p * .9 + y.g * .6); } return v; };
  const mine = s.settlers.filter(u => u !== me && u.civ === c && u.to != null);
  for (const [i, d] of walk(s, c, from, max)) { const t = s.tiles[i]; if (t.t === 'sea' || t.t === 'mountain' || t.w || (t.o >= 0 && t.o !== c) || taken.has(i) || (c === 0 && !s.seen[i]) || mine.some(u => dist(u.to, i) < 3)) continue; // openLand, without going through every city
    let v = -d * (s.far ? .55 : 1.25); for (const j of within(i, 1)) v += good(j); if (real?.includes(i)) v += 4; if (rich.some(j => dist(i, j) <= 2)) v += 7; if (want === i) v += 1000; if (v > bv && foes.some(x => dist(x.tile, i) <= claims(s))) v -= 4;
    if (v > bv) { bv = v; best = i; } }
  return best;
}
const roomNear = (s, k) => { if (k.full > s.turn) return false; if (site(s, k.civ, k.tile, null, 40) != null) return true; if (k.civ) k.full = s.turn + 6; return false; }; // once a rival city finds no land left, it looks again six turns later. The player's scouts may find some any turn
const wonderIn = (s, b) => s.cities.find(k => k.b.includes(b)), wonderOpen = (s, c, b) => has(s, c, WONDER[b].t) && !wonderIn(s, b);
function choose(s, k) {
  if (k.town) { k.make = null; k.note = `${TOWN[k.town].why} The rest of our work earns gold`; return; }
  if (k.b.length === 0 && k.queue == null) k.queue = null;
  const c = k.civ, f = focusOf(s, k), F = x => share(f, x), v = {}, can = b => !k.b.includes(b) && (!BUILD[b].t || has(s, c, BUILD[b].t));
  const mine = armiesOf(s, c), force = mine.reduce((a, u) => a + troops(u), 0) + citiesOf(s, c).reduce((a, x) => a + troops(x.pool), 0), n = citiesOf(s, c).length;
  const danger = s.armies.some(a => atWar(s, c, a.civ) && dist(a.tile, k.tile) <= far(s, 4)), war = others(s, c).some(d => atWar(s, c, d));
  const w = mixed(f, { balanced: { granary: 6, library: 6, market: 5, barracks: 2, walls: 2, workshop: 6, academy: 7, university: 8, hospital: 8, exchange: 7, factory: 8, museum: 4, lab: 10 }, growth: { granary: 12, library: 4, market: 4, barracks: 1, walls: 2, workshop: 4, academy: 4, university: 5, hospital: 14, exchange: 5, factory: 5, museum: 2, lab: 6 }, production: { granary: 6, library: 4, market: 3, barracks: 1, walls: 1, workshop: 16, academy: 4, university: 5, hospital: 7, exchange: 4, factory: 18, museum: 1, lab: 6 }, science: { granary: 5, library: 14, market: 4, barracks: 0, walls: 1, workshop: 4, academy: 15, university: 18, hospital: 6, exchange: 5, factory: 6, museum: 3, lab: 22 }, war: { granary: 3, library: 2, market: 2, barracks: 10, walls: 5, workshop: 6, academy: 1, university: 3, hospital: 4, exchange: 3, factory: 9, museum: 0, lab: 3 }, wealth: { granary: 4, library: 3, market: 14, barracks: 0, walls: 1, workshop: 5, academy: 2, university: 5, hospital: 5, exchange: 18, factory: 7, museum: 4, lab: 5 }, expand: { granary: 6, library: 3, market: 3, barracks: 1, walls: 1, workshop: 4, academy: 2, university: 4, hospital: 8, exchange: 4, factory: 6, museum: 1, lab: 4 } });
  const paths = s.civs[c].paths, culture = paths.includes('culture'), lean = {}; for (const p of paths) for (const [b, n] of Object.entries({ trade: { market: 8 }, culture: { library: 5, academy: 5, museum: 9 }, peace: { granary: 7 } }[p] || {})) lean[b] = (lean[b] || 0) + n / Math.sqrt(paths.length);
  for (const b in BUILD) if (can(b)) v[b] = w[b] + (lean[b] || 0) + (b === 'walls' && danger ? 14 : 0);
  if (k.pop >= 3 && !danger && (culture || !citiesOf(s, c).some(x => x !== k && WONDER[x.make]))) for (const b in WONDER) if (wonderOpen(s, c, b) && !citiesOf(s, c).some(x => x !== k && x.make === b)) v[b] = (culture ? (c ? 8 : 16) : !c ? 4 : NATIONS[c].style === 'warrior' ? 1.5 : 2.5) + 3 * F('production') - WONDER[b].c / 100;
  const base = war ? 3.5 : 1.7, goal = n * (base + ((long(s) ? 4.2 : 6) - base) * F('war')) + 3; const poor = s.civs[c].gold < 0;
  let tw = 2.5 + 5.5 * F('war'); if (war) tw += 3; if (danger) tw += 8; if (force >= goal) tw = 3.5 * F('war'); if (force >= goal * (danger ? 2 : 1.3)) tw = 0; // small, fast armies rather than hoards
  if (mine.some(a => a.want && ['drive', 'clear'].includes(a.order.k))) tw = Math.max(tw, 8.5 - citiesOf(s, c).filter(x => x !== k && TROOP[x.make]).length * 2); if (poor) tw = 0;
  v.foot = tw; const need = mine.find(a => a.want && ['take', 'conquer', 'drive', 'clear'].includes(a.order.k))?.want;
  if (has(s, c, 'riding')) v.horse = tw * (lacks(s, c, 'horses') ? .5 : 1) * (need === 'horse' ? 1.5 : .95) * (.8 + rnd(s) * .4); if (has(s, c, 'siege')) v.siege = tw * (need === 'siege' ? 1.7 : .7);
  const sent = s.settlers.filter(u => u.civ === c).length + s.cities.filter(x => x.civ === c && x.make === 'settler' && x !== k).length;
  if (k.pop >= 2 && !danger && (!c || n < room(s)) && roomNear(s, k)) v.settler = (F('expand') ? 8 + 8 * F('expand') - sent * 5 : F('war') ? 1 : n < room(s) ? 8 - sent * 6 : 2.4 - sent * 3);
  v.bow = v.foot * (mine.some(a => a.bow * 3 > troops(a)) ? .7 : 1.15);
  if (c === 0 && !s.scouts.length && !s.cities.some(x => x.make === 'scout')) v.scout = 4;
  k.ideas = Object.keys(v).filter(m => v[m] > 0).sort((a, b) => v[b] - v[a]).slice(0, 4);
  let b = null; for (const m in v) if (v[m] > 0 && (b == null || v[m] > v[b])) b = m;
  k.make = b || 'foot'; if (!b) k.make = null;
  k.note = WONDER[k.make] ? 'A wonder the whole world will talk about' : !k.make ? 'Nothing worth building, so our workers mint coin' : k.make === 'settler' ? 'Good land lies open nearby' : TROOP[k.make] ? (danger ? 'Enemies are close' : need === k.make ? 'A general asked for these' : F('war') ? 'You asked for war' : 'The garrison is thin') : k.make === 'walls' && danger ? 'Enemies are close' : f === 'balanced' ? 'The most useful thing we lack' : `You asked for ${focusName(f).toLowerCase()}`;
}
function finish(s, k, m) {
  k.prod = Math.max(0, k.prod - cost(s, k, m));
  if (TROOP[m]) { k.pool[m]++; k.drill = (k.drill || 0) + 1; } else if (m === 'settler') { k.pop = Math.max(1, k.pop - 1); s.settlers.push({ id: s.next++, civ: k.civ, tile: k.tile, to: null }); log(s, k.civ, k.mayor, `Settlers are leaving ${k.name}.`, 'info', k.tile, long(s)); }
  else if (m === 'scout') s.scouts.push({ id: s.next++, civ: 0, name: pick(s, SCOUTS), tile: k.tile, order: { k: 'explore' }, note: 'Setting out' });
  else if (WONDER[m]) { k.b.push(m); news(s, `${!k.civ || s.civs[0].met.includes(k.civ) ? k.name : 'A city far away'} has completed the ${WONDER[m].n.replace('Notre-Dame', 'cathedral of Notre-Dame')}.`, !k.civ || s.seen[k.tile] ? k.tile : undefined, long(s) && !!k.civ); }
  else { k.b.push(m); log(s, k.civ, k.mayor, `${k.name} finished its ${BUILD[m].n.toLowerCase()}.`, 'good', k.tile, long(s) && citiesOf(s, k.civ).some(x => x !== k && x.b.includes(m))); }
  k.make = null;
}
function runCity(s, k) {
  evolve(s, k); const y = income(s, k), c = k.civ; if (k.shock > 0) k.shock--;
  k.food += y.grow; const need = growNeed(s, k);
  if (k.food >= need) { k.food -= need; k.pop++; claim(s, k); }
  if (k.food < 0) { if (k.pop > 1 && y.grow < -1) { k.pop--; log(s, c, k.mayor, `Hunger in ${k.name}. We lost people.`, 'bad', k.tile); } k.food = 0; }
  k.work += 1 + k.pop / 4; if (k.work >= 5) { const i = y.use.find(j => !s.tiles[j].imp && ['plain', 'forest', 'hill'].includes(s.tiles[j].t)); if (i != null) { s.tiles[i].imp = 1; k.work = 0; } }
  if (!s.armies.some(a => atWar(s, c, a.civ) && dist(a.tile, k.tile) <= 1)) k.hp = Math.min(100, k.hp + 8);
  if (k.town) { const y2 = y.p * .6; s.civs[c].gold += y2; if (k.town === 'fort' && !k.b.includes('walls')) k.b.push('walls'); return; }
  if (WONDER[k.make] && wonderIn(s, k.make)) { log(s, c, k.mayor, `Someone else finished the ${WONDER[k.make].n} first. We will put our work into something new.`, 'bad', k.tile); k.make = null; }
  if (!k.make) choose(s, k);
  if (k.make) { k.prod += y.p * (c ? (s.calm && s.far ? [.62, .85, 1.1] : [.75, .95, 1.15])[s.level] : 1) * (s.rate > 1 ? 1.5 : 1); if (k.prod >= cost(s, k, k.make)) { finish(s, k, k.make); choose(s, k); if (c === 0 && handsOn(s, k)) askBuild(s, k); } } else s.civs[c].gold += y.p * .5;
}

// While the realm is small the ruler decides what gets built; later, mayors only ask in cities run by hand
const handsOn = (s, k) => k.manual || (s.ask !== 'rare' && citiesOf(s, 0).filter(x => !x.town).length < 2 && s.turn <= 25);
const WHAT = m => TROOP[m] ? { foot: 'Solid in defence, good against horse', bow: 'Strikes from two steps away', horse: 'Fast, deadly from the side', siege: 'Breaks walls' }[m] : m === 'settler' ? 'Founds a new town, costs 1 person' : m === 'scout' ? 'Explores for you' : WONDER[m] ? 'Wonder. ' + WONDER[m].d : BUILD[m].d;
function askBuild(s, k) { if (!k.make || s.cards.some(q => q.k === 'build' && q.city === k.id)) return; const turnsFor = m => Math.max(1, Math.ceil((cost(s, k, m) - k.prod) / Math.max(.5, income(s, k).p)));
  ask(s, { k: 'build', city: k.id, who: k.mayor, role: 'mayor', title: `What should ${k.name} build next?`, text: `I would start with ${MAKE(k.make, s).toLowerCase()}. ${k.note}.`, tile: k.tile, opts: [k.make, ...(k.ideas || []).filter(m => m !== k.make)].slice(0, 4).map(m => ({ n: MAKE(m, s), note: `${WHAT(m)}. ${turnsFor(m)} turn${turnsFor(m) > 1 ? 's' : ''}`, act: 'build', arg: m })) }); }

// ---------- science ----------
const SLOW = [0, .45, .9, 1.7, 2.8, 4.2]; // research in a long game against its length, by age: quick to begin with, since realms learn faster as they grow
// A realm spread wide is slower to teach: on the real map, every place beyond the fourth adds to what a project costs
const listed = (s, t) => t === 'theory' && long(s) ? 240 : TECH[t].c, slow = (s, t) => long(s) ? SLOW[TECH[t].age] * span(s) ** 1.2 : 1;
const FIRST = [.4, .6, .8]; // a long game's first three projects come sooner, so the slow opening still has something to look forward to
const price = (s, c, t) => listed(s, t) * slow(s, t) * (s.calm ? FIRST[s.civs[c].tech.length] ?? 1 : 1) * (s.far && s.v > 6 && s.civs.length > 3 ? 1 + .035 * Math.max(0, citiesOf(s, c).length - 4) : 1);
const canLearn = (s, c, t) => !has(s, c, t) && TECH[t].need.every(n => has(s, c, n));
function pathTo(s, c, t) { const out = []; const go = x => { if (has(s, c, x) || out.includes(x)) return; TECH[x].need.forEach(go); out.push(x); }; go(t); return out; }
function aim(s, c) {
  const v = s.civs[c]; if (!v.goal || has(s, c, v.goal)) { v.goal = null; const open = techs(s).filter(t => canLearn(s, c, t));
    if (c) { const like = NATIONS[c].style === 'merchant' ? ['letters', 'coinage', 'law', 'inquiry', 'guilds', 'banking', 'press', 'medicine', 'steam', 'theory', 'schooling', 'economics', 'electricity', 'atom', 'computers', 'space'] : ['bronze', 'riding', 'iron', 'siege', 'powder', 'letters', 'medicine', 'guilds', 'steam', ...(long(s) ? ['rifling', 'schooling', 'railway', 'steel', 'motor', 'atom', 'space'] : [])]; v.goal = like.find(t => !has(s, c, t) && techs(s).includes(t)) || open[0] || null; }
    else v.goal = (v.auto && [lastTech(s)].find(t => !has(s, c, t))) || open.sort((a, b) => listed(s, a) - listed(s, b))[0] || null; }
  v.now = v.goal ? pathTo(s, c, v.goal)[0] : null;
}
function learn(s, c, t) {
  const v = s.civs[c], was = ageOf(s, c); if (has(s, c, t)) return; v.tech.push(t);
  if (c === 0) log(s, 0, 'Scholars', `${TECH[t].n} is ours. ${TECH[t].d}.`, 'good', t === 'sailing' ? citiesOf(s, 0).map(k => within(k.tile, 2).find(i => s.tiles[i].t === 'sea')).find(i => i != null) : undefined);
  const now = ageOf(s, c); if (now > was) { if (c === 0) ask(s, { k: 'policy', age: now, who: 'The council', role: 'council', title: { 2: 'A new age: how will you govern?', 3: long(s) ? 'An age of learning: what drives us?' : 'The last age: what drives us?', 4: 'An age of industry: what comes first?', 5: 'The modern age: what do we stand for?' }[now], text: 'Choose one policy. It lasts for the rest of the game.', opts: Object.entries(POLICY[now]).map(([a, x]) => ({ n: x.n, note: x.d, act: 'policy', arg: a })) }); else v.policy.push(pick(s, Object.keys(POLICY[now]))); }
  if (v.goal === t && c === 0 && t !== lastTech(s)) { v.goal = null; aim(s, 0); ask(s, { k: 'goal', who: 'Scholars', role: 'scholar', title: `We have ${TECH[t].n}. What next?`, text: 'Pick a goal and we will work out the steps.', opts: suggest(s).map(x => ({ n: TECH[x].n, note: TECH[x].d, act: 'goal', arg: x })) }); }
  if (t === lastTech(s)) s.over = { civ: c, how: 'learning' };
  aim(s, c);
}
function suggest(s) { const open = techs(s).filter(t => !has(s, 0, t)); return open.sort((a, b) => pathTo(s, 0, a).reduce((n, t) => n + listed(s, t), 0) - pathTo(s, 0, b).reduce((n, t) => n + listed(s, t), 0)).slice(0, 3); }

// ---------- moving ----------
function heap() { // a queue that always gives back the nearest entry first; equal ones come out in the order they went in
  const h = []; let n = 0; const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[2] < b[2]);
  return { size: () => h.length, put(d, i) { let k = h.push([d, i, n++]) - 1; while (k) { const p = (k - 1) >> 1; if (!less(h[k], h[p])) break; [h[k], h[p]] = [h[p], h[k]]; k = p; } },
    take() { const top = h[0], end = h.pop(); if (h.length) { h[0] = end; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < h.length && less(h[c], h[m])) m = c; if (m === k) break; [h[k], h[m]] = [h[m], h[k]]; k = m; } } return top; } }; }
function route(s, c, from, goal, opt = {}) { // the busiest loop of a turn, so rules that hold for the whole search are worked out once
  const n = s.tiles.length, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n), q = heap(), sail = has(s, c, 'sailing'), max = opt.max ?? Infinity, scout = opt.scout, known = c === 0 && opt.known, tiles = s.tiles, own = has(s, c, 'railway') ? (lacks(s, c, 'coal') ? 3 : 4) : 2;
  const pass = s.civs.map((_, d) => d === c || d === opt.into || atWar(s, c, d) || (opt.through && d !== opt.not)), shut = new Set(); if (!scout) for (const k of s.cities) if (k.civ !== c) shut.add(k.tile);
  D[from] = 0; q.put(0, from);
  while (q.size()) { const [d, i] = q.take(); if (d > D[i]) continue; if (d > max) return null;
    if (goal(i)) { const p = []; let x = i; while (x !== from) { p.push(x); x = P[x]; } return p.reverse(); }
    for (const j of NB[i]) { const t = tiles[j], sea = t.t === 'sea'; if (sea && !sail) continue;
      if (!scout) { if (t.o >= 0 && !pass[t.o]) continue; if (shut.has(j) && !goal(j)) continue; }
      if (known && !s.seen[j]) continue;
      const m = scout || (s.far && sea) ? 1 : MOVE[t.t], e = d + (!scout && t.o === c ? m / own : opt.through && t.o >= 0 && t.o !== c && t.o !== opt.into && !atWar(s, c, t.o) ? m * 3 : m); if (e < D[j]) { D[j] = e; P[j] = i; q.put(e, j); } } }
  return null;
}

// ---------- war ----------
// In a long game a general can use only so many companies at once. More of them fight at a quarter of their worth, so two armies on two roads beat one crowd.
const crowd = (s, c) => long(s) ? 12 + 4 * ageOf(s, c) : Infinity;
function might(s, c) { let q = 1; if (has(s, c, 'bronze')) q += .25; if (has(s, c, 'iron')) q += s.deposits ? (lacks(s, c, 'iron') ? .15 : .45) : .3 + (working(s, c, 'iron').length ? .15 : 0); const dry = has(s, c, 'powder') && lacks(s, c, 'salt') ? .5 : 1; if (has(s, c, 'powder')) q += .5 * dry; if (has(s, c, 'rifling')) q += .7 * dry; if (has(s, c, 'motor')) q += lacks(s, c, 'oil') ? .45 : .9; if (pol(s, c, 'marshal')) q *= 1.15; return q; }
function power(s, a, tile, vs, defending) {
  const t = s.tiles[tile].t; let p = a.foot * (defending ? 1.15 : 1) + a.bow * (defending ? 1.2 : .95) + a.horse * (vs === 'city' ? .6 : t === 'plain' ? 1.6 : .9) + a.siege * (vs === 'city' ? 2.6 : .4);
  const n = troops(a), full = crowd(s, a.civ); if (n > full) p *= (full + (n - full) / 4) / n; p *= might(s, a.civ) * (1 + a.xp * .08); if (a.trait === 'sapper' && vs === 'city') p *= 1.2; if (a.perk.includes('engineer') && vs === 'city') p *= 1.25; if (vs === 'city' && has(s, a.civ, 'flight')) p *= lacks(s, a.civ, 'oil') ? 1.1 : 1.25; if (a.perk.includes('flanker') && vs !== 'city') p *= 1.1; if (a.perk.includes('inspire')) p *= 1.08; if (a.perk.includes('guard') && defending) p *= 1.2; if (s.civs[a.civ].rally > s.turn) p *= 1.15; if (Math.min(a.foot + a.bow, 3) && a.bow && a.foot && (a.horse || a.siege)) p *= 1.1; if (defending) p *= t === 'hill' || t === 'mountain' ? 1.3 : t === 'forest' ? 1.15 : 1; return p;
}
function cityPower(s, k) { let p = (1.2 + k.pop * .35) * might(s, k.civ) * (k.b.includes('walls') ? 1.45 : 1) * (.4 + .6 * k.hp / 100) * (k.cap ? long(s) ? 1.7 : 1.25 : 1); p += (k.pool.foot + k.pool.bow * 1.1 + k.pool.horse * .8 + k.pool.siege * .3) * might(s, k.civ); const g = armyAt(s, k.tile, k.civ); return p + (g ? power(s, g, k.tile, 'army', true) : 0); }
const chance = (a, d) => { const x = Math.pow(a, 1.9), y = Math.pow(d, 1.9); return x / (x + y || 1); };
const caught = (s, a, b) => { const r = a !== b && rel(s, a, b); if (!r) return 1; return (r.war ? r.caught?.civ === b && r.caught.until >= s.turn : a === 0) ? 1.2 : 1; }; // at peace, the player's odds assume a surprise
const oddsCity = (s, a, k) => chance(power(s, a, k.tile, 'city') * caught(s, a.civ, k.civ), cityPower(s, k));
const oddsArmy = (s, a, b) => chance(power(s, a, b.tile, 'army') * caught(s, a.civ, b.civ), power(s, b, b.tile, 'army', true));
function lose(s, u, n) { n = Math.max(0, n); let whole = Math.floor(n) + (rnd(s) < n % 1 ? 1 : 0); while (whole-- > 0 && troops(u) > 0) { const w = { foot: u.foot * 1.5, bow: u.bow, horse: u.horse, siege: u.siege * .6 }; let z = rnd(s) * (w.foot + w.bow + w.horse + w.siege), k = null; for (const t in w) if (w[t] > 0 && (k == null || z > 0)) { k = t; z -= w[t]; } u[k]--; } }
function veteran(s, a) { // a promotion after the 1st, 3rd and 5th won battle
  if (a.perk.length >= Math.floor((a.xp + 1) / 2) || a.perk.length > 2) return; const open = Object.keys(PERKS).filter(p => !a.perk.includes(p)).sort(() => rnd(s) - .5).slice(0, 3);
  if (a.civ || s.ask === 'rare') { a.perk.push(open[0]); return; } if (s.cards.some(q => q.k === 'perk' && q.army === a.id)) return;
  ask(s, { k: 'perk', army: a.id, who: 'Gen. ' + a.name, role: 'general', title: `${a.name} has earned a promotion`, text: 'Which way should this general grow?', tile: a.tile, opts: open.map(p => ({ n: PERKS[p].n, note: PERKS[p].d, act: 'perk', arg: p })) }); }
const kill = (s, a) => { s.armies = s.armies.filter(x => x !== a); };
function fightArmy(s, a, b) {
  const p = oddsArmy(s, a, b), win = rnd(s) < p, [w, l] = win ? [a, b] : [b, a], close = 1 - Math.abs(p - .5) * 1.4;
  lose(s, w, troops(w) * (.08 + rnd(s) * .22) * close); lose(s, l, Math.max(1, troops(l) * (.4 + rnd(s) * .3))); w.xp = Math.min(5, w.xp + 1); veteran(s, w);
  const me = a.civ === 0 ? a : b.civ === 0 ? b : null, dead = troops(l) <= 0;
  if (me) log(s, 0, 'Gen. ' + me.name, `${w === me ? 'Won' : 'Lost'} a battle ${where(s, b.tile)} against the ${NATIONS[me === a ? b.civ : a.civ].adj} army of ${(me === a ? b : a).name}${dead ? w === me ? ', who is finished' : '. The army is gone' : ''}. ${dead && l === me ? '' : troops(me) + ' companies left.'}`, w === me ? 'good' : 'bad', b.tile);
  if (w === a) a.won = 1; if (dead) kill(s, l); if (troops(w) <= 0) kill(s, w);
  else if (!dead) { const back = NB[l.tile].filter(i => s.tiles[i].t !== 'sea' && !armyAt(s, i) && !(cityAt(s, i) && cityAt(s, i).civ !== l.civ)).sort((x, y) => dist(y, w.tile) - dist(x, w.tile))[0]; if (back != null && !cityAt(s, l.tile)) l.tile = back; }
  return win;
}
function fightCity(s, a, k) {
  const p = oddsCity(s, a, k), g = armyAt(s, k.tile, k.civ), d = k.civ; let hit = (30 + rnd(s) * 30) * Math.min(2, .4 + p * 1.5); const me = a.civ === 0;
  k.hp -= hit; lose(s, a, troops(a) * (.05 + rnd(s) * .16) * (1.5 - p)); lose(s, k.pool, troops(k.pool) * p * .7); if (g) { lose(s, g, troops(g) * p * .45); if (troops(g) <= 0) kill(s, g); }
  if (troops(a) <= 0) { kill(s, a); if (me) log(s, 0, 'Gen. ' + a.name, `The assault on ${k.name} failed and the army is gone.`, 'bad', k.tile); else log(s, d, k.mayor, `${k.name} threw back the ${NATIONS[a.civ].adj} assault and destroyed it.`, 'good', k.tile); return; }
  if (k.hp <= 0) { if (g && s.armies.includes(g)) { const out = NB[k.tile].find(i => s.tiles[i].t !== 'sea' && !armyAt(s, i)); if (out != null) g.tile = out; else kill(s, g); } take(s, k, a.civ); a.won = 1; yields(s, a, k, d); a.tile = k.tile; if (long(s) && troops(a) >= 4) { const g = a.foot ? 'foot' : a.bow ? 'bow' : a.horse ? 'horse' : 'siege'; a[g]--; k.pool[g]++; k.held = s.turn; } a.xp = Math.min(5, a.xp + 1); veteran(s, a); a.note = `Holding ${k.name}`; }
  else { a.note = `Assaulting ${k.name}, defences at ${Math.round(k.hp)}%`; if (me) log(s, 0, 'Gen. ' + a.name, `Assault on ${k.name}: its defences are down to ${Math.round(k.hp)}%.`, 'info', k.tile); else log(s, d, k.mayor, `${k.name} is under attack! Defences at ${Math.round(k.hp)}%.`, 'bad', k.tile); }
}
// When a city falls to a strong army, weakly held places nearby may open their gates rather than wait their turn; the fall of a capital shakes everyone
function yields(s, a, k, d) {
  if (troops(a) < 4 || s.over) return; const l = citiesOf(s, d).filter(x => !x.cap && !x.shock && !x.gate && dist(x.tile, k.tile) <= far(s, 6) && troops(x.pool) < 2 && !armyAt(s, x.tile, d) && !x.b.includes('walls')).sort((x, y) => dist(x.tile, k.tile) - dist(y.tile, k.tile)).slice(0, 3); let n = 0;
  for (const x of l) if (citiesOf(s, d).length > 1 && rnd(s) < (k.cap ? .6 : .35)) { cede(s, x, a.civ); x.shock = 2; x.gate = 1; n++; if (!a.civ || !d || s.civs[0].met.includes(a.civ) || s.civs[0].met.includes(d)) news(s, `${x.name} opened its gates to ${a.civ ? 'the ' + NATIONS[a.civ].name : 'us'} after the fall of ${k.name}.`, x.tile, long(s) && a.civ && d && afar(s, x.tile)); } return n; }
function take(s, k, c) {
  const was = k.civ; k.by ??= was; k.civ = c; k.hp = 45; k.shock = 4; k.pop = Math.max(1, k.pop - 1); k.locks = []; k.manual = false; s.civs[c].gold += 15 + k.pop * 5; s.civs[c].inf += 5; k.pool = { foot: 0, bow: 0, horse: 0, siege: 0 }; k.focus = null; k.mayor = nextName(s, c, 'mayors'); k.b = k.b.filter(b => WONDER[b] || (b !== 'walls' && rnd(s) < .75));
  within(k.tile, 2).forEach(i => { if (s.tiles[i].o === was && !s.cities.some(o => o.civ === was && dist(o.tile, i) <= dist(k.tile, i))) s.tiles[i].o = c; }); s.tiles[k.tile].o = c; choose(s, k);
  if (s.civs[0].met.includes(c) || s.civs[0].met.includes(was) || !c || !was) news(s, `${c ? 'The ' + NATIONS[c].name : 'Your army'} took ${k.name}${was ? ' from the ' + NATIONS[was].name : ' from you'}.`, k.tile, long(s) && c && was && !k.cap && afar(s, k.tile));
  if (!alive(s, was)) { news(s, `${was ? 'The ' + NATIONS[was].name + ' is' : 'Your realm is'} no more.`); s.armies = s.armies.filter(a => a.civ !== was); s.settlers = s.settlers.filter(a => a.civ !== was); s.cards = s.cards.filter(q => q.civ !== was); for (const d of s.civs.keys()) if (d !== was) Object.assign(rel(s, d, was), { trade: 0, tribute: [], war: false }); }
  if (!alive(s, 0)) s.over = { civ: c, how: 'conquest' };
  s.civs.forEach((_, d) => { if (!s.over && s.cities.filter(x => x.cap && x.civ === d).length >= Math.min(capsNeeded(s), s.cities.filter(x => x.cap).length) && citiesOf(s, d).length >= landNeeded(s)) s.over = { civ: d, how: 'conquest' }; });
}

// The way for an army: on free, own or enemy land if there is one, otherwise across the land of a nation at peace with us, which it will resent
const way = (s, c, from, goal, opt = {}) => route(s, c, from, goal, opt) || (long(s) ? route(s, c, from, goal, { ...opt, through: 1 }) : null);
function crossed(s, a, foe) { const d = s.tiles[a.tile].o; if (d < 0 || d === a.civ || d === foe || atWar(s, a.civ, d)) return; const r = rel(s, a.civ, d); r.trust -= r.trade ? 1 : 3;
  if (a.cross !== d) { a.cross = d; if (!a.civ) log(s, 0, 'Gen. ' + a.name, `There is no other road, so I am crossing the land of the ${NATIONS[d].name}. They will not like it${r.trade ? ', though our trade pact softens it' : ''}.`, 'info', a.tile); else if (!d) log(s, 0, 'Border watch', `The ${NATIONS[a.civ].adj} army of ${a.name} is crossing our land on its way to someone else.`, 'info', a.tile); } }
// ---------- generals: turn an objective into moves, and explain themselves ----------
const nerve = a => ({ careful: .66, steady: .52, bold: .36 }[a.stance] + (a.trait === 'careful' ? .06 : a.trait === 'daring' ? -.07 : 0));
// Armies march fast, twice as fast on their own land and four times once it has railways
const pave = (s, c, i) => { const m = s.far && s.tiles[i].t === 'sea' ? 1 : MOVE[s.tiles[i].t]; return s.tiles[i].o === c ? m / (has(s, c, 'railway') ? (lacks(s, c, 'coal') ? 3 : 4) : 2) : m; };
const steps = (s, a) => Math.round((big(s) ? 2.6 : s.far ? 2 : 1) * (3 + (has(s, a.civ, 'motor') && !lacks(s, a.civ, 'oil') ? 2 : 0) + (a.trait === 'rider' ? 1 : 0) + (a.horse >= troops(a) / 2 && a.horse ? 1 : 0) + (has(s, a.civ, 'steam') ? 1 : 0)));
// Generals fight on their own unless the ruler wants a say. Then the fight waits on a card until it is answered.
function contact(s, a, o) {
  const e = o.army != null && s.armies.find(x => x.id === o.army), k = o.city != null && city(s, o.city), g = e || k; if (!g) return;
  const mine = a.civ === 0 ? a : e && e.civ === 0 ? e : k && k.civ === 0 ? k : null; const big = mine && (e ? troops(a) >= 2 && troops(e) >= 2 : troops(a) >= 3);
  if (!mine || s.lead !== 'ask' || !big || s.settling) return e ? fightArmy(s, a, e) : fightCity(s, a, k); if (s.cards.some(q => q.k === 'battle' && (q.army === a.id || (e && q.foe === e.id) || (e && q.army === e.id)))) return;
  const att = a.civ === 0, p = Math.round((e ? oddsArmy(s, a, e) : oddsCity(s, a, k)) * 100), gen = att ? a.name : e ? e.name : k.mayor, foe = NATIONS[att ? g.civ : a.civ].adj, spot = g.tile;
  ask(s, { k: 'battle', army: a.id, foe: e ? e.id : null, city: k ? k.id : null, who: att || e ? 'Gen. ' + gen : gen, role: att || e ? 'general' : 'mayor', title: att ? (k ? `We are at the gates of ${k.name}` : `We have caught the ${foe} army`) : (k ? `${k.name} is under attack` : `The ${foe} army is upon us`), text: `${troops(a)} companies ${att ? 'of ours' : 'of theirs'} against ${e ? troops(e) : `the garrison of ${troops(k.pool) + (armyAt(s, k.tile, k.civ) ? troops(armyAt(s, k.tile, k.civ)) : 0)} and the townsfolk`}, ${where(s, spot)}. Our chances look like ${att ? p : 100 - p}%.`, tile: spot, opts: [{ n: 'Command it myself', act: 'command' }, { n: `Leave it to ${gen.split(' ')[0]}`, act: 'leave' }] }); }
function settle(s, q) { const a = s.armies.find(x => x.id === q.army); if (!a) return; s.settling = 1; if (q.foe != null) { const e = s.armies.find(x => x.id === q.foe); if (e && atWar(s, a.civ, e.civ)) fightArmy(s, a, e); } else { const k = city(s, q.city); if (k && atWar(s, a.civ, k.civ)) fightCity(s, a, k); } s.settling = 0; }
function march(s, a, path, foe) { // foe: the nation this army may strike without a declaration
  let m = steps(s, a), first = true; const strike = d => { if (d != null && d === foe && !atWar(s, a.civ, d)) declare(s, a.civ, d, true); };
  for (const i of path) { const c = pave(s, a.civ, i); if (!first && c > m) break; if (foe != null && s.tiles[i].o === foe) strike(foe); const e = s.armies.find(x => x.tile === i && x !== a); if (e) { if (e.civ === a.civ) { if (path.at(-1) !== i && m > c) { m -= c; continue; } break; } strike(e.civ); if (!atWar(s, a.civ, e.civ)) break; contact(s, a, { army: e.id }); return; }
    const k = cityAt(s, i); if (k && k.civ !== a.civ) { strike(k.civ); if (atWar(s, a.civ, k.civ)) contact(s, a, { city: k.id }); return; }
    a.tile = i; m -= c; first = false; if (m <= 0) break; }
  crossed(s, a, foe);
}
function gather(s, a) { const k = cityAt(s, a.tile); if (!k || k.civ !== a.civ || s.turn - (k.held ?? -99) < 8) return 0; // the company left to hold a captured city stays there
  const n = Math.min(troops(k.pool), Math.max(0, crowd(s, a.civ) - troops(a))); for (let z = n; z > 0;) for (const t in TROOP) if (z > 0 && k.pool[t] > 0) { a[t]++; k.pool[t]--; z--; } if (n && k.charter === 'arsenal' && k.rep >= .5) a.xp = Math.max(a.xp, 1); return n; }
function say(s, a, note, tell, kind) { if (a.note !== note) { a.note = note; if (tell) { const again = long(s) && (kind || 'info') === 'info' && s.turn - (a.told ?? -99) < 6; if (!again && !a.civ) a.told = s.turn; log(s, a.civ, 'Gen. ' + a.name, tell, kind || 'info', a.tile, again); } } }
// New troops travel to an army on campaign by themselves, so it need not walk home for them: up to three companies a turn from cities in reach
function resupply(s, a) {
  let n = Math.min(3, crowd(s, a.civ) - troops(a)); const all = n; if (n <= 0) return 0; const from = citiesOf(s, a.civ).filter(k => troops(k.pool) && s.turn - (k.held ?? -99) >= 8 && k.tile !== a.tile && dist(k.tile, a.tile) <= far(s, has(s, a.civ, 'railway') ? 16 : 9)).sort((x, y) => dist(x.tile, a.tile) - dist(y.tile, a.tile)).slice(0, 3);
  for (const k of from) { if (n <= 0 || !route(s, a.civ, k.tile, i => i === a.tile, { max: far(s, 14) })) continue; for (const t of [a.want, 'siege', 'horse', 'foot', 'bow']) while (t && n > 0 && k.pool[t] > 0) { k.pool[t]--; a[t]++; n--; } }
  return all - n; }
function fetchTroops(s, a) { // wait for them if cities are in reach, otherwise move toward home
  if (resupply(s, a)) return; const near = citiesOf(s, a.civ).sort((x, y) => dist(x.tile, a.tile) - dist(y.tile, a.tile))[0]; if (!near || dist(near.tile, a.tile) <= far(s, 5)) return;
  const p = route(s, a.civ, a.tile, i => i === near.tile); if (p) march(s, a, p); if (s.armies.includes(a)) gather(s, a); }
function runArmy(s, a) {
  const c = a.civ, o = a.order; gather(s, a); if (['take', 'conquer', 'drive', 'clear', 'raid'].includes(o.k)) resupply(s, a); a.want = null;
  const home = s.tiles[a.tile].o === c; a.peak = Math.max(a.peak ?? (s.calm ? 0 : 4), troops(a)); if (home && troops(a) < Math.min(4, a.peak) && (s.civs[c].gold > 12 || a.perk.includes('forager')) && rnd(s) < (a.trait === 'drill' || a.perk.includes('forager') || cityAt(s, a.tile)?.town === 'fort' ? .7 : .4)) { a.foot++; if (!a.perk.includes('forager')) s.civs[c].gold -= 4; }
  const foes = s.armies.filter(e => atWar(s, c, e.civ)), close = foes.filter(e => dist(e.tile, a.tile) <= 2).sort((x, y) => oddsArmy(s, a, y) - oddsArmy(s, a, x))[0];
  if (o.k === 'hold') { const p = a.tile !== o.tile && way(s, c, a.tile, i => i === o.tile); if (p) { march(s, a, p); say(s, a, 'Marching to the post'); } else if (close && dist(close.tile, a.tile) === 1 && oddsArmy(s, a, close) > nerve(a) + .08) contact(s, a, { army: close.id }); else say(s, a, a.tile === o.tile ? 'Holding the post' : 'No way through to the post', a.tile === o.tile ? `In position ${where(s, a.tile)}.` : 'I cannot find a way to that post. Sea or borders are in the way.'); return; }
  if (close && oddsArmy(s, a, close) >= nerve(a) && o.k !== 'raid') { const p = way(s, c, a.tile, i => i === close.tile); if (p && p.length <= 3) { march(s, a, p); return; } }
  if (o.k === 'take' || o.k === 'conquer') {
    let road = null, k = o.k === 'take' ? city(s, o.city) : null; if (o.k === 'take' && k?.civ === c) { a.order = { k: 'defend' }; say(s, a, `${k.name} is ours`, `${k.name} is ours. I will guard the realm until you need me.`, 'good'); return; }
    const foe = o.k === 'take' ? k?.civ : o.civ;
    if (foe == null || !alive(s, foe)) { a.order = { k: 'defend' }; return; }
    if (!atWar(s, c, foe) && (c || o.wait)) { say(s, a, `Waiting: we are at peace with the ${NATIONS[foe].name}`, `I am ready to march on the ${NATIONS[foe].name}, but we are at peace. Declare war, or give me the order again to strike without warning.`, 'ask'); fetchTroops(s, a); return; }
    if (o.k === 'conquer') { k = citiesOf(s, foe).filter(x => c || s.seen[x.tile]).map(x => [oddsCity(s, a, x) * 12 - dist(x.tile, a.tile) - 5 * armiesOf(s, c).filter(m => m !== a && m.order.k === 'conquer' && m.aim === x.id).length, x]).sort((x, y) => y[0] - x[0]).slice(0, 3).map(l => l[1]); if (k.length > 1) { const near = k; road = way(s, c, a.tile, z => near.some(x => x.tile === z), { into: foe }); k = near.find(x => x.tile === road?.at(-1)) || near[0]; } else k = k[0]; a.aim = k?.id; // of the three best targets, the one soonest reached
      if (!k) { // ask the way and go looking, rather than wait for scouts
      const l = citiesOf(s, foe).sort((x, y) => dist(x.tile, a.tile) - dist(y.tile, a.tile))[0], r = troops(a) >= 4 && way(s, c, a.tile, i => i === l.tile, { into: foe }); if (r) { say(s, a, `Searching for ${NATIONS[foe].adj} cities`, `We have not found any of their cities yet. I am marching toward the ${NATIONS[foe].name} to look for them.`); march(s, a, r, foe); return; }
      if (troops(a) < 4) { a.want = 'foot'; fetchTroops(s, a); say(s, a, 'Gathering troops before the search', 'I want at least four companies before I go looking for their cities. I am gathering troops.', 'ask'); return; }
      say(s, a, 'No enemy city found yet', 'We have not found any of their cities, and I see no road to them. Send scouts.', 'ask'); return; } }
    let p = oddsCity(s, a, k); const need = nerve(a), started = k.hp < 80 && dist(a.tile, k.tile) <= 1; if (started) p += .12;
    if (c === 0 && !o.go && p < need && p >= need - .17 && s.ask !== 'rare' && !(o.asked > s.turn - 8) && !s.cards.some(q => q.army === a.id)) { o.asked = s.turn; ask(s, { k: 'assault', army: a.id, city: k.id, who: 'Gen. ' + a.name, role: 'general', title: `Attack ${k.name} now?`, text: `I put our chances at ${Math.round(p * 100)}%. ${has(s, c, 'siege') && !a.siege ? 'Siege engines would help. ' : ''}I would rather wait for more troops, but it is your call.`, tile: k.tile, opts: [{ n: 'Attack now', act: 'go' }, { n: 'Wait for troops', act: 'ok' }] }); }
    const thin = troops(a) < 5 && !started && !o.go && dist(a.tile, k.tile) > 3; // never set off on a campaign with a handful of men
    if ((p >= need && !thin) || o.go) { const r = road || way(s, c, a.tile, i => i === k.tile, { into: foe }); if (!r) { say(s, a, `No way to reach ${k.name}`, `I cannot reach ${k.name}. ${has(s, c, 'sailing') ? 'Borders are in the way.' : 'We may need Sailing.'}`, 'ask'); return; } say(s, a, `Marching on ${k.name}`, `Marching on ${k.name}. I like our chances: ${Math.round(p * 100)}%.${atWar(s, c, foe) ? '' : ' They do not know we are coming.'}`); march(s, a, r, foe); return; }
    a.want = has(s, c, 'siege') && a.siege < troops(a) / 3 ? 'siege' : has(s, c, 'riding') && a.horse < 2 ? 'horse' : 'foot';
    // two generals waiting on the same objective join forces
    const mate = armiesOf(s, c).find(m => m !== a && m.id < a.id && ['take', 'conquer'].includes(m.order.k) && m.note.startsWith('Gathering') && dist(m.tile, a.tile) <= far(s, 8) && troops(m) + troops(a) <= crowd(s, c));
    if (mate) { if (dist(mate.tile, a.tile) <= 1) { for (const t in TROOP) mate[t] += a[t]; mate.xp = Math.max(mate.xp, a.xp); a.perk.forEach(q => { if (!mate.perk.includes(q) && mate.perk.length < 3) mate.perk.push(q); }); kill(s, a); log(s, c, 'Gen. ' + mate.name, `${a.name}'s army has joined mine for the assault. We are ${troops(mate)} companies.`, 'good', mate.tile); return; }
      const r2 = way(s, c, a.tile, i => i === mate.tile); if (r2) { march(s, a, r2); a.note = `Gathering with Gen. ${mate.name}`; return; } }
    fetchTroops(s, a); if (!s.armies.includes(a)) return;
    say(s, a, `Gathering troops for ${k.name} (chances ${Math.round(p * 20) * 5}%)`, a.note.startsWith('Gathering') ? null : `${thin && p >= need ? `I want at least five companies before we march on ${k.name}` : `${k.name} is too strong for now, about ${Math.round(p * 100)}%`}. I am gathering troops${a.want === 'siege' ? ' and want siege engines' : ''}.`, 'ask'); return;
  }
  if (o.k === 'clear') { const near = tribesOf(s).filter(x => (c || s.seen[x.tile]) && moodOf(x, c) < 50).map(x => [Math.min(...citiesOf(s, c).map(k => dist(k.tile, x.tile))) - oddsTribe(s, a, x) * 8, x]).filter(([d]) => d <= far(s, 6)).sort((x, y) => x[0] - y[0])[0]; if (near) { if (o.tribe !== near[1].id) a.note = 'Choosing a target'; o.tribe = near[1].id; } else { say(s, a, 'Nobody stands in our way', 'No unfriendly people is left near our towns. I will keep watch until you need me.', 'ask'); a.order = { k: 'defend' }; return; } }
  if (o.k === 'drive' || o.k === 'clear') { const x = tribe(s, o.tribe); if (!x) { a.order = { k: 'defend' }; return; } const p = oddsTribe(s, a, x), near = dist(a.tile, x.tile) <= 1;
    if (p >= nerve(a)) { if (near) { fightTribe(s, a, x); return; } const r = way(s, c, a.tile, i => dist(i, x.tile) === 1 && !armyAt(s, i) && !cityAt(s, i)); if (!r) { say(s, a, `No way to reach the ${x.who}`, `I cannot reach the ${x.who} from here.`, 'ask'); return; } say(s, a, `Marching on the ${x.who}`, `Marching on the ${x.who}. I like our chances: ${Math.round(p * 100)}%.`); march(s, a, r); if (s.armies.includes(a) && dist(a.tile, x.tile) <= 1 && steps(s, a) > r.length) fightTribe(s, a, x); return; }
    a.want = 'foot'; fetchTroops(s, a); if (s.armies.includes(a)) say(s, a, `Gathering troops against the ${x.who} (chances ${Math.round(p * 20) * 5}%)`, a.note.startsWith('Gathering') ? null : `The ${x.who} are too strong for now, about ${Math.round(p * 100)}%. I am gathering troops.`, 'ask'); return; }
  if (o.k === 'raid') {
    if (!alive(s, o.civ)) { a.order = { k: 'defend' }; return; } if (!atWar(s, c, o.civ) && (c || o.wait)) { say(s, a, 'Waiting: raiding means war', `Raiding the ${NATIONS[o.civ].name} means war. Declare it, or give me the order again to strike without warning.`, 'ask'); return; }
    if (troops(a) < 2 || (close && oddsArmy(s, a, close) < .4)) { fetchTroops(s, a); say(s, a, 'Falling back from raiding', 'Too hot out there. Falling back for troops.'); return; }
    if (s.tiles[a.tile].o === o.civ && s.tiles[a.tile].imp) { s.tiles[a.tile].imp = 0; s.civs[c].gold += 9; log(s, c, 'Gen. ' + a.name, `Burned fields ${where(s, a.tile)} and carried off 9 gold.`, 'good', a.tile); log(s, o.civ, 'Border watch', `${NATIONS[c].adj} raiders burned our land ${where(s, a.tile)}.`, 'bad', a.tile); a.note = 'Raiding'; return; }
    const r = way(s, c, a.tile, i => s.tiles[i].o === o.civ && s.tiles[i].imp && !cityAt(s, i) && !armyAt(s, i), { into: o.civ }); if (r) { march(s, a, r, o.civ); say(s, a, 'Raiding their farmland'); } else say(s, a, 'Nothing left to raid', 'There is nothing left worth raiding.', 'ask'); return;
  }
  // defend the realm: meet intruders if the odds allow, otherwise stand in the most threatened city
  const mine = citiesOf(s, c); if (!mine.length) return;
  const threat = foes.filter(e => mine.some(k => dist(k.tile, e.tile) <= far(s, 4))).sort((x, y) => dist(x.tile, a.tile) - dist(y.tile, a.tile))[0];
  if (threat) { if (oddsArmy(s, a, threat) >= nerve(a)) { const r = way(s, c, a.tile, i => i === threat.tile); if (r) { say(s, a, `Moving to meet ${NATIONS[threat.civ].adj} troops`, `${NATIONS[threat.civ].adj} troops ${where(s, threat.tile)}. Moving to meet them.`); march(s, a, r); return; } }
    const k = mine.sort((x, y) => dist(x.tile, threat.tile) - dist(y.tile, threat.tile))[0]; if (armyAt(s, k.tile, c) !== a) { const r = way(s, c, a.tile, i => i === k.tile || (dist(i, k.tile) === 1 && armyAt(s, k.tile, c) && !armyAt(s, i))); if (r) march(s, a, r); } say(s, a, `Defending ${k.name}`, `They outnumber me, so I am standing at ${k.name}.`); return; }
  const post = mine.filter(k => !s.armies.some(x => x !== a && x.civ === c && x.tile === k.tile)).map(k => [border(s, k), dist(k.tile, a.tile), k]).sort((x, y) => y[0] - x[0] || x[1] - y[1])[0]?.[2];
  if (post && post.tile !== a.tile && !cityAt(s, a.tile)) { const r = way(s, c, a.tile, i => i === post.tile); if (r) march(s, a, r); } say(s, a, 'Guarding the realm');
}
const border = (s, k) => within(k.tile, far(s, 4)).filter(i => s.tiles[i].o >= 0 && s.tiles[i].o !== k.civ).length;
function muster(s, c) { // mayors hand spare troops to a new general once there are enough
  for (const k of citiesOf(s, c)) if (troops(k.pool) >= 3 && (troops(k.pool) >= 5 ? armiesOf(s, c).length < 4 + citiesOf(s, c).length / 4 : armiesOf(s, c).length < 1 + Math.ceil(Math.min(12, citiesOf(s, c).length) / 2)) && !armyAt(s, k.tile)) { const a = raise(s, c, k.tile, { ...k.pool }); k.pool = { foot: 0, bow: 0, horse: 0, siege: 0 }; if (k.charter === 'arsenal' && k.rep >= .5) a.xp = 1;
    if (c === 0 && spare(s, 'general')) log(s, 0, 'Gen. ' + a.name, `A new army of ${troops(a)} companies stands ready at ${k.name}.`, 'info', k.tile, true); else if (c === 0) ask(s, { k: 'general', army: a.id, who: 'Gen. ' + a.name, role: 'general', title: `${a.name} is ready to serve`, text: `A new army of ${troops(a)} companies stands at ${k.name}. ${TRAITS[a.trait].n}: ${TRAITS[a.trait].d.toLowerCase()}.`, tile: k.tile, opts: [{ n: 'Give orders', act: 'orders' }, { n: 'Defend the realm', act: 'ok' }] }); }
}

// ---------- scouts and settlers ----------
const DIRS = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
function scoutWalk(s, from) { // steps to everywhere a scout can get to over known land
  const D = new Map([[from, 0]]), q = [from], sail = has(s, 0, 'sailing'); for (let n = 0; n < q.length; n++) for (const j of NB[q[n]]) if (!D.has(j) && s.seen[j] && (sail || s.tiles[j].t !== 'sea')) { D.set(j, D.get(q[n]) + 1); q.push(j); }
  return D; }
function runScout(s, u) {
  const o = u.order; let m = pace(s), tgt = null;
  if (o.k === 'watch' && alive(s, o.civ)) { const r = route(s, 0, u.tile, i => s.tiles[i].o === o.civ && s.seen[i] || NB[i].some(j => s.tiles[j].o === o.civ && s.seen[j]), { scout: 1, known: 1 }); if (r) { u.tile = r[Math.min(m, r.length) - 1] ?? u.tile; if (!r.length) { u.note = `Watching the ${NATIONS[o.civ].name}`; const n = s.armies.filter(a => a.civ === o.civ && dist(a.tile, u.tile) <= far(s, 4)).reduce((x, a) => x + troops(a), 0); if (n !== o.n) { if (n && o.n != null) log(s, 0, u.name, `${n} ${NATIONS[o.civ].adj} companies in sight ${where(s, u.tile)}.`, 'info', u.tile); o.n = n; } } else u.note = 'On the way to their border'; return; } u.note = 'Searching for them'; }
  // Scouts sweep outward from the capital in a widening spiral. They keep to a goal until it has nothing new to show, weigh what a place would
  // reveal against the walk there, prefer going on to turning back, leave small gaps for last, and keep apart from each other.
  const d = DIRS[o.dir], r = s.far ? 3 : 2, cap = citiesOf(s, 0).find(k => k.cap) || citiesOf(s, 0)[0], base = cap ? cap.tile : u.tile, fresh = i => within(i, r).filter(j => !s.seen[j]).length;
  const next = () => { let best = null, bv = -1e9; const hx = X(u.tile) - X(u.last ?? u.tile), hy = Y(u.tile) - Y(u.last ?? u.tile), hl = Math.hypot(hx, hy) || 1;
    for (const [i, n] of scoutWalk(s, u.tile)) { if (i === u.tile) continue; const g = fresh(i), hut = s.tiles[i].hut; if (!g && !hut) continue; const x = X(i) - X(u.tile), y = Y(i) - Y(u.tile), l = Math.hypot(x, y) || 1;
      let v = g - n * 2 - dist(i, base) * .8 - (g < 4 && !hut ? 8 : 0) + (x * hx + y * hy) / l / hl * 3 + (hut ? 6 : 0); if (d) v += (x * d[0] + y * d[1]) * 2.2; s.scouts.forEach(z => { if (z !== u) v += Math.min(6, dist(z.goal ?? z.tile, i)) * .8; }); if (v > bv) { bv = v; best = i; } }
    return best; };
  while (m > 0) { if (u.goal == null || u.goal === u.tile || u.dir !== o.dir || (!fresh(u.goal) && !s.tiles[u.goal].hut)) { u.goal = next(); u.dir = o.dir; } tgt = u.goal; if (tgt == null) break;
    const p = route(s, 0, u.tile, i => i === tgt, { scout: 1, known: 1 }); if (!p || !p.length) { u.goal = null; break; } if (m === 1 || u.last == null) u.last = u.tile; u.tile = p[0]; m--;
    within(u.tile, 2).forEach(j => { if (!s.seen[j]) s.seen[j] = s.turn; }); if (s.tiles[u.tile].hut) { hut(s, u); break; } }
  if (tgt == null) { if (!u.done) { u.done = 1; log(s, 0, u.name, `I have seen all I can reach.${has(s, 0, 'sailing') ? '' : ' The rest lies over water.'} I could watch a rival's border instead.`, 'ask', u.tile); } u.note = 'Nothing left to explore on foot'; } else { u.done = 0; u.note = o.dir ? `Exploring ${o.dir}` : 'Exploring'; }
}
// Independent peoples, by period: name, longitude, latitude. They hold land of their own on the map, and scouts run into them.
const PEOPLES = {
  old: [['Arverni', 3, 45.7], ['Aedui', 4.3, 47], ['Belgae', 4, 50.5], ['Veneti of Armorica', -2.8, 47.8], ['Aquitani', -.3, 43.9], ['Helvetii', 7.4, 46.9], ['Volcae', 2, 43.4], ['Britons', -1.5, 52], ['Brigantes', -2, 54.2], ['Silures', -3.3, 51.8], ['Caledonians', -4, 57], ['Hiberni', -8, 53], ['Frisii', 5.8, 53.1], ['Cherusci', 9.5, 52], ['Chatti', 9, 50.6], ['Suebi', 12.5, 52.5], ['Boii', 14.4, 49.8], ['Vandals', 17.5, 51.5], ['Gutones', 19, 54], ['Aestii', 21.5, 55.3], ['Venedi', 24, 53], ['Cimbri', 9.3, 56.6], ['Suiones', 17, 59], ['Celtiberians', -2, 41], ['Lusitanians', -7.5, 39.7], ['Cantabri', -4.2, 43], ['Vascones', -1.7, 42.6], ['Turdetani', -5.6, 37.5], ['Iberians', -.7, 38.8], ['Mauri', -5, 34.2], ['Masaesyli', .2, 35.4], ['Gaetuli', 3.5, 33.8], ['Garamantes', 14, 29.8], ['Nasamones', 19, 30.6], ['Marmaridae', 25, 31.3], ['Corsi', 9.1, 42.2], ['Sardinians', 8.9, 40], ['Sicels', 14.5, 37.5], ['Etruscans', 11.3, 43.2], ['Samnites', 14.6, 41.6], ['Lucanians', 16, 40.3], ['Ligurians', 8.5, 44.6], ['Raeti', 11, 46.8], ['Illyrians', 18.5, 43], ['Dalmatae', 16.6, 43.9], ['Pannonii', 17.5, 46], ['Dardani', 21, 42.6], ['Epirotes', 20.5, 39.6], ['Aetolians', 21.5, 38.5], ['Spartans', 22.4, 37.1], ['Cretans', 25, 35.2], ['Thracians', 25.5, 42.4], ['Getae', 27.5, 44], ['Dacians', 23.5, 45.8], ['Bastarnae', 28, 48], ['Scythians', 33.5, 47], ['Roxolani', 36, 48.5], ['Tauri', 34.2, 45], ['Phrygians', 30.5, 39], ['Galatians', 32.8, 39.9], ['Isaurians', 32.3, 37.3], ['Cappadocians', 35.4, 38.7], ['Lycians', 29.8, 36.7], ['Cypriots', 33.2, 35], ['Judaeans', 35.1, 31.8], ['Nabataeans', 35.5, 30.5]],
  cross: [['Irish', -8, 53.2], ['Welsh', -3.8, 52.4], ['Scots', -4, 56.5], ['Bretons', -3, 48.2], ['Basques', -2, 43], ['Aragonese', -.5, 41.9], ['Portuguese', -8.2, 40.3], ['Andalusians', -4.6, 37.7], ['Zenata', -1, 34.6], ['Masmuda', -7.8, 31.6], ['Sanhaja', 2.6, 36], ['Banu Hilal', 9, 34.6], ['Banu Sulaym', 17, 31], ['Sardinians', 9, 40], ['Corsicans', 9.1, 42.2], ['Sicilians', 14, 37.5], ['Apulians', 16.5, 41], ['Tuscans', 11.2, 43.5], ['Lombards', 9.6, 45.3], ['Provençals', 5.6, 43.8], ['Frisians', 6, 53.1], ['Obotrites', 11.6, 53.7], ['Sorbs', 14.3, 51.4], ['Bohemians', 14.6, 50], ['Poles', 19, 52], ['Pomeranians', 16.5, 54], ['Old Prussians', 20.5, 54.2], ['Lithuanians', 24, 55], ['Yotvingians', 23, 53.7], ['Curonians', 21.8, 56.8], ['Livonians', 24.7, 57.4], ['Estonians', 26, 58.7], ['Geats', 13.5, 58.2], ['Swedes', 17, 59.3], ['Danes', 9.4, 56.2], ['Magyars', 19.5, 47.2], ['Croats', 16.2, 45.3], ['Serbs', 20.8, 43.4], ['Vlachs', 24.5, 45], ['Bulgarians', 25.5, 43], ['Albanians', 20, 41.3], ['Maniots', 22.4, 36.9], ['Cretans', 25, 35.2], ['Galicians of Halych', 24.7, 49.2], ['Volhynians', 25.3, 50.8], ['Polochans', 28.8, 55.4], ['Severians', 32.5, 51.7], ['Black Hats', 30.8, 49.5], ['Brodniks', 29, 47], ['Cumans', 34, 48], ['Turkmens', 32, 38.5], ['Armenians of Cilicia', 35.4, 37.2], ['Cypriots', 33.2, 35], ['Bedouin', 36, 31], ['Nubians', 32.5, 29.4], ['Lawata', 25, 31.2]],
  armada: [['Irish', -8, 53.3], ['Border Reivers', -2.8, 55.2], ['Highland Scots', -4.8, 57], ['Bretons', -3, 48.2], ['Basques', -2, 43], ['Gascons', .3, 43.9], ['Moriscos', -3, 37.1], ['Riffians', -4, 35], ['Kabyles', 4.5, 36.5], ['Chaouia', 6.6, 35.4], ['Banu Hilal', 9, 34.3], ['Awlad Sulayman', 16.5, 31], ['Awlad Ali', 26.5, 31.2], ['Berbers of the Atlas', -6.5, 31.8], ['Corsicans', 9.1, 42.2], ['Sardinians', 9, 40], ['Sicilians', 14, 37.5], ['Tuscans', 11.2, 43.4], ['Neapolitans', 14.8, 40.9], ['Genoese', 8.9, 44.5], ['Swiss', 8, 46.8], ['Tyroleans', 11.4, 47.1], ['Frisians', 6, 53.1], ['Dutch', 5, 52.2], ['Hessians', 9, 50.7], ['Bavarians', 11.6, 48.4], ['Saxons', 13.2, 51.2], ['Bohemians', 14.6, 50], ['Silesians', 17, 51], ['Danes', 9.4, 56.2], ['Swedes', 15, 58.6], ['Finns', 23, 60], ['Livonians', 25, 57.3], ['Samogitians', 22.4, 55.7], ['Muscovites', 36, 55.5], ['Hungarians', 18.6, 47], ['Croats', 16.2, 45.5], ['Uskoks', 14.9, 45], ['Hajduks', 21.6, 44.5], ['Montenegrins', 19.2, 42.6], ['Himariotes', 20, 40.1], ['Maniots', 22.4, 36.9], ['Sfakians', 24.2, 35.2], ['Bulgarians', 25.5, 43], ['Wallachians', 25.5, 44.7], ['Transylvanians', 24, 46.4], ['Moldavians', 27.4, 47.1], ['Zaporozhian Cossacks', 34.5, 47.9], ['Crimean Tatars', 34.3, 45.4], ['Nogais', 32, 46.8], ['Severians', 33, 51.5], ['Yörüks', 30.8, 38], ['Celali rebels', 33, 39.4], ['Turkmens', 34, 37.4], ['Cypriots', 33.2, 35], ['Druze', 35.8, 33.7], ['Bedouin', 35.5, 30.8]] };
const peopleAt = (s, i) => { const l = PEOPLES[s.era] || PEOPLES.old; return isReal(s.map) ? [...l].sort((a, b) => miles(i, [a[1], a[2]]) - miles(i, [b[1], b[2]]))[0][0] : pick(s, l)[0]; };
// What scouts run into: some good, some bad, most a gamble. Never the same kind twice within four meetings. "miss" is what happens if the card is ignored.
const MEET = {
  ruins: (s, i, P) => ({ title: 'Families living in old ruins', text: `They know this country and will do us one favour ${where(s, i)}.`, opts: [{ n: 'Ask for gold', note: '+40 gold', act: 'gold', g: 40 }, { n: 'Study the ruins', note: '+30 science', act: 'study' }, { n: 'Invite them to join us', note: '+1 person in your nearest city', act: 'join' }] }),
  toll: (s, i, P) => ({ title: `${P} bar the way`, text: `They want 20 gold to let us pass ${where(s, i)}, and they are watching which way we came from.`, miss: 2, opts: [{ n: 'Pay them', note: '−20 gold, and they show us the country', act: 'guide', g: -20 }, { n: 'Call their bluff', note: '55%: they back off and leave 25 gold. Otherwise they raid a city', act: 'risk', p: .55, win: 'spoils', g: 25 }, { n: 'Slip away', note: '35% that they follow us home and raid', act: 'risk', p: .65, win: 'ok' }] }),
  ambush: (s, i, P) => ({ title: `Ambushed by ${P}`, text: `They came out of nowhere ${where(s, i)}. There is no good way out of this.`, miss: 1, opts: [{ n: 'Fight through', note: '50%: +45 gold taken from them. Otherwise the scout is lost', act: 'risk', p: .5, win: 'spoils', g: 45, lose: 'dead' }, { n: 'Drop everything and run', note: '−15 gold, and the scout starts again from home', act: 'flee', g: -15 }] }),
  hire: (s, i, P) => ({ title: `${P} looking for work`, text: `A war band ${where(s, i)} fights for whoever pays. If we do not, someone else might.`, miss: 1, opts: [{ n: 'Hire them', note: '−25 gold, +3 companies for your nearest army or city', act: 'hire', g: -25 }, { n: 'Send them on', note: '30% that they raid us instead', act: 'risk', p: .7, win: 'ok' }] }),
  sick: (s, i, P) => ({ title: 'A village struck by fever', text: `Many are ill ${where(s, i)}, and they beg for help.`, miss: 2, opts: [{ n: 'Send food and healers', note: '−15 gold, +15 influence', act: 'aid', g: -15 }, { n: 'Take in the healthy', note: '60%: +1 person. Otherwise the fever reaches your nearest city', act: 'risk', p: .6, win: 'join', lose: 'fever' }, { n: 'Keep our distance', note: 'Nothing gained or lost', act: 'ok' }] }),
  shrine: (s, i, P) => ({ title: `A shrine of the ${P}`, text: `It is full of offerings ${where(s, i)}, and nobody is guarding it.`, miss: 1, opts: [{ n: 'Take the treasure', note: '+55 gold, but 65% that they come after us', act: 'risk', p: .35, win: 'ok', g: 55, always: 1 }, { n: 'Leave it alone', note: '+3 influence. Word gets around', act: 'respect' }] }),
  guides: (s, i, P) => ({ title: `${P} at a crossroads`, text: `Traders ${where(s, i)} offer a map of the country around, or horses at a fair price.`, opts: [{ n: 'Take the map', note: 'Reveals the land for some way around', act: 'guide' }, { n: 'Buy horses', note: '−20 gold, +2 companies of horse', act: 'horses', g: -20 }] }) };
function hut(s, u) {
  const i = u.tile; s.tiles[i].hut = 0; s.enc ??= []; const kind = pick(s, Object.keys(MEET).filter(k => !s.enc.includes(k))); s.enc = [kind, ...s.enc].slice(0, 3); const P = peopleAt(s, i), q = MEET[kind](s, i, P), miss = q.miss == null ? null : q.opts[q.miss];
  q.opts = q.opts.filter(o => !(o.g < 0) || s.civs[0].gold >= -o.g || o === miss); ask(s, { k: 'hut', kind, people: P, scout: u.id, tile: i, who: u.name, role: 'scout', ...q, miss: miss ? q.opts.indexOf(miss) : null }); }
const nearestCity = (s, i) => citiesOf(s, 0).sort((x, y) => dist(x.tile, i) - dist(y.tile, i))[0];
function meetEnd(s, q, o) {
  const v = s.civs[0], h = nearestCity(s, q.tile), u = s.scouts.find(x => x.id === q.scout), P = q.people; let act = o.act, g = o.g || 0;
  if (act === 'risk') { const won = rnd(s) < o.p; act = won ? o.win : o.lose || 'raid'; if (!won && !o.always) g = 0; }
  v.gold = Math.max(0, v.gold + g); const say = (text, kind) => log(s, 0, q.who, text, kind, q.tile);
  if (act === 'gold') say(`They gave us ${g} gold.`, 'good'); if (act === 'spoils') say(`It worked. The ${P} fled and left ${g} gold behind.`, 'good'); if (act === 'study') { const n = q.kind ? 30 : 18; v.sci += n; say(`The old stones taught us something: +${n} science.`, 'good'); }
  if (act === 'ok' && o.act === 'risk') say(g ? `We took ${g} gold, and nobody followed.` : `The ${P} let us go, and nobody followed.`, 'good');
  if (act === 'guide') { within(q.tile, s.far ? 9 : 5).forEach(j => { if (!s.seen[j]) s.seen[j] = s.turn; }); say(`The ${P} showed us the country around here.`, 'good'); }
  if (act === 'aid') { v.inf += 15; say('The village will live, and people speak well of us: +15 influence.', 'good'); } if (act === 'respect') { v.inf += 3; say(`The ${P} heard that we left their shrine alone: +3 influence.`, 'good'); }
  if (act === 'dead' && u) { s.scouts = s.scouts.filter(x => x !== u); say(`${u.name} fell to the ${P}. A mayor can send another scout.`, 'bad'); }
  if (act === 'flee' && u && h) { u.tile = h.tile; say(`We lost our supplies to the ${P}, and I am back at ${h.name}.`, 'bad'); }
  if (!h) return;
  if (act === 'join') { h.pop++; h.food = Math.max(h.food, growNeed(s, h) / 2); claim(s, h); if (!h.town) choose(s, h); log(s, 0, h.mayor, `The newcomers have joined ${h.name}, with food of their own. We are now ${h.pop}.`, 'good', h.tile); }
  if (act === 'fever') { const n = h.pop > 1 ? 1 : 0; h.pop -= n; h.shock = Math.max(h.shock, 2); log(s, 0, h.mayor, `The fever came with them. ${n ? `${h.name} lost one person` : `${h.name} has fallen ill`}, and work will be slow for two turns.`, 'bad', h.tile); }
  if (act === 'hire' || act === 'horses') { const n = act === 'hire' ? 3 : 2, t = act === 'hire' ? 'foot' : 'horse', a = armiesOf(s, 0).sort((x, y) => dist(x.tile, q.tile) - dist(y.tile, q.tile))[0]; (a || h.pool)[t] += n; say(`${n} companies ${act === 'hire' ? `of ${P}` : 'of horse'} have joined ${a ? 'Gen. ' + a.name : h.name}.`, 'good'); }
  if (act === 'raid') { const t = 3; (s.raids ??= []).push({ at: s.turn + t, who: P, city: h.id, tile: NB[h.tile].find(j => s.tiles[j].t !== 'sea') ?? h.tile }); log(s, 0, q.who, `The ${P} are gathering to raid ${h.name} in ${t} turns. An army within ${far(s, 2)} steps, or walls, would stop them.`, 'bad', h.tile); }
}
// Raiders strike a few turns after they were provoked. They are not an army on the map: troops nearby or walls turn them back.
function runRaids(s) {
  for (const x of (s.raids || []).filter(x => x.at <= s.turn)) { const k = city(s, x.city); if (!k || (k.civ && !x.tribe)) continue; const c = k.civ, y = x.tribe && tribe(s, x.tribe), a = armiesOf(s, c).find(a => dist(a.tile, k.tile) <= far(s, 2) && troops(a) >= (x.men || 0) * .6), walls = k.b.includes('walls'), stood = y && troops(k.pool) >= x.men * .5; if (y) sour(y, c, 12);
    if (a || walls || stood) { if (y) y.men = Math.max(2, y.men - 1); if (c) continue; s.civs[0].gold += 10; log(s, 0, a ? 'Gen. ' + a.name : k.mayor, `The ${x.who} came for ${k.name}, and ${a ? 'we drove them off' : walls ? 'the walls held' : 'the garrison held'}. They left 10 gold's worth behind.`, 'good', k.tile); if (a) a.xp += .5; continue; }
    if (y && k.town && k.pop < 2 && !k.cap && citiesOf(s, c).length > 1 && rnd(s) < .45) { raze(s, k); log(s, c, k.mayor, `The ${x.who} burned ${k.name} to the ground. Nobody was there to defend it.`, 'bad', k.tile); continue; }
    const g = Math.floor(Math.min(40, s.civs[c].gold * .35)), burnt = within(k.tile, 2).find(i => s.tiles[i].o === c && s.tiles[i].imp); s.civs[c].gold -= g; k.hp = Math.max(20, k.hp - 25); k.shock = Math.max(k.shock, 1); const fled = y && k.pop > 1; if (fled) k.pop--; if (burnt != null) s.tiles[burnt].imp = 0; log(s, c, k.mayor, `The ${x.who} raided ${k.name}. They took ${g} gold${fled ? ' and drove one person away' : ''}${burnt != null ? ' and burned what we had built on the land' : ''}.`, 'bad', k.tile); }
  s.raids = (s.raids || []).filter(x => x.at > s.turn);
}

// ---------- independent peoples ----------
// They are not in the race to win. Each holds the ground around one village, and nobody can settle there until they are won over or beaten.
// They keep a separate mood for every nation: founding a town close by sours it, gifts and envoys mend it, and an angry people raids.
const tribesOf = s => s.tribes || [], tribe = (s, id) => tribesOf(s).find(x => x.id === id), tribeAt = (s, i) => tribesOf(s).find(x => x.tile === i);
const claims = s => far(s, 4), moodOf = (x, c) => x.mood[c] || 0, sour = (x, c, n) => { x.mood[c] = Math.max(-100, Math.min(100, moodOf(x, c) + n)); };
const feels = n => n >= 50 ? 'They count us as friends' : n >= 15 ? 'They are friendly' : n > -10 ? 'They keep to themselves' : n > -40 ? 'They resent us' : 'They hate us';
function plant(s, era, few) { // few: how many to scatter over a made-up land; on the real map, everyone lives where they did
  const list = PEOPLES[era] || PEOPLES.old, near = s.far ? 6 : 3, put = (who, i) => { const x = { id: s.next++, who, tile: i, men: 2 + Math.floor(rnd(s) * 4), mood: {}, met: 0 }; x.base = x.men; s.tribes.push(x); within(i, s.far ? 2 : 1).forEach(j => { if (s.tiles[j].o < 0) s.tiles[j].w = x.id; }); s.tiles[i].hut = 0; };
  const open = i => ['plain', 'hill', 'forest', 'desert'].includes(s.tiles[i].t) && s.cities.every(k => dist(k.tile, i) >= near) && s.tribes.every(x => dist(x.tile, i) >= near) && !s.seen[i];
  if (few) { const names = [...list].sort(() => rnd(s) - .5), l = s.tiles.map((_, i) => i).filter(i => open(i) && NB[i].filter(j => s.tiles[j].t !== 'sea').length > 3); for (let n = 0; n < few; n++) { const ok = l.filter(open); if (ok.length) put(names[n][0], pick(s, ok)); } return; }
  const land = s.tiles.map((_, i) => i).filter(i => s.tiles[i].t !== 'sea'); for (const [who, lon, lat] of list) { const i = land.map(i => [miles(i, [who, lon, lat]), i]).filter(([d, i]) => d < 1.7 && open(i)).sort((a, b) => a[0] - b[0])[0]; if (i) put(who, i[1]); }
}
const tribePower = (s, x) => (x.men + .5) * (1 + clock(s) * .012) * ({ hill: 1.3, forest: 1.15 }[s.tiles[x.tile].t] || 1);
const oddsTribe = (s, a, x) => chance(power(s, a, x.tile, 'army'), tribePower(s, x));
function gone(s, x) { s.tribes = s.tribes.filter(y => y !== x); s.tiles.forEach(t => { if (t.w === x.id) delete t.w; }); s.raids = (s.raids || []).filter(r => r.tribe !== x.id); s.cards = s.cards.filter(q => q.tribe !== x.id); }
function joins(s, c, x, beaten) { // the village becomes a town of nation c
  gone(s, x); if (s.cities.some(k => dist(k.tile, x.tile) < 2)) return null; const k = found(s, c, x.tile); k.pop = beaten ? 2 : 3; k.shock = beaten ? 3 : 0; claim(s, k); settleIn(s, k); return k; }
function fightTribe(s, a, x) {
  const win = rnd(s) < oddsTribe(s, a, x), me = a.civ === 0, close = 1 - Math.abs(oddsTribe(s, a, x) - .5) * 1.4; for (const y of tribesOf(s)) if (y !== x && dist(y.tile, x.tile) <= far(s, 6)) sour(y, a.civ, -8);
  if (win) { lose(s, a, troops(a) * (.08 + rnd(s) * .2) * close); a.xp = Math.min(5, a.xp + .5); if (a.order.k !== 'clear') a.order = { k: 'defend' }; s.civs[a.civ].gold += 12 + x.men * 3; const k = joins(s, a.civ, x, 1); if (troops(a) > 0) a.tile = x.tile; else kill(s, a);
    if (me) log(s, 0, 'Gen. ' + a.name, `We beat the ${x.who}${k ? `. ${k.name} is now a town of ours` : ''}, and took ${12 + x.men * 3} gold.`, 'good', x.tile); else if (s.seen[x.tile] && s.civs[0].met.includes(a.civ)) news(s, `The ${NATIONS[a.civ].name} conquered the ${x.who}.`, x.tile, long(s) && afar(s, x.tile)); return; }
  lose(s, a, Math.max(1, troops(a) * (.35 + rnd(s) * .3))); x.men = Math.max(2, x.men - 1 - Math.floor(rnd(s) * 2)); sour(x, a.civ, -60); if (me) log(s, 0, 'Gen. ' + a.name, `The ${x.who} threw us back. ${troops(a) > 0 ? troops(a) + ' companies left.' : 'The army is gone.'}`, 'bad', x.tile); if (troops(a) <= 0) kill(s, a); }
const giftCost = x => 10 + x.men * 3, joinCost = x => 15 + x.men * 2;
function courtTribe(s, c, id, how) { // the peaceful ways: gift, envoys, or asking them to join
  const x = tribe(s, id), v = s.civs[c]; if (!x) return false;
  if (how === 'gift') { if (v.gold < giftCost(x)) return false; v.gold -= giftCost(x); sour(x, c, 25); return true; } if (how === 'envoy') { if (v.inf < 10) return false; v.inf -= 10; sour(x, c, 20); return true; }
  if (how === 'join') { if (moodOf(x, c) < 50 || v.inf < joinCost(x)) return false; v.inf -= joinCost(x); const k = joins(s, c, x); if (k && c === 0) news(s, `The ${x.who} have joined us, and ${k.name} is now one of our towns.`, k.tile); else if (k && s.seen[k.tile] && s.civs[0].met.includes(c)) news(s, `The ${x.who} have joined the ${NATIONS[c].name}.`, k.tile, long(s) && afar(s, k.tile)); return true; } return false; }
function trespass(s, c, k) { // a new town so close to a village has to be paid for, or defended
  const x = tribesOf(s).filter(x => dist(x.tile, k.tile) <= claims(s)).sort((a, b) => dist(a.tile, k.tile) - dist(b.tile, k.tile))[0]; if (!x) return; if (moodOf(x, c) >= 50) { sour(x, c, -15); return; } const n = giftCost(x), v = s.civs[c]; sour(x, c, -15);
  if (c) { if (v.gold >= n && rnd(s) < .5) { v.gold -= n; sour(x, c, 25); } else sour(x, c, -25); return; }
  const opts = [{ n: 'Refuse', note: 'They will not forget it. Expect raids', act: 'refuse' }]; if (v.inf >= 10) opts.unshift({ n: 'Send envoys', note: '−10 influence, and tempers cool', act: 'envoy' }); if (v.gold >= n) opts.unshift({ n: `Pay ${n} gold for it`, note: 'They will leave the town in peace for now', act: 'gift' });
  const miss = v.auto && opts[0].act === 'gift' && v.gold >= n * 1.5 ? 0 : opts.length - 1; if (spare(s, 'claim')) { const how = opts.find(o => o.act === 'gift' && v.gold >= n * 1.5) || opts.find(o => o.act === 'envoy') || opts.at(-1); if (how.act === 'refuse') sour(x, 0, -30); else courtTribe(s, 0, x.id, how.act); log(s, 0, 'The council', `The ${x.who} claim the land at ${k.name}. ${{ gift: `We paid them ${n} gold.`, envoy: 'We sent envoys to calm them.', refuse: 'We had nothing to offer, so expect trouble.' }[how.act]}`, 'info', k.tile, how.act !== 'refuse'); return; }
  ask(s, { k: 'claim', tribe: x.id, city: k.id, who: `The ${x.who}`, role: 'council', title: `The ${x.who} say this land is theirs`, text: `${k.name} stands close to their village, and ${x.men} war bands are watching it.`, tile: k.tile, miss, opts }); }
function raidOn(s, x, k) { const at = s.turn + 3; (s.raids ??= []).push({ at, who: x.who, tribe: x.id, men: Math.ceil(x.men * .7), city: k.id, tile: NB[k.tile].find(j => s.tiles[j].t !== 'sea') ?? k.tile });
  log(s, k.civ, k.mayor, `The ${x.who} are gathering to raid ${k.name} in 3 turns. An army close by, a garrison or walls would stop them.`, 'bad', k.tile); }
function raze(s, k) { s.tiles.forEach((t, i) => { if (t.o === k.civ && dist(i, k.tile) <= 2 && !s.cities.some(o => o !== k && o.civ === k.civ && dist(o.tile, i) <= 2)) t.o = -1; }); s.cities = s.cities.filter(o => o !== k); s.cards = s.cards.filter(q => q.city !== k.id); }
function runTribes(s) {
  for (const x of tribesOf(s)) { if (s.turn % 6 === 0 && x.men < x.base + clock(s) / 25) x.men++;
    for (const c in x.mood) { const m = x.mood[c]; if (Math.abs(m) > .5) x.mood[c] -= Math.sign(m) * .5; if (m > -20 || !alive(s, +c) || (s.raids || []).some(r => r.tribe === x.id)) continue;
      const k = citiesOf(s, +c).filter(k => dist(k.tile, x.tile) <= claims(s) + 1).sort((a, b) => dist(a.tile, x.tile) - dist(b.tile, x.tile))[0]; if (k && rnd(s) < .1 + Math.min(.1, -m / 600)) raidOn(s, x, k); } } }

function runSettler(s, u) {
  const bad = i => i == null || !openLand(s, u.civ, i, u), turns = d => Math.max(1, Math.ceil(d / pace(s)));
  if (u.home) { const k = citiesOf(s, u.civ).sort((a, b) => dist(a.tile, u.tile) - dist(b.tile, u.tile))[0]; if (!k) return; if (k.tile === u.tile) { s.settlers = s.settlers.filter(x => x !== u); k.pop++; claim(s, k); log(s, u.civ, 'Settlers', u.why || `We have settled back into ${k.name}, as you asked.`, u.why ? 'bad' : 'info', k.tile); return; } u.to = k.tile; }
  else { if (u.pin && bad(u.to)) { log(s, u.civ, 'Settlers', 'The place you chose is taken or too close to a town. We will look for another.', 'ask', u.tile); u.pin = 0; } if (!u.pin && bad(u.to)) u.to = null; if (u.to == null) u.to = site(s, u.civ, u.tile, u);
    if (u.to == null && u.civ === 0 && (u.looked || 0) < 6) { // no open land known: look for some, a few turns at most
      const fresh = i => within(i, 2).filter(j => !s.seen[j]).length; let best = null, bv = -1e9; for (const [i, d] of walk(s, 0, u.tile)) { const g = s.seen[i] && i !== u.tile ? fresh(i) : 0, v = g - d; if (g && v > bv) { bv = v; best = i; } }
      const p = best != null && route(s, 0, u.tile, i => i === best, { known: 1 }); if (p) { u.looked = (u.looked || 0) + 1; let m = pace(s); for (const i of p) { if (s.armies.some(a => a.tile === i && atWar(s, a.civ, 0))) break; u.tile = i; within(i, 1).forEach(j => { if (!s.seen[j]) s.seen[j] = s.turn; }); m -= s.far && s.tiles[i].t === 'sea' ? 1 : MOVE[s.tiles[i].t]; if (m <= 0) break; }
        if (u.looked === 1) log(s, 0, 'Settlers', 'We know of no open land we can reach, so we are looking for some ourselves.', 'info', u.tile); return; } }
    if (u.to == null) { u.home = 1; u.why = `No open land within reach, so we came home. ${has(s, u.civ, 'sailing') ? 'Other nations hold the ways out.' : 'Sailing would let us cross water.'}`; return; } }
  const p = route(s, u.civ, u.tile, i => i === u.to); if (!p) { log(s, u.civ, 'Settlers', `We cannot get to that place${has(s, u.civ, 'sailing') ? '' : ' without Sailing'}. We will look for another.`, 'ask', u.tile); u.to = null; u.pin = 0; if (u.home) { s.settlers = s.settlers.filter(x => x !== u); const k = citiesOf(s, u.civ)[0]; if (k) k.pop++; } return; }
  let m = pace(s); for (const i of p) { if (s.armies.some(a => a.tile === i && atWar(s, a.civ, u.civ))) break; u.tile = i; m -= s.far && s.tiles[i].t === 'sea' ? 1 : MOVE[s.tiles[i].t]; if (m <= 0) break; }
  u.eta = turns(p.slice(p.indexOf(u.tile) + 1).reduce((n, i) => n + MOVE[s.tiles[i].t], 0));
  if (u.tile === u.to && !u.home) { s.settlers = s.settlers.filter(x => x !== u); if (s.civs[u.civ].site === u.to) s.civs[u.civ].site = null; const k = found(s, u.civ, u.to); trespass(s, u.civ, k); log(s, u.civ, k.mayor, `${k.name} is founded. ${TOWN[k.town].why}`, 'good', k.tile, long(s) && citiesOf(s, 0).length > 8); }
}

// ---------- what a place becomes ----------
// Nobody decides what a town or city is for. Its land, its neighbours, its buildings and what has happened there all pull at it, and years of the
// same pull give it a character. "lean" remembers those pulls and fades slowly, so character changes over time but not on a whim.
function pulls(s, k) { // [character, strength, reason]
  const c = k.civ, o = [], land = within(k.tile, 1).filter(i => i !== k.tile), y = land.reduce((a, i) => { const t = tileYield(s, c, i); return { f: a.f + t.f, p: a.p + t.p, g: a.g + t.g }; }, { f: 0, p: 0, g: 0 });
  const rivals = s.cities.filter(x => x.civ !== c && dist(x.tile, k.tile) <= far(s, 5)), pacts = others(s, c).filter(d => rel(s, c, d).trade).length, war = others(s, c).some(d => atWar(s, c, d)), coast = land.some(i => s.tiles[i].t === 'sea'), gems = land.some(i => s.tiles[i].r === 'gems'), f = focusOf(s, k);
  const add = (key, n, why) => { if (n > .04) o.push([key, n, why]); };
  if (k.town) { add('farms', y.f * .075, 'good farmland'); add('mines', y.p * .2, 'timber, stone and ore nearby'); add('mines', .4 * share(f, 'production'), 'a realm that wants timber and ore'); add('market', coast ? .45 : 0, 'a harbour'); add('market', gems ? .6 : 0, 'gems in the hills'); add('market', pacts * .3, 'foreign merchants'); add('market', !coast && s.cities.filter(x => x.civ === c && x !== k && dist(x.tile, k.tile) <= far(s, 4)).length > 1 ? .4 : 0, 'roads between our cities');
    add('fort', rivals.length ? .5 : 0, `${rivals.length ? rivals[0].name : ''} just over the border`); add('fort', war && rivals.length ? .6 : 0, 'war close by'); add('fort', k.hp < 100 ? 1.4 : 0, 'an attack it lived through'); return o; }
  const B = b => k.b.includes(b); add('scholars', B('library') ? 1 : 0, 'its library'); add('scholars', B('academy') ? 1.5 : 0, 'its academy'); add('scholars', B('greatlib') ? 1.2 : 0, 'the Great Library'); add('scholars', .9 * share(f, 'science'), 'a mayor who favours learning'); add('scholars', pol(s, c, 'schools') ? .3 : 0, 'temple schools');
  add('arsenal', B('barracks') ? .6 : 0, 'its barracks'); add('arsenal', Math.min(.8, (k.drill || 0) * .15), 'troops raised here'); add('arsenal', .7 * share(f, 'war'), 'a mayor preparing for war'); add('arsenal', land.some(i => ['iron', 'horses'].includes(s.tiles[i].r)) ? .35 : 0, 'iron or horses nearby'); add('arsenal', rivals.length ? .2 : 0, 'a border close by'); add('arsenal', k.hp < 100 ? .8 : 0, 'an attack it lived through');
  add('traders', B('market') ? 1 : 0, 'its market'); add('traders', coast ? .5 : 0, 'its harbour'); add('traders', gems ? .5 : 0, 'gems nearby'); add('traders', pacts * .3, 'foreign merchants'); add('traders', .9 * share(f, 'wealth'), 'a mayor who favours trade'); add('traders', B('lighthouse') ? 1 : 0, 'the Lighthouse'); return o; }
const tally = l => l.reduce((m, [k, n]) => { m[k] = (m[k] || 0) + n; return m; }, {});
const top2 = m => Object.entries(m).sort((a, b) => b[1] - a[1]);
const whyIs = (s, k, key) => pulls(s, k).filter(p => p[0] === key).sort((a, b) => b[1] - a[1]).slice(0, 3).map(p => p[2]);
const LASTS = .94; // how much of a place's past survives each turn
function settleIn(s, k) { const m = tally(pulls(s, k)); k.lean = Object.fromEntries(Object.entries(m).map(([a, n]) => [a, n * 6])); k.town = top2(m)[0]?.[0] || 'farms'; }
function evolve(s, k) {
  k.lean ??= {}; const now = tally(pulls(s, k)); if (k.drill) k.drill *= .9;
  for (const key of new Set([...Object.keys(k.lean), ...Object.keys(now)])) k.lean[key] = (k.lean[key] || 0) * (1 - (1 - LASTS) * s.rate) + (now[key] || 0) * s.rate;
  const set = k.town ? TOWN : CHARTER, l = top2(k.lean).filter(([a]) => set[a]); if (!l.length) return; const [key, n] = l[0], held = k.town || k.charter, was = held ? k.lean[held] || 0 : 0;
  if (k.town) { if (key !== k.town && n > was * 1.25 + 1) { k.town = key; choose(s, k); log(s, k.civ, k.mayor, `${k.name} has grown into a ${TOWN[key].n.toLowerCase()}, thanks to ${list(whyIs(s, k, key))}.`, 'good', k.tile, long(s) && citiesOf(s, 0).filter(x => x.charter).length > 1); } return; }
  if (k.pop >= 4 && n >= 12 && key !== held && n > was * 1.25 + 1 && n > (l[1]?.[1] || 0) * 1.1) { k.charter = key; log(s, k.civ, k.mayor, `${k.name} is becoming known as ${CHARTER[key].a}, thanks to ${list(whyIs(s, k, key))}.`, 'good', k.tile, long(s) && citiesOf(s, 0).filter(x => x.charter).length > 1); }
  k.rep = k.charter ? Math.max(.2, Math.min(1, (k.lean[k.charter] || 0) / 30)) : 0;
}
const list = l => l.length < 2 ? l[0] || 'the years' : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

// ---------- diplomacy ----------
const forceOf = (s, c) => (armiesOf(s, c).reduce((a, u) => a + troops(u), 0) + citiesOf(s, c).reduce((a, k) => a + troops(k.pool) + 1, 0)) * might(s, c);
// Declaring war is diplomacy: it costs some trust with the enemy, and pleases whoever is already fighting them. Striking without a word catches
// them off guard for three turns, but the victim will not forgive it soon and every other nation takes note.
function declare(s, a, b, sudden) {
  const r = rel(s, a, b); if (r.war) return; const broke = r.trade || r.truce > s.turn; Object.assign(r, { war: true, trade: 0, tribute: [], since: s.turn }); r.trust = Math.max(-100, r.trust - (broke ? 50 : 30) - (sudden ? 25 : 0)); if (sudden) r.caught = { civ: b, until: s.turn + 2 };
  others(s, a).forEach(d => { if (d !== b) rel(s, a, d).trust = Math.max(-100, Math.min(100, rel(s, a, d).trust + (sudden ? -20 : atWar(s, d, b) ? 8 : 0))); });
  if (a === 0 || b === 0) news(s, a === 0 ? (sudden ? `We attacked the ${NATIONS[b].name} without warning. We are at war, and word is spreading.` : `You declared war on the ${NATIONS[b].name}.`) : `The ${NATIONS[a].name} declared war on you!`); else if (s.civs[0].met.includes(a) || s.civs[0].met.includes(b)) news(s, `The ${NATIONS[a].name} declared war on the ${NATIONS[b].name}.`);
  if (broke) others(s, a).forEach(d => { if (d !== b) rel(s, a, d).trust -= 15; }); if (b === 0) s.cards = s.cards.filter(q => q.civ !== a || q.k === 'meet');
}
const same = (x, y) => x.k === y.k && x.id === y.id;
function itemName(s, it) { return it.k === 'inf' ? `${it.n} influence` : it.k === 'gold' ? `${it.n} gold` : it.k === 'gpt' ? `${it.n} gold a turn for 10 turns` : it.k === 'tech' ? TECH[it.id].n : it.k === 'city' ? `the city of ${city(s, it.id)?.name}` : it.k === 'maps' ? 'maps' : it.k === 'peace' ? 'Peace' : it.k === 'trade' ? 'Trade pact' : it.k === 'open' ? 'selling key goods again' : it.k === 'war' ? `war on the ${NATIONS[it.id].name}` : it.k; }
// What could be put on the table between the player and civ c right now
function wares(s, c) {
  const r = rel(s, 0, c), side = (a, b) => { const o = []; const g = Math.floor(s.civs[a].gold); if (g >= 10) o.push({ k: 'gold', n: Math.min(20, g) }); if (s.civs[a].inf >= 5) o.push({ k: 'inf', n: 5 }); if (totals(s, a).net >= 2) o.push({ k: 'gpt', n: 2 }); s.civs[a].tech.filter(t => canLearn(s, b, t)).forEach(t => o.push({ k: 'tech', id: t })); o.push({ k: 'maps' });
    others(s, 0).filter(d => d !== c && s.civs[0].met.includes(d) && !atWar(s, a, d)).forEach(d => o.push({ k: 'war', id: d })); citiesOf(s, a).filter(k => !k.cap && citiesOf(s, a).length > 1 && (a === 0 || s.seen[k.tile])).forEach(k => o.push({ k: 'city', id: k.id })); return o; };
  const both = []; if (r.war) both.push({ k: 'peace' }); if (!r.trade) both.push({ k: 'trade' }); const give = side(0, c), get = side(c, 0); if (r.trade && r.ban?.[0]) give.push({ k: 'open' }); if (r.trade && r.ban?.[c]) get.push({ k: 'open' }); return { give, get, both };
}
// Worth of one item to rival c, in gold: positive if it gains
function worth(s, c, it, how) {
  const r = rel(s, 0, c), warlike = NATIONS[c].style === 'warrior', t = r.trust;
  if (it.k === 'inf') return (how === 'give' ? 1.5 : -1.7) * it.n; if (it.k === 'gold') return how === 'give' ? it.n : -it.n * 1.05; if (it.k === 'gpt') return how === 'give' ? it.n * 10 * (.65 + Math.max(-60, t) / 300) : -it.n * 10;
  if (it.k === 'tech') { const v = listed(s, it.id) * Math.sqrt(slow(s, it.id)); return how === 'give' ? v * .8 : -v * (1 - Math.max(-30, t) / 300); }
  if (it.k === 'maps') return how === 'give' ? 8 : -8; if (it.k === 'city') { const k = city(s, it.id); return !k ? 0 : (how === 'give' ? 1 : -1.9) * (90 + k.pop * 22); }
  if (it.k === 'open') return how === 'give' ? (Object.keys(VITAL).some(x => lacks(s, c, x) && working(s, 0, x).length > 1) ? 35 : 5) : -(chasing(s, 0) || giant(s, 0) ? 70 : 30) + t * .3; if (it.k === 'trade') return (warlike ? 14 : 32) + t * .4; if (it.k === 'peace') { const e = forceOf(s, 0) / (forceOf(s, c) + 1); return (e - (warlike ? 1.05 : .75)) * 70 + Math.min(25, (s.turn - (r.since || 0)) * 1.5); }
  if (it.k === 'war') { if (how === 'give') return atWar(s, c, it.id) ? 45 : 18; const e = forceOf(s, it.id) / (forceOf(s, c) + 1); return -(warlike ? 40 : 85) * Math.max(.6, e) + Math.max(-20, -rel(s, c, it.id).trust * .4); } return 0;
}
function appraise(s, c, tb) {
  const list = [...tb.give.map(i => [i, 'give']), ...tb.get.map(i => [i, 'get']), ...tb.both.map(i => [i, 'both'])]; const v = list.reduce((a, [i, h]) => a + worth(s, c, i, h), 0), r = rel(s, 0, c);
  const floor = 4 - r.trust * .15 - (r.sway || 0); const stuck = r.war && !tb.both.some(i => i.k === 'peace') && list.length > 0; return { v, floor, ok: list.length > 0 && v >= floor && !stuck, stuck };
}
function legal(s, c, tb) { const w = wares(s, c), clean = (l, side, from) => (Array.isArray(l) ? l : []).map(i => { if (!i || typeof i !== 'object') return null; if (i.k === 'gold') { const n = Math.floor(Math.min(+i.n || 0, s.civs[from].gold)); return n > 0 ? { k: 'gold', n } : null; } if (i.k === 'inf') { const n = Math.floor(Math.min(+i.n || 0, s.civs[from].inf)); return n > 0 ? { k: 'inf', n } : null; } if (i.k === 'gpt') { const n = Math.floor(Math.min(+i.n || 0, 12, Math.max(0, totals(s, from).net))); return n > 0 ? { k: 'gpt', n } : null; } const m = w[side].find(x => same(x, i)); return m ? { ...m } : null; }).filter((x, n, a) => x && a.findIndex(y => y && same(x, y)) === n); tb = tb || {}; return { give: clean(tb.give, 'give', 0), get: clean(tb.get, 'get', c), both: clean(tb.both, 'both', 0) }; }
function cede(s, k, b) { const a = k.civ; k.by ??= a; k.civ = b; k.focus = null; k.locks = []; k.manual = false; k.mayor = nextName(s, b, 'mayors'); k.shock = 1; const g = armyAt(s, k.tile, a); if (g) { const o = NB[k.tile].find(i => s.tiles[i].t !== 'sea' && !armyAt(s, i)); if (o != null) g.tile = o; else kill(s, g); } within(k.tile, 2).forEach(i => { if (s.tiles[i].o === a && !citiesOf(s, a).some(o => dist(o.tile, i) <= dist(k.tile, i))) s.tiles[i].o = b; }); choose(s, k); }
function seal(s, c, tb) {
  const r = rel(s, 0, c), move = (a, b, it) => { if (it.k === 'gold') { s.civs[a].gold -= it.n; s.civs[b].gold += it.n; } if (it.k === 'inf') { s.civs[a].inf -= it.n; s.civs[b].inf += it.n; } if (it.k === 'gpt') r.tribute.push({ from: a, to: b, n: it.n, until: s.turn + 10 }); if (it.k === 'tech') learn(s, b, it.id); if (it.k === 'maps' && b === 0) s.tiles.forEach((t, i) => { if (!s.seen[i] && citiesOf(s, a).some(k => dist(k.tile, i) <= 5)) s.seen[i] = Math.max(1, s.turn - 1); }); if (it.k === 'war') declare(s, a, it.id); if (it.k === 'open') refuse(s, a, b, false);
    if (it.k === 'city') cede(s, city(s, it.id), b); };
  tb.both.forEach(it => { if (it.k === 'peace') { r.war = false; r.truce = s.turn + 12; r.caught = null; armiesOf(s, 0).forEach(a => { if (a.order.civ === c || (a.order.k === 'take' && city(s, a.order.city)?.civ === c)) { a.order = { k: 'defend' }; a.note = 'Peace is made, so I am guarding the realm'; } }); } if (it.k === 'trade') r.trade = 1; }); tb.give.forEach(i => move(0, c, i)); tb.get.forEach(i => move(c, 0, i));
  r.trust = Math.min(100, r.trust + 6); r.sway = 0; const all = [...tb.both, ...tb.give, ...tb.get].map(i => itemName(s, i)).join(', '); r.memo.push(`Turn ${s.turn}: agreed ${all}.`); news(s, `Agreement with the ${NATIONS[c].name}: ${all}.`); look(s);
}
const infParts = (s, c) => [['Your rule', 1], ['Trade pacts, 0.75 each', others(s, c).filter(d => rel(s, c, d).trade).length * .75], ['Towns, 0.25 each', citiesOf(s, c).filter(k => k.town).length * .25], ['Policies, 0.25 each', s.civs[c].policy.length * .25], ['Wonders', citiesOf(s, c).reduce((n, k) => n + k.b.reduce((m, b) => m + (WONDER[b]?.inf || 0), 0), 0)], ['League of nations', pol(s, c, 'league') ? 3 : 0], ['The Telegraph', has(s, c, 'telegraph') ? 2 : 0]].filter(x => x[1]);
const infGain = (s, c) => infParts(s, c).reduce((n, x) => n + x[1], 0);
const envoyGain = (s, r) => r.envoy && s.turn - r.envoy < 5 ? 5 : 12; // a second visit too soon looks like flattery
const goodwill = (s, c) => { const v = s.civs[0]; if (v.inf < 15) return false; v.inf -= 15; const r = rel(s, 0, c); r.trust = Math.min(100, r.trust + envoyGain(s, r)); r.envoy = s.turn; r.memo.push(`Turn ${s.turn}: they sent envoys with gifts and kind words.`); return true; };
const rally = s => { const v = s.civs[0]; if (v.inf < 20 || v.rally > s.turn) return false; v.inf -= 20; v.rally = s.turn + 6; return true; };

// ---------- peaceful wins ----------
const pathHold = (s, p) => s.last <= 30 ? Math.ceil(PATH[p].hold / 2) : Math.round(PATH[p].hold * Math.sqrt(span(s))), pathOpens = s => s.last <= 30 ? 12 : Math.round((s.calm ? 42 : 30) * span(s));
const people = (s, c) => citiesOf(s, c).reduce((n, k) => n + k.pop, 0), wonders = (s, c) => citiesOf(s, c).flatMap(k => k.b.filter(b => WONDER[b]));
const culParts = (s, c) => { const l = citiesOf(s, c), n = f => l.filter(f).length; return [['Wonders, 3 each', wonders(s, c).length * 3], ['Libraries, 1 each', n(k => k.b.includes('library'))], ['Academies, 2 each', n(k => k.b.includes('academy')) * 2], ['Museums, 3 each', n(k => k.b.includes('museum')) * 3], ['Cities of scholars, 1 each', n(k => k.charter === 'scholars')], ['Cities, 0.5 each', n(k => !k.town) * .5], ['Towns, 0.25 each', n(k => k.town) * .25]].filter(x => x[1]); };
const culGain = (s, c) => culParts(s, c).reduce((n, x) => n + x[1], 0);
const earns = (s, c) => { const t = totals(s, c); return Math.max(0, t.g + t.trade); };
// A nation may pursue several ambitions at once. Each has its own countdown, and the first to run out wins.
const closest = (s, c) => { const v = s.civs[c]; return v.paths.filter(p => v.held[p] > 0).sort((a, b) => pathHold(s, a) - v.held[a] - pathHold(s, b) + v.held[b])[0]; };
const chasing = (s, c) => !!closest(s, c), toGo = (s, c, p) => pathHold(s, p) - (s.civs[c].held[p] || 0);
const most = n => n <= 2 ? n : Math.ceil(n * .55); // with many rivals, more than half of them is enough
const goldShare = n => Math.round(50 * Math.sqrt(3 / Math.max(3, n))); // half the world's gold among three nations, less among more
const capsNeeded = s => { const n = s.civs.length; return n <= 3 ? n : long(s) && n < 7 ? Math.ceil(n * .7) : Math.floor(n / 2) + 1; }; // with more than three nations, more than half the capitals
function pathParts(s, c, p) { // what a path asks for, and how far along nation c is
  const o = others(s, c), short = s.last <= 30, wars = o.filter(d => atWar(s, c, d)).length, quiet = { n: 'Wars', have: wars, need: 0, ok: !wars };
  if (p === 'lead') { const bar = short ? 40 : 60, need = most(o.length), have = o.filter(d => rel(s, c, d).trust >= bar).length; return [{ n: `Rivals who trust us (${bar} or more)`, have, need, ok: have >= need }, { n: 'Influence in hand', have: Math.floor(s.civs[c].inf), need: 40, ok: s.civs[c].inf >= 40 }, quiet]; }
  if (p === 'trade') { const n = o.filter(d => rel(s, c, d).trade).length, all = [c, ...o].reduce((x, d) => x + earns(s, d), 0), share = Math.floor(earns(s, c) / (all || 1) * 100); const pacts = most(o.length), part = goldShare(o.length + 1); return [{ n: 'Trade pacts', have: n, need: pacts, ok: n >= pacts }, { n: 'Share of the world\'s gold', have: share, need: part, ok: share >= part, unit: '%' }]; }
  if (p === 'culture') { const n = wonders(s, c).length, best = Math.max(1, ...o.map(d => s.civs[d].cul)), need = Math.ceil(best * 1.75), have = Math.floor(s.civs[c].cul); return [{ n: 'Wonders', have: n, need: short ? 3 : 4, ok: n >= (short ? 3 : 4) }, { n: 'Culture', have, need, ok: have >= need }]; }
  const next = Math.max(1, ...o.map(d => people(s, d))), need = Math.ceil(next * 1.25), have = people(s, c); return [{ n: 'People', have, need, ok: have >= need }, quiet]; }
const pathOk = (s, c, p) => !(c && p === 'lead') && s.turn >= pathOpens(s) && others(s, c).length > 0 && pathParts(s, c, p).every(x => x.ok);
function setPath(s, p, c = 0, on = true) { const v = s.civs[c]; if (v.paths.includes(p) === on) return; if (on) v.paths.push(p); else { v.paths = v.paths.filter(x => x !== p); delete v.held[p]; } }
function runPaths(s) {
  for (let c = 0; c < s.civs.length && !s.over; c++) { if (!alive(s, c)) continue; const v = s.civs[c], known = !c || s.civs[0].met.includes(c), who = c ? `The ${NATIONS[c].name}` : 'You'; v.cul += culGain(s, c) * s.rate * (has(s, c, 'radio') ? 1.5 : 1);
    for (const q of v.paths) { const p = PATH[q], was = v.held[q] || 0; v.said ??= {};
      if (!pathOk(s, c, q)) { if (was >= 2 && known) news(s, `${who} ${c ? 'has' : 'have'} slipped on the way to winning ${p.win}. The count starts again.`); v.held[q] = 0; continue; }
      v.held[q] = was + 1; const left = toGo(s, c, q); if (left <= 0) { s.over = { civ: c, how: q }; return; }
      if (known && (left === 3 || (!was && !(v.said[q] > s.turn - 6)))) { v.said[q] = s.turn; s.log.unshift({ turn: s.turn, who: 'News', text: `${who} will win ${p.win} in ${left} turns${c ? ' unless someone stops them' : ' if you can keep it up'}.`, kind: c ? 'bad' : 'good' });
        if (c && !was) { const pact = q === 'trade' && rel(s, 0, c).trade; ask(s, { k: 'threat', civ: c, who: 'The council', role: 'council', title: `The ${NATIONS[c].name} is close to winning`, text: `They will win ${p.win} in ${left} turns. ${pact ? 'Their win rests on trade pacts, so ending ours would hurt it.' : q === 'culture' ? 'Taking a city with a wonder would stop them, and so would a greater culture of our own.' : 'A war or a stronger rival would stop them.'}`, opts: [...(pact ? [{ n: 'End our trade pact', act: 'unpact', note: 'Their trust falls' }] : []), ...remedy(s, c, menace(s, c).k), { n: 'Leave it for now', act: 'ok' }] }); } }
      if (q === 'lead') others(s, c).forEach(d => { rel(s, c, d).trust -= .8; }); } } // being led makes everyone a little uneasy
  // small towns drift toward a neighbour with a far greater culture, unless troops are standing there
  for (const k of [...s.cities]) { if (!k.town || k.pop > 4 || armyAt(s, k.tile, k.civ) || citiesOf(s, k.civ).length < 3) continue; const o = k.civ, to = others(s, o).filter(c => !atWar(s, c, o) && s.civs[c].cul > s.civs[o].cul * 1.75 + 25 && citiesOf(s, c).some(x => !x.town && dist(x.tile, k.tile) <= far(s, 5))).sort((a, b) => s.civs[b].cul - s.civs[a].cul)[0];
    if (to != null && rnd(s) < .05) { cede(s, k, to); rel(s, o, to).trust -= 8; if (!o || !to || s.civs[0].met.includes(to) || s.civs[0].met.includes(o)) news(s, `${k.name} admires ${to ? 'the ' + NATIONS[to].name : 'your culture'} so much that it has joined ${to ? 'them' : 'you'}${o ? '' : ', leaving us'}.`, k.tile, long(s) && !!o && !!to); } } }
const endPact = (s, a, b) => { const r = rel(s, a, b); if (!r.trade) return false; r.trade = 0; r.trust = Math.max(-100, r.trust - 12); return true; };

// Long games also ask a conqueror for half of the world's cities
const landNeeded = s => long(s) ? Math.ceil(s.cities.length / 2) : 0;
// Overstretch: past this many cities, conquered places left without troops nearby may rise and go back to the people who founded them
const grip = (s, c) => (big(s) ? 11 : s.far ? 8 : s.wide ? 7 : 5) + (big(s) ? 5 : s.far || s.wide ? 4 : 3) * ageOf(s, c) + (NATIONS[c].style === 'warrior' ? 2 : 0), restless = (s, k) => k.by != null && k.by !== k.civ && citiesOf(s, k.civ).length > grip(s, k.civ) && troops(k.pool) < 2 && !s.armies.some(a => a.civ === k.civ && dist(a.tile, k.tile) <= far(s, 2));
function rise(s, k) { const c = k.civ, by = k.by; cede(s, k, by); k.pool = { foot: 2, bow: 1, horse: 0, siege: 0 }; k.hp = 70; const r = rel(s, c, by); if (!r.war) Object.assign(r, { war: true, since: s.turn, trade: 0, tribute: [] }); return by; }
function uprisings(s) {
  if (!long(s)) return; for (const c of s.civs.keys()) { const l = citiesOf(s, c).filter(k => restless(s, k)); if (!l.length) continue; const over = citiesOf(s, c).length - grip(s, c); if (rnd(s) > Math.min(.5, over * .03)) continue;
    const k = pick(s, l), by = rise(s, k);
    if (!c || !by || (s.civs[0].met.includes(c) && s.civs[0].met.includes(by))) (c ? news(s, `${k.name} rose against the ${NATIONS[c].name} and went back to ${by ? 'the ' + NATIONS[by].name : 'us'}.`, k.tile, !!by && afar(s, k.tile)) : log(s, 0, k.mayor, `${k.name} rose against us and went back to the ${NATIONS[by].name}. There were no troops near enough to stop it.`, 'bad', k.tile)); } }
const capsOf = (s, c) => Math.max(1, s.cities.filter(k => k.cap && k.civ === c).length); // a nation busy holding other capitals starts fewer wars, and draws more
const giant = (s, c) => long(s) && citiesOf(s, c).length > 1.7 * s.cities.length / s.civs.length && s.turn > 40; // neighbours band together against a giant

// ---------- agents ----------
// Every way of winning can be held back in secret, by the player and by rivals alike. One mission at a time, paid in influence. The same kind of
// mission cannot hit the same nation again for a while, so a leader is slowed but never frozen.
const MISSION = {
  science: { n: 'Sabotage research', d: s => `Burns 40% of the project they are working on, then half speed for ${lasting(s)} turns`, vs: 'learning' },
  works:   { n: 'Wreck their works', d: s => `Ruins a wonder under way, or stops a source of key goods for ${lasting(s)} turns`, vs: 'industry and culture' },
  trade:   { n: 'Break up their trade', d: s => `Ends one of their trade pacts, and they earn less for ${lasting(s)} turns`, vs: 'a trade win' },
  scandal: { n: 'Spread a scandal', d: () => 'They lose 15% of their culture', vs: 'a culture win' },
  rumour:  { n: 'Turn others on them', d: () => 'Two nations trust them much less, which can bring war', vs: 'leadership and a long peace' },
  revolt:  { n: 'Stir up a revolt', d: () => 'A conquered city may break away. Otherwise their three largest cities lose people', vs: 'conquest and a long peace' },
};
const lasting = s => Math.round(5 * Math.sqrt(span(s))), respite = s => Math.round(1.5 * lasting(s)), brief = 3; // turns a blow lasts, turns before the same blow can land again, turns to prepare
const errand = (s, c) => 15 + 5 * ageOf(s, c); // what a mission costs in influence
const hurtBy = (s, d, k) => Math.max(0, (s.civs[d].hit?.[k] ?? -99) + respite(s) - s.turn); // turns until this kind of mission can work on them again
function sneak(s, a, d) { // chance that a mission by a against d comes off
  const v = s.civs[d], o = .6 + .05 * (ageOf(s, a) - ageOf(s, d)) - (v.guard ? .2 : 0) - (v.wary > s.turn ? .1 : 0) + (a && !d ? [-.12, 0, .08][s.level] : 0); return Math.max(.12, Math.min(.85, o)); }
const canPlot = (s, a, d, k) => !!MISSION[k] && long(s) && !s.civs[a].plot && s.civs[a].inf >= errand(s, a) && alive(s, d) && a !== d && (a || s.civs[0].met.includes(d)) && !hurtBy(s, d, k) && (k !== 'trade' || others(s, d).some(e => e !== a && rel(s, d, e).trade));
function plotOn(s, a, d, k) { if (!canPlot(s, a, d, k)) return false; const v = s.civs[a]; v.inf -= errand(s, a); v.plot = { k, civ: d, due: s.turn + brief }; return true; }
// How near a nation is to winning, and which mission would hurt it most: 3 means it must be stopped now
function menace(s, d) {
  const v = s.civs[d], p = closest(s, d); if (p) return { k: { trade: 'trade', culture: 'scandal', lead: 'rumour', peace: 'revolt' }[p], u: 3, why: `will win ${PATH[p].win} in ${toGo(s, d, p)} turns` };
  const caps = s.cities.filter(k => k.cap), held = caps.filter(k => k.civ === d).length; if (held > 1 && held >= Math.min(capsNeeded(s), caps.length) - 1 && citiesOf(s, d).length > landNeeded(s) * .75) return { k: 'revolt', u: 3, why: 'is close to winning by conquest' };
  const left = techs(s).length - v.tech.length; if (v.now === lastTech(s)) return { k: 'science', u: 3, why: `is working on ${TECH[lastTech(s)].n}` };
  if (giant(s, d)) return { k: 'revolt', u: 2, why: 'is growing into a giant' };
  const ahead = v.tech.length - Math.max(0, ...others(s, d).map(e => s.civs[e].tech.length)); if (ageOf(s, d) > 2 && (left <= 4 || ahead >= 2)) return { k: 'science', u: left <= 4 ? 2 : 1, why: 'leads the world in learning' };
  if (wonders(s, d).length >= 3) return { k: 'works', u: 1, why: 'has gathered wonders' }; return { k: 'works', u: .3, why: '' }; }
function strike(s, a, d, kind) { // carry it out; returns what happened, as the attacker's side would tell it
  const v = s.civs[d], N = `the ${NATIONS[d].name}`, until = s.turn + lasting(s); (v.hit ??= {})[kind] = s.turn; let out, tile;
  if (kind === 'science') { v.slowed = until; v.sci *= .6; const on = v.now ? ` on ${TECH[v.now].n}` : ''; out = [`Papers burned and scholars scattered: ${N} lost 40% of its work${on}, and research there runs at half speed for ${lasting(s)} turns.`, `Someone burned our papers. We lost 40% of our work${on}, and research runs at half speed for ${lasting(s)} turns.`]; }
  if (kind === 'works') { const wonder = citiesOf(s, d).filter(k => WONDER[k.make] && k.prod > 20).sort((x, y) => y.prod - x.prod)[0], src = Object.keys(VITAL).filter(r => has(s, d, VITAL[r].t)).reverse().flatMap(r => { const l = working(s, d, r); return l.length ? [[l.length, r, l[0]]] : []; }).sort((x, y) => x[0] - y[0])[0], big = citiesOf(s, d).filter(k => !k.town).sort((x, y) => y.prod - x.prod)[0] || citiesOf(s, d)[0];
    if (wonder) { out = [`Fire gutted the ${WONDER[wonder.make].n} in ${wonder.name}. ${N[0].toUpperCase() + N.slice(1)} must begin it again.`, `Fire gutted our ${WONDER[wonder.make].n} in ${wonder.name}. We must begin it again.`]; wonder.prod = 0; tile = wonder.tile; }
    else if (src) { s.tiles[src[2]].out = until; tile = src[2]; const g = GOODS[src[1]].toLowerCase(), gone = src[0] < 2; out = [`Their source of ${g} ${where(s, tile)} stands idle for ${lasting(s)} turns.${gone ? ' It was the only one they had.' : ''}`, `Our source of ${g} ${where(s, tile)} was wrecked and stands idle for ${lasting(s)} turns.`]; }
    else { big.prod = 0; big.shock = Math.max(big.shock, 2); tile = big.tile; out = [`Workshops in ${big.name} burned. Its work must begin again.`, `Workshops in ${big.name} burned. Its work must begin again.`]; } }
  if (kind === 'trade') { v.slump = until; const e = others(s, d).filter(e => e !== a && rel(s, d, e).trade).sort((x, y) => citiesOf(s, y).length - citiesOf(s, x).length)[0]; if (e != null) endPact(s, d, e); const w = e == null ? null : e ? `the ${NATIONS[e].name}` : 'us'; out = [`Forged letters did their work: ${w ? `${N} and ${w} no longer trade, and ` : ''}${w ? 'they earn' : `${N} earns`} less for ${lasting(s)} turns.`, `Forged letters set merchants against us: ${w ? `our pact with ${w} is over, and ` : ''}we earn less for ${lasting(s)} turns.`]; if (e === 0) news(s, `Forged letters have ended our trade pact with ${N}.`); }
  if (kind === 'scandal') { const n = Math.round(v.cul * .15); v.cul -= n; out = [`A scandal has shamed ${N}. They lost ${n} culture.`, `A scandal has shamed us abroad. We lost ${n} culture.`]; }
  if (kind === 'rumour') { const l = others(s, d).filter(e => e !== a && !atWar(s, d, e)).sort((x, y) => rel(s, d, y).trust - rel(s, d, x).trust).slice(0, 2); l.forEach(e => { rel(s, d, e).trust = Math.max(-100, rel(s, d, e).trust - 25); }); const hot = l.find(e => e && rel(s, d, e).trust < 10 && !(rel(s, d, e).truce > s.turn) && forceOf(s, e) > forceOf(s, d) * .8); const names = list(l.map(e => e ? 'the ' + NATIONS[e].name : 'we'));
    out = [l.length ? `Our whispers worked: ${names} trust${l.length > 1 || !l[0] ? '' : 's'} ${N} much less.` : `Nobody was left to turn against ${N}.`, `Someone is spreading lies about us. ${l.length ? names[0].toUpperCase() + names.slice(1) + ` trust${l.length > 1 ? '' : 's'} us much less.` : ''}`]; if (hot && rnd(s) < .4) declare(s, hot, d); }
  if (kind === 'revolt') { const l = citiesOf(s, d).filter(k => k.by != null && k.by !== d && (k.by !== a || atWar(s, a, d)) && troops(k.pool) < 4).sort((x, y) => !!y.cap - !!x.cap || troops(x.pool) - troops(y.pool)), k = l[0]; if (k && rnd(s) < (armyAt(s, k.tile, d) ? .25 : .65)) { const by = rise(s, k); tile = k.tile; out = [`${k.name} rose against ${N} and went back to ${by ? 'the ' + NATIONS[by].name : 'us'}.`, `${k.name} rose against us and went back to the ${NATIONS[by].name}. Foreign agents had been at work there.`]; }
    else { const l = citiesOf(s, d).sort((x, y) => y.pop - x.pop).slice(0, 3), b = l[0]; l.forEach(x => { x.pop = Math.max(1, x.pop - 2); }); b.shock = Math.max(b.shock, 3); tile = b.tile; const at = list(l.map(x => x.name)); out = [`Riots in ${at}: people have fled, and work in ${b.name} has stopped for three turns.`, `Riots in ${at}, stirred up by strangers. People have fled, and work in ${b.name} has stopped for three turns.`]; } }
  return { out, tile }; }
function runAgents(s) {
  if (!long(s)) return; const know = c => !c || s.civs[0].met.includes(c), The = c => `the ${NATIONS[c].name}`;
  for (let a = 0; a < s.civs.length; a++) { const v = s.civs[a]; if (!alive(s, a)) { v.plot = null; continue; }
    if (v.guard && v.inf >= 1) v.inf -= 1; else if (v.guard && !a) { v.guard = 0; log(s, 0, 'Spymaster', 'We ran out of influence, so the guards have gone home.', 'bad'); } if (a) rivalPlot(s, a);
    else if (v.hinder || v.auto) { const l = others(s, 0).filter(d => v.met.includes(d)).map(d => [menace(s, d), d]).filter(([m, d]) => m.u >= (v.hinder ? 2 : 3) && canPlot(s, 0, d, m.k)).sort((x, y) => y[0].u - x[0].u)[0]; if (l && v.inf >= errand(s, 0) + (v.hinder ? 0 : 10) && plotOn(s, 0, l[1], l[0].k)) log(s, 0, 'Spymaster', `The ${NATIONS[l[1]].name} ${l[0].why}. ${MISSION[l[0].k].n}: my people are on their way.`, 'info'); }
    const p = v.plot; if (!p || s.turn < p.due) continue; const d = p.civ; v.plot = null; if (!alive(s, d)) continue; const r = rel(s, a, d), won = rnd(s) < sneak(s, a, d), seen = rnd(s) < (won ? .25 : .75); s.civs[d].wary = s.turn + 10;
    if (won) { const { out, tile } = strike(s, a, d, p.k); if (!a) log(s, 0, 'Spymaster', out[0] + (seen ? ' They know it was us.' : ''), 'good', tile); else if (!d) log(s, 0, 'Spymaster', out[1] + (seen ? ` It was the work of ${The(a)}.` : ' We do not know who did it.'), 'bad', tile); else if (seen && know(a) && know(d)) news(s, `Agents of ${The(a)} struck at ${The(d)}.`, tile); if (seen) { r.trust = Math.max(-100, r.trust - (a && d ? 8 : 18)); if (!a) r.memo.push(`Turn ${s.turn}: caught them behind a plot against us.`); } }
    else if (!a) { log(s, 0, 'Spymaster', seen ? `Our agents in the ${NATIONS[d].name} were caught. They trust us less.` : `Our mission in the ${NATIONS[d].name} came to nothing, but nobody was caught.`, seen ? 'bad' : 'info'); if (seen) { r.trust = Math.max(-100, r.trust - 22); r.memo.push(`Turn ${s.turn}: caught their spies here.`); } }
    else if (!d && seen) { const n = Math.min(60, Math.round(15 + 9 * ageOf(s, a))); ask(s, { k: 'spy', civ: a, n, miss: 1, who: 'Spymaster', role: 'spy', title: `We caught spies from the ${NATIONS[a].name}`, text: `They had come to ${{ science: 'burn our scholars\u2019 papers', works: 'wreck our works', trade: 'turn our trading partners away', scandal: 'stir up a scandal', rumour: 'turn our friends against us', revolt: 'start a revolt' }[p.k]}. What shall we do with them?`, opts: [{ n: `Demand ${n} gold`, note: 'They pay if they fear our army. Trust falls', act: 'fine' }, { n: 'Send them home quietly', note: '+12 trust', act: 'hush' }, { n: 'Show the world', note: 'Every nation trusts them less', act: 'expose' }] }); }
    else if (d && seen) r.trust = Math.max(-100, r.trust - 8); } }
function rivalPlot(s, c) { // rivals go after whoever is nearest to winning, more so the less they trust them
  const v = s.civs[c], sly = NATIONS[c].style === 'merchant' ? 1.2 : .8; const me = menace(s, c); v.guard = me.u >= 2 && v.inf >= 12 || v.wary > s.turn && v.inf >= 60 ? 1 : 0; if (v.plot || v.inf < errand(s, c) + 8 || ageOf(s, c) < 2) return;
  for (const d of others(s, c).sort(() => rnd(s) - .5)) { if (!d && !s.civs[0].met.includes(c)) continue; const r = rel(s, c, d), m = menace(s, d), u = m.u + (r.war ? .7 : 0); if ((m.u < 1 && !r.war) || rnd(s) > u * sly * (m.u > 2 ? 2.5 : 1) * [.02, .035, .05][s.level] * (r.trust > 40 ? .25 : r.trust > 15 ? .6 : 1) * (s.civs.length > 5 ? .6 : 1) * (s.calm ? 1.6 : 1)) continue;
    const k = canPlot(s, c, d, m.k) ? m.k : r.war || m.u > 1 ? ['works', 'revolt', 'science'].find(k => canPlot(s, c, d, k)) : null; if (k && plotOn(s, c, d, k)) return; } }
function captives(s, q, act) { // what the player does with captured spies
  const c = q.civ, r = rel(s, 0, c); if (act === 'hush') { r.trust = Math.min(100, r.trust + 12); r.memo.push(`Turn ${s.turn}: sent our spies home without a fuss.`); }
  if (act === 'fine') { const pay = forceOf(s, 0) > forceOf(s, c) * .7 && s.civs[c].gold >= q.n; r.trust = Math.max(-100, r.trust - 5); if (pay) { s.civs[c].gold -= q.n; s.civs[0].gold += q.n; } log(s, 0, 'Spymaster', pay ? `The ${NATIONS[c].name} paid ${q.n} gold to have its people back.` : `The ${NATIONS[c].name} denies everything and will not pay.`, pay ? 'good' : 'info'); }
  if (act === 'expose') { r.trust = Math.max(-100, r.trust - 8); others(s, c).filter(Boolean).forEach(d => { const x = rel(s, c, d); x.trust = Math.max(-100, x.trust - 10); }); news(s, `The world now knows that the ${NATIONS[c].name} sent spies against us.`); } }
// Rivals about to win in ways that have no countdown get a warning too
function alarms(s) {
  if (!long(s)) return; for (const c of s.civs[0].met) { if (!alive(s, c)) continue; const v = s.civs[c], m = menace(s, c); if (m.u < 3 || closest(s, c)) continue; v.said ??= {}; if (v.said[m.k] > s.turn - 25) continue; v.said[m.k] = s.turn;
    ask(s, { k: 'threat', civ: c, who: 'The council', role: 'council', title: `The ${NATIONS[c].name} ${m.why}`, text: m.k === 'science' ? 'Finishing it wins them the game. Agents, a war or our own scholars could stop them.' : 'A few more capitals or cities would settle it. Agents, or an army in the field, could stop them.', opts: [...remedy(s, c, m.k), { n: 'Leave it for now', act: 'ok' }] }); } }
const remedy = (s, c, k) => canPlot(s, 0, c, k) ? [{ n: MISSION[k].n, act: 'mission', arg: k, note: `${errand(s, 0)} influence, ${Math.round(sneak(s, 0, c) * 100)}% chance. ${MISSION[k].d(s)}` }] : [];
function rivalMind(s, c) {
  for (const k of citiesOf(s, c)) if (k.town && k.pop >= 2 && s.civs[c].gold > cityCost(s, c) + 5) charterTown(s, k);
  if (others(s, c).some(d => atWar(s, c, d)) && s.civs[c].inf >= 30 && s.civs[c].rally <= s.turn) { s.civs[c].inf -= 20; s.civs[c].rally = s.turn + 6; }
  const v = s.civs[c], warlike = NATIONS[c].style === 'warrior', my = forceOf(s, c), wars = others(s, c).filter(d => atWar(s, c, d));
  // a stronger army next door makes a ruler arm, even in the years of settling
  const uneasy = long(s) && s.turn > 12 && s.turn % 10 < 5 && others(s, c).some(d => forceOf(s, d) > my * 1.5 && citiesOf(s, d).some(k => dist(k.tile, citiesOf(s, c)[0].tile) <= (big(s) ? 37 : s.far ? 30 : s.wide ? 18 : 14)));
  v.directive = wars.length || uneasy ? 'war' : citiesOf(s, c).length < room(s) && s.turn < (s.far || s.wide ? 50 : 35) * Math.sqrt(span(s)) ? 'expand' : warlike ? (s.turn % 16 < 8 ? 'war' : 'balanced') : (s.turn % 16 < 8 ? 'science' : 'wealth');
  if (!v.paths.length && !warlike && s.turn >= pathOpens(s) - 6) setPath(s, rnd(s) < .5 ? 'trade' : 'culture', c);
  for (const d of others(s, c)) { const r = rel(s, c, d), near = Math.min(...citiesOf(s, c).flatMap(a => citiesOf(s, d).map(b => dist(a.tile, b.tile)))), ratio = my / (forceOf(s, d) + 1);
    if (r.war) { if (d && s.turn - r.since > 14 && rnd(s) < .12) { r.war = false; r.truce = s.turn + 12; news(s, `The ${NATIONS[c].name} and the ${NATIONS[d].name} made peace.`); }
      if (d === 0 && s.turn - r.since > 7 && worth(s, c, { k: 'peace' }, 'both') > 12 && !s.cards.some(q => q.civ === c) && rnd(s) < .4) offer(s, c, { give: [], get: [], both: [{ k: 'peace' }] }, 'Enough of this. Shall we call it a draw?'); continue; }
    const eager = (wars.length > 1 ? 0 : Math.min(1, 3.5 / (s.civs.length - 1))) * (s.civs.length > 3 ? [.7, 1.2, 1.7][s.level] * (capsOf(s, d) > 2 || giant(s, d) ? 2.5 : 1) / capsOf(s, c) / (giant(s, c) ? 2 : 1) : 1) * (warlike ? .11 : .025) / span(s) ** .8 * (long(s) ? Math.min(1, s.turn / (s.calm ? 80 : 50)) : 1) * (r.trust < -10 ? 2 : r.trust > 25 ? .15 : 1) * (r.trade ? .35 : 1) * (chasing(s, d) && r.trust < 40 ? 2.5 : 1) * (s.deposits && covets(s, c, d) ? 1.6 : 1); if (r.trade && chasing(s, d) && s.civs[d].held.trade > 0 && r.trust < 40 && rnd(s) < .1) { endPact(s, c, d); if (!d || s.civs[0].met.includes(c)) news(s, `The ${NATIONS[c].name} ended its trade pact with ${d ? 'the ' + NATIONS[d].name : 'you'}, fearing so much gold in one place.`); }
    if (d && !warlike && !r.trade && r.trust > -10 && rnd(s) < .05) { r.trade = 1; if (s.civs[0].met.includes(c) && s.civs[0].met.includes(d)) news(s, `The ${NATIONS[c].name} and the ${NATIONS[d].name} signed a trade pact.`, undefined, long(s)); }
    if (s.turn > (s.calm ? 30 : 16) && r.truce < s.turn && near <= (big(s) ? 32 : s.far ? 26 : s.wide ? 14 : 9) && ratio > (warlike ? 1.15 : 1.6) * (giant(s, d) ? .6 : 1) && rnd(s) < eager && (d || s.civs[0].met.includes(c))) { declare(s, c, d); continue; }
    if (d === 0 && !(s.calm && s.turn < s.last * .1) && s.civs[0].met.includes(c) && s.turn % Math.max(7, s.civs.length) === c && !s.cards.some(q => q.civ === c)) { const w = wares(s, c); let tb = null, line = '';
      if (!warlike && !r.trade) { tb = { give: [], get: [], both: [{ k: 'trade' }] }; line = 'Our merchants already know the road to your gates. Shall we make it official?'; }
      else if (warlike && ratio > 1.5 && s.civs[0].gold >= 20) { tb = { give: [{ k: 'gold', n: 20 }], get: [], both: [] }; line = 'My army is bored and your purse looks heavy. Help me with one and I will forget the other.'; }
      else { const a = w.give.find(i => i.k === 'tech'), b = w.get.find(i => i.k === 'tech'); if (a && b) { tb = { give: [a], get: [b], both: [] }; line = `You know ${TECH[a.id].n}. We know ${TECH[b.id].n}. Neither of us need stay ignorant.`; } }
      if (tb && (appraise(s, c, tb).ok)) offer(s, c, tb, line); } }
  const wild = tribesOf(s).map(x => [Math.min(...citiesOf(s, c).map(k => dist(k.tile, x.tile))), x]).filter(([d]) => d <= far(s, 5)).sort((a, b) => a[0] - b[0])[0]?.[1]; // they, too, have peoples in their way
  const hungry = citiesOf(s, c).length < room(s) && s.turn > 10;
  if (wild && hungry && !warlike && v.inf >= joinCost(wild) + 10 && rnd(s) < .08) { wild.mood[c] = Math.max(50, moodOf(wild, c)); v.inf -= 10; courtTribe(s, c, wild.id, 'join'); }
  for (const a of armiesOf(s, c)) { const foe = wars.sort((x, y) => forceOf(s, x) - forceOf(s, y))[0]; const guard = armiesOf(s, c).length > 1 && armiesOf(s, c)[0] === a; a.order = foe != null && !guard ? { k: 'conquer', civ: foe } : !wars.length && wild && tribe(s, wild.id) && (warlike || moodOf(wild, c) < -20) && hungry && oddsTribe(s, a, wild) > .6 ? { k: 'drive', tribe: wild.id } : { k: 'defend' }; a.stance = 'steady'; }
  for (const k of citiesOf(s, c).filter(k => k.make).slice(0, long(s) ? Math.ceil(v.gold / 100) : 1)) if (v.gold > 60) { k.prod += 15; v.gold -= 35; }
}
function offer(s, c, tb, line) { if (!tb.both.length && spare(s, 'offer')) return; // peace and pacts always reach you
  ask(s, { k: 'offer', civ: c, tb, who: NATIONS[c].leader, role: 'leader', title: `${NATIONS[c].leader} has a proposal`, text: line, opts: [{ n: 'Agree', act: 'deal' }, { n: 'Talk it over', act: 'talk' }, { n: 'Decline', act: 'no' }] }); }

// What the next few turns will bring, soonest first, so a quiet turn still shows the realm getting somewhere
function soon(s) {
  const l = [], v = s.civs[0], add = (need, gain, text) => { if (gain > 0) l.push([Math.max(1, Math.ceil(need / gain)), text]); };
  for (const k of citiesOf(s, 0)) { const y = income(s, k); if (y.grow > 0) add(growNeed(s, k) - k.food, y.grow, `${k.name} grows`); if (k.make) add(cost(s, k, k.make) - k.prod, y.p * (s.rate > 1 ? 1.5 : 1), `${MAKE(k.make, s)} in ${k.name}`); }
  if (v.now) add(price(s, 0, v.now) - v.sci, totals(s, 0).s * .65 * s.rate, TECH[v.now].n);
  for (const u of s.settlers) if (!u.civ && !u.home && u.to != null && u.eta > 0) l.push([u.eta, 'Settlers arrive']);
  return l.sort((a, b) => a[0] - b[0]).slice(0, 3); }

// ---------- the player's commands ----------
function answer(s, id, n) {
  const q = s.cards.find(x => x.id === id); if (!q) return null; const o = q.opts[n]; s.cards = s.cards.filter(x => x !== q); const a = q.army && s.armies.find(x => x.id === q.army), k = q.city && city(s, q.city);
  if (o.act === 'policy') s.civs[0].policy.push(o.arg); if (o.act === 'goal') setGoal(s, o.arg); if (o.act === 'go' && a) a.order.go = 1; if (o.act === 'build' && k && !k.town) { k.make = o.arg; k.note = 'You chose this yourself'; } if (o.act === 'perk' && a) a.perk.push(o.arg); if (o.act === 'leave') settle(s, q); if (o.act === 'path') setPath(s, o.arg); if (o.act === 'unpact') endPact(s, 0, q.civ); if (o.act === 'mission') plotOn(s, 0, q.civ, o.arg); if (q.k === 'spy') captives(s, q, o.act); if (['gift', 'envoy'].includes(o.act)) courtTribe(s, 0, q.tribe, o.act); if (o.act === 'refuse') { const x = tribe(s, q.tribe); if (x) sour(x, 0, -30); } if (o.act === 'call') s.over = { civ: o.arg, how: 'called' };
  if (q.k === 'meet') rel(s, 0, q.civ).trust += 5; if (q.k === 'hut') { if (q.kind) meetEnd(s, q, o); else meetEnd(s, { ...q, people: 'locals' }, o.act === 'gold' ? { ...o, g: 30 } : o); }
  if (o.act === 'deal') { const tb = legal(s, q.civ, q.tb); if (JSON.stringify(tb) === JSON.stringify(q.tb)) seal(s, q.civ, tb); else { log(s, 0, q.who, 'Things have changed since I offered. Let us talk again.', 'info'); } } if (o.act === 'no') rel(s, 0, q.civ).trust -= NATIONS[q.civ].style === 'warrior' ? 4 : 2;
  return { act: o.act, card: q };
}
const setGoal = (s, t) => { s.civs[0].goal = t; aim(s, 0); };
function setFocus(s, k, f) { k.focus = f; const keep = k.make && k.prod > cost(s, k, k.make) * .5; if (!keep) choose(s, k); }
// Envoys work on the nearest people while the realm wants to grow, or whenever the council is steering
function frontier(s) {
  const v = s.civs[0]; if (!(v.auto || share(v.directive, 'expand')) || v.paths.includes('lead')) return; const mine = citiesOf(s, 0), x = tribesOf(s).filter(x => x.met && mine.some(k => dist(k.tile, x.tile) <= far(s, 5))).sort((a, b) => moodOf(b, 0) - moodOf(a, 0) || Math.min(...mine.map(k => dist(k.tile, a.tile))) - Math.min(...mine.map(k => dist(k.tile, b.tile))))[0]; if (!x) return;
  if (moodOf(x, 0) >= 50) { if (v.inf >= joinCost(x) + 5) courtTribe(s, 0, x.id, 'join'); } else if (v.inf >= 20 && courtTribe(s, 0, x.id, 'envoy') && moodOf(x, 0) >= 50) log(s, 0, 'Envoys', `The ${x.who} count us as friends now. For ${joinCost(x)} influence they would join us.`, 'good', x.tile); }
// With no order from you, the council steers: grow, arm to match the neighbours, then learn. Choices you leave waiting get made after a while.
function steward(s) {
  const v = s.civs[0]; if (!v.auto || !citiesOf(s, 0).length) return; const foes = others(s, 0).filter(d => v.met.includes(d)), war = foes.some(d => atWar(s, 0, d)), t = clock(s) / (s.calm ? 1.35 : 1), strong = Math.max(0, ...foes.map(d => forceOf(s, d)));
  const near = s.armies.some(a => atWar(s, 0, a.civ) && citiesOf(s, 0).some(k => dist(k.tile, a.tile) <= far(s, 5))), f = near ? 'war' : t < 20 || citiesOf(s, 0).length < 4 && t < 35 ? 'expand' : forceOf(s, 0) < strong * (long(s) ? .8 : .3) ? 'war' : 'science'; if (f !== v.directive) { v.directive = f; citiesOf(s, 0).forEach(k => { if (!k.focus) setFocus(s, k, null); }); log(s, 0, 'The council', `With no order from you for the realm, we chose ${FOCUS[f].n.toLowerCase()} first. Cities you gave an order keep it.`, 'info'); }
  for (const q of s.cards.filter(q => q.k === 'offer' && !q.tb.give.length && !q.tb.get.length && atWar(s, 0, q.civ) === q.tb.both.some(i => i.k === 'peace'))) { log(s, 0, 'The council', `You had no answer for ${q.who}, so we agreed to ${atWar(s, 0, q.civ) ? 'peace' : 'a trade pact'}.`, 'info'); answer(s, q.id, 0); }
  if (war && v.inf >= 30 && v.rally <= s.turn) rally(s);
  if (war && long(s) && s.turn % 3 === 0) for (const d of foes.filter(d => atWar(s, 0, d) && s.turn - rel(s, 0, d).since > 4 && forceOf(s, d) > forceOf(s, 0) * .8)) for (const n of [0, 40, 100, 200]) { // losing or level wars are worth ending
    if (n > v.gold) break; const tb = legal(s, d, { give: n ? [{ k: 'gold', n }] : [], get: [], both: [{ k: 'peace' }] }); if (!tb.both.length || !appraise(s, d, tb).ok) continue; seal(s, d, tb); log(s, 0, 'The council', `With no order from you, we made peace with the ${NATIONS[d].name}${n ? ` for ${n} gold` : ''}.`, 'good'); break; }
  for (const q of s.cards.filter(q => ['policy', 'perk'].includes(q.k) && s.turn - (q.at ?? 0) >= 5)) { const n = Math.floor(rnd(s) * q.opts.length); log(s, 0, 'The council', `You left "${q.title}" open, so we chose ${q.opts[n].n}.`, 'info'); answer(s, q.id, n); }
  if (s.turn - (v.heard ?? 0) < 3) return; // you are giving orders, so the gold is yours to spend
  // otherwise it goes to work: first a town that is ready to be a city, then whatever helps soonest
  const town = citiesOf(s, 0).filter(k => k.town && k.pop >= 2).sort((a, b) => b.pop - a.pop)[0]; if (town && v.gold >= cityCost(s, 0) + 10 && charterTown(s, town)) log(s, 0, 'The council', `The treasury could spare it, so ${town.name} is now a full city.`, 'good', town.tile);
  for (let n = long(s) ? Math.min(8, Math.ceil(v.gold / 100)) : 1; n > 0 && v.gold > 45; n--) { const k = citiesOf(s, 0).filter(k => k.make && !k.town && !WONDER[k.make] && v.gold - rushCost(s, k) >= 15 && (!war || TROOP[k.make] || k.make === 'walls')).sort((a, b) => rushCost(s, b) - rushCost(s, a))[0]; if (k) { const m = MAKE(k.make, s).toLowerCase(), g = rushCost(s, k); if (!rush(s, k)) break; log(s, 0, 'Treasury', `We paid ${g} gold to finish the ${m} in ${k.name}.`, 'info', k.tile); } }
}
const setAuto = s => { s.civs[0].auto = 1; steward(s); }; // cities with an order of their own keep it
function setDirective(s, f, all) { s.civs[0].directive = f; s.civs[0].auto = 0; citiesOf(s, 0).forEach(k => { if (all) k.focus = null; if (!k.focus) setFocus(s, k, null); }); }
function setOrder(s, a, o, stance) { a.order = o; if (stance) a.stance = stance; a.note = 'New orders received'; }
function migrate(g) { // saves from the first version still open
  if (g.v === 1) { Object.assign(g, { v: 2, lead: 'ask', last: 70, rate: 1 }); g.level ??= 1; g.civs.forEach(v => Object.assign(v, { inf: 10, rally: 0 })); g.cities.forEach(k => { Object.assign(k, { town: null, locks: [], manual: false }); k.pool.bow = 0; }); g.armies.forEach(a => { a.bow = 0; a.perk = []; }); } if (g.v === 2) g = realNames(g); if (g.v === 3) { g.v = 4; g.civs.forEach(v => Object.assign(v, { cul: 0, path: null, held: 0 })); } if (g.v === 4) Object.assign(g, { v: 5, nat: CLASSIC, era: 'mix', map: 'random' });
  if (g.v === 5) { g.v = 6; g.far = 0; if (g.map === 'europe') g.map = 'europe1'; // the first real map was much coarser; games begun on it stay on it
    g.civs.forEach(v => { v.paths = v.path ? [v.path] : []; v.held = v.path ? { [v.path]: v.held || 0 } : {}; v.said = {}; delete v.path; });
    g.cities.forEach(k => { k.lean = { [k.town || k.charter || 'none']: 20 }; k.rep = k.charter ? 1 : 0; k.spot = spotOf(k.name); }); g.cards = g.cards.filter(q => !['charter', 'town'].includes(q.k));
    g.armies.forEach(a => { if (!a.civ && ['take', 'conquer', 'raid'].includes(a.order.k)) a.order.wait = 1; }); }
  if (g.v === 6) { g.v = 7; g.tribes = []; seat(g.nat, g.era, g.map); plant(g, g.era, isReal(g.map) ? 0 : 3); } // peoples settle where the player has not been yet
  if (long(g) && !g.deposits) { seat(g.nat, g.era, g.map); lay(g); } // long games saved before the key goods get them now
  return g; }
// Games begun with the first, made-up names are carried over to real ones, including in cards, reports and talks
function realNames(g) {
  const towns = [['Haldenmoor', 'Tarn', 'Oxbury', 'Fennick', 'Greywater', 'Lunt', 'Marrow Hill', 'Pell'], ['Ossar', 'Quillon', 'Vessa', 'Damsel Rock', 'Iriby', 'Coin', 'Sable'], ['Kethrin', 'Barrow', 'Ashgate', 'Dunmarch', 'Ruk', 'Stannet', 'Holt']];
  const to = new Map([['Ossary League', NATIONS[1].name], ['Kethi Dominion', NATIONS[2].name], ['Ysolt Marr', NATIONS[1].leader], ['Tovan Rhee', NATIONS[2].leader], ['Ossary', NATIONS[1].adj], ['Kethi', NATIONS[2].adj], ['Halden', NATIONS[0].adj], ['The Grand Theory', TECH.theory.n]]);
  towns.forEach((l, c) => l.forEach((n, i) => to.set(n, NATIONS[c].cities[i]))); ['Wren', 'Fitch', 'Merle', 'Sorrel', 'Teal'].forEach((n, i) => to.set(n, SCOUTS[i])); g.names = {};
  g.cities.forEach(k => { if (!to.has(k.mayor)) to.set(k.mayor, nextName(g, k.civ, 'mayors')); }); g.armies.forEach(a => { if (!to.has(a.name)) to.set(a.name, nextName(g, a.civ, 'generals')); });
  const old = [...to.keys()].sort((a, b) => b.length - a.length), any = new RegExp('\\b(' + old.join('|') + ')\\b', 'g'), names = g.names; g = JSON.parse(JSON.stringify(g).replace(any, n => to.get(n))); g.names = names; g.v = 3; return g; }
function extend(s, last) { // carry a short game on to a longer one, even after it has ended, unless a capital decided it
  if (last <= s.last || s.over?.how === 'conquest' || !alive(s, 0)) return false; Object.assign(s, { last, rate: 1, over: null }); lay(s); s.civs.forEach((v, c) => { v.held = {}; if (alive(s, c)) aim(s, c); }); return true; }
function rush(s, k) { if (!k.make) return false; const c = rushCost(s, k); if (s.civs[0].gold < c) return false; s.civs[0].gold -= c; k.prod = cost(s, k, k.make); return true; }
const rushCost = (s, k) => k.make ? Math.max(4, Math.ceil((cost(s, k, k.make) - k.prod) * 1.8)) : 0;
const score = (s, c) => Math.round(citiesOf(s, c).reduce((a, k) => a + 4 + (k.first !== c ? 6 : 0) + k.pop * 1.5 + k.b.length, 0) + s.civs[c].tech.reduce((a, t) => a + TECH[t].age * 2, 0) + s.tiles.filter(t => t.o === c).length * .3);

// With an ambition that needs friends, envoys go out on their own to whoever trusts us least
function envoys(s) { const lead = s.civs[0].paths.includes('lead'), d = others(s, 0).filter(d => s.civs[0].met.includes(d) && !atWar(s, 0, d) && rel(s, 0, d).trust < (lead ? 72 : 45) && !(s.turn - rel(s, 0, d).envoy < 5)).sort((a, b) => rel(s, 0, a).trust - rel(s, 0, b).trust)[0];
  if (d != null && s.civs[0].inf >= (lead && pathParts(s, 0, 'lead')[0].ok ? 58 : 20) && goodwill(s, d)) log(s, 0, 'Envoys', `We visited ${NATIONS[d].leader} with gifts, for 15 influence.`, 'info'); }

function endTurn(s) {
  if (s.over) return s; s.hist = [...s.log, ...(s.hist || [])].slice(0, 200); s.log = []; for (const q of s.cards.filter(q => q.k === 'battle')) settle(s, q); if (s.over) return s; steward(s); frontier(s);
  for (const q of s.cards.filter(q => q.k === 'offer')) s.cards = s.cards.filter(x => x !== q); for (const q of s.cards.filter(q => q.miss != null)) answer(s, q.id, q.miss); s.cards = s.cards.filter(q => ['policy', 'perk', 'path'].includes(q.k));
  for (let c = 0; c < s.civs.length; c++) { if (!alive(s, c)) continue; if (c) rivalMind(s, c);
    for (const a of armiesOf(s, c)) if (s.armies.includes(a) && !s.over) { a.won = 0; runArmy(s, a); if (a.won && s.armies.includes(a) && !s.over && ['take', 'conquer', 'clear'].includes(a.order.k)) runArmy(s, a); } if (s.over) return s; // a victory leaves time to press on
    if (c === 0) for (const u of [...s.scouts]) runScout(s, u); for (const u of s.settlers.filter(x => x.civ === c)) runSettler(s, u);
    for (const a of armiesOf(s, c)) { const b = s.armies.find(x => x !== a && x.civ === c && x.tile === a.tile); if (b && s.armies.includes(a) && troops(a) + troops(b) <= crowd(s, c) * 1.25) { for (const t in TROOP) a[t] += b[t]; a.xp = Math.max(a.xp, b.xp); kill(s, b); log(s, c, 'Gen. ' + a.name, `${b.name}'s army has joined mine.`, 'info', a.tile); } }
    if (!c && s.civs[0].paths.some(p => ['lead', 'trade'].includes(p))) envoys(s); const t = totals(s, c), v = s.civs[c]; for (const k of citiesOf(s, c)) runCity(s, k); muster(s, c);
    const ease = c ? [.8, 1, 1.2][s.level] : 1; v.gold += t.net > 0 ? t.net * ease : t.net; if (v.gold < 0) { const a = armiesOf(s, c).sort((x, y) => troops(y) - troops(x))[0]; if (a && troops(a) > 1) { lose(s, a, 1); log(s, c, 'Treasury', 'We could not pay everyone. Some troops went home.', 'bad'); } v.gold = 0; }
    if (long(s) && v.gold > 300) { const n = (v.gold - 300) * .15; v.gold -= n; v.sci += n * (v.slowed > s.turn ? .2 : .4); if (!c && !v.patron) { v.patron = 1; log(s, 0, 'Treasury', 'We have more gold than we can use. From now on, part of anything above 300 pays for research.', 'good'); } } // idle gold becomes patronage
    v.sci += t.s * .65 * ease * (c ? 1 - .015 * Math.max(0, s.civs.length - 3) : 1) * s.rate; // many rivals each learn a little slower, or one of them would always be early
     v.inf += infGain(s, c); if (!v.now) aim(s, c); while (v.now && v.sci >= price(s, c, v.now) && !s.over) { v.sci -= price(s, c, v.now); learn(s, c, v.now); } if (s.over) return s; }
  for (const key in s.rel) { const r = s.rel[key]; if (r.trade && r.trust < 60) r.trust += .7; r.sway = (r.sway || 0) * .8; r.tribute = r.tribute.filter(t => t.until > s.turn); }
  runTribes(s); uprisings(s); runRaids(s); s.turn++; look(s); callers(s); runAgents(s); runGoods(s); runPaths(s); if (s.over) return s; alarms(s);
  if (!s.civs[0].paths.length && !s.askedPath && s.ask !== 'rare' && s.turn >= pathOpens(s) - 8 && s.civs[0].met.length) { s.askedPath = 1; ask(s, { k: 'path', who: 'The council', role: 'council', title: 'What should the realm strive for?', text: 'Pick one peaceful way to win, or several. Everyone will lean toward them, sharing their effort. You can change this in Court, and research or conquest still win too.', multi: 1, opts: Object.entries(PATH).map(([a, x]) => ({ n: x.n, note: x.d, act: 'path', arg: a })) }); }
  const enemy = others(s, 0).filter(d => atWar(s, 0, d)); if (!enemy.length && s.civs[0].gold > 90 && s.turn % 6 === 0 && s.ask !== 'rare') { const k = citiesOf(s, 0).filter(k => k.make && !TROOP[k.make]).sort((a, b) => rushCost(s, b) - rushCost(s, a))[0]; if (k && !spare(s, 'spend')) ask(s, { k: 'spend', city: k.id, who: k.mayor, role: 'mayor', title: `Pay to finish in ${k.name}?`, text: `The treasury is full. ${rushCost(s, k)} gold would finish our ${MAKE(k.make, s).toLowerCase()} at once.`, tile: k.tile, opts: [{ n: `Pay ${rushCost(s, k)} gold`, act: 'rush' }, { n: 'Keep saving', act: 'ok' }] }); }
  if (clock(s) > 18 && s.turn < s.last - 4 && s.turn % Math.round(10 * span(s)) === 0 && !s.over) { const r = others(s, 0), top = Math.max(1, ...r.map(c => score(s, c))), force = Math.max(1, ...r.map(c => forceOf(s, c))), me = score(s, 0), lead = r.sort((a, b) => score(s, b) - score(s, a))[0];
    if (me > top * 1.7 && forceOf(s, 0) > force * 1.3) ask(s, { k: 'call', who: 'The council', role: 'council', title: 'The outcome is clear', text: 'No rival can catch us now. We could call it a victory, or play it out.', opts: [{ n: 'Call it a victory', act: 'call', arg: 0 }, { n: 'Play on', act: 'ok' }] }); else if (top > me * 2.2 && force > forceOf(s, 0) * 2) ask(s, { k: 'call', who: 'The council', role: 'council', title: 'We are far behind', text: 'It would take something remarkable to turn this around. You can stop here, or try anyway.', opts: [{ n: 'Fight on', act: 'ok' }, { n: 'Concede', act: 'call', arg: lead }] }); }
  if (s.turn > s.last && !s.over) { const w = s.civs.map((_, c) => c).filter(c => alive(s, c)).sort((a, b) => score(s, b) - score(s, a))[0]; s.over = { civ: w, how: 'score' }; } return s;
}

// Orders as data, so buttons, the offline parser and the AI clerk all go through one door
function command(s, o) {
  const said = [], mine = citiesOf(s, 0); if (!o || typeof o !== 'object') return said;
  const find = (l, n, f) => l.find(x => f(x).toLowerCase() === String(n || '').toLowerCase()) || l.find(x => n && f(x).toLowerCase().includes(String(n).toLowerCase())); const nat = n => { const i = NATIONS.findIndex((x, c) => c && (x.name === n || x.adj === n || String(n || '').toLowerCase().includes(x.key))); return i > 0 && s.civs[0].met.includes(i) && alive(s, i) ? i : null; };
  if (o.do === 'mayors' && typeof o.focus === 'string' && parts(o.focus).slice(0, 2).every(x => FOCUS[x])) { o.focus = parts(o.focus).slice(0, 2).join('+'); if (o.city) { const k = find(mine, o.city, x => x.name) || find(mine, o.city, x => x.mayor); if (k) { setFocus(s, k, o.focus); said.push(`${k.mayor}, ${k.name}: ${focusName(o.focus).toLowerCase()} first`); } } else { setDirective(s, o.focus, true); said.push(`All mayors: ${focusName(o.focus).toLowerCase()} first`); } }
  if (o.do === 'general') { const l = o.name ? [find(armiesOf(s, 0), o.name, x => x.name)].filter(Boolean) : armiesOf(s, 0), st = ['careful', 'steady', 'bold'].includes(o.stance) ? o.stance : null; for (const a of l) { let g = null, t = ''; if (o.order === 'take') { const k = s.cities.find(k => k.civ && s.seen[k.tile] && k.name.toLowerCase() === String(o.target || '').toLowerCase()); const x = !k && tribesOf(s).find(x => s.seen[x.tile] && x.who.toLowerCase() === String(o.target || '').toLowerCase()); if (k) { g = { k: 'take', city: k.id }; t = `take ${k.name}`; } else if (x) { g = { k: 'drive', tribe: x.id }; t = `beat the ${x.who}`; } } if (o.order === 'clear') { g = { k: 'clear' }; t = 'clear the way for settlers'; } if (['conquer', 'raid'].includes(o.order)) { const c = nat(o.target); if (c) { g = { k: o.order, civ: c }; t = `${o.order} the ${NATIONS[c].name}`; } } if (o.order === 'defend') { g = { k: 'defend' }; t = 'defend the realm'; } if (o.order === 'hold') { const k = find(mine, o.target, x => x.name); g = { k: 'hold', tile: k ? k.tile : a.tile }; t = k ? `hold ${k.name}` : 'hold position'; }
      if (g) { setOrder(s, a, g, st); said.push(`Gen. ${a.name}: ${t}${st ? ', ' + st : ''}`); } else if (st && !o.order) { a.stance = st; said.push(`Gen. ${a.name}: be ${st}`); } } }
  if (o.do === 'scouts') { const l = o.name ? [find(s.scouts, o.name, x => x.name)].filter(Boolean) : s.scouts; for (const u of l) { const c = o.watch && nat(o.watch); u.done = 0; if (c) { u.order = { k: 'watch', civ: c }; said.push(`${u.name}: watch the ${NATIONS[c].name}`); } else { u.order = { k: 'explore', dir: DIRS[o.dir] ? o.dir : null }; said.push(`${u.name}: explore${DIRS[o.dir] ? ' ' + o.dir : ''}`); } } }
  if (o.do === 'mission') { const c = nat(o.target), k = MISSION[o.kind] ? o.kind : c && menace(s, c).k; if (c && plotOn(s, 0, c, k)) said.push(`Spymaster: ${MISSION[k].n.toLowerCase()}, against the ${NATIONS[c].name}`); }
  if (o.do === 'guard' && long(s)) { s.civs[0].guard = o.on === false ? 0 : 1; said.push(`Spymaster: ${o.on === false ? 'stand the guards down' : 'guard against foreign agents'}`); }
  if (o.do === 'embargo') { const c = nat(o.target); if (c && s.deposits) { refuse(s, 0, c, o.on !== false); said.push(`Merchants: ${o.on === false ? 'sell key goods to' : 'no key goods for'} the ${NATIONS[c].name}`); } }
  if (o.do === 'research') { const t = techs(s).find(t => t === o.goal || TECH[t].n.toLowerCase() === String(o.goal || '').toLowerCase()); if (t && !has(s, 0, t)) { setGoal(s, t); said.push(`Scholars: work toward ${TECH[t].n}`); } } return said;
}
function parseLocal(s, text) { // works without the AI: one order per clause
  const out = []; for (const raw of text.toLowerCase().split(/[.;\n]|, (?=(?:tell|send|and|gen|general|mayor|scout|all|have|research|learn|scholar)s?\b)|\band (?=(?:tell|send|gen|mayor|scout|have|research|learn|scholar))/)) { const q = (raw || '').trim(); if (!q) continue; const hit = (l, f) => l.find(x => f(x).toLowerCase().split(' ').some(w => w.length > 2 && new RegExp('\\b' + w + '\\b').test(q))), dir = Object.keys(DIRS).find(d => q.includes(d)), nat = NATIONS.findIndex((n, i) => i && q.includes(n.key)), focus = [['science', /scien|research|learn|librar|scholar/], ['war', /\bwar\b|troop|soldier|militar|army|arm\b/], ['wealth', /gold|money|wealth|trade|market/], ['growth', /grow|food|people/], ['expand', /expand|settl|new cit/], ['production', /produc|industr|workshop|mine\b|mines|build/], ['balanced', /balanc/]].find(([, r]) => r.test(q))?.[0];
    const g = hit(armiesOf(s, 0), x => x.name), u = hit(s.scouts, x => x.name), st = /bold|risk|aggress/.test(q) ? 'bold' : /careful|cautio|safe/.test(q) ? 'careful' : null, tc = s.cities.find(k => k.civ && s.seen[k.tile] && q.includes(k.name.toLowerCase())) || tribesOf(s).map(x => ({ name: x.who, tile: x.tile })).find(x => s.seen[x.tile] && q.includes(x.name.toLowerCase())), mc = citiesOf(s, 0).find(k => q.includes(k.name.toLowerCase())), tech = techs(s).find(t => q.includes(TECH[t].n.toLowerCase()));
    if (nat > 0 && /embargo|(stop|refuse|no longer|don.?t).*(sell|suppl)|sell.*again/.test(q)) { out.push({ do: 'embargo', target: NATIONS[nat].name, on: !/again|lift|end the/.test(q) }); continue; }
    if (!u && !/scout/.test(q) && /sabotag|\bagents?\b|\bspies\b|undermin|scandal|rumou?r|revolt|riot|hinder/.test(q)) { if (/guard|catch|watch for|protect/.test(q)) { out.push({ do: 'guard' }); continue; } if (nat > 0) { out.push({ do: 'mission', target: NATIONS[nat].name, kind: [['scandal', /scandal|cultur/], ['revolt', /revolt|riot|uprising/], ['rumour', /rumou?r|\blies\b|turn/], ['trade', /trade|merchant|pact/], ['works', /works|mine|coal|iron|oil|horse|saltpet|wonder|factor|industr/], ['science', /scien|research|learn|scholar/]].find(([, x]) => x.test(q))?.[0] || null }); continue; } }
    if (/scout|explor/.test(q) || u) { out.push({ do: 'scouts', name: u?.name, dir, watch: /watch|spy|border/.test(q) && nat > 0 ? NATIONS[nat].name : null }); continue; }
    if (g || /general|army|armies|attack|conquer|raid|defend|capture/.test(q) && !/mayor/.test(q)) { out.push({ do: 'general', name: g?.name, stance: st, order: /raid|pillage/.test(q) && nat > 0 ? 'raid' : /clear the way/.test(q) ? 'clear' : tc ? 'take' : /hold|guard|stay/.test(q) && mc ? 'hold' : /defend|protect|home/.test(q) ? 'defend' : nat > 0 ? 'conquer' : null, target: /raid|pillage/.test(q) && nat > 0 ? NATIONS[nat].name : tc ? tc.name : mc && /hold|guard|stay/.test(q) ? mc.name : nat > 0 ? NATIONS[nat].name : null }); continue; }
    if (tech && /research|learn|scholar|discover|toward/.test(q) || tech && !focus) { out.push({ do: 'research', goal: tech }); continue; } if (focus) out.push({ do: 'mayors', city: mc?.name || hit(citiesOf(s, 0), x => x.mayor)?.name, focus }); } return out;
}
if (typeof module !== 'undefined') module.exports = { infParts, infGain, culParts, culGain, soon, growNeed, VITAL, MISSION, supply, lacks, working, sources, wants, refuse, lay, canPlot, plotOn, sneak, strike, menace, errand, hurtBy, lasting, runAgents, runGoods, covets, extend, lastTech, techs, clock, steps, resupply, yields, pathOpens, ageOf, raise, price, tribesOf, tribe, tribeAt, oddsTribe, courtTribe, runTribes, trespass, moodOf, mostRivals, usualRivals, capsNeeded, learn, landNeeded, crowd, way, mothers, motherOf, restless, uprisings, PEOPLES, setOrder, setFocus, MEET, hut, runRaids, site, walk, openLand, blend, closest, toGo, evolve, claim, within, get W() { return W; }, get H() { return H; }, X, Y, NB, dist, TECH, BUILD, TROOP, FOCUS, CHARTER, POLICY, TRAITS, NATIONS, PERKS, TOWN, SCOUTS, WONDER, PATH, setPath, pathParts, wonders, people, endPact, migrate, charterTown, goodwill, rally, settle, power, might, oddsArmy, NEAR, cityAt, armyAt, take, kill, veteran, news, newGame, endTurn, answer, command, parseLocal, totals, income, score, citiesOf, armiesOf, others, atWar, declare, rel, wares, appraise, worth, legal, seal, setGoal, setDirective, setAuto, seat, lineup, ROSTER, ERAS, MAPS, EUROPE, eraNations, forceOf, troops, alive, has, pathTo, oddsCity, city, rush };
