// NEW (2026-12-12): The Milestone Journal (achievements).
//
// 30 milestones you earn just by studying. They're free, they unlock by
// themselves (no "claim" button), and they're only for fun: no XP bonuses.
//
// This file has six parts:
//   1. Rarities and categories (colours and badge shapes)
//   2. The badge drawings (SVG, like the pets)
//   3. The list of milestones
//   4. Saving, and working out progress from your past studying
//   5. Tracking: little "hooks" that script.js, history.js and share.js call
//   6. The Journal drawer, the pop-up notices and the share card badges
//
// Everything is saved inside the normal save (data.milestones):
//   unlocked     - { id: { date } } for every milestone earned. date is "2026-12-12",
//                  or null if it was earned before the Journal existed and we can't tell when
//   unseen       - ids earned since you last opened the Journal (the little dot)
//   showcase     - up to 3 ids pinned to your share card
//   studyDays    - every day you finished a session (each day only once)
//   extraDays    - study days from before we kept that list (worked out from your best streak)
//   discovered   - every species you've hatched
//   evolvedPets  - the ids of pets that evolved since the Journal began
//   evolutionsBefore - pets that evolved before the Journal began
//   bestPetSessions  - the most sessions you've done with one single pet
//   phases       - which times of day (dawn, day, sunset, night) you studied in today
//   flags        - one-off moments (equipped an accessory, early bird...) and their date

// ===== 1. Rarities and categories =====

// Each rarity has three colours: light (badge middle), mid (badge rim) and dark (outlines and text)
const RARITIES = {
  common:    { name: "Common",    light: "#f1eeea", mid: "#c3bcb2", dark: "#6f6860" },
  uncommon:  { name: "Uncommon",  light: "#e2efdb", mid: "#93bb88", dark: "#466f40" },
  rare:      { name: "Rare",      light: "#dbe9f7", mid: "#7eaad6", dark: "#365f8f" },
  epic:      { name: "Epic",      light: "#ebe1f7", mid: "#a98cdb", dark: "#5f4398" },
  legendary: { name: "Legendary", light: "#fcefc4", mid: "#e0b13c", dark: "#8a6008" },
};
// The colours of a secret milestone you haven't found yet
const MYSTERY = { light: "#efeaf4", mid: "#bcb0cc", dark: "#6a5d80" };

// Which order the rarities go in (used to pick the "best" colour for a group notice)
const RARITY_ORDER = ["common", "uncommon", "rare", "epic", "legendary"];

// Each category has its own badge shape, so you can tell them apart at a glance
const CATEGORIES = {
  focus:       { name: "Focus",       emoji: "⏳", frame: "circle" },
  consistency: { name: "Consistency", emoji: "📅", frame: "square" },
  pets:        { name: "Pets",        emoji: "🐾", frame: "shield" },
  collection:  { name: "Collection",  emoji: "🥚", frame: "hexagon" },
  secret:      { name: "Secret",      emoji: "🔮", frame: "diamond" },
};

// ===== 2. The badge drawings =====
// Badges are drawn on a 100 × 100 grid. "currentColor" means "the badge's
// outline colour", which is set on the whole badge from its rarity.

// The outside shape of each kind of badge. "attrs" is the colour settings to use.
const FRAMES = {
  circle:  attrs => `<circle cx="50" cy="50" r="44" ${attrs} />`,
  square:  attrs => `<rect x="7" y="7" width="86" height="86" rx="20" ${attrs} />`,
  shield:  attrs => `<path d="M50 5 L89 17 V47 Q89 78 50 95 Q11 78 11 47 V17 Z" ${attrs} />`,
  hexagon: attrs => `<polygon points="50,4 90,27 90,73 50,96 10,73 10,27" ${attrs} />`,
  diamond: attrs => `<rect x="19" y="19" width="62" height="62" rx="12" transform="rotate(45 50 50)" ${attrs} />`,
};

// A heart shape centred on (x, y). s is how big it is.
function heartPath(x, y, s) {
  return `M${x} ${y + s * 0.9} C${x - s * 1.4} ${y + s * 0.1} ${x - s * 0.9} ${y - s} ${x} ${y - s * 0.35}
    C${x + s * 0.9} ${y - s} ${x + s * 1.4} ${y + s * 0.1} ${x} ${y + s * 0.9} Z`;
}

// Shortcuts for the outline settings, so the drawings below stay readable
const LINE = `stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const THIN = `stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const SPARK = "l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z";   // a little 4-point star

