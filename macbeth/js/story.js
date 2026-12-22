// The Macbeth mystery: rooms, people, clues, memories and every word on screen.
//
//   P(who, text, ref)  a line from the play. ref is act.scene. Shown on parchment. Keep the arguments as plain strings,
//                      because tools/make-voices.py and tools/check-lines.py find them by reading this file.
//   G(text)            written for this game. Shown on the dark panel.
//   {word|meaning}     a word the player can tap for its meaning.
//   ask([...])         questions. The player can ask every one. Each has t, an optional ref if it is from the play, and then (more steps).
//   pick([...])        the same shape, but the player chooses one.
//   see(id)            plays a memory from MEMORIES: ghostly figures act out an earlier moment in the room.
//   act(fn)            changes the game. `s` gives has, flag, set, give, take, clue, found, knows, seen, calling, name and more.
//
// Living people only speak lines from the play, and only lines from the morning the King is found dead (2.3 and 2.4).
// Everything earlier is a memory. A memory whose speakers you have not yet identified shows them without faces.
export const P = (who, t, ref) => ({ who, t, ref });
export const G = t => ({ t });
export const ask = options => ({ ask: options });
export const pick = options => ({ pick: options });
export const act = run => ({ run });
export const see = id => ({ see: id });
export const move = (who, x) => ({ move: [who, x] });

export const PEOPLE = {
  macduff: { name: 'Macduff', look: { skin: '#d49b74', hair: '#8a4526', style: 'short', cloak: '#33506a', tunic: '#7d6b4c', beard: 'full', sad: 1 } },
  banquo: { name: 'Banquo', look: { skin: '#a86f4c', hair: '#2a1d18', style: 'curls', cloak: '#6a5230', tunic: '#4c5a4a', beard: 'short', sad: 1 } },
  porter: { name: 'The Porter', look: { skin: '#e0a07c', hair: '#6d5a48', style: 'bald', cloak: '#5d5548', tunic: '#8a7448', beard: 'moustache', trim: '#8a7a5c' } },
  lady: { name: 'Lady Macbeth', look: { skin: '#e6b99a', hair: '#5e2418', style: 'braids', cloak: '#234a4c', tunic: '#7a2632', hat: 'veil' } },
  macbeth: { name: 'Macbeth', look: { skin: '#cf9870', hair: '#241814', style: 'long', cloak: '#5c1a22', tunic: '#4a4640', beard: 'forked', stern: 1 } },
  lennox: { name: 'Lennox', look: { skin: '#e2b08c', hair: '#c08a48', style: 'short', cloak: '#4c6146', tunic: '#7a6a52', sad: 1 } },
  ross: { name: 'Ross', look: { skin: '#8e5b3e', hair: '#1e1614', style: 'short', cloak: '#8a5a2a', tunic: '#46525a', hat: 'cap', beard: 'short' } },
  oldman: { name: 'An Old Man', look: { skin: '#d8a588', hair: '#d2ccbf', style: 'bald', cloak: '#6b6355', tunic: '#7f7460', beard: 'full', age: 1, holds: 'staff', trim: '#8a7f6a' } },
  duncan: { name: 'King Duncan', look: { skin: '#e0ab8c', hair: '#d9d3c6', style: 'long', cloak: '#7b2230', tunic: '#c9b48a', beard: 'full', age: 1, hat: 'crown' } },
  malcolm: { name: 'Malcolm', look: { skin: '#dba684', hair: '#9a6a3a', style: 'curls', cloak: '#2f4a73', tunic: '#8a7a5a' } },
  donalbain: { name: 'Donalbain', look: { skin: '#dba684', hair: '#7a4a2a', style: 'short', cloak: '#3f6a58', tunic: '#7a6a4c', sad: 1 } },
  fleance: { name: 'Fleance' },
  w1: { name: 'First Witch', look: { skin: '#a9a48c', hair: '#8d9088', style: 'wild', cloak: '#3a4340', tunic: '#54503f', eerie: 1, trim: '#6f7058', holds: 'staff' } },
  w2: { name: 'Second Witch', look: { skin: '#8f8c78', hair: '#54564f', style: 'wild', cloak: '#463c42', tunic: '#4c4a3c', eerie: 1, trim: '#6f7058' } },
  w3: { name: 'Third Witch', look: { skin: '#b5ab92', hair: '#b9b6a6', style: 'wild', cloak: '#2f3b45', tunic: '#5a5040', eerie: 1, trim: '#6f7058' } },
  doctor: { name: 'A Doctor', look: { skin: '#b57f5c', hair: '#5a4a3c', style: 'tonsure', cloak: '#5a5246', tunic: '#6e6450', sad: 1, trim: '#8a7f6a' } },
  messenger: { name: 'A Messenger', look: { skin: '#d49b74', hair: '#5a3a26', style: 'short', cloak: '#58604a', tunic: '#6a5a44', hat: 'helm' } },
  king: { name: 'Macbeth, now King', is: 'macbeth', look: { skin: '#c08c68', hair: '#3a2a24', style: 'long', cloak: '#5c1a22', tunic: '#2f2c2c', beard: 'forked', stern: 1, hat: 'crown' } },
  sword: { name: 'Macbeth, now King', is: 'macbeth', look: { skin: '#c08c68', hair: '#3a2a24', style: 'long', cloak: '#5c1a22', tunic: '#2f2c2c', beard: 'forked', stern: 1, hat: 'crown', holds: 'sword' } },
  sleeper: { name: 'Lady Macbeth, asleep', is: 'lady', look: { skin: '#dcb8a4', hair: '#5e2418', style: 'long', cloak: '#b9b2a2', tunic: '#d6cdb8', holds: 'candle', blank: 1, sad: 1, trim: '#a39880' } },
  armed: { name: 'Macduff', is: 'macduff', look: { skin: '#d49b74', hair: '#8a4526', style: 'short', cloak: '#33506a', tunic: '#5d666a', beard: 'full', hat: 'helm', stern: 1, holds: 'sword' } },
  newking: { name: 'Malcolm, King of Scotland', is: 'malcolm', look: { skin: '#dba684', hair: '#9a6a3a', style: 'curls', cloak: '#2f4a73', tunic: '#c9b48a', hat: 'crown', beard: 'short' } },
  voice1: { name: 'The first voice', is: 'macbeth', look: { veil: 1 }, until: 'man' },
  voice2: { name: 'The second voice', is: 'lady', look: { veil: 1 }, until: 'woman' }
};

export const ITEMS = {
  penny: { name: 'Silver penny', text: 'It was in the straw where you slept, so it is probably yours. It has a cross on one side, and it is thin enough to bend.', icon: '<circle cx="24" cy="24" r="16" fill="#aab4b6"/><circle cx="24" cy="24" r="12" fill="none" stroke="#59656a" stroke-width="2" stroke-dasharray="3 2"/><path d="M24 14v20M14 24h20" stroke="#59656a" stroke-width="4"/>' },
  cup: { name: 'Groom’s cup', text: 'Hot milk and ale, a bedtime drink. It is still half full, and it smells of something that is neither milk nor ale.', icon: '<path d="M8 12h32q-1 22-11 28H19Q9 34 8 12z" fill="#a9794a"/><path d="M28 12h12q-1 22-11 28h-5z" fill="#6a4527"/><ellipse cx="24" cy="12" rx="16" ry="5" fill="#efe2bd" stroke="#d9ae62" stroke-width="2"/>' },
  cloth: { name: 'Damp cloth', text: 'It was beside the basin up the stair. Somebody has tried to wash it, and has not managed.', icon: '<path d="M8 12q16-8 32 2q-4 12 0 26q-10-6-16 0q-8-4-16 2q4-16 0-30z" fill="#d8cdb4"/><path d="M18 20q10-6 14 4q0 10-10 8q-8-4-4-12z" fill="#a84a44"/>' },
  letter: { name: 'The lady’s letter', play: ['macbeth', 'Hail, king that shalt be!', '1.5'], text: 'You put the strips back in order. It was written to the lady of the house by someone who calls her “my dearest partner of greatness”.', icon: '<path d="M10 6h28v36H10z" fill="#e6d7b1"/><path d="M10 14h28M10 23h28M10 32h28" stroke="#8d6f4a" stroke-width="1.500" stroke-dasharray="3 2"/><path d="M15 10h18M15 19h18M15 28h18M15 37h11" stroke="#5a3c26" stroke-width="2"/>' }
};

