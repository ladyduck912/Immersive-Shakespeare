// The story: rooms, people, clues and every word on screen.
//
//   P(who, text, ref)  a line from the play. ref is act.scene. Shown on parchment.
//   G(text)            written for this game. Shown on the dark panel.
//   {word|meaning}     a word the player can tap for its meaning.
//   ask([...])         choices. Each has t (text), an optional ref if it is from the play, and then (more steps).
//   act(fn)            changes the game. `s` below gives has, flag, set, give, take, prove, calling, name.
//
// People other than the player only ever speak lines from the play.
export const P = (who, t, ref) => ({ who, t, ref });
export const G = (t, who) => ({ who, t });
export const ask = options => ({ ask: options });
export const act = run => ({ run });

export const PEOPLE = {
  prince: { name: 'Prince Escalus', look: { skin: '#d9a07a', hair: '#8b8076', style: 'short', cloak: '#7a2036', hat: 'toque', chain: 1, beard: 'full', age: 1, front: '#3a2540', ruff: 1 } },
  friar: { name: 'Friar Laurence', look: { skin: '#cf9874', hair: '#8d837a', style: 'tonsure', cloak: '#7a6048', hat: 'cowl', rope: 1, age: 1, sad: 1 } },
  guard: { name: 'Capulet’s man', look: { skin: '#b98260', hair: '#3a2820', style: 'short', cloak: '#6e2a30', hat: 'helm', beard: 'full', holds: 'lantern' } },
  balthasar: { name: 'Balthasar, Romeo’s servant', look: { skin: '#a86b48', hair: '#241712', style: 'curls', cloak: '#2f5a66', sad: 1, holds: 'letter' } },
  john: { name: 'Friar John', look: { skin: '#8a5a3c', hair: '#2a1a14', style: 'tonsure', cloak: '#6d6256', hat: 'cowl', rope: 1, sad: 1, beard: 'full' } },
  nurse: { name: 'Juliet’s Nurse', look: { skin: '#e0ab88', hair: '#9a9088', style: 'none', cloak: '#5b4a66', hat: 'coif', age: 1, sad: 1 } },
  watch: { name: 'First Watchman' }, watch3: { name: 'Third Watchman' }, capulet: { name: 'Capulet' }, montague: { name: 'Montague' },
  juliet: { name: 'Juliet' }, romeo: { name: 'Romeo' }, paris: { name: 'Paris' }, chorus: { name: 'Chorus' }
};

export const ITEMS = {
  ring: { name: 'Ruby ring', text: 'A woman’s ring, found on the floor of the tomb. Somebody will know whose it was.', icon: '<circle cx="24" cy="29" r="12" fill="none" stroke="#e0b255" stroke-width="5"/><path d="M17 13l4-6h6l4 6-7 7z" fill="#d83c4c"/>' },
  key: { name: 'Nurse’s key', text: 'A small brass key. The Nurse looked at the chest when she gave it to you.', icon: '<circle cx="15" cy="16" r="8" fill="none" stroke="#e0b255" stroke-width="5"/><path d="M21 22l17 17M32 33l6-6M37 38l5-5" stroke="#e0b255" stroke-width="5" fill="none"/>' },
  page: { name: 'Torn page', play: ['friar', '…{two and forty|forty-two} hours, and then awake as from a pleasant sleep.', '4.1'], text: 'Torn from a book. It was wrapped round an empty vial in Juliet’s chest.', icon: '<path d="M10 6h26l-3 8 5 6-4 8 3 6-5 8H10z" fill="#efe0bd"/><path d="M15 14h13M15 21h15M15 28h12" stroke="#7a5a3c" stroke-width="3"/>' },
  letter: { name: 'Returned letter', text: 'Friar Laurence’s letter to Romeo. The seal has never been broken by the man it was written to.', icon: '<path d="M6 9h36v30H6z" fill="#efe0bd"/><path d="M6 9h36v11H6z" fill="#d3c097"/><path d="M6 20h36M17 20v19M31 20v19" fill="none" stroke="#9a7d55" stroke-width="2.5"/><circle cx="24" cy="21" r="6" fill="#a82833"/>' }
};