// One small picture for every milestone
const ICONS = {
  footprints: `
    <ellipse cx="40" cy="60" rx="7.5" ry="11" transform="rotate(-12 40 60)" fill="#f2b38a" ${LINE} />
    <ellipse cx="61" cy="44" rx="7.5" ry="11" transform="rotate(12 61 44)" fill="#f2b38a" ${LINE} />
    <g fill="#f2b38a" ${THIN}>
      <circle cx="33" cy="45" r="2.8" /><circle cx="39" cy="43" r="2.8" /><circle cx="45" cy="44.5" r="2.8" />
      <circle cx="57" cy="29" r="2.8" /><circle cx="63" cy="28" r="2.8" /><circle cx="69" cy="30.5" r="2.8" />
    </g>`,
  notes: `
    <path d="M42 66 V34 L66 27 V59" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    <path d="M42 34 L66 27" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
    <ellipse cx="36" cy="66" rx="8" ry="6" transform="rotate(-20 36 66)" fill="#8f7be0" ${LINE} />
    <ellipse cx="60" cy="59" rx="8" ry="6" transform="rotate(-20 60 59)" fill="#8f7be0" ${LINE} />`,
  padlock: `
    <path d="M38 47 V38 A12 12 0 0 1 62 38 V47" fill="none" stroke="currentColor" stroke-width="5" />
    <rect x="30" y="45" width="40" height="30" rx="7" fill="#f2c14e" ${LINE} />
    <circle cx="50" cy="57" r="4.5" fill="currentColor" />
    <rect x="48" y="58" width="4" height="9" rx="2" fill="currentColor" />`,
  target: `
    <circle cx="48" cy="54" r="23" fill="#ffffff" ${LINE} />
    <circle cx="48" cy="54" r="16" fill="#e8574a" />
    <circle cx="48" cy="54" r="9" fill="#ffffff" />
    <circle cx="48" cy="54" r="3.8" fill="#e8574a" />
    <path d="M48 54 L72 30" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    <path d="M69 25 L78 24 L77 33 L72 30 Z" fill="#5aa0d9" ${THIN} />`,
  pencil: `
    <g transform="rotate(40 50 52)">
      <rect x="43" y="26" width="15" height="40" fill="#f2c14e" ${LINE} />
      <line x1="50.5" y1="27" x2="50.5" y2="65" stroke="#d9a02c" stroke-width="2" />
      <rect x="43" y="18" width="15" height="9" rx="3" fill="#ff8fb1" ${LINE} />
      <path d="M43 66 L50.5 82 L58 66 Z" fill="#f5deb8" ${LINE} />
      <path d="M48 76.5 L50.5 82 L53 76.5 Z" fill="currentColor" />
    </g>
    <path d="M22 28 ${SPARK}" fill="#ffd84d" />`,
  tomato: `
    <circle cx="50" cy="56" r="22" fill="#e8574a" ${LINE} />
    <ellipse cx="41" cy="48" rx="6" ry="3.5" transform="rotate(-35 41 48)" fill="#ffffff" opacity="0.55" />
    <path d="M50 37 L42 31 L49 33 L51 26 L55 33 L63 30 L57 38 Z" fill="#5fae5a" ${THIN} />
    <path d="M51 32 Q52 25 57 23" stroke="#3f8a4a" stroke-width="3" fill="none" stroke-linecap="round" />`,
  mountain: `
    <path d="M18 76 L42 38 L53 54 L61 44 L82 76 Z" fill="#8fa3b8" ${LINE} />
    <path d="M42 38 L35 49 L40 47 L44 51 L48 46 Z" fill="#ffffff" />
    <line x1="42" y1="38" x2="42" y2="19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    <path d="M43 20 L58 24 L43 29 Z" fill="#e8574a" ${THIN} />`,
  clipboard: `
    <rect x="29" y="25" width="42" height="52" rx="6" fill="#c99a6b" ${LINE} />
    <rect x="34" y="32" width="32" height="40" rx="2" fill="#fffaf2" />
    <rect x="41" y="20" width="18" height="9" rx="3" fill="#a3a3a3" ${THIN} />
    <g stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M38 42 l3 3 l5 -6" stroke="#3f8f5a" /><line x1="50" y1="42" x2="61" y2="42" stroke="#c9b49c" />
      <path d="M38 52 l3 3 l5 -6" stroke="#3f8f5a" /><line x1="50" y1="52" x2="61" y2="52" stroke="#c9b49c" />
      <path d="M38 62 l3 3 l5 -6" stroke="#3f8f5a" /><line x1="50" y1="62" x2="61" y2="62" stroke="#c9b49c" />
    </g>`,
  stamp: `
    <rect x="42" y="16" width="16" height="22" rx="8" fill="#c2458a" ${LINE} />
    <rect x="33" y="37" width="34" height="9" rx="3" fill="#9a6a44" ${LINE} />
    <rect x="28" y="46" width="44" height="9" rx="2" fill="#5a3a22" ${LINE} />
    <path d="M37 69 l8 8 l17 -17" stroke="#3f8f5a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" />`,
  boomerang: `
    <path d="M26 70 Q27 32 66 26 Q75 26 72 33 Q47 39 39 68 Q36 77 30 75 Z" fill="#e89a4a" ${LINE} />
    <path d="M70 48 A16 16 0 0 1 60 70" stroke="currentColor" stroke-width="2.5" fill="none" stroke-dasharray="3 4" stroke-linecap="round" />
    <path d="M55 66 L60 71 L64 64" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />`,
  calendar: `
    <rect x="27" y="29" width="46" height="45" rx="7" fill="#fffaf2" ${LINE} />
    <path d="M27 36 A7 7 0 0 1 34 29 H66 A7 7 0 0 1 73 36 V43 H27 Z" fill="#e8574a" ${LINE} />
    <line x1="38" y1="24" x2="38" y2="33" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
    <line x1="62" y1="24" x2="62" y2="33" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
    <path d="M39 58 l7 7 l14 -14" stroke="#3f8f5a" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />`,
  bricks: `
    <g fill="#d9735a" ${THIN}>
      <rect x="22" y="60" width="18" height="12" rx="2" /><rect x="41" y="60" width="18" height="12" rx="2" />
      <rect x="60" y="60" width="18" height="12" rx="2" />
      <rect x="31.5" y="47" width="18" height="12" rx="2" /><rect x="50.5" y="47" width="18" height="12" rx="2" />
      <rect x="41" y="34" width="18" height="12" rx="2" />
    </g>
    <path d="M70 26 ${SPARK}" fill="#ffd84d" />`,
  heartbook: `
    <path d="M50 35 Q37 28 22 31 V71 Q37 68 50 75 Q63 68 78 71 V31 Q63 28 50 35 Z" fill="#fffaf2" ${LINE} />
    <line x1="50" y1="35" x2="50" y2="75" stroke="currentColor" stroke-width="2" />
    <g stroke="#c9b49c" stroke-width="2.2" stroke-linecap="round">
      <line x1="29" y1="42" x2="43" y2="44" /><line x1="29" y1="50" x2="43" y2="52" /><line x1="29" y1="58" x2="43" y2="60" />
    </g>
    <path d="${heartPath(64, 52, 9)}" fill="#e8574a" />`,
  candle: `
    <ellipse cx="50" cy="76" rx="19" ry="5" fill="#c9a227" ${LINE} />
    <rect x="41" y="44" width="18" height="31" rx="3" fill="#fff3d6" ${LINE} />
    <path d="M42 50 Q46 55 50 50 Q54 46 58 50" fill="none" stroke="#efd9a8" stroke-width="2.5" />
    <line x1="50" y1="44" x2="50" y2="38" stroke="currentColor" stroke-width="2" />
    <path d="M50 20 Q59 31 55 37 Q50 42 45 37 Q41 31 50 20 Z" fill="#ffb02e" stroke="#e86a1a" stroke-width="2" />
    <path d="M50 29 Q53.5 34 51.5 37 Q49 39 47.5 36.5 Q46.5 33 50 29 Z" fill="#fff3b0" />`,
  tree: `
    <rect x="45.5" y="52" width="9" height="25" rx="2" fill="#8a5a3a" ${LINE} />
    <g fill="currentColor"><circle cx="50" cy="38" r="18.5" /><circle cx="34" cy="50" r="13.5" /><circle cx="66" cy="50" r="13.5" /></g>
    <g fill="#5fae5a"><circle cx="50" cy="38" r="16" /><circle cx="34" cy="50" r="11" /><circle cx="66" cy="50" r="11" /></g>
    <g fill="#e8574a"><circle cx="42" cy="34" r="3" /><circle cx="60" cy="42" r="3" /><circle cx="33" cy="52" r="3" /><circle cx="54" cy="27" r="3" /></g>`,
  paw: `
    <ellipse cx="50" cy="61" rx="15" ry="13" fill="#c98a5a" ${LINE} />
    <g fill="#c98a5a" ${LINE}>
      <ellipse cx="31" cy="44" rx="6" ry="7.5" transform="rotate(-20 31 44)" />
      <ellipse cx="43" cy="33" rx="6" ry="7.5" transform="rotate(-6 43 33)" />
      <ellipse cx="57" cy="33" rx="6" ry="7.5" transform="rotate(6 57 33)" />
      <ellipse cx="69" cy="44" rx="6" ry="7.5" transform="rotate(20 69 44)" />
    </g>`,
  sprout: `
    <path d="M36 60 H64 L60 78 H40 Z" fill="#d9735a" ${LINE} />
    <rect x="33" y="55" width="34" height="8" rx="2.5" fill="#ea8f6e" ${LINE} />
    <path d="M50 55 V36" stroke="#3f8a4a" stroke-width="3.5" stroke-linecap="round" />
    <path d="M50 42 Q35 41 32 27 Q47 26 50 42 Z" fill="#7cc35b" ${THIN} />
    <path d="M50 38 Q63 34 68 21 Q53 21 50 38 Z" fill="#7cc35b" ${THIN} />`,
  gradcap: `
    <path d="M33 50 V62 Q50 71 67 62 V50 L50 57 Z" fill="#5a4030" ${LINE} />
    <polygon points="18,43 50,30 82,43 50,56" fill="#3d2a1e" ${LINE} />
    <path d="M76 45 V61" stroke="#f2c14e" stroke-width="3" stroke-linecap="round" />
    <circle cx="76" cy="64" r="4" fill="#f2c14e" />`,
  butterfly: `
    <path d="M50 50 Q31 20 22 36 Q18 52 50 53 Z" fill="#b98cff" ${LINE} />
    <path d="M50 50 Q69 20 78 36 Q82 52 50 53 Z" fill="#b98cff" ${LINE} />
    <path d="M50 53 Q29 56 31 69 Q38 78 50 56 Z" fill="#ff9ad5" ${LINE} />
    <path d="M50 53 Q71 56 69 69 Q62 78 50 56 Z" fill="#ff9ad5" ${LINE} />
    <circle cx="33" cy="38" r="3.5" fill="#ffffff" opacity="0.7" /><circle cx="67" cy="38" r="3.5" fill="#ffffff" opacity="0.7" />
    <ellipse cx="50" cy="53" rx="3.5" ry="14" fill="#3d2a1e" />
    <path d="M48.5 40 Q45 31 40 28 M51.5 40 Q55 31 60 28" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" />`,
  hearts: `
    <path d="${heartPath(42, 55, 19)}" fill="#ff8fb1" ${LINE} />
    <path d="${heartPath(64, 40, 12)}" fill="#e8574a" ${LINE} />
    <ellipse cx="32" cy="48" rx="5" ry="3" transform="rotate(-35 32 48)" fill="#ffffff" opacity="0.6" />`,
  eggs: `
    <ellipse cx="31" cy="58" rx="12" ry="16" fill="#fde6b0" ${LINE} />
    <ellipse cx="69" cy="58" rx="12" ry="16" fill="#f5c7d9" ${LINE} />
    <ellipse cx="50" cy="50" rx="13" ry="17.5" fill="#bfe3f5" ${LINE} />
    <circle cx="27" cy="54" r="3" fill="#f2b34e" /><circle cx="35" cy="64" r="2.5" fill="#f2b34e" />
    <circle cx="46" cy="45" r="3.5" fill="#6fb3de" /><circle cx="55" cy="57" r="3" fill="#6fb3de" />
    <circle cx="72" cy="52" r="3" fill="#e57fa6" /><circle cx="66" cy="64" r="2.5" fill="#e57fa6" />`,
  magnifier: `
    <line x1="58" y1="58" x2="75" y2="75" stroke="#8a5a3a" stroke-width="9" stroke-linecap="round" />
    <line x1="58" y1="58" x2="75" y2="75" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.4" />
    <circle cx="44" cy="44" r="18" fill="#d6ecf8" stroke="currentColor" stroke-width="4" />
    <path d="M33 40 A12 12 0 0 1 41 32" stroke="#ffffff" stroke-width="3.5" fill="none" stroke-linecap="round" />
    <path d="M44 44 ${SPARK}" fill="#f2c14e" />`,
  jar: `
    <path d="M32 38 H68 Q73 40 73 47 V70 Q73 77 66 77 H34 Q27 77 27 70 V47 Q27 40 32 38 Z" fill="#d6ecf8" ${LINE} />
    <rect x="33" y="28" width="34" height="10" rx="3" fill="#b98a5a" ${LINE} />
    <g fill="#ffd84d"><circle cx="40" cy="56" r="3.5" /><circle cx="56" cy="50" r="3" /><circle cx="60" cy="66" r="3.5" /><circle cx="45" cy="68" r="2.5" /></g>
    <g fill="#ffd84d" opacity="0.35"><circle cx="40" cy="56" r="7" /><circle cx="60" cy="66" r="7" /></g>
    <path d="M33 46 V64" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.8" />`,
  halfmoon: `
    <circle cx="50" cy="50" r="23" fill="#fffaf2" />
    <path d="M50 27 A23 23 0 0 1 50 73 Z" fill="#a98cdb" />
    <circle cx="50" cy="50" r="23" fill="none" ${LINE} />
    <line x1="50" y1="27" x2="50" y2="73" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" />
    <path d="M30 20 ${SPARK}" fill="#ffd84d" />`,
  globe: `
    <path d="M28 46 A23 23 0 0 0 66 66" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" />
    <path d="M50 70 V78 M39 79 H61" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
    <circle cx="50" cy="46" r="19" fill="#7fc4e8" ${LINE} />
    <path d="M37 37 Q44 32 49 39 Q47 46 40 46 Q34 43 37 37 Z" fill="#7cc35b" ${THIN} />
    <path d="M53 49 Q61 45 65 51 Q61 61 55 59 Q51 55 53 49 Z" fill="#7cc35b" ${THIN} />`,
  bow: `
    <path d="M47 53 L39 75 L45 71 L49 76 L52 55 Z" fill="#e86a9a" ${LINE} />
    <path d="M53 53 L61 75 L55 71 L51 76 L48 55 Z" fill="#e86a9a" ${LINE} />
    <path d="M50 49 L27 36 Q20 49 27 62 Z" fill="#ff8fb1" ${LINE} />
    <path d="M50 49 L73 36 Q80 49 73 62 Z" fill="#ff8fb1" ${LINE} />
    <circle cx="50" cy="49" r="7" fill="#e86a9a" ${LINE} />`,
  rainbow: `
    <g fill="none" stroke-width="6" stroke-linecap="butt">
      <path d="M20 66 A30 30 0 0 1 80 66" stroke="#e8574a" />
      <path d="M26 66 A24 24 0 0 1 74 66" stroke="#f2a03b" />
      <path d="M32 66 A18 18 0 0 1 68 66" stroke="#ffd84d" />
      <path d="M38 66 A12 12 0 0 1 62 66" stroke="#7cc35b" />
    </g>
    <g fill="#ffffff" ${THIN}><circle cx="20" cy="68" r="7" /><circle cx="28" cy="70" r="6" /><circle cx="80" cy="68" r="7" /><circle cx="72" cy="70" r="6" /></g>`,
  earlybird: `
    <circle cx="68" cy="32" r="10" fill="#ffd84d" />
    <g stroke="#f2a03b" stroke-width="2.5" stroke-linecap="round">
      <line x1="68" y1="16" x2="68" y2="19" /><line x1="82" y1="24" x2="79.5" y2="25.5" /><line x1="84" y1="38" x2="81" y2="37" />
    </g>
    <path d="M40 72 V78 M50 72 V78" stroke="#f2a03b" stroke-width="3" stroke-linecap="round" />
    <circle cx="45" cy="56" r="17" fill="#7fc4e8" ${LINE} />
    <path d="M36 56 Q44 48 53 58 Q44 65 36 56 Z" fill="#5aa0d9" ${THIN} />
    <polygon points="61,50 70,53 61,57" fill="#f2a03b" ${THIN} />
    <circle cx="53" cy="48" r="2.5" fill="#3d2a1e" />`,
  sunmoon: `
    <g stroke="#f2a03b" stroke-width="2.5" stroke-linecap="round">
      <line x1="36" y1="27" x2="36" y2="31" /><line x1="20" y1="44" x2="24" y2="44" /><line x1="36" y1="61" x2="36" y2="57" />
      <line x1="24" y1="32" x2="27" y2="35" /><line x1="24" y1="56" x2="27" y2="53" />
    </g>
    <circle cx="37" cy="44" r="11" fill="#ffd84d" ${LINE} />
    <path d="M66 36 A17 17 0 1 0 74 66 A13 13 0 1 1 66 36 Z" fill="#b3a9f5" ${LINE} />
    <path d="M56 70 ${SPARK}" fill="#fff3b0" />`,
  camera: `
    <rect x="38" y="29" width="16" height="9" rx="2" fill="#6b7a8f" ${LINE} />
    <rect x="23" y="36" width="54" height="37" rx="8" fill="#6b7a8f" ${LINE} />
    <circle cx="50" cy="55" r="13" fill="#2a2440" stroke="#fffaf2" stroke-width="3" />
    <circle cx="46" cy="51" r="3.5" fill="#ffffff" opacity="0.7" />
    <circle cx="69" cy="44" r="3" fill="#ffd84d" />`,
  mystery: `
    <path d="M39 40 Q39 27 50 27 Q61 27 61 38 Q61 45 53 49 Q50 51 50 57" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="50" cy="70" r="5" fill="currentColor" />`,
};

