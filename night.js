export const home = [8.6, 72, "Home", "Visit your pet"];
export const route = [
  [8.6, -24, "Tyler", "Mount Olive Special"],
  [39.4, -72, "Big Mike", "Double pepperoni"],
  [-39.4, -24, "Kelton", "Garlic & mushroom"],
  [-24, -72, "Tony Duncan", "Walk into Lantern Park"],
  [8.6, 24, "Pizza Wave", "Return to Chase"],
  home,
];
export const finds = [
  [
    -7,
    12,
    "Mango",
    "A JUUL with a Mango pod, sealed in a police evidence bag. The date is tomorrow.",
  ],
  [
    7,
    -36,
    "Cool Cucumber",
    "A pack of Cool Cucumber JUUL pods. Someone’s written “KEEP REFRIGERATED” on each one.",
  ],
  [
    55,
    -72,
    "Suorin Air",
    "A Suorin Air vape taped to a library card. The signature is yours.",
  ],
  [
    -55,
    -12,
    "ZYN",
    "A tin of ZYN pouches with a tiny, perfectly folded map of your apartment inside.",
  ],
  [
    -31,
    -80,
    "Nugblood",
    "A warped cassette labeled NUGBLOOD. The tape smells like a basement couch. The moon suddenly seems very close.",
  ],
];
export const mods = [
  ["Turbo", 30, "Faster pickup and a higher top speed"],
  ["Street kit", 25, "Tighter turns and stronger brakes"],
  ["Afterglow", 15, "Turquoise underglow and a roof strip"],
  ["Night scan", 20, "Track all missing curios on the map"],
  ["Slice launcher", 25, "J · Fires a hot slice at one zombie ahead"],
  ["Bass cannon", 45, "K · Clears zombies within 11 meters"],
];
export const tune = [1, 3, 2, 1];
export function script(id, d, late) {
  const pet = d ? "Clem" : "Winston";
  return [
    [
      [
        2,
        "Evening, " +
          (d ? "Josh" : "Malcolm") +
          ". Three pies. Twenty bucks in the cup holder. Hit G for gear and upgrades. I paid the mechanic in frogs.",
      ],
      [
        d,
        d
          ? "I counted four boxes. One’s breathing."
          : "Chase, the receipt says I delivered these in 1986. I wasn’t even a rumor yet.",
      ],
      [
        2,
        "MOI BOI got that new chicken jingle on Channel 12. Now every time it plays my garden gnomes turn to face the wall.",
      ],
      [
        7,
        "WAVE PUBLIC ACCESS   /   11:58 PM\nThis is a recording of your next shift. Please disregard any familiar voices.",
      ],
    ],
    [
      [
        3,
        "Slide her up on the stack. Twelve pies, untouched. Same number of years I’ve won “Most Likely to Return” at the Great Pickle Festival.",
      ],
      [
        d,
        d
          ? "Photo’s crooked. Is that a crown made of pickles?"
          : "I can account for eleven boxes. What’s knocking inside number twelve?",
      ],
      [
        3,
        "Took the Pickle Queen to prom in Mount Olive. She said, “Tyler, you’ll hear our song again when the dead get hungry.”",
      ],
      [
        3,
        "Well, that’s crazy as hell. There goes Delgado in a MOI BOI shirt. Haul ass, sea bass!",
      ],
      [3, "Tell Big Mike the Twelve are coming. He owes ’em a dance."],
    ],
    [
      [
        4,
        "Brother! Quick, look casual. No, less casual. Now we both look like we stole a boat.",
      ],
      [
        d,
        d
          ? "The Twelve are coming. You still doing that festival set?"
          : "Tyler sent me. Why are there twelve people dancing to a paused video game?",
      ],
      [
        4,
        "I sampled the Buc-ee’s door chime for a set back in South Carolina. Now the zombies in the park do the Gamecocks chant every time I boot up.",
      ],
      [
        4,
        "Check the tape Delgado left me. Dude breathes like a leaf blower but he can RUN.",
      ],
      [
        7,
        "CAM 04   /   PIZZA WAVE   /   00:00:00\nTwelve figures enter. Nobody leaves. Your car pulls up. You are still watching the tape.",
      ],
      [
        4,
        "That hood in the corner? The Intruder. Kelton knows him. I’m gonna go ahead and move.",
      ],
    ],
    [
      [
        5,
        "Hail, rider of the " +
          (d ? "silver" : "vermilion") +
          " steed. Hast thou the garlic butter? Mine last courier brought me a single wet napkin.",
      ],
      [
        d,
        d
          ? "Butter’s under the lid. That hooded guy’s been following me for six blocks."
          : "The Intruder’s in every frame of the tape. Even the blank ones. How?",
      ],
      [
        5,
        "He dwelleth in the space betwixt two notes. The chicken merchants cut a bar from their jingle, and lo, he found a room.",
      ],
      [
        5,
        "Seek Tony Duncan in Lantern Park. His magic flute can mend the breach. Go afoot. The dead are terrible at parallel parking.",
      ],
    ],
    [
      [
        6,
        "You made it. I’m Tony Duncan. Flute player, composer, occasional sound tech for twelve very dead backup dancers.",
      ],
      [
        6,
        "I wrote the original tune. MOI BOI paid me in sandwiches and cut the ending for airtime. Guess who moved into the silence?",
      ],
      [
        d,
        d
          ? "Give me the count. I’ll drum it on the box."
          : "I can pick out the notes. What happens if I miss one?",
      ],
      [
        6,
        "We play it again. Even the zombies had to rehearse. Give my magic flute four notes and watch their feet. My flute works even if you spent every tip on your car.",
      ],
    ],
    [
      [
        2,
        late
          ? "You’re late. I fired the clock. It’s outside looking for work."
          : "Made good time! Gerald swallowed the minute hand. Best frog I ever hired.",
      ],
      [
        d,
        d
          ? "Tape’s gone quiet. Is that my front door on the monitor?"
          : "The zombies went back to sleep. Why’s the shop TV showing my living room?",
      ],
      [
        7,
        "HOME VIDEO   /   12:01 AM\n" +
          pet.toUpperCase() +
          " IS SAFE. THE PERSON HOLDING THE CAMERA IS NOT YOU.",
      ],
      [
        2,
        "Go home. Give " +
          pet +
          " a little love for me. I’ll stay here and unplug the TV again.",
      ],
    ],
  ][id];
}

