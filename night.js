export const home = [8.6, 72, "Home", "Visit your pet"];
export const route = [
  [8.6, -24, "Tyler", "Mount Olive Special"],
  [39.4, -72, "Big Mike", "Double pepperoni"],
  [-39.4, -24, "Kelton", "Garlic & mushroom"],
  [-33, -72, "Tony Duncan", "Lantern Park · west path"],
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
  ["Slice launcher", 25, "Rapid fire · upgrades your loaner"],
  ["Bass cannon", 45, "K · Clears zombies within 11 meters"],
];
export const tune = [1, 3, 2, 1];
export function script(id, d, late) {
  const pet = d ? "Clem" : "Winston";
  return [
    [
      [
        2,
        "Three pies. Last run before I lock up. Gerald’s been croaking at the TV again. He only does that when the weather’s about to get personal.",
      ],
      [
        d,
        d
          ? "Chase. Your TV’s unplugged."
          : "These receipts are dated 1986. Why’s my name on the bottom?",
      ],
      [
        2,
        "That’s the year Channel 12 went dark. MOI BOI just dug up their old chicken ad. Ever since, I keep seeing folks out there with their faces on wrong.",
      ],
      [
        7,
        "WAVE PUBLIC ACCESS   /   11:58 PM\nThis is a recording of your next shift. Please disregard any familiar voices.",
      ],
    ],
    [
      [
        3,
        "Easy on the stack. Twelve pies now. Haven’t opened a one. Every time I lift a lid, somebody on the other side lifts theirs.",
      ],
      [
        d,
        d
          ? "Eleven empty chairs. Who’s sitting in yours?"
          : "The same name’s on every order. Who’s Delgado?",
      ],
      [
        3,
        "Channel 12’s night engineer. He put twelve dancers on live TV back in ’86. One second they’re doing the two-step. Next second the studio’s empty.",
      ],
      [
        3,
        "My prom date, the Pickle Queen of Mount Olive, saw it happen. Every year at the festival she swears she still hears ’em singing for supper.",
      ],
      [
        3,
        "That’s crazy as hell. There goes Delgado again. Haul ass, sea bass! Tell Big Mike the Twelve are coming.",
      ],
    ],
    [
      [4, "Brother, look casual. Less casual. You look like we stole a boat."],
      [
        d,
        d
          ? "Tyler says the Twelve are coming. I count thirteen shadows."
          : "Why are there thirteen shadows? Tyler said twelve.",
      ],
      [
        4,
        "I sampled an old Buc-ee’s door chime for my festival set. Mixed in that MOI BOI ad. Something in the static started singing harmony.",
      ],
      [
        7,
        "CAM 04   /   1986   /   FRAME 012\nTwelve dancers. Thirteen shadows. The hood turns toward the camera. The dancers turn to snow.",
      ],
      [
        4,
        "Delgado stole my master tape and sold it to MOI BOI. Left me this copy. Listen to him breathing. Man sounds like a hot GameCube.",
      ],
      [
        4,
        "Kelton calls the hood the Intruder. Ask him about the missing verse. I’m gonna go ahead and move.",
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
          ? "Butter’s under the lid. Hood’s across the street. Talk fast."
          : "I hear breathing in the gap before the last verse. Whose is it?",
      ],
      [
        5,
        "Delgado cut four notes from the song to sell more airtime. In that silence the Intruder made his dwelling. Twelve souls he took for company.",
      ],
      [
        5,
        "Now each replay copies another street, another face. Even thy hearth. The tall ones are his poor imitations. I know not whether they seek aid or prey.",
      ],
      [
        5,
        "Seek Tony Duncan at Lantern Park. Guard his transmitter, or learn his song. The man hath excellent pitch and a truly lamentable taste in hats.",
      ],
    ],
    [
      [
        6,
        "The park’s old broadcast tower is still live. Those zombies are copies of the Twelve. The real dancers are alive inside the recording.",
      ],
      [
        6,
        "I wrote that tune for my magic flute. Delgado promised the Intruder one more driver if it let him walk free. Guess whose name he put on the receipt?",
      ],
      [
        d,
        d
          ? "I’ll take the night shift. You get them out."
          : "That explains the date. If the tape can copy me, can we send something back?",
      ],
      [
        6,
        "Exactly. Protect the transmitter while I rescue the dancers, or play along and we’ll carry them out on the melody. Either way, you’ll need to finish the song at the shop.",
      ],
    ],
    [
      [
        2,
        late
          ? "You’re late. I fired the clock. It’s outside looking for work."
          : "Right on time. I let Gerald guard the fuse box. Best frog I ever hired.",
      ],
      [
        2,
        "Delgado came in wheezing, dropped the original tape and tried to bolt. Turns out twelve very hungry dancers can run faster. They took him to the station.",
      ],
      [
        7,
        "FEED B   /   YOUR LIVING ROOM\nA hood bends over " +
          pet.toUpperCase() +
          ". Behind it, the window looks out on this very shop.",
      ],
      [
        d,
        d
          ? "That’s a set. " + pet + " is safe. Hand me the tape."
          : "It copied the room but forgot the rain. That’s how it wants me to come inside.",
      ],
      [
        2,
        "Tony’s patched us into Channel 12. Play those four notes over the cut. I’ll pull the plug when the song ends.",
      ],
    ],
  ][id];
}
export function finale(d) {
  return [
    [
      7,
      "CHANNEL 12   /   FINAL TRANSMISSION\nThe hood folds flat against the glass. Four notes play. The thirteenth shadow disappears.",
    ],
    [
      6,
      "All twelve dancers made it home. Tyler finally opened the boxes. You should’ve seen their faces when they found out pineapple was an option.",
    ],
    [
      2,
      "Tape’s erased. Tower’s off. MOI BOI agreed to pay Tony every cent in royalties. Even the gnomes are facing the right way.",
    ],
    [
      d,
      d
        ? "Clem’s on the answering machine. That’s my bird. Nobody else whistles that badly."
        : "The receipt’s blank now. I think I’ll take Winston out before the rain stops.",
    ],
    [
      2,
      "You’re off the clock. Take the warm one on the counter. That’s yours.",
    ],
  ];
}
// [recipient, delivery, order, tip, dialogue]
export const lateOrders = [
  [
    3,
    route[0],
    "Dill pickle pie",
    32,
    "We ate the whole stack. Now I’ve got twelve pen pals and an empty living room.",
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
    "I got the dancers a festival slot! They’re on after me. Technically they’ve been on since Thursday.",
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