/* ---------- memories ---------- */
// at: where it falls in time. cast: who stands where. vision: 1 for what has not happened yet.
export const MEMORIES = {
  sisters: {
    at: 1, when: 'Some days ago', where: 'The heath', place: 'heath', title: 'Three voices on the heath', cast: [{ who: 'w1', x: 400 }, { who: 'w2', x: 560 }, { who: 'w3', x: 720 }, { who: 'macbeth', x: 960 }, { who: 'banquo', x: 1130 }],
    say: [
      P('macbeth', 'So foul and fair a day I have not seen.', '1.3'),
      P('w1', 'All hail, Macbeth! Hail to thee, Thane of Glamis!', '1.3'),
      P('w2', 'All hail, Macbeth! Hail to thee, Thane of Cawdor!', '1.3'),
      P('w3', 'All hail, Macbeth, that shalt be king {hereafter|one day}!', '1.3'),
      P('banquo', 'If you can look into the seeds of time and say which grain will grow and which will not, speak, then, to me, who neither beg nor fear your favors nor your hate.', '1.3'),
      P('w3', 'Thou shalt {get|be father to} kings, though thou be none.', '1.3'),
      P('macbeth', 'Stay, you {imperfect|unfinished} speakers. Tell me more. By {Sinel’s|his father’s} death I know I am Thane of Glamis. But how of Cawdor?', '1.3')]
  },
  cawdor: {
    at: 1.1, when: 'Some days ago', where: 'The heath', place: 'heath', title: 'A new title', cast: [{ who: 'ross', x: 850 }, { who: 'macbeth', x: 1060 }],
    say: [
      P('ross', 'He bade me, from him, call thee Thane of Cawdor, in which {addition|new title} hail, most worthy thane, for it is thine.', '1.3'),
      P('macbeth', 'The Thane of Cawdor lives. Why do you dress me in borrowed robes?', '1.3'),
      P('macbeth', 'Glamis and Thane of Cawdor! The greatest is {behind|still to come}.', '1.3')]
  },
  heir: {
    at: 2, when: 'Two nights ago', where: 'The King’s court', place: 'king', title: 'The King names his heir', cast: [{ who: 'duncan', x: 640 }, { who: 'malcolm', x: 830 }, { who: 'voice1', x: 1050 }],
    say: [
      P('duncan', 'Sons, kinsmen, thanes, and you whose places are the nearest, know we will establish our {estate|succession} upon our eldest, Malcolm, whom we name hereafter the Prince of Cumberland.', '1.4'),
      G('One of the thanes has turned his face away from the light.'),
      P('voice1', 'The Prince of Cumberland! That is a step on which I must fall down or else {o’erleap|jump over}, for in my way it lies.', '1.4'),
      P('voice1', 'Stars, hide your fires; let not light see my black and deep desires.', '1.4')]
  },
  arrival: {
    at: 3, when: 'Yesterday, before sunset', where: 'Outside the castle', place: 'heath', title: 'The King arrives', cast: [{ who: 'duncan', x: 1130 }, { who: 'banquo', x: 960 }, { who: 'lady', x: 1360 }],
    say: [
      P('duncan', 'This castle hath a pleasant seat. The air nimbly and sweetly {recommends itself unto|pleases} our gentle senses.', '1.6'),
      P('banquo', 'This guest of summer, the temple-haunting {martlet|a small bird, like a swallow}, does approve, by his loved {mansionry|nest building}, that the heaven’s breath smells wooingly here.', '1.6'),
      P('duncan', 'Fair and noble hostess, we are your guest tonight.', '1.6'),
      G('He looks up at the nests under the roof, and smiles. He has about eight hours to live.')]
  },
  mask: {
    at: 4, when: 'Last night, during supper', where: 'Up the stair', place: 'lady', title: 'Learning a part', cast: [{ who: 'voice2', x: 1180 }, { who: 'voice1', x: 1390 }],
    say: [
      P('voice2', 'To {beguile the time|fool everyone}, look like the time. Look like th’ innocent flower, but be the serpent under ’t.', '1.5'),
      P('voice2', 'Who dares receive it {other|any other way}, as we shall make our griefs and {clamor|noise} roar upon his death?', '1.7'),
      P('voice1', 'Away, and mock the time with fairest show. False face must hide what the false heart doth know.', '1.7')]
  },
  drugged: {
    at: 4.1, when: 'Last night, during supper', where: 'The King’s chamber', place: 'king', title: 'Wine and wassail', cast: [{ who: 'voice2', x: 1080 }, { who: 'voice1', x: 1290 }],
    say: [
      P('voice2', 'When Duncan is asleep, his two {chamberlains|the grooms who guard him} will I with wine and {wassail|drinking} so {convince|overpower} that memory, the {warder|guard} of the brain, shall be a {fume|smoke}.', '1.7'),
      P('voice2', 'What cannot you and I perform upon th’ unguarded Duncan? What not put upon his {spongy|drunken} officers, who shall bear the guilt of our great {quell|murder}?', '1.7')]
  },
  midnight: {
    at: 5, when: 'Last night, after midnight', where: 'The hall', place: 'hall', title: 'Two friends in the dark', cast: [{ who: 'banquo', x: 1010 }, { who: 'macbeth', x: 1210 }],
    say: [
      P('banquo', 'A heavy summons lies like lead upon me, and yet I would not sleep. Merciful powers, restrain in me the cursed thoughts that nature gives way to in repose.', '2.1'),
      P('banquo', 'What, sir, not yet at rest? The King’s abed.', '2.1'),
      P('banquo', 'This diamond he greets your wife {withal|with}, by the name of most kind hostess, and {shut up|went to bed} in measureless content.', '2.1'),
      P('banquo', 'I dreamt last night of the three {Weïrd|fate-telling} Sisters. To you they have showed some truth.', '2.1'),
      P('macbeth', 'I think not of them.', '2.1'),
      P('macbeth', 'If you shall {cleave to my consent|take my side} when ’tis, it shall make honor for you.', '2.1'),
      P('banquo', 'So I lose none in seeking to {augment|increase} it, but still keep my {bosom franchised|heart free of guilt} and allegiance clear, I shall be counseled.', '2.1')]
  },
  dagger: {
    at: 6, when: 'Last night, very late', where: 'The foot of the stair', place: 'hall', title: 'The dagger', cast: [{ who: 'voice1', x: 1330 }], dagger: [1190, 610],
    say: [
      P('voice1', 'Is this a dagger which I see before me, the handle toward my hand? Come, let me clutch thee. I have thee not, and yet I see thee still.', '2.1'),
      P('voice1', 'Thou {marshal’st|lead} me the way that I was going, and such an instrument I was to use.', '2.1'),
      G('The dagger moves off across the floor, and the figure goes after it.')]
  },
  voices: {
    at: 7, when: 'Last night, after the owl', where: 'Under the stair', place: 'hall', title: 'Two voices under the stair', cast: [{ who: 'voice2', x: 1360 }, { who: 'voice1', x: 1560 }],
    say: [
      P('voice1', 'I have done the deed. Didst thou not hear a noise?', '2.2'),
      P('voice2', 'I heard the owl scream and the crickets cry.', '2.2'),
      P('voice2', 'Had he not resembled my father as he slept, I had done ’t.', '2.2'),
      P('voice1', 'Methought I heard a voice cry “Sleep no more!”', '2.2'),
      P('voice1', 'Still it cried “Sleep no more!” to all the house. “Glamis hath murdered sleep, and therefore Cawdor shall sleep no more.”', '2.2'),
      G('He says one more name, and thunder covers it.'),
      P('voice2', 'Why did you bring these daggers from the place? They must lie there. Go, carry them and smear the sleepy grooms with blood.', '2.2'),
      P('voice1', 'I’ll go no more. I am afraid to think what I have done.', '2.2'),
      P('voice2', '{Infirm of purpose|weak-willed}! Give me the daggers.', '2.2'),
      G('She goes. She is away for as long as it takes to climb to the King’s door and back.'),
      P('voice2', 'My hands are of your color, but I shame to wear a heart so white.', '2.2'),
      P('voice2', 'I hear a knocking at the south entry. Retire we to our chamber. A little water clears us of this deed.', '2.2')]
  },
  named: {
    at: 7.1, when: 'Last night, after the owl', where: 'Under the stair', place: 'hall', title: 'The voices, with their faces', cast: [{ who: 'lady', x: 1360 }, { who: 'macbeth', x: 1560 }],
    say: [
      G('Now that you know them, the dark gives you their faces, and the word the thunder covered.'),
      P('lady', 'My husband?', '2.2'),
      P('macbeth', '“Macbeth shall sleep no more.”', '2.2'),
      P('macbeth', 'Will all great Neptune’s ocean wash this blood clean from my hand?', '2.2'),
      P('macbeth', 'Wake Duncan with thy knocking. I would thou couldst.', '2.2')]
  },
  princes: {
    at: 8, when: 'This morning', where: 'The road', place: 'heath', title: 'Two brothers part', cast: [{ who: 'malcolm', x: 1010 }, { who: 'donalbain', x: 1210 }],
    say: [
      P('malcolm', 'To show an unfelt sorrow is an {office|task} which the false man does easy. I’ll to England.', '2.3'),
      P('donalbain', 'To Ireland I. Our separated fortune shall keep us both the safer.', '2.3'),
      P('donalbain', 'Where we are, there’s daggers in men’s smiles. The near in blood, the nearer bloody.', '2.3'),
      P('malcolm', 'This murderous shaft that’s shot hath not yet {lighted|landed}, and our safest way is to avoid the aim.', '2.3'),
      move('malcolm', 700), move('donalbain', 1520), G('One set of hooves goes south, and one goes west.')]
  },
  // what is still to come
  crowned: {
    at: 20, vision: 1, when: 'Soon', where: 'The palace at Forres', place: 'hall', title: 'The new King', cast: [{ who: 'king', x: 1250 }, { who: 'lady', x: 1430 }, { who: 'banquo', x: 960 }],
    say: [
      P('banquo', 'Thou hast it now: King, Cawdor, Glamis, all, as the Weïrd Women promised, and I fear thou played’st most foully for ’t.', '3.1'),
      P('king', 'To be thus is nothing, but to be safely thus.', '3.1'),
      G('Banquo knows, and Macbeth knows that he knows. Banquo will not live to see another spring.')]
  },
  sleepwalk: {
    at: 21, vision: 1, when: 'Later', where: 'The castle at Dunsinane', place: 'lady', title: 'A walk in her sleep', cast: [{ who: 'sleeper', x: 700 }, { who: 'doctor', x: 1240 }],
    say: [
      move('sleeper', 1000),
      P('sleeper', 'Out, damned spot, out, I say! One. Two. Why then, ’tis time to do ’t.', '5.1'),
      P('sleeper', 'Yet who would have thought the old man to have had so much blood in him?', '5.1'),
      P('sleeper', 'What, will these hands ne’er be clean?', '5.1'),
      P('doctor', 'What a sigh is there! The heart is {sorely charged|heavily burdened}.', '5.1'),
      move('sleeper', 620), G('A little water did not clear her of this deed.')]
  },
  wood: {
    at: 22, vision: 1, when: 'Later still', where: 'Below Dunsinane', place: 'heath', title: 'The wood that walked', cast: [{ who: 'king', x: 1010 }, { who: 'messenger', x: 1210 }], wood: 1,
    say: [
      P('messenger', 'As I did stand my watch upon the hill, I looked toward Birnam, and {anon|soon}, methought, the wood began to move.', '5.5'),
      G('Every man in Malcolm’s army is carrying a branch.'),
      P('king', 'Tomorrow, and tomorrow, and tomorrow creeps in this petty pace from day to day to the last syllable of recorded time.', '5.5'),
      P('king', 'Life’s but a walking shadow, a poor player that struts and frets his hour upon the stage and then is heard no more.', '5.5')]
  },
  duel: {
    at: 23, vision: 1, when: 'That same day', where: 'The field at Dunsinane', place: 'heath', title: 'Macduff comes back', cast: [{ who: 'sword', x: 1160 }, { who: 'armed', x: 700 }],
    say: [
      move('armed', 900), P('armed', 'Turn, hellhound, turn!', '5.8'),
      P('sword', 'I bear a charmèd life, which must not yield to one of woman born.', '5.8'),
      P('armed', 'Despair thy charm. Macduff was from his mother’s womb {untimely ripped|cut out before his time}.', '5.8'),
      P('sword', 'Lay on, Macduff, and damned be him that first cries “Hold! Enough!”', '5.8'),
      { clash: ['armed', 'sword'] }]
  },
  scone: {
    at: 24, vision: 1, when: 'At last', where: 'The field at Dunsinane', place: 'heath', title: 'Hail, King of Scotland', bright: 1, cast: [{ who: 'lennox', x: 620 }, { who: 'macduff', x: 790 }, { who: 'newking', x: 990 }, { who: 'ross', x: 1190 }, { who: 'donalbain', x: 1360 }],
    say: [
      P('macduff', 'Hail, King, for so thou art.', '5.8'), P('macduff', 'The time is free.', '5.8'),
      P('macduff', 'Hail, King of Scotland!', '5.8'),
      P('newking', 'We shall not spend a large expense of time before we reckon with your several loves and make us even with you.', '5.8'),
      P('newking', 'So thanks to all at once and to each one, whom we invite to see us crowned at Scone.', '5.8')]
  }
};

