# The Night Bloom

Nia's moon lily opens for just a few minutes at dawn. Guide its pollinator through the storm shutters and design a stamp for the first packet of seeds.

[Open the local story](http://127.0.0.1:8080/meridian/night-bloom/) with [the Meridian server](../README.md#running-locally) running. Start at Fern Gate. Check the orange case, take the wrench and fit it to the vent. After Mist Pool you can visit Twin Bridges and Lantern Walk in either order. Both unlock the Pollen Lab.

## Probability in the garden

The eight original puzzles follow the probability skills in [Khan Academy's Grade 7 statistics and probability unit](https://en.khanacademy.org/math/cc-seventh-grade-math/cc-7th-probability-statistics). The separate topics on sampling populations and comparing distributions are outside this story.

| Site | Skill | What to try |
| --- | --- | --- |
| Fern Gate | Simple probability and complements | Count the clear sectors of a fair wheel. Compare the chance you calculated with one spin and a run of 100. |
| Mist Pool | Experimental probability | Spray 20 drops and use your observed counts to estimate the chance that a drop lands on a leaf. |
| Twin Bridges | Comparing probabilities | Decide where the wind is more likely to be calm. The two bridges have different numbers of readings. |
| Lantern Walk | Making predictions | Use the chance of a single lamp lighting to estimate a total. The actual number can vary. |
| Pollen Lab | Probability models | Fill the missing part of a model of three mutually exclusive outcomes. The whole strip represents 100%. |
| Signal Tower | Sample spaces | Select all valid colour and pulse pairs. Check that each working lamp appears with every available pulse. |
| Wind Hall | Compound events | Mark all matching pairs of independent fan states in a table. Compare “at least one” with “exactly one” in practice. |
| Moon Garden | Counting principle | Try different pictures, borders and inks. Count every possible stamp, then keep the design you made. |

Use **Ask Pip** for a hint or **Show me the steps** for a worked example. A chance can be a fraction, a decimal or a percentage, such as `1/2`, `0.5` or `50%`. The two symbol buttons help with phone keyboards. The Pollen Lab asks for a percentage and the lamps and stamps ask for whole numbers.

Tap the moth after a puzzle to name her or see what she does next. The **Notebook** keeps discoveries, worked solutions and the final seed packet. Choose **Practise this skill** for a new version of a solved puzzle. Practice leaves the original readings and stamp intact. The dialogue, questions, hints and all four versions of the ending have offline recordings. Your browser reads variable results such as the number of drops that hit a leaf. Install an English voice to hear those results offline.

## Implementation and checks

The save key is `meridian.night-bloom.v1`. The story saves its experiment, input and selections between visits. `night-bloom/maths.js` computes expected answers, worked explanations and feedback. `night-bloom/bench.js` draws the probability instruments. The game shares the collection's film player, portraits, effects and read-aloud controls.

Run `node tests/bloom.cjs` for WebKit or `node tests/bloom.cjs --chrome` for Chrome. The checks cover equivalent numbers, every possible drop count, signal and fan selections, offline play, narrow layouts, practice, resume and reset. To update the cache, use the [release instructions](../README.md#testing-and-publishing).

## Artwork

The built-in ChatGPT image generator produced the cover and scene sheets. All exported paths are under `night-bloom/`. The cover is `cover.webp`. Each sheet has four scenes in reading order, cropped to 820 × 451 from the centre of each quadrant and saved as WebP. The second pass used the matching full sheet as its image reference.

| Sheet | Paths in `night-bloom/art/` |
| --- | --- |
| Opening and ending | `dome-night.webp`, `bud.webp`, `moth.webp`, `bloom.webp` |
| Lower garden | `airlock.webp`, `pool.webp`, `bridges.webp`, `lamps.webp` |
| Canopy | `lab.webp`, `mast.webp`, `fans.webp`, `garden.webp` |
| Lower garden after solving | `airlock-done.webp`, `pool-done.webp`, `bridges-done.webp`, `lamps-done.webp` |
| Canopy after solving | `lab-done.webp`, `mast-done.webp`, `fans-done.webp`, `garden-done.webp` |

<details>
<summary>Image prompts</summary>

### Cover

```text
Use case: photorealistic-natural. A single vertical 1:2 cinematic key art wildlife photograph for an original science fiction adventure game cover. One spectacular, immediately recognisable large glowing golden luna moth with flowing swallowtail hindwings and lovely symmetrical deep amber eyespots on its translucent luminous creamy gold wings. Exquisitely detailed fuzzy white body and handsome feathered antennae. Its wings spread wide facing the viewer, gliding just above a single huge, partly opening warm coral-coloured alien lily bud. Dew on the petals. Lush dark emerald alien rainforest at night with glossy fern fronds framing the bottom corners. A few pinpoints of airborne glowing pollen suspended in shafts of cool mint moonlight in deep teal green mist, silhouetted leaves and depth. Gorgeous warm gold and deep greens. Sophisticated photoreal live action sci-fi film still, strong backlit silhouette of the glowing moth against deep rich shadows, crisp tactile materials, quiet sense of discovery. Beautiful clear composition with a powerful focal point. Keep the whole moth horizontally centred at 36% down from top, filling about 70% of image width, important for narrow vertical crop. Dark forest at bottom 28% where a title will go later. No people, no text, no graphics, no lettering, no borders or branding. Edge to edge art only.
```

### Opening and ending

```text
Use case: photorealistic-natural. Create ONE full bleed 16:9 landscape atlas of cinematic film stills for an original point-and-click science fiction adventure, maximum detail. EXACT 2 by 2 grid of FOUR widescreen 16:9 photographs touching with hard cuts at the exact horizontal and vertical midpoints. No gaps, no borders, no margins. No typography, no legible text, numbers, labels, graphics overlays, watermarks or UI anywhere. Each quadrant will be extracted as one game background. Gorgeous photorealistic live-action large format movie stills, tangible industrial sci-fi practical set, weathered ivory and graphite space hardware with streaks of orange, subtle cyan indicators, warm amber light pools against deep legible luminous green and indigo shadows, high detail, slight film grain, eye level cinematic photography. Location: inside a huge abandoned geodesic botanical glass dome on a distant moon Aster at night, magical lush verdant alien rainforest, wet ferns, orchids and vines reclaiming a few retro scientific instruments, pale moonbeams through mist, tiny firefly sparkles. Keep each interactive prop clearly visible, well separated and away from edges. No people.
Use beautiful nature photography. The creature here is a magnificent glowing golden luna moth with graceful long swallowtail hindwings, amber eyespots on translucent creamy gold wings, fuzzy white body and feathered antennae.
TOP LEFT: Establishing shot from outside, a mighty geodesic glass dome glowing with mysterious green light, full of dense forest, on the RIGHT at x=72% of image. A large pale planet hangs above it. Night sky stars, dark silhouetted mountain on left leaves space for title.
TOP RIGHT: Intimate close up shot of a single enormous pointed closed coral pink alien lily bud on a thick stem dripping with dew, very softly glowing at its seams among glossy dark green leaves. Centre of composition. Full round moon glowing through the canopy.
BOTTOM LEFT: Close cinematic wildlife shot. Just one beautiful golden luna moth sitting at the centre of a round industrial metal vent grille overgrown with vines and ferns, gently radiant wings wide. Dark background behind the grille.
BOTTOM RIGHT: A spectacular, joyful final reveal. Tight macro photograph filled with a gigantic fully open coral pink alien lily with many spreading petals, a mass of golden stamens. A radiant golden luna moth landing in its centre, wings open. A swirl of flecks of gold pollen in the air. Soft luminous rainforest beyond with many more glowing pink flowers opening.
```

### Lower garden

```text
Use case: photorealistic-natural. Create ONE full bleed 16:9 landscape atlas of cinematic film stills for an original point-and-click science fiction adventure, maximum detail. EXACT 2 by 2 grid of FOUR widescreen 16:9 photographs touching with hard cuts at the exact horizontal and vertical midpoints. No gaps, no borders, no margins. No typography, no legible text, numbers, labels, graphics overlays, watermarks or UI anywhere. Each quadrant will be extracted as one game background. Gorgeous photorealistic live-action large format movie stills, tangible industrial sci-fi practical set, weathered ivory and graphite space hardware with streaks of orange, subtle cyan indicators, warm amber light pools against deep legible luminous green and indigo shadows, high detail, slight film grain, eye level cinematic photography. Location: inside a huge abandoned geodesic botanical glass dome on a distant moon Aster at night, magical lush verdant alien rainforest, wet ferns, orchids and vines reclaiming a few retro scientific instruments, pale moonbeams through mist, tiny firefly sparkles. Keep each interactive prop clearly visible, well separated and away from edges. No people.
TOP LEFT: Entrance airlock to rainforest. Prominent bright orange metal equipment case on table in left foreground, a metal door with a large circular louvred metal vent with wheel in the CENTRE with a small glowing golden luna moth with spread wings resting near its top edge. A distinct old brass lantern on the right. Vines trailing across machinery.
TOP RIGHT: A lush fern-fringed pool in the foreground, wet giant round glossy lily pads on the left. On the RIGHT a prominent industrial irrigation sprayer mechanism, metal robotic arm extending over the pool with a brass shower head sprinkling fine droplets. Beautiful glowing shafts of light on mist.
BOTTOM LEFT: Wide view: two suspended rope footbridges diverge into the trees like a wide Y from one metal platform. Heavy forest mist in a deep chasm. A large physical wooden double direction signpost with two opposing ARROWS, no writing, centred on the fork in the path. Far right is a bright striped orange windsock. Deep forest view beyond.
BOTTOM RIGHT: Walkway of a futuristic forest arboretum. Many warm glowing golden glass lanterns on cables lead in a graceful arc from upper left to middle distance through the leaves. In the right foreground a prominent waist-high steel control box with chunky circuit breakers, a row of toggle switches. At left foreground a large coil of copper wire in a metal reel.
```

### Canopy

```text
Use case: photorealistic-natural. Create ONE full bleed 16:9 landscape atlas of cinematic film stills for an original point-and-click science fiction adventure, maximum detail. EXACT 2 by 2 grid of FOUR widescreen 16:9 photographs touching with hard cuts at the exact horizontal and vertical midpoints. No gaps, no borders, no margins. No typography, no legible text, numbers, labels, graphics overlays, watermarks or UI anywhere. Each quadrant will be extracted as one game background. Gorgeous photorealistic live-action large format movie stills, tangible industrial sci-fi practical set, weathered ivory and graphite space hardware with streaks of orange, subtle cyan indicators, warm amber light pools against deep legible luminous green and indigo shadows, high detail, slight film grain, eye level cinematic photography. Location: inside a huge abandoned geodesic botanical glass dome on a distant moon Aster at night, magical lush verdant alien rainforest, wet ferns, orchids and vines reclaiming a few retro scientific instruments, pale moonbeams through mist, tiny firefly sparkles. Keep each interactive prop clearly visible, well separated and away from edges. No people.
TOP LEFT: Inside a weathered botany research lab with tall pressure windows looking into dense jungle. A large scientific microscope with glowing sample slide in the left foreground at x=30%, three glass bell jars with beautifully coloured flowers under them in the right foreground.
TOP RIGHT: A signal station high in the tree canopy. At x=64% a very distinct metal industrial signalling mast with different coloured glass signal lamps on a pole above railing. A large folded paper field guide with diagrams of moths on a low metal desk on the left. Shafts of moonlight and leaves behind.
BOTTOM LEFT: Two huge industrial circular ventilation fans side by side set in a vine-covered metal wall, warm light shining through radial grilles and shafts of mist. A prominent orange control lever on a pedestal in front at x=17%. Tree roots around the fans. Brighter inner garden glimpsed behind.
BOTTOM RIGHT: Dawn inside the giant glasshouse. A breathtaking giant closed coral pink lily bud at x=68%, growing out of the forest floor, dripping with dew and glowing at its seams among dark green foliage, lit from behind with warm shafts of dawn sunlight. At x=23% a low metal worktable with a prominent vintage brass mechanical stamping press with a lever, cream paper seed packets.
```

### Lower garden after solving

```text
Use case: precise-object-edit. Edit this EXACT 2x2 atlas of four photographs for a point-and-click game to show their solved state. Return one landscape 16:9 sheet with the SAME exact 2x2 grid of four edge-to-edge photos, cutting the sheet exactly at the midpoints both vertically and horizontally. Preserve camera position, perspective, props and SCALE in each individual quadrant, even small details. No text, numbers, symbols, seams, gaps, people, or borders. Realistic live-action film surface detail and rich colours. Add the same little glowing creamy yellow luna moth with two amber wing spots and two flowing tails in each panel, as in the original upper left scene. It has spread wings lit from within, bright against dark background, about 11% of that panel width so visible on small screens. Exactly ONE moth per scene, in the specified spot. It is an important clickable object. TOP LEFT: open the big circular louvred gate in the metal door, a clear open round passage into the magnificent lush moonlit fern jungle beyond. The orange toolbox lid is open with tools inside. The moth now flies INSIDE the room to the left of the opening, at about x=39%, y=36% in this panel. Remove the old moth above the vent.
TOP RIGHT: Sprayer turned off, droplets gone. The glowing gold moth now rests just above lily pads at x=34% y=55% of this frame. A few ripples in the still pool.
BOTTOM LEFT: Illuminate the edge rail of the RIGHT suspension bridge with a row of warm light bulbs going across into forest. A golden moth now hovers at x=74%, y=51% near the illuminated right bridge. Keep both arrows, sign and windsock fixed.
BOTTOM RIGHT: A row of beautiful little extra points of golden light leads down the path to the distant trees between the existing lights. The moth now hovers in the middle of the path near x=54%, y=55%. All three switches flipped up.
```

### Canopy after solving

```text
Use case: precise-object-edit. Edit this EXACT 2x2 atlas of four photographs for a point-and-click game to show their solved state. Return one landscape 16:9 sheet with the SAME exact 2x2 grid of four edge-to-edge photos, cutting the sheet exactly at the midpoints both vertically and horizontally. Preserve camera position, perspective, props and SCALE in each individual quadrant, even small details. No text, numbers, symbols, seams, gaps, people, or borders. Realistic live-action film surface detail and rich colours. Add the same little glowing creamy yellow luna moth with two amber wing spots and two flowing tails in each panel, as in the original upper left scene. It has spread wings lit from within, bright against dark background, about 11% of that panel width so visible on small screens. Exactly ONE moth per scene, in the specified spot. It is an important clickable object. TOP LEFT: The microscope sample now shines bright warm gold, the moth sits with open wings at x=50% y=47% in the dark area between the microscope and glass jars, with a few tiny glints of gold dust.
TOP RIGHT: A BRIGHT GOLD light shines from the middle signal lamp with a strong golden halo. The other two lamps are unlit. The moth is in flight to the LEFT of that gold light, at x=46%, y=39%.
BOTTOM LEFT: The fan on the RIGHT has retracted completely, leaving an open round doorway with beautiful sunbeams casting through from the garden behind it. The left fan is unchanged. The glowing moth is framed by the open doorway on the right, at about x=75%, y=40%.
BOTTOM RIGHT: The original huge closed bud has burst into a spectacular fully open coral pink lily, nearly filling the right half of this scene. The moth sits on the near petal in the centre of the flower among golden stamens, at x=73%, y=39%. Leave the stamp press unchanged and in place.
```

</details>
