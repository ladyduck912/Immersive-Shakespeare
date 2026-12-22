# Immersive Shakespeare: Macbeth

A 2D point-and-click whodunit, made for phones first. King Duncan lies dead in Macbeth's castle, and you are a stranger who sheltered there for the night. Listen to what the house remembers, solve the puzzles, and write down who did it.

Lines from the play appear on parchment with their act and scene. Everything written for the game appears on a dark panel. Some speeches are shortened. The setting is Scotland around 1040.

## Run it

From the folder above this one run `npx http-server`, then open `/macbeth/`. It borrows a few files from that folder through links (`vendor`, `css/base.css`, `css/notebook.css`, `js/notebook.js`), so keep the two together. When you publish it as a page of its own, put copies of those files where the links are.

## Where things are

- `js/story.js`: rooms, people, clues, memories, the notebook's questions, and every word of the script. Start here to change the story.
- `js/art.js`: the paintings and characters, drawn in code.
- `js/scene.js`: Three.js. Camera, firelight and ghosts.
- `js/main.js`: taps, conversations, puzzles, character creator and saving.
- `../js/notebook.js`: the detective's notebook. It knows nothing about any one play. The top of the file says what data it takes.
- `audio/`, `js/voices.js`: the recorded lines. Do not edit these by hand.
- `tools/make-voices.py`: records them again after a line in the story changes.
- `tools/check-lines.py`: checks every quoted line against a full text of the play.
- `fact-check/`: the period, the rulings, and what was checked in each scene.

The voices were made with [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0), with its English voices nudged towards a Scottish accent.