/* ---------- the notebook ---------- */
// Clues. Each is found once. `trade` marks one that only that trade can find.
export const CLUES = {
  badged: { name: 'Blood on the grooms', kind: 'seen', text: 'The King’s two grooms were found with blood on their hands and faces, and their own daggers on their pillows, not wiped.', play: ['lennox', 'Their hands and faces were all {badged|marked} with blood.', '2.3'] },
  posset: { name: 'The grooms’ drink', kind: 'seen', text: 'Their bedtime cups had been drugged. They were in no state to lift a dagger.', play: ['porter', 'Drink, sir, is a great provoker of three things.', '2.3'] },
  slain: { name: 'The grooms are dead', kind: 'heard', text: 'Macbeth killed both grooms this morning, before anyone could ask them a question.', play: ['macbeth', 'O, yet I do repent me of my fury, that I did kill them.', '2.3'] },
  gate: { name: 'The barred gate', kind: 'heard', text: 'The gate was barred at dark. The Porter opened it to nobody until Macduff knocked this morning.', play: ['porter', 'I’ll devil-porter it no further.', '2.3'] },
  steps: { name: 'Footsteps from the stair', kind: 'memory', from: 'dagger', text: 'Someone followed a dagger that was not there, from the foot of the family’s stair to the King’s door.', play: ['voice1', 'Hear not my steps, which way they walk.', '2.1'] },
  bell: { name: 'The small bell', kind: 'seen', text: 'You heard a bell in the night. It hangs in the family’s own chamber.', play: ['voice1', 'Go bid thy mistress, when my drink is ready, she strike upon the bell.', '2.1'] },
  night: { name: 'The order of the night', kind: 'worked out', text: 'Supper, moonset, the bell, the owl, the knocking, the alarm. The King was alive before the bell, and dead soon after the owl.', play: ['voice1', 'I go, and it is done. The bell invites me.', '2.1'] },
  voices: { name: 'Two voices', kind: 'memory', from: 'voices', text: 'Two people met under the stair after the King was killed. One of them had just done it.', play: ['voice2', 'My hands are of your color, but I shame to wear a heart so white.', '2.2'] },
  titles: { name: 'Glamis and Cawdor', kind: 'memory', from: 'cawdor', text: 'They sound like two men. They are two titles, and Macbeth holds both. Hardly anyone knew about the second one before this week.', play: ['ross', 'He bade me, from him, call thee Thane of Cawdor.', '1.3'] },
  basin: { name: 'Red water', kind: 'seen', text: 'Somebody washed blood from their hands in the family’s chamber, and left a stained cloth.', play: ['voice2', 'A little water clears us of this deed.', '2.2'] },
  prophecy: { name: 'What the sisters said', kind: 'memory', from: 'sisters', text: 'Three women told Macbeth that he would be King, and told Banquo that his children would be.', play: ['w3', 'All hail, Macbeth, that shalt be king hereafter!', '1.3'] },
  letter: { name: 'The torn letter', kind: 'seen', text: 'Macbeth wrote home about the prophecy. Someone tore the letter into strips and locked it away.', play: ['macbeth', 'This have I thought good to deliver thee, my dearest partner of greatness.', '1.5'] },
  refusal: { name: 'Banquo’s answer', kind: 'memory', from: 'midnight', text: 'Last night Macbeth offered Banquo honor if he would take his side. Banquo would only do it with a clear conscience.', play: ['banquo', 'Still keep my bosom franchised and allegiance clear.', '2.1'] },
  fled: { name: 'The princes have gone', kind: 'heard', text: 'Malcolm and Donalbain, the King’s sons, rode away this morning without a word. People say they paid the grooms.', play: ['macduff', 'Malcolm and Donalbain, the King’s two sons, are stol’n away and fled.', '2.4'] },
  smiles: { name: 'What the brothers said', kind: 'memory', from: 'princes', text: 'The princes ran because they thought they would be next.', play: ['donalbain', 'There’s daggers in men’s smiles.', '2.3'] },
  pulse: { name: 'A steady pulse', kind: 'physician only', trade: 'physician', text: 'Lady Macbeth fainted when Macbeth described the grooms. Her pulse is slow and even. She was never faint.', play: ['lady', 'Help me hence, ho!', '2.3'] },
  heir: { name: 'The King’s writ', kind: 'scribe only', trade: 'scribe', from: 'heir', text: 'The King’s writ makes Malcolm his heir. With Malcolm alive and trusted, nobody else could be King.', play: ['voice1', 'That is a step on which I must fall down or else o’erleap.', '1.4'] },
  acting: { name: 'A speech with no stumbles', kind: 'player only', trade: 'player', text: 'Macbeth’s grief came out in finished verse, silver and gold and all. You know a rehearsed speech when you hear one.', play: ['macbeth', 'His silver skin laced with his golden blood.', '2.3'] }
};

