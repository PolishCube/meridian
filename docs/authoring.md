# Creating a Meridian adventure

The starter gives you a short, playable example with the collection's intro player, crew portraits, sound, narration, map, kit, notebook, hints and independent save. The four example rooms show how two paths can split and rejoin. You can change the room count and route.

## First five minutes

Run these from the `meridian` folder with Node 24. The authoring commands use Node's standard library. Browser playthroughs also use the project's Playwright installation.

```sh
node tools/story.cjs list
node tools/story.cjs new red-moon --title "The Red Moon" --topic "Ratios"
node tools/story.cjs check red-moon
node tools/story.cjs brief red-moon
node tools/story.cjs board red-moon
node tools/serve.cjs
```

Open [the draft](http://127.0.0.1:8080/meridian/red-moon/) while the server runs. Replace `red-moon` in commands and links with your slug. Choose a lowercase name such as `ice-station`. The generator reserves a new directory, rejects existing folders and conflicting save keys, and leaves the collection menu and release files alone.

The sample story is **The Class Photo**. Changing the title and topic labels the draft. You supply the new plot, maths, solved states and artwork. Use an original question the player can answer from the scene. Have a crew member explain why it matters, let the player try again, and make the result change something they can see or understand.

## Author the story

Edit `red-moon/story.js`. Keep it a plain ES module that can load in Node as well as a browser. The tools import local story data, so use them on trusted project code.

| Field | What to write |
| --- | --- |
| `meta` | Title, maths topic, short description, cover alt text and the sample flag. If you rename the story, also update the page title, brand, description and noscript text in its HTML. Keep the save key stable. |
| `shots` | One or more arrays of `[place, speaker, line, art]`. Use plain text. Art names omit `art/` and `.webp`. Each speaker needs a lowercased portrait in `shared/art/`, such as `pip.webp`. |
| `rooms` | Each room has a unique lowercase `id`, a `title` and a `needs` array of room IDs. The first room starts unlocked. All prerequisites must be solved. The main button recommends the first unsolved, unlocked room in file order. |
| `goal`, `speaker`, `line`, `result` | What to do, who speaks, what they say on arrival and what they say on success. Check both orders of parallel rooms for spoilers. |
| `device`, `at`, `clue` | Short device label, its clickable rectangle and a discovery in the form `[label, text, rectangle]`. Players can also find them via Look. |
| `tool` | Optional `{name, icon, at}`. The player takes this tool from a case in this room and fits it here. Pick an icon from `shared/art/`. |
| `puzzle`, `action` | Give each puzzle a question, answer and progressive hints. The action names the operation for a numeric answer. Choices submit on selection. |
| `after` | Optional solved image name. Keep the camera and interactive objects in the same places. |
| `ending` | A title, speaker, line and image name in `art`. It becomes available after all rooms are solved. |

For example, a numeric puzzle can use a specific response to a wrong answer.

```js
puzzle: {
  question: 'Two blue flashes need three gold flashes. How many gold flashes go with eight blue ones?',
  answer: 12,
  feedback: 'Keep the same mix of blue and gold in each group.',
  hints: ['How many pairs of blue flashes are there?', 'For each pair, count three gold flashes.']
},
action: 'Send the signal'
```

For a choice puzzle, add `choices: ['8', '10', '12']` and use `answer: '12'`. The answer matches the choice text exactly. Numeric answers accept ordinary signed decimals, including decimal commas. For a different interaction, such as a graph or a probability experiment, change the puzzle renderer, answer check and playthrough together. See `glass-sea/bench.js` for an example.

## Plan the art and audio

Run `node tools/story.cjs media red-moon` and open `tests/bin/media/red-moon/index.html`. The [artwork and narration guide](media.md) covers prompt sheets, timed speech, staging, review and installation. For generated scripts, read `plan.json` beside the review page.

Use `node tools/story.cjs media red-moon --next-voice` for one [recording job](media.md#record-and-resume). Keep starter navigation and retry text in `guidance(room)` so the game and planner agree. Add custom spoken strings to `media.lines`. After installing the clips, run `node tools/story.cjs media red-moon --check-voices`.

Use `node tools/story.cjs refs red-moon --frame nursery --query "greenhouse seedlings" --json` to [find reference images](media.md#find-reference-images) on Wikimedia Commons. Add `--local` to search the collection for recurring characters, props or scenery. The **References** tab keeps the images with the story's art prompts.

Run `node tools/story.cjs brief red-moon` for the room route, test answers, image list, target percentages and recording list. A plus sign groups rooms that become available together. Use `--json` for structured room, asset, line and error data. An unlisted starter also gets an `integration` object with the menu snippets. Each line has an exact clip match or `null`. Browser speech handles unrecorded text when available. Check the voice before reusing a recording.

Replace the temporary cover and stills copied from The Forgotten Colony. Use a portrait `cover.webp`, landscape `art/<room-id>.webp` backgrounds and any additional opening, solved and ending images. [Artwork notes](artwork.md) describe the visual style and framing. Keep text, numbers and interactive diagrams in the interface so they remain readable.

Run `node tools/story.cjs board red-moon` and open `tests/bin/red-moon-board.html`. Select a scene and drag over a prop. Copy the array into the story. It gives `[centreX, centreY, width, height]` on an 800 × 440 frame. The board also shows the top-left point for older hotspot data. It reads local images and never edits source. Regenerate it after changing room data. Markers defined privately in a custom game script need manual placement.

## Test the draft

```sh
node tools/story.cjs check red-moon
node tools/story.cjs play red-moon --screenshots
```

Use the [browser setup](../README.md#testing-and-publishing) or add `--chrome` to use installed Chrome with Playwright. The starter playthrough follows the primary button on a phone and uses the map in a different order on desktop. It checks gates, clues, tools, hints, wrong and correct answers, reloads, the ending and reset in disposable profiles. Screenshots go to `tests/bin/red-moon-play/`. Verify the arithmetic independently. The playthrough enters the authored answers.

For existing stories, `brief`, `board` and `check` understand both exported room arrays and the original default exports. They inspect declared data, local module imports, images, equipment and recording matches. Custom scenes, separate film scripts and dynamically generated dialogue can add more assets and lines. Run the story's own browser test in `tests/` for its controls. Use `node tools/story.cjs check --all` to inspect every story folder. Checks return a nonzero exit code on errors.

## Add a finished adventure to the collection

1. Replace the example content and artwork, remove unused sample files and set `meta.sample` to `false`.
2. Run `brief` again for the current card, progress import, refresh call and menu test row. Add them to `index.html`, `menu.js` and `tests/menu.cjs`. Review the card count, first pickup, narrow layouts, manifest and README. If you change the opening tool sequence, adjust that menu test accordingly.
3. Include the slug in `tools/release.cjs`. Run the following from the repository root.

```sh
node tools/release.cjs
node tools/story.cjs check red-moon --release
node tools/release.cjs --check
npm test
```

The story integration check looks for menu wiring, cached paths and leftover example art. The release script checks the full collection revision. Include the regenerated `assets.js` with the game changes. Confirm offline launch, switching, separate saves and the final scene.

To test the tools themselves, run `node tests/story.cjs`. Add `--play` for WebKit or `--chrome` for Chrome. The tests build the sample in a temporary directory.
