// The story: rooms, people, clues and every word on screen.
//
//   P(who, text, ref)  a line from the play. ref is act.scene. Shown on parchment.
//   G(text)            written for this game. Shown on the dark panel.
//   {word|meaning}     a word the player can tap for its meaning.
//   ask([...])         questions. The player can ask every one before moving on. Each has t (text), an optional ref
//                      if it is from the play, and then (the answer, as more steps).
//   pick([...])        the same, but the player chooses only one.
//   see('id')          ghosts act out one of the MEMORIES, then the present comes back.
//   act(fn)            changes the game. `s` below gives has, flag, set, give, take, prove, calling, name.
//
// People other than the player only ever speak lines from the play. In the present, which is Friday before dawn,
// they only say what they say in the play that night (act 5, scene 3). Anything said earlier belongs in a memory.
export const P = (who, t, ref) => ({ who, t, ref });
export const G = (t, who) => ({ who, t });
export const ask = options => ({ ask: options });
export const pick = options => ({ ask: options, once: 1 });
export const act = run => ({ run });
export const see = id => ({ see: id });   // step into one of the MEMORIES below, then come back

export const PEOPLE = {
  prince: { name: 'Prince Escalus', look: { skin: '#d9a07a', hair: '#8b8076', style: 'short', cloak: '#7a2036', hat: 'toque', chain: 1, beard: 'full', age: 1, front: '#3a2540', ruff: 1 } },
  friar: { name: 'Friar Laurence', look: { skin: '#cf9874', hair: '#8d837a', style: 'tonsure', cloak: '#7a6048', hat: 'cowl', rope: 1, age: 1, sad: 1 } },
  guard: { name: 'Capulet’s man', look: { skin: '#b98260', hair: '#3a2820', style: 'short', cloak: '#6e2a30', hat: 'helm', beard: 'full', holds: 'lantern' } },
  balthasar: { name: 'Balthasar, Romeo’s servant', look: { skin: '#a86b48', hair: '#241712', style: 'curls', cloak: '#2f5a66', sad: 1, holds: 'letter' } },
  john: { name: 'Friar John', look: { skin: '#8a5a3c', hair: '#2a1a14', style: 'tonsure', cloak: '#6d6256', hat: 'cowl', rope: 1, sad: 1, beard: 'full' } },
  nurse: { name: 'Juliet’s Nurse', look: { skin: '#e0ab88', hair: '#9a9088', style: 'none', cloak: '#5b4a66', hat: 'coif', age: 1, sad: 1 } },
  romeo: { name: 'Romeo', look: { skin: '#c98f66', hair: '#2b1812', style: 'curls', cloak: '#2c4f78', trim: '#d9c08a', front: '#1f3350' } },
  juliet: { name: 'Juliet', look: { skin: '#e2b08c', hair: '#5a3018', style: 'long', cloak: '#d8a79a', trim: '#e6c679', front: '#f0dcc4' } },
  paris: { name: 'Paris', look: { skin: '#e0b08a', hair: '#8a5a2c', style: 'short', cloak: '#4f6a4a', trim: '#e0c27a', hat: 'cap', beard: 'moustache', sad: 1 } },
  capulet: { name: 'Capulet', look: { skin: '#cf9670', hair: '#77706a', style: 'short', cloak: '#6a1f2c', trim: '#d8b46a', front: '#2c1a22', beard: 'full', age: 1, sad: 1, ruff: 1 } },
  lady: { name: 'Lady Capulet', look: { skin: '#dba882', hair: '#4a2a1c', style: 'up', hat: 'net', cloak: '#8a3040', trim: '#d8b46a', front: '#3a1a24', sad: 1 } },
  montague: { name: 'Montague', look: { skin: '#b98058', hair: '#a8a199', style: 'short', cloak: '#2a4560', trim: '#c9b98a', front: '#18283a', beard: 'full', age: 1, sad: 1, ruff: 1 } },
  benvolio: { name: 'Benvolio, Romeo’s cousin', look: { skin: '#a8704a', hair: '#1f1410', style: 'short', cloak: '#3c6480', trim: '#d9c08a', front: '#25405a', beard: 'point', sad: 1 } },
  mercutio: { name: 'Mercutio', look: { skin: '#d29a6e', hair: '#8a4420', style: 'curls', cloak: '#b5722c', trim: '#f0d9a0', front: '#6a2f38', hat: 'cap', beard: 'moustache' } },
  tybalt: { name: 'Tybalt', look: { skin: '#c08a62', hair: '#15100f', style: 'long', cloak: '#8e2230', trim: '#1f1418', front: '#2a1218', beard: 'point' } },
  watch: { name: 'First Watchman' }, watch3: { name: 'Third Watchman' }, chorus: { name: 'Chorus' }
};

export const ITEMS = {
  ring: { name: 'Ruby ring', text: 'A woman’s ring, found on the floor of the tomb. Somebody will know whose it was.', icon: '<circle cx="24" cy="29" r="12" fill="none" stroke="#e0b255" stroke-width="5"/><path d="M17 13l4-6h6l4 6-7 7z" fill="#d83c4c"/>' },
  key: { name: 'Nurse’s key', text: 'A small brass key. The Nurse looked at the chest when she gave it to you.', icon: '<circle cx="15" cy="16" r="8" fill="none" stroke="#e0b255" stroke-width="5"/><path d="M21 22l17 17M32 33l6-6M37 38l5-5" stroke="#e0b255" stroke-width="5" fill="none"/>' },
  page: { name: 'Torn page', play: ['friar', '…{two and forty|forty-two} hours, and then awake as from a pleasant sleep.', '4.1'], text: 'Torn from a book. It was wrapped round an empty vial in Juliet’s chest.', icon: '<path d="M10 6h26l-3 8 5 6-4 8 3 6-5 8H10z" fill="#efe0bd"/><path d="M15 14h13M15 21h15M15 28h12" stroke="#7a5a3c" stroke-width="3"/>' },
  letter: { name: 'Returned letter', text: 'Friar Laurence’s letter to Romeo. The seal has never been broken by the man it was written to.', icon: '<path d="M6 9h36v30H6z" fill="#efe0bd"/><path d="M6 9h36v11H6z" fill="#d3c097"/><path d="M6 20h36M17 20v19M31 20v19" fill="none" stroke="#9a7d55" stroke-width="2.5"/><circle cx="24" cy="21" r="6" fill="#a82833"/>' }
};

// The six links in the chain, in the order they happened.
export const PROOF = {
  marriage: { name: 'A secret marriage', text: 'Romeo and Juliet were married in Friar Laurence’s cell. The Nurse helped.', play: ['nurse', 'There stays a husband to make you a wife.', '2.5'] },
  duel: { name: 'A fight in the square', text: 'Tybalt killed Mercutio, and Romeo killed Tybalt. The Prince banished Romeo to Mantua, away from his new wife.', play: ['prince', 'And for that offense immediately we do exile him hence.', '3.1'] },
  potion: { name: 'A borrowed death', text: 'Juliet drank a potion that made her seem dead for forty-two hours. She was buried alive, and asleep.', play: ['friar', 'And in this borrowed likeness of shrunk death thou shalt continue two and forty hours.', '4.1'] },
  letter: { name: 'A letter stopped', text: 'The letter telling Romeo the plan never left Verona. Plague officers shut its messenger in a house.', play: ['john', 'I could not send it. Here it is again.', '5.2'] },
  news: { name: 'The wrong news', text: 'Balthasar had seen Juliet buried. He rode to Mantua and told Romeo that she was dead.', play: ['balthasar', 'I brought my master news of Juliet’s death.', '5.3'] },
  poison: { name: 'A cup of poison', text: 'Romeo came back to the tomb with poison he had bought, and died before Juliet woke.', play: ['juliet', 'Poison, I see, hath been his {timeless|too early} end.', '5.3'] }
};
export const ORDER = Object.keys(PROOF);

// Places on the map. A place appears once its flag is set.
export const PLACES = { tomb: null, cell: 'openCell', chamber: 'openHouse', square: 'openSquare' };

export const CALLINGS = {
  physician: { name: 'Physician', text: 'You can read bodies and medicines. You see how people really died, and you can’t be fooled by the wrong herb.' },
  scribe: { name: 'Scribe', text: 'You can read paper, ink and seals. You find words that other people thought they had destroyed.' },
  player: { name: 'Travelling player', text: 'You can read faces and staged fights. You know when someone is acting, and you can throw your voice to fool a guard.' }
};

/* ===== MEMORIES =====
   What happened before tonight. Touching the right thing lets the player see it happen.
   when and where are shown on screen. at sets the order in the journal's timeline.
   cast: who is there, x position, and optionally y (top of the figure), size, and cut (hide everything below this height).
   ambient changes the light for the time of day. title is what the journal calls it. */