// Questions. Two clues that belong together answer each one. The order here is the order they are shown in.
export const QUESTIONS = [
  { id: 'grooms', ask: 'Did the grooms kill the King?', pairs: [['posset', 'badged']], answer: 'No. They were drugged asleep, and the blood was put on them. Somebody wanted them found like that.' },
  { id: 'inside', ask: 'Could the killer have come from outside?', pairs: [['gate', 'steps']], answer: 'No. The gate was barred all night, and the footsteps came down the family’s own stair.' },
  { id: 'princes', ask: 'Why did the King’s sons run?', pairs: [['fled', 'smiles']], answer: 'From fear, not guilt. They think whoever killed their father will come for them.' },
  { id: 'banquo', ask: 'Can I trust Banquo?', pairs: [['prophecy', 'refusal']], answer: 'He had a reason to want the King gone, and he was offered a part in something. He would not take it unless it was honest.' },
  { id: 'bell', ask: 'What was the bell for?', pairs: [['bell', 'night']], answer: 'It was a signal. It rang in the family’s chamber when everyone was asleep, and the killing came straight after.' },
  { id: 'man', ask: 'Who was the first voice?', pairs: [['voices', 'titles']], answer: 'Macbeth. The voice he heard named Glamis and Cawdor, and both of those are him.' },
  { id: 'woman', ask: 'Who was the second voice?', pairs: [['voices', 'basin']], answer: 'Lady Macbeth. She said a little water would clear them of it, and the water is in her chamber.' },
  { id: 'silence', ask: 'Why were the grooms killed?', pairs: [['slain', 'badged'], ['slain', 'posset']], answer: 'So that they could not talk. Two men who woke up knowing nothing would have ruined the story.' },
  { id: 'why', ask: 'What was it all for?', pairs: [['prophecy', 'letter'], ['letter', 'titles']], answer: 'The crown. Macbeth was promised it, the first promise came true, and he and his wife would not wait for the second.' },
  { id: 'pulse', trade: 'physician', ask: 'Why did the lady faint?', pairs: [['pulse', 'slain'], ['pulse', 'badged']], answer: 'To stop the talk. Macbeth was explaining too much about the grooms, and people had begun to listen.' },
  { id: 'heir', trade: 'scribe', ask: 'Who stood in the killer’s way?', pairs: [['heir', 'fled'], ['heir', 'prophecy']], answer: 'Malcolm, the named heir. By running away he has cleared the step himself.' },
  { id: 'acting', trade: 'player', ask: 'Is Macbeth’s grief real?', pairs: [['acting', 'slain'], ['acting', 'badged']], answer: 'It was prepared. He described the grooms like a man who had arranged them.' }
];
export const NEEDED = 7; // how many answers Macduff wants before he will listen

// People in the notebook. A fact shows once its clue is found (or its question is answered, with q).
export const SUSPECTS = {
  grooms: { name: 'The two grooms', role: 'They slept at the King’s bedside to guard him', facts: [{ c: 'badged', t: 'Found smeared with blood, daggers beside them.' }, { c: 'posset', t: 'Their cups were drugged.' }, { c: 'slain', t: 'Dead. Macbeth killed them this morning.' }] },
  princes: { name: 'Malcolm and Donalbain', role: 'The King’s sons', facts: [{ c: 'fled', t: 'Rode off this morning, one after the other.' }, { c: 'smiles', t: 'They were afraid of being next.' }, { c: 'heir', t: 'Malcolm was named heir two nights ago.' }] },
  banquo: { name: 'Banquo', role: 'A thane, and Macbeth’s friend', facts: [{ c: 'prophecy', t: 'Was told his children would be kings.' }, { c: 'refusal', t: 'Awake after midnight. Would not take a side unless it was honest.' }] },
  macbeth: { name: 'Macbeth', role: 'Thane of Glamis, and the host', facts: [{ c: 'slain', t: 'Killed the grooms, and says it was fury.' }, { c: 'prophecy', t: 'Was told he would be King.' }, { c: 'titles', t: 'Is both Glamis and Cawdor.' }, { c: 'letter', t: 'Wrote to his wife about the prophecy.' }, { c: 'acting', t: 'His grief sounded rehearsed.' }, { q: 'man', t: 'His was the first voice under the stair.' }] },
  lady: { name: 'Lady Macbeth', role: 'The King’s hostess', facts: [{ c: 'bell', t: 'The bell that rang in the night is in her chamber.' }, { c: 'basin', t: 'So is a basin of red water.' }, { c: 'pulse', t: 'Her faint was false.' }, { q: 'woman', t: 'Hers was the second voice under the stair.' }] },
  porter: { name: 'The Porter', role: 'He keeps the gate, when he is awake', facts: [{ c: 'gate', t: 'Swears that nobody came in after dark.' }] },
  macduff: { name: 'Macduff', role: 'Thane of Fife. He found the King', facts: [{ c: 'gate', t: 'Was outside the gate until morning, so it cannot have been him.' }] }
};

// The theory: one sentence with gaps. Each choice lists the clues or answers that help it and that speak against it.
export const THEORY = {
  parts: ['The King was killed by ', 'hand', ', with help from ', 'helper', '. The sign to begin was ', 'sign', '. The blame was meant to fall on ', 'blame', ', and it was done for ', 'motive', '.'],
  slots: {
    hand: { ask: 'Who held the daggers?', right: 'macbeth', options: {
      grooms: { t: 'the grooms', for: ['badged'], against: [['q:grooms', 'They were drugged asleep.'], ['posset', 'Their cups were drugged.']] },
      princes: { t: 'the King’s sons', for: ['fled'], against: [['q:princes', 'They ran from fear, not guilt.'], ['smiles', 'They thought they were next.']] },
      stranger: { t: 'somebody from outside', for: [], against: [['gate', 'The gate was barred until morning.'], ['steps', 'The footsteps came from the family’s stair.']] },
      banquo: { t: 'Banquo', for: ['prophecy'], against: [['refusal', 'He would not join in anything dishonest.'], ['q:man', 'The first voice was not his.']] },
      lady: { t: 'Lady Macbeth', for: ['basin', 'bell'], against: [['voices', 'She says it herself: “Had he not resembled my father as he slept, I had done ’t.”']] },
      macbeth: { t: 'Macbeth', for: ['slain', 'steps', 'q:man', 'acting'], against: [] } } },
    helper: { ask: 'Who helped?', right: 'lady', options: {
      nobody: { t: 'nobody', for: [], against: [['voices', 'Two people spoke under the stair.']] },
      porter: { t: 'the Porter', for: [], against: [['gate', 'He kept the gate shut, and slept.']] },
      banquo: { t: 'Banquo', for: ['prophecy'], against: [['refusal', 'He was asked, and gave an honest man’s answer.']] },
      macbeth: { t: 'Macbeth', for: ['slain', 'titles'], against: [['q:man', 'It was the first voice that said “I have done the deed”.']] },
      lady: { t: 'Lady Macbeth', for: ['bell', 'basin', 'q:woman', 'pulse'], against: [] } } },
    sign: { ask: 'What was the signal?', right: 'bell', options: {
      owl: { t: 'the owl', for: [], against: [['night', 'The owl cried after he had already gone in.']] },
      knock: { t: 'the knocking', for: [], against: [['night', 'The King was dead before the knocking began.']] },
      bell: { t: 'the bell', for: ['bell', 'night', 'q:bell'], against: [] } } },
    blame: { ask: 'Who was meant to take the blame?', right: 'grooms', options: {
      princes: { t: 'the King’s sons', for: ['fled'], against: [['smiles', 'Nobody planned for them to run. That was luck.']] },
      banquo: { t: 'Banquo', for: [], against: [['refusal', 'Nothing was left to point at him.']] },
      grooms: { t: 'the grooms', for: ['badged', 'posset', 'q:grooms', 'q:silence'], against: [] } } },
    motive: { ask: 'What was it for?', right: 'crown', options: {
      revenge: { t: 'revenge for Cawdor', for: [], against: [['titles', 'The last Thane of Cawdor died a traitor, and Macbeth gained by it.']] },
      diamond: { t: 'the King’s diamond', for: [], against: [['refusal', 'The King had already given it as a present.']] },
      peace: { t: 'the good of Scotland', for: [], against: [['fled', 'Scotland is worse off already.']] },
      crown: { t: 'the crown', for: ['prophecy', 'letter', 'q:why', 'heir'], against: [] } } }
  }
};

/* ---------- places ---------- */
export const PLACES = { hall: null, king: 'openKing', lady: 'openLady', heath: 'openHeath' };
export const MAP = { name: 'Inverness', pins: { lady: [70, 20], king: [30, 34], hall: [52, 54], heath: [34, 84] }, more: 'More places open as you learn more.' };

export const CALLINGS = {
  physician: { name: 'Physician', text: 'You read bodies, cups and herbs. You can take a pulse, name a drug by its smell, and see what a sleeper saw.' },
  scribe: { name: 'Scribe', text: 'You read writing, seals and tears. You can read the King’s own writ, and torn letters come together faster for you.' },
  player: { name: 'Travelling player', text: 'You read faces and performances. You know a rehearsed speech when you hear one, and you can talk your way past a door.' }
};