// The five links in the chain, in the order they happened.
export const PROOF = {
  marriage: { name: 'A secret marriage', text: 'Romeo and Juliet were married in Friar Laurence’s cell. The Nurse helped.', play: ['nurse', 'There stays a husband to make you a wife.', '2.5'] },
  potion: { name: 'A borrowed death', text: 'Juliet drank a potion that made her seem dead for forty-two hours. She was buried alive, and asleep.', play: ['friar', 'And in this borrowed likeness of shrunk death thou shalt continue two and forty hours.', '4.1'] },
  letter: { name: 'A letter stopped', text: 'The letter telling Romeo the plan never left Verona. Plague officers shut its messenger in a house.', play: ['john', 'I could not send it. Here it is again.', '5.2'] },
  news: { name: 'The wrong news', text: 'Balthasar had seen Juliet buried. He rode to Mantua and told Romeo that she was dead.', play: ['balthasar', 'I brought my master news of Juliet’s death.', '5.3'] },
  poison: { name: 'A cup of poison', text: 'Romeo came back to the tomb with poison he had bought, and died before Juliet woke.', play: ['juliet', 'Poison, I see, hath been his {timeless|too early} end.', '5.3'] }
};
export const ORDER = Object.keys(PROOF);

// Places on the map. A place appears once its flag is set.
export const PLACES = { tomb: null, cell: 'openCell', chamber: 'openHouse' };

export const CALLINGS = {
  physician: { name: 'Physician', text: 'You notice what bodies, cups and herbs have to tell.' },
  scribe: { name: 'Scribe', text: 'You notice handwriting, seals and torn edges.' },
  player: { name: 'Travelling player', text: 'You notice costumes, and people who are acting.' }
};

export const PROLOGUE = [
  P('chorus', 'Two households, both alike in {dignity|rank}, in fair Verona, where we lay our scene, from ancient grudge break to new {mutiny|fighting}, where civil blood makes civil hands unclean.', 'Prologue'),
  P('chorus', 'From forth the fatal loins of these two foes a pair of {star-crossed|doomed by the stars} lovers take their life.', 'Prologue'),
  G('That story ended last night. You came to Verona on other business, and a guard has just woken you. The Prince wants a stranger’s eyes, someone who belongs to neither house.')
];

export const INTRO = s => [
  P('prince', 'What {misadventure|bad luck} is so early up, that calls our person from our morning rest?', '5.3'),
  P('watch', '{Sovereign|Your Highness}, here lies the {County|Count} Paris slain, and Romeo dead, and Juliet, dead before, warm and new killed.', '5.3'),
  G('Dead before, and new killed. Juliet’s funeral was two days ago. How can she have died last night?'),
  P('prince', 'Search, seek, and know how this foul murder comes.', '5.3'),
  G('He is looking at you.'),
  ask([
    { t: 'What’s here?', ref: '5.3', then: [G('You kneel by the bier and look at the things scattered around it. The Prince nods slowly.')] },
    { t: `My name is ${s.name}. I belong to neither house.`, then: [G('The Prince looks at you a moment longer, and nods. That is why he sent for you.')] }
  ]),
  P('prince', 'Seal up the mouth of {outrage|loud grief} for a while, till we can clear these {ambiguities|puzzles} and know their spring, their head, their true {descent|origin}.', '5.3'),
  act(s => s.set('begun')),
  G('Find the five things that led here, one after another. Drag to look around. Tap anything that glimmers.')
];

const FINALE = s => [
  P('prince', 'This letter doth make good the friar’s words, their course of love, the tidings of her death.', '5.3'),
  P('friar', 'And if {aught|anything} in this miscarried by my fault, let my old life be sacrificed some hour before his time unto the {rigor|harshness} of severest law.', '5.3'),
  P('prince', 'We {still|always} have known thee for a holy man.', '5.3'),
  G('The heads of both houses have come down the steps. They are standing on opposite sides of the bier.'),
  P('prince', 'Where be these enemies? Capulet, Montague, see what a {scourge|punishment} is laid upon your hate, that heaven finds means to kill your joys with love.', '5.3'),
  P('capulet', 'O brother Montague, give me thy hand.', '5.3'),
  P('montague', 'But I can give thee more, for I will raise her statue in pure gold.', '5.3'),
  P('prince', 'A {glooming|dark, sad} peace this morning with it brings. The sun for sorrow will not show his head.', '5.3'),
  P('prince', 'For never was a story of more woe than this of Juliet and her Romeo.', '5.3'),
  act(s => s.finish())
];
export const finale = FINALE;

