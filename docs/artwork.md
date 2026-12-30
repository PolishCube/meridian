# Meridian artwork

The cinematic stills, portraits and props were generated with ChatGPT’s built-in image tool. Each sheet was split into frames and encoded as WebP. Paths below are relative to the repository root, in reading order, with the `.webp` extension omitted. Braces group frames in the same directory.

The orbital mark and background stars are SVG. The diagrams are rendered from puzzle data so they remain measurable and interactive.

See [The Forgotten Colony artwork](forgotten-colony.md) for the current cover, approach to Aster, Landing Pad, Greenhouse and Tram Stop. The original sheets below show how those locations first appeared.

See [The Glass Sea artwork](glass-sea.md) for the new cover, opening, ten locations and reunion. The earlier prompts below describe the original versions.

See [The Night Bloom artwork](night-bloom.md#artwork) for the moth cover, opening, ending and both views of all eight garden sites.

See [The Sun Kite artwork](sun-kite.md#art) for the flying mirror, the ridge trail and the first patch of sunlight in the schoolyard.

## Covers

See [The Sky Post artwork](sky-post.md#artwork-and-prompts) for Ruby’s cover and the twelve frames from Aster School to the mail airship and back.

`last-light/cover, forgotten-colony/cover, glass-sea/cover`

```text
Create a single cinematic key art TRIPTYCH for an original science fiction adventure anthology. Landscape 3:2 overall image as a single full bleed production asset. Exactly THREE side-by-side equal width vertical photographic strips, dividing at x=1/3 and 2/3, each strip is a tall 1:2 poster. Hard edge-to-edge cuts, no lines, absolutely NO TYPOGRAPHY, text, numerals, logos, frames or marks. Lush, sophisticated and very photorealistic like the finest large-format live action science fiction film captured on location, subtle analog grain, crisp focus, tangible surfaces, strong silhouettes. Distinct, adventurous, beautiful and emotionally stirring. Each poster has clear subject centred about 40% down from top, keep bottom 28% of each darker for text added later.
LEFT poster: A majestic highly detailed white long-range science vessel with clustered cylindrical engines, long modular industrial fuselage with stub wings and tiny amber running lights in orbit over an enormous curving cobalt-blue and white planet at sunrise. Close dramatic sweeping diagonal from engines lower left to prow upper right, warm sun glint at horizon. Detailed black starry sky above.
MIDDLE poster: rusty amber rocky exomoon desert landscape at sunset. A lone slender astronaut in dusty realistic white EVA suit with life support backpack, standing with back to camera on a dark ridge in the near foreground looking out at a beautiful isolated colony with glowing pressurised glass biodomes and tall antenna tower, against layered monumental ochre mountain cliffs. Huge pale crescent planet visible through amber sky.
RIGHT poster: Deep blue-teal underwater wildlife photograph of a majestic natural humpback whale calf with subtle luminous pale blue markings in graceful side view swimming upward under a cracked translucent ceiling of ice in the ocean. Raking shafts of light filter down from bright ice above. A few tiny glowing particles, deep navy darkness, rocky canyon below.
The three colour-graded photographs are completely separate. No design elements or gutters. Compose for premium cinematic story selection menu.
```

## Ship interiors

ChatGPT’s built-in image tool generated four sheets for The Last Light. A spacecraft interior by David Garrett inspired the segmented pressure windows, dark metal ribs and shafts of warm sunlight across the deck. The reference image stays outside the repository.

Each sheet measured 1672 × 941 pixels. Each quadrant was exported at 820 × 451, inset 8 pixels from the left and 10 from the top of each 836 × 470 cell, using WebP quality 92. The room coordinates in `last-light/story.js` use an 800 × 440 grid with the same aspect ratio. The countable displays in `last-light/instruments.css` stay independent of the artwork.

Each prompt started with this shared direction and continued with the matching sheet description.

```text
Use case: style-transfer. Create ONE high resolution 16:9 landscape game environment atlas, 2048x1152 or larger. EXACT 2 x 2 grid of FOUR wide realistic 16:9 renders that meet edge to edge at the midpoints with hard cuts. Equal sized quadrants. NO gutters, borders, labels or UI. Each individual view will be extracted as a background for a point-and-click adventure aboard the research vessel Meridian.
Image 1 is the art direction reference ONLY. Design original rooms in this very particular style. Match its cinematic weight, chunky near-black graphite and dark olive-grey metal, slightly worn satin steel, beautifully rounded, deeply recessed bevels, low coffered overhead plating with grilles, burnt-orange conduit runs integrated along the ceiling. Substantial horizontal capsule-shaped windows inset deep into the hull with thick multi-faceted gunmetal surrounds, dark inner mullions and polygonal segmented pressure glass just like the reference, a pale planet against black space visible through them. A strong low warm ivory light pours through the windows casting distinct oblong pools of light with dark rib shadows across the subtly reflective metal floor plates and grates. Gentle haze in the sunbeams, delicate dust motes, near black soft foreground occlusion in the corners. Sparse practical illuminated white keys. Muted and restrained, realistic atmospheric sci-fi environment photography, physically based AAA game render. Rich darks, very clear readable midtones and light glinting on the edges of the interactive objects. Use depth, perspective and wide-angle natural eye-level composition. No garish neon, cartoons, flat illustration, fantasy, lettering, logos, branding, watermarks, bottom bar or credits. Full-bleed image in every quadrant.
```

### Docking Bay

`last-light/art/{docking-bay-closed, docking-bay-unlocked, docking-bay, docking-bay-open}`

```text
Every quadrant is EXACTLY THE SAME docking bay and the SAME frozen camera and lighting. No people. Show the entire floor at the front, an industrial pressure door to the Lookout on the left and sunlight pouring in from a big framed horizontal window at upper right. On the LEFT at x=27%, y=43% is an imposing rounded blast hatch taking up about 35% of the width. The hatch has a flush circular protective cover of brushed steel over the central wheel hub. A very distinct red metal carry toolbox on the floor, lower left at x=14% y=82%. On the right beneath the window at x=59% y=43% a small built-in pale blue schematic display showing a fine line drawing of the wheel. At x=79% a narrow blank vertical metal counter plate. A second passage at the far right edge. Bold segmented window reflections across floor on right. Keep objects fixed for four game states. No writing anywhere.
TOP LEFT: Door CLOSED, round solid steel cover in place hiding the wheel, red toolbox SHUT.
TOP RIGHT: The identical closed door with cover in place. Only change, the red toolbox is OPEN with lid raised and tools inside.
BOTTOM LEFT: The same red toolbox open. Door still CLOSED, but the round protective cover is removed revealing a conspicuous large industrial deep red crank wheel with five spokes on the door.
BOTTOM RIGHT: The same open toolbox. Now the large LEFT blast door stands completely OPEN, we see a beautiful empty deep sunlit passage through it with receding ribbed windows reflecting on its deck. The rest of the scene stays the same.
```

### Crew and Med Bay

`last-light/art/{lookout, galley, med-bay, med-bay-empty}`

```text
TOP LEFT: The Lookout, a dramatic observation gallery directly inspired by the reference, looking diagonally along the room to create deep perspective. Broad segmented pod windows surround the viewer, a vast soft cream sunlit arc of a planet outside and one tiny pinprick of gold against the black starfield in the pane near x=75%. In the foreground on the left at x=18%, a large professional optical telescope on tripod angled toward the window. Standing in the centre x=53% an athletic young adult Black man with short tight curly black hair in a practical fitted navy flight suit seen from behind, facing out at that point of light, rim-lit with a warm edge. Exit hatch far right.
TOP RIGHT: The galley and emergency flight deck. Cups, stores and cooker on left. A prominent metal table with white playing cards scattered across it on the left foreground. At x=59% an adult Black woman pilot with tight curls in a bun, dark navy flight suit and headset, sitting in a pilot's chair seen from behind facing a console under a vast segmented window. Distinct black steering yoke to her right at x=79%, doorway just visible at extreme right. Slanting pools of gold daylight.
BOTTOM LEFT: Empty infirmary. First-aid bed with ivory pillow at left below a long ribbed pressure window casting the distinctive warm light. Centre wall built-in open illuminated medical cabinet with a few bottles and a very distinct L-shaped blue asthma inhaler standing prominently alone on middle shelf dead centre. Small black vitals monitor with cool pulse trace on right, passage far right.
BOTTOM RIGHT: EXACT same empty infirmary, identical camera, furniture and lighting as bottom left, with a SINGLE change, blue asthma inhaler has been taken, leaving the centre of the shelf empty. No people or duplicates of the inhaler in the bottom row.
```

### Workshop, radio, winch and contact

`last-light/art/{shield-workshop, signal-array, reactor-core, contact}`

```text
TOP LEFT: Empty battery workshop in a ship. At x=20% on the left is a substantial wall rack with exactly THREE broad rectangular empty heavy duty horizontal battery trays in a vertical stack. At centre a workshop bench with a small blue engineering schematic screen under a bright, low, ribbed hull window. At x=78% a tall vertical empty recessed metal equipment cabinet with dark blank face (reserve space for the digital battery display added later). No battery cells, no people. Door far right. Warm window patterns across workbench and metal floor.
TOP RIGHT: Signal Array, dramatic communications room with spectacular sweeping perspective down a long gallery of broad ribbed portholes exactly like the reference, showing the horizon arc of a pale planet in space. In the foreground under the window on the left a low console with small blue waveform monitor x=17%, main vintage physical shortwave radio transceiver with dials and headphones at x=47% centre, on the right a vertical dark blank rectangular receiver panel on pillar at x=79%. Passage at extreme right edge. No people.
BOTTOM LEFT: Reactor deck. Powerful cylindrical rescue WINCH with copper steel cable on a large horizontal spindle centred low at x=47%, industrial control panels sat on left x=16% and right x=75% both with physical switches and instruments. Wide view of the machinery bay, immense cylindrical reactor rising behind it, dark ribs and low-key cold blue reactor glow. Segmented windows along left wall cast beautiful warm light across machinery towards the right, exit at far right edge. No people.
BOTTOM RIGHT: Cinematic intimate film still, close over-the-shoulder from behind a young adult Black man, short tight curly hair in dark navy flight suit on the LEFT. He gently rests his left fingertips against a pane of a broad faceted pressure window. A single tiny, brilliant gold point of light beyond the glass on the RIGHT against dark stars, his reflection barely visible in the glass. Deeply moving moment. Warm sidelight outlines his face and fingers. Accurate natural hands.
```

### Coolant Lab and Cargo Hold

`last-light/art/{coolant-lab, coolant-lab-done, cargo-hold, cargo-hold-done}`

```text
No people in any frame. Each row is a locked camera before-and-after pair, keep it perfectly registered so the room remains stationary.
TOP LEFT: Coolant lab. Anchored at left (x=17%) a prominent industrial cobalt blue liquid pump with attached blue reservoir and braided hoses. At centre x=49% a valve control station with a small cyan flow diagram on a physical monitor under a broad segmented observation window. On the right at x=77% a tall clear cylindrical glass tank with luminous amber-orange liquid in a steel stand. A compact silver metal key case, CLOSED and distinctly crusted in white frost on the floor in front of the pump at lower left. Exit far right. Warm platinum sunlight breaks across the floor.
TOP RIGHT: EXACT SAME coolant lab and camera and equipment and colours. Now the key case on the floor lower left has thawed, case OPEN black interior with a small brass key. The monitor shows a green trace.
BOTTOM LEFT: Cargo hold. Very recognisable steel clipboard at x=11% on the left wall. In the middle x=47% a bank of tall individual gear lockers with narrow doors and small vents, ALL CLOSED. Orange hard rescue case on floor at bottom left x=12%. A small backlit map screen set into the metal on right x=76%, passage at the far right. Strong pools of crosshatched sunlight cast through a long segmented overhead or left-hand window.
BOTTOM RIGHT: EXACT SAME cargo hold and camera and equipment. Two adjacent central locker doors now OPEN revealing an empty dark compartment on left and a compact radio on the right, and the orange rescue case is OPEN at lower left with coiled steel rescue cable visible. No other changes.
```

## Orbit scenes

`last-light/art/orbit, forgotten-colony/art/orbit`

Only the lower row of this earlier sheet is still in use.

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. Aboard the Meridian, a lived-in scientific spaceship, gunmetal and off-white steel, dark navy details, scratched paint, tactile analogue switches, amber work lamps, intermittent blue spill from space. No people.
TOP LEFT: Spacious dim cargo hold interior, three sets of industrial grey lockers in centre, clipboard at left, backlit schematic map on right, emergency orange rescue pack on floor on lower left, open hatch at far right. Warm hanging lamps.
TOP RIGHT: High ceiling engine room interior with bright arc of blue reactor light behind a massive cylindrical rescue winch with copper wire wound around it central; on either side two bright engineering consoles with banks of analogue gauges, silver doorway far right.
BOTTOM LEFT: Exterior establishing shot of the Meridian in orbit. Large beautiful long white modular realistic spacecraft twin amber thrusters, layered industrial detailing and two stubby swept wings. Detailed weathered vessel is located in the RIGHT half of the shot, sunlight above, curved blue earth-like planet lower right. Empty black starry space on left for titles later.
BOTTOM RIGHT: Distant view of the same spacecraft on approach to a huge vivid orange rust-coloured rocky moon in space. Highlights on billowing dust storms across the moon below, tiny crescent satellite above, warm orange refracted sunlight just around horizon. Spacecraft and glowing planet both on right. Deep dark space with stars at left for titles later.
```

## Aster landing

`forgotten-colony/art/{landing, greenhouse, habitat, solar}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. On Aster, a dust-blown frontier research colony on an amber desert moon with russet sandstone cliffs, distant glinting domes, a ghostly pale planet in the sky, low golden light and long shadows. Weather-beaten off-white and dark steel, orange accents, realistic engineering. Distinct scenes. No people. TOP LEFT: View from waist height, outside. A large rectangular landing pad with tiny runway lights at its corners, metal dusty surface and faded markings dead center. A conspicuous large bright orange equipment case at lower left, landing control terminal at lower right. Atmospheric valley and distant habitats and towers under a bright dusty orange sky.
TOP RIGHT: Inside a translucent greenhouse, beautiful sunlight streaming through. Main subject a raised rectangular bed of dark soil with tiny green shoots in centre, green seedling tray at lower left, a round water meter at right.
BOTTOM LEFT: Inside a dusty abandoned living space. Large cream folding partition on rails in centre, orange metal case at lower left, small table with picture frames on right. Beds and portholes beyond.
BOTTOM RIGHT: Open-air solar farm. Large angled rectangular dark blue solar panel centered against sunlit desert hills. A triangular spare panel lying low on left. Battery level monitor in right foreground.
```

## Colony infrastructure

`forgotten-colony/art/{research, reservoir, depot, dome}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. On Aster, a dust-blown frontier research colony on an amber desert moon with russet sandstone cliffs, distant glinting domes, a ghostly pale planet in the sky, low golden light and long shadows. Weather-beaten off-white and dark steel, orange accents, realistic engineering. Distinct scenes. No people. TOP LEFT: Interior of a bright deserted research lab, glass views of rocky landscape. Center foreground an unfinished gridded floor of metal tiles, missing corner on right showing cables under floor. Orange tool case lower left, weather computer right.
TOP RIGHT: Exterior of a massive cylindrical steel water reservoir, at its bottom edge a big blue circular valve wheel fitted to a pipe in centre of scene. Coiled sealant roll at lower left, water pressure gauge on right.
BOTTOM LEFT: Supply depot. A metal freight elevator full of neatly stacked storage crates of the same size in center. Prominent orange equipment case at lower left and elevator buttons in foreground right.
BOTTOM RIGHT: Under an enormous transparent geodesic dome, a rectangular plot of dark fertile dirt prepared for an orchard in centre in gorgeous golden sunlight. Stack of bright metal fence rails on left, a child's paper drawing of fruit tree clipped to clipboard on right, dusty cliffs through glass.
```

## The school

`forgotten-colony/art/{relay, tram, lift, orchard}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. On Aster, a dust-blown frontier research colony on an amber desert moon with russet sandstone cliffs, distant glinting domes, a ghostly pale planet in the sky, low golden light and long shadows. Weather-beaten off-white and dark steel, orange accents, realistic engineering. Distinct scenes. No people. TOP LEFT: Outside field station with antenna and rocky canyon. Main subject dead centre a small but substantial orange and white six-wheeled autonomous Mars rover, with an articulated mast and a black sensor bar, coiled cable and whip antenna. Real scientific instrument. Toolbox at left, small radio console at right.
TOP RIGHT: At an outdoor tram stop. Central bright red old monorail tram with shut doors parked at the station, an orange spare parts case at lower left, display panel at right. Rust cliffs beyond.
BOTTOM LEFT: Industrial underground school lift station. Center is an old steel and glass lift with closed metal doors and a glowing old video intercom screen with no signal. Small pots with seedlings on left, school register on right. Concrete walls cast in soft light.
BOTTOM RIGHT: Emotional finale, in a beautiful vast, glass, geodesic dome looking out over the desert cliffs, a single large pear tree with bright green leaves freshly planted in an orchard plot at centre, catching the sunrise, hopeful and bright. Nearby tools on the ground.
```

## The descent

`glass-sea/art/{pier, bell, post, kelp}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. Beneath an arctic ice shelf on the moon Aster, dark rock and crystal ice. Rugged worn orange scientific research equipment. Cold teal underwater light with glowing shafts of bright cyan white among rich navy shadows, practical lights, cinematic suspended particulates. Wildlife photography of a juvenile humpback whale with delicately luminescent blue dots. No people. TOP LEFT: ABOVE the water. Moon Pier, a steel pier under starry sky and pale aurora between icebergs. Two tall unlit industrial lamps side by side at center of pier one blue glass one gold, orange equipment case on bottom left and small digital display on right. Glowing turquoise shapes visible in dark water through ice.
TOP RIGHT: Interior view inside a brass bathysphere dive bell. Two cylindrical ballast tanks with round gauges in center, circular porthole on left looking at the whale underwater, orange equipment case lower left.
BOTTOM LEFT: Submerged listening post on seabed with a large orange and white six-wheeled radio rover at center, with articulated camera mast with black sensor bar, dish antenna and copper wire spool. Underwater whale visible in distance on the left.
BOTTOM RIGHT: An underwater kelp forest with thick long golden-green kelp swaying in light shafts, curious calf peeking out at left. Two big industrial fan propellers in metal mesh cage housings in centre.
```

## The ice channel

`glass-sea/art/{mill, gate, chart, reef}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. Beneath an arctic ice shelf on the moon Aster, dark rock and crystal ice. Rugged worn orange scientific research equipment. Cold teal underwater light with glowing shafts of bright cyan white among rich navy shadows, practical lights, cinematic suspended particulates. Wildlife photography of a juvenile humpback whale with delicately luminescent blue dots. No people. TOP LEFT: Current mill, two large industrial orange tidal turbine rotors on top of each other in centre anchored to basalt underwater landscape. Small shoal of orange fish visible, cloth ribbon on right.
TOP RIGHT: Frost gate, huge round steel and brass mechanical gates covered by ice in the centre of an underwater ice canyon with heating pipes on sides. A small orange equipment case at lower left.
BOTTOM LEFT: Interior of a warm dry underwater chart room with bookshelves and huge windows looking out into sea. A glowing glass-topped map table with brass locks at centre, sketches and compass to right.
BOTTOM RIGHT: Mirror Reef. A pair of huge panels of mirror-finish glass in tall white crystal spires on seabed at centre reflecting many copies of the same swimming whale calf. Brilliant beams of light underwater, deep teal, disorienting reflections.
```

## The crossing

`glass-sea/art/{trench, crossing, calf, reunion}`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. Beneath an arctic ice shelf on the moon Aster, dark rock and crystal ice. Rugged worn orange scientific research equipment. Cold teal underwater light with glowing shafts of bright cyan white among rich navy shadows, practical lights, cinematic suspended particulates. Wildlife photography of a juvenile humpback whale with delicately luminescent blue dots. No people. TOP LEFT: Echo Trench. An underwater abyss dropping down and away. A central scientific sonar device with large round emerald glowing radar console, antennae, sensors. A pearly shell on a rock on right. Whale swimming very far in the distance.
TOP RIGHT: Star Crossing. A cinematic underwater vista, constellation of a thousand tiny blue bioluminescent organisms underneath the ice sky with ring of daylight. Small solitary golden mechanical beacon in center of scene. A large humpback whale on one side, a distant calf on the other.
BOTTOM LEFT: Cinematic wildlife portrait hero shot. A single lifelike graceful young humpback whale calf, right of centre, illuminated by strong light shafts, swims just under a layer of translucent faceted ice. Beautiful white markings, deep ocean blue with silvery luminous plankton. Left dark water.
BOTTOM RIGHT: A mother and calf humpback whale touching noses as they swim together beneath a beautiful sunlit opening in the blue ocean ice. Emotive animal photo, close up finale, luminous dots and shafts of white light, ribbon of kelp across the mother's back.
```

## Crew and drones

`shared/art/{pip, lumen, tess, mike, rae, vega, nia, case, fuse}`

```text
Production art for an original cinematic science fiction adventure. A SQUARE contact sheet. Precisely 3 rows by 3 columns of equal square panels, edge to edge, hard cut on thirds. EACH of the 9 frames is its own photograph on a dark graphite out of focus workshop background, lit with cinematic warm practical light from one side and cool blue edge light from the other. Sharp focus, very realistic live-action film textures and materials. All centered in their squares with some space around every object. No lines between frames, no borders, absolutely no text or lettering, no labels, logos or watermarks, no illustrations, no cute or cartoon features. Tight head-and-shoulders portrait photography of crew, equipment shot for robots. Humans are ORIGINAL fictional characters with expressive, believable facial features, visible skin texture, looking just off camera, dressed in utilitarian navy flight suits.
Top row in order from left to right: a compact white and gunmetal boxy spaceship repair drone with a big single glowing cyan camera lens on the front and orange stripe on top, angled three quarter view; a small spherical brass scout satellite with two folded solar wings and glowing gold circular lens; an orange and white six-wheeled radio rover with black camera head and dish antenna.
Middle row: a 23 year old Black man with short tight dark curls, clean shaven concerned expression; his older sister, 28 year old Black woman ship pilot with tight curls tied in a bun wearing a sleek headset, confident; a composed female captain of Hispanic descent in her 50s, dark hair streaked with silver, with gold rank markings on her jacket.
Bottom row: an earnest teenage girl with tawny brown skin, wavy dark hair pulled into braids in a warm mustard yellow hooded parka with grey scarf; a tough heavy orange plastic tool case with metal latches; an industrial copper and glass electrical fuse on a diagonal.
```

## Inventory

`shared/art/{tool, key, tether, inhaler, coil, plans, reel, wrench, sun-key}`

```text
Production art for an original cinematic science fiction adventure. A SQUARE contact sheet. Precisely 3 rows by 3 columns of equal square panels, edge to edge, hard cut on thirds. EACH of the 9 frames is its own photograph on a dark graphite out of focus workshop background, lit with cinematic warm practical light from one side and cool blue edge light from the other. Sharp focus, very realistic live-action film textures and materials. All centered in their squares with some space around every object. No lines between frames, no borders, absolutely no text or lettering, no labels, logos or watermarks, no illustrations, no cute or cartoon features. A macro product photo of a different single tangible piece of equipment in each square. Each object must be small enough to fit fully in its own frame with a margin on all sides. Industrial hard science fiction aesthetic.
Top row left to right: bright red folding multitool with steel pliers; vintage brass mechanical key; tightly coiled braided steel rescue cable with large chrome orange hook.
Middle row: blue medical asthma inhaler with a small yellow star decal; spool of copper radio wire; a partially rolled-up blueprint with technical lines.
Bottom row: a reel of cable strung with small glowing warm lights; a heavy metal adjustable wrench with grey grip; a gold key with decorative sun-shaped bow.
```

## Story sequences

`forgotten-colony/art/tree, glass-sea/art/moon, last-light/art/rescue, glass-sea/art/expedition`

```text
Create a single 16:9 landscape background atlas for an original cinematic science fiction point-and-click adventure, maximum detail. EXACT 2 x 2 GRID of FOUR adjacent wide 16:9 location photographs, two rows and two columns, equal quadrants separated by hard cuts at exact halfway marks. NO spacing, panels must touch with no outer border, no gaps or frames. Each quadrant is a distinct widescreen image with its own composition. Use the entire canvas. Absolutely no text, labels, lettering, icons, watermarks, or overlays anywhere. Hard sci-fi with extremely realistic present-day technology. Like a still from a handcrafted big budget live-action movie shot on 35mm: lifelike material textures, tangible depth, crisp, subtle film grain, sophisticated high contrast with rich colour, luminous yet legible shadows, practical warm and cool light. No animation or cartoon aesthetics. Eye level compositions. TOP LEFT: Still life, a cherished young pear tree growing in a large dented battered tin can on a workbench in a cavern beneath an underground space colony, mysterious golden grow light from above illuminates its delicate bright green leaves. Vaulted dark shadows and industrial underground housing.
TOP RIGHT: Exterior night on a faraway ice moon. A cinematic panorama of a steel pier stretching into a vast frozen lake, lit by a chain of warm lights. Stars, crescent moon and blue-green aurora above. Two humpback whales silhouetted in turquoise water beneath translucent ice. Dark sky left for title to be added later.
BOTTOM LEFT: Heroic space rescue, closeup of a small realistic spherical brass survey satellite with a glowing amber lens, two small blue solar wings, attached to a heavy metal hook on a braided steel rescue line running towards a large space vessel seen on right. Curving sunlit blue planet below, stars behind.
BOTTOM RIGHT: Inside an underwater expedition vessel. A compact white metal boxy maintenance drone with a single cyan camera lens and an orange stripe in foreground on a console with round dials. Large window looking out at blue subarctic ocean, shafts of light through translucent ice, distant whale swimming.
```

## Opening locks

`forgotten-colony/art/habitat-open, glass-sea/art/gate-open`

Only the lower row of this earlier sheet is still in use. Reference frames in order were `docking-bay, med-bay, habitat, gate`.

```text
Make one 16:9 landscape game background atlas at maximum detail. Precisely 2 by 2 grid, no borders, no lines or gaps, FOUR ADJACENT PHOTOGRAPHS of identical dimensions. Recreate each provided photorealistic image in the exact same cinematic style and same camera position in its own quadrant, with a very specific change for each room to show that a puzzle has been solved. Everything else in the scene stays in place. Do not combine scenes. No text, UI, watermarks or labels. TOP LEFT reference 1: The round door is now OPEN to reveal a well-lit corridor to the ship's lookout. The red toolbox lid is open, and the indicator lights beside the blue screen have gone green.
TOP RIGHT reference 2: Show exactly the same empty infirmary with only one change: REMOVE the blue inhaler entirely, it has been taken. The shelf is bare between the medicine bottles.
BOTTOM LEFT reference 3: The cream panel wall is now fully retracted to the right, showing another bed, and the lid of the orange case on the floor to the left is open.
BOTTOM RIGHT reference 4: Two halves of the frozen gate have slid open to reveal an enchanting bright turquoise path through the ice with a small whale calf swimming away on the other side. Steam rising from the warm pipes. Keep the orange case.
```

## Colony repairs

`forgotten-colony/art/{landing-done, greenhouse-done, research-done, depot-done}`

Reference frames in order were `landing, greenhouse, research, depot`.

```text
Make one 16:9 landscape game background atlas at maximum detail. Precisely 2 by 2 grid, no borders, no lines or gaps, FOUR ADJACENT PHOTOGRAPHS of identical dimensions. Recreate each provided photorealistic image in the exact same cinematic style and same camera position in its own quadrant, with a very specific change for each room to show that a puzzle has been solved. Everything else in the scene stays in place. Do not combine scenes. No text, UI, watermarks or labels. TOP LEFT: Image 1, the rectangular landing pad is now edged all the way around its perimeter with a continuous strip of bright golden runway lights and the orange case on the left has been opened, empty inside.
TOP RIGHT: Image 2 with golden lighting strips along the planting bed, condensation on glass, plants look a little greener, warm grow lamps and mist sprinklers working above the plants with sun visible in the droplets.
BOTTOM LEFT: Image 3, the lab floor tiles have been fixed, all the way across including the hole on right. The orange case is now open. The weather monitor is lit green.
BOTTOM RIGHT: Image 4 with the elevator doors closed, bright green lights on the lift buttons, orange case now open.
```

## Underwater repairs

`glass-sea/art/{pier-done, kelp-done, reef-done, trench-done}`

Reference frames in order were `pier, kelp, reef, trench`.

```text
Make one 16:9 landscape game background atlas at maximum detail. Precisely 2 by 2 grid, no borders, no lines or gaps, FOUR ADJACENT PHOTOGRAPHS of identical dimensions. Recreate each provided photorealistic image in the exact same cinematic style and same camera position in its own quadrant, with a very specific change for each room to show that a puzzle has been solved. Everything else in the scene stays in place. Do not combine scenes. No text, UI, watermarks or labels. TOP LEFT: Image 1 twin industrial lamps on pier are now shining very brightly, one emits beautiful cyan light and the other a warm bright golden light. Rays glowing and reflecting into the water. Case open.
TOP RIGHT: Image 2 with rotating motion blur on fan blades, and kelp pushed to the sides, revealing the calf beyond the fans. Sun shafts in water.
BOTTOM LEFT: Image 3 with angled mirrors casting a single bright diagonal beam across the reef. Only one whale this time, swimming forward.
BOTTOM RIGHT: Image 4 with two blips on the green radar, two elegant humpback whales swimming near the surface in the distance, reflected light illuminating the canyon.
```
