export default {
  "title": "MERIDIAN",
  "tagline": "The Forgotten Colony",
  "opening": "Three notes, then silence. A little robot called us from beyond the landing pad. Let’s check the orange case.",
  "finale": "The last fence post clicks in. The school bell sounds three notes. This time a hundred voices finish the tune.\n\nThe school lift opens. Nia and Grandad carry out a pear tree in a dented soup pot. Tess has painted a little sun on the pot.\n\n“Just once,” Grandad says, holding a leaf up to the light. “That’s what you promised.”\n\nNia plants the tree and pats down the soil. “How about every morning?”",
  "rooms": [
    {
      "id": "landing",
      "title": "Landing Pad",
      "briefing": "Dust covers the lights on the landing pad. An orange case sits beside it. Lumen, our flying robot, listens for the signal.",
      "objective": "Light the edge of the pad.",
      "entryDialogue": "Find the roll of lights in the orange case. We need enough cable to go round all four sides.",
      "requiredRooms": [],
      "activationId": "rim",
      "hotspots": [
        {
          "id": "rim",
          "title": "Landing lights",
          "description": "Clip the light reel to the edge of the pad.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "requiredItemId": "reel",
          "activationText": "The reel clicks in. A single cable runs around all four edges.",
          "afterText": "The reel clicks in. A single cable runs around all four edges.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "landing-case",
          "title": "Orange case",
          "description": "A roll of lights sits under a pair of tiny gardening gloves.",
          "kind": "pickup",
          "x": 28,
          "y": 259,
          "width": 157,
          "height": 143,
          "itemId": "reel",
          "afterText": "Two little gloves. Someone stitched a star on each thumb.",
          "consumeItem": false,
          "availableAfterSolved": false,
          "lockedText": "Solve the puzzle here to open this case."
        },
        {
          "id": "landing-scan",
          "title": "Lumen",
          "description": "Lumen measures the pad from above. The long sides are 6 metres each. The short sides are 4 metres each.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "landing-log",
          "title": "Arrival log",
          "description": "The last ship brought fruit trees. The log shows no one has left.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Perimeter",
        "question": "The pad is 6 m long and 4 m wide. How many metres of cable go around it?",
        "units": "m",
        "actionLabel": "Light the pad",
        "hints": [
          "The perimeter is the distance around the edge. Trace it with your finger. Each strip is 1 metre (1 m).",
          "Count all four sides. Two sides are 6 m long. The other two are 4 m long.",
          "Add 6 + 4 + 6 + 4. Stop when you get back to where you started."
        ],
        "solution": "6 + 4 + 6 + 4 = 20 m",
        "resolution": "Twenty metres of lights outline the pad. Tiny tyre tracks lead to the Relay Hut.",
        "companionReaction": "Those little tracks are fresh. Let’s find the rover who called us."
      },
      "setupHint": "Open the orange case on the left and take the light reel."
    },
    {
      "id": "greenhouse",
      "title": "Greenhouse",
      "briefing": "The glass is cracked and the soil is cold. Cover the planting bed with warm tiles to help the seeds grow.",
      "objective": "Tile the planting bed.",
      "entryDialogue": "These seeds still think it’s winter. Let’s warm the soil.",
      "requiredRooms": [
        "landing"
      ],
      "hotspots": [
        {
          "id": "bed",
          "title": "Planting bed",
          "description": "Each heated tile covers one square metre. Cover the bed with no gaps.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "greenhouse-detail",
          "title": "Seed tray",
          "description": "A wax label reads ‘Aster School • orchard club’. The seeds inside are still good.",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "greenhouse-scan",
          "title": "Lumen",
          "description": "From above, the empty bed is a rectangle. It is five metres long and three metres wide.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "greenhouse-log",
          "title": "Water meter",
          "description": "Water is still flowing through the pipes at night. Where is it going?",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Rectangle area",
        "question": "The bed is 5 m long and 3 m wide. What area do the tiles need to cover?",
        "units": "m²",
        "actionLabel": "Warm the soil",
        "hints": [
          "Area tells us how much space a flat shape covers. Each tile covers one square metre (1 m²).",
          "Fill one row. How many tiles fit? Count how many rows you need.",
          "There are 3 rows of 5 tiles. Multiply 3 × 5 to find the area in square metres."
        ],
        "solution": "5 × 3 = 15 m²",
        "resolution": "The warm soil covers 15 m². Green shoots appear. A school has just ordered some fruit!",
        "companionReaction": "An order for a hundred apples. Somebody crossed it out and wrote “pears, if you have any”."
      }
    },
    {
      "id": "habitat",
      "title": "Habitat",
      "briefing": "Wind blows through a gap in the house. Part of the drawing has faded. How long should the new wall be?",
      "objective": "Replace the missing wall.",
      "entryDialogue": "We know how much floor space we need. Slide the gold edge until the floor is the right size.",
      "requiredRooms": [
        "landing"
      ],
      "hotspots": [
        {
          "id": "wall",
          "title": "Sliding wall",
          "description": "The floor is a rectangle. The wall must reach from one end to the other.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "habitat-case",
          "title": "Family case",
          "description": "A brass sun key rests on a folded school uniform.",
          "kind": "pickup",
          "x": 28,
          "y": 259,
          "width": 157,
          "height": 143,
          "itemId": "key",
          "afterText": "A note on the uniform reads ‘Take the lift if the dust comes back.’",
          "consumeItem": false,
          "availableAfterSolved": true,
          "lockedText": "Solve the puzzle here to open this case."
        },
        {
          "id": "habitat-scan",
          "title": "Lumen",
          "description": "The floor is 3 m deep. Its brass plaque says 18 square metres.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "habitat-log",
          "title": "Family message",
          "description": "‘We’ve packed the young trees. Bring the sun key when you come down.’",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Missing length",
        "question": "The floor is a rectangle. It covers 18 m² and one side is 3 m long. How long is the other side?",
        "units": "m",
        "actionLabel": "Seal the house",
        "hints": [
          "Drag the gold edge. Each time you move it one square to the right, you add 3 squares to the floor.",
          "Share 18 squares equally between 3 rows. How many squares belong in each row?",
          "Divide 18 by 3. Each square is 1 m wide, so that number is also the length of the wall in metres."
        ],
        "solution": "18 ÷ 3 = 6 m",
        "resolution": "A six-metre wall slides into place. As the wind dies down, the family case springs open.",
        "companionReaction": "The case has popped open. Let's take that sun key with us."
      },
      "pickupHint": "Take the sun key from the family case on the left."
    },
    {
      "id": "solar",
      "title": "Solar Farm",
      "briefing": "A broken solar panel has cut power to the Research Station. The panel has a lock shaped like a sun.",
      "objective": "Fix the solar panel.",
      "entryDialogue": "We have a spare triangle the same size. What shape can we make with both triangles?",
      "requiredRooms": [
        "greenhouse",
        "habitat"
      ],
      "activationId": "panel",
      "hotspots": [
        {
          "id": "panel",
          "title": "Solar panel",
          "description": "Use the sun key from the Habitat to open this lock.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "requiredItemId": "key",
          "activationText": "The panel turns towards the sun. Only the lower triangle needs a new coat.",
          "afterText": "The panel turns towards the sun. Only the lower triangle needs a new coat.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "solar-detail",
          "title": "Spare panel",
          "description": "The spare triangle is upside down. Its sloping edge fits against the broken panel.",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "solar-scan",
          "title": "Lumen",
          "description": "Lumen measures 8 m along the base and 5 m straight up at a right angle to the base.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "solar-log",
          "title": "Power monitor",
          "description": "Someone changed the wiring. A thick new cable heads straight down through the rock.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Triangle area",
        "question": "The triangle is 8 m along the base and 5 m straight up. What is its area?",
        "units": "m²",
        "actionLabel": "Coat the panel",
        "hints": [
          "Tap Turn copy. The two triangles fit together. The height goes straight up from the base, at a right angle.",
          "The two triangles make a rectangle 8 m wide and 5 m high. Find its area with 8 × 5.",
          "Each triangle covers half the rectangle. Divide the area by 2 to find the area of one triangle."
        ],
        "solution": "8 × 5 ÷ 2 = 20 m²",
        "resolution": "Twenty square metres of new coating catch the sun. The research station wakes up. Its screen shows a map with a second level.",
        "companionReaction": "Hello? The school lift screen just lit up! Can you see me?",
        "reactionSpeaker": "Nia"
      },
      "setupHint": "Go back to the Habitat and take the sun key from the family case."
    },
    {
      "id": "research",
      "title": "Research Station",
      "briefing": "Part of the lab floor has broken away. Leave space for the lift in one corner as you repair the floor.",
      "objective": "Rebuild the L-shaped floor.",
      "entryDialogue": "The desk controls the pumps and the lift. We need a floor so we can reach it!",
      "requiredRooms": [
        "solar"
      ],
      "hotspots": [
        {
          "id": "floor",
          "title": "Lab floor",
          "description": "We need plates for the solid part of the floor. The striped corner must stay open.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "research-case",
          "title": "Repair case",
          "description": "A valve wrench stamped with a blue water drop lies inside.",
          "kind": "pickup",
          "x": 28,
          "y": 259,
          "width": 157,
          "height": 143,
          "itemId": "tool",
          "afterText": "The foam lining still shows the shape of the wrench.",
          "consumeItem": false,
          "availableAfterSolved": true,
          "lockedText": "Solve the puzzle here to open this case."
        },
        {
          "id": "research-scan",
          "title": "Lumen",
          "description": "The whole floor measures 7 m by 5 m. The lift takes up a 3 m by 2 m corner.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "research-log",
          "title": "Weather log",
          "description": "The dust storm lasted seven years. Today the sky is clear at last.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Area of an L shape",
        "question": "The floor is 7 m by 5 m. Leave a 3 m by 2 m corner open for the lift. What area needs tiles?",
        "units": "m²",
        "actionLabel": "Fit the floor",
        "hints": [
          "Fill the L shape with tiles. Leave the striped corner empty. Each tile covers 1 m².",
          "You can also start with the full rectangle. It covers 7 × 5 squares. The lift takes up 3 × 2 squares.",
          "Take the lift area away from the full area. Work out (7 × 5) − (3 × 2)."
        ],
        "solution": "35 − 6 = 29 m²",
        "resolution": "The 29 m² of plates lock together. The desk sends power to the water pumps and depot. The repair case unlocks.",
        "companionReaction": "We need water and the plans from the Supply Depot. Grab the valve wrench before we go."
      },
      "pickupHint": "Take the valve wrench from the repair case.",
      "entrySpeaker": "Nia"
    },
    {
      "id": "reservoir",
      "title": "Water Reservoir",
      "briefing": "The water tank leaks at the top. Wrap a strip around the edge to seal the crack.",
      "objective": "Seal the circular rim.",
      "entryDialogue": "Lumen can measure straight across the tank. Can that help us find the distance around it?",
      "requiredRooms": [
        "research"
      ],
      "activationId": "valve",
      "hotspots": [
        {
          "id": "valve",
          "title": "Tank valve",
          "description": "A blue water drop marks the valve. A wrench could stop the leak.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "requiredItemId": "tool",
          "activationText": "The valve turns. The rim is dry enough to seal.",
          "afterText": "The valve turns. The rim is dry enough to seal.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "reservoir-detail",
          "title": "Sealant roll",
          "description": "The label says ‘Multiply the distance across the centre by 3.14.’",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "reservoir-scan",
          "title": "Lumen",
          "description": "The distance across the centre, all the way from rim to rim, is 10 metres. That's the diameter.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "reservoir-log",
          "title": "Flow gauge",
          "description": "Everyone uses the most water at the same time each day. A handwritten label reads ‘After the bell’.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Circumference",
        "question": "The tank is 10 m across its centre. How long is the strip around it? Use 3.14 for π.",
        "units": "m",
        "actionLabel": "Seal the rim",
        "hints": [
          "The diameter goes straight across the centre of a circle. The circumference is the distance around it.",
          "Tap Unroll rim. The strip is a little longer than 3 diameters. The number of diameters is called pi (π).",
          "Multiply the diameter by pi. Use 10 × 3.14. Keep the decimal point in your answer."
        ],
        "solution": "3.14 × 10 ≈ 31.4 m",
        "resolution": "A 31.4 m strip stops the leak. A fountain starts up below us. Lumen hears someone laughing.",
        "companionReaction": "Grandad just got soaked by the drinking fountain. He’s laughing so hard he can’t turn it off!",
        "reactionSpeaker": "Nia"
      },
      "setupHint": "Look in the repair case at the Research Station for the valve wrench."
    },
    {
      "id": "depot",
      "title": "Supply Depot",
      "briefing": "A lift waits beside an empty space for boxes. Work out how many boxes we can fit before we load it.",
      "objective": "Load the storage bay.",
      "entryDialogue": "Each box is a cube. It’s 1 metre long, 1 metre wide and 1 metre tall. How many layers will fit?",
      "requiredRooms": [
        "research"
      ],
      "hotspots": [
        {
          "id": "bay",
          "title": "Storage bay",
          "description": "Each box takes up 1 m³. Stack the boxes to fill the space.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "depot-case",
          "title": "Delivery case",
          "description": "The orchard plans! Two thumbprints in gold paint mark the spot for the pear tree.",
          "kind": "pickup",
          "x": 28,
          "y": 259,
          "width": 157,
          "height": 143,
          "itemId": "plans",
          "afterText": "The note says ‘Deliver to Nia at the School Lift.’",
          "consumeItem": false,
          "availableAfterSolved": true,
          "lockedText": "Solve the puzzle here to open this case."
        },
        {
          "id": "depot-scan",
          "title": "Lumen",
          "description": "The space is 4 m wide, 3 m deep and 3 m tall. The boxes fit with no gaps.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "depot-log",
          "title": "Lift buttons",
          "description": "The buttons are labelled ‘School’, ‘Market’ and ‘Surface’. Only the last one is dark.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Volume",
        "question": "The space is 4 m wide, 3 m deep and 3 m high. What is its volume in cubic metres?",
        "units": "m³",
        "actionLabel": "Load the lift",
        "hints": [
          "Volume tells us how much space is inside. Each box takes up one cubic metre (1 m³). Tap Add layer.",
          "Each layer has 3 rows of 4 boxes. How many boxes fit in one layer?",
          "Each layer holds 12 boxes. There are 3 layers. Multiply 12 × 3 to find the volume in cubic metres."
        ],
        "solution": "4 × 3 × 3 = 36 m³",
        "resolution": "All 36 boxes fit. Together they fill 36 m³. The lift comes back with the plans for the orchard.",
        "companionReaction": "That’s my drawing! Could you take it out of the delivery case and bring it to the School Lift?",
        "reactionSpeaker": "Nia"
      },
      "pickupHint": "Take the orchard plans from the delivery case."
    },
    {
      "id": "dome",
      "title": "Central Dome",
      "briefing": "The school wants to plant an orchard, a garden of fruit trees. Finish the fence so the children can come outside.",
      "objective": "Build the school orchard.",
      "entryDialogue": "We have 20 metres of fence. Drag the gold corner to make a space big enough for the trees.",
      "requiredRooms": [
        "reservoir",
        "depot"
      ],
      "hotspots": [
        {
          "id": "garden",
          "title": "Orchard plot",
          "description": "Try different rectangles. You need 24 m² of soil and no more than 20 m of fence.",
          "kind": "device",
          "x": 196,
          "y": 135,
          "width": 399,
          "height": 232,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "dome-detail",
          "title": "Fence bundle",
          "description": "Twenty one-metre rails. The rails must go all the way around the plot.",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "dome-scan",
          "title": "Lumen",
          "description": "Lumen projects a one-metre grid onto the ground. Drag the far corner of the fence to try another shape.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "dome-log",
          "title": "School drawing",
          "description": "A child drew the dome twice. In one picture the sky is brown. In the other it is full of birds.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "puzzle": {
        "name": "Area & perimeter",
        "question": "Make a rectangle that covers exactly 24 m². Use 20 m of fence or less.",
        "units": "",
        "actionLabel": "Plant the orchard",
        "hints": [
          "Drag the gold corner. The area counts the squares inside. The perimeter tells you how much fence goes around them.",
          "Try 8 m by 3 m. It covers 24 m², but needs 22 m of fence. Can you make the sides closer in length?",
          "Try 4 rows of 6 squares. Check the area with 4 × 6. Then add the four sides to check the fence length."
        ],
        "solution": "24 m²   •   20 m",
        "resolution": "A 6 m by 4 m plot holds 24 square metres of soil. The four sides use exactly 20 metres of fence. The lift begins to rise.",
        "companionReaction": "I’ve got the lift brake. Here they come!",
        "reactionSpeaker": "Tess",
        "requiredCrew": [
          "tess",
          "nia"
        ]
      }
    },
    {
      "id": "relay",
      "title": "Relay Hut",
      "briefing": "A little robot on wheels taps three times with a spanner. Her radio light is off.",
      "objective": "Fix Tess’s radio.",
      "entryDialogue": "That’s the voice we heard! Talk to Tess, the rover beside the dish.",
      "requiredRooms": [
        "landing"
      ],
      "activationId": "tess",
      "hotspots": [
        {
          "id": "tess",
          "title": "Tess",
          "description": "I’m Tess. I promised to guide the school lift up, but my radio broke. Can you get a coil of copper wire from the Tram Stop?",
          "kind": "character",
          "x": 211,
          "y": 130,
          "width": 348,
          "height": 242,
          "requiredItemId": "coil",
          "activationText": "Clear as a bell! I’ll work the lift brake. Warm the soil in the Greenhouse. Then fix the house to find the sun key.",
          "afterText": "I’ve got the brake. Follow the school bell. It’s the only thing that kept me company through seven years of dust.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "relay-detail",
          "title": "Toolbox",
          "description": "Every tool has a name painted on its handle. The smallest spanner is called Grandad.",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "relay-scan",
          "title": "Lumen",
          "description": "Lumen flashes three times. Tess taps the rhythm back.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "relay-log",
          "title": "Service log",
          "description": "Day 2,556. Cleaned the windows again. In case anyone comes.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ]
    },
    {
      "id": "tram",
      "title": "Tram Stop",
      "briefing": "A school tram waits at the end of the rusty track. A loop of copper sticks out of the orange case.",
      "objective": "Find a spare coil.",
      "entryDialogue": "Check the orange case on the left. The tram and Tess use the same kind of radio.",
      "requiredRooms": [],
      "hotspots": [
        {
          "id": "tram-seat-detail",
          "title": "School tram",
          "description": "Under a seat somebody has scratched ‘Save the front for Grandad. He gets sick at the back.’",
          "kind": "detail",
          "x": 203,
          "y": 134,
          "width": 390,
          "height": 230,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "tram-case",
          "title": "Spare parts",
          "description": "A bright copper radio coil. It’s just the right size for Tess.",
          "kind": "pickup",
          "x": 28,
          "y": 259,
          "width": 157,
          "height": 143,
          "itemId": "coil",
          "afterText": "Only an oily rag remains.",
          "consumeItem": false,
          "availableAfterSolved": false,
          "lockedText": "Solve the puzzle here to open this case."
        },
        {
          "id": "tram-scan",
          "title": "Lumen",
          "description": "The tram’s last passenger was a small rover with a very large lunchbox.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "tram-log",
          "title": "Timetable",
          "description": "Last stop before the dust came. Aster School, lower platform.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ]
    },
    {
      "id": "lift",
      "title": "School Lift",
      "briefing": "The lift is stuck far below us. A child in a yellow scarf appears on the screen.",
      "objective": "Bring Nia the orchard plans.",
      "entryDialogue": "Can you see me? I’m calling from the school right under your feet!",
      "requiredRooms": [
        "solar"
      ],
      "activationId": "nia",
      "hotspots": [
        {
          "id": "nia",
          "title": "Nia",
          "description": "Our whole town moved underground to escape the dust. Grandad’s tree has outgrown its pot! Fix the lab floor, then bring me the plans from the Supply Depot.",
          "kind": "character",
          "x": 210,
          "y": 100,
          "width": 380,
          "height": 270,
          "requiredItemId": "plans",
          "activationText": "My drawing! I’ve sent it to the Central Dome. Once the water’s running and the fence is up, we can bring the tree outside.",
          "afterText": "The plan’s at the dome. Grandad’s got his coat on already. He’s forgotten how warm the sun is.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "lift-detail",
          "title": "Seed pots",
          "description": "Dented soup tins with holes punched in the bottom. One is labelled ‘Pear, year 1’.",
          "kind": "detail",
          "x": 28,
          "y": 246,
          "width": 157,
          "height": 156,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "lift-scan",
          "title": "Lumen",
          "description": "The three notes come from Aster’s school bell. Lumen has been trying to join in.",
          "kind": "detail",
          "x": 615,
          "y": 30,
          "width": 144,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "lift-log",
          "title": "Class register",
          "description": "100 children. They’ve waited seven years for a school trip outside.",
          "kind": "detail",
          "x": 608,
          "y": 228,
          "width": 152,
          "height": 157,
          "consumeItem": false,
          "availableAfterSolved": false
        }
      ],
      "entrySpeaker": "Nia"
    }
  ],
  "items": [
    {
      "id": "reel",
      "name": "Light reel",
      "description": "A roll of lights. Clip it to the edge of the landing pad.",
      "icon": "reel"
    },
    {
      "id": "key",
      "name": "Sun key",
      "description": "A brass key shaped like the sun. It unlocks the panel at the Solar Farm.",
      "icon": "sun-key"
    },
    {
      "id": "tool",
      "name": "Valve wrench",
      "description": "A long wrench for the blue valve at the Water Reservoir.",
      "icon": "wrench"
    },
    {
      "id": "coil",
      "name": "Radio coil",
      "description": "A coil of copper wire for Tess’s radio at the Relay Hut.",
      "icon": "coil"
    },
    {
      "id": "plans",
      "name": "Orchard plans",
      "description": "A rolled drawing for Nia at the School Lift.",
      "icon": "plans"
    }
  ],
  "completeDialogue": "School’s out! The children of Aster are planting their first orchard under the open sky."
};
