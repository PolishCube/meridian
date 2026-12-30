# The Sky Post

A bicycle bell rings above Aster. Ruby, the school’s missing mail airship, is still carrying the letters the children wrote seven years ago. Help Nia, Rae and Pip bring her down.

## How to play

Open **The Sky Post** on the story menu. Use the orange case to get a radio coil, fit it to the radio, then find every signal the receiver should accept.

Move a dot by tapping or dragging on the number line. The **−** and **+** buttons and the left and right arrow keys also move it. Choose a comparison sign. A solid dot includes the boundary and an open dot leaves it out. Shade left for smaller values or right for larger ones. When there are two dots, the shaded part between them must satisfy both limits.

**Test a value** lets you check the original rule against your line without changing it. Try 5.5 at the hangar. Would the launch lever unlock? Does the line you drew agree?

Use **Ask Pip** for a hint or **Show me the steps** for a worked example. Return to a solved site on the **Map** to practise. **Notebook** keeps discoveries, solutions and Nia's reply. The browser saves this story separately under `meridian.sky-post.v1`. The dialogue, puzzles, hints and all three replies have offline recordings. For feedback that depends on your answer, offline listening uses an installed English voice.

## What the puzzles teach

| Site | Idea |
| --- | --- |
| Signal Tower | Translate “at least” into an inclusive lower limit. |
| Hangar | Represent a strict upper limit and check a value between ticks. |
| Flight Deck | Subtract the same amount from both sides. |
| Engine Room | Divide by a positive number and keep the comparison sign. |
| Winch Bay | Undo addition and multiplication in two steps. |
| Sky Bridge | Reverse the sign when dividing by a negative number. |
| Mail Room | Locate a negative boundary and distinguish it from a negative divisor. |
| Ruby’s Helm | Apply two limits at once, with one endpoint included. |

## Verification

Run `node tests/sky-post.cjs` for the maths checks and a WebKit playthrough. Add `--chrome` to test Chrome offline after the first visit to the menu. The tests check all selectable endpoint and sign combinations against independent answers and sample the original expressions at half steps. Screenshots are in `tests/bin/sky-post/`.

## Artwork and prompts

ChatGPT’s built-in image generator created the cover and three sheets. The cover is saved as [sky-post/cover.webp](../sky-post/cover.webp) at 640 × 1280. Each 1672 × 941 sheet supplies four 820 × 451 stills, inset 8 pixels from the left and 10 from the top of each 836 × 470 quadrant. The files in [sky-post/art/](../sky-post/art/) use WebP quality 92. The interactive controls and number lines are drawn separately by the game.

### Cover

```text
Use case: stylized-concept. Cover image for "The Sky Post", an original cinematic science fiction adventure. Single tall vertical 1:2 poster, edge to edge photograph, no lettering of any kind. A magnificent lone crimson red and ivory mail airship, a small retro-futurist unmanned zeppelin with a ribbed scarlet envelope, twin narrow ivory stripes, a graphite metal gondola with glowing gold cabin windows, and small white stabiliser fins at the tail. Very distinct silhouette three quarter view looking up at it, flying diagonally toward us, nose upwards to the right. Place this whole airship across the central 78% of the width of the poster centred 37% down from top. Vast tumbling plum-purple thunderclouds rimmed with luminous peach-gold light, a tiny fork of distant lightning to the left, pale crescent planet and pinprick stars above it. Layered spires of near-black volcanic rock emerging through the clouds far below. Keep bottom third much darker violet for title to be added later. Beautiful sense of wonder and discovery. Rich reds, violets and gold contrasting in glowing atmosphere. Photoreal, premium live action epic science fiction film shot with a large format camera, real natural weather, tactile materials, subtle film grain. No humans, no ground buildings, no logos, no symbols, no borders and absolutely NO TEXT or typography or graphic design elements.
```

### Launch

[clouds.webp](../sky-post/art/clouds.webp) · [tower.webp](../sky-post/art/tower.webp) · [hangar.webp](../sky-post/art/hangar.webp) · [cockpit.webp](../sky-post/art/cockpit.webp)

```text
Use case: stylized-concept. Create ONE 16:9 landscape production asset for The Sky Post, an original cinematic sci-fi point-and-click game. It is a 2 x 2 environment atlas. EXACTLY FOUR equally sized separate wide 16:9 full bleed live-action photographs meeting with hard cuts at the exact vertical and horizontal midlines. Absolutely no frames or gutters or lines between images. No writing, letters, logos, labels, numbers or UI anywhere. Maximum definition, 2048 x 1152 or larger. Like a beautiful large format science fiction movie shot on location. Worn aerospace engineering, pale enamel metal, dark graphite mechanical details, glass, oxblood red trim and warm practical lights. On a moon high above a purple cloud sea, remote jagged mountain spires, enormous mauve storm clouds edged with apricot sunlight. Fine analog grain, rich contrast, clear light and shade, uncluttered readable silhouettes and real depth. No cartoons, paintings, steampunk, or game HUD. Each frame has its own distinct and strong composition.
Top left: exterior establishing panorama, starry purple sky and fine pale crescent planet, solitary beautiful little bright crimson airship in a sunlit break between storm clouds. Classic sleek zeppelin, ribbed red envelope with narrow ivory bands, short white tail fins, warm lit gondola. High above a mountain colony of distant illuminated glass domes. Airship right of centre, dark empty left sky.
Top right: inside a clifftop radio tower, looking out through huge windows over the purple cloud sea to a large white metal satellite dish at left. Centre-right in the foreground a big retro analogue radio receiver with small luminous mint waveform display and dials. Very distinct bright orange closed plastic tool case at lower LEFT. No people.
Bottom left: a rescue plane hangar open to glowing orange and lavender clouds, a squat sleek white rescue shuttle with short swept wings and orange detailing parked at left centre, facing us. Close to camera at right a tall red takeoff lever on a metal stand. A striped windsock in the background. No people.
Bottom right: view from the pilot seat in the small shuttle, soaring over clouds, dark graphite canopy arch and orange dashboard lights. Big chunky control yoke near bottom centre. A folded pale paper map to the right on the dash. A tiny red zeppelin in the distance. No people.
```