const TWO = (a, b, x, gap = 250) => [{ who: a, x: x - gap / 2 }, { who: b, x: x + gap / 2 }];
const GARDEN = [{ who: 'romeo', x: 1440, y: 560, size: .62 }, { who: 'juliet', x: 1555, y: 206, size: .62, cut: 394 }];
export const MEMORIES = {
  feast: { at: 1, when: 'Sunday night', where: 'A feast in Capulet’s house', place: 'hall', title: 'Romeo and Juliet meet', cast: [{ who: 'romeo', x: 470 }, { who: 'juliet', x: 830 }, { who: 'nurse', x: 1090 }], say: [
    G('Romeo has come to his enemy’s feast in a mask. He sees a girl across the room.'),
    P('romeo', 'O, she doth teach the torches to burn bright!', '1.5'),
    P('romeo', 'Did my heart love till now? {Forswear|Deny} it, sight, for I ne’er saw true beauty till this night.', '1.5'),
    G('By the end of the night, Juliet loves him too. She asks her Nurse who he is.'),
    P('nurse', 'His name is Romeo, and a Montague, the only son of your great enemy.', '1.5'),
    P('juliet', 'My only love sprung from my only hate! Too early seen unknown, and known too late!', '1.5')] },
  wall: { at: 2, when: 'Sunday night', where: 'The Capulet orchard, after the feast', place: 'orchard', title: 'Romeo climbs the orchard wall', cast: GARDEN, say: [
    G('Romeo has climbed into the garden of the family that hates his. Juliet sees him from her balcony.'),
    P('juliet', 'The orchard walls are high and hard to climb, and the place death, considering who thou art.', '2.2'),
    P('romeo', 'With love’s light wings did I {o’erperch|fly over} these walls, for stony limits cannot hold love out.', '2.2'),
    P('juliet', 'If they do see thee, they will murder thee.', '2.2'),
    P('romeo', 'I have night’s cloak to hide me from their eyes.', '2.2')] },
  balcony: { at: 3, when: 'Sunday night', where: 'Under Juliet’s balcony', place: 'orchard', title: 'Romeo listens under the balcony', cast: GARDEN, say: [
    G('Juliet comes out into the moonlight. She does not know that anyone is below.'),
    P('romeo', 'But soft, what light through {yonder|that} window breaks? It is the East, and Juliet is the sun.', '2.2'),
    P('juliet', 'O Romeo, Romeo, {wherefore|why} art thou Romeo? Deny thy father and refuse thy name.', '2.2'),
    G('They talk until nearly morning, and promise to marry the next day.'),
    P('juliet', 'Good night, good night. Parting is such sweet sorrow that I shall say “Good night” till it be morrow.', '2.2')] },
  moon: { at: 4, when: 'Sunday night', where: 'Under Juliet’s balcony', place: 'orchard', title: 'A promise by moonlight', cast: GARDEN, say: [
    P('romeo', 'Lady, by {yonder|that} blessèd moon I vow, that tips with silver all these fruit-tree tops.', '2.2'),
    P('juliet', 'O, swear not by the moon, th’ {inconstant|always changing} moon, that monthly changes in her {circled orb|orbit}.', '2.2')] },
  herbs: { at: 5, when: 'Monday, at dawn', where: 'Friar Laurence’s cell', place: 'cell', title: 'The Friar gathers his plants', ambient: [.62, .6, .6], cast: [{ who: 'friar', x: 470 }], say: [
    G('The morning after the feast. Friar Laurence is about to go out and pick plants.'),
    P('friar', 'The grey-eyed morn smiles on the frowning night, check’ring the eastern clouds with streaks of light.', '2.3'),
    P('friar', 'I must {upfill|fill up} this {osier cage|willow basket} of ours with {baleful|poisonous} weeds and precious-juicèd flowers.', '2.3')] },
  plants: { at: 6, when: 'Monday, at dawn', where: 'Friar Laurence’s cell', place: 'cell', title: 'Poison and medicine', ambient: [.62, .6, .6], cast: [{ who: 'friar', x: 520 }], say: [
    G('Friar Laurence turns a small flower over in his fingers.'),
    P('friar', 'O, {mickle|great} is the powerful grace that lies in plants, herbs, stones, and their true qualities.', '2.3'),
    P('friar', 'Within the infant {rind|skin} of this weak flower poison hath residence and medicine power.', '2.3')] },
  yes: { at: 7, when: 'Monday, about noon', where: 'Capulet’s house', place: 'chamber', title: 'The Nurse brings an answer', ambient: [.6, .54, .54], cast: TWO('juliet', 'nurse', 640), say: [
    G('Juliet sent her Nurse to find Romeo, and has been waiting for hours.'),
    P('juliet', 'What says he of our marriage? What of that?', '2.5'),
    P('nurse', 'Then {hie you hence|hurry} to Friar Laurence’ cell. There stays a husband to make you a wife.', '2.5'),
    P('juliet', 'Hie to high fortune! Honest Nurse, farewell.', '2.5')] },
  wedding: { at: 8, when: 'Monday afternoon', where: 'Friar Laurence’s cell', place: 'cell', title: 'A secret wedding', ambient: [.66, .6, .54], cast: [{ who: 'romeo', x: 360 }, { who: 'friar', x: 610 }, { who: 'juliet', x: 860 }], say: [
    P('romeo', 'Then love-devouring death do what he dare, it is enough I may but call her mine.', '2.6'),
    P('friar', 'These violent delights have violent ends, and in their triumph die, like fire and powder.', '2.6'),
    G('Juliet comes in, out of breath. There are no guests.'),
    P('friar', 'Come, come with me, and we will make short work.', '2.6')] },
  ring: { at: 9, when: 'Monday evening', where: 'Juliet’s chamber', place: 'chamber', title: 'Juliet sends her ring', cast: TWO('juliet', 'nurse', 660), say: [
    G('Hours after the wedding, Romeo has killed Juliet’s cousin Tybalt in a street fight. He has been banished from Verona, and he is hiding.'),
    P('nurse', 'Hie to your chamber. I’ll find Romeo to comfort you. I {wot|know} well where he is.', '3.2'),
    P('juliet', 'O, find him! Give this ring to my true knight, and bid him come to take his last farewell.', '3.2')] },
  heat: { at: 8.1, when: 'Monday afternoon', where: 'The square', place: 'square', title: 'A hot day in the square', ambient: [.84, .76, .62], cast: TWO('benvolio', 'mercutio', 700), say: [
    G('An hour after the wedding. Romeo’s friends are out in the heat with nothing to do.'),
    P('benvolio', 'I pray thee, good Mercutio, let’s {retire|go home}. The day is hot, the Capels are {abroad|out in the streets}, and if we meet we shall not ’scape a brawl.', '3.1'),
    P('benvolio', 'By my head, here comes the Capulets.', '3.1'),
    P('mercutio', 'By my heel, I care not.', '3.1')] },
  insult: { at: 8.2, when: 'Monday afternoon', where: 'The square', place: 'square', title: 'Tybalt insults Romeo', ambient: [.84, .76, .62], cast: [{ who: 'mercutio', x: 560 }, { who: 'romeo', x: 800 }, { who: 'tybalt', x: 1050 }], say: [
    G('Tybalt, Juliet’s cousin, has come looking for Romeo.'),
    P('tybalt', 'Romeo, the love I bear thee can afford no better term than this: thou art a {villain|low, worthless man}.', '3.1'),
    P('romeo', 'I do protest I never injured thee, but love thee better than thou canst {devise|imagine}.', '3.1'),
    P('mercutio', 'O calm, dishonorable, vile submission!', '3.1')] },
  plague: { at: 8.3, when: 'Monday afternoon', where: 'The square', place: 'square', title: 'Mercutio and Romeo', ambient: [.84, .76, .62], cast: [{ who: 'mercutio', x: 660, lean: 9 }, { who: 'romeo', x: 890 }], say: [
    P('mercutio', 'Why the devil came you between us? I was hurt under your arm.', '3.1'),
    P('romeo', 'I thought all for the best.', '3.1'),
    P('mercutio', 'Ask for me tomorrow, and you shall find me a grave man.', '3.1'),
    P('mercutio', 'A plague o’ both your houses!', '3.1'),
    G('He dies a few minutes later. Romeo goes after Tybalt and kills him, and only then thinks of Juliet.'),
    P('romeo', 'O, I am Fortune’s {fool|plaything}!', '3.1')] },
  exile: { at: 8.4, when: 'Monday afternoon', where: 'The square', place: 'square', title: 'The Prince banishes Romeo', ambient: [.84, .76, .62], cast: TWO('prince', 'benvolio', 800), say: [
    G('Romeo has run. The Prince asks Benvolio what happened, and then he decides.'),
    P('benvolio', 'Tybalt, here slain, whom Romeo’s hand did slay.', '3.1'),
    P('prince', 'And for that offense immediately we do exile him hence.', '3.1')] },
  cords: { at: 10, when: 'Monday evening', where: 'Juliet’s chamber', place: 'chamber', title: 'The rope ladder', cast: TWO('juliet', 'nurse', 660), say: [
    G('The rope ladder was for Romeo, to climb up on their wedding night. Now he has been banished.'),
    P('juliet', 'Take up those {cords|ropes}. Poor ropes, you are {beguiled|cheated}, both you and I, for Romeo is exiled.', '3.2')] },
  given: { at: 11, when: 'Monday night', where: 'Friar Laurence’s cell', place: 'cell', title: 'Romeo gets the ring', ambient: [.36, .34, .44], cast: TWO('nurse', 'romeo', 520), say: [
    G('Romeo is hiding here. The Nurse has found him.'),
    P('nurse', 'Here, sir, a ring she bid me give you, sir.', '3.3'),
    P('romeo', 'How well my comfort is revived by this!', '3.3')] },
  plan: { at: 12, when: 'Tuesday', where: 'Friar Laurence’s cell', place: 'cell', title: 'The Friar’s plan', ambient: [.58, .54, .54], cast: TWO('friar', 'juliet', 520), say: [
    G('Romeo is gone, and Juliet’s father is making her marry Paris. She has come to the Friar for help.'),
    P('juliet', 'Give me, give me! O, tell not me of fear!', '4.1'),
    P('friar', 'And in this borrowed {likeness|appearance} of shrunk death thou shalt continue…', '4.1'),
    G('The memory breaks off there, just where the page is torn.')] },
  vial: { at: 13, when: 'Tuesday', where: 'Friar Laurence’s cell', place: 'cell', title: 'Juliet takes the vial', ambient: [.58, .54, .54], cast: TWO('friar', 'juliet', 520), say: [
    G('The Friar puts this vial into Juliet’s hand.'),
    P('friar', 'Take thou this vial, being then in bed, and this distilling liquor drink thou off.', '4.1')] },
  letter: { at: 14, when: 'Tuesday', where: 'Friar Laurence’s cell', place: 'cell', title: 'A promise to write to Romeo', ambient: [.58, .54, .54], cast: TWO('friar', 'juliet', 520), say: [
    P('friar', 'In the {meantime|meanwhile}, {against|by the time} thou shalt awake, shall Romeo by my letters know our {drift|plan}, and hither shall he come.', '4.1')] },
  drink: { at: 15, when: 'Tuesday night', where: 'Juliet’s chamber', place: 'chamber', title: 'Juliet, alone with the vial', ambient: [.34, .33, .46], cast: [{ who: 'juliet', x: 640 }], say: [
    G('Everyone else has gone to bed. Juliet is alone with the vial.'),
    P('juliet', 'Farewell. God knows when we shall meet again.', '4.3'),
    P('juliet', 'What if this mixture do not work at all?', '4.3')] },
  morning: { at: 16, when: 'Wednesday morning', where: 'Juliet’s chamber', place: 'chamber', title: 'They find Juliet', ambient: [.62, .56, .58], cast: TWO('nurse', 'capulet', 640), say: [
    G('It should have been her wedding day. The bed curtains are open, and she will not wake.'),
    P('nurse', 'She’s dead, deceased, she’s dead! {Alack|Alas} the day!', '4.5'),
    P('capulet', 'Death lies on her like an untimely frost upon the sweetest flower of all the field.', '4.5')] },
  news: { at: 17, when: 'Thursday', where: 'A street in Mantua', place: 'mantua', title: 'Romeo hears the wrong news', ambient: [.8, .74, .64], cast: TWO('balthasar', 'romeo', 640), say: [
    G('Romeo is living in Mantua, a day’s ride away. Balthasar has come straight from the funeral.'),
    P('balthasar', 'Her body sleeps in Capels’ monument, and her immortal part with angels lives.', '5.1'),
    P('balthasar', 'I saw her laid low in her {kindred’s|family’s} vault and presently {took post|rode fast} to tell it you.', '5.1'),
    P('romeo', 'Is it e’en so? Then I deny you, stars!', '5.1'),
    P('balthasar', 'I do {beseech|beg} you, sir, have patience. Your looks are pale and wild and do {import|suggest} some misadventure.', '5.1')] },
  stopped: { at: 18, when: 'Thursday evening', where: 'Friar Laurence’s cell', place: 'cell', title: 'The letter comes back', ambient: [.38, .36, .46], cast: TWO('friar', 'john', 540), say: [
    P('john', 'Holy Franciscan friar, brother, ho!', '5.2'),
    G('Friar Laurence thinks he is back from Mantua. He asks what Romeo said.'),
    P('john', 'The {searchers|health officers} of the town, suspecting that we both were in a house where the infectious {pestilence|plague} did reign, sealed up the doors and would not let us forth, so that my speed to Mantua there was stayed.', '5.2'),
    P('friar', 'Who {bare|carried} my letter, then, to Romeo?', '5.2'),
    P('john', 'I could not send it. Here it is again. Nor get a messenger to bring it thee, so fearful were they of infection.', '5.2'),
    P('friar', 'Unhappy fortune! By my brotherhood, the letter was not {nice|trivial} but full of {charge|importance}, of {dear import|serious meaning}.', '5.2')] },
  paris: { at: 19, when: 'Thursday night', where: 'The Capulet tomb', place: 'tomb', title: 'Paris brings flowers', cast: TWO('paris', 'romeo', 560, 300), say: [
    G('A few hours ago. Count Paris, who was to marry Juliet, has come to mourn her.'),
    P('paris', 'Sweet flower, with flowers thy bridal bed I strew.', '5.3'),
    G('Then he hears someone at the door. It is Romeo.'),
    P('romeo', 'Good gentle youth, tempt not a desp’rate man.', '5.3')] },
  last: { at: 20, when: 'Thursday night', where: 'The Capulet tomb', place: 'tomb', title: 'Romeo sees Juliet', cast: [{ who: 'romeo', x: 560 }], say: [
    G('Romeo lifts the sheet. He believes that she is dead.'),
    P('romeo', 'Death, that hath sucked the honey of thy breath, hath had no power yet upon thy beauty.', '5.3'),
    P('romeo', 'Ah, dear Juliet, why art thou yet so fair?', '5.3')] },
  cup: { at: 21, when: 'Thursday night', where: 'The Capulet tomb', place: 'tomb', title: 'Juliet wakes', cast: [{ who: 'juliet', x: 1010 }], say: [
    G('Juliet is awake. Romeo is beside her, and he is not breathing. She sees what he was holding.'),
    P('juliet', 'What’s here? A cup closed in my true love’s hand? Poison, I see, hath been his {timeless|too early} end.', '5.3')] },
  toolate: { at: 22, when: 'Thursday night', where: 'The Capulet tomb', place: 'tomb', title: 'The Friar comes too late', cast: TWO('juliet', 'friar', 900), say: [
    G('The Friar has come to be there when Juliet wakes. He finds Romeo first.'),
    P('juliet', 'I do remember well where I should be, and there I am. Where is my Romeo?', '5.3'),
    P('friar', 'A greater power than we can {contradict|resist} hath {thwarted our intents|ruined our plans}. Come, come away.', '5.3')] }
};
// When each scene of the play happens, for quotations shown on their own.
export const WHEN = { '2.3': 'Monday, at dawn', '2.5': 'Monday, about noon', '3.1': 'Monday afternoon', '4.1': 'Tuesday', '5.2': 'Thursday evening' };
// Light for the places that appear only in memories.
export const SETS = {
  hall: { ambient: [.52, .44, .46], lights: [[120, 490, 480, .9], [700, 490, 520, 1], [1000, 490, 520, 1], [1580, 490, 480, .9]], flames: [[80, 490], [120, 490], [160, 490], [660, 490], [700, 490], [740, 490], [960, 490], [1000, 490], [1040, 490], [1540, 490], [1580, 490], [1620, 490], [60, 380], [445, 380], [655, 380], [1045, 380], [1255, 380], [1640, 380]] },
  mantua: { ambient: [.8, .74, .64], lights: [[850, 200, 1000, .3, 'day']], flames: [] }
};

