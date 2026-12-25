export default {
  "title": "MERIDIAN",
  "tagline": "The Last Light",
  "opening": "I’m Pip! Follow the gold marker to help Mike get out of the Lookout.",
  "finale": "The ship’s clock was a minute fast. The ship thought Lumen was already on board. Then it heard Lumen call for help and stopped.\n\nMike taps twice. Lumen taps back. “You came back for me!”\n\n“Of course,” says Rae. “I still need to beat you at cards.” Pip gives everyone cards, even a tiny set for Lumen. The Meridian heads home.",
  "rooms": [
    {
      "id": "docking-bay",
      "title": "Docking Bay",
      "briefing": "Mike taps twice on the glass. A tiny light outside blinks twice in reply.",
      "objective": "Open Mike’s door.",
      "entryDialogue": "The crank is a handle you turn to open the door. Use the red tool to lift its cover.",
      "requiredRooms": [],
      "activationId": "clamp-crank",
      "hotspots": [
        {
          "id": "clamp-crank",
          "title": "Door crank",
          "description": "The crank is under a cover. Use the red tool from the toolkit to open it.",
          "kind": "device",
          "x": 72,
          "y": 108,
          "width": 280,
          "height": 202,
          "solvedBounds": { "x": 142, "y": 16, "width": 140, "height": 86 },
          "requiredItemId": "multitool",
          "activationText": "The cover is off! Now we can turn the handle to open Mike’s door.",
          "afterText": "The counter shows 3 marks. Each click adds 1 mark. The door opens at 8 marks.",
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "linkage-plate",
          "title": "Crank drawing",
          "description": "The drawing shows how the crank works. Each click adds 1 mark to the counter.",
          "kind": "detail",
          "x": 424,
          "y": 165,
          "width": 162,
          "height": 139,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "hatch-marker",
          "title": "Door counter",
          "description": "The line at 8 marks shows when the door opens.",
          "kind": "detail",
          "x": 592,
          "y": 180,
          "width": 112,
          "height": 181,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "toolkit",
          "title": "Toolkit",
          "description": "Pip points to a red tool. It’s the only thing left in the box.",
          "kind": "pickup",
          "x": 18,
          "y": 319,
          "width": 166,
          "height": 102,
          "itemId": "multitool",
          "afterText": "The toolkit is empty. You already have the red tool.",
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "docking-exit",
          "title": "Lookout",
          "description": "You hear Mike tap on the door. Turn the crank to let him out.",
          "kind": "exit",
          "x": 142,
          "y": 16,
          "width": 140,
          "height": 86,
          "solvedBounds": { "x": 72, "y": 108, "width": 280, "height": 202 },
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "lookout"
        },
        {
          "id": "dock-lift",
          "title": "Galley",
          "description": "The crew lift runs on its own battery.",
          "kind": "exit",
          "x": 686,
          "y": 68,
          "width": 107,
          "height": 113,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "galley"
        }
      ],
      "puzzle": {
        "name": "Door crank",
        "question": "How many more clicks will open the door?",
        "units": "clicks",
        "actionLabel": "Turn crank",
        "hints": [
          "Start at 3. Count up to 8. Each step is 1 click.",
          "The missing number of clicks is x. In 3 + x = 8, take 3 away from both sides. What is 8 − 3?"
        ],
        "solution": "x = 5",
        "resolution": "The door opens! The counter started at 3. You added 5 clicks. That gives 3 + 5 = 8 marks. Mike waves from the Lookout.",
        "workbench": [
          {
            "equation": "3 + x = 8",
            "caption": "Each dot is 1 mark. The counter starts at 3. The x tile stands for the clicks you need to reach 8.",
            "leftLabel": "Counter",
            "left": [
              {
                "label": "Start",
                "unknowns": 0,
                "counters": 3
              },
              {
                "label": "Clicks",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Goal",
            "right": [
              {
                "label": "8 marks",
                "unknowns": 0,
                "counters": 8
              }
            ],
            "review": {
              "dialogue": "We started with 3 marks. Each click added 1 mark. How many clicks did it take to reach 8?",
              "explanation": "The equals sign (=) tells us both sides have the same value. Take 3 away from both sides to keep them equal.",
              "action": "Take away 3"
            }
          },
          {
            "equation": "x = ?",
            "caption": "Take 3 dots away from each side. Count the dots on the right. That’s how many clicks you need.",
            "leftLabel": "Counter",
            "left": [
              {
                "label": "Clicks",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Goal",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 5
              }
            ],
            "review": {
              "dialogue": "Take away 3 marks on both sides. That leaves x on the left. On the right, 8 − 3 = 5. So it took 5 clicks.",
              "explanation": "Put 5 in place of x to check. 3 + 5 = 8. That’s when Mike’s door opened!"
            }
          }
        ],
        "companionReaction": "I’m free! Come to the Lookout. You’ve got to see this light!",
        "reactionSpeaker": "Mike"
      },
      "setupHint": "Look in the toolkit near the floor. Take the red tool."
    },
    {
      "id": "coolant-lab",
      "title": "Coolant Lab",
      "briefing": "Ice covers the pipes. A brass key is frozen inside a box by the pump.",
      "objective": "Start the pump.",
      "entryDialogue": "The radio cable is frozen. Start the pump to send warm liquid through the pipes and melt the ice.",
      "requiredRooms": [
        "docking-bay"
      ],
      "activationId": "blue-pump",
      "hotspots": [
        {
          "id": "blue-pump",
          "title": "Blue pump",
          "description": "The hose is loose. Use the red tool to fix it.",
          "kind": "device",
          "x": 8,
          "y": 61,
          "width": 254,
          "height": 250,
          "requiredItemId": "multitool",
          "activationText": "The hose fits now! The pump needs to know how much liquid was in the blue tank at the start.",
          "afterText": "The blue tank sent 3 litres to the orange tank. Now the blue tank has 5 litres left.",
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "batch-log",
          "title": "Pump screen",
          "description": "All the liquid started in the blue tank. Some went into the orange tank. None spilled.",
          "kind": "detail",
          "x": 299,
          "y": 166,
          "width": 212,
          "height": 132,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "amber-meter",
          "title": "Orange tank",
          "description": "The orange tank holds 3 litres. All 3 came from the blue tank.",
          "kind": "detail",
          "x": 558,
          "y": 68,
          "width": 133,
          "height": 223,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "key-case",
          "title": "Key box",
          "description": "The ice has melted. The brass key fits the battery rack in the Shield Workshop.",
          "kind": "pickup",
          "x": 78,
          "y": 320,
          "width": 168,
          "height": 110,
          "itemId": "calibration-key",
          "afterText": "You took the brass key. The box is empty.",
          "consumeItem": false,
          "availableAfterSolved": true,
          "lockedText": "You can see a brass key through the ice. Start the pump to melt the ice."
        },
        {
          "id": "coolant-exit",
          "title": "Workshop passage",
          "description": "The radio cable leads to the Shield Workshop.",
          "kind": "exit",
          "x": 699,
          "y": 103,
          "width": 88,
          "height": 167,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "shield-workshop"
        }
      ],
      "puzzle": {
        "name": "Blue tank",
        "question": "How many litres were in the blue tank at the start?",
        "units": "litres",
        "actionLabel": "Restart pump",
        "hints": [
          "The blue tank has 5 litres left. What if you pour the 3 litres back in?",
          "The starting amount is x. We know x − 3 = 5. Add 3 to both sides to find x."
        ],
        "solution": "x = 8",
        "resolution": "The blue tank started with 8 litres. It sent 3 to the orange tank. That left 8 − 3 = 5 litres. The ice melts. A message appears. “Ship stopped for rescue.”",
        "workbench": [
          {
            "equation": "x = 5 + 3",
            "caption": "The blue tank still has 5 litres. The orange tank has the other 3 litres. Each dot is 1 litre.",
            "leftLabel": "Before",
            "left": [
              {
                "label": "Blue tank",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Now",
            "right": [
              {
                "label": "Blue",
                "unknowns": 0,
                "counters": 5
              },
              {
                "label": "Orange",
                "unknowns": 0,
                "counters": 3
              }
            ]
          },
          {
            "equation": "x = ?",
            "caption": "Put the two groups of dots together. Count them to find how many litres you had at the start.",
            "leftLabel": "Before",
            "left": [
              {
                "label": "Blue tank",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Total",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 8
              }
            ]
          }
        ],
        "companionReaction": "The ship stopped to help someone! Take the brass key. It opens the battery rack in the Shield Workshop.",
        "reactionSpeaker": "Rae"
      },
      "pickupHint": "The ice has melted. Take the brass key from the box.",
      "entrySpeaker": "Rae"
    },
    {
      "id": "shield-workshop",
      "title": "Shield Workshop",
      "briefing": "The radio needs batteries. The battery rack has 3 empty trays and a lock.",
      "objective": "Turn on the radio.",
      "entryDialogue": "I can see the light, but I can’t hear a thing. Can you get the radio working?",
      "requiredRooms": [
        "docking-bay"
      ],
      "activationId": "battery-rack",
      "hotspots": [
        {
          "id": "battery-rack",
          "title": "Battery rack",
          "description": "Use the brass key to open the battery rack.",
          "kind": "device",
          "x": 16,
          "y": 68,
          "width": 209,
          "height": 308,
          "requiredItemId": "calibration-key",
          "activationText": "The key fits! Now we can fill the trays.",
          "afterText": "Share all 12 batteries equally between 3 trays. Each tray needs the same number.",
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "tray-schematic",
          "title": "Tray drawing",
          "description": "The picture shows 3 trays. Each tray needs the same number of batteries. Use them all.",
          "kind": "detail",
          "x": 362,
          "y": 171,
          "width": 210,
          "height": 142,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "reserve-cells",
          "title": "Batteries",
          "description": "There are 12 batteries under the glass. All 12 must go into the trays.",
          "kind": "detail",
          "x": 575,
          "y": 72,
          "width": 141,
          "height": 278,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "shield-exit",
          "title": "Array passage",
          "description": "The radio is through this door. It needs power first.",
          "kind": "exit",
          "x": 706,
          "y": 89,
          "width": 74,
          "height": 152,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "signal-array"
        }
      ],
      "puzzle": {
        "name": "Battery trays",
        "question": "How many batteries go in each tray?",
        "units": "batteries per tray",
        "actionLabel": "Fill trays",
        "hints": [
          "Give each tray 1 battery at a time. Keep going until you’ve used all 12.",
          "Each tray holds x batteries. The 3 trays hold 3x in all. Divide both sides of 3x = 12 by 3."
        ],
        "solution": "x = 4",
        "resolution": "Each tray holds 4 batteries. The 3 trays use 3 × 4 = 12 batteries. The radio crackles. A tiny voice keeps saying the same words.",
        "workbench": [
          {
            "equation": "3x = 12",
            "caption": "Each x stands for the number of batteries in one tray. Share the 12 batteries equally.",
            "leftLabel": "Battery trays",
            "left": [
              {
                "label": "Tray 1",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Tray 2",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Tray 3",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Total",
            "right": [
              {
                "label": "Batteries",
                "unknowns": 0,
                "counters": 12
              }
            ],
            "review": {
              "dialogue": "The radio needed 12 batteries in 3 equal groups. Here, x means the number of batteries in one tray.",
              "explanation": "The 3 trays hold x + x + x batteries. We write this as 3x. That means 3 times x.",
              "action": "Make 3 equal piles"
            }
          },
          {
            "equation": "3x = 12",
            "caption": "Make 3 equal piles of dots. Each pile goes in one tray.",
            "leftLabel": "Battery trays",
            "left": [
              {
                "label": "Tray 1",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Tray 2",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Tray 3",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Equal piles",
            "right": [
              {
                "label": "Pile 1",
                "unknowns": 0,
                "counters": 4
              },
              {
                "label": "Pile 2",
                "unknowns": 0,
                "counters": 4
              },
              {
                "label": "Pile 3",
                "unknowns": 0,
                "counters": 4
              }
            ],
            "review": {
              "dialogue": "Match each tray with one pile. How many batteries are in a pile?",
              "explanation": "Divide both sides by 3. Now we can compare one tray with one pile.",
              "action": "Look at one tray"
            }
          },
          {
            "equation": "x = ?",
            "caption": "Look at one tray. Count the dots in its pile to find x.",
            "leftLabel": "One tray",
            "left": [
              {
                "label": "Batteries",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "One pile",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 4
              }
            ],
            "review": {
              "dialogue": "12 ÷ 3 = 4. You put 4 batteries in each tray. Let’s check the total. 4 + 4 + 4 = 12.",
              "explanation": "You found 5 clicks and 4 batteries per tray. Each time, you found the number that made both sides equal. That’s algebra!"
            }
          }
        ],
        "companionReaction": "I heard a voice! Try the radio in the Signal Array. I think I know who’s calling.",
        "reactionSpeaker": "Mike"
      },
      "setupHint": "Find the brass key in the key box in the Coolant Lab.",
      "entrySpeaker": "Mike"
    },
    {
      "id": "signal-array",
      "title": "Signal Array",
      "briefing": "The radio crackles. Someone is sending a message in flashes of light.",
      "objective": "Find out who’s calling.",
      "entryDialogue": "Two groups of flashes, then a pause. I know that game! We play it with the lights at bedtime.",
      "requiredRooms": [
        "shield-workshop"
      ],
      "hotspots": [
        {
          "id": "burst-trace",
          "title": "Light pattern",
          "description": "After the first 2 flashes, the light flashes in 2 groups. Each group has the same number of flashes.",
          "kind": "detail",
          "x": 32,
          "y": 255,
          "width": 166,
          "height": 154,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "receiver",
          "title": "Radio",
          "description": "There are 14 flashes in all. The signal starts with 2 flashes. The rest come in 2 equal groups.",
          "kind": "device",
          "x": 239,
          "y": 231,
          "width": 188,
          "height": 167,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "pulse-recorder",
          "title": "Flash counter",
          "description": "Each dot stands for 1 flash. There are 14 dots. The first 2 mark the start of the message.",
          "kind": "detail",
          "x": 558,
          "y": 108,
          "width": 134,
          "height": 213,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "signal-exit",
          "title": "Cargo passage",
          "description": "The crew keeps tools and equipment in the Cargo Hold.",
          "kind": "exit",
          "x": 702,
          "y": 91,
          "width": 91,
          "height": 184,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "cargo-hold"
        }
      ],
      "puzzle": {
        "name": "Radio signal",
        "question": "How many flashes are in each group?",
        "units": "flashes per group",
        "actionLabel": "Tune radio",
        "hints": [
          "Take the 2 starting flashes away from 14. Share the rest equally between 2 groups.",
          "Each group has x flashes. In 2x + 2 = 14, subtract 2 from both sides. Then divide both sides by 2."
        ],
        "solution": "x = 6",
        "resolution": "There are 6 flashes in each group, plus 2 at the start. That’s 2 × 6 + 2 = 14. A voice comes through. “It’s Lumen. Please come back for me!”",
        "workbench": [
          {
            "equation": "2x + 2 = 14",
            "caption": "The signal starts with 2 flashes. Each x stands for the number of flashes in one group.",
            "leftLabel": "Signal",
            "left": [
              {
                "label": "Group 1",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Group 2",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Start",
                "unknowns": 0,
                "counters": 2
              }
            ],
            "rightLabel": "Total",
            "right": [
              {
                "label": "All flashes",
                "unknowns": 0,
                "counters": 14
              }
            ]
          },
          {
            "equation": "2x = 12",
            "caption": "Take 2 dots away from each side. Now the 2 groups share 12 flashes.",
            "leftLabel": "Signal",
            "left": [
              {
                "label": "Group 1",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Group 2",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Flashes left",
            "right": [
              {
                "label": "Both groups",
                "unknowns": 0,
                "counters": 12
              }
            ]
          },
          {
            "equation": "x = ?",
            "caption": "Split the dots into 2 equal groups. Count the flashes in one group.",
            "leftLabel": "One group",
            "left": [
              {
                "label": "Flashes",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "One group",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 6
              }
            ]
          }
        ],
        "companionReaction": "That’s Lumen, our little robot! The ship says Lumen is back. Can you check the Cargo Hold?",
        "reactionSpeaker": "Rae"
      },
      "entrySpeaker": "Mike"
    },
    {
      "id": "cargo-hold",
      "title": "Cargo Hold",
      "briefing": "Lumen should be in one of these lockers. Two locker numbers have rubbed off the list.",
      "objective": "Find Lumen’s locker.",
      "entryDialogue": "I saved Lumen a seat for our next card game. Can you check the lockers?",
      "requiredRooms": [
        "signal-array"
      ],
      "hotspots": [
        {
          "id": "manifest",
          "title": "Locker list",
          "description": "Two locker numbers are missing. You can still read their total. The numbers add up to 15.",
          "kind": "detail",
          "x": 22,
          "y": 80,
          "width": 126,
          "height": 179,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "berth-selector",
          "title": "Locker controls",
          "description": "Two locker numbers add up to 15. Lumen’s locker comes first. The next number is 1 higher.",
          "kind": "device",
          "x": 235,
          "y": 95,
          "width": 227,
          "height": 226,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "storage-map",
          "title": "Locker map",
          "description": "Lumen’s locker comes first. The spare radio is in the next locker. Its number is 1 higher.",
          "kind": "detail",
          "x": 542,
          "y": 98,
          "width": 128,
          "height": 163,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "tether-locker",
          "title": "Rescue kit",
          "description": "Lumen’s locker is empty! The rescue kit holds a cable and a note. The note says Lumen came back, but no one signed it.",
          "kind": "pickup",
          "x": 14,
          "y": 296,
          "width": 202,
          "height": 122,
          "itemId": "tether",
          "afterText": "You took the rescue cable. The clock on the note is a minute fast. No one signed to say Lumen came back.",
          "consumeItem": false,
          "availableAfterSolved": true,
          "lockedText": "Find Lumen’s locker number to open the rescue kit."
        },
        {
          "id": "cargo-exit",
          "title": "Reactor passage",
          "description": "Take the rescue cable to the Reactor Core. The winch there can pull Lumen back.",
          "kind": "exit",
          "x": 690,
          "y": 98,
          "width": 88,
          "height": 172,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "reactor-core"
        }
      ],
      "puzzle": {
        "name": "Locker numbers",
        "question": "What’s Lumen’s locker number?",
        "units": "locker number",
        "actionLabel": "Open locker",
        "hints": [
          "Take 1 away from the larger number to make the numbers equal. The total is now 14. What is half of 14?",
          "Lumen’s number is x. The next number is x + 1. In x + (x + 1) = 15, take 1 from both sides. Then divide both sides by 2."
        ],
        "solution": "x = 7",
        "resolution": "Locker 7 opens. The next one is 8, and 7 + 8 = 15. Lumen’s locker is empty. Pip looks out of the window. “That’s our friend out there!”",
        "workbench": [
          {
            "equation": "x + (x + 1) = 15",
            "caption": "Lumen’s locker number is x. The next locker is x + 1. The extra dot shows the 1.",
            "leftLabel": "Lockers",
            "left": [
              {
                "label": "Lumen",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Radio",
                "unknowns": 1,
                "counters": 1
              }
            ],
            "rightLabel": "Total",
            "right": [
              {
                "label": "Both numbers",
                "unknowns": 0,
                "counters": 15
              }
            ]
          },
          {
            "equation": "2x = 14",
            "caption": "Take 1 dot away from each side. Now the two x tiles together are worth 14.",
            "leftLabel": "Equal parts",
            "left": [
              {
                "label": "Lumen",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Radio − 1",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Total left",
            "right": [
              {
                "label": "Both parts",
                "unknowns": 0,
                "counters": 14
              }
            ]
          },
          {
            "equation": "x = ?",
            "caption": "Split 14 into 2 equal groups. Count the dots in one group to find Lumen’s number.",
            "leftLabel": "Smaller number",
            "left": [
              {
                "label": "Lumen",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "One group",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 7
              }
            ]
          }
        ],
        "companionReaction": "I can see Lumen under the wing! Take the cable from the rescue kit. We’ll use the winch in the Reactor Core.",
        "reactionSpeaker": "Mike"
      },
      "pickupHint": "Take the cable from the rescue kit. We’ll use it to pull Lumen back.",
      "entrySpeaker": "Rae"
    },
    {
      "id": "reactor-core",
      "title": "Reactor Core",
      "briefing": "Lumen’s light is still blinking. The winch can pull Lumen back with the rescue cable.",
      "objective": "Bring Lumen home.",
      "entryDialogue": "Mike will watch Lumen. Rae will steer. You’re in charge of the winch!",
      "requiredRooms": [
        "cargo-hold"
      ],
      "activationId": "recovery-winch",
      "hotspots": [
        {
          "id": "ignition-blueprint",
          "title": "Left panel",
          "description": "The 2 blocks are power modules. Each gives the same amount of power. The 2 dots add 2 extra units.",
          "kind": "detail",
          "x": 10,
          "y": 142,
          "width": 192,
          "height": 206,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "recovery-winch",
          "title": "Winch",
          "description": "Hook the rescue cable onto the winch. The winch works when the two panels give the same total power.",
          "kind": "device",
          "x": 218,
          "y": 178,
          "width": 376,
          "height": 225,
          "requiredItemId": "tether",
          "activationText": "The cable is ready! The blocks are power modules. All 3 give the same power. Each dot adds 1 unit.",
          "afterText": "The left panel has 2 modules plus 2 units. The right has 1 module plus 11 units. Both totals must match.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "reserve-meter",
          "title": "Right panel",
          "description": "This panel has 1 power module and 11 extra units. All 3 modules give the same amount of power.",
          "kind": "detail",
          "x": 601,
          "y": 158,
          "width": 132,
          "height": 190,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "reactor-exit",
          "title": "Service passage",
          "description": "This door leads back to the Cargo Hold.",
          "kind": "exit",
          "x": 705,
          "y": 40,
          "width": 76,
          "height": 131,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "cargo-hold"
        }
      ],
      "puzzle": {
        "name": "Winch power",
        "question": "How many units does each module give?",
        "units": "units per module",
        "actionLabel": "Start winch",
        "hints": [
          "Take 1 module off each side. You now have 1 module and 2 dots on the left. How many dots are on the right?",
          "Each module gives x units. In 2x + 2 = x + 11, subtract x from both sides. Now x + 2 = 11. Take 2 from both sides."
        ],
        "solution": "x = 9",
        "resolution": "Each module gives 9 units. On the left, 2 × 9 + 2 = 20. On the right, 9 + 11 = 20. The totals match! The winch pulls Lumen home.",
        "workbench": [
          {
            "equation": "2x + 2 = x + 11",
            "caption": "Each x is the power from 1 module. All 3 give the same power. Each dot adds 1 unit.",
            "leftLabel": "Left panel",
            "left": [
              {
                "label": "Modules",
                "unknowns": 2,
                "counters": 0
              },
              {
                "label": "Extra power",
                "unknowns": 0,
                "counters": 2
              }
            ],
            "rightLabel": "Right panel",
            "right": [
              {
                "label": "Module",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Extra power",
                "unknowns": 0,
                "counters": 11
              }
            ]
          },
          {
            "equation": "x + 2 = 11",
            "caption": "Take 1 module away from each side. One module and 2 extra units now equal 11 units.",
            "leftLabel": "Left panel",
            "left": [
              {
                "label": "Module",
                "unknowns": 1,
                "counters": 0
              },
              {
                "label": "Extra power",
                "unknowns": 0,
                "counters": 2
              }
            ],
            "rightLabel": "Right panel",
            "right": [
              {
                "label": "Extra power",
                "unknowns": 0,
                "counters": 11
              }
            ]
          },
          {
            "equation": "x = ?",
            "caption": "Take 2 dots away from each side. Count the dots that are left. That’s the power from 1 module.",
            "leftLabel": "Left panel",
            "left": [
              {
                "label": "Module",
                "unknowns": 1,
                "counters": 0
              }
            ],
            "rightLabel": "Right panel",
            "right": [
              {
                "label": "Count the dots",
                "unknowns": 0,
                "counters": 9
              }
            ]
          }
        ],
        "companionReaction": "Lumen is safe! Captain Vega wants to show you how you helped.",
        "requiredCrew": [
          "mike",
          "rae"
        ]
      },
      "setupHint": "Get the rescue cable from the rescue kit in the Cargo Hold."
    },
    {
      "id": "lookout",
      "title": "Lookout",
      "briefing": "Mike taps twice on the glass. A little gold light below the ship blinks twice.",
      "objective": "Talk to Mike.",
      "entryDialogue": "Mike is by the telescope. Ask him to watch the light for us.",
      "requiredRooms": [
        "docking-bay"
      ],
      "hotspots": [
        {
          "id": "mike",
          "title": "Mike",
          "description": "You opened the door! I’ll watch that light. Tell my sister Rae I’m safe. She’s in the Galley, our kitchen.",
          "kind": "character",
          "x": 349,
          "y": 103,
          "width": 131,
          "height": 226,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "scope",
          "title": "Telescope",
          "description": "A tiny light moves under the left wing. Mike turns the telescope to follow it.",
          "kind": "detail",
          "x": 52,
          "y": 121,
          "width": 281,
          "height": 211,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "knocks",
          "title": "Signal",
          "description": "Two taps. A pause. Two more taps. Mike’s note says, “Anyone there?”",
          "kind": "detail",
          "x": 483,
          "y": 122,
          "width": 111,
          "height": 144,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "lookout-exit",
          "title": "Galley",
          "description": "Rae is in the Galley.",
          "kind": "exit",
          "x": 690,
          "y": 98,
          "width": 88,
          "height": 172,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "galley"
        },
        {
          "id": "lookout-lift",
          "title": "Docking Bay",
          "description": "The crew lift runs on its own battery.",
          "kind": "exit",
          "x": 318,
          "y": 338,
          "width": 157,
          "height": 78,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "docking-bay"
        }
      ]
    },
    {
      "id": "galley",
      "title": "Galley",
      "briefing": "Rae, the pilot, has pushed the cards aside. She can steer the ship from the kitchen table.",
      "objective": "Check on Rae.",
      "entryDialogue": "Rae can keep the ship steady. Let’s ask her for help.",
      "requiredRooms": [],
      "activationId": "rae",
      "hotspots": [
        {
          "id": "rae",
          "title": "Rae",
          "description": "I can steer from here. Can you get my blue inhaler? It’s in the cabinet with the light on in Med Bay.",
          "kind": "character",
          "x": 395,
          "y": 128,
          "width": 158,
          "height": 213,
          "requiredItemId": "inhaler",
          "activationText": "Thanks! I’ll steer the ship and keep it steady.",
          "afterText": "I’ve got my inhaler. I’ll keep the ship steady while you pull in the cable.",
          "consumeItem": true,
          "availableAfterSolved": false
        },
        {
          "id": "cards",
          "title": "Card game",
          "description": "There are cards for five players. One set is tiny. The score is Rae 3, Lumen 19.",
          "kind": "detail",
          "x": 109,
          "y": 259,
          "width": 200,
          "height": 146,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "helm",
          "title": "Steering controls",
          "description": "The controls fold out of the table. Someone left a biscuit in the cup holder.",
          "kind": "detail",
          "x": 564,
          "y": 165,
          "width": 108,
          "height": 132,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "galley-exit",
          "title": "Med Bay",
          "description": "A green cross marks Med Bay.",
          "kind": "exit",
          "x": 688,
          "y": 67,
          "width": 110,
          "height": 122,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "med-bay"
        },
        {
          "id": "galley-lift",
          "title": "Docking Bay",
          "description": "The crew lift runs on its own battery.",
          "kind": "exit",
          "x": 322,
          "y": 336,
          "width": 152,
          "height": 77,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "docking-bay"
        },
        {
          "id": "galley-lab",
          "title": "Coolant Lab",
          "description": "The lift is locked. Open Mike’s door in the Docking Bay first.",
          "kind": "exit",
          "x": 8,
          "y": 329,
          "width": 101,
          "height": 88,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "coolant-lab"
        }
      ]
    },
    {
      "id": "med-bay",
      "title": "Med Bay",
      "briefing": "A green cross lights up the room. One cabinet has a light on inside.",
      "objective": "Find Rae’s inhaler.",
      "entryDialogue": "Rae puts a yellow star on her things. Can you spot one in the cabinet?",
      "requiredRooms": [],
      "hotspots": [
        {
          "id": "cabinet",
          "title": "Cabinet",
          "description": "There’s the yellow star! The blue inhaler has Rae’s name on it.",
          "kind": "pickup",
          "x": 372,
          "y": 100,
          "width": 200,
          "height": 182,
          "itemId": "inhaler",
          "activationText": "You found it! Take the inhaler to Rae in the Galley.",
          "afterText": "Only the yellow star is left here.",
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "bed",
          "title": "Bed",
          "description": "Someone tucked a soft toy moon into bed. Its tag says “For anyone far from home”.",
          "kind": "detail",
          "x": 29,
          "y": 199,
          "width": 291,
          "height": 166,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "monitor",
          "title": "Crew screen",
          "description": "All 3 people are on the ship. The screen counts their wristbands. The little robots don’t wear any.",
          "kind": "detail",
          "x": 578,
          "y": 106,
          "width": 107,
          "height": 139,
          "consumeItem": false,
          "availableAfterSolved": false
        },
        {
          "id": "med-exit",
          "title": "Galley",
          "description": "The Galley is next door.",
          "kind": "exit",
          "x": 690,
          "y": 65,
          "width": 88,
          "height": 106,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "galley"
        },
        {
          "id": "med-lift",
          "title": "Docking Bay",
          "description": "The crew lift runs on its own battery.",
          "kind": "exit",
          "x": 322,
          "y": 336,
          "width": 152,
          "height": 77,
          "consumeItem": false,
          "availableAfterSolved": false,
          "targetRoomId": "docking-bay"
        }
      ]
    }
  ],
  "items": [
    {
      "id": "multitool",
      "name": "Red tool",
      "description": "Use this tool to open the crank cover and fix the pump hose.",
      "icon": "tool"
    },
    {
      "id": "calibration-key",
      "name": "Brass key",
      "description": "This key opens the battery rack in the Shield Workshop.",
      "icon": "key"
    },
    {
      "id": "tether",
      "name": "Rescue cable",
      "description": "Hook this cable onto the winch in the Reactor Core. The winch pulls the cable in.",
      "icon": "tether"
    },
    {
      "id": "inhaler",
      "name": "Blue inhaler",
      "description": "Rae’s name is on the clip. Take the inhaler to her in the Galley.",
      "icon": "inhaler"
    }
  ],
  "completeDialogue": "Lumen is safe. Everyone is back on the ship. Let’s go home!",
  "reviewIntro": "You freed Mike in 5 clicks! That’s algebra. In 3 + x = 8, the letter x stands for the number of clicks you needed."
};