export const PROLOGUE = [
  P('w1', 'When shall we three meet again? In thunder, lightning, or in rain?', '1.1'),
  P('w2', 'When the {hurly-burly’s|uproar is} done, when the battle’s lost and won.', '1.1'),
  G('You met them yesterday on the road to Inverness, three women by a standing stone. You stepped off the path to let them by.'),
  P('w1', 'Fair is foul, and foul is fair; hover through the fog and filthy air.', '1.1'),
  G('One of them put a cold thumb on each of your eyelids as she passed. Since then, when you touch a thing, you sometimes see what it remembers.')
];
export const INTRO = s => [
  G('That night the castle at Inverness was full, because the King was staying there. They gave you straw by the hearth. Once, in the dark, you heard a small bell, and then an owl.'),
  G('Now it is morning, and someone is shouting.'),
  P('macduff', 'O horror, horror, horror! Tongue nor heart cannot conceive nor name thee!', '2.3'),
  P('macduff', 'Awake, awake! Ring the {alarum|alarm} bell! Murder and treason!', '2.3'),
  P('macduff', 'O Banquo, Banquo, our royal master’s murdered.', '2.3'),
  P('lady', 'Woe, alas! What, in our house?', '2.3'),
  P('banquo', 'Too cruel anywhere.', '2.3'),
  P('banquo', 'Let us meet and question this most bloody piece of work to know it further. Fears and {scruples|doubts} shake us.', '2.3'),
  P('macduff', 'And so do I.', '2.3'),
  G('Macduff looks along the row of thanes, and none of them will meet his eye. Then he looks at you.'),
  pick([
    { t: 'Is ’t known who did this more than bloody deed?', ref: '2.4', then: [G('It is the right question. He nods at the door of the King’s chamber.')] },
    { t: `My name is ${s.name}. I serve nobody here.`, then: [G('That is exactly why he is asking you. He nods at the door of the King’s chamber.')] }]),
  P('macduff', 'Do not bid me speak. See, and then speak yourselves.', '2.3'),
  act(s => { s.set('begun'); s.open('king'); }),
  G('Drag to look around, and tap anything that glimmers. Clues go in your notebook. Two clues that belong together answer a question.')
];

export const ROOMS = {
  hall: {
    name: 'The hall', start: 850, cast: [['porter', 420], ['macduff', 640], ['banquo', 1100], ['lady', 1330]],
    ambient: [.4, .4, .5], lights: [[960, 900, 620, 1.05], [640, 210, 430, .75], [1430, 230, 430, .75], [1012, 545, 260, .6], [1680, 240, 380, .5]],
    flames: [[640, 192, 130], [1430, 212, 130], [1012, 540, 90]],
    spots: [
      { id: 'macduff', who: 'macduff', label: 'Talk to Macduff' }, { id: 'banquo', who: 'banquo', label: 'Talk to Banquo' }, { id: 'porter', who: 'porter', label: 'Talk to the Porter' }, { id: 'lady', who: 'lady', label: 'Talk to Lady Macbeth' },
      { id: 'gate', label: 'The gate', r: [0, 240, 300, 560], say: s => s.flag('openHeath') ? [pick([{ t: 'Go outside', then: [act(s => s.go('heath'))] }, { t: 'Stay in the hall', then: [] }])] : [G('One long bar holds it shut. There is no scratch on the bar, and no splinter on the wood. The Porter is the only one who may lift it.')] },
      { id: 'straw', label: 'The straw where you slept', r: [455, 880, 290, 90], say: s => s.flag('penny') ? [G('The straw has not kept the shape of you. You slept badly, and this is where you heard the bell.')] : [G('You feel around in the straw where you slept, and find a silver penny.'), act(s => { s.set('penny'); s.give('penny'); })] },
      { id: 'shield', label: 'A shield and spears', r: [455, 190, 170, 320], say: () => [P('banquo', 'In the great hand of God I stand, and thence against the {undivulged pretense|hidden plan} I fight of treasonous malice.', '2.3'), G('Banquo said it an hour ago, looking at this shield. Several people agreed very loudly.')] },
      { id: 'kingdoor', label: 'The King’s door', r: [766, 300, 184, 500], say: () => [pick([{ t: 'Go into the King’s chamber', then: [act(s => s.go('king'))] }, { t: 'Stay in the hall', then: [] }])] },
      { id: 'candle', label: 'A marked candle', r: [965, 510, 94, 115], say: s => s.found('night') ? [G('You know now what happened at every ring.')] : [G('The stub of a night candle. It had six red rings, one for each part of the night, and it has burned down to the last. If you can remember what you heard, you can put the night in order.'), pick([{ t: 'Put the night in order', then: [act(s => s.puzzle('clock'))] }, { t: 'Leave it for now', then: [] }])] },
      { id: 'hearth', label: 'The long hearth', r: [790, 868, 330, 105], say: () => [P('lennox', 'The night has been unruly. Some say the earth was feverous and did shake.', '2.3'), G('The fire is still burning. It has no opinion.')] },
      { id: 'seat', label: 'The high seat', r: [1140, 175, 120, 330], say: () => [G('The host’s seat. The King sat here last night, and Macbeth stood. The hanging above it shows a boar.')] },
      { id: 'stones', label: 'Carved stones in the floor', r: [1165, 890, 390, 85], say: s => s.found('steps') ? [G('Moon, curtain, Hecate, wolf, ghost. You could walk it in the dark. Somebody did.')] : [G('Old carved stones, older than the hall. When you put your hand on them, the light goes out of the room.'), see('dagger'), pick([{ t: 'Follow him', then: [act(s => s.puzzle('walk'))] }, { t: 'Let him go', then: [] }])] },
      { id: 'dark', label: 'The dark under the stair', r: [1470, 560, 200, 240], say: s => !s.found('steps') ? [G('It is black under there. The stones in front of it have been walked on for a hundred years. You might start with those.')] : [G(s.knows('man') && s.knows('woman') ? 'You know who stood here.' : 'Two people stood here, close together, trying not to be heard.'), see(s.knows('man') && s.knows('woman') ? 'named' : 'voices'), ...(s.found('voices') ? [] : [act(s => s.clue('voices')), G('Neither of them gave a name, or not one you could hear. But he told her what the voice in the dark had called him.')])] },
      { id: 'stair', label: 'The stair', r: [1560, 250, 140, 290], say: s => s.flag('openLady') ? [pick([{ t: 'Go up to the family’s chamber', then: [act(s => s.go('lady'))] }, { t: 'Stay in the hall', then: [] }])] : [G('The family’s own rooms. You would need a good reason to go up there, and so far you do not have one.')] }
    ]
  },
  king: {
    name: 'The King’s chamber', start: 780, cast: [['lennox', 330], ['macbeth', 1420]],
    ambient: [.4, .42, .54], lights: [[440, 230, 480, .9], [1210, 250, 520, .95], [860, 640, 520, .45], [1630, 340, 380, .7, 'day'], [40, 560, 360, .6]],
    flames: [[440, 212, 130], [1210, 232, 130]],
    spots: [
      { id: 'lennox', who: 'lennox', label: 'Talk to Lennox' }, { id: 'macbeth', who: 'macbeth', label: 'Talk to Macbeth' },
      { id: 'door', label: 'The way back to the hall', r: [0, 290, 170, 510], say: () => [act(s => s.go('hall'))] },
      { id: 'bed', label: 'The King’s bed', r: [640, 560, 450, 150], say: () => [P('macduff', 'Most {sacrilegious|unholy} murder hath broke {ope|open} the Lord’s anointed temple and stole thence the life o’ th’ building.', '2.3'), G('They have covered him. You leave him covered. Nothing else in the room was moved, not even his gold.')] },
      { id: 'chest', label: 'The King’s chest', r: [404, 635, 216, 210], say: s => s.calling === 'scribe' ? [G('Under his mantle there is a writ with the King’s seal. As a scribe you can read court Latin, and the wax is only two days old.'), see('heir'), act(s => s.clue('heir'))] : [G('A red mantle, and a parchment with the King’s seal. It is in court Latin, in a hand like a bramble hedge. A scribe could read it. You cannot.')] },
      { id: 'cups', label: 'Two cups', r: [1140, 655, 145, 70], say: s => s.found('posset') ? [G('Milk, ale, and enough henbane to flatten a horse.')] : s.calling === 'physician' ? [G('Hot milk and ale. As a physician you only have to smell it. That is henbane, and enough of it to flatten a horse.'), see('drugged'), act(s => { s.clue('posset'); s.set('cup'); })] : s.flag('cup') ? [G('One cup is still here. You have the other.')] : [G('The grooms’ bedtime drink, hot milk and ale. It smells wrong, but you couldn’t say how. You take one cup. Somebody in this castle must know about drink.'), act(s => { s.set('cup'); s.give('cup'); })] },
      { id: 'daggers', label: 'A dagger on a pillow', r: [500, 868, 130, 60], say: s => [P('macbeth', 'There the murderers, steeped in the colors of their trade, their daggers {unmannerly breeched|rudely covered} with gore.', '2.3'), G('The grooms’ own daggers, one on each pillow, laid very neatly.' + (s.calling === 'physician' ? ' As a physician, you notice that neither man has a mark on his hands. They did not fight anybody, not even at the end.' : ' You would think a murderer might hide his knife.'))] },
      { id: 'grooms', label: 'The two grooms', r: [640, 880, 560, 90], say: s => [G('Two men under blankets. There is blood on their pillows in broad smears, as if it had been put on with a hand.'), ...(s.calling === 'player' ? [G('As a player, you know paint when you see it. This is how you would show an audience, from the back of a barn, that a man is guilty.')] : []), act(s => s.clue('badged'))] },
      { id: 'raven', label: 'A narrow window', r: [1580, 220, 110, 250], say: () => [P('lennox', 'The {obscure bird|owl} clamored the livelong night.', '2.3'), G('Even the shutter is too narrow for a man. A raven could get in, and looks as if it is considering it.')] }
    ]
  },
  lady: {
    name: 'The family’s chamber', start: 900, cast: [],
    ambient: [.42, .42, .52], lights: [[590, 200, 520, .9], [1240, 260, 620, 1], [745, 400, 420, .7, 'day'], [980, 640, 330, .35]],
    flames: [[590, 182, 130], [1240, 242, 130]],
    spots: [
      { id: 'bed', label: 'The bed', r: [90, 560, 440, 260], say: s => [P('macbeth', '’Twas a rough night.', '2.3'), G('The bed is smooth, and the pillows are cold. Whatever sort of night it was, nobody spent it here.')] },
      { id: 'window', label: 'The window', r: [630, 230, 230, 340], say: () => [P('voice2', 'The raven himself is hoarse that croaks the fatal entrance of Duncan under my {battlements|castle walls}.', '1.5'), G('That is not a sound. It is what the window remembers. Somebody stood here yesterday, watching the road for the King.')] },
      { id: 'basin', label: 'A bronze basin', r: [905, 610, 155, 90], say: s => [G('The water is red. It has been standing for some hours, and nobody has dared to ask a servant to empty it.'), act(s => s.clue('basin')), ...(s.calling === 'physician' ? [G('As a physician, you wash your hands of blood twice a week. It takes more than one basin. It always does.')] : [])] },
      { id: 'cloth', label: 'A cloth', r: [1064, 652, 95, 90], gone: s => s.flag('cloth'), say: () => [G('A linen cloth, damp, with a stain that has gone brown at the edges. You fold it small and take it with you.'), act(s => { s.set('cloth'); s.give('cloth'); s.clue('basin'); })] },
      { id: 'casket', label: 'A bone casket', r: [1175, 630, 190, 130], say: s => s.found('letter') ? [G('The casket is empty. You have the letter.')] : [G('A little casket of carved bone, stuffed with strips of parchment. Someone tore up a letter, and then could not bring themselves to burn it.'), ...(s.calling === 'scribe' ? [G('As a scribe, you see at once which strip has the wide top margin, and which has the space for a seal. That gives you the first and the last.')] : []), pick([{ t: 'Put the strips in order', then: [act(s => s.puzzle('letter'))] }, { t: 'Leave them for now', then: [] }])] },
      { id: 'gowns', label: 'Two nightgowns', r: [1395, 335, 190, 370], say: s => [G('Two nightgowns, his and hers, with the folds from the chest still in them. They were put on this morning for just long enough to be seen in.'), ...(s.calling === 'player' ? [G('As a player, you know a costume when you see one. You touch the sleeve, and the room fills with people learning their lines.'), see('mask')] : [])] },
      { id: 'bell', label: 'A small bell', r: [1590, 340, 105, 220], say: () => [G('An iron hand bell, hung by the door with its striker beside it. You tap it with a fingernail. It is the sound that woke you in the night.'), act(s => s.clue('bell'))] },
      { id: 'wolf', label: 'A wolf in wool', r: [915, 195, 250, 275], say: () => [P('voice1', 'And withered murder, {alarumed|called to action} by his sentinel, the wolf, whose howl’s his watch.', '2.1'), G('It is beautifully made. Whoever stitched it had a good deal of patience and a steady hand.')] },
      { id: 'down', label: 'The stair down', r: [560, 640, 110, 200], say: () => [act(s => s.go('hall'))] }
    ]
  },
  heath: {
    name: 'Outside the walls', start: 900, cast: [['ross', 820], ['oldman', 1290]],
    ambient: [.62, .66, .74], lights: [[1010, 330, 900, .45, 'day'], [1482, 400, 260, .6], [300, 500, 520, .25, 'moon'], [1000, 900, 700, .2, 'day']], flames: [],
    spots: [
      { id: 'ross', who: 'ross', label: 'Talk to Ross' }, { id: 'oldman', who: 'oldman', label: 'Talk to the Old Man' },
      { id: 'stone', label: 'The standing stone', r: [205, 290, 190, 560], say: s => [G('This is where you met them. The carving is of a wolf, and two joined rings. You lay your palm on it.'), see('sisters'), act(s => s.clue('prophecy'))] },
      { id: 'pool', label: 'A black pool', r: [460, 825, 320, 75], say: () => [P('banquo', 'The earth hath bubbles, as the water has, and these are of them.', '1.3'), G('Something breathes out, down in the peat. The pool remembers Banquo standing here, trying to make a joke of it.')] },
      { id: 'hooves', label: 'Hoofprints', r: [945, 790, 270, 200], say: s => [G('Two horses came down from the castle this morning at a gallop. Here they stopped, and here they went different ways.'), see('princes'), act(s => s.clue('smiles'))] },
      { id: 'stalls', label: 'Broken stalls', r: [1405, 680, 280, 200], say: () => [P('ross', 'And Duncan’s horses, beauteous and swift, the {minions|darlings} of their race, turned wild in nature, broke their stalls, flung out.', '2.4'), G('The boards were broken from the inside.')] },
      { id: 'castle', label: 'The castle', r: [1330, 170, 370, 330], say: () => [pick([{ t: 'Look up at the nests', then: [G('There are martlets’ nests all along the roof.'), see('arrival')] }, { t: 'Go back inside', then: [act(s => s.go('hall'))] }])] },
      { id: 'sun', label: 'The sun', r: [940, 270, 150, 120], say: () => [P('ross', 'By th’ clock ’tis day, and yet dark night strangles the traveling lamp.', '2.4'), G('It is the middle of the morning.')] }
    ]
  }
};
// The heath with the sisters on it: before the story starts, and after it is told.
const SISTERS = { paint: 'heath', cast: [['w1', 430], ['w2', 620], ['w3', 1010]], ambient: [.3, .36, .42], flames: [], start: 720 };
ROOMS.omen = { ...SISTERS, name: 'The heath', lights: [[620, 420, 760, .7, 'moon']], spots: [] };
ROOMS.charm = { ...SISTERS, name: 'The heath', pot: [815, 760], lights: [[815, 800, 620, 1.1], [500, 380, 560, .4, 'moon']], spots: [
  { id: 'pot', label: 'The cauldron', r: [660, 620, 310, 280], say: () => [act(s => s.puzzle('charm'))] }, { id: 'w1', who: 'w1', label: 'Talk to the First Witch' }] };