export const PROLOGUE = [
  P('chorus', 'Two households, both alike in {dignity|rank}, in fair Verona, where we lay our scene, from ancient grudge break to new {mutiny|fighting}, where civil blood makes civil hands unclean.', 'Prologue'),
  P('chorus', 'From forth the fatal loins of these two foes a pair of {star-crossed|doomed by the stars} lovers take their life.', 'Prologue'),
  G('That story ended last night. You came to Verona on other business, and a guard has just woken you. It is Friday, and not yet light. The Prince wants someone who belongs to neither house.'),
  G('There is another reason he asked for you. When you touch a thing that mattered to someone, you can see the moment it remembers.')
];

export const INTRO = s => [
  P('prince', 'What {misadventure|bad luck} is so early up, that calls our person from our morning rest?', '5.3'),
  P('watch', '{Sovereign|Your Highness}, here lies the {County|Count} Paris slain, and Romeo dead, and Juliet, dead before, warm and new killed.', '5.3'),
  G('Dead before, and new killed. Juliet’s funeral was two days ago. How can she have died last night?'),
  P('prince', 'Search, seek, and know how this foul murder comes.', '5.3'),
  G('He is looking at you.'),
  ask([
    { t: 'What’s here?', ref: '5.3', then: [G('You kneel by the bier and look at the things scattered around it. The Prince nods slowly.')] },
    { t: `My name is ${s.name}. I belong to neither house.`, then: [G('“Good,” his face says. Everyone else in this room has chosen a side.')] },
    { t: { physician: 'I am a physician. Let me look at them.', scribe: 'I am a scribe. Who has written anything down?', player: 'I am a player. I know when someone is acting.' }[s.calling], then: [{ ...G({ physician: 'He steps back to give you room. The Watch look relieved that it is you and not them.', scribe: 'He looks at the letter in the servant’s hand, then at you, and raises an eyebrow.', player: 'He glances round at the faces in the tomb, one after another. So do you.' }[s.calling]), trade: 1 }] }
  ]),
  P('prince', 'Seal up the mouth of {outrage|loud grief} for a while, till we can clear these {ambiguities|puzzles} and know their spring, their head, their true {descent|origin}.', '5.3'),
  act(s => s.set('begun')),
  G('Drag to look around, and tap anything that glimmers. Some things will show you ghosts of the days before tonight.'),
  G('Your notebook keeps the clues, the people and your questions. Link two clues to answer a question, and build your own theory as you go. The Prince will ask for it.')
];

/* ===== THE ENDING, played out by the characters =====
   bring: puts people on stage. move: they walk, or lift an arm. light: the room's light changes. tap: the player touches someone. */