export const ROOMS = {
  tomb: {
    name: 'The Capulet tomb', start: 640,
    cast: [['prince', 405], ['balthasar', 1318], ['friar', 1568]],
    ambient: [.46, .44, .56],
    lights: [[560, 510, 480, 1], [1190, 510, 480, 1], [258, 505, 340, .7], [60, 330, 420, .75, 'day'], [1568, 420, 330, .5]],
    flames: [[526, 510], [560, 494], [594, 510], [1156, 510], [1190, 494], [1224, 510], [232, 516], [258, 498], [284, 522]],
    spots: [
      { id: 'prince', who: 'prince', label: 'Talk to the Prince' },
      { id: 'balthasar', who: 'balthasar', label: 'Talk to Balthasar' },
      { id: 'friar', who: 'friar', label: 'Talk to Friar Laurence' },
      { id: 'stairs', label: 'The stair to the churchyard', r: [0, 200, 170, 560], say: () => [P('watch', 'The ground is bloody. Search about the churchyard.', '5.3'), G('Grey light, a yew tree, and a great many boots in the mud. The way out into Verona.'), ask([{ t: 'Go out into the city', then: [act(s => s.map())] }, { t: 'Stay in the tomb', then: [] }])] },
      { id: 'angel', label: 'The stone angel', r: [750, 225, 240, 330], say: () => [P('juliet', '{Bondage|Being kept under control} is hoarse and may not speak aloud, else would I tear the cave where Echo lies.', '2.2'), G('The angel’s face has been worn smooth by hands. Generations of Capulets have been carried in under it.')] },
      { id: 'bier', label: 'The covered bier', r: [590, 600, 500, 140], say: () => [G('Two people lie side by side under one sheet. You leave it where it is.'), P('romeo', 'Death, that hath sucked the honey of thy breath, hath had no power yet upon thy beauty.', '5.3'), G('Romeo was puzzled that she still looked alive. He was right to be.')] },
      { id: 'cup', label: 'A golden cup', r: [1030, 790, 105, 105], say: s => [G('A cup, on its side of the step, with a sour smell and nothing left in it.'), P('juliet', 'What’s here? A cup closed in my true love’s hand? Poison, I see, hath been his {timeless|too early} end.', '5.3'), ...(s.calling === 'physician' ? [G('As a physician, you know that smell. It works in moments. Nobody could have brought him back.')] : []), act(s => s.prove('poison'))] },
      { id: 'ring', label: 'Something small and gold', r: [900, 872, 75, 55], gone: s => s.flag('ring'), say: s => [G('A ring with a ruby, too small for a man’s hand. It must have come here with Romeo.'), P('juliet', 'O, find him! Give this ring to my true knight, and bid him come to take his last farewell.', '3.2'), ...(s.calling === 'player' ? [G('As a player, you know a love token when you see one. A ring like this needs a messenger, someone Juliet trusted.')] : []), G('Someone in the Capulet house would know this ring.'), act(s => { s.set('ring'); s.give('ring'); s.open('chamber'); })] },
      { id: 'flowers', label: 'Scattered flowers', r: [545, 842, 280, 75], say: () => [P('paris', 'Sweet flower, with flowers thy bridal bed I strew.', '5.3'), G('Count Paris was supposed to marry Juliet this week. He came here to mourn her, and met Romeo at the door.')] },
      { id: 'mattock', label: 'A mattock and a spade', r: [1195, 600, 95, 270], say: () => [P('watch3', 'We took this {mattock|a digging tool, like a pickaxe} and this spade from him as he was coming from this churchyard’s side.', '5.3'), G('“Him” is Friar Laurence. A holy man, with digging tools, at a grave, in the middle of the night.')] }
    ]
  },
  cell: {
    name: 'Friar Laurence’s cell', start: 520,
    cast: [['john', 480]],
    ambient: [.52, .48, .5],
    lights: [[624, 585, 520, 1], [1144, 600, 520, 1], [230, 340, 460, .7, 'day'], [1331, 688, 260, .35], [1560, 700, 300, .4]],
    flames: [[624, 582], [1144, 598]],
    spots: [
      { id: 'john', who: 'john', label: 'Talk to Friar John' },
      { id: 'window', label: 'The garden window', r: [100, 170, 260, 380], say: () => [P('friar', 'The grey-eyed morn smiles on the frowning night, check’ring the eastern clouds with streaks of light.', '2.3'), G('A small walled garden. Every plant in it is good for something, or bad for someone.')] },
      { id: 'shelves', label: 'Shelves of jars', r: [650, 215, 430, 330], say: s => [P('friar', 'O, {mickle|great} is the powerful grace that lies in plants, herbs, stones, and their true qualities.', '2.3'), ...(s.calling === 'physician' ? [G('As a physician, you can read the gaps. The strongest sleeping herbs are the ones he has used up.')] : [G('Dozens of painted jars, each with its name on a scroll. A few have been scraped empty.')])] },
      { id: 'herbal', label: 'An open book', r: [665, 575, 235, 72], say: s => [P('friar', 'And in this borrowed {likeness|appearance} of shrunk death thou shalt continue…', '4.1'), G('The next words are missing. The corner of the page has been torn away.'), ...(s.calling === 'scribe' ? [G('As a scribe, you can see that it was torn carefully, along a ruler. He meant someone to take that corner with them.')] : []), act(s => s.set('herbal'))] },
      { id: 'mortar', label: 'Mortar and pestle', r: [925, 535, 100, 112], say: s => [P('friar', 'Within the infant {rind|skin} of this weak flower poison hath residence and medicine power.', '2.3'), G('The bowl is stained purple. The same plant can heal or kill, and he knows exactly how much does which.'),
        ...(s.flag('chest') && !s.proved('potion') ? [G('You have the vial. If you follow what he told Juliet, line by line, you can find out what she drank.'), ask([{ t: 'Mix the draught again', then: [act(s => s.mix())] }, { t: 'Leave it for now', then: [] }])] : [])] },
      { id: 'skull', label: 'A skull', r: [1038, 580, 82, 70], say: () => [P('friar', 'The earth that’s nature’s mother is her tomb; what is her burying grave, that is her womb.', '2.3'), G('He keeps it on the table where he eats.')] },
      { id: 'cross', label: 'The wooden cross', r: [1155, 230, 125, 195], say: s => [P('friar', 'These violent delights have violent ends, and in their triumph die, like fire and powder.', '2.6'), G('Two people have knelt on the floor here lately. There are two worn places in the dust, very close together.')] },
      { id: 'box', label: 'A strongbox', r: [1240, 590, 185, 170], say: s => s.flag('box') ? [G('The strongbox is open and empty. You have the letter.')] : [act(s => s.lock())] },
      { id: 'basket', label: 'A basket of flowers', r: [1475, 680, 175, 200], say: () => [P('friar', 'I must {upfill|fill up} this {osier cage|willow basket} of ours with {baleful|poisonous} weeds and precious-juicèd flowers.', '2.3'), G('Picked at dawn some days ago, and forgotten.')] }
    ]
  },
  orchard: {
    name: 'The Capulet orchard', start: 230, cast: [], ambient: [.4, .46, .6],
    lights: [[300, 190, 700, .55, 'moon'], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [1555, 330, 430, .8], [1310, 640, 260, .5]],
    flames: [], spots: [],
    // each man walks between two points. pace is in room units a second.
    guards: [{ from: 300, to: 760, pace: 100 }, { from: 720, to: 1000, pace: 105 }, { from: 1020, to: 1290, pace: 105 }]
  },
  chamber: {
    name: 'Juliet’s chamber', start: 560,
    cast: [['nurse', 625]],
    ambient: [.44, .42, .54],
    lights: [[1332, 590, 560, 1], [1678, 650, 420, .9], [300, 300, 480, .7, 'moon'], [700, 420, 420, .55], [1020, 600, 420, .35]],
    flames: [[1332, 578], [1364, 598], [1678, 642]],
    spots: [
      { id: 'nurse', who: 'nurse', label: 'Talk to the Nurse' },
      { id: 'moon', label: 'The moon', r: [300, 200, 110, 105], say: () => [P('juliet', 'O, swear not by the moon, th’ {inconstant|always changing} moon, that monthly changes in her {circled orb|orbit}.', '2.2'), G('It is nearly down now.')] },
      { id: 'balcony', label: 'The balcony', r: [80, 400, 370, 400], say: () => [P('romeo', 'But soft, what light through {yonder|that} window breaks? It is the East, and Juliet is the sun.', '2.2'), P('juliet', 'The orchard walls are high and hard to climb, and the place death, considering who thou art.', '2.2'), G('There are scrapes on the stone rail, as if a rope had been tied there and had held a man’s weight.')] },
      { id: 'bed', label: 'The bed', r: [810, 440, 420, 400], say: () => [P('juliet', 'Good night, good night. Parting is such sweet sorrow that I shall say “Good night” till it be morrow.', '2.2'), G('The bed has been made since they found her here. Everyone in the house believed that she had died in it.')] },
      { id: 'chest', label: 'A locked chest', r: [1278, 695, 250, 185], say: s => s.flag('chest') ? [G('A ladder of cords, and the place where the vial was.')] : [G('A bride’s chest, and it is locked. Someone in this house must have the key.')],
        use: { key: s => [G('The key turns. Under the wedding linen is a coil of knotted rope, a ladder.'), P('juliet', 'Take up those {cords|ropes}. Poor ropes, you are {beguiled|cheated}, both you and I, for Romeo is exiled.', '3.2'), G('Below the ropes there is an empty vial, wrapped in a scrap of torn page.'), P('friar', 'Take thou this vial, being then in bed, and this distilling liquor drink thou off.', '4.1'), G('So what was in it? The mortar in Friar Laurence’s cell might tell you, if you could make the same thing again.'), act(s => { s.set('chest'); s.take('key'); s.give('page'); })] } },
      { id: 'mirror', label: 'A mirror', r: [1575, 450, 122, 175], say: s => [G(`You see ${s.name}, tired, a long way from home, and in a dead girl’s room.`), P('capulet', 'Death lies on her like an untimely frost upon the sweetest flower of all the field.', '4.5')] },
      { id: 'mask', label: 'A party mask', r: [1553, 628, 105, 75], say: s => [P('juliet', 'My only love sprung from my only hate! Too early seen unknown, and known too late!', '1.5'), ...(s.calling === 'player' ? [G('As a player, you know this trick. Romeo wore a mask to a Capulet feast. By the time it came off, she already loved him.')] : [G('A souvenir from the Capulet feast, less than a week ago.')])] }
    ]
  }
};