/* ---------- conversations ---------- */
// hello: said each time. asks: every question can be asked. use: what happens when something is held out.
const slain = act(s => s.clue('slain'));
export const TALK = {
  macduff: {
    hello: s => s.ready() ? [G('Macduff has his cloak on. He is ready to ride, and he is waiting for you.')] : [P('macduff', 'See, and then speak yourselves.', '2.3')],
    asks: s => [
      { id: 'who', t: 'Is ’t known who did this more than bloody deed?', ref: '2.4', then: [P('macduff', 'Those that Macbeth hath slain.', '2.4'), G('He means the King’s two grooms. Macbeth killed them both this morning, before anybody else could speak to them.'), slain] },
      { id: 'sons', t: 'Where are the King’s sons?', then: [P('macduff', 'Malcolm and Donalbain, the King’s two sons, are stol’n away and fled, which puts upon them suspicion of the deed.', '2.4'), act(s => s.clue('fled'))] },
      { id: 'found', t: 'You were the one who found him?', then: [P('macduff', 'He did command me to call {timely|early} on him. I have almost slipped the hour.', '2.3'), G('That is what he said at the King’s door this morning, a moment before he opened it. He keeps saying it.')] },
      { id: 'next', t: 'Where should I look next?', again: 1, then: [act(s => s.hint())] },
      s.ready() && { id: 'tell', t: 'I can tell you what happened.', again: 1, last: 1, then: [act(s => s.accuse())] }],
    use: { cloth: () => [G('He looks at the stain, and at the stair, and then very carefully at nothing. He tells you to keep it hidden.')], letter: () => [G('He reads it twice. He asks you what else you have. A letter about a dream is not a murder.')], cup: () => [G('He smells it and shakes his head. He says the Porter is the expert.')] }
  },
  banquo: {
    hello: () => [P('banquo', 'Fears and scruples shake us.', '2.3')],
    asks: s => [
      { id: 'late', t: 'You were awake late last night.', then: [G('He says nothing, but he puts his hand on the back of the high seat. It remembers.'), see('midnight'), act(s => s.clue('refusal'))] },
      { id: 'think', t: 'What do you think happened?', then: [P('banquo', 'In the great hand of God I stand, and thence against the undivulged pretense I fight of treasonous malice.', '2.3'), G('It is a careful answer. He is choosing his words like a man crossing ice.')] },
      s.found('refusal') && { id: 'sisters', t: 'Who are the three sisters?', then: [G('He looks round to see who is listening, and then towards the gate. Whatever happened, it happened out there, by the standing stone.')] }],
    use: { letter: () => [G('He reads as far as “these Weïrd Sisters saluted me”, and folds it up. He was there. He heard every word of it.')] }
  },
  porter: {
    hello: s => [P('porter', s.flag('openHeath') ? 'Anon, anon!' : 'Knock, knock! Never at quiet.', '2.3')],
    asks: s => [
      { id: 'late', t: 'Was it so late, friend, ere you went to bed, that you do lie so late?', ref: '2.3', then: [P('porter', 'Faith, sir, we were {carousing|drinking} till the {second cock|three in the morning}, and drink, sir, is a great provoker of three things.', '2.3')] },
      { id: 'three', t: 'What three things does drink especially provoke?', ref: '2.3', then: [P('porter', 'Marry, sir, nose-painting, sleep, and urine.', '2.3'), G('He has been waiting all morning for someone to ask.')] },
      { id: 'gate', t: 'Did anyone come in during the night?', then: [P('porter', 'This place is too cold for hell. I’ll devil-porter it no further.', '2.3'), G('He means no. He barred the gate at dark, and he opened it when Macduff had been knocking for some time. Nobody else came or went.'), act(s => s.clue('gate'))] },
      !s.flag('openHeath') && { id: 'open', t: 'Will you open the gate for me?', again: 1, then: [P('porter', 'I pray you, remember the porter.', '2.3'), ...(s.calling === 'player' ? [G('He is holding out his hand. As a player, you have a better idea. This man has been doing a comic turn all morning with nobody to play against.'), pick([
        { t: 'Knock, knock, knock! Who’s there, i’ th’ name of Beelzebub?', ref: '2.3', then: [P('porter', 'Here’s a farmer that hanged himself on th’ expectation of plenty.', '2.3'), G('You do the farmer. He does the devil. By the time you get to the tailor he is crying with laughter, and he lifts the bar for nothing.'), act(s => s.open('heath'))] }, { t: 'Not now', then: [] }])] : [G('He is holding out his hand. A coin would do it.')])] }],
    use: {
      penny: () => [P('porter', 'I pray you, remember the porter.', '2.3'), G('You remember him, to the value of one silver penny. He puts his shoulder under the bar and lifts it.'), act(s => { s.take('penny'); s.open('heath'); })],
      cup: () => [G('He takes a professional sniff, and his eyebrows go up.'), P('porter', 'It provokes the desire, but it takes away the performance.', '2.3'), G('He would not touch it himself. There is something in there to make a man sleep like the dead. He gives you back an empty cup, and you decide not to ask.'), act(s => { s.take('cup'); s.clue('posset'); })]
    }
  },
  lady: {
    hello: () => [P('lady', 'Woe, alas! What, in our house?', '2.3')],
    asks: s => [
      { id: 'bell', t: 'Did you hear anything in the night?', then: [P('lady', 'What’s the business, that such a hideous trumpet calls to {parley|a meeting} the sleepers of the house? Speak, speak!', '2.3'), G('That is what she said when the alarm rang. She came down in her nightgown, wide awake, with her veil neatly pinned.')] },
      { id: 'faint', t: 'I heard that you fainted.', then: [P('lady', 'Help me hence, ho!', '2.3'), ...(s.calling === 'physician' ? [G('You take her wrist before she can object. As a physician, you know what a faint does to the blood. Hers is as slow and even as a millwheel.'), act(s => s.clue('pulse'))] : [G('She closes her eyes. A physician might make more of it than you can.')])] },
      s.found('bell') && { id: 'mybell', t: 'What do you use the small bell for?', then: [G('She says it is for the servants. She says it a little too quickly, and she has not asked how you know about it.')] }],
    use: { cloth: () => [P('lady', 'Help me hence, ho!', '2.3'), G('She only looked at it for a moment. Then she looked at you for rather longer.')], letter: () => [G('She holds out her hand for it. She does not ask what it is. You put it back in your satchel.')], cup: () => [G('She says the grooms were great drinkers. You had not told her whose cup it was.')] }
  },
  lennox: {
    hello: () => [G('Lennox is very young. He has been told to guard the room, and he is guarding it.')],
    asks: s => [
      { id: 'saw', t: 'What did you find in here?', then: [P('lennox', 'Those of his chamber, as it seemed, had done ’t. Their hands and faces were all {badged|marked} with blood. So were their daggers, which unwiped we found upon their pillows.', '2.3'), act(s => s.clue('badged'))] },
      { id: 'spoke', t: 'Did the grooms say anything?', then: [P('lennox', 'They stared and were {distracted|out of their minds}. No man’s life was to be trusted with them.', '2.3'), G('They stared. They did not run or fight, and they did not seem to know where they were.')] },
      { id: 'night', t: 'What sort of night was it?', then: [P('lennox', 'The night has been unruly. Lamentings heard i’ th’ air, strange screams of death.', '2.3'), P('lennox', 'My young remembrance cannot parallel a fellow to it.', '2.3')] }],
    use: { cup: () => [G('He says that both grooms were still half asleep when he shook them. He had wondered about that.')] }
  },
  macbeth: {
    hello: () => [P('macbeth', 'Had I but died an hour before this {chance|event}, I had lived a blessèd time.', '2.3')],
    asks: s => [
      { id: 'killed', t: 'You killed the grooms.', then: [P('macbeth', 'O, yet I do repent me of my fury, that I did kill them.', '2.3'), slain] },
      { id: 'why', t: 'Wherefore did you so?', ref: '2.3', then: [P('macbeth', 'Who can be wise, amazed, {temp’rate|calm} and furious, loyal and neutral, in a moment? No man.', '2.3'), P('macbeth', 'Here lay Duncan, his silver skin laced with his golden blood.', '2.3'), ...(s.calling === 'player' ? [G('It is a very good speech. As a player, you notice that he takes his breaths in the right places. Men who are truly shocked do not.'), act(s => s.clue('acting'))] : [G('Everyone who heard it was moved. One or two of them were also puzzled.')])] },
      { id: 'sleep', t: 'Did you sleep?', then: [P('macbeth', '’Twas a rough night.', '2.3'), G('He has not looked at the bed once since you came in.')] }],
    use: { letter: () => [G('You have your hand on it, and then you look at his face. You leave it in the satchel.')], cloth: () => [G('You think better of it. There is only one door, and he is a large man.')] }
  },
  ross: {
    hello: () => [P('ross', 'How goes the world, sir, now?', '2.4')],
    asks: s => [
      { id: 'horses', t: 'What happened to the horses?', then: [P('ross', 'And Duncan’s horses, a thing most strange and certain, turned wild in nature, broke their stalls, flung out, contending ’gainst obedience, as they would make war with mankind.', '2.4')] },
      { id: 'title', t: 'What do people call Macbeth?', then: [G('It depends when you ask, he says. He brought the news himself, on this heath.'), see('cawdor'), G('Glamis since his father died. Cawdor since last week. One man, two names.'), act(s => s.clue('titles'))] },
      { id: 'next', t: 'Who will be King now?', then: [P('ross', 'Then ’tis most like the {sovereignty|crown} will fall upon Macbeth.', '2.4'), G('He is the nearest in blood, now that the sons have run. Ross will go to Scone to see him crowned.')] }],
    use: { letter: () => [G('He was the one who brought the news that made the second line of it true. He would rather not have been.')] }
  },
  w1: { hello: () => [P('w1', 'Round about the cauldron go.', '4.1')], asks: s => [{ id: 'stir', t: 'Give me the ladle.', again: 1, last: 1, then: [act(s => s.puzzle('charm'))] }] },
  oldman: {
    hello: () => [P('oldman', '{Threescore and ten|seventy years} I can remember well, but this sore night hath {trifled former knowings|made everything before it look small}.', '2.4')],
    asks: s => [
      { id: 'owl', t: 'What have you seen?', then: [P('oldman', '’Tis unnatural, even like the deed that’s done. On Tuesday last a falcon, tow’ring in her pride of place, was by a mousing owl hawked at and killed.', '2.4'), G('A small bird that hunts at night has brought down a great one. He looks at the castle while he says it.')] },
      { id: 'horses', t: 'And the King’s horses?', then: [P('oldman', '’Tis said they eat each other.', '2.4')] }],
    use: { penny: () => [G('He folds your fingers back over it. Keep it for the Porter, he says. Everyone has to.')], cup: () => [G('He pours it out on the heather. By the time you have finished talking, the heather has wilted.')] }
  }
};

