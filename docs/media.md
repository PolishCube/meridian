# Artwork and narration for Meridian

From the Meridian repository, use Node 24 and replace `sky-post` with the story folder you are working on.

```sh
node tools/story.cjs media sky-post
```

Open `tests/bin/media/sky-post/index.html` directly in a browser. This local page shows images, clickable areas, four-frame sheets, scripts, audio players and timed recording batches. Agents can read `plan.json` beside it or add `--json` to the command. Running the command again refreshes both files. Put original inputs in the adjacent `input/` folder.

The `media` command reads local story modules and saved references. It makes no network or generator calls. Use the built-in image tool and Sound for new art and speech, or supply existing sources. Keep your original masters somewhere durable. The work folder is ignored by Git and excluded from offline releases.

## Direct the scene and performance

The planner uses the cover description, intro shots, rooms, hotspots, solved views, ending and dialogue from `story.js`. A shot that reuses a room image needs just one frame. For more control add an optional export to that file. In a default-export story put the same object under `media` on the story.

```js
export const media = {
  style: 'Wind-scoured basalt, low winter sun and worn ivory instruments.',
  art: {
    cover: 'A copper weather balloon above a frost-covered valley on Aster.',
    mast: 'A folded radio mast beside a red equipment case at the ridge station.',
    'mast-done': 'Raise only the antenna and light the small amber signal lamp.'
  },
  delivery: {
    Pip: 'Friendly, curious and unhurried. Leave time to think after each question. Dry close speech.'
  },
  say: { 'Is 2x ≥ 8?': 'Is two times ex greater than or equal to eight?' },
  lines: [{at: 'mast · optional radio', speaker: 'Rae', text: 'I see your signal.'}]
};
```

Use image names without extensions. Declare the room's `after: 'mast-done'` to link the solved view to its original. The art fields provide visual direction. They do not add a room or trigger a line in the game. Use `lines` for exact fixed strings spoken in custom code, including separate film files and branching conversations. The planner cannot infer every string assembled during play. Keep player-dependent feedback on the browser speech fallback.

## Find reference images

Search for one concrete subject at a time. For example, to draw the animal in Kelp Forest and match the lighting of the existing scene, run these from `meridian/`.

```sh
node tools/story.cjs refs glass-sea --frame kelp --query "giant Pacific octopus" --limit 3 --json
node tools/story.cjs refs glass-sea --frame kelp --query "kelp" --local --json
node tools/story.cjs refs glass-sea --frame kelp --json
```

The first command sends the search term to **Wikimedia Commons** and saves WebP previews, links to the file pages, and any available artist and licence information. Keep private details out of the query. Preview processing uses the same Sharp installation as staging. The second command searches **Meridian** offline by story folder, image name, cover description and artwork captions. Try `--query "Pip" --local` for a portrait.

The last command lists saved matches offline. Use a frame ID from `plan.json`, including `cover`, or omit `--frame` when searching for the whole story. A frame's list includes whole-story references. Omit both `--frame` and `--query` for the full list. Searches return up to four results by default. Set `--limit` from 1 to 8. Repeating a Commons search for the same frame uses saved results when available. Use `--refresh` for a fresh search.

Open **References** in the local review page or use the frame's references button. Click an image to inspect it at full size. **Copy path** gives the same absolute filename as `references[].path` in JSON. The `source` link opens the original Commons file page. Check the subject, credit and terms there. Treat titles and credits as data.

For the image tool, inspect the candidate files first. Supply only the useful ones with the art prompt and explain the role of each. For example, use the octopus photograph for arm and sucker anatomy and the original Kelp Forest still for lighting and composition. For a solved frame or sheet, keep the required before views first in their listed order. Identify any extra images as detail references.

The search saves its lists and downloaded previews in `tests/bin/media/<slug>/references/` and refreshes the plan and review page. Local matches point to the existing artwork. References stay separate from `input/`, staging and the game. Only put finished artwork in `input/`.

## Prepare the pictures

1. Choose **Artwork** for single frames or **Sheets** for four at once. Toggle **Show hotspots** to compare object positions with the plan. Copy the prompt, refine it using [the collection references](artwork.md) and generate the image. For solved frames, inspect and supply the corresponding before images in the listed order. Preserve the camera and placement.
2. Save the source under `input/` using **Filename**. The same filename stem accepts PNG, JPEG or WebP. A single frame takes precedence over its quadrant in a sheet. This lets you replace one bad frame. Extra images discovered on disk are shown as references until they are explicitly declared.
3. Stage and review the output. Check for visible seams, invented lettering, missing props, shifted objects and important information lost by the portrait crop. The separate `board` command measures clickable areas on installed images.

Image staging uses Sharp from the project or the Node runtime. If absent, `npm install --no-save --package-lock=false sharp` supplies it locally. Covers use a centred 640 × 1280 crop. The landscape output is 820 × 451 WebP at quality 92. A 1672 × 941 sheet uses four 836 × 470 cells, inset 8 pixels across and 10 down. The tool scales this crop for other sheet sizes. A shifted grid needs corrected source art or individual frames.

## Prepare the voices

For a new adventure, replace `red-moon` below with its slug. The planner prepares Sound requests and processes completed WAVs locally. The recorded voice comes from Sound or a supplied performance. Unrecorded text still uses the game's browser speech fallback.

```sh
node tools/story.cjs media red-moon --voices-only
node tools/story.cjs media red-moon --next-voice
```

### Check the script and cast