// Conversations. `say` is an ordinary talk; `use` is what happens when an item is held out.
export const TALK = {
  prince: {
    say: s => s.ready() ? [P('prince', 'Then say at once what thou dost know in this.', '5.3'), ask([{ t: 'Set out the five links, in order', then: [act(s => s.chain())] }, { t: 'Not yet', then: [] }])]
      : [P('prince', 'Search, seek, and know how this foul murder comes.', '5.3'), ask([{ t: 'Where should I look next?', then: [act(s => s.hint())] }, { t: 'I’ll keep looking.', then: [] }])]
  },
  balthasar: {
    say: s => s.flag('news') ? [P('balthasar', 'I do {beseech|beg} you, sir, have patience. Your looks are pale and wild and do {import|suggest} some misadventure.', '5.1'), G('He keeps repeating what he said to Romeo in Mantua. He is wondering whether he could have stopped him.')]
      : [G('A young man with a letter in his hand. He has not been to bed.'), ask([
        { t: 'Where’s Romeo’s man? What can he say to this?', ref: '5.3', then: [] },
        { t: 'You’re Romeo’s servant. What did you tell him?', then: [] }]),
      P('balthasar', 'I brought my master news of Juliet’s death, and then {in post|at full speed} he came from Mantua to this same place, to this same monument.', '5.3'),
      P('balthasar', 'I saw her laid low in her {kindred’s|family’s} vault and presently took post to tell it you.', '5.1'),
      G('He saw the funeral with his own eyes. He was not lying. He was only wrong.'),
      ask([{ t: 'Give me the letter. I will look on it.', ref: '5.3', then: [G('It is from Romeo to his father, and it says what he meant to do and why.')] }, { t: 'Did anyone tell you she might be alive?', then: [G('He shakes his head. Nobody had told him anything.')] }]),
      ...(s.calling === 'scribe' ? [G('As a scribe, you notice how steady the writing is. Romeo had made up his mind before he left Mantua.')] : []),
      act(s => { s.set('news'); s.prove('news'); })],
    use: { ring: () => [G('Balthasar has seen it on his master’s hand. He doesn’t know who gave it to him, but he says it was a woman who brought it.')] }
  },
  friar: {
    say: s => s.flag('confess') ? [P('friar', 'A greater power than we can {contradict|resist} hath {thwarted our intents|ruined our plans}.', '5.3')]
      : [P('friar', 'I am the greatest, able to do least, yet most suspected, as the time and place doth {make against|look bad for} me, of this {direful|terrible} murder.', '5.3'), ask([{ t: 'Then say at once what thou dost know in this.', ref: '5.3', then: [] }, { t: 'What were you doing here with a spade?', then: [] }]), G('He looks at the covered bier, and no words come. He might speak if you could show him that you already know about his plan.'), ...(s.flag('openCell') ? [] : [G('The Watch brought him straight here, so his cell must be standing empty. You ask the way.'), act(s => s.open('cell'))])],
    use: {
      letter: () => [G('You hold up his own letter. He shuts his eyes.'), P('friar', 'Unhappy fortune! By my brotherhood, the letter was not {nice|trivial} but full of {charge|importance}, of {dear import|serious meaning}.', '5.2'), P('friar', 'I will be brief, for my short {date|length} of breath is not so long as is a tedious tale.', '5.3'), P('friar', 'Romeo, there dead, was husband to that Juliet, and she, there dead, that Romeo’s faithful wife. I married them.', '5.3'), P('friar', 'Then gave I her, so tutored by my art, a sleeping potion, which so took effect as I intended, for it {wrought|worked} on her the form of death.', '5.3'), P('friar', 'But he which bore my letter, Friar John, was {stayed|held up} by accident, and {yesternight|last night} returned my letter back.', '5.3'), G('That is all of it. Now the Prince needs to hear it from you, in order.'), act(s => { s.set('confess'); s.take('letter'); })],
      ring: () => [G('He knows it. He looks away, towards the city. Someone in Juliet’s own house could tell you more.')],
      page: () => [G('He knows his own handwriting, and says nothing. It matches the book in his cell.')]
    }
  },
  john: {
    say: s => [P('john', 'Holy Franciscan friar, brother, ho!', '5.2'), G('He sees that you are not Friar Laurence, and stops smiling.'), ask([
      { t: 'Who {bare|carried} my letter, then, to Romeo?', ref: '5.2', then: [P('john', 'I could not send it. Here it is again. Nor get a messenger to bring it thee, so fearful were they of infection.', '5.2')] },
      { t: 'What happened to you on the road?', then: [] }]),
    P('john', 'The {searchers|health officers} of the town, suspecting that we both were in a house where the infectious {pestilence|plague} did reign, sealed up the doors and would not let us forth, so that my speed to Mantua there was stayed.', '5.2'),
    s.flag('box') ? G('He sees the letter in your hand and sits down.') : G('He nods at the strongbox. Friar Laurence locked the letter in there last night, and never told him the number.'), act(s => s.set('john'))],
    use: { page: () => [G('He holds it against the big book on the table. The edges match, but the numbers mean nothing to him.')] }
  },
  nurse: {
    say: s => s.flag('nurse') ? [P('nurse', 'O woe! O woeful, woeful, woeful day!', '4.5'), G(s.flag('chest') ? 'You leave her in peace.' : 'She nods towards the chest.')]
      : [G('Juliet’s Nurse. She has looked after her since the day she was born.'), P('nurse', 'She’s dead, deceased, she’s dead! {Alack|Alas} the day!', '4.5'), ask([{ t: 'What do you know about Juliet and Romeo?', then: [] }, { t: 'I’m sorry.', then: [] }]), G('She has kept a secret for days and will not give it to a stranger. Perhaps something of Juliet’s would change her mind.')],
    use: {
      ring: () => [G('You hold out the ring. She takes your whole hand in both of hers.'), P('nurse', 'Here, sir, a ring she bid me give you, sir.', '3.3'), G('It is what she said to Romeo when she carried it to him. Then she says what she had said to Juliet, on the happiest morning of the week.'), P('nurse', 'Then {hie you hence|hurry} to Friar Laurence’ cell. There stays a husband to make you a wife.', '2.5'), G('So they were married. The Nurse puts a small brass key in your palm, and looks at the chest.'), act(s => { s.set('nurse'); s.take('ring'); s.give('key'); s.prove('marriage'); })],
      page: () => [G('She cannot read it. She only shakes her head at the empty vial.')]
    }
  }
};