/* ---------- puzzles ---------- */
// The night in order. Each line says something about when it was spoken.
export const CLOCK = {
  title: 'The marked candle', intro: 'You were half asleep, but you heard all of this. Tap what you heard, from the start of the night to the end of it.', from: 'All six are from the play, Act 1, scene 7 to Act 2, scene 3.',
  lines: [['He has almost supped.', '1.7'], ['The moon is down, and she goes down at twelve.', '2.1'], ['I go, and it is done. The bell invites me.', '2.1'], ['It was the owl that shrieked. He is about it.', '2.2'], ['I hear a knocking at the south entry.', '2.2'], ['Ring the alarum bell! Murder and treason!', '2.3']], mix: [3, 0, 4, 2, 5, 1],
  wrong: n => `${['None of them is', 'One is', 'Two are', 'Three are', 'Four are'][n]} at the right ring. Listen for the moon, the bell and the owl.`,
  done: [G('Supper, moonset, the bell, the owl, the knocking, the alarm. Somebody walked when the bell rang, and it was over soon after the owl. You had been listening to a murder.'), act(s => s.clue('night'))]
};
// Across the floor in the dark. On each row, one stone shows what the line describes.
export const WALK = {
  title: 'The way he walked', intro: 'Each line of his tells you which stone he stepped on. Step on the wrong one, and it will say so.',
  rows: [
    ['Now o’er the one half-world nature seems dead,', 'half', ['sun', 'half', 'tree']],
    ['and wicked dreams abuse the curtained sleep.', 'bed', ['bed', 'horse', 'eye']],
    ['Witchcraft celebrates pale {Hecate’s|goddess of the moon and of witches} {off’rings|ceremonies},', 'moon', ['cross', 'tree', 'moon']],
    ['and withered murder, alarumed by his sentinel, the wolf,', 'wolf', ['boar', 'wolf', 'raven']],
    ['towards his design moves like a ghost.', 'ghost', ['ghost', 'sun', 'boar']]],
  names: { sun: 'The sun', half: 'A world, half dark', tree: 'A tree', bed: 'A curtained bed', horse: 'A horse', eye: 'An open eye', cross: 'A cross', moon: 'A crescent moon', boar: 'A boar', wolf: 'A wolf', raven: 'A raven', ghost: 'A ghost' },
  wrong: ['Thy very stones {prate|chatter} of my {whereabouts|where I am}.', '2.1'],
  done: [P('voice1', 'Hear not my steps, which way they walk.', '2.1'), G('It brings you to the King’s door. You turn round and look back the way he came. The first stone is at the foot of the family’s stair.'), G('Now you have your reason to go up.'), act(s => { s.clue('steps'); s.open('lady'); })]
};
export const LETTER = {
  title: 'The torn letter', intro: 'Five strips of one letter. Tap them in the order they were written.', from: 'From the play. Act 1, scene 5.',
  lines: ['They met me in the day of success, and I have learned by the perfect’st report they have more in them than mortal knowledge.', 'When I burned in desire to question them further, they made themselves air, into which they vanished.', 'Whiles I stood rapt in the wonder of it came missives from the King, who all-hailed me “Thane of Cawdor,” by which title, before, these Weïrd Sisters saluted me,', 'and referred me to the coming on of time with “Hail, king that shalt be.”', 'This have I thought good to deliver thee, my dearest partner of greatness. Lay it to thy heart, and farewell.'], mix: [2, 4, 0, 3, 1],
  wrong: n => `The torn edges do not meet. ${['None of them is', 'One is', 'Two are', 'Three are'][n]} in the right place.`,
  done: [G('The edges meet. The King hailed only one man as Thane of Cawdor this week. Macbeth wrote this.'), P('voice2', 'Glamis thou art, and Cawdor, and shalt be what thou art promised.', '1.5'), P('voice2', 'Yet do I fear thy nature. It is too full o’ th’ milk of human kindness to catch the nearest way.', '1.5'), G('That was the casket remembering. Somebody read this letter aloud, alone, and then began to plan.'), act(s => { s.give('letter'); s.clue('letter'); })]
};
// The charm. Each line describes one ingredient, and each ingredient has a false twin.
export const CHARM = {
  title: 'The charm', intro: 'The sisters call for one thing at a time. Find it, throw it in, and stir.',
  steps: [
    ['toad', 'Under cold stone days and nights has thirty-one {sweltered|sweated out} venom sleeping got, boil thou first i’ th’ charmèd pot.', 'w1'],
    ['snake', 'Fillet of a {fenny|living in a bog} snake, in the cauldron boil and bake.', 'w2'],
    ['hemlock', 'Root of hemlock digged i’ th’ dark.', 'w3'],
    ['yew', 'Slips of yew slivered in the moon’s eclipse.', 'w3'],
    ['blood', 'Cool it with a baboon’s blood. Then the charm is firm and good.', 'w2']],
  jars: { yewsun: ['Yew twigs', 'Cut at noon, under a clear sky', '#6d8a4a'], toad: ['A toad', 'It slept a month beneath a rock', '#7a7a44'], hemlock: ['Hemlock root', 'Dug up at midnight', '#a89a6a'], adder: ['Adder', 'Caught sunning itself on dry rock', '#9a5a3a'], snake: ['Grass snake', 'Caught in the marsh', '#4f7a5c'], yew: ['Yew twigs', 'Cut while the moon went out', '#39503a'], blood: ['A flask from Barbary', 'It came from a creature like a man with a tail', '#8e2430'], hemday: ['Hemlock root', 'Dug up at breakfast time', '#c9b98a'] },
  order: ['yewsun', 'toad', 'hemlock', 'adder', 'snake', 'yew', 'blood', 'hemday'],
  chant: ['Double, double toil and trouble; fire burn, and cauldron bubble.', '4.1'],
  wrong: 'The pot spits it out. Read the line again.'
};