const FINALE = s => [
  { bring: [
    { who: 'prince', x: 690, y: 285, cut: 612, behind: 1 },
    { who: 'friar', x: 1040, y: 285, cut: 622, behind: 1 },
    { who: 'nurse', x: -480 }, { who: 'lady', x: -330 }, { who: 'capulet', x: -170 },
    { who: 'balthasar', x: 2210 }, { who: 'benvolio', x: 2060 }, { who: 'montague', x: 1890 }] },
  P('prince', 'This letter doth make good the friar’s words, their course of love, the tidings of her death.', '5.3'),
  P('friar', 'And if {aught|anything} in this miscarried by my fault, let my old life be sacrificed some hour before his time unto the {rigor|harshness} of severest law.', '5.3'),
  P('prince', 'We {still|always} have known thee for a holy man.', '5.3'),
  { move: [{ who: 'capulet', x: 540 }, { who: 'lady', x: 390 }, { who: 'nurse', x: 250 }], look: 'capulet' },
  G('Feet on the stair. The Capulets come down on one side of the tomb.'),
  { move: [{ who: 'montague', x: 1200 }, { who: 'benvolio', x: 1360 }, { who: 'balthasar', x: 1510 }], look: 'montague' },
  G('The Montagues come down on the other. Nobody crosses the space between them.'),
  P('montague', 'Alas, my {liege|lord}, my wife is dead tonight. Grief of my son’s exile hath stopped her breath.', '5.3'),
  P('prince', 'Where be these enemies? Capulet, Montague, see what a {scourge|punishment} is laid upon your hate, that heaven finds means to kill your joys with love.', '5.3'),
  { move: [{ who: 'capulet', arm: null }, { who: 'montague', arm: null }], look: 'capulet' },
  G('Nobody moves. You are the only person here who belongs to neither side.'),
  { tap: 'capulet', t: 'Tap Capulet. Lead him forward.' },
  { move: [{ who: 'capulet', x: 715, arm: -10 }, { who: 'lady', x: 520 }, { who: 'prince', x: 880 }], look: ['capulet', 'montague'] },
  P('capulet', 'O brother Montague, give me thy hand.', '5.3'),
  { tap: 'montague', t: 'His hand is waiting. Tap Montague.' },
  { move: [{ who: 'montague', x: 1055, arm: -10 }, { who: 'benvolio', x: 1240 }], look: ['capulet', 'montague'] },
  { light: [.66, .58, .54] },
  G('Montague walks round the bier. For the first time that anyone here can remember, a Capulet and a Montague are holding hands.'),
  P('capulet', 'This is my daughter’s {jointure|marriage gift}, for no more can I demand.', '5.3'),
  { move: [{ who: 'nurse', x: 360 }, { who: 'balthasar', x: 1400 }] },
  P('montague', 'But I can give thee more, for I will raise her statue in pure gold.', '5.3'),
  { bring: [{ who: 'juliet', key: 'statue', x: 870, y: 130, size: .62, gold: 1, behind: 1 }], add: 1, look: 'statue' },
  G('For a moment you see it, where the stone angel stands.'),
  { hide: ['statue'], look: 'capulet' },
  P('capulet', 'As rich shall Romeo’s by his lady’s lie, poor sacrifices of our {enmity|hatred}.', '5.3'),
  { move: [{ who: 'lady', x: 1245 }, { who: 'benvolio', x: 525 }, { who: 'nurse', x: 1400 }, { who: 'balthasar', x: 370 }], hide: ['statue'], look: ['capulet', 'montague'] },
  { light: [.86, .78, .74] },
  G('The others cross over too, one at a time, until you can’t tell which side is which. Grey light comes down the stair.'),
  P('prince', 'A {glooming|dark, sad} peace this morning with it brings. The sun for sorrow will not show his head.', '5.3'),
  { bring: [{ who: 'romeo', x: 735, y: 330, ghost: 1, arm: -24 }, { who: 'juliet', key: 'julietghost', x: 1035, y: 330, ghost: 1, flip: 1, arm: -24 }], add: 1, stay: 1, hide: ['capulet', 'montague'], look: ['romeo', 'julietghost'] },
  G('You see two more people then, though nobody else does. They have been holding hands the whole time.'),
  P('prince', 'For never was a story of more woe than this of Juliet and her Romeo.', '5.3'),
  act(s => s.finish())
];
export const finale = FINALE;

// What each trade makes of the same thing.
const as = (s, says) => says[s.calling] ? [{ ...G(says[s.calling]), trade: 1 }] : [];