// Getting into the Capulet house. You go the way Romeo went.
export const SNEAK = {
  before: [G('Capulet’s men are round the house with lanterns, and they are letting nobody in. Romeo had the same trouble. He went over the orchard wall.'), P('romeo', 'With love’s light wings did I {o’erperch|fly over} these walls, for stony limits cannot hold love out.', '2.2'), P('juliet', 'If they do see thee, they will murder thee.', '2.2'), G('Tap the next bush to run to it. You are safe behind a bush, and not safe in lantern light.')],
  caught: [[P('juliet', 'How camest thou hither, tell me, and {wherefore|why}?', '2.2'), G('A lantern swings round. You throw yourself back behind the bush, and after a while he walks on.')], [P('juliet', 'I would not for the world they saw thee here.', '2.2'), G('Too soon. Let him walk past you first, then run behind his back.')]],
  after: [P('romeo', 'I have night’s cloak to hide me from their eyes.', '2.2'), G('A rope ladder’s worn marks are still on the balcony rail. You climb up and in.')]
};

// Mixing the sleeping draught. Each line of the Friar's speech asks for one ingredient. The plants are made up.
export const HERBS = {
  poppy: ['Moon poppy', 'Cools the blood and brings on sleep', '#8c79c9'], still: ['Stillwort', 'Quiets the breath until no one can hear it', '#5f9a94'], lily: ['Ash lily', 'Drains the colour from lips and cheeks', '#c9c5b4'],
  dawn: ['Dawnflower', 'Wakes the sleeper, gently, days later', '#e8a94e'], fire: ['Ember root', 'Warms the skin and reddens the face', '#c9472f'], wolf: ['Widow’s bell', 'Stops the heart, and does not start it again', '#3d3350']
};
export const DRAUGHT = [
  ['poppy', 'When presently through all thy veins shall run a cold and drowsy {humor|fluid}.'],
  ['still', 'No warmth, no breath shall testify thou livest.'],
  ['lily', 'The roses in thy lips and cheeks shall fade to {paly|pale} ashes.'],
  ['dawn', 'And then awake as from a pleasant sleep.']
];
export const DRAUGHT_WRONG = P('friar', 'Virtue itself turns {vice|to harm}, being misapplied.', '2.3');
export const DRAUGHT_DONE = [P('juliet', 'What if this mixture do not work at all?', '4.3'), G('It smells exactly like the vial. So this is what she drank, alone, not knowing if she would wake. She was never dead. She was asleep.'), act(s => s.prove('potion'))];