// [recipient, delivery, order, tip, dialogue]
export const lateOrders = [
  [
    3,
    route[0],
    "Dill pickle pie",
    32,
    "The stack’s a baker’s dozen now. Somebody downstairs keeps sliding a box back up through the floor.",
  ],
  [
    6,
    route[3],
    "Fire-roasted peppers",
    40,
    "I’m recording the owls. Listen close. That one’s doing a very respectable impression of your turn signal.",
  ],
  [
    4,
    route[1],
    "Backstage triple cheese",
    35,
    "I got the zombies a festival slot! They’re on after me. Technically they’ve been on since Thursday.",
  ],
  [
    5,
    route[2],
    "Garlic knots for two",
    30,
    "Hast thou a second receipt? My reflection hath lately begun insisting upon separate checks.",
  ],
  [
    3,
    [-8.6, 24, "Tyler at MOI BOI"],
    "Chicken & pickles",
    38,
    "The Pickle Queen dared me to order Pizza Wave to the chicken place. Haul ass, sea bass. They’ve seen us.",
  ],
  [
    4,
    [7.9, -72, "Mike · East gate"],
    "Midnight margherita",
    42,
    "I told Tony I’d bring the bass. He thought I meant a fish. Anyway, we’re doing both.",
  ],
  [
    5,
    [39.4, 24, "Kelton · East Avenue"],
    "Rosemary flatbread",
    36,
    "Behold, the enchanted carriage! Upon my oath, thy little roof lantern hath guided me home thrice.",
  ],
  [
    6,
    route[3],
    "Campfire special",
    40,
    "A tip for the road. Take the north exit. Up there the only thing answering your radio is the valley.",
  ],
];
