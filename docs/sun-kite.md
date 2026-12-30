# The Sun Kite

Kit has ten minutes of playtime and a question. Can he outrun his shadow? The schoolyard stays dark all winter, so Nia and Pip head up the ridge to repair a flying mirror.

[Open The Sun Kite on the local server](http://127.0.0.1:8080/meridian/sun-kite/) or choose **The Sun Kite** in Meridian.

![The wheel and spanner case overlooking Aster](../sun-kite/art/ridge.webp)

## Grade 7 circles

The puzzles are original. The route follows the skills in Khan Academy’s [circle measurements](https://www.khanacademy.org/math/geometry/basic-geometry/circum_area_circles/e/area_of_a_circle) and [shaded area challenges](https://www.khanacademy.org/math/grade-7-math-cambridge/xffb7c9f797a6b534%3Aarea-perimeter/xffb7c9f797a6b534%3Aarea-of-circle-and-circumference/e/shaded_areas). Unrolling a rim illustrates [why circumference is proportional to diameter](https://en.khanacademy.org/math/7th-grade-illustrative-math/unit-3-measuring-circles/lesson-3-exploring-circumference/a/radius-diameter-circumference). The foil experiment explores [how rearranging circular slices explains the area formula](https://www.khanacademy.org/math/7th-grade-illustrative-math/unit-3-measuring-circles/lesson-8-relating-area-to-circumference/a/area-of-a-circle).

Use **Look** to inspect an object or choose the gold marker. Switch views under the drawing to explore each measurement. Use **Calculator** for arithmetic and **Use result** to copy the number into the answer box. Enter decimals using 3.14 for π, or tap **π** after a coefficient when offered. Units are already shown. **Ask Pip** gives a first hint. **Show steps** works through the same problem one step at a time.

| Site | What to try |
| --- | --- |
| Ridge Station | Compare the centre, radius, diameter and rim of a pulley. |
| Cable House | Unroll the drum’s circumference and compare it with three diameters. |
| Cliff Tram | Use the distance per wheel turn to find how many turns reach the stop. |
| Wind Tower | Work back from circumference to diameter and radius. |
| Mirror Loft | Find area from diameter. Compare 8 and 32 slices of the mirror. |
| Launch Arch | Measure [a semicircular arc](https://www.khanacademy.org/math/cc-seventh-grade-math/cc-7th-geometry/cc-7th-area-circumference/e/circumference-of-parts-of-circles), then include the diameter to close the outline. |
| Sail Bench | Calculate the area of one quarter of the sail. |
| Hub Workshop | Subtract a circular hole from a larger disc. |
| Signal Room | Find a lens’s circumference from its area. |
| Flight Deck | Turn the schoolyard’s circumference into a sunlit area. |

The **Map** opens two paths after the loft. Finish the arch and sail in either order. Both are needed to balance the kite. Revisit a completed site to practise without changing the main save. The **Notebook** records clues and workings. Its slider lets you double a circle’s radius and see how the area changes.

## Implementation and checks

- The independent browser save is `meridian.sun-kite.v1`. It remembers partial answers, including which part of the arch you reached.
- The game uses Meridian's crew portraits and the colony's sound effects. **Listen** plays offline recordings of the dialogue, questions, hints and worked examples. An installed English voice reads additional feedback offline.
- Run `node tests/kite.cjs` for the WebKit playthrough. Add `--chrome` for offline play, the early reel pickup and the alternate route. Screenshots go under `tests/bin/`.

## Art

The built-in image generation tool made the [portrait cover](../sun-kite/cover.webp) and three four-scene sheets. The individual scenes in [sun-kite/art](../sun-kite/art/) were cropped at the panel boundaries and exported as WebP. The maths diagrams are drawn separately in SVG.

<details>
<summary>Valley, Ridge Station, Cable House and Cliff Tram</summary>

```text
Use case: stylized-concept. A single 16:9 LANDSCAPE production art atlas for an original cinematic hard sci-fi point-and-click adventure, high resolution. Precisely TWO ROWS by TWO COLUMNS, four different panoramic photographs, each occupies one full quarter. Hard cuts exactly at the middle both ways, panels must touch, absolutely NO spacing, lines, frames, captions, text, letters, numbers, logos, people or UI. Each panel is its OWN full-bleed 16:9 film still, legible at thumbnail size. Tangible near-future machinery in a lived-in mountain research station on the moon Aster. Breathtaking violet alpine twilight, peach sunlight on bands of cloud in a deep canyon, tall layered dark vertical rocks with snow on their tips, distant pale lavender crescent planet, tiny industrial amber lights, weathered off-white enamel steel, red-orange paint, copper wire, cold blue-grey shadows. Expensive 35mm adventure movie stills, crisp photographic detail, very natural anamorphic lighting, rich atmospheric perspective, grounded practical set design. Distinct simple focal objects. TOP LEFT: a cinematic establishing landscape, an aerial panorama along a very deep steep shadowed canyon. Far below, a tiny settlement of white lit classroom domes beside a little circular empty courtyard in the deep cool purple shadow of towering cliffs. Peach dawn light on the top of the cliffs and sky, a huge pale crescent planet to the upper right. TOP RIGHT: eye level, on an outside steel boarding platform at the edge of a cliff. At centre frame a very clear large upright industrial pulley wheel with six steel spokes, orange hub, suspended thick cable running over its top. On the deck in the left foreground an obvious bright orange closed toolbox. To the right a red and white wind sock. View of mountains behind. BOTTOM LEFT: close up inside a cozy cable workshop with a big back window onto the misty purple peaks. Centre a massive horizontal copper cable winch drum with two thick circular steel flanges, cable threaded towards the left. At the right an old brass analog gauge on the worktop. BOTTOM RIGHT: on a high narrow rail bridge over the sea of clouds, three quarter view of a small RED retro mountain maintenance rail trolley with glass cabin, black wheels on rails, parked on the track. A bright round headlamp, windscreen partly frosted, panoramic cliffs bathed in soft dawn light. Rails lead to the upper right.
```

</details>

<details>
<summary>Wind Tower, Mirror Loft, Launch Arch and Sail Bench</summary>

```text
Use case: stylized-concept. A single 16:9 LANDSCAPE production art atlas for an original cinematic hard sci-fi point-and-click adventure, high resolution. Precisely TWO ROWS by TWO COLUMNS, four different panoramic photographs, each occupies one full quarter. Hard cuts exactly at the middle both ways, panels must touch, absolutely NO spacing, lines, frames, captions, text, letters, numbers, logos, people or UI. Each panel is its OWN full-bleed 16:9 film still, legible at thumbnail size. Tangible near-future machinery in a lived-in mountain research station on the moon Aster. Breathtaking violet alpine twilight, peach sunlight on bands of cloud in a deep canyon, tall layered dark vertical rocks with snow on their tips, distant pale lavender crescent planet, tiny industrial amber lights, weathered off-white enamel steel, red-orange paint, copper wire, cold blue-grey shadows. Expensive 35mm adventure movie stills, crisp photographic detail, very natural anamorphic lighting, rich atmospheric perspective, grounded practical set design. Distinct simple focal objects. TOP LEFT: extreme altitude on an outside weather tower with railings, a round white wind sensor hoop mounted upright in the dead centre on a sturdy steel pillar, with tiny instruments around its rim, distant clouds seen through the empty ring. A red and white windsock on the left. TOP RIGHT: inside a vast hangar loft with imposing high windows high in the mountains. In the middle, a very large round smooth disc of gold reflective foil stretched perfectly flat on a round industrial cutting table, seen obliquely from above. To the left a small bright orange tool case. To the right rolls of gold foil. BOTTOM LEFT: exterior high on the ridge, slightly low angle, a huge and simple precise SEMICIRCULAR arched gantry, a half circle of off-white metal bolted to a flat loading deck with a straight rail along the base. Standing alone framing the peach sky and purple peaks. A red beacon on a pole on right. BOTTOM RIGHT: closeup of an old sail maker's workbench, warm task lights inside the station, loose orange silk, a beautiful large golden translucent fan-shaped fabric kite panel stretched over ribs, lying flat on a wooden table. On the left a battered sewing machine. On the right red spools of thread. An intimate feeling of craftsmanship.
```

</details>

<details>
<summary>Hub Workshop, Signal Room, Flight Deck and the schoolyard</summary>

```text
Use case: stylized-concept. A single 16:9 LANDSCAPE production art atlas for an original cinematic hard sci-fi point-and-click adventure, high resolution. Precisely TWO ROWS by TWO COLUMNS, four different panoramic photographs, each occupies one full quarter. Hard cuts exactly at the middle both ways, panels must touch, absolutely NO spacing, lines, frames, captions, text, letters, numbers, logos, people or UI. Each panel is its OWN full-bleed 16:9 film still, legible at thumbnail size. Tangible near-future machinery in a lived-in mountain research station on the moon Aster. Breathtaking violet alpine twilight, peach sunlight on bands of cloud in a deep canyon, tall layered dark vertical rocks with snow on their tips, distant pale lavender crescent planet, tiny industrial amber lights, weathered off-white enamel steel, red-orange paint, copper wire, cold blue-grey shadows. Expensive 35mm adventure movie stills, crisp photographic detail, very natural anamorphic lighting, rich atmospheric perspective, grounded practical set design. Distinct simple focal objects. The sun kite is a huge flying ROUND golden disc of translucent gold and mirrored copper fabric stretched across radial black carbon-fibre ribs, like the sun, with a small dark central hub, two long vermilion silk tails. TOP LEFT: a view from above a factory floor, centre frame a single large golden circular ring of reflective film laid horizontally on a dark metal workbench. A precise open black circular hole at its centre about one third the outer diameter. Some tools to left, tiny orange industrial clamps, cool shadows. TOP RIGHT: inside a cliffside optical observatory, CLOSE-UP of a beautiful mounted brass searchlight with large round glass Fresnel lens seen from front glowing soft white at centre. Wooden clock to the left, windows overlook distant lavender cliffs, dramatic glancing light. BOTTOM LEFT: thrilling wide shot of a windswept metal launch deck high above the clouds, at centre ONE enormous round golden sun kite tilted nearly upright on a cradle ready to fly. Red silk tails blowing out to the right, winch cable attached. Warm sun peeping over the far mountains, golden foils reflecting, strong sky silhouette. BOTTOM RIGHT: far below in the shadowy blue canyon settlement, for the emotional finale. A beautiful shaft of golden sunlight descending diagonally through the cool mist from upper right lighting up one bright round patch on the flat paved ground of a tiny outdoor school playground framed by futuristic glass domed buildings and dark cliffs. A little child's red tricycle stands alone in the centre of the golden light casting an exceptionally long distinct dramatic shadow towards the camera. Warm and hopeful. No people.
```

</details>

<details>
<summary>Cover</summary>

```text
Use case: stylized-concept. Single vertical 1:2 portrait cover photograph without lettering for an original cinematic science fiction adventure. A breathtaking view high over an ocean of soft peach clouds in the mountains of a distant moon at first light. Main subject centred in the upper middle at 40 percent height, filling about 75% of the WIDTH: a giant airborne ROUND golden sun kite, a beautiful precisely circular flying sail of luminous foil and translucent yellow-gold silk with many thin dark radial carbon-fibre ribs like a sunburst, dark small hub, thin bridle threads, vermilion rim. Tilted just a little and backlit, the kite floats alone high in the blue-violet dawn sky like a sun, two very long vivid vermilion silk streamers attached to its lower edge snake down in the wind in an elegant S curve, a fine tether descends to a tiny rocky cliff outpost. Pale lavender crescent planet and a few stars in the upper right. Tall rugged layered purple mountain peaks frame the cloud inversion at the bottom. Dark foreground cliff silhouettes in the lower quarter. Exquisite tactile detail on the sail, transporting, striking simple centred graphic silhouette, believable, cinematic 35mm film still, crisp natural lens flare and warm golden light through the fabric, rich shadows. No people, no writing, no titles, no graphic overlays, no borders or watermark, no split screens.
```

</details>