/* ---------- the end ---------- */
export const OBJECT = { // Macduff's answer when part of the theory is wrong
  hand: 'He shakes his head. He does not believe that is who held the daggers.', helper: 'He frowns. Somebody helped, he is sure of that, but not the way you tell it.', sign: 'He does not think that was the signal.', blame: 'He asks you who was found covered in blood.', motive: 'He does not think that is what it was for.'
};
export const TOLD = s => [
  G('You tell Macduff all of it, quietly, in the order it happened. He does not interrupt you.'),
  P('macduff', 'O horror, horror, horror!', '2.3'),
  G('He believes you. He also knows what it is worth. Macbeth is already on the road.'),
  P('macduff', 'He is already named and gone to Scone to be {invested|crowned}.', '2.4'),
  G('Ross has come in from the road, and is listening.'),
  P('ross', 'Will you to Scone?', '2.4'), P('macduff', 'No, cousin, I’ll to Fife.', '2.4'),
  G('It is the only thing he can safely say. Every other thane will kneel. One will not be there, and people will notice, and that is how it will start.'),
  P('macduff', 'Well, may you see things well done there. Adieu, lest our old robes sit easier than our new.', '2.4'),
  G('He rides. You go out to the heath, because someone out there has been waiting for you to finish.'),
  act(s => { s.set('told'); s.go('heath'); })
];
export const HEATH = s => [
  P('w2', 'By the pricking of my thumbs, something wicked this way comes.', '4.1'),
  G('She means you. She seems to be joking.'),
  ask([{ t: 'What is ’t you do?', ref: '4.1', then: [P('w1', 'A deed without a name.', '4.1')] }, { t: 'What happens to him?', then: [G('She holds out a ladle. If you want to see what is coming, you will have to help with the cooking.')] }]),
  act(s => s.puzzle('charm'))
];
export const VISIONS = [
  P('w1', 'Show his eyes, and grieve his heart. Come like shadows; so depart.', '4.1'), see('crowned'), see('sleepwalk'), see('wood'), see('duel'), see('scone'),
  G('The steam clears. The pot is cold, and there is nobody on the heath but you.'), act(s => s.finish())
];
export const END = { quote: ['banquo', 'If you can look into the seeds of time and say which grain will grow and which will not, speak, then, to me.', '1.3'] };

export const WRONG_USE = () => [G('Nothing comes of that. Try it somewhere else.')];

export function hint(s) {
  if (!s.found('badged')) return 'Go into the King’s chamber. Ask Lennox what he found.';
  if (!s.found('slain')) return 'Ask Macduff who did it, or ask Macbeth about the grooms.';
  if (!s.found('posset')) return s.has('cup') ? 'The Porter knows about drink. Tap the cup in your satchel, then use it on him.' : 'There are two cups by the King’s bed.';
  if (!s.found('gate')) return 'Ask the Porter whether anyone came in during the night.';
  if (!s.found('steps')) return 'Touch the carved stones in the floor of the hall, near the stair, and follow what you see.';
  if (!s.found('basin') || !s.found('bell')) return 'Go up the stair to the family’s chamber. Look at the basin, and at the bell by the door.';
  if (!s.found('voices')) return 'Go and listen in the dark under the stair, in the hall.';
  if (!s.flag('openHeath')) return s.calling === 'player' ? 'Ask the Porter to open the gate, and give him someone to act with.' : s.has('penny') ? 'The Porter wants a coin. Tap the penny in your satchel, then use it on him.' : 'There is something in the straw where you slept.';
  if (!s.found('titles')) return 'Outside the walls, ask Ross what people call Macbeth.';
  if (!s.found('prophecy')) return 'Lay your hand on the standing stone, outside the walls.';
  if (!s.found('letter')) return 'There is a bone casket in the family’s chamber, full of torn strips.';
  if (!s.found('night')) return 'The marked candle in the hall can tell you the order of the night.';
  if (!s.found('fled')) return 'Ask Macduff where the King’s sons are.';
  if (!s.found('smiles')) return 'Look at the hoofprints outside the walls.';
  if (!s.found('refusal')) return 'Ask Banquo why he was awake so late.';
  if (!s.ready()) return 'You have the clues. Open your notebook, choose a question, and find the two clues that answer it.';
  return 'Check your theory in the notebook, then tell Macduff that you know what happened.';
}