/* spots: things to tap. r is [x, y, width, height]. trade: only that trade can see it. */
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
      { id: 'stairs', label: 'The stair to the churchyard', r: [0, 200, 170, 560], say: () => [P('watch', 'The ground is bloody. Search about the churchyard.', '5.3'), G('Grey light, a yew tree, and a great many boots in the mud. The way out into Verona.'), pick([{ t: 'Go out into the city', then: [act(s => s.map())] }, { t: 'Stay in the tomb', then: [] }])] },
      { id: 'angel', label: 'The stone angel', r: [750, 225, 240, 330], say: () => [G('The angel’s face has been worn smooth by hands. Generations of Capulets have been carried in under it.')] },
      { id: 'bier', label: 'The covered bier', r: [590, 600, 500, 140], say: s => [G('Two people lie side by side under one sheet. You leave it where it is, and rest your hand on the stone.'), see('last'), G('Romeo was puzzled that she still looked alive. He was right to be.'), ...as(s, { physician: 'After two days in a tomb nobody has colour in their lips. She was not dead when he said that. She was minutes from waking.', scribe: 'Her name has not been cut into the stone yet. Everything about this burial was done in a hurry.', player: 'You have seen death acted a hundred times. Romeo was looking at someone doing it perfectly, without knowing.' })] },
      { id: 'cup', label: 'A golden cup', r: [1030, 790, 105, 105], say: s => [G('A cup, by the step, with a sour smell and nothing left in it. You pick it up.'), see('cup'), G('So Romeo drank poison, and died before Juliet woke.'), ...as(s, { physician: 'You know that smell. It works in moments, and no apothecary in Verona would dare to sell it. He brought it from somewhere else.', scribe: 'There is a maker’s mark under the foot, and it is not a Verona mark. He bought this in Mantua.', player: 'There are two sets of lip marks on the rim. She tried it too, and there was nothing left for her.' }), act(s => s.prove('poison'))] },
      { id: 'ring', label: 'Something small and gold', r: [900, 872, 75, 55], gone: s => s.flag('ring'), say: s => [G('A ring with a ruby, too small for a man’s hand.'), see('ring'), G('It was Juliet’s. Romeo was wearing it when he came here.'), ...as(s, { physician: 'It was forced over a bigger knuckle than it was made for. He never took it off.', scribe: 'There are letters inside the band, a J and an R, cut by someone who was not a jeweller.', player: 'You know a love token when you see one. It needs a messenger, someone Juliet trusted.' }), G('Someone in the Capulet house would know this ring.'), act(s => { s.set('ring'); s.give('ring'); s.open('chamber'); })] },
      { id: 'flowers', label: 'Scattered flowers', r: [545, 842, 280, 75], say: s => [G('Fresh flowers, trodden into the stone.'), see('paris'), G('They fought, and Romeo killed him. Paris never knew that Juliet was already married.'), ...as(s, { physician: 'These were cut last evening. The stems are still wet.', scribe: 'There is a card, with a few careful lines of verse. Paris had written them out twice.', player: 'He was playing the grieving husband, and he meant it. It was only the wrong play.' })] },
      { id: 'mattock', label: 'A mattock and a spade', r: [1195, 600, 95, 270], say: () => [P('watch3', 'We took this {mattock|a digging tool, like a pickaxe} and this spade from him as he was coming from this churchyard’s side.', '5.3'), G('“Him” is Friar Laurence. A holy man, with digging tools, at a grave, in the middle of the night.')] },
      { id: 'hands', trade: 'physician', label: 'Two hands under the sheet', r: [1000, 700, 90, 60], say: () => [{ ...G('You lift only the edge of the sheet, and look at their hands. His fingertips are blue. Hers are not.'), trade: 1 }, { ...G('They did not die the same way, and she died later than he did, by perhaps half an hour. Nobody but you could have told the Prince that.'), trade: 1 }] },
      { id: 'wax', trade: 'scribe', label: 'A crumb of sealing wax', r: [1392, 862, 66, 56], say: () => [{ ...G('Red wax, with half of a seal in it, two letters and a cross. It is a friary’s seal, not a family’s.'), trade: 1 }, { ...G('Someone in this tomb has been carrying a friar’s letter tonight, and has been picking at it.'), trade: 1 }] },
      { id: 'steps', trade: 'player', label: 'Marks on the floor', r: [720, 905, 110, 60], say: () => [{ ...G('You learned stage fighting from an old soldier, so you can read this floor. One man backed away, twice. The other kept coming.'), trade: 1 }, { ...G('Romeo was the one who backed away. He did not come here to fight.'), trade: 1 }] }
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
      { id: 'window', label: 'The garden window', r: [100, 170, 260, 380], say: () => [see('herbs'), G('A small walled garden. Every plant in it is good for something, or bad for someone.')] },
      { id: 'shelves', label: 'Shelves of jars', r: [650, 215, 430, 330], say: s => [G('Dozens of painted jars, each with its name on a scroll. A few have been scraped empty.')] },
      { id: 'herbal', label: 'An open book', r: [665, 575, 118, 72], say: s => [G('The Friar’s own handwriting. You lay your palm on the page.'), see('plan'), G('He wrote the same words down here. The end of the sentence is missing, and so is the corner of the page.'), ...as(s, { physician: 'You have read about sleeps like this, in old books. The doctors who wrote them never said how long was safe.', scribe: 'It was torn carefully, along a ruler. And he presses hard when he writes. Look at the page underneath.', player: 'He wrote it as a speech, with the pauses marked. He practised this before she came.' }), act(s => s.set('herbal'))] },
      { id: 'mortar', label: 'Mortar and pestle', r: [925, 535, 100, 112], say: s => [...(s.recalled('plants') ? [] : [see('plants')]), G('The bowl is stained purple. The same plant can heal or kill, and he knows exactly how much does which.'),
        ...(s.flag('chest') && !s.proved('potion') ? [G('You have the vial. If you follow what he told Juliet, line by line, you can find out what she drank.'), pick([{ t: 'Mix the draught again', then: [act(s => s.mix())] }, { t: 'Leave it for now', then: [] }])] : [])] },
      { id: 'skull', label: 'A skull', r: [1038, 580, 82, 70], say: () => [G('He keeps it on the table where he eats.')] },
      { id: 'cross', label: 'The wooden cross', r: [1155, 230, 125, 195], say: s => [G('There are two worn places in the dust under it, very close together. Two people knelt here.'), see('wedding'), G('That was on Monday. Neither family was told.'), ...as(s, { scribe: 'A wedding should be written in the parish book. He left the line blank, and dated it.', player: 'No guests, no music, and everyone whispering. It must have felt like a rehearsal.', physician: 'He talks about fire and powder while he marries them. He was worried about them even then.' })] },
      { id: 'box', label: 'A strongbox', r: [1240, 590, 185, 170], say: s => s.flag('box') ? [G('The strongbox is open and empty. You have the letter.')] : [act(s => s.lock())] },
      { id: 'basket', label: 'A basket of flowers', r: [1475, 680, 175, 200], say: () => [G('Picked at dawn some days ago, and forgotten.')] },
      { id: 'jar', trade: 'physician', label: 'An empty jar', r: [990, 440, 70, 100], say: () => [{ ...G('The strongest sleeping herb on the shelf, and it has been scraped to the bottom. You would never give anyone that much.'), trade: 1 }, { ...G('He did, on purpose, and only once. You start to see how someone could be buried alive.'), trade: 1 }] },
      { id: 'under', trade: 'scribe', label: 'The page underneath', r: [788, 575, 110, 72], say: () => [{ ...G('You rub a little charcoal over the blank page below. The Friar’s pen left dents, and the missing words come up white.'), trade: 1 }, P('friar', '…two and forty hours, and then awake as from a pleasant sleep.', '4.1'), { ...G('You have the end of the sentence, without the torn corner. {Two and forty|forty-two} hours.'), trade: 1 }, act(s => s.set('number'))] },
      { id: 'cot', trade: 'player', label: 'The cot in the corner', r: [1500, 545, 200, 100], say: () => [{ ...G('Someone lay on this floor and wept, and did it loudly, with their fists. The rushes are torn up in a ring.'), trade: 1 }, { ...G('That is Romeo, on the night he was banished. You have played men like that. They never think of tomorrow.'), trade: 1 }] }
    ]
  },
  square: {
    name: 'The square', start: 640,
    cast: [['benvolio', 470]],
    ambient: [.44, .47, .6],
    lights: [[620, 640, 480, 1], [1290, 560, 520, 1], [250, 250, 560, .5, 'moon'], [1560, 480, 340, .6], [900, 850, 420, .35]],
    flames: [[620, 636], [1290, 546]],
    spots: [
      { id: 'benvolio', who: 'benvolio', label: 'Talk to Benvolio' },
      { id: 'hat', label: 'A cap with a feather', r: [655, 800, 110, 80], say: s => [G('A fine cap with a broken feather. The Watch have put a stone on it, to keep it where it fell.'), see('heat'), G('It was Mercutio’s. He was Romeo’s best friend, and the Prince’s own cousin.'), ...as(s, { player: 'You would have liked him. He never stopped performing, and he did not know when to leave the stage.', scribe: 'There is a folded paper inside the band. It is a list of insults, with the good ones underlined.', physician: 'It was a hot day, and they had been drinking. You have sewn up a lot of men after days like that.' })] },
      { id: 'swords', label: 'Three swords on a cloth', r: [980, 790, 250, 90], say: s => [G('The Prince’s men have laid them out in a row, each with a tag. You touch the longest one.'), see('insult'), G('Nobody else in the square knew why Romeo would not fight. He had married Tybalt’s cousin an hour before.'), ...as(s, { physician: 'One blade is stained near the point only. That was a quick thrust, narrow and deep. It would not have looked serious.', scribe: 'The tags are in the Prince’s clerk’s writing. He has put Romeo’s sword last, and pressed so hard that the pen split.', player: 'Two of these are for show. The third has been sharpened that morning. Tybalt came here to use it.' })] },
      { id: 'notice', label: 'A notice on the column', r: [1236, 380, 96, 130], say: () => [G('A notice with the Prince’s seal, nailed up on Monday.'), see('exile'), G('If Romeo was found in Verona again, he would be put to death. So he was in Mantua when everything else happened.'), act(s => s.set('notice'))] },
      { id: 'well', label: 'The well', r: [790, 560, 170, 230], say: () => [G('People still come here for water. This week they have been walking round the ropes to get to it.')] },
      { id: 'house', label: 'A doorway', r: [1490, 430, 140, 360], say: () => [G('They carried Mercutio in here, out of the sun. The door has not been opened since.')] },
      { id: 'straw', trade: 'physician', label: 'Straw on the stones', r: [850, 850, 120, 70], say: () => [{ ...G('Straw has been thrown down in two places. The first is only a few steps from the doorway, so he was still walking.'), trade: 1 }, { ...G('Mercutio was joking when they carried him in. You have heard that before. It means that the patient already knows.'), trade: 1 }] },
      { id: 'seal', trade: 'scribe', label: 'A second notice underneath', r: [1240, 515, 90, 60], say: () => [{ ...G('There is an older notice under this one, from Sunday. It says that the next man to fight in the streets will die for it.'), trade: 1 }, { ...G('The Prince could have had Romeo killed. He wrote “exile” in his own hand, over a word that has been scratched out.'), trade: 1 }] },
      { id: 'scuffs', trade: 'player', label: 'Scuffed paving stones', r: [560, 895, 130, 60], say: () => [{ ...G('You walk the fight through, foot by foot. Two men circling, and then a third set of marks, running straight in between them.'), trade: 1 }, { ...G('No fighter would stand there. Whoever it was wanted it to stop.'), trade: 1 }] }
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
      { id: 'moon', label: 'The moon', r: [300, 200, 110, 105], say: () => [G('It is nearly down. It has seen this window every night.'), see('moon'), G('That was on Sunday.')] },
      { id: 'balcony', label: 'The balcony', r: [80, 400, 370, 400], say: () => [G('You put your hand on the stone rail.'), see('balcony'), G('There are scrapes on the rail, as if a rope had been tied there and had held a man’s weight.')] },
      { id: 'bed', label: 'The bed', r: [810, 440, 420, 400], say: s => [G('You touch the coverlet.'), see('morning'), G('The bed has been made since they found her here. Everyone in the house believed that she had died in it.'), ...as(s, { physician: 'Nobody sent for a doctor. If they had, he would have held a mirror to her lips, and she would be alive.', scribe: 'The wedding list is still on the table. Someone has crossed out “feast” and written “burial” above it.', player: 'She fooled her own mother and father. It was the best performance Verona has ever seen, and nobody knew it was one.' })] },
      { id: 'chest', label: 'A locked chest', r: [1278, 695, 250, 185], say: s => s.flag('chest') ? [G('A ladder of cords, and the place where the vial was.')] : [G('A bride’s chest, and it is locked. Someone in this house must have the key.')],
        use: { key: s => [G('The key turns. Under the wedding linen is a coil of knotted rope, a ladder.'), see('cords'), G('Below the ropes there is an empty vial, wrapped in a scrap of torn page.'), see('vial'), G('So what was in it? The mortar in Friar Laurence’s cell might tell you, if you could make the same thing again.'), act(s => { s.set('chest'); s.take('key'); s.give('page'); })] } },
      { id: 'mirror', label: 'A mirror', r: [1575, 450, 122, 175], say: s => [G(`You see ${s.name}, tired, a long way from home, and in a dead girl’s room.`)] },
      { id: 'mask', label: 'A party mask', r: [1553, 628, 105, 75], say: s => [G('A mask for a party. You hold it up to your face.'), see('feast'), ...as(s, { player: 'You know what a mask can do. By the time his came off, she already loved him.', scribe: 'There is a name inside it in ink, and it is not a Capulet name. It was Romeo’s own mask. He left it, and she kept it.', physician: 'The ribbon has been tied and untied so often that it is nearly through. She took it out every night.' })] },
      { id: 'pillow', trade: 'physician', label: 'The pillow', r: [856, 552, 160, 74], say: () => [{ ...G('No fever, no sickness, no sign of pain. People do not simply die like that at her age, and someone should have said so.'), trade: 1 }, { ...G('There is a faint bitter smell on the linen. It is the same as the vial’s.'), trade: 1 }] },
      { id: 'ink', trade: 'scribe', label: 'Ink on the little table', r: [1296, 575, 104, 82], say: () => [{ ...G('Ink, still tacky, and a pen cut by someone who was shaking. She sat here and started to write, over and over.'), trade: 1 }, { ...G('There is no letter. She must have burned it, so that nobody would know there was anything to tell.'), trade: 1 }] },
      { id: 'curtain', trade: 'player', label: 'The bed curtain', r: [748, 210, 52, 620], say: () => [{ ...G('From here you can see the door and not be seen. There are finger marks in the velvet, at a girl’s height.'), trade: 1 }, { ...G('She stood here and waited for her cue. Then she walked out and told her father that she would marry Paris, and he believed her.'), trade: 1 }] }
    ]
  }
};