// Builds a whole badge as SVG code. "hidden" = a secret you haven't found
// (drawn as a mystery "?"). size = how many pixels wide it should be.
let badgeCount = 0;   // gives each badge's gradient its own id
function badgeSVG(milestone, hidden = false, size = 100) {
  const colors = hidden ? MYSTERY : RARITIES[milestone.rarity];
  const frame = FRAMES[CATEGORIES[milestone.category].frame];
  const icon = hidden ? ICONS.mystery : ICONS[milestone.icon];
  const legendary = !hidden && milestone.rarity === "legendary";
  badgeCount = badgeCount + 1;
  const id = "badge-shine-" + badgeCount;

  // Legendary badges get two ribbon tails behind them and a few sparkles
  const ribbons = legendary ? `
    <path d="M34 66 L25 97 L36 91 L42 98 L50 70 Z" fill="${colors.mid}" stroke="${colors.dark}" stroke-width="2" stroke-linejoin="round" />
    <path d="M66 66 L75 97 L64 91 L58 98 L50 70 Z" fill="${colors.mid}" stroke="${colors.dark}" stroke-width="2" stroke-linejoin="round" />` : "";
  const sparkles = legendary ? `
    <g fill="#fff6c8" stroke="${colors.dark}" stroke-width="1">
      <path d="M84 8 ${SPARK}" /><path d="M6 20 ${SPARK}" /><path d="M86 74 ${SPARK}" />
    </g>` : "";

  // Layers: rim (a shiny gradient), the light middle, a dashed "stitched" line, then the picture.
  // "translate(50 50) scale(0.86) translate(-50 -50)" shrinks a shape towards the middle.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" color="${colors.dark}">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${mixColor(colors.mid, "#ffffff", 0.45)}" />
        <stop offset="0.5" stop-color="${colors.mid}" />
        <stop offset="1" stop-color="${mixColor(colors.mid, "#000000", 0.12)}" />
      </linearGradient>
    </defs>
    ${ribbons}
    ${frame(`fill="url(#${id})" stroke="${colors.dark}" stroke-width="2.5" stroke-linejoin="round"`)}
    <g transform="translate(50 50) scale(0.84) translate(-50 -50)">${frame(`fill="${colors.light}"`)}</g>
    <g transform="translate(50 50) scale(0.92) translate(-50 -50)">${frame(`fill="none" stroke="${colors.dark}" stroke-width="1.4" stroke-dasharray="2 3.5" opacity="0.45"`)}</g>
    <g transform="translate(50 50) scale(0.7) translate(-50 -50)">${icon}</g>
    ${sparkles}
  </svg>`;
}

// ===== 3. The milestones =====
// Each milestone has:
//   id, name, category, rarity, icon (from ICONS)
//   text     - what you need to do
//   goal     - the number to reach (a function if it can change, like "all species")
//   unit     - the word after the progress numbers ("7 / 10 sessions")
//   progress - a function that works out how far along you are right now
//   hint     - (secret milestones only) a vague clue shown until you find it
//   flag     - (some) which one-off moment in data.milestones.flags unlocks it
//
// To add a milestone later, just add another entry to this list.

// Little helpers for the progress functions. "m()" is short for your milestone save.
const m = () => data.milestones;
const studyDayCount = () => m().studyDays.length + m().extraDays;
const flagCount = name => (m().flags[name] ? 1 : 0);
const isPetGraduate = () => data.pet !== null && getStageIndex(data.pet.xp) === STAGES.length - 1;

// CHANGED (2026-12-12): session milestones count data.fullSessions, focus sessions of
// 15 minutes or more. Shorter ones still count as study days (Consistency).
const MILESTONES = [
  // --- Focus & Productivity ---
  { id: "baby-steps", name: "Baby Steps", category: "focus", rarity: "common", icon: "footprints",
    text: "Complete 1 focus session (15+ min)", goal: 1, unit: "session", progress: () => data.fullSessions },
  { id: "finding-my-rhythm", name: "Finding My Rhythm", category: "focus", rarity: "common", icon: "notes",
    text: "Complete 5 focus sessions (15+ min)", goal: 5, unit: "sessions", progress: () => data.fullSessions },
  { id: "locked-in", name: "Locked In", category: "focus", rarity: "common", icon: "padlock",
    text: "Complete 10 focus sessions (15+ min)", goal: 10, unit: "sessions", progress: () => data.fullSessions },
  { id: "in-the-zone", name: "In the Zone", category: "focus", rarity: "uncommon", icon: "target",
    text: "Complete 25 focus sessions (15+ min)", goal: 25, unit: "sessions", progress: () => data.fullSessions },
  { id: "academic-weapon", name: "Academic Weapon", category: "focus", rarity: "rare", icon: "pencil",
    text: "Complete 50 focus sessions (15+ min)", goal: 50, unit: "sessions", progress: () => data.fullSessions },
  { id: "focus-master", name: "Focus Master", category: "focus", rarity: "epic", icon: "tomato",
    text: "Complete 100 focus sessions (15+ min)", goal: 100, unit: "sessions", progress: () => data.fullSessions },
  { id: "mountain-of-progress", name: "A Mountain of Progress", category: "focus", rarity: "legendary", icon: "mountain",
    text: "Complete 250 focus sessions (15+ min)", goal: 250, unit: "sessions", progress: () => data.fullSessions },
  { id: "getting-things-done", name: "Getting Things Done", category: "focus", rarity: "uncommon", icon: "clipboard",
    text: "Tick off 10 tasks with the ✓ Done button", goal: 10, unit: "tasks", progress: () => data.tasksDone || 0 },
  { id: "task-terminator", name: "Task Terminator", category: "focus", rarity: "epic", icon: "stamp",
    text: "Tick off 100 tasks with the ✓ Done button", goal: 100, unit: "tasks", progress: () => data.tasksDone || 0 },

  // --- Consistency (days you studied, in total: a break never resets them) ---
  { id: "back-for-more", name: "Back for More", category: "consistency", rarity: "common", icon: "boomerang",
    text: "Study on 2 different days", goal: 2, unit: "days", progress: studyDayCount },
  { id: "little-every-day", name: "A Little Every Day", category: "consistency", rarity: "uncommon", icon: "calendar",
    text: "Study on 7 different days", goal: 7, unit: "days", progress: studyDayCount },
  { id: "building-a-habit", name: "Building a Habit", category: "consistency", rarity: "uncommon", icon: "bricks",
    text: "Study on 14 different days", goal: 14, unit: "days", progress: studyDayCount },
  { id: "studious-soul", name: "Studious Soul", category: "consistency", rarity: "rare", icon: "heartbook",
    text: "Study on 30 different days", goal: 30, unit: "days", progress: studyDayCount },
  { id: "dedication", name: "Dedication", category: "consistency", rarity: "epic", icon: "candle",
    text: "Study on 60 different days", goal: 60, unit: "days", progress: studyDayCount },
  { id: "part-of-the-routine", name: "Part of the Routine", category: "consistency", rarity: "legendary", icon: "tree",
    text: "Study on 100 different days", goal: 100, unit: "days", progress: studyDayCount },

  // --- Pet Companionship ---
  { id: "first-adventure", name: "Our First Adventure", category: "pets", rarity: "common", icon: "paw",
    text: "Complete a focus session (15+ min) with a pet", goal: 1, unit: "session", progress: () => data.fullSessions },
  { id: "growing-together", name: "Growing Together", category: "pets", rarity: "uncommon", icon: "sprout",
    text: "Evolve a pet for the first time (at Teen)", goal: 1, unit: "evolution",
    progress: () => m().evolutionsBefore + m().evolvedPets.length },
  { id: "all-grown-up", name: "All Grown Up", category: "pets", rarity: "rare", icon: "gradcap",
    text: "Raise a pet all the way to Graduate", goal: 1, unit: "graduate",
    progress: () => data.shelf.length + (isPetGraduate() ? 1 : 0) },
  { id: "transformation-expert", name: "Transformation Expert", category: "pets", rarity: "epic", icon: "butterfly",
    text: "Evolve 5 different pets", goal: 5, unit: "evolutions",
    progress: () => m().evolutionsBefore + m().evolvedPets.length },
  { id: "true-companion", name: "A True Companion", category: "pets", rarity: "legendary", icon: "hearts",
    text: "Complete 100 focus sessions (15+ min) with the same pet", goal: 100, unit: "sessions",
    progress: () => Math.max(m().bestPetSessions, data.pet ? data.pet.sessions || 0 : 0) },

  // --- Collection ---
  { id: "new-friends", name: "New Friends", category: "collection", rarity: "common", icon: "eggs",
    text: "Hatch 3 different species", goal: 3, unit: "species", progress: () => m().discovered.length },
  { id: "curious-collector", name: "Curious Collector", category: "collection", rarity: "uncommon", icon: "magnifier",
    text: "Hatch 6 different species", goal: 6, unit: "species", progress: () => m().discovered.length },
  { id: "creature-collector", name: "Creature Collector", category: "collection", rarity: "rare", icon: "jar",
    text: "Hatch 12 different species", goal: 12, unit: "species", progress: () => m().discovered.length },
  { id: "halfway-there", name: "Halfway There", category: "collection", rarity: "epic", icon: "halfmoon",
    text: "Hatch 18 different species", goal: 18, unit: "species", progress: () => m().discovered.length },
  { id: "living-encyclopedia", name: "Living Encyclopedia", category: "collection", rarity: "legendary", icon: "globe",
    // "get" makes text work out the number each time, so it stays right if more pets are added
    get text() { return "Hatch all " + SPECIES.length + " species"; },
    goal: () => SPECIES.length, unit: "species", progress: () => m().discovered.length },
  { id: "fashion-forward", name: "Fashion Forward", category: "collection", rarity: "common", icon: "bow",
    text: "Put an accessory on your pet", goal: 1, unit: "outfit", flag: "equipped", progress: () => flagCount("equipped") },

  // --- Secret ---
  { id: "the-comeback", name: "The Comeback", category: "secret", rarity: "uncommon", icon: "rainbow",
    text: "Finish a focus session after 7 or more days away", hint: "Some friends are always worth coming back to…",
    goal: 1, unit: "", flag: "comeback", progress: () => flagCount("comeback") },
  { id: "early-bird", name: "Early Bird", category: "secret", rarity: "common", icon: "earlybird",
    text: "Finish a focus session in the early morning (4–9 am)", hint: "The early bird catches the… what was it again?",
    goal: 1, unit: "", flag: "earlyBird", progress: () => flagCount("earlyBird") },
  { id: "through-the-day", name: "Through the Day", category: "secret", rarity: "uncommon", icon: "sunmoon",
    text: "Study at two different times of day (dawn, day, sunset or night) on the same day",
    hint: "Watch the sky change outside the window…", goal: 1, unit: "", flag: "throughDay", progress: () => flagCount("throughDay") },
  { id: "picture-perfect", name: "Picture Perfect", category: "secret", rarity: "common", icon: "camera",
    text: "Make a share card of your pet", hint: "Some moments are worth keeping forever.",
    goal: 1, unit: "", flag: "shared", progress: () => flagCount("shared") },
];

function findMilestone(id) {
  return MILESTONES.find(a => a.id === id);
}
function goalOf(milestone) {
  return typeof milestone.goal === "function" ? milestone.goal() : milestone.goal;
}
function isEarned(milestone) {
  return m().unlocked[milestone.id] !== undefined;
}
// Secret milestones stay a mystery until you earn them
function isHidden(milestone) {
  return milestone.category === "secret" && !isEarned(milestone);
}
// Puts a rarity's three colours on an element as CSS variables
function rarityStyle(colors) {
  return `--r-light: ${colors.light}; --r-mid: ${colors.mid}; --r-dark: ${colors.dark}`;
}

// ===== 4. Saving, and working out progress from your past studying =====

function newMilestoneSave() {
  return {
    unlocked: {}, unseen: [], showcase: [],
    studyDays: [], extraDays: 0,
    discovered: [], evolvedPets: [], evolutionsBefore: 0, bestPetSessions: 0,
    phases: { day: null, seen: [] },
    flags: { equipped: null, earlyBird: null, comeback: null, throughDay: null, shared: null },
  };
}

// Every pet gets its own id, so "100 sessions with the SAME pet" and
// "5 DIFFERENT pets evolved" can tell pets apart (even two Foxes called Mochi).
function ensurePetId(p) {
  if (p.uid === undefined) {
    p.uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
}

// How many days apart two "2026-12-12" days are
function daysBetween(earlier, later) {
  return Math.round((new Date(later + "T00:00") - new Date(earlier + "T00:00")) / (24 * 60 * 60 * 1000));
}

// Runs once, the first time someone with an older save opens the app after
// this update. It looks through what the save already knows and fills in
// progress, WITHOUT inventing anything it can't be sure of.
// Gives back the dates it could find for milestones (by id).
function importPastProgress() {
  const save = m();
  const history = data.history || [];
  // Is every session ever done in the history list? (Only then can we date the Nth session.)
  const complete = history.length > 0 && history.length === data.totalSessions;
  // Oldest first, by "day time"
  const sorted = history.slice().sort((a, b) => (a.day + " " + a.time).localeCompare(b.day + " " + b.time));
  const dates = {};

  // --- Study days: every day in the history, plus the last day you studied ---
  const days = [];
  for (const s of sorted) {
    if (!days.includes(s.day)) days.push(s.day);
  }
  if (data.lastStudyDay && !days.includes(data.lastStudyDay)) {
    days.push(data.lastStudyDay);
    days.sort();
  }
  save.studyDays = days;
  // A best streak of 9 means you studied on at least 9 different days. If that's more than
  // the history shows (older sessions weren't saved), count the missing ones too.
  save.extraDays = Math.max(0, (data.bestStreak || 0) - days.length);

  // --- Species you've hatched: from the history (each first session hatches the egg),
  //     the shelf, and your current pet if it has hatched ---
  const speciesOrder = [];
  for (const s of sorted) {
    if (findSpecies(s.species) && !speciesOrder.includes(s.species)) speciesOrder.push(s.species);
  }
  const discovered = speciesOrder.slice();
  for (const entry of data.shelf) {
    if (findSpecies(entry.species) && !discovered.includes(entry.species)) discovered.push(entry.species);
  }
  if (data.pet && getStageIndex(data.pet.xp) >= 1 && !discovered.includes(data.pet.species)) {
    discovered.push(data.pet.species);
  }
  save.discovered = discovered;

  // --- Evolutions: every graduated pet evolved on the way, and so did a current Teen or Graduate ---
  save.evolutionsBefore = data.shelf.length;
  if (data.pet && getStageIndex(data.pet.xp) >= EVOLVE_STAGE) {
    save.evolvedPets = [data.pet.uid];
  }
  save.bestPetSessions = data.pet ? data.pet.sessions : 0;

  // --- Has any pet ever worn an accessory? (We can't know when, so no date.) ---
  const outfits = data.shelf.map(e => e.outfit).concat(data.pet ? [data.pet.outfit] : []);
  if (outfits.some(o => o && (o.head || o.face || o.neck))) {
    save.flags.equipped = { date: null };
  }

  // --- Secret ones, from the times in your history ---
  const early = sorted.find(s => { const h = parseInt(s.time, 10); return h >= 4 && h < 9; });
  if (early) save.flags.earlyBird = { date: early.day };
  for (let i = 1; i < days.length; i++) {
    if (daysBetween(days[i - 1], days[i]) >= 8) {          // 7 or more whole days with no study in between
      save.flags.comeback = { date: days[i] };
      break;
    }
  }
  for (const day of days) {
    const phases = new Set(sorted.filter(s => s.day === day).map(s => timeOfDay(parseInt(s.time, 10))));
    if (phases.size >= 2) {
      save.flags.throughDay = { date: day };
      break;
    }
  }

  // --- Dates for count milestones, only when the history has every session ---
  if (complete) {
    for (const a of MILESTONES) {
      const n = goalOf(a);
      // CHANGED (2026-12-12): only sessions of 15+ minutes count (older entries were all 25)
      const counted = sorted.filter(s => (s.minutes || STANDARD_MINUTES) >= COUNTED_MINUTES);
      if (a.unit.startsWith("session") && a.id !== "true-companion" && counted[n - 1]) dates[a.id] = counted[n - 1].day;
      if (a.category === "consistency" && save.extraDays === 0 && days[n - 1]) dates[a.id] = days[n - 1];
      if (a.category === "collection" && a.unit === "species" && discovered.length === speciesOrder.length && speciesOrder[n - 1]) {
        dates[a.id] = sorted.find(s => s.species === speciesOrder[n - 1]).day;
      }
    }
  }
  return dates;
}

// Unlocks every milestone you've reached but don't have yet.
//   quiet = true: no pop-up for each one (used when the page opens)
//   pastDates: dates found by importPastProgress
// Gives back the list of newly unlocked milestones.
function checkMilestones(quiet = false, pastDates = {}) {
  const found = [];
  for (const a of MILESTONES) {
    if (isEarned(a) || a.progress() < goalOf(a)) {
      continue;
    }
    let date = todayString();
    if (quiet) {
      const flag = a.flag ? m().flags[a.flag] : null;
      date = pastDates[a.id] || (flag ? flag.date : null) || null;
    }
    m().unlocked[a.id] = { date: date };
    m().unseen.push(a.id);
    found.push(a);
  }
  if (found.length > 0) {
    saveData();
    showJournalButton();
    if (!journalDrawer.hidden) {
      buildJournal();
      markJournalSeen();
    }
    if (!quiet) {
      queueCelebration(found);
    }
  }
  return found;
}

// ===== 5. Tracking =====

// Marks a one-off moment (e.g. "earlyBird") as done today, if it isn't already
function setFlag(name) {
  if (!m().flags[name]) {
    m().flags[name] = { date: todayString() };
  }
}

// Called by rewardFocusSession (script.js) at the end of every finished focus session.
// daysAway = how many days since you last studied (worked out before this session), or null.
// CHANGED (2026-12-12): minutes = how long the session was
function milestonesAfterSession(daysAway, minutes) {
  const save = m();
  const today = todayString();
  const hour = new Date().getHours();

  if (!save.studyDays.includes(today)) {
    save.studyDays.push(today);                 // each day only counts once
  }

  ensurePetId(data.pet);
  // CHANGED (2026-12-12): only sessions of 15+ minutes count for "A True Companion"
  if (minutes >= COUNTED_MINUTES) {
    data.pet.sessions = (data.pet.sessions || 0) + 1;
  }
  save.bestPetSessions = Math.max(save.bestPetSessions, data.pet.sessions);
  if (getStageIndex(data.pet.xp) >= 1 && !save.discovered.includes(data.pet.species)) {
    save.discovered.push(data.pet.species);     // it hatched: a new species discovered!
  }
  if (data.pet.form && !save.evolvedPets.includes(data.pet.uid)) {
    save.evolvedPets.push(data.pet.uid);        // it evolved (each pet only counts once)
  }

  // Secret moments
  if (hour >= 4 && hour < 9) {
    setFlag("earlyBird");
  }
  if (daysAway !== null && daysAway >= 8) {     // 7 or more whole days with no study
    setFlag("comeback");
  }
  if (save.phases.day !== today) {
    save.phases = { day: today, seen: [] };     // a new day: start a fresh list
  }
  const phase = timeOfDay(hour);
  if (!save.phases.seen.includes(phase)) {
    save.phases.seen.push(phase);
  }
  if (save.phases.seen.length >= 2) {
    setFlag("throughDay");
  }

  saveData();
  checkMilestones();
}

// Called by the Wardrobe (script.js) when you put an accessory on
function noteAccessoryEquipped() {
  setFlag("equipped");
  saveData();
  checkMilestones();
}

// Called by share.js when a share card was made
function notePictureTaken() {
  setFlag("shared");
  saveData();
  checkMilestones();
}

// Called by history.js when you tick off a task
function noteTaskDone() {
  checkMilestones();
}

// ===== 6a. The Journal drawer =====

const journalButton = document.getElementById("journal-button");
const journalDrawer = document.getElementById("journal");
const journalSummary = document.getElementById("journal-summary");
const journalCategories = document.getElementById("journal-categories");
const journalStatus = document.getElementById("journal-status");
const journalShowcaseHelp = document.getElementById("journal-showcase-help");
const journalGrid = document.getElementById("journal-grid");

let journalCategory = "all";   // which category filter is picked
let journalShow = "all";       // "all", "earned" or "locked"
let showcaseNote = "";         // a short message after pinning, e.g. "Unpin one first"

// "Journal 12/30", plus a little dot when there's something new
function showJournalButton() {
  const earned = MILESTONES.filter(isEarned).length;
  const fresh = m().unseen.length;
  journalButton.innerHTML = "Journal " + earned + "/" + MILESTONES.length
    + (fresh > 0 ? ` <span class="journal-dot" aria-hidden="true"></span>` : "");
  journalButton.setAttribute("aria-label", "Milestone Journal, " + earned + " of " + MILESTONES.length
    + " earned" + (fresh > 0 ? ", " + fresh + " new" : ""));
}

// You've seen the new ones: clear the dot
function markJournalSeen() {
  if (m().unseen.length > 0) {
    m().unseen = [];
    saveData();
    showJournalButton();
  }
}

// "12 Dec 2026", or a note when we don't know the day
function earnedOn(date) {
  if (date === null) {
    return "Earned before the Journal began";
  }
  return "Earned " + new Date(date + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

// One filter button ("chip"). pressed = is it the one picked?
function chip(label, pressed, onClick) {
  const button = document.createElement("button");
  button.className = "journal-chip" + (pressed ? " picked" : "");
  button.type = "button";
  button.setAttribute("aria-pressed", pressed);
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function buildJournal() {
  const earned = MILESTONES.filter(isEarned);
  const percent = Math.round(earned.length / MILESTONES.length * 100);

  // --- The summary at the top: how many, a progress bar, and what's closest ---
  const closest = MILESTONES
    .filter(a => !isEarned(a) && a.category !== "secret")
    .map(a => ({ a: a, done: Math.min(a.progress(), goalOf(a)) / goalOf(a) }))
    .sort((x, y) => y.done - x.done)[0];   // the one with the biggest share done
  journalSummary.innerHTML = `
    <p class="journal-total"><b>${earned.length}</b> of ${MILESTONES.length} milestones <span>${percent}%</span></p>
    <div class="journal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"
         aria-label="Milestones earned"><div style="width: ${percent}%"></div></div>
    ${closest ? `<p class="journal-next">Closest next: <b>${closest.a.name}</b>
      (${Math.min(closest.a.progress(), goalOf(closest.a))} / ${goalOf(closest.a)} ${closest.a.unit})</p>` : ""}`;

  // --- The filter chips ---
  journalCategories.innerHTML = "";
  journalCategories.appendChild(chip("All", journalCategory === "all", () => { journalCategory = "all"; buildJournal(); }));
  for (const [key, category] of Object.entries(CATEGORIES)) {
    journalCategories.appendChild(chip(category.emoji + " " + category.name, journalCategory === key,
      () => { journalCategory = key; buildJournal(); }));
  }
  journalStatus.innerHTML = "";
  for (const [key, label] of [["all", "Everything"], ["earned", "✓ Earned"], ["locked", "Not yet"]]) {
    journalStatus.appendChild(chip(label, journalShow === key, () => { journalShow = key; buildJournal(); }));
  }

  // --- The share card showcase line ---
  journalShowcaseHelp.textContent = "📌 Pin up to 3 earned badges to show them on your share card ("
    + m().showcase.length + "/3 pinned)." + (showcaseNote ? " " + showcaseNote : "");
  showcaseNote = "";

  // --- The cards ---
  journalGrid.innerHTML = "";
  const shown = MILESTONES.filter(a =>
    (journalCategory === "all" || a.category === journalCategory)
    && (journalShow === "all" || (journalShow === "earned") === isEarned(a)));
  if (shown.length === 0) {
    journalGrid.innerHTML = `<p class="journal-empty">No milestones here yet. Keep studying!</p>`;
  }
  shown.forEach(function (a, i) {
    journalGrid.appendChild(buildMilestoneCard(a, i));
  });
}

// One card in the Journal
function buildMilestoneCard(a, index) {
  const card = document.createElement("article");
  const earned = isEarned(a);
  const hidden = isHidden(a);
  const isNew = m().unseen.includes(a.id);
  const colors = hidden ? MYSTERY : RARITIES[a.rarity];
  const goal = goalOf(a);
  const have = Math.min(a.progress(), goal);
  card.className = "milestone" + (earned ? " earned" : " locked") + (hidden ? " mystery" : "")
    + " rarity-" + a.rarity + (isNew ? " new" : "");
  // Cards lean a little left or right, like pictures stuck in a scrapbook
  card.style.cssText = rarityStyle(colors) + `; --tilt: ${[-0.8, 0.6, -0.3, 0.9][index % 4]}deg`;

  const category = CATEGORIES[a.category];
  let details;
  if (hidden) {
    details = `
      <h3 class="milestone-name">???</h3>
      <p class="milestone-text">${a.hint}</p>
      <p class="milestone-meta"><span class="milestone-rarity">Secret</span></p>
      <p class="milestone-status">🔒 Not found yet</p>`;
  } else {
    const pinned = m().showcase.includes(a.id);
    details = `
      <h3 class="milestone-name">${a.name}</h3>
      <p class="milestone-text">${a.text}</p>
      <p class="milestone-meta"><span class="milestone-rarity">${RARITIES[a.rarity].name}</span>
        <span class="milestone-category">${category.emoji} ${category.name}</span></p>
      <div class="milestone-bar" aria-hidden="true"><div style="width: ${have / goal * 100}%"></div></div>
      <p class="milestone-progress">${have} / ${goal} ${a.unit}</p>
      <p class="milestone-status">${earned ? "✓ " + earnedOn(m().unlocked[a.id].date) : "🔒 Locked"}</p>
      ${earned ? `<button type="button" class="milestone-pin${pinned ? " pinned" : ""}" aria-pressed="${pinned}">
        ${pinned ? "📌 Pinned to share card" : "📌 Pin to share card"}</button>` : ""}`;
  }
  card.innerHTML = `
    <span class="milestone-tape" aria-hidden="true"></span>
    ${isNew ? `<span class="milestone-new">New!</span>` : ""}
    <div class="milestone-badge" aria-hidden="true">${badgeSVG(a, hidden)}</div>
    <div class="milestone-details">${details}</div>`;

  const pin = card.querySelector(".milestone-pin");
  if (pin) {
    pin.addEventListener("click", function () {
      togglePin(a.id);
    });
  }
  return card;
}

// Pins a badge to the share card, or unpins it (at most 3)
function togglePin(id) {
  const showcase = m().showcase;
  if (showcase.includes(id)) {
    m().showcase = showcase.filter(x => x !== id);
  } else if (showcase.length >= 3) {
    showcaseNote = "You've pinned 3 already. Unpin one first.";
  } else {
    showcase.push(id);
  }
  saveData();
  buildJournal();
}

journalButton.addEventListener("click", function () {
  journalDrawer.hidden = !journalDrawer.hidden;
  collection.hidden = true;        // only one drawer open at a time
  wardrobe.hidden = true;
  historyDrawer.hidden = true;
  showOpenDrawer();
  if (!journalDrawer.hidden) {
    buildJournal();                // new ones show a "New!" tag this time...
    markJournalSeen();             // ...and then the dot goes away
    journalDrawer.scrollIntoView({ behavior: "smooth" });
  }
});

// ===== 6b. The pop-up notices ("toasts") =====
// New milestones wait in a queue and pop up one at a time, in the corner.
// Three or more at once become one grouped notice instead.
// During a focus session they wait until the session is over (or paused).

const toastShelf = document.getElementById("milestone-toasts");
const celebrationQueue = [];
let toastOnScreen = false;
let releaseTimer = null;

// Is a focus session running right now?
function focusRunning() {
  return timerId !== null && isFocus;
}

// Adds notices to the queue. title/text are for grouped notices.
function queueCelebration(list, title = null, text = null) {
  if (list.length === 0) {
    return;
  }
  if (title !== null || list.length >= 3) {
    celebrationQueue.push({ list: list, title: title || list.length + " new milestones!", text: text });
  } else {
    for (const a of list) {
      celebrationQueue.push({ list: [a] });
    }
  }
  showNextCelebration();
}

// Shows waiting notices after a short pause (script.js calls this when a session ends)
function releaseCelebrations(delay) {
  clearTimeout(releaseTimer);
  releaseTimer = setTimeout(showNextCelebration, delay);
}

// The pet says something once its current speech bubble has gone
function sayWhenQuiet(text, tries = 14) {
  if (data.pet === null || app.hidden) {
    return;
  }
  if (!speechBubble.hidden && tries > 0) {
    setTimeout(function () { sayWhenQuiet(text, tries - 1); }, 500);
    return;
  }
  if (pet.dataset.stage === "egg") {
    say("*happy wiggle* ✨", 4000, null, SPEECH_PRIORITY.milestone);   // CHANGED (2026-12-13)
  } else {
    // CHANGED (2026-12-13): milestone lines are fairly important (see SPEECH_PRIORITY)
    say(PET_SOUNDS[data.pet.species] + " " + text, 4500, null, SPEECH_PRIORITY.milestone);
  }
}

// CHANGED (2026-12-13): more milestone lines (Blend 2.0)
const MILESTONE_LINES = [
  name => "We earned “" + name + "”! 🏅",
  name => "A new milestone: “" + name + "”! ✨",
  name => "“" + name + "”! That's going in the Journal! 📔",
  name => "“" + name + "”! A new page in our journal!",
  name => "“" + name + "”! That little win is worth keeping.",
  name => "“" + name + "”! I'm doing a tiny happy dance.",
  name => "“" + name + "”! A memory to celebrate together.",
];

function showNextCelebration() {
  // Wait if: one is already showing, nothing's waiting, you're focusing,
  // or the share pop-up is open (it would cover the notice)
  // CHANGED (2026-12-12): waits for ANY pop-up window (share card or timer settings)
  if (toastOnScreen || celebrationQueue.length === 0 || focusRunning() || document.querySelector("dialog[open]")) {
    return;
  }
  const item = celebrationQueue.shift();
  toastOnScreen = true;
  // NEW (2026-12-13): the pet does a happy hop (interactions.js loads last, so check it's ready)
  if (typeof cheerPet === "function") {
    cheerPet();
  }

  const toast = document.createElement("div");
  if (item.list.length === 1 && !item.title) {
    // --- One milestone ---
    const a = item.list[0];
    toast.className = "milestone-toast rarity-" + a.rarity;
    toast.style.cssText = rarityStyle(RARITIES[a.rarity]);
    toast.innerHTML = `
      <div class="toast-badge">${badgeSVG(a)}</div>
      <div class="toast-words">
        <p class="toast-kicker">Milestone unlocked!</p>
        <p class="toast-name">${a.name}</p>
        <p class="toast-rarity">${RARITIES[a.rarity].name} · ${CATEGORIES[a.category].name}</p>
        <p class="toast-text">${a.text}</p>
      </div>`;
    sayWhenQuiet(pickLine(MILESTONE_LINES)(a.name));
  } else {
    // --- A group: coloured like the rarest one in it ---
    const best = item.list.map(a => a.rarity).sort((x, y) => RARITY_ORDER.indexOf(y) - RARITY_ORDER.indexOf(x))[0];
    toast.className = "milestone-toast group rarity-" + best;
    toast.style.cssText = rarityStyle(RARITIES[best]);
    const badges = item.list.slice(0, 5).map(a => `<span class="toast-mini">${badgeSVG(a)}</span>`).join("")
      + (item.list.length > 5 ? `<span class="toast-more">+${item.list.length - 5}</span>` : "");
    toast.innerHTML = `
      <div class="toast-words">
        <p class="toast-kicker">${item.title}</p>
        <div class="toast-badges">${badges}</div>
        <p class="toast-text">${item.text || item.list.map(a => a.name).join(" · ")}</p>
        <p class="toast-hint">Open your 📔 Journal to see them</p>
      </div>`;
    sayWhenQuiet("Look at all our milestones! 📔");
  }
  toastShelf.appendChild(toast);

  // Goes away by itself after a few seconds, or when you click it
  let gone = false;
  function dismiss() {
    if (gone) return;
    gone = true;
    toast.classList.add("leaving");
    setTimeout(function () {
      toast.remove();
      toastOnScreen = false;
      showNextCelebration();
    }, 400);
  }
  toast.addEventListener("click", dismiss);
  setTimeout(dismiss, item.list.length > 1 ? 7000 : 5500);
}

// Closing the share pop-up lets any waiting notice through
shareDialog.addEventListener("close", function () {
  releaseCelebrations(300);
});

// ===== 6c. Badges on the share card =====

// Splits text into at most 2 lines that fit in maxWidth (for the canvas)
function wrapLines(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [""];
  for (const word of words) {
    const tryLine = lines[lines.length - 1] ? lines[lines.length - 1] + " " + word : word;
    if (ctx.measureText(tryLine).width <= maxWidth || lines[lines.length - 1] === "") {
      lines[lines.length - 1] = tryLine;
    } else {
      lines.push(word);
    }
  }
  return lines.slice(0, 2);
}

// Called by share.js: draws your pinned badges in the top-right corner of the room.
// Does nothing if you haven't pinned any.
async function drawShowcase(ctx, cardSize) {
  const picks = m().showcase.map(findMilestone).filter(a => a && isEarned(a));
  if (picks.length === 0) {
    return;
  }
  const cell = 150, badge = 104, pad = 18;
  const width = pad * 2 + picks.length * cell;
  const height = 218;
  const x = cardSize - width - 26;
  const y = 26;

  // A cream note card with a strip of "washi tape" on top
  ctx.save();
  ctx.shadowColor = "rgba(60, 30, 20, 0.25)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundedRect(ctx, x, y, width, height, 22);
  ctx.fillStyle = "rgba(255, 250, 242, 0.94)";
  ctx.fill();
  ctx.restore();
  roundedRect(ctx, x, y, width, height, 22);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ecd5bb";
  ctx.stroke();
  ctx.fillStyle = "rgba(224, 177, 60, 0.55)";
  ctx.fillRect(x + width / 2 - 50, y - 10, 100, 22);

  for (let i = 0; i < picks.length; i++) {
    const a = picks[i];
    const cx = x + pad + i * cell + cell / 2;
    const image = await svgToImage(badgeSVG(a, false, badge * 2));   // drawn at 2× so it's crisp
    ctx.drawImage(image, cx - badge / 2, y + 22, badge, badge);
    ctx.textAlign = "center";
    ctx.fillStyle = RARITIES[a.rarity].dark;
    ctx.font = "600 20px Fredoka, sans-serif";
    wrapLines(ctx, a.name, cell - 12).forEach(function (line, n) {
      ctx.fillText(line, cx, y + 22 + badge + 26 + n * 23);
    });
  }
}

// The line in the share pop-up about pinned badges
function showcaseShareNote() {
  const count = m().showcase.filter(id => findMilestone(id) && isEarned(findMilestone(id))).length;
  return count > 0
    ? "🏅 Showing " + count + " milestone badge" + (count === 1 ? "" : "s") + ". Change them in your Journal."
    : "🏅 Tip: pin up to 3 milestone badges in your Journal to show them here.";
}

// ===== Start-up =====
// Runs once when the page loads.
function startMilestones() {
  const firstTime = data.milestones === undefined;
  // Fill in anything missing (also for saves made before a future update adds more)
  const fresh = newMilestoneSave();
  data.milestones = { ...fresh, ...(data.milestones || {}) };
  data.milestones.flags = { ...fresh.flags, ...data.milestones.flags };
  if (data.pet !== null) {
    ensurePetId(data.pet);
    if (data.pet.sessions === undefined) {
      // Pets have counted their sessions since evolution was added; we can trust that much
      data.pet.sessions = data.pet.habits ? data.pet.habits.sessions : 0;
    }
  }

  let pastDates = {};
  if (firstTime) {
    pastDates = importPastProgress();
  }
  const found = checkMilestones(true, pastDates);
  saveData();

  // One grouped "welcome" notice instead of lots of little ones
  if (found.length > 0) {
    queueCelebration(found,
      firstTime ? "Your Milestone Journal is here! 📔" : found.length + " new milestones found!",
      "You've already earned " + found.length + (found.length === 1 ? " milestone" : " milestones")
        + " from your studying so far.");
  }
}

startMilestones();
showJournalButton();
