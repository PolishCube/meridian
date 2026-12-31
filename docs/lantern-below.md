# The Lantern Below

An unlisted one-room Meridian adventure about equal groups. Nia hears someone knocking on the window of a lighthouse thirty metres underwater. Tap the octopus to watch the signal. Use the lamp to send one flash per tap.

| The visitor | The reply |
| --- | --- |
| ![Ember at the window beside the unlit Fresnel lantern](../lantern-below/art/lantern.webp) | ![A golden lantern lights the moon jellies beyond the glass](../lantern-below/art/lantern-lit.webp) |

From `meridian/`, run `node tools/serve.cjs` and open [the room](http://127.0.0.1:8080/meridian/lantern-below/). The standalone **The Lantern Below.html** in the parent folder also includes a sliding comparison and the selected reference images. The story uses browser narration where available. Its save key is `meridian.lantern-below.v1`.

## Search and selection

I used the [reference finder](media.md#find-reference-images) to collect candidates, inspected each selected image at its returned local path, and chose these five. A separate local search for `kelp` helped compare the existing ocean palette. These are the searches for the images I supplied to the built-in image tool.

```sh
node tools/story.cjs refs lantern-below --frame lantern --query "bell" --local --limit 2 --json
node tools/story.cjs refs lantern-below --frame lantern --query "Fresnel lighthouse lens" --limit 4 --json
node tools/story.cjs refs lantern-below --frame lantern --query "giant Pacific octopus" --limit 3 --json
node tools/story.cjs refs lantern-below --frame lantern-lit --query "moon jellies" --limit 3 --json
```

| Image | Detail | Source |
| --- | --- | --- |
| The Glass Sea · Dive Bell | The thick window rim, dark steel and small amber lights tie this room to the same underwater station. | [Two ballast tanks and the calf outside](../glass-sea/art/bell.webp) · Meridian |
| Fresnel lens | The stacked glass rings and brass supports give the lamp its shape, even before it lights up. | [Elizabeth Donkin Lighthouse Lens.jpg](https://commons.wikimedia.org/wiki/File:Elizabeth_Donkin_Lighthouse_Lens.jpg) · Martinvl · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Giant Pacific octopus | The folded skin above Ember’s eye and the horizontal pupil came from this close view. | [Enteroctopus dolfeini.jpg](https://commons.wikimedia.org/wiki/File:Enteroctopus_dolfeini.jpg) · NOAA/R. N. Lea · Public domain |
| Arm against glass | Two rows of pale suckers show where Ember’s arm makes contact with the window. | [Giant Pacific octopus in Ucluelet Aquarium.jpg](https://commons.wikimedia.org/wiki/File:Giant_Pacific_octopus_in_Ucluelet_Aquarium.jpg) · Kevstan · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Moon jelly | The translucent bell and four pink loops made the little parade outside the window recognisable. | [Moon jellyfish at Gota Sagher.JPG](https://commons.wikimedia.org/wiki/File:Moon_jellyfish_at_Gota_Sagher.JPG) · Alexander Vasenin · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |

The reference previews are resized WebP copies in the authoring folder. The game uses original generated artwork. All photographs retain their listed credits. Links lead to the originals and their terms.

## From the still to the puzzle

On the 800 × 440 stage the tapping arm ends near (328, 172) and the light sits near (660, 198). After generation I aligned the two clickable rectangles with the final picture. The game draws the tap marks separately so there are always exactly three groups of four. Reduced motion shows all twelve marks at once. The lantern turns on when the player gives the matching count.

The first prompt used the Dive Bell, Fresnel lens, arm close-up and whole octopus in that order. For the second I supplied the unlit room first and the moon jelly second. The cover used the unlit room alone. I staged the three images with `node tools/story.cjs media lantern-below --stage`, checked the framing and installed them with `--apply`. The [cover](../lantern-below/cover.webp) is 640 × 1280 and both room states are 820 × 451.

## Built-in image tool prompts

### Lantern room

```text
Use case: style-transfer with photographic detail references. Produce the actual widescreen background art for one playable room in an original adventure called The Lantern Below.
Meridian game art for “The Lantern Below”. Cinematic live-action science fiction on location. Tangible worn equipment, natural light, clear silhouettes and legible midtones. No lettering, numbers, logos, diagrams, controls over the picture or watermarks. An underwater lighthouse on Aster. Cold shafts of turquoise above black rocks, warm brass and salt-worn charcoal steel.
One full-bleed landscape 20:11 adventure still. Keep targets separate with space for the player to tap.
Inside the observation gallery, Ember curls one arm against the broad window on the left. A dark brass Fresnel lantern stands on the right. Leave open blue water between them. Interactive objects measured from the top left. Lantern centred at 76% across, 48% down (about 23% wide by 62% high). Ember centred at 26% across, 47% down (about 31% wide by 44% high).

Transfer the visual language of reference 1 (our dive bell game still) to an entirely different, bigger and more beautiful room. Use its believable heavy curved blackened metal, bolted pressure glazing, contrast of warm work lights with cool blue ocean, and cinematic photographic detail. REMOVE the tanks, toolbox and whale. The other images are factual detail references only. Reference 2 is the construction of a Fresnel beacon. Reference 3 is for the paired pale suckers pressed naturally against glass. Reference 4 is for the mantle texture and horizontal slit pupil of a real Pacific octopus.

The view is from inside a dry subsea lighthouse. Compose a striking luminous, inviting, near-photorealistic film still. Straight-on, at eye level. One enormous wide horizontal capsule-shaped panoramic observation window with a very deep layered rounded rim of iron fills the left two thirds, from near the top down to a ribbed metal window sill at 82% height. Outside, angled shafts of moonlight pierce rich deep peacock blue and teal water behind a dark distant underwater canyon, a few soft fronds of ochre kelp at the edges. Sparse tiny flecks of suspended plankton. LEAVE THE DEEP BLUE WATER IN THE CENTRE quiet and open.
On the far side of that glass, fully underwater on the LEFT THIRD, a single wild, richly vermilion and burnished copper Pacific octopus comes right up close to the window. The eye is clearly visible, softly rimlit, alert and curious, turned toward the lantern. Remarkably tactile skin. Eight naturally tapering arms, mostly overlapping or trailed out of sight to the left. One especially beautiful arm arcs up towards centre in a loose curl, two orderly rows of little ivory suckers pressing onto the outside of the window, as if gently tapping. Keep the entire animal strictly BEHIND the thick glass. Make it charismatic through pose, never a cartoon.
On the RIGHT, in the dry room, one full imposing brass-caged lighthouse lantern stands on a short fluted metal pedestal, a jewel of vintage optical engineering. Show the entire elegant round Fresnel optic of reference 2 with broad, precise layered prismatic rings of thick clear slightly aquamarine glass giving delicate refracted blue glints. Aged honey-brass ribs, turned warm metal cap, cable connections beneath. This main lantern is OFF, dark in the centre, ready to be switched on. Thin reflected amber accents from a couple of tiny dim practical lamps in the ceiling and right hand kick plate. A little worn nonslip deck at the bottom. Keep uncluttered, sophisticated, razor sharp at both subjects, magical but utterly tangible. One SINGLE uninterrupted cinematic landscape 16:9 full bleed image. No jellyfish yet, no humans, no whale, no fish, no writing, no digits or graphic elements, no captions or interface whatsoever.
```

### After the signal

```text
Use case: precise-object-edit. Edit IMAGE 1 only, the finished wide game background. Make the matching second frame a heartbeat later, keeping the photograph registered as closely as possible. Exactly the same full 16:9 landscape, original resolution, focal length, camera, curved frame, deck and bolt pattern, kelp, blue water, entire octopus with its eye and arm in PRECISELY the same spot, same glass lens size and position. NO reframing. IMAGE 2 is only a biological reference for the anatomy and translucence of a moon jelly. Do not use its composition.
Make only these two interconnected changes:
1. Light the existing Fresnel lantern at the right. Make the light source visible within the lens as a luminous soft warm honey-gold heart, with rich gold bands refracting in the prismatic glass. Preserve all brass uprights and fine edges. A gentle pool of warm light on the existing floor, a subtle glint on the octopus. Avoid blown out white glare or a beam over the picture.
2. Outside the observation glass in the previously empty blue water between the octopus and right side of window, reveal a wondrous small procession of wild moon jellyfish suspended in that light. The lead jellyfish, about 13 percent of the entire frame in diameter, just beyond and to the RIGHT of the curled arm tip, seen three quarters from below and tilted, refined luminous translucent saucer bell with a pearl rim, fine radial filaments and four pale lilac horseshoe loops like image 2. A handful of smaller ones drifting diagonally around it at varied depths, some edge on, receding into the blue. They catch pink opal and faint golden highlights from the beacon, translucent and delicate. A magical visual reward. Allow generous dark blue water between the jellies, keep the cold oceanic light. The jellies only exist OUTSIDE the room BEHIND the glass. Do not cover or change the octopus or its arm.
Keep the same gorgeous cinematic live action realism. One full bleed landscape still. No humans, no writing, labels, UI, dividers or border.
```

### Portrait cover

```text
Use case: style-transfer, character continuity. Meridian game art for “The Lantern Below”. Cinematic live-action science fiction on location. Tangible worn equipment, natural light, clear silhouettes and legible midtones. No lettering, numbers, logos, diagrams, controls over the picture or watermarks. An underwater lighthouse on Aster. Cold shafts of turquoise above black rocks, warm brass and salt-worn charcoal steel.
A single full-bleed vertical 1:2 cover. Keep the main subject in the upper two thirds and the lower quarter dark for the menu.
Portrait of Ember, a red Pacific octopus behind thick observation glass, with a glint of lantern light in her eye.
Reference 1 shows the world and the unique animal. Make a new portrait shot of this exact living octopus called Ember, with the same warm copper-red bumpy skin, horizontal pupil, large amber iris with an alert glint, and elegant ivory suckers on curling arms. For a child's maritime mystery. Camera is in the dry room right up against the porthole. Ember is underwater, just on the other side of the pressure window, leaning in to look at us. Compose a charismatic eye-level portrait in the middle of the frame with a single arm tip curling up at the right as if she were going to knock. In the distance behind the octopus, bright turquoise moonlight shafts through blue water, distant kelp silhouettes and marine snow. A warm golden reflection in her eye. Frame only the very bottom with the shadowy arch of a bolted bronze sill, no artificial border. Cinematic live action, gorgeous realism, emotional but no cartoon expression. Keep the centre of interest safe within the middle 70 percent of the width. One very tall 1:2 vertical game cover, edge to edge. Bottom quarter dark and simple for the title added separately by our interface. No typography, no writing or marks, no UI, no human, no jellyfish.
```