// Conversations. `say` is an ordinary talk; `use` is what happens when an item is held out.
export const TALK = {
  prince: {
    say: s => s.ready() ? [P('prince', 'Then say at once what thou dost know in this.', '5.3'), pick([{ t: 'Set out the six links, in order', then: [act(s => s.chain())] }, { t: 'Not yet', then: [] }])]
      : [P('prince', 'Search, seek, and know how this foul murder comes.', '5.3'), pick([{ t: 'Where should I look next?', then: [act(s => s.hint())] }, { t: 'I’ll keep looking.', then: [] }])]
  },
  balthasar: {
    say: s => s.flag('news') ? [G('He is wondering whether he could have stopped him. He has nothing more to tell you.')]
      : [G('A young man with a letter in his hand. He has not been to bed.'), ask([
        { t: 'Where’s Romeo’s man? What can he say to this?', ref: '5.3', then: [P('balthasar', 'I brought my master news of Juliet’s death, and then {in post|at full speed} he came from Mantua to this same place, to this same monument.', '5.3')] },
        { t: 'What did you tell him, exactly?', then: [G('He can’t say it again. You touch his sleeve, which still has the dust of the road on it.'), see('news'), G('He saw the funeral with his own eyes. He was not lying. He was only wrong.')] },
        { t: 'Give me the letter. I will look on it.', ref: '5.3', then: [P('balthasar', 'This letter he early bid me give his father, and threatened me with death, going in the vault, if I departed not and left him there.', '5.3'), G('It is from Romeo to his father, and it says what he meant to do and why.'), ...as(s, { scribe: 'The writing is steady from the first word to the last. Romeo had made up his mind before he left Mantua.' })] },
        { t: 'Did anyone tell you that she might be alive?', then: [G('He shakes his head. Nobody had told him anything.')] },
        ...(s.calling === 'physician' ? [{ t: 'When you saw her laid in the vault, was she pale?', trade: 1, then: [{ ...G('He thinks. No, he says, touching his own cheek. She looked as if she were asleep. He had thought it was a kindness of God.'), trade: 1 }] }] : []),
        ...(s.calling === 'player' ? [{ t: 'Show me how he looked when he heard.', trade: 1, then: [{ ...G('He lets his face go perfectly still. It is frightening. Romeo did not rage or weep, and that was how Balthasar knew.'), trade: 1 }] }] : [])
      ]), act(s => { s.set('news'); s.prove('news'); })],
    use: { ring: () => [G('Balthasar has seen it on his master’s hand. He doesn’t know who gave it to him, but he says it was a woman who brought it.')] }
  },
  friar: {
    say: s => s.flag('confess') ? [G('He holds out his hands to you. They are cold.'), see('toolate'), G('He was minutes too late.')]
      : [P('watch3', 'Here is a friar that trembles, sighs, and weeps.', '5.3'), ask([
        { t: 'Then say at once what thou dost know in this.', ref: '5.3', then: [P('friar', 'I am the greatest, able to do least, yet most suspected, as the time and place doth {make against|look bad for} me, of this {direful|terrible} murder.', '5.3')] },
        { t: 'What were you doing here with a spade?', then: [G('He looks at the covered bier, and no words come. It is not the look of someone who came to rob a grave.')] },
        ...(s.calling === 'player' ? [{ t: 'You are waiting for someone to give you your line.', trade: 1, then: [{ ...G('He almost laughs. He looks at the wall, in the direction of his own cell, and then very quickly at the floor.'), trade: 1 }] }] : []),
        ...(s.calling === 'physician' ? [{ t: 'Your fingers are stained. What have you been grinding?', trade: 1, then: [{ ...G('He folds his hands into his sleeves. The stain is purple, and a few days old.'), trade: 1 }] }] : []),
        ...(s.calling === 'scribe' ? [{ t: 'You wrote to someone. There is wax under your nails.', trade: 1, then: [{ ...G('He closes his hand. So he did write, and something went wrong with it.'), trade: 1 }] }] : [])
      ]), G('He might speak if you could show him that you already know about his plan.'), ...(s.flag('openCell') ? [] : [G('The Watch brought him straight here, so his cell must be standing empty. You ask the way.'), act(s => s.open('cell'))])],
    use: {
      letter: () => [G('You hold up his own letter. He shuts his eyes.'), P('friar', 'I will be brief, for my short {date|length} of breath is not so long as is a tedious tale.', '5.3'), P('friar', 'Romeo, there dead, was husband to that Juliet, and she, there dead, that Romeo’s faithful wife. I married them.', '5.3'), P('friar', 'Then gave I her, so tutored by my art, a sleeping potion, which so took effect as I intended, for it {wrought|worked} on her the form of death.', '5.3'), P('friar', 'But he which bore my letter, Friar John, was {stayed|held up} by accident, and {yesternight|last night} returned my letter back.', '5.3'), G('That is all of it. Now the Prince needs to hear it from you, in order.'), act(s => { s.set('confess'); s.take('letter'); })],
      ring: () => [G('He knows it. He looks away, towards the city. Someone in Juliet’s own house could tell you more.')],
      page: () => [G('He knows his own handwriting, and says nothing. It matches the book in his cell.')]
    }
  },
  john: {
    say: s => [G('A friar you have not met. He looks up as if he hoped you were someone else.'), ask([
      { t: 'What happened to Friar Laurence’s letter?', then: [G('He was supposed to take it to Romeo. He only shakes his head, and gives you his hand.'), see('stopped')] },
      { t: 'You look as if you haven’t slept.', then: [G('He was shut up in a strange house while the plague officers nailed boards across the door. He says he spent the time praying, and shouting through the window.')] },
      { t: 'Where is the letter now?', then: [s.flag('box') ? G('He sees it in your hand, and sits down.') : G('He nods at the strongbox. Friar Laurence locked it in there last night, and never told him the number.')] },
      ...(s.calling === 'physician' ? [{ t: 'Let me look at your eyes and your throat.', trade: 1, then: [{ ...G('No fever and no swelling. He never had the plague, and neither did anyone else in that house. The letter was stopped for nothing.'), trade: 1 }] }] : []),
      ...(s.calling === 'scribe' ? [{ t: 'Did you ever read what it said?', trade: 1, then: [{ ...G('He is shocked. The seal was not his to break. He says he did not even know that it was urgent, because nobody had written that on the outside.'), trade: 1 }] }] : [])
    ]), act(s => s.set('john'))],
    use: { page: () => [G('He holds it against the big book on the table. The edges match, but the numbers mean nothing to him.')] }
  },
  nurse: {
    say: s => s.flag('nurse') ? [G(s.flag('chest') ? 'You leave her in peace.' : 'She nods towards the chest.')]
      : [G('Juliet’s Nurse. She has looked after her since the day she was born, and she has cried until she has no voice left.'), ask([
        { t: 'What do you know about Juliet and Romeo?', then: [G('She looks at the door before she looks at you. That is an answer of a kind.')] },
        { t: 'I’m sorry.', then: [G('She pats your arm, as if you were the one who needed it.')] },
        ...(s.calling === 'player' ? [{ t: 'You are hiding something, and you are not good at it.', trade: 1, then: [{ ...G('She sits down on the edge of the bed. She has been bad at it all week, and nobody in the house has noticed but you.'), trade: 1 }] }] : [])
      ]), G('She has kept a secret for days and will not give it to a stranger. Perhaps something of Juliet’s would change her mind.')],
    use: {
      ring: () => [G('You hold out the ring. She takes your whole hand in both of hers.'), see('given'), G('She carried it to him herself. She holds on, and there is an earlier memory, a happier one.'), see('yes'), G('So they were married on Monday. By that evening he had been banished. She points out of the window, towards the square, where it happened.'), G('Then she puts a small brass key in your palm, and looks at the chest.'), act(s => { s.set('nurse'); s.take('ring'); s.give('key'); s.prove('marriage'); s.open('square'); })],
      page: () => [G('She cannot read it. She only shakes her head at the empty vial.')]
    }
  },
  benvolio: {
    say: s => s.proved('duel') ? [G('Benvolio has told it twice now, to the Prince and to you. He hopes that this time it will make a difference.')]
      : [G('Benvolio, Romeo’s cousin. He was here on Monday, and he has hardly left since.'), ask([
        { t: 'Was Mercutio your friend?', then: [G('He nods at the cap on the ground. The Watch won’t let him pick it up.')] },
        { t: 'Did Romeo start it?', then: [G('No. He says it three times. He says that everyone in Verona has it in the wrong order.')] }
      ]), G('He holds out his hand. He told the Prince every step of the fight, and you could put it back together from what he said.'),
      pick([{ t: 'Show me the fight', then: [act(s => s.duel())] }, { t: 'Not yet', then: [] }])]
  }
};

/* Working out the fight. Each line is from Benvolio's account to the Prince. The player picks what it describes,
   and the ghosts in the square act out whatever is picked. arm is an angle, sword puts a sword in the hand. */
export const DUEL = {
  lines: [
    ['fair', 'Romeo, that spoke him fair, bid him bethink how {nice|pointless} the quarrel was.'],
    ['tilt', 'But that he {tilts|thrusts} with piercing steel at bold Mercutio’s breast.'],
    ['between', 'His agile arm beats down their fatal {points|sword tips}, and ’twixt them rushes.'],
    ['under', 'Underneath whose arm an {envious|spiteful} thrust from Tybalt hit the life of {stout|brave} Mercutio, and then Tybalt fled.'],
    ['revenge', 'But by and by comes back to Romeo, who had but newly entertained revenge, and to ’t they go like lightning.']
  ],
  acts: {
    tilt: ['Tybalt attacks Mercutio', [{ who: 'mercutio', x: 720, arm: 28, sword: 1 }, { who: 'tybalt', x: 950, arm: 3, sword: 1 }, { who: 'romeo', x: 520 }]],
    draw: ['Romeo attacks Tybalt first', [{ who: 'mercutio', x: 560 }, { who: 'romeo', x: 740, arm: 4, sword: 1 }, { who: 'tybalt', x: 960, arm: -50, sword: 1 }]],
    under: ['Tybalt stabs past Romeo', [{ who: 'mercutio', x: 670, lean: 13, arm: -50, sword: 1 }, { who: 'romeo', x: 800, arm: 62 }, { who: 'tybalt', x: 960, arm: -9, sword: 1 }]],
    fair: ['Romeo asks Tybalt to stop', [{ who: 'mercutio', x: 600 }, { who: 'romeo', x: 770, arm: 6 }, { who: 'tybalt', x: 980, arm: -55, sword: 1 }]],
    revenge: ['Romeo and Tybalt fight', [{ who: 'mercutio', x: 600, gone: 1 }, { who: 'romeo', x: 720, arm: 16, sword: 1 }, { who: 'tybalt', x: 950, arm: 16, sword: 1 }]],
    between: ['Romeo steps between them', [{ who: 'mercutio', x: 640, arm: 30, sword: 1 }, { who: 'romeo', x: 800, arm: 80 }, { who: 'tybalt', x: 965, arm: 30, sword: 1 }]]
  }
};
export const DUEL_DONE = s => [see('plague'), ...(s.recalled('exile') ? [] : [see('exile')]), G('So Romeo was sent away to Mantua, on the same day that he was married. That is why he had to be told everything by letter.'), act(s => s.prove('duel'))];

