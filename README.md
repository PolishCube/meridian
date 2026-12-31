# Meridian

[Play Meridian](https://polishcube.github.io/meridian/) · [The Last Light](https://polishcube.github.io/meridian/last-light/) · [The Forgotten Colony](https://polishcube.github.io/meridian/forgotten-colony/) · [The Glass Sea](https://polishcube.github.io/meridian/glass-sea/)

A light blinks outside a stranded ship. A school bell rings on a moon that should be empty. A whale calls through the ice. Join the crew of the Meridian in a collection of point-and-click maths adventures.

| The Last Light | The Forgotten Colony | The Glass Sea |
| --- | --- | --- |
| [![The Meridian above a planet at sunrise](last-light/cover.webp)](https://polishcube.github.io/meridian/last-light/) | [![Aster’s colony at sunset](forgotten-colony/cover.webp)](https://polishcube.github.io/meridian/forgotten-colony/) | [![A glass whale under the ice](glass-sea/cover.webp)](https://polishcube.github.io/meridian/glass-sea/) |
| Repair six ship systems with algebra. Explore nine rooms and follow a signal to its source. | Restore eight sites with geometry. Explore eleven locations and bring an orchard back into sunlight. | Solve eight pairs of simultaneous equations. Navigate ten sites and reunite a calf with her mother. |
| **The Sky Post** | **The Night Bloom** | **The Sun Kite** |
| [![A red mail airship among the clouds](sky-post/cover.webp)](https://polishcube.github.io/meridian/sky-post/) | [![A gold moth over a moon lily](night-bloom/cover.webp)](https://polishcube.github.io/meridian/night-bloom/) | [![A sun kite high above Aster](sun-kite/cover.webp)](https://polishcube.github.io/meridian/sun-kite/) |
| Solve inequalities to bring the mail home. | Use probability to guide a moth through the garden before sunrise. | Explore circles to bring sunlight to a schoolyard. |

## Playing and saving

Start anywhere. Use the gold marker to follow your next objective, **Look** to inspect objects, **Kit** to use tools and **Ask Pip** to get a hint. **Stories** returns to the menu during the introduction or play. The menu shows how many puzzles you’ve solved in each story. Use the map or **Settings** to reset just the current story.

### Listen to a story

All six adventures include recorded dialogue, endings and directions. The recordings cover all 49 main puzzle prompts, including both parts of the launch arch. Choose **Listen** to hear the current message or **Stop** to interrupt it. If the first line is silent, tap **Listen** to start.

The recordings work offline once the game has downloaded. Your browser reads any remaining lines, including feedback that depends on your answers and the results of experiments. Install an English voice on your device to hear those lines offline.

Turn off **Read aloud automatically** in **Settings** to listen on demand. **Mute sound** silences voices and effects together. Each story remembers these choices when you reset progress.

### Solving puzzles

In **The Last Light**, inspect a clue or a device to see the quantities in the puzzle. Each question mark stands for the same missing number. Type a number or tap **+** and **−** to try it in the diagram. You can change your answer before operating the device. **Show me the steps** explains the calculation.

In **The Glass Sea**, light Moon Pier and tap the calf or choose **Look → Calf**. Teach her a two-flash greeting, play at the window and decide what to do with her gift. The [encounters](docs/glass-sea.md#meeting-the-calf) are optional. The Notebook keeps your memories.

In [**The Sky Post**](docs/sky-post.md), help Nia bring a missing mail airship back to Aster School. Solve eight inequalities by moving the dots on a number line and choosing which values to include. **Test a value** compares your line with the original rule. Use the map to practise and the notebook to reread Nia’s reply.

In [**The Night Bloom**](docs/night-bloom.md), guide a gold moth to the moon lily Nia’s grandad planted on her birthday. Eight Grade 7 probability puzzles take you from a spinning vent to a seed packet press. Run an experiment, mark possible outcomes and compare chances. Tap the moth to name her. **Practise this skill** gives you a new version of a puzzle while your **Notebook** keeps the original solution.

In [**The Sun Kite**](docs/sun-kite.md), fly a mirror above the cliffs to bring sunlight to Kit’s schoolyard. Ten sites explore Grade 7 circles. Unroll a rim, roll a wheel and rearrange the mirror’s slices to see how the area formula works. Enter an exact answer with **π** or use 3.14. Open the **Notebook** to see how doubling a radius changes both circumference and area.

The game saves progress in this browser on this device. The three individual PolishCube web games and this collection use the same save keys. In a browser profile sharing the same site storage, changes here also apply to the original game, including resets. Other browsers, installed apps with separate storage and the Windows editions have independent saves.

Open the collection online once. Check **How to play** to see when the stories are ready offline. Install from your browser or use **Share → Add to Home Screen** in Safari. Each story has its own sound, motion and object name settings.

## Updating the game

Open the game online. It checks for updates at launch, when you return or reconnect, and every 15 minutes while visible. A notice appears before the game reloads. You can finish your puzzle or choose **Later**. If progress could not be saved, the game stays open.

If you still see an older version, choose **How to play → Refresh game files** on the menu or **Settings → Refresh game files** inside a story. For older installations without this button, open the [update page](https://polishcube.github.io/meridian/update.html) in the same browser. A refresh keeps your progress and settings in every story. Leave the browser’s site data intact. A failed download leaves the previous offline copy available.

## Running locally

With Node.js 24, run `node tools/serve.cjs` in the repository root. Visit [the local collection](http://127.0.0.1:8080/meridian/). The game uses ES modules and a service worker, so open it through the local server.

## Creating a story

See the [story authoring guide](docs/authoring.md) for the playable starter, scene board, recording lists and browser playthroughs. Run `node tools/story.cjs --help` for commands or `node tools/story.cjs check --all` to inspect the current stories.

Run `node tools/story.cjs media sky-post` to try the [artwork and narration tools](docs/media.md). The local review page combines image prompts, references, scene targets, recording scripts and available audio for one story. Use `node tools/story.cjs refs sky-post --query "airship" --local` to [find reference images](docs/media.md#find-reference-images) in Meridian. Omit `--local` to search Wikimedia Commons.

## Project structure

- `index.html`, `menu.css` and `menu.js` provide story selection and progress.
- Each story folder, such as `sky-post/`, contains its missions, scenes and puzzles.
- `shared/` contains the film player, scene rendering, portraits, equipment, interface styles, read-aloud controls and offline support.
- `sw.js` caches every story, including audio byte ranges. Its cache names are scoped to this collection.
- [Artwork notes](docs/artwork.md) list the image prompts and the exported frames.

The collection brings together [The Last Light](https://github.com/PolishCube/meridian-the-last-light/tree/bda39662ce560127b0800d1ed4b8cba2db09a41f), [The Forgotten Colony](https://github.com/PolishCube/meridian-the-forgotten-colony/tree/892fb4fb6a705d518a778bea0d7a68a39ccbdd60) and [The Glass Sea](https://github.com/PolishCube/meridian-the-glass-sea/tree/93f119d3ab58f12bbe33d306eaaabc00fa7d6e2e). All game files are included here. The original repositories retain their history.

## Testing and publishing

For a local playthrough, install Playwright and WebKit, then run the checks. Each test starts its own local server and disposable browser profile. Add `--chrome` to any individual check to use an installed Chrome browser. Screenshots go to `tests/bin/`.

```sh
npm install
npx playwright install webkit
npm test
```

With Chrome installed, run `node tests/recordings.cjs` to decode the offline recordings and test playback, interruptions and replay.

Run `node tests/updates.cjs` with Chrome or add `--webkit` to simulate an update during play, a failed download, a manual refresh and a storage failure in a temporary browser profile.

GitHub Pages publishes the root of `main`. After editing game files run `node tools/release.cjs` and commit the updated `assets.js` with the change. Run `node tools/release.cjs --check` to check the asset list and revision. A replacement offline cache activates after the complete release downloads.
