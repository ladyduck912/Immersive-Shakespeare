# Immersive Shakespeare

A 2D point-and-click mystery, made for phones first. You are a stranger in Renaissance Verona, asked by the Prince to find out how Romeo and Juliet came to die.

Lines from the play appear on parchment with their act and scene. Everything written for the game appears on a dark panel. Some speeches are shortened.

## Run it

It needs no build step. From this folder run `npx http-server`, then open the address it prints. Opening `index.html` directly will not work, because browsers block modules loaded from a file.

## Where things are

- `js/story.js`: rooms, people, clues, hints and every word of the script. Start here to change the story. The top of the file explains each kind of step: lines, questions, memories.
- `js/art.js`: all the paintings and characters, drawn in code.
- `js/scene.js`: Three.js. Camera, candlelight, the orchard guards, and the ghosts and other actors. `GHOSTS` at the top switches between ghosts in the room and dreams in their own place.
- `js/main.js`: taps, conversations, satchel, puzzles, character creator and saving.
- `js/notebook.js`, `css/notebook.css`: the detective's notebook, shared with the Macbeth game. Its clues, people, questions and theory are at the end of `js/story.js`.
- `js/sound.js`: the lute and other sounds, made in the browser.
- `audio/`, `js/voices.js`: the characters' recorded lines. Do not edit these by hand.
- `tools/make-voices.py`: records them again after a line in the story changes. The top of the file says how.
- `vendor/`: Three.js 0.170.0 (MIT licence).

The voices were made with [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0), using its Italian voices to speak English.