// Getting into the Capulet house. You go the way Romeo went.
export const SNEAK = {
  before: [G('Capulet’s men are round the house with lanterns, and they are letting nobody in. There is a low place in the orchard wall. You put your hand on it.'), see('wall'), G('So that was his way in, and now it is yours. Tap the next bush to run to it. You are safe behind a bush, and not safe in lantern light.')],
  caught: [[G('A lantern swings round. You throw yourself back behind the bush, and after a while he walks on.')], [G('Too soon. Let him walk past you first, then run behind his back.')]],
  after: [G('Nobody saw you. A rope ladder is still hanging from the balcony, and you climb up and in.')]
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
export const DRAUGHT_DONE = [G('It smells exactly like the vial. You breathe it in.'), see('drink'), G('So this is what she drank, alone, not knowing if she would wake. She was never dead. She was asleep.'), act(s => s.prove('potion'))];

export const WRONG_USE = () => [G('Nothing comes of that. Try it somewhere else.')];

export function hint(s) {
  if (!s.flag('ring')) return 'There is something small and gold on the floor of the tomb, near the bier.';
  if (!s.flag('openCell')) return 'Talk to Friar Laurence, at the far right of the tomb.';
  if (!s.proved('poison')) return 'Look at the golden cup by the bier.';
  if (!s.flag('news')) return 'Balthasar is in the tomb, holding a letter. Ask him what he told Romeo.';
  if (!s.flag('nurse')) return 'The ring was Juliet’s. Go to her chamber, tap the ring in your satchel, and use it on the Nurse.';
  if (!s.proved('duel')) return s.flag('openSquare') ? 'Go to the square and talk to Benvolio. He can tell you why Romeo was sent away.' : 'Talk to the Nurse in Juliet’s chamber.';
  if (!s.flag('chest')) return 'The Nurse’s key opens the chest in Juliet’s chamber. Tap the key, then use it on the chest.';
  if (!s.proved('potion')) return 'Go to Friar Laurence’s cell and use his mortar and pestle to make Juliet’s draught again.';
  if (!s.flag('box')) return s.flag('number') ? 'The strongbox in the Friar’s cell opens to the number you found on the page underneath.' : s.flag('herbal') ? 'The strongbox in the Friar’s cell opens to a number. The torn page finishes the sentence in his book.' : 'Go to Friar Laurence’s cell. Read the open book there, then look at your torn page.';
  if (!s.flag('confess')) return 'Go back to the tomb and hold the returned letter out to Friar Laurence.';
  return 'You have the whole chain. Talk to the Prince in the tomb.';
}

/* ===== THE NOTEBOOK =====
   js/notebook.js explains the format. `by` says how a clue is found: 'm:' and a memory, 'f:' and a flag, 'p:' and a proof,
   or the room and spot that was looked at. `trade` clues can only be found by that trade. */
export const CLUES = {
  feud: { by: ['f:begun'], name: 'An old hatred', kind: 'what everyone knows', text: 'The Capulets and the Montagues have been fighting for longer than anyone can remember.', play: ['chorus', 'Two households, both alike in {dignity|rank}, in fair Verona, where we lay our scene, from ancient grudge break to new {mutiny|fighting}, where civil blood makes civil hands unclean.', 'Prologue'] },
  cup: { by: ['tombcup'], name: 'A golden cup', kind: 'found in the tomb', text: 'It held poison. Romeo drank all of it before Juliet woke.', from: 'cup' },
  ring: { by: ['f:ring'], name: 'A ruby ring', kind: 'found in the tomb', text: 'It was Juliet’s. She sent it to Romeo, and he was wearing it when he died.', from: 'ring' },
  flowers: { by: ['tombflowers'], name: 'Trodden flowers', kind: 'found in the tomb', text: 'Paris brought them for Juliet. He met Romeo here, and they fought.', from: 'paris' },
  spade: { by: ['tombmattock'], name: 'A mattock and a spade', kind: 'found in the tomb', text: 'The Watch took them from Friar Laurence, who was outside the tomb in the middle of the night.' },
  face: { by: ['m:last'], name: 'Juliet’s face', kind: 'seen in a memory', text: 'Romeo thought that she still looked alive, two days after her funeral.', from: 'last' },
  news: { by: ['m:news'], name: 'Balthasar’s news', kind: 'seen in a memory', text: 'He watched Juliet being buried, then rode to Mantua and told Romeo that she was dead.', from: 'news' },
  ladder: { by: ['f:chest'], name: 'A ladder of cords', kind: 'found in Juliet’s chamber', text: 'Romeo was meant to climb it on their wedding night. The Nurse brought it to the house.', from: 'cords' },
  vial: { by: ['f:chest'], name: 'An empty vial', kind: 'found in Juliet’s chamber', text: 'Friar Laurence gave it to Juliet. She drank what was in it.', from: 'vial' },
  page: { by: ['f:chest'], name: 'A torn page', kind: 'found in Juliet’s chamber', text: 'The corner of a page in the Friar’s writing. It says “two and forty hours”.' },
  yes: { by: ['m:yes'], name: 'A message for Juliet', kind: 'seen in a memory', text: 'The Nurse went to Romeo, and brought back a time and a place for the wedding.', from: 'yes' },
  wedding: { by: ['m:wedding'], name: 'A secret wedding', kind: 'seen in a memory', text: 'Friar Laurence married them on Monday afternoon, and told neither family.', from: 'wedding' },
  insult: { by: ['m:insult'], name: 'An insult', kind: 'seen in a memory', text: 'Tybalt called Romeo a villain in the square. Romeo answered that he loved him.', from: 'insult' },
  fight: { by: ['p:duel'], name: 'The fight in the square', kind: 'Benvolio’s account', text: 'Tybalt killed Mercutio under Romeo’s arm, and Romeo killed Tybalt for it.', from: 'plague' },
  exile: { by: ['m:exile'], name: 'The Prince’s sentence', kind: 'seen in a memory', text: 'Romeo was sent away from Verona on the day of his wedding. If he came back, he would die.', from: 'exile' },
  plan: { by: ['m:plan'], name: 'The Friar’s plan', kind: 'seen in a memory', text: 'Juliet was to seem dead, be carried to the tomb, and wake there. Her father was making her marry Paris.', from: 'plan' },
  draught: { by: ['p:potion'], name: 'The sleeping draught', kind: 'made in the Friar’s cell', text: 'You mixed it again. It stops the breath and cools the skin, and then it wears off.', from: 'drink' },
  returned: { by: ['f:box'], name: 'A returned letter', kind: 'found in the strongbox', text: 'It told Romeo the whole plan. It is addressed to Mantua, and it never got there.', from: 'letter' },
  plague: { by: ['m:stopped'], name: 'A house nailed shut', kind: 'seen in a memory', text: 'Plague officers locked Friar John in, so he could not leave Verona or send anybody else.', from: 'stopped' },
  morning: { by: ['m:morning'], name: 'The morning they found her', kind: 'seen in a memory', text: 'The Nurse and Capulet both believed that Juliet was dead. Nobody sent for a doctor.', from: 'morning' },
  hands: { by: ['tombhands'], trade: 'physician', name: 'Two pairs of hands', kind: 'only a physician would know', text: 'His fingertips are blue and hers are not. They did not die in the same way, or at the same time.' },
  dents: { by: ['cellunder'], trade: 'scribe', name: 'Dents in the paper', kind: 'only a scribe would know', text: 'The Friar pressed the words “two and forty hours” so hard that they went through to the next page.' },
  steps: { by: ['tombsteps'], trade: 'player', name: 'Marks on the tomb floor', kind: 'only a player would know', text: 'Two men fought here. One of them kept backing away.' }
};
export const QUESTIONS = [
  { id: 'alive', ask: 'Why did Juliet still look alive', pairs: [['face', 'draught'], ['face', 'plan']], answer: 'She was alive. The Friar’s draught had made her seem dead, and it was wearing off when Romeo came.' },
  { id: 'fooled', ask: 'Why was Romeo so sure that she was dead', pairs: [['news', 'returned'], ['news', 'plague']], answer: 'Balthasar had seen the funeral. The only letter that told the truth never reached Mantua.' },
  { id: 'mantua', ask: 'Why was Romeo in Mantua at all', pairs: [['fight', 'exile'], ['insult', 'exile']], answer: 'He killed Tybalt for killing Mercutio, and the Prince banished him.' },
  { id: 'refuse', ask: 'Why would Romeo not fight Tybalt at first', pairs: [['insult', 'wedding'], ['insult', 'yes'], ['insult', 'ring']], answer: 'He had just married Juliet, so Tybalt was his cousin now. He could not tell anybody why.' },
  { id: 'letter', ask: 'What stopped the Friar’s letter', pairs: [['returned', 'plague']], answer: 'The plague did. Friar John was shut in a house, and nobody dared to carry the letter for him.' },
  { id: 'helper', ask: 'Who in the house was helping them', pairs: [['ring', 'ladder'], ['ring', 'yes'], ['yes', 'ladder']], answer: 'The Nurse. She carried the messages, the ring and the rope ladder.' },
  { id: 'hours', ask: 'When was Juliet supposed to wake', pairs: [['page', 'plan'], ['page', 'draught'], ['page', 'vial'], ['dents', 'plan'], ['dents', 'draught']], answer: 'Forty-two hours after she drank it, which was last night.' },
  { id: 'spade', ask: 'Why was the Friar at a grave with a spade', pairs: [['spade', 'plan'], ['spade', 'draught'], ['spade', 'returned'], ['spade', 'plague']], answer: 'He had come to let Juliet out. He knew that she would wake, and that Romeo had not been told.' },
  { id: 'secret', ask: 'Why did they keep the wedding a secret', pairs: [['feud', 'wedding'], ['feud', 'yes'], ['feud', 'ring']], answer: 'Because of the hatred between their families. Either house might have killed the other’s child.' },
  { id: 'first', trade: 'physician', ask: 'Which of them died first', pairs: [['hands', 'cup'], ['hands', 'face']], answer: 'Romeo did, and Juliet by perhaps half an hour. If he had waited that long, they would both be alive.' },
  { id: 'counted', trade: 'scribe', ask: 'How much did the Friar risk on one letter', pairs: [['dents', 'returned'], ['dents', 'plague']], answer: 'Everything. He knew to the hour when Juliet would wake, and he sent one copy, by one man.' },
  { id: 'paris', trade: 'player', ask: 'Who started the fight in the tomb', pairs: [['steps', 'flowers']], answer: 'Paris did. Romeo backed away and begged him to leave.' }
];
export const KNOWN = {
  romeo: { name: 'Romeo', role: 'Montague’s only son', facts: [{ c: 'wedding', t: 'He married Juliet in secret on Monday.' }, { c: 'insult', t: 'He would not fight Tybalt, even when he was insulted.' }, { c: 'fight', t: 'He killed Tybalt a few minutes later.' }, { c: 'news', t: 'When he heard that Juliet was dead, he asked nobody else.' }, { c: 'cup', t: 'He brought poison to the tomb and drank it.' }] },
  juliet: { name: 'Juliet', role: 'A Capulet, not yet fourteen', facts: [{ c: 'yes', t: 'She sent her Nurse to arrange the wedding.' }, { c: 'plan', t: 'She was being made to marry Paris.' }, { c: 'vial', t: 'She drank from the vial alone, without knowing if she would wake.' }, { q: 'alive', t: 'She was asleep when Romeo found her.' }] },
  friar: { name: 'Friar Laurence', role: 'He married them', facts: [{ c: 'spade', t: 'He was caught at the tomb with a spade.' }, { c: 'wedding', t: 'He told neither family about the wedding.' }, { c: 'plan', t: 'The false death was his idea.' }, { c: 'returned', t: 'He trusted the whole plan to one letter.' }, { q: 'spade', t: 'He came to save her, and he was too late.' }] },
  nurse: { name: 'The Nurse', role: 'She brought Juliet up', facts: [{ c: 'yes', t: 'She carried messages between them.' }, { c: 'ladder', t: 'She brought the rope ladder.' }, { c: 'morning', t: 'She found Juliet, and really thought that she was dead.' }] },
  capulet: { name: 'Capulet', role: 'Juliet’s father', facts: [{ c: 'feud', t: 'His family and Romeo’s hate each other.' }, { c: 'plan', t: 'He ordered Juliet to marry Paris that same week.' }, { c: 'morning', t: 'He wept over her on the morning of the wedding.' }] },
  tybalt: { name: 'Tybalt', role: 'Juliet’s cousin, killed on Monday', facts: [{ c: 'insult', t: 'He came to the square looking for Romeo.' }, { c: 'fight', t: 'He killed Mercutio with a thrust under Romeo’s arm.' }] },
  mercutio: { name: 'Mercutio', role: 'Romeo’s friend, killed on Monday', facts: [{ c: 'insult', t: 'He could not bear to see Romeo refuse to fight.' }, { c: 'fight', t: 'He cursed both families as he died.' }] },
  paris: { name: 'Count Paris', role: 'He was going to marry Juliet', facts: [{ c: 'flowers', t: 'He came to the tomb to mourn her, and Romeo killed him there.' }, { q: 'paris', t: 'He was the one who started that fight.' }] },
  balthasar: { name: 'Balthasar', role: 'Romeo’s servant', facts: [{ c: 'news', t: 'He told Romeo what he had seen. It was not true, but he believed it.' }] },
  john: { name: 'Friar John', role: 'He was carrying the letter', facts: [{ c: 'plague', t: 'He was locked in a house and could not get out.' }, { c: 'returned', t: 'He brought the letter back. He had not known that it was urgent.' }] },
  prince: { name: 'Prince Escalus', role: 'He rules Verona', facts: [{ c: 'exile', t: 'He banished Romeo instead of putting him to death.' }] }
};
// There is no single culprit. The first three gaps have a true answer (`right`). The last two are for the player to judge.
// `needs` keeps an option hidden until one of those clues is found.
export const THEORY = {
  parts: ['Romeo died because he believed that ', 'belief', '. He believed it because ', 'why', '. Juliet only seemed dead because ', 'how', '. It might all have been stopped if ', 'chance', '. Most of the blame belongs to ', 'blame', '.'],
  slots: {
    belief: { ask: 'What did Romeo believe?', right: 'dead', options: {
      dead: { t: 'Juliet was dead', for: ['news', 'q:fooled'], against: [] },
      paris: { t: 'Juliet had married Paris', for: ['flowers'], against: [['morning', 'Juliet never married Paris. They found her on the wedding morning.']] },
      hunted: { t: 'the Prince’s men had found him', for: ['exile'], against: [['cup', 'He brought the poison with him. He had decided long before anyone found him.']] } } },
    why: { ask: 'Why did he believe it?', right: 'letter', options: {
      letter: { needs: ['returned', 'plague'], t: 'the Friar’s letter never came', for: ['returned', 'plague', 'q:letter'], against: [] },
      lied: { t: 'Balthasar lied to him', for: ['news'], against: [['news', 'Balthasar had seen the funeral with his own eyes. He was wrong, but he was not lying.']] },
      friar: { needs: ['plan'], t: 'the Friar never wrote to him', for: ['spade'], against: [['returned', 'The Friar did write. You have the letter.']] } } },
    how: { ask: 'Why did Juliet seem dead?', right: 'draught', options: {
      draught: { needs: ['vial', 'plan'], t: 'she had drunk a sleeping draught', for: ['draught', 'vial', 'q:alive'], against: [] },
      poison: { t: 'somebody had poisoned her', for: ['vial'], against: [['draught', 'You made it again yourself. It is not a poison.'], ['face', 'She still had colour in her lips.']] },
      grief: { t: 'she was ill with grief', for: ['morning'], against: [['vial', 'She drank something that night, from a vial that the Friar gave her.']] } } },
    chance: { ask: 'What could have stopped it?', options: {
      letter: { needs: ['returned', 'plague'], t: 'the letter had reached Mantua', for: ['returned', 'plague'], against: [] },
      wait: { needs: ['face'], t: 'Romeo had waited half an hour', for: ['face', 'q:first'], against: [] },
      truth: { t: 'someone had told the families the truth', for: ['wedding', 'q:secret'], against: [['feud', 'With so much hatred, the truth might only have started another fight.']] },
      fight: { needs: ['insult', 'fight'], t: 'Romeo had walked away from Tybalt', for: ['fight', 'q:mantua'], against: [['insult', 'He did try to walk away, the first time.']] } } },
    blame: { ask: 'Who shares most of the blame?', options: {
      feud: { t: 'both families, for their hatred', for: ['feud', 'q:secret', 'q:refuse'], against: [], end: 'The Prince agreed with you, and blamed himself as well, for looking away.' },
      friar: { needs: ['plan', 'returned'], t: 'Friar Laurence, for his plan', for: ['plan', 'returned', 'q:counted'], against: [['spade', 'He came to the tomb himself to save her.']], end: 'The Prince pardoned the Friar. The Friar has not pardoned himself.' },
      capulet: { needs: ['plan'], t: 'Capulet, for forcing the wedding', for: ['plan'], against: [['morning', 'He never knew that she was already married.']], end: 'Capulet did not argue with you.' },
      tybalt: { needs: ['insult', 'fight'], t: 'Tybalt, for the fight', for: ['insult', 'fight'], against: [['feud', 'He was brought up to hate Montagues, like everybody in his house.']], end: 'Tybalt was already dead, so there was nobody to punish.' },
      nurse: { needs: ['yes', 'ladder'], t: 'the Nurse, for keeping the secret', for: ['yes', 'ladder', 'q:helper'], against: [['ring', 'She did what Juliet begged her to do.']], end: 'The Nurse only nodded. She had been telling herself the same thing.' },
      romeo: { t: 'Romeo, for never waiting', for: ['news', 'cup', 'q:first'], against: [['returned', 'Nobody had managed to tell him the truth.']], end: 'Montague looked at the floor when you said it.' },
      luck: { t: 'nobody, only bad luck', for: ['plague', 'q:letter'], against: [['feud', 'Without the hatred, there would have been no secret, and no letter to lose.']], end: 'The Prince was silent for a while. He did not look as if he believed in luck.' } } }
  }
};
export const OBJECT = { // the Prince's answer when one of the facts is wrong
  belief: 'The Prince looks at the cup. That is not what made Romeo drink. Look again at what he believed.',
  why: 'The Prince turns the letter over in his hands. That is not why Romeo was wrong.',
  how: 'The Prince looks at the bier. That is not why Juliet seemed dead.'
};