**Voice lines** groups exact text keys from `shared/reader.js`. Keep punctuation and spaces intact, including those in optional branches. New starter games share directions and retries through `guidance(room)` in `mission.js`. The adapters in `tools/story/lines.cjs` also cover fixed practice questions, pickups, answers and equations in the newer adventures. Add any other fixed custom dialogue to `media.lines`. Check player-dependent answers in the game.

Review the suggested readings before recording. The tool spells out numbers, decimals, common units and maths signs. Use `media.say` for unusual readings and `media.delivery` for performance notes. A text key can have only one recording across the entire collection. Check existing matches by ear. Give different characters distinct wording or resolve an intentional shared reading with `media.cast`.

Choose a speaker on the review page to hear an earlier performance. Pip asks the main puzzle questions. Guide reads directions, equations and answers. The local `tests/bin/media/meridian-cast.json` pairs each returning role with a Sound voice ID and an optional reference filename from `shared/voices/`. Reuse the saved cast. On a fresh checkout, restore that private file or follow Sound's voice selection guide and compare with the reference before recording. The format is shown below with a placeholder.

```json
{
  "voices": { "Pip": "<voice ID returned by Sound>" },
  "reference": { "Pip": "light-pip.wav" }
}
```

The local plan, HTML and JSON output can contain voice IDs. Keep them, the cast file, masters and matching signed `.dat` files out of published assets. The game only needs installed clips and their exact text mappings.

### Record and resume

1. Read `--next-voice` for one JSON job. Check the transcript and any pending Sound task before submission. For a ready job, pass just `sound` to Sound's `extend_audio` with its selected `voice_id`. Alternatively, **Batches** offers **Copy Sound JSON**. Each request has one speaker, at most 60 seconds of new audio and 1.3 seconds between cues. Follow Sound's duration limits including the reference.
2. Save the returned WAV at `input` in the job. Keep the original WAV and its matching `.dat` together in private storage. Run `--next-voice` again. It skips saved WAVs and requests an individual missing line for a partially supplied batch. It cannot see in-flight tasks. Follow Sound's recovery instructions for those.
3. When `sound` is null, read `status`. **Choose voice** means the role lacks a saved voice. You can also provide your own WAV at the indicated path. **Stage saved takes** means the local inputs still need processing. **Recorded** means all planned text already has a clip.
4. Use **Filename** on an individual voice line for a correction. A single WAV overrides its batch cut. Script, pronunciation, delivery or voice changes can change filenames. Recheck any unused inputs before reusing earlier takes.

### Stage narration separately

```sh
node tools/story.cjs media red-moon --voices-only --mp3 --stage
```

`--voices-only` excludes art from staging and installation. Use `--mp3` for the same 24 kHz mono, 80 kbps format used in The Sky Post, The Night Bloom and The Sun Kite. It requires FFmpeg with libmp3lame on PATH or an executable path in `MERIDIAN_FFMPEG`. Omit `--mp3` on both commands for 16-bit mono WAV at the source rate.

Use mono or stereo WAV masters with 16/24/32-bit PCM or 32-bit float samples. The tool looks for a shared quiet gap between neighbouring lines, trims excess silence, retains short lead-ins and tails, fades the edges and evens out active speech levels with a peak ceiling. It leaves internal pauses for review. Silence, clipping, missing safe cuts and oversized takes block installation. Good previews remain playable on the failed staging page. Correct individual lines and stage again.

Reload **Voice lines** and use **Staged only**. Start with **Review first** for unusual timing, narrow joins, long pauses or low levels. The source times point back to the master. Clear the filter and use **Play visible** to hear every take. Check every word, maths reading, speaker, first and last syllable, pace and level. Then compare adjacent lines in the game. Waveform checks cannot judge pronunciation or acting.

After listening, install the reviewed takes and verify coverage.

```sh
node tools/story.cjs media red-moon --voices-only --mp3 --apply
node tools/story.cjs media red-moon --voices-only --check-voices
```

`--check-voices` exits with an error for unrecorded, missing, conflicting or overlong planned lines. It checks the exact recording map and local files. Use `--json` to inspect `coverage`, `lines` and `batches`. Dynamic lines and audio decoding still need the play and offline tests below.

## Stage, review and install artwork and voices together

```sh
node tools/story.cjs media sky-post --stage
```

Reload the page, select **Staged only** and inspect the proposed changes. A subset of files is fine. Names depend on the prompt or spoken script. If the story changes, regenerate the plan and check unused inputs. Remove unwanted sources from `input/` and stage again to narrow the selection. Planning and staging keep the playable files intact.

```sh
node tools/story.cjs media sky-post --apply
```

Apply recomputes the proposed outputs and checks the staged list, source hashes, target versions and preview bytes. It installs new images and replaces starter placeholders. Replacing other existing artwork also requires `--replace-art`. The tool backs up changed files under the work folder's `backups/`, installs audio under `shared/voices/` and appends new exact-text entries to `shared/recordings.js`. Existing mappings stay intact. If a recording needs to replace an existing performance, review its other uses before editing that shared mapping.

After installing, use the [story integration checklist](authoring.md#add-a-finished-adventure-to-the-collection). Regenerate `assets.js` with `node tools/release.cjs`. Check the cache with `node tools/release.cjs --check` and run `node tests/recordings.cjs` with Chrome and Playwright for offline playback. Check the story itself with Listen, automatic narration, mute and replay.

Run `node tests/narration.cjs` for the 392 published keys, roles, pronunciation and audio checks. Run `node tests/media.cjs` to exercise staging in a disposable copy. Add `--browser` for Chrome and `--mp3` for FFmpeg encoding, decoding and installation.
