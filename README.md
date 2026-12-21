# Immersive Shakespeare

A 2D point-and-click mystery, made for phones first. You are a stranger in Renaissance Verona, asked by the Prince to find out how Romeo and Juliet came to die.

Lines from the play appear on parchment with their act and scene. Everything written for the game appears on a dark panel. Some speeches are shortened.

## Run it

It needs no build step. From this folder run `npx http-server`, then open the address it prints. Opening `index.html` directly will not work, because browsers block modules loaded from a file.

## Where things are

- `js/story.js`: rooms, people, clues, hints and every word of the script. Start here to change the story.
- `js/art.js`: all the paintings and characters, drawn in code.
- `js/scene.js`: Three.js. Camera, candlelight, and the orchard guards.
- `js/main.js`: taps, conversations, satchel, puzzles, character creator and saving.
- `js/sound.js`: the lute and other sounds, made in the browser.
- `vendor/`: Three.js 0.170.0 (MIT licence).