export const WRONG_USE = () => [G('Nothing comes of that. Try it somewhere else.')];

export function hint(s) {
  if (!s.flag('ring')) return 'There is something small and gold on the floor of the tomb, near the bier.';
  if (!s.flag('openCell')) return 'Talk to Friar Laurence, at the far right of the tomb.';
  if (!s.proved('poison')) return 'Look at the golden cup by the bier.';
  if (!s.flag('news')) return 'Balthasar is in the tomb, holding a letter. Ask him what he told Romeo.';
  if (!s.flag('nurse')) return 'The ring was Juliet’s. Go to her chamber, tap the ring in your satchel, and use it on the Nurse.';
  if (!s.flag('chest')) return 'The Nurse’s key opens the chest in Juliet’s chamber. Tap the key, then use it on the chest.';
  if (!s.proved('potion')) return 'Go to Friar Laurence’s cell and use his mortar and pestle to make Juliet’s draught again.';
  if (!s.flag('box')) return s.flag('herbal') ? 'The strongbox in the Friar’s cell opens to a number. The torn page finishes the sentence in his book.' : 'Go to Friar Laurence’s cell. Read the open book there, then look at your torn page.';
  if (!s.flag('confess')) return 'Go back to the tomb and hold the returned letter out to Friar Laurence.';
  return 'You have the whole chain. Talk to the Prince in the tomb.';
}
