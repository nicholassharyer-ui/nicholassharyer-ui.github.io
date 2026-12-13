// NEW (2026-12-12): Accessories, rewards you earn by studying.
//
// Every accessory is FREE: you unlock it by reaching a goal (sessions,
// streaks, collecting pets...). Your pet can wear one per slot:
//   head - hats and crowns (a hat replaces the graduation cap)
//   face - glasses
//   neck - bow ties, scarves and medals
//
// Each accessory has:
//   id, name, slot
//   color   - the colour its name is written in, in the Wardrobe
//   goal    - text that says how to unlock it
//   earned  - a function that answers "has the player unlocked this?" (true/false)
//   art     - the drawing, on the same 200 x 200 grid as the pets.
//             Head art is drawn for a head whose top is at y = 66; it gets
//             moved up or down to fit each body shape (see HEAD_TOPS).

// Where the top of each body shape is, so hats sit on the head
const HEAD_TOPS = { round: 66, tall: 58, wide: 70, pear: 62, ghost: 58, drop: 56 };

// Points for a star shape centred on (x, y), for the Star Shades
function starPoints(x, y, outer, inner) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;         // alternate: tip, dip, tip, dip...
    const angle = Math.PI * (i * 36 - 90) / 180;   // start pointing straight up
    points.push((x + r * Math.cos(angle)).toFixed(1) + "," + (y + r * Math.sin(angle)).toFixed(1));
  }
  return points.join(" ");
}