### Flight

[fans.webp](../sky-post/art/fans.webp) · [winch.webp](../sky-post/art/winch.webp) · [bridge.webp](../sky-post/art/bridge.webp) · [vault.webp](../sky-post/art/vault.webp)

```text
Use case: stylized-concept. Create ONE 16:9 landscape production asset for The Sky Post, an original cinematic sci-fi point-and-click game. It is a 2 x 2 environment atlas. EXACTLY FOUR equally sized separate wide 16:9 full bleed live-action photographs meeting with hard cuts at the exact vertical and horizontal midlines. Absolutely no frames or gutters or lines between images. No writing, letters, logos, labels, numbers or UI anywhere. Maximum definition, 2048 x 1152 or larger. Like a beautiful large format science fiction movie shot on location. Worn aerospace engineering, pale enamel metal, dark graphite mechanical details, glass, oxblood red trim and warm practical lights. On a moon high above a purple cloud sea, remote jagged mountain spires, enormous mauve storm clouds edged with apricot sunlight. Fine analog grain, rich contrast, clear light and shade, uncluttered readable silhouettes and real depth. No cartoons, paintings, steampunk, or game HUD. Each frame has its own distinct and strong composition.
Top left: rescue shuttle engine room. A row of three chunky circular ducted fan housings with broad metal vanes set into the right hand wall, warm backlight through slats and a central power panel. Porthole looking out at sky on left. Bright orange toolbox on the left foreground deck. No people.
Top right: view inside the rescue shuttle's rear bay. Huge industrial cable drum with silver steel cable, yellow hook, and a red control wheel in foreground at left centre. Open rectangular loading hatch to the right reveals gorgeous storm clouds and a small sliver of a red zeppelin outside. No people.
Bottom left: a close-up view across a gap in mid air, from inside an orange-trimmed white rescue shuttle towards the little weathered gondola of a big crimson airship floating in clouds, showing the ribbed red underside of the blimp overhead. A rescue cable stretches from us to its closed oval hatch at right. A pair of hefty red clamp controls at bottom left, and red painted steel steps. No people.
Bottom right: INSIDE old airborne mail sorting room. A round porthole in the wall on the right, peach sunlight. Against a wall at left, frosted steel safe with a single large red wheel on its door, a small illuminated amber temperature gauge and icy wisps of mist. Pigeonholes filled with stacked letters and canvas postbags on the right. No people.
```

### Return

[letters.webp](../sky-post/art/letters.webp) · [helm.webp](../sky-post/art/helm.webp) · [open.webp](../sky-post/art/open.webp) · [orchard.webp](../sky-post/art/orchard.webp)

```text
Use case: stylized-concept. Create ONE 16:9 landscape production asset for The Sky Post, an original cinematic sci-fi point-and-click game. It is a 2 x 2 environment atlas. EXACTLY FOUR equally sized separate wide 16:9 full bleed live-action photographs meeting with hard cuts at the exact vertical and horizontal midlines. Absolutely no frames or gutters or lines between images. No writing, letters, logos, labels, numbers or UI anywhere. Maximum definition, 2048 x 1152 or larger. Like a beautiful large format science fiction movie shot on location. Worn aerospace engineering, pale enamel metal, dark graphite mechanical details, glass, oxblood red trim and warm practical lights. On a moon high above a purple cloud sea, remote jagged mountain spires, enormous mauve storm clouds edged with apricot sunlight. Fine analog grain, rich contrast, clear light and shade, uncluttered readable silhouettes and real depth. No cartoons, paintings, steampunk, or game HUD. Each frame has its own distinct and strong composition.
Top left: intimate flashback. Cherished bundle of old cream envelopes tied with thin red string, one decorated with a child's simple drawing of a yellow pear and two green leaves, on the dark wood of an old school desk. A chewed pencil, tiny brass bell to one side. Warm strong sunlight. Cinematic macro shot. No people. No handwriting or marks besides the little drawing.
Top right: final descent, pilot's view from INSIDE a vintage mail zeppelin gondola in flight, looking through its wide art deco front windscreen with curved metal frames, elegant brass instrument dials. A distinct big brass ship's steering wheel at right foreground. Outside a row of golden illuminated landing lights on a ridge leading to a futuristic glass dome school colony among the purple rocks emerging through the clouds in a glorious golden sunrise at left. No people.
Bottom left: Inside the mail sorting room, the heavy steel safe on the left with a red wheel on its door now stands OPEN, filled with beautifully illuminated bundles of envelopes tied with red string, a little brass bell and a child's tiny folded paper aeroplane on top. Pigeonholes and mail bags at right. Golden rays of light from round porthole at right. No people, no text.
Bottom right: emotional end shot. A teenage girl with tawny brown skin, wavy dark hair in two long dark braids in a mustard yellow hooded parka, seen from behind seated beneath a gnarled pear tree in white blossom on a ridge, holding a sheet of cream paper, next to her smiling grandfather with silvery cropped hair in a navy coat, also seen from behind. They look out at an enormous bright red zeppelin with twin narrow ivory bands around the envelope, short white tail fins and a tiny gondola, moored at the school glass domes at left. Golden morning light. No lettering.
```