// CHANGED (2026-12-12): the "Finish N sessions" goals count data.fullSessions, sessions of
// 15 minutes or more (like the Milestone Journal does), so tiny 5-minute sessions can't
// unlock them in no time. Everyone's older sessions were 25 minutes, so they all still count.
const ACCESSORIES = [
  // ----- Head -----
  {
    id: "partyhat", name: "Party Hat", slot: "head", color: "#d6488f",
    goal: "Finish your first session (15+ min)",
    earned: () => data.fullSessions >= 1,
    art: `<polygon points="84,76 100,30 116,76" fill="#ff8fb1" stroke="auto" />
      <circle cx="94" cy="62" r="3" fill="#ffd84d" /><circle cx="104" cy="50" r="3" fill="#7fd6ff" />
      <circle cx="106" cy="68" r="3" fill="#7cc35b" />
      <circle cx="100" cy="30" r="6" fill="#ffd84d" stroke="auto" />`,
  },
  {
    id: "beanie", name: "Cozy Beanie", slot: "head", color: "#2f6fb0",
    goal: "Reach a 3-day streak",
    earned: () => data.bestStreak >= 3,
    art: `<path d="M68 80 Q68 42 100 42 Q132 42 132 80 Z" fill="#5aa0d9" stroke="auto" />
      <rect x="64" y="72" width="72" height="14" rx="7" fill="#3f7fb8" stroke="auto" />
      <circle cx="100" cy="40" r="9" fill="#ffffff" stroke="auto" />`,
  },
  {
    id: "flowercrown", name: "Flower Crown", slot: "head", color: "#c2407a",
    goal: "Finish 10 sessions (15+ min)",
    earned: () => data.fullSessions >= 10,
    art: [68, 84, 100, 116, 132].map((x, i) => `
      <circle cx="${x}" cy="${i === 2 ? 66 : i % 4 === 0 ? 74 : 69}" r="7"
              fill="${["#ff8fbf", "#ffd84d", "#b98cff", "#ffd84d", "#ff8fbf"][i]}" stroke="auto" />
      <circle cx="${x}" cy="${i === 2 ? 66 : i % 4 === 0 ? 74 : 69}" r="2.5" fill="#ffffff" />`).join(""),
  },
  {
    id: "wizardhat", name: "Wizard Hat", slot: "head", color: "#5b3fa8",
    goal: "Finish 25 sessions (15+ min)",
    earned: () => data.fullSessions >= 25,
    art: `<path d="M74 78 Q92 50 102 18 Q112 50 128 78 Z" fill="#6a4fb8" stroke="auto" />
      <ellipse cx="100" cy="78" rx="40" ry="8" fill="#5a3fa0" stroke="auto" />
      <path d="M98 44 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z" fill="#ffd84d" />
      <circle cx="110" cy="62" r="2.5" fill="#ffd84d" />`,
  },
  {
    id: "laurel", name: "Golden Laurel", slot: "head", color: "#a8790a",
    goal: "Raise a shiny pet",
    earned: () => (data.pet !== null && data.pet.shiny === true) || data.shelf.some(entry => entry.shiny),
    art: [0, 1, 2, 3, 4].map(i => {
      const angle = Math.PI * (200 + i * 16) / 180;      // leaves along an arc over the head
      const x = 100 + 40 * Math.cos(angle);
      const y = 96 + 40 * Math.sin(angle);
      return `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" transform="rotate(${200 + i * 16 + 60} ${x} ${y})"
                fill="#e8b93a" stroke="auto" />
        <ellipse cx="${200 - x}" cy="${y}" rx="8" ry="4" transform="rotate(${-(200 + i * 16 + 60)} ${200 - x} ${y})"
                fill="#e8b93a" stroke="auto" />`;
    }).join(""),
  },
  {
    id: "crown", name: "Royal Crown", slot: "head", color: "#b8860b",
    goal: "Reach a 14-day streak",
    earned: () => data.bestStreak >= 14,
    art: `<polygon points="72,80 72,50 86,64 100,42 114,64 128,50 128,80" fill="#f2c14e" stroke="auto" />
      <circle cx="100" cy="70" r="5" fill="#e8333a" stroke="auto" />
      <circle cx="84" cy="72" r="3.5" fill="#4fa3d1" /><circle cx="116" cy="72" r="3.5" fill="#4fa3d1" />`,
  },

  // ----- Face -----
  {
    id: "glasses", name: "Study Glasses", slot: "face", color: "#7a4a2a",
    goal: "Finish 5 sessions (15+ min)",
    earned: () => data.fullSessions >= 5,
    art: `<g fill="none" stroke="#5a3a22" stroke-width="3.5">
        <circle cx="76" cy="112" r="15" /><circle cx="124" cy="112" r="15" />
        <path d="M91 110 Q100 104 109 110" />
      </g>
      <circle cx="76" cy="112" r="13" fill="#ffffff" opacity="0.2" />
      <circle cx="124" cy="112" r="13" fill="#ffffff" opacity="0.2" />`,
  },
  {
    id: "starshades", name: "Star Shades", slot: "face", color: "#c43a7a",
    goal: "Graduate your first pet",
    earned: () => data.shelf.length >= 1,
    art: `<polygon points="${starPoints(76, 113, 18, 8)}" fill="#ff6fa8" stroke="auto" />
      <polygon points="${starPoints(124, 113, 18, 8)}" fill="#ff6fa8" stroke="auto" />
      <polygon points="${starPoints(76, 113, 11, 5)}" fill="#2a2440" />
      <polygon points="${starPoints(124, 113, 11, 5)}" fill="#2a2440" />
      <path d="M92 110 L108 110" stroke="#c43a7a" stroke-width="3" />`,
  },
  {
    id: "monocle", name: "Fancy Monocle", slot: "face", color: "#8a6a1a",
    goal: "Finish 50 sessions (15+ min)",
    earned: () => data.fullSessions >= 50,
    art: `<circle cx="124" cy="112" r="15" fill="none" stroke="#c9a227" stroke-width="3.5" />
      <circle cx="124" cy="112" r="13" fill="#ffffff" opacity="0.25" />
      <path d="M137 120 Q146 140 136 156" stroke="#c9a227" stroke-width="2" fill="none" />`,
  },

  // ----- Neck -----
  {
    id: "bowtie", name: "Bow Tie", slot: "neck", color: "#c62828",
    goal: "Reach a 2-day streak",
    earned: () => data.bestStreak >= 2,
    art: `<polygon points="100,150 78,139 78,161" fill="#d9473f" stroke="auto" />
      <polygon points="100,150 122,139 122,161" fill="#d9473f" stroke="auto" />
      <circle cx="100" cy="150" r="5.5" fill="#b8323a" stroke="auto" />`,
  },
  {
    id: "scarf", name: "Cozy Scarf", slot: "neck", color: "#3f8a4a",
    goal: "Finish 15 sessions (15+ min)",
    earned: () => data.fullSessions >= 15,
    art: `<path d="M44 140 Q100 162 156 140 L158 154 Q100 176 42 154 Z" fill="#5fae5a" stroke="auto" />
      <rect x="124" y="150" width="16" height="30" rx="4" transform="rotate(-10 132 150)" fill="#5fae5a" stroke="auto" />
      <path d="M70 150 L72 164 M100 154 L100 168" stroke="#ffffff" stroke-width="4" />`,
  },
  {
    id: "medal", name: "Gold Medal", slot: "neck", color: "#a8790a",
    goal: "Collect 3 species",
    earned: () => countCollected() >= 3,
    art: `<polygon points="84,142 92,142 102,162 94,162" fill="#4fa3d1" stroke="auto" />
      <polygon points="116,142 108,142 98,162 106,162" fill="#d9473f" stroke="auto" />
      <circle cx="100" cy="168" r="10" fill="#f2c14e" stroke="auto" />
      <path d="M98 168 l2 -5 l2 5 l5 1 l-5 1 l-2 5 l-2 -5 l-5 -1 z" fill="#fff6c2" />`,
  },
];

function findAccessory(id) {
  return ACCESSORIES.find(a => a.id === id);
}

// The ids of every accessory unlocked so far
function earnedAccessories() {
  return ACCESSORIES.filter(a => a.earned()).map(a => a.id);
}

// Draws an outfit ({ head, face, neck }, each an accessory id or null) for a species.
// Head things are moved so they sit on top of this species' head.
function buildOutfit(outfit, species) {
  if (!outfit) {
    return "";
  }
  let drawing = "";
  for (const slot of ["neck", "face", "head"]) {     // head last, so hats sit on top
    const accessory = outfit[slot] ? findAccessory(outfit[slot]) : undefined;
    if (accessory === undefined) {
      continue;                                       // "continue" skips to the next slot
    }
    if (slot === "head") {
      const shift = (HEAD_TOPS[species.shape] || 66) - 66;
      drawing += `<g transform="translate(0 ${shift})">${accessory.art}</g>`;
    } else {
      drawing += accessory.art;
    }
  }
  return drawing;
}
