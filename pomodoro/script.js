// The Pomodoro technique: focus for 25 minutes, then rest for 5. Repeat.
// Every finished focus session feeds your study pet XP so it can grow.

// ===== 1. Settings =====
// "const" means the value never changes (like "final" in Java).
// CHANGED (2026-12-12): you now choose your own focus and break lengths (timer-settings.js).
// These are the defaults, for new players and anyone who hasn't changed them.
const DEFAULT_FOCUS = 25;
const DEFAULT_BREAK = 5;
const FOCUS_LIMITS = { min: 5, max: 120 };   // allowed focus lengths, in minutes
const BREAK_LIMITS = { min: 1, max: 60 };
// NEW (2026-12-12): XP is measured against a classic 25-minute session.
// 25 minutes = the normal reward, 50 minutes = double, 5 minutes = a fifth.
const STANDARD_MINUTES = 25;
// NEW (2026-12-12): focus sessions this long or longer count toward session milestones
const COUNTED_MINUTES = 15;
const SHINY_CHANCE = 1 / 20;   // each egg has a 1 in 20 chance to hatch shiny
// NEW (2026-12-12): however lucky you get (trait + long session), a shiny never gets
// more likely than 1 in 4, so they stay special
const MAX_SHINY_CHANCE = 1 / 4;

// NEW (2026-12-12): longer focus sessions make the egg that hatches in them more likely
// to be shiny. Gives the multiplier for a session of this many minutes.
function shinyDurationBonus(minutes) {
  if (minutes >= 90) return 2.5;
  if (minutes >= 60) return 2;
  if (minutes >= 40) return 1.5;
  if (minutes >= 25) return 1.25;
  return 1;
}

// NEW (2026-12-12): turns a saved value into a whole number of minutes inside the limits,
// or gives back "fallback" if it isn't a usable number
function validMinutes(value, limits, fallback) {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    return fallback;
  }
  return Math.min(limits.max, Math.max(limits.min, value));
}

// The pet's stages, and how much XP it needs to reach each one.
// This is an array of objects: a bit like an array of small Java objects
// that each have a "name" and an "xp" field.
const STAGES = [
  { name: "Egg", xp: 0 },
  { name: "Baby", xp: 25 },
  { name: "Kid", xp: 100 },
  { name: "Teen", xp: 250 },
  { name: "Graduate", xp: 500 },
];

// ===== 2. Saving and loading =====
// localStorage is a small storage box inside the browser. Whatever we put
// in it is still there after you close the tab. It only stores text, so
// JSON.stringify turns our object into text and JSON.parse turns it back.
const SAVE_KEY = "study-pet-save";

// What the save looks like:
//   pet           - the pet you're raising now: { species, name, xp }, or null
//                   when you haven't picked an egg yet
//   shelf         - a list (array) of your graduated pets: [{ species, name, graduatedOn }, ...]
//   lastStudyDay  - the last day you finished a focus session, like "2026-12-12"
//   totalSessions - how many focus sessions you've finished, ever
//   streak        - how many days in a row you've studied (up to lastStudyDay)
//   bestStreak    - your longest streak ever. Secret eggs unlock from this,
//                   so they stay unlocked even if your streak breaks.
function loadData() {
  const defaults = {
    pet: null, shelf: [], lastStudyDay: null, totalSessions: 0,
    streak: 0, bestStreak: 0,
    soundOn: true,             // pet sounds on or off
    todayDate: null,           // which day todayCount is counting
    todayCount: 0,             // how many sessions you've finished today (some traits use it)
    // NEW (2026-12-12): timer settings and minute-based totals
    timer: { focus: DEFAULT_FOCUS, break: DEFAULT_BREAK },   // your chosen lengths, in minutes
    fullSessions: 0,           // focus sessions of 15+ minutes (milestones and accessories count these)
    focusMinutes: 0,           // every minute of finished focus sessions, ever (no breaks)
    todayMinutes: 0,           // focus minutes finished today (some traits use it)
    xpCarry: 0,                // leftover part of an XP point, saved for the next session
  };
  const savedText = localStorage.getItem(SAVE_KEY);
  if (savedText === null) {
    return defaults;           // first visit: nothing saved yet
  }
  const saved = JSON.parse(savedText);

  // Older saves stored one pet's details directly (species, petName, xp).
  // Move them into the new "pet" object so nobody loses their pet.
  if (saved.species !== undefined) {
    if (saved.species !== null) {
      saved.pet = { species: saved.species, name: saved.petName, xp: saved.xp };
    }
    delete saved.species;      // "delete" removes a field from an object
    delete saved.petName;
    delete saved.xp;
  }

  // "..." copies every value from an object. Saved values go on top of
  // the defaults, so any new setting we add later still has a value.
  // NEW (2026-12-12): saves from before timer settings. Every session back then was
  // 25 minutes, so the minute totals can be worked out exactly from the session counts.
  if (saved.fullSessions === undefined) {
    saved.fullSessions = saved.totalSessions || 0;
  }
  if (saved.focusMinutes === undefined) {
    saved.focusMinutes = (saved.totalSessions || 0) * STANDARD_MINUTES;
  }
  if (saved.todayMinutes === undefined) {
    saved.todayMinutes = (saved.todayCount || 0) * STANDARD_MINUTES;
  }
  // Make sure the timer settings are sensible whole numbers
  const timer = saved.timer || {};
  saved.timer = {
    focus: validMinutes(timer.focus, FOCUS_LIMITS, DEFAULT_FOCUS),
    break: validMinutes(timer.break, BREAK_LIMITS, DEFAULT_BREAK),
  };

  return { ...defaults, ...saved };
}

function saveData() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

let data = loadData();

// ===== 3. Find the parts of the page we need to change =====
const picker = document.getElementById("picker");
const app = document.getElementById("app");
const choicesReal = document.getElementById("choices-real");
const choicesMythical = document.getElementById("choices-mythical");
const choicesSecret = document.getElementById("choices-secret");
const choicesSeasonal = document.getElementById("choices-seasonal");   // NEW (2026-12-12)
const streakText = document.getElementById("streak");
const petArea = document.getElementById("pet-area");
const traitText = document.getElementById("trait");
const soundButton = document.getElementById("sound-button");
const changeEggButton = document.getElementById("change-egg-button");

const pet = document.getElementById("pet");
const petNameText = document.getElementById("pet-name");
const petStatusText = document.getElementById("pet-status");
const xpFill = document.getElementById("xp-fill");
const xpText = document.getElementById("xp-text");
const renameButton = document.getElementById("rename-button");
const newEggButton = document.getElementById("new-egg-button");

const collection = document.getElementById("collection");
const collectionButton = document.getElementById("collection-button");
const collectionGrid = document.getElementById("collection-grid");
const collectionCount = document.getElementById("collection-count");
// NEW (2026-12-12): the Wardrobe
const wardrobe = document.getElementById("wardrobe");
const wardrobeButton = document.getElementById("wardrobe-button");
const wardrobeGrid = document.getElementById("wardrobe-grid");
const wardrobeCount = document.getElementById("wardrobe-count");

const timeText = document.getElementById("time");
// NEW (2026-12-12): the timer ring and its coloured fill
const timerRing = document.getElementById("timer-ring");
const ringFill = document.getElementById("ring-fill");
const modeText = document.getElementById("mode");
const message = document.getElementById("message");
const countText = document.getElementById("count");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");

// ===== 4. Dates =====
// Today's date as text, like "2026-12-12". Easy to save and compare.
function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");  // months start at 0!
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

// How many days ago a saved date was. 0 = today, 1 = yesterday.
function daysSince(dayString) {
  const then = new Date(dayString + "T00:00");
  const now = new Date(todayString() + "T00:00");
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Math.round((now - then) / MS_PER_DAY);
}

// ===== 5. The streak =====

// The longest gap (in days) since you last studied that still keeps your
// streak alive. Normally 1 (yesterday). Pets with the "forgive" trait
// (Bear, Moss Golem) stretch it by a day or two.
function longestGap() {
  return 1 + forgivenDays();
}

// Your streak right now. If you last studied recently enough it's still
// going; if you missed too many days, it's broken and back to 0.
function currentStreak() {
  if (data.lastStudyDay === null || daysSince(data.lastStudyDay) > longestGap()) {
    return 0;
  }
  return data.streak;
}

// Called when you finish a focus session. Gives back a list of any
// secret species that this session unlocked (usually an empty list).
function updateStreak() {
  if (data.lastStudyDay === null || daysSince(data.lastStudyDay) > longestGap()) {
    data.streak = 1;                       // first day, or starting over
  } else if (daysSince(data.lastStudyDay) >= 1) {
    data.streak = data.streak + 1;         // studied recently: keep it going
  }
  // (If you already studied today, the streak doesn't change.)

  const oldBest = data.bestStreak;
  data.bestStreak = Math.max(data.bestStreak, data.streak);

  // Which secret species did we just pass the unlock point for?
  return SPECIES.filter(function (s) {
    return s.unlockAt !== undefined && oldBest < s.unlockAt && data.bestStreak >= s.unlockAt;
  });
}

// Can you pick this species? Normal species: always. Secret ones: once your
// best streak is long enough.
// CHANGED (2026-12-12): seasonal species can only be picked during their season
function isUnlocked(species) {
  if (species.season !== undefined) {
    return isInSeason(species);
  }
  return species.unlockAt === undefined || data.bestStreak >= species.unlockAt;
}

// NEW (2026-12-12): hands a season's two colours to the CSS as --s1 and --s2
function seasonColors(season) {
  return `--s1: ${season.colors[0]}; --s2: ${season.colors[1]}`;
}

// NEW (2026-12-12): is it this species' season right now? (getMonth: 0 = January)
function isInSeason(species) {
  return SEASONS[species.season].months.includes(new Date().getMonth());
}

// The next secret species still locked, or undefined if you've unlocked them all.
// CHANGED (2026-12-12): only counts streak eggs, not seasonal ones that are out of season
function nextUnlock() {
  return SPECIES.find(function (s) { return s.unlockAt !== undefined && !isUnlocked(s); });
}

// Shows the streak above the pet, with a hint about the next secret egg.
function showStreak() {
  const streak = currentStreak();
  let text;
  if (streak === 0) {
    text = "Finish a session today to start a streak";
  } else {
    text = "🔥 " + streak + "-day streak";
  }
  if (data.bestStreak > streak) {
    text += " · best " + data.bestStreak;
  }

  const next = nextUnlock();
  if (next !== undefined) {
    const daysToGo = next.unlockAt - streak;
    text += " · " + daysToGo + (daysToGo === 1 ? " day" : " days") + " to a secret egg";
  }
  streakText.textContent = text;
}

// ===== 6. The pet =====

// Blends colour a towards colour b. amount 0 gives a, amount 1 gives b.
// Colours are "#rrggbb": three pairs of hex digits for red, green and blue.
function mixColor(a, b, amount) {
  let result = "#";
  for (const i of [1, 3, 5]) {
    const from = parseInt(a.slice(i, i + 2), 16);      // hex text -> number
    const to = parseInt(b.slice(i, i + 2), 16);
    const blended = Math.round(from + (to - from) * amount);
    result += blended.toString(16).padStart(2, "0");    // number -> hex text
  }
  return result;
}

const INK = "#3d2a1e";       // the dark brown used for eyes and mouths
let drawingCount = 0;        // gives every drawing its own ids (see below)

// How a shiny pet's colours change.
// Most species: shift every colour around the colour wheel (a "hue rotation").
// Grey or black-and-white species have no colour to shift, so they use
// shinyTint instead: the drawing is re-coloured in shades of that tint.
function shinyColorChange(species) {
  if (species.shinyTint === undefined) {
    return `<feColorMatrix type="hueRotate" values="${species.shinyHue || 150}" />`;
  }
  // A colour matrix: each new colour channel = tint amount x brightness.
  // (0.3, 0.59, 0.11 are how bright red, green and blue look to our eyes.)
  const rows = [1, 3, 5].map(function (i) {
    const amount = (parseInt(species.shinyTint.slice(i, i + 2), 16) / 255) * 1.25;
    return `${0.3 * amount} ${0.59 * amount} ${0.11 * amount} 0 0`;
  });
  return `<feColorMatrix type="matrix" values="${rows.join(" ")} 0 0 0 1 0" />`;
}

// Builds the SVG drawing for one species, as a string of SVG code.
// The `...` quotes are "template literals": ${...} inside them is replaced
// by the value of the code between the braces.
// Shapes are drawn in order, so later ones appear in front of earlier ones.
// "shiny = false" means: if you don't pass a second value, shiny is false.
// withScene = true adds the species' little world behind it (from scenes.js),
// shown in the egg picker when you hover over a pet.
// CHANGED (2026-12-12): added "form", the evolution path (e.g. "dusk"), drawn
// as an aura behind the pet and a charm floating beside it. null = no path yet.
// CHANGED (2026-12-12): added "outfit", the accessories it's wearing ({ head, face, neck })
function buildPetSVG(species, shiny = false, withScene = false, form = null, outfit = null) {
  // NEW (2026-12-12): the path's art, or nothing
  const formAura = form ? `<g class="form-aura">${PATH_ART[form].aura}</g>` : "";
  const formCharm = form ? `<g class="form-charm">${PATH_ART[form].charm}</g>` : "";

  // Gradients and clip shapes need an id, and ids must be unique on the page.
  // The picker shows 12 drawings at once, so each drawing gets its own number.
  drawingCount = drawingCount + 1;
  const id = "pet" + drawingCount;

  const body = SHAPES[species.shape];
  const outline = mixColor(species.body, INK, 0.6);    // darker shade of the body
  const feet = species.feet || species.body;           // "||" = use the body colour if no feet colour
  const mouths = species.noMouth ? "" : `
    <g stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="mouth mouth-happy" d="M90 134 Q95 140 100 135 Q105 140 110 134" />
      <path class="mouth mouth-okay" d="M93 136 L107 136" />
      <path class="mouth mouth-sad" d="M90 140 Q100 131 110 140" />
    </g>`;

  // Secret pets get a soft glowing circle behind them.
  // Secret AND shiny pets get twinkling sparkles (gold ones for shinies).
  const star = "l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z";   // a 4-point star shape
  let glow = "";
  if (species.glow) {
    glow = `<circle class="glow" cx="100" cy="124" r="96" fill="url(#${id}-glow)" />`;
  }
  if (species.glow || shiny) {
    const sparkleColor = shiny ? "#e8a91c" : mixColor(species.glow, "#000000", 0.2);
    glow += `
      <g class="sparkles" fill="${sparkleColor}">
        <path d="M22 70 ${star}" />
        <path d="M168 46 ${star}" />
        <path d="M180 150 ${star}" />
        <path d="M10 140 ${star}" />
      </g>`;
  }

  // Shiny pets have their colours shifted around the colour wheel ("hue").
  // Each species can choose its own shift with shinyHue; the default is 150 degrees.
  const shinyFilter = shiny ? `filter="url(#${id}-shiny)"` : "";

  // The scene sits in a round "window", so it gets clipped to a circle
  const scene = withScene && SCENES[species.id]
    ? `<g class="scene" clip-path="url(#${id}-window)">${SCENES[species.id]}</g>`
    : "";

  // The scene's animated extra (fire, a pulsing moon...) goes IN FRONT of the
  // pet, so it isn't hidden behind it. style.css decides when it shows.
  const sceneExtra = withScene && SCENE_EXTRAS[species.id]
    ? `<g class="scene scene-extra" clip-path="url(#${id}-window)">${SCENE_EXTRAS[species.id]}</g>`
    : "";

  let drawing = `
    ${scene}
    ${glow}
    <ellipse class="shadow" cx="100" cy="190" rx="54" ry="7" />

    <g class="egg">
      <ellipse cx="100" cy="124" rx="48" ry="62" fill="${species.egg.shell}" stroke="ink" />
      <circle cx="82" cy="100" r="9" fill="${species.egg.spots}" />
      <circle cx="117" cy="130" r="12" fill="${species.egg.spots}" />
      <circle cx="90" cy="158" r="7" fill="${species.egg.spots}" />
      <ellipse cx="80" cy="88" rx="12" ry="7" transform="rotate(-30 80 88)" fill="white" opacity="0.5" />
    </g>

    <g class="grow" ${shinyFilter}>
      <!-- CHANGED (2026-12-13): some species move their whole body their own way (motion-breathe, motion-waddle...) -->
      <g class="bounce${species.motion ? " motion-" + species.motion : ""}" filter="url(#${id}-shadow)">
        ${formAura}  <!-- NEW (2026-12-12): evolution aura, behind everything -->
        <g class="back">${species.back || ""}</g>
        <g class="ears">${species.ears || ""}</g>

        <!-- The body: colour, then markings and a shine kept inside it, then the outline -->
        <path d="${body}" fill="${species.body}" />
        <g clip-path="url(#${id}-clip)">
          ${species.markings || ""}
          <ellipse cx="72" cy="86" rx="22" ry="11" transform="rotate(-30 72 86)" fill="white"
                   opacity="0.5" filter="url(#${id}-blur)" />
        </g>
        <path d="${body}" fill="none" stroke="ink" />

        ${species.noFeet ? "" : `
          <ellipse cx="74" cy="184" rx="15" ry="9" fill="${feet}" stroke="ink" />
          <ellipse cx="126" cy="184" rx="15" ry="9" fill="${feet}" stroke="ink" />`}

        <!-- Big shiny eyes (they blink), and narrow eyes for studying -->
        <g class="eyes-open">
          <ellipse cx="76" cy="112" rx="9.5" ry="12.5" fill="#4a3326" />
          <ellipse cx="124" cy="112" rx="9.5" ry="12.5" fill="#4a3326" />
          <circle cx="79.5" cy="106.5" r="4" fill="white" />
          <circle cx="127.5" cy="106.5" r="4" fill="white" />
          <circle cx="72.5" cy="117.5" r="1.8" fill="white" />
          <circle cx="120.5" cy="117.5" r="1.8" fill="white" />
        </g>
        <g class="eyes-focus" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none">
          <path d="M67 114 Q76 109 85 114" />
          <path d="M115 114 Q124 109 133 114" />
        </g>
        <!-- Worried eyebrows, only shown when the pet is sad -->
        <g class="brows" stroke="${INK}" stroke-width="3" stroke-linecap="round">
          <line x1="66" y1="98" x2="84" y2="92" />
          <line x1="116" y1="92" x2="134" y2="98" />
        </g>

        <ellipse cx="58" cy="131" rx="10" ry="6.5" fill="#ff7a66" opacity="0.5" filter="url(#${id}-blur)" />
        <ellipse cx="142" cy="131" rx="10" ry="6.5" fill="#ff7a66" opacity="0.5" filter="url(#${id}-blur)" />
        ${species.face || ""}
        ${mouths}

        <!-- NEW (2026-12-13): faces for petting, booping, treats and naps (interactions.js).
             They're hidden until data-face is set, and the normal face comes back afterwards. -->
        <g class="react-face" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none">
          <g class="rf-eyes-content"><path d="M67 116 Q76 104 85 116" /><path d="M115 116 Q124 104 133 116" /></g>
          <g class="rf-eyes-sleep"><path d="M67 110 Q76 119 85 110" /><path d="M115 110 Q124 119 133 110" /></g>
          <g class="rf-eyes-surprised" stroke="none">
            <circle cx="76" cy="112" r="8" fill="#4a3326" /><circle cx="124" cy="112" r="8" fill="#4a3326" />
            <circle cx="78.5" cy="109" r="2.8" fill="white" /><circle cx="126.5" cy="109" r="2.8" fill="white" />
          </g>
          ${species.noMouth ? "" : `
            <path class="rf-mouth-open" d="M90 133 Q100 147 110 133 Z" fill="#c4505a" stroke-width="3" stroke-linejoin="round" />
            <ellipse class="rf-mouth-o" cx="100" cy="137" rx="4.5" ry="5" fill="#c4505a" stroke-width="3" />`}
        </g>

        <g class="book">
          <rect x="66" y="146" width="68" height="36" rx="5" fill="#fffaf4" stroke="ink" />
          <line x1="100" y1="146" x2="100" y2="182" stroke="ink-color" stroke-width="3" />
        </g>

        <!-- CHANGED (2026-12-13): horns, crests and leaves go BEHIND the graduation cap now,
             so the cap sits on top of the head instead of being cut through -->
        <g class="top">${species.top || ""}</g>

        <!-- CHANGED (2026-12-12): a hat accessory replaces the graduation cap -->
        <g class="cap">${outfit && outfit.head ? "" : `
          <polygon points="56,70 100,50 144,70 100,90" fill="#3d2a1e" stroke="ink" />
          <rect x="84" y="76" width="32" height="14" fill="#3d2a1e" />
          <line x1="140" y1="70" x2="146" y2="94" stroke="#f2c14e" stroke-width="3" stroke-linecap="round" />
          <circle cx="146" cy="96" r="3.5" fill="#f2c14e" />`}
        </g>

        <g class="outfit">${buildOutfit(outfit, species)}</g>  <!-- NEW (2026-12-12): accessories -->
        ${formCharm}  <!-- NEW (2026-12-12): evolution charm, in front -->
        <!-- NEW (2026-12-13): an invisible spot over the nose: click it to boop (interactions.js) -->
        <circle class="nose-spot" cx="100" cy="126" r="13" fill="white" fill-opacity="0" />
      </g>
    </g>
    ${sceneExtra}`;

  // Swap the special outline words for real outline settings.
  // "/.../g" is a pattern that finds every match, not just the first.
  drawing = drawing
    .replace(/stroke="ink"/g, `stroke="${outline}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`)
    .replace(/stroke="ink-color"/g, `stroke="${outline}"`)
    // Scene shapes use stroke="auto": an outline in a darker shade of their OWN fill
    .replace(/fill="(#[0-9a-fA-F]{6})" stroke="auto"/g, function (match, color) {
      return `fill="${color}" stroke="${mixColor(color, INK, 0.5)}" stroke-width="2.5" stroke-linejoin="round"`;
    });

  // Give every "#rrggbb" fill a gradient: lighter at the top left, darker at
  // the bottom right. That is what makes the shapes look round.
  const gradients = {};
  drawing = drawing.replace(/fill="(#[0-9a-fA-F]{6})"/g, function (match, color) {
    const gradientId = id + "-" + color.slice(1);
    gradients[gradientId] = `
      <radialGradient id="${gradientId}" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stop-color="${mixColor(color, "#ffffff", 0.45)}" />
        <stop offset="55%" stop-color="${color}" />
        <stop offset="100%" stop-color="${mixColor(color, "#000000", 0.18)}" />
      </radialGradient>`;
    return `fill="url(#${gradientId})"`;
  });

  // <defs> holds things that are used by the drawing but not drawn themselves.
  return `
    <defs>
      ${Object.values(gradients).join("")}
      <radialGradient id="${id}-glow">
        <stop offset="0%" stop-color="${species.glow || "#ffffff"}" stop-opacity="0.9" />
        <stop offset="100%" stop-color="${species.glow || "#ffffff"}" stop-opacity="0" />
      </radialGradient>
      <clipPath id="${id}-clip"><path d="${body}" /></clipPath>
      <clipPath id="${id}-window"><circle cx="100" cy="104" r="96" /></clipPath>
      <filter id="${id}-blur"><feGaussianBlur stdDeviation="3" /></filter>
      <filter id="${id}-shiny" color-interpolation-filters="sRGB">${shinyColorChange(species)}</filter>
      <filter id="${id}-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#7a3c14" flood-opacity="0.2" />
      </filter>
    </defs>
    ${drawing}`;
}

// ===== 7. The collection shelf =====

// Has this species ever graduated? .some() checks whether ANY item in the
// list matches, like a for-loop that stops at the first match.
function isCollected(speciesId) {
  return data.shelf.some(function (entry) { return entry.species === speciesId; });
}

// How many different species have graduated at least once.
function countCollected() {
  let count = 0;
  for (const species of SPECIES) {
    if (isCollected(species.id)) {
      count = count + 1;
    }
  }
  return count;
}

// Fills the collection grid: every species, in colour if you've raised one,
// or as a dark mystery silhouette if you haven't yet.
function buildCollection() {
  collectionGrid.innerHTML = "";           // empty it first
  for (const species of SPECIES) {
    // .filter() makes a new list with only the matching items
    const raised = data.shelf.filter(function (entry) { return entry.species === species.id; });
    const item = document.createElement("div");

    if (raised.length === 0) {
      item.className = "choice undiscovered";
      item.innerHTML = `
        <svg class="pet" viewBox="0 0 200 200" data-stage="graduate" data-mood="happy" data-state="idle"
             aria-hidden="true">${buildPetSVG(species)}</svg>
        <span>???</span>`;
    } else {
      // .map() turns each shelf entry into its name (with ✨ if it was shiny);
      // .join() glues them together with commas
      // CHANGED (2026-12-12): names also show the path emoji, e.g. "🌙Pip"
      const names = raised.map(function (entry) {
        const path = entry.form ? PATHS[entry.form].emoji : "";
        return (entry.shiny ? "✨" : "") + path + entry.name;
      }).join(", ");
      // NEW (2026-12-12): draw it in the path of the most recent one raised
      const lastForm = raised[raised.length - 1].form || null;
      const lastOutfit = raised[raised.length - 1].outfit || null;   // NEW (2026-12-12)
      const times = raised.length > 1 ? " ×" + raised.length : "";
      // If you've raised a shiny one, show the shiny version
      const hasShiny = raised.some(function (entry) { return entry.shiny; });
      item.className = "choice";
      item.title = names;                  // shows the names when you hover
      item.innerHTML = `
        <svg class="pet" viewBox="0 0 200 200" data-stage="graduate" data-mood="happy" data-state="idle"
             aria-hidden="true">${buildPetSVG(species, hasShiny, false, lastForm, lastOutfit)}</svg>
        <span>${species.name}${times}</span>
        <small>${names}</small>`;
      // Hover to hear it
      item.addEventListener("mouseenter", function () {
        playSound(species.id);
      });
    }
    collectionGrid.appendChild(item);
  }

  const collected = countCollected();
  collectionCount.textContent = collected + " of " + SPECIES.length + " species collected";
  collectionButton.textContent = "Collection " + collected + "/" + SPECIES.length;
}

// The Collection button shows or hides the collection.
collectionButton.addEventListener("click", function () {
  collection.hidden = !collection.hidden;
  // NEW (2026-12-12): only one drawer open at a time, and the open one's button lights up
  wardrobe.hidden = true;
  historyDrawer.hidden = true;   // NEW (2026-12-12): the History drawer too (history.js)
  journalDrawer.hidden = true;   // NEW (2026-12-12): and the Milestone Journal (achievements.js)
  showOpenDrawer();
  if (!collection.hidden) {
    buildCollection();
    collection.scrollIntoView({ behavior: "smooth" });
  }
});

// ===== NEW (2026-12-12): The Wardrobe =====

// Shows how many accessories you've earned on the Wardrobe button
function showWardrobeButton() {
  wardrobeButton.textContent = "Wardrobe " + earnedAccessories().length + "/" + ACCESSORIES.length;
}

// Fills the Wardrobe: one tile per accessory, showing your pet wearing it.
// Earned ones can be clicked to put on or take off; locked ones say how to earn them.
function buildWardrobe() {
  wardrobeGrid.innerHTML = "";
  const species = findSpecies(data.pet.species);
  const outfit = data.pet.outfit || { head: null, face: null, neck: null };
  const earned = earnedAccessories();

  for (const accessory of ACCESSORIES) {
    const button = document.createElement("button");
    const wearing = outfit[accessory.slot] === accessory.id;
    const locked = !earned.includes(accessory.id);
    // (Locked tiles are dark silhouettes, so they skip the evolution aura:
    //  without it the accessory's shape is easier to make out)
    // The preview: your current outfit, with this accessory in its slot.
    // "{ ...outfit }" makes a copy of the outfit so we don't change the real one.
    const preview = { ...outfit };
    preview[accessory.slot] = accessory.id;
    const drawing = `
      <svg class="pet" viewBox="0 0 200 200" data-stage="teen" data-mood="happy" data-state="idle"
           aria-hidden="true">${buildPetSVG(species, data.pet.shiny, false, locked ? null : data.pet.form || null, preview)}</svg>`;

    if (locked) {
      button.className = "choice locked";
      button.disabled = true;
      button.innerHTML = `${drawing}
        <span>???</span>
        <small class="accessory-goal">${accessory.goal}</small>`;
    } else {
      button.className = "choice accessory" + (wearing ? " wearing" : "");
      button.innerHTML = `${drawing}
        <span class="accessory-name" style="color: ${accessory.color}">${accessory.name}</span>
        <small class="accessory-status">${wearing ? "✓ Wearing" : "Try it on"}</small>`;
      button.addEventListener("click", function () {
        // Click to put it on (replacing whatever was in that slot), or take it off
        const newOutfit = { ...outfit };
        newOutfit[accessory.slot] = wearing ? null : accessory.id;
        data.pet.outfit = newOutfit;
        saveData();
        // NEW (2026-12-12): putting something on counts for the "Fashion Forward" milestone
        if (!wearing) {
          noteAccessoryEquipped();
        }
        drawCurrentPet();
        buildWardrobe();
        playSound(data.pet.species);
        // NEW (2026-12-13): the pet comments on its new look (only when it puts something ON)
        if (!wearing) {
          petSay("accessoryEquipped");
        }
      });
    }
    wardrobeGrid.appendChild(button);
  }
  wardrobeCount.textContent = earned.length + " of " + ACCESSORIES.length
    + " accessories earned. Click one to put it on or take it off.";
}

// The Wardrobe button shows or hides the Wardrobe
wardrobeButton.addEventListener("click", function () {
  wardrobe.hidden = !wardrobe.hidden;
  collection.hidden = true;   // NEW (2026-12-12): only one drawer open at a time
  historyDrawer.hidden = true; // NEW (2026-12-12)
  journalDrawer.hidden = true; // NEW (2026-12-12): the Milestone Journal
  showOpenDrawer();           // NEW (2026-12-12)
  if (!wardrobe.hidden) {
    buildWardrobe();
    wardrobe.scrollIntoView({ behavior: "smooth" });
  }
});

// NEW (2026-12-12): lights up the Collection or Wardrobe button while its drawer is open
function showOpenDrawer() {
  collectionButton.classList.toggle("open", !collection.hidden);
  wardrobeButton.classList.toggle("open", !wardrobe.hidden);
  historyButton.classList.toggle("open", !historyDrawer.hidden);   // NEW (2026-12-12)
  journalButton.classList.toggle("open", !journalDrawer.hidden);   // NEW (2026-12-12)
}

// Moves a Graduate to the shelf and opens the egg picker for a new one.
function hatchNewEgg() {
  data.shelf.push({                        // push() adds to the end of a list
    species: data.pet.species,
    name: data.pet.name,
    shiny: data.pet.shiny === true,
    form: data.pet.form || null,           // NEW (2026-12-12): its evolution path
    outfit: data.pet.outfit || null,       // NEW (2026-12-12): what it was wearing
    graduatedOn: todayString(),
  });
  data.pet = null;
  saveData();
  buildCollection();
  showWardrobeButton();   // NEW (2026-12-12): graduating can unlock an accessory (Star Shades)
  wardrobe.hidden = true; // NEW (2026-12-12): close the old pet's Wardrobe
  showOpenDrawer();       // NEW (2026-12-12)
  showPicker(true);

  // A new egg always starts with a fresh focus session
  isFocus = true;
  phaseMinutes = data.timer.focus;   // CHANGED (2026-12-12): your chosen length
  secondsLeft = phaseMinutes * 60;
  updateScreen();
}

newEggButton.addEventListener("click", hatchNewEgg);

// ===== 8. The egg picker =====

// Cute default names for new pets. You can always rename them.
const NAMES = ["Mochi", "Biscuit", "Pip", "Nugget", "Maple", "Pebble", "Sprout",
               "Waffles", "Clover", "Bean", "Toffee", "Juniper", "Dumpling", "Ziggy"];

function randomName() {
  // Math.random() gives a number from 0 up to (not including) 1
  const index = Math.floor(Math.random() * NAMES.length);
  return NAMES[index];
}

// Fills the picker with one button per species.
function buildPicker() {
  choicesReal.innerHTML = "";              // empty all three grids first
  choicesMythical.innerHTML = "";
  choicesSecret.innerHTML = "";
  choicesSeasonal.innerHTML = "";          // NEW (2026-12-12)
  for (const species of SPECIES) {         // like Java's "for (Species s : SPECIES)"
    const button = document.createElement("button");
    button.className = "choice";
    const drawing = `
      <svg class="pet" viewBox="0 0 200 200" data-stage="teen" data-mood="happy" data-state="idle"
           aria-hidden="true">${buildPetSVG(species, false, isUnlocked(species))}</svg>`;

    if (!isUnlocked(species)) {
      // Locked secret egg: a silhouette with what you need to unlock it.
      // "disabled" means the button can't be clicked.
      button.className = "choice locked";
      button.disabled = true;
      // CHANGED (2026-12-12): seasonal eggs say when they come back instead
      const season = SEASONS[species.season];
      const howToGet = season
        // (nowrap keeps "(Mar–May)" together on one line)
        ? `Returns in ${season.name.toLowerCase()} <span style="white-space: nowrap">(${season.label})</span>`
        : `Reach a ${species.unlockAt}-day streak`;
      // CHANGED (2026-12-12): seasonal ones get the "season-text" style in their season's colours
      button.innerHTML = `${drawing}
        <span>???</span>
        <small class="${season ? "season-text" : ""}" style="${season ? seasonColors(season) : ""}">${howToGet}</small>`;
    } else {
      // A small label on species you've already raised to Graduate
      let badge = "";
      if (isCollected(species.id)) {
        badge = `<small class="badge">Collected</small>`;
      } else if (species.type === "secret") {
        badge = `<small class="badge">Unlocked!</small>`;
      }
      // NEW (2026-12-12): in-season eggs show how long they're around
      if (species.season !== undefined) {
        const season = SEASONS[species.season];
        // CHANGED (2026-12-12): drawn in the season's own colours and font (see .season-badge)
        badge = `<small class="badge season-badge" style="${seasonColors(season)}">${season.emoji} Limited time!
          Until the end of ${season.until}</small>`;
      }
      // Each button shows the pet as a Teen, so you can see what it grows into,
      // plus its trait name. Hovering shows the description and the pet's scene.
      const trait = TRAITS[species.id];
      button.innerHTML = `${drawing}
        <span>${species.name}</span>
        <!-- NEW (2026-12-12): a small "Trait ▾" label; the name and description
             stay folded away until you hover (see .trait-toggle in style.css) -->
        <small class="trait-toggle">Trait <b class="trait-arrow">▾</b></small>
        <small class="trait-name" style="${traitColors(trait)}">${trait.name}</small>
        <small class="trait-text">${trait.text}</small>
        ${badge}`;
      // Pets whose trait would help you right now get a shimmering border
      // in their own colours (the colours are passed to the CSS here too)
      button.style.cssText = traitColors(trait);
      if (isTraitUsefulNow(trait)) {
        button.classList.add("trait-active");
        // Each letter goes in its own <i> with a number (--i), so the CSS can
        // make them bob up one after another: a wave.
        // [...text] splits a string into a list of its characters.
        const letters = [..."✨ Active now"].map(function (letter, i) {
          return `<i style="--i: ${i}">${letter === " " ? "&nbsp;" : letter}</i>`;
        }).join("");
        button.insertAdjacentHTML("afterbegin", `<small class="active-label">${letters}</small>`);
      }
      // Pets whose trait ALWAYS works play their scene's extra on every hover
      if (!isTraitSituational(trait)) {
        button.classList.add("trait-always");
      }
      button.addEventListener("click", function () {
        pickSpecies(species);
      });
      // Hover over a pet to hear it
      button.addEventListener("mouseenter", function () {
        playSound(species.id);
      });
    }

    if (species.type === "real") {
      choicesReal.appendChild(button);
    } else if (species.type === "mythical") {
      choicesMythical.appendChild(button);
    } else if (species.type === "seasonal") {   // NEW (2026-12-12)
      choicesSeasonal.appendChild(button);
    } else {
      choicesSecret.appendChild(button);
    }
  }
}

// Switches the page between the picker and the timer.
function showPicker(show) {
  if (show) {
    stopTimer();                           // no studying while choosing an egg
    buildPicker();                         // rebuild so the "Collected" labels are up to date
    window.scrollTo(0, 0);
  }
  picker.hidden = !show;
  app.hidden = show;
}

// Called when you click a pet in the picker.
function pickSpecies(species) {
  if (data.pet === null) {
    // A brand-new pet: an object with its species, a name and no XP yet
    // (Whether it's shiny is decided later, when it hatches.)
    data.pet = { species: species.id, name: randomName(), xp: 0, shiny: false };
  } else {
    // "Change egg": keep the name, just swap the species
    data.pet.species = species.id;
  }
  saveData();
  // CHANGED (2026-12-12): drawCurrentPet also switches the page to this pet's colours
  drawCurrentPet();
  showPicker(false);
  // CHANGED (2026-12-12): sessions can be any length now, so say how much XP it needs
  message.textContent = "You picked a " + species.name + " egg! Focus for "
    + STAGES[1].xp + " minutes in total to hatch it.";
  updatePet();
}

// Which stage the pet is at: 0 = Egg, 1 = Baby, and so on.
function getStageIndex(xp) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (xp >= STAGES[i].xp) {
      index = i;
    }
  }
  return index;
}

// The pet's mood depends on when you last studied.
function getMood() {
  if (data.lastStudyDay === null) {
    return "okay";
  }
  const days = daysSince(data.lastStudyDay);
  if (days <= 0) return "happy";             // studied today
  if (days <= longestGap()) return "okay";   // studied yesterday (or within the forgiven days)
  return "sad";                              // away too long
}

// Shows the pet's trait under its status, with "active now" if it applies right now.
function showTrait() {
  const trait = currentTrait();
  const activeNow = isTraitUsefulNow(trait);
  traitText.innerHTML = `<strong class="trait-name" style="${traitColors(trait)}">${trait.name}</strong> · ${trait.text}`
    + (activeNow ? ` <span class="active">✓ active now</span>` : "");
}

// When set, this mood is shown instead of the normal one (e.g. after quitting).
let moodOverride = null;

// Copies the pet's data onto the page.
function updatePet() {
  const stageIndex = getStageIndex(data.pet.xp);
  const stage = STAGES[stageIndex];
  const nextStage = STAGES[stageIndex + 1];   // undefined if fully grown
  const mood = moodOverride || getMood();     // "||" picks the first one that isn't null

  // Changing these attributes makes style.css redraw the pet.
  pet.dataset.stage = stage.name.toLowerCase();
  pet.dataset.mood = mood;
  updateRoom();   // NEW (2026-12-12): e.g. the session count on the cork board

  petNameText.textContent = data.pet.name;
  // You can only swap eggs before it hatches
  changeEggButton.hidden = stageIndex !== 0;
  // Once it's a Graduate, you can move it to the shelf and start a new egg
  newEggButton.hidden = nextStage !== undefined;

  let speciesName = findSpecies(data.pet.species).name;     // e.g. "Dragon"
  // NEW (2026-12-12): evolved pets show their path, e.g. "🌙 Dusk Dragon"
  if (data.pet.form) {
    speciesName = PATHS[data.pet.form].emoji + " " + PATHS[data.pet.form].name + " " + speciesName;
  }
  if (data.pet.shiny) {
    speciesName = "✨Shiny " + speciesName;
  }
  if (stageIndex === 0) {
    petStatusText.textContent = speciesName + " egg · waiting to hatch";
  } else if (mood === "happy") {
    petStatusText.textContent = stage.name + " " + speciesName + " · happy you studied today";
  } else if (mood === "okay") {
    petStatusText.textContent = stage.name + " " + speciesName + " · ready to study";
  } else {
    petStatusText.textContent = stage.name + " " + speciesName + " · misses you";
  }

  // The XP bar shows progress from this stage to the next one.
  if (nextStage === undefined) {
    xpFill.style.width = "100%";
    xpText.textContent = data.pet.xp + " XP · fully grown!";
  } else {
    const progress = (data.pet.xp - stage.xp) / (nextStage.xp - stage.xp);
    xpFill.style.width = (progress * 100) + "%";
    const xpNeeded = nextStage.xp - data.pet.xp;
    if (stageIndex === 0) {
      xpText.textContent = xpNeeded + " XP until it hatches";
    } else {
      xpText.textContent = xpNeeded + " XP until it becomes a " + nextStage.name;
    }
    // NEW (2026-12-12): before it evolves, hint which path it's heading for
    if (stageIndex > 0 && stageIndex < EVOLVE_STAGE) {
      const leaning = PATHS[choosePath(data.pet.habits)];
      xpText.textContent += " · leaning " + leaning.emoji + " " + leaning.name;
    }
  }

  countText.textContent = data.totalSessions;
  showStreak();
  showTrait();
}

// NEW (2026-12-12): redraws the pet you're raising with everything it has:
// shiny colours, evolution path and outfit.
function drawCurrentPet() {
  pet.innerHTML = buildPetSVG(findSpecies(data.pet.species), data.pet.shiny, false,
    data.pet.form || null, data.pet.outfit || null);
  // NEW (2026-12-12): the page takes on your pet's two trait colours
  // (the Start button, timer ring and XP bar use --pet1 and --pet2)
  const colors = TRAITS[data.pet.species].colors;
  document.body.style.setProperty("--pet1", colors[0]);
  document.body.style.setProperty("--pet2", colors[1]);
}

// Makes the pet jump for a few seconds, then go back to the given state.
function celebrate(stateAfter) {
  pet.dataset.state = "celebrate";
  burstConfetti();   // NEW (2026-12-12): confetti over the room (room.js)
  // setTimeout runs a function once, after a delay in milliseconds
  setTimeout(function () {
    pet.dataset.state = stateAfter;
  }, 4000);
}

// Called when a full focus session is finished.
// CHANGED (2026-12-12): "minutes" is how long the session was (it can be 5 to 120 now)
function rewardFocusSession(minutes) {
  const oldStage = getStageIndex(data.pet.xp);
  const accessoriesBefore = earnedAccessories();   // NEW (2026-12-12): to spot new unlocks
  // NEW (2026-12-12): how big this session is compared with a classic 25-minute one
  // (50 minutes = 2, 15 minutes = 0.6)
  const size = minutes / STANDARD_MINUTES;

  // Facts the traits need, worked out BEFORE we change anything:
  // how long you were away, and which session of the day this is.
  const daysAway = data.lastStudyDay === null ? null : daysSince(data.lastStudyDay);
  if (data.todayDate !== todayString()) {
    data.todayDate = todayString();            // a new day: start counting again
    data.todayCount = 0;
    data.todayMinutes = 0;                     // NEW (2026-12-12)
  }
  // CHANGED (2026-12-12): "which session of the day" counts in 25-minute sessions, so
  // splitting your studying into lots of tiny sessions can't reach the "3rd session
  // of the day" bonuses any sooner than real 25-minute ones would
  const sessionOfDay = 1 + Math.floor(data.todayMinutes / STANDARD_MINUTES);
  data.todayCount = data.todayCount + 1;
  data.todayMinutes = data.todayMinutes + minutes;

  data.totalSessions = data.totalSessions + 1;
  data.focusMinutes = data.focusMinutes + minutes;   // NEW (2026-12-12): only focus time, never breaks
  if (minutes >= COUNTED_MINUTES) {
    data.fullSessions = data.fullSessions + 1;       // NEW (2026-12-12): 15+ minutes counts for milestones
  }
  const unlocked = updateStreak();             // must run BEFORE lastStudyDay changes
  data.lastStudyDay = todayString();

  // XP: work out the reward for a classic 25-minute session (1 XP per minute plus
  // whatever the pet's trait adds, exactly as before), then scale it to this
  // session's length. CHANGED (2026-12-12): the scaling happens once, at the end,
  // so trait bonuses grow with the session too but never get scaled twice.
  const baseXP = STANDARD_MINUTES;
  const trait = currentTrait();
  let bonusXP = 0;
  for (const effect of trait.effects) {
    bonusXP = bonusXP + effectBonus(effect, baseXP, { sessionOfDay: sessionOfDay, daysAway: daysAway });
  }
  // Short sessions can give part of an XP point (e.g. 6.25). We give the whole
  // points now and save the leftover part for next time, so lots of short
  // sessions add up to exactly the same XP as one long one (no rounding tricks).
  const exactXP = (baseXP + bonusXP) * size + data.xpCarry;
  const earnedXP = Math.floor(exactXP + 0.000001);   // the tiny extra stops 24.999999 from becoming 24
  data.xpCarry = Math.max(0, exactXP - earnedXP);
  data.pet.xp = data.pet.xp + earnedXP;
  recordSession(earnedXP, minutes);            // NEW (2026-12-12): add it to your history (history.js)
  recordHabit(data.pet, size);                 // NEW (2026-12-12): remember when you studied (weighted by length)
  saveData();

  const newStage = getStageIndex(data.pet.xp);
  const lastStage = STAGES.length - 1;
  let speech = "done";                         // NEW (2026-12-12): what the pet will say
  if (newStage > oldStage && oldStage === 0) {
    speech = "hatched";
    // It hatched! Roll the dice: is it a rare shiny?
    const species = findSpecies(data.pet.species);
    // (Some traits, like Lucky Foot, make shinies more likely.)
    // CHANGED (2026-12-12): so does a long session (shinyDurationBonus), up to a 1 in 4 chance at most
    const shinyChance = Math.min(MAX_SHINY_CHANCE, SHINY_CHANCE * shinyMultiplier() * shinyDurationBonus(minutes));
    data.pet.shiny = Math.random() < shinyChance;
    // NEW (2026-12-13): a shiny gets its own extra-special line
    if (data.pet.shiny) {
      speech = "shinyFound";
    }
    saveData();
    drawCurrentPet();   // CHANGED (2026-12-12): redraw (shiny or not, with its outfit)

    if (data.pet.shiny) {
      message.textContent = "✨ WOW! Your egg hatched into a rare SHINY " + species.name
        + "! Say hi to " + data.pet.name + "!";
    } else {
      message.textContent = "Your egg hatched into a baby " + species.name
        + "! Say hi to " + data.pet.name + "!";
    }
    playSound("hatch", true);
    setTimeout(function () { playSound(species.id, true); }, 700);
  } else if (newStage > oldStage && newStage === lastStage) {
    speech = "graduated";
    message.textContent = data.pet.name + " graduated! When you're ready, move them to your "
      + "collection and hatch a new egg.";
  } else if (newStage > oldStage) {
    speech = "grew";
    message.textContent = data.pet.name + " grew into a " + STAGES[newStage].name + "!";
  } else {
    // CHANGED (2026-12-12): shows the XP this session really earned
    message.textContent = "+" + earnedXP + " XP for " + minutes + " minutes! " + data.pet.name
      + " is proud of you. Take a break.";
  }

  // NEW (2026-12-12): reaching Teen? Evolve down the path your habits chose
  if (oldStage < EVOLVE_STAGE && newStage >= EVOLVE_STAGE && !data.pet.form) {
    data.pet.form = choosePath(data.pet.habits);
    saveData();
    speech = "evolved";
    const path = PATHS[data.pet.form];
    drawCurrentPet();   // CHANGED (2026-12-12): one helper draws everything
    message.textContent = path.emoji + " " + data.pet.name + " evolved down the " + path.name
      + " path, because " + path.why + "!";
    playSound("hatch", true);
  }

  // Call out any trait bonus
  // CHANGED (2026-12-12): the bonus is scaled to the session's length too
  const shownBonus = Math.round(bonusXP * size);
  if (shownBonus > 0) {
    message.textContent += " ⭐ +" + shownBonus + " bonus XP from " + trait.name + "!";
  }
  // NEW (2026-12-12): a gentle reminder about the milestone rule
  if (minutes < COUNTED_MINUTES) {
    message.textContent += " (Sessions under " + COUNTED_MINUTES
      + " minutes still earn XP and a study day, but don't count toward session milestones.)";
  }

  // NEW (2026-12-12): tell them about any accessory they just earned
  for (const id of earnedAccessories()) {
    if (!accessoriesBefore.includes(id)) {
      message.textContent += " 🎁 New accessory: " + findAccessory(id).name + "! Try it on in your Wardrobe.";
    }
  }
  showWardrobeButton();

  // Tell them about any secret egg they just unlocked
  for (const species of unlocked) {
    message.textContent += " 🔓 " + data.streak + "-day streak! You unlocked a secret egg: the "
      + species.name + ".";
  }
  // NEW (2026-12-12): update the Milestone Journal (achievements.js). Any new
  // milestones wait until the focus session has properly ended (see finishPeriod).
  milestonesAfterSession(daysAway, minutes);   // CHANGED (2026-12-12): passes the length

  showStreak();
  updatePet();
  celebrate("idle");
  petSay(speech, 5000);   // NEW (2026-12-12)
  // NEW (2026-12-13): a shiny gets a burst of sparkles around it (interactions.js)
  if (speech === "shinyFound") {
    sparkleBurst();
  }
}

// The Rename button. prompt() shows a small box where you can type.
renameButton.addEventListener("click", function () {
  const newName = prompt("What do you want to call your pet?", data.pet.name);
  // prompt gives back null if you press Cancel. trim() removes extra spaces.
  if (newName !== null && newName.trim() !== "") {
    data.pet.name = newName.trim().slice(0, 20);   // at most 20 letters
    saveData();
    updatePet();
  }
});

// The Change egg button goes back to the picker (only while it's an egg).
changeEggButton.addEventListener("click", function () {
  showPicker(true);
});

// The sound your pet makes right now (eggs just go "tok tok")
function currentSound() {
  return pet.dataset.stage === "egg" ? "egg" : data.pet.species;
}

// Hover over your pet to hear it
// CHANGED (2026-12-13): not while you're focusing (the pet keeps quiet then)
pet.addEventListener("mouseenter", function () {
  if (!focusingNow()) {
    playSound(currentSound());
  }
});

// CHANGED (2026-12-13): clicking, stroking and booping the pet now live in interactions.js

// The sound on/off button
function showSoundButton() {
  soundButton.textContent = data.soundOn ? "🔊 Sound on" : "🔇 Sound off";
}
soundButton.addEventListener("click", function () {
  data.soundOn = !data.soundOn;
  saveData();
  showSoundButton();
  playSound(data.pet ? currentSound() : "egg", true);   // a little sample when you turn it on
});

// ===== 9. The timer =====
let isFocus = true;                        // true = focus time, false = break time
// NEW (2026-12-12): how long the focus or break on the clock right now is, in minutes.
// It's fixed when that phase starts, so changing your settings in the middle of a
// session never changes that session (it only changes the next ones).
let phaseMinutes = data.timer.focus;
let secondsLeft = phaseMinutes * 60;       // CHANGED (2026-12-12): uses your chosen length
let endTime = null;                        // the clock time when this period ends
let timerId = null;                        // null = the timer is not running

// Turns a number of seconds into "MM:SS" text, e.g. 90 -> "01:30".
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

// Copies the timer onto the page.
function updateScreen() {
  const time = formatTime(secondsLeft);
  timeText.textContent = time;
  modeText.textContent = isFocus ? "Focus time" : "Break time";

  // NEW (2026-12-12): fill the timer ring. "progress" goes from 0 (just started) to 1 (done).
  const total = phaseMinutes * 60;   // CHANGED (2026-12-12): the length of this phase
  const progress = 1 - secondsLeft / total;
  const circumference = 2 * Math.PI * 96;   // the ring's radius is 96
  ringFill.style.strokeDashoffset = circumference * (1 - progress);
  ringFill.style.opacity = progress > 0 ? 1 : 0;   // hide the round dot at 0%
  timerRing.dataset.mode = isFocus ? "focus" : "break";
  document.title = time + " | Pomodoro";
}

// Runs a few times a second while the timer is going.
// Browsers slow down timers in background tabs, so instead of counting
// "one less second" each time, we check the real clock: how long until endTime?
let saidHalfway = false;   // NEW (2026-12-12): has the pet cheered at halfway yet this session?

function tick() {
  const msLeft = endTime - Date.now();          // Date.now() = current time in ms
  secondsLeft = Math.max(0, Math.ceil(msLeft / 1000));

  // NEW (2026-12-12): one cheer at the halfway point of a focus session
  // CHANGED (2026-12-12): halfway through THIS session, however long it is
  if (isFocus && !saidHalfway && secondsLeft > 0 && secondsLeft <= phaseMinutes * 30) {
    saidHalfway = true;
    petSay("halfway");
  }

  if (secondsLeft === 0) {
    finishPeriod();
  }
  updateScreen();
}

// The focus or break period is over: reward, then switch to the other one.
function finishPeriod() {
  if (isFocus) {
    rewardFocusSession(phaseMinutes);   // CHANGED (2026-12-12): rewarded for its real length
  } else {
    message.textContent = "Break's over. Back to focus!";
    petSay("breakOver");   // NEW (2026-12-12)
    pet.dataset.state = "focus";
  }
  isFocus = !isFocus;   // "!" flips true to false and false to true
  // CHANGED (2026-12-12): the next phase uses your current settings
  phaseMinutes = isFocus ? data.timer.focus : data.timer.break;
  secondsLeft = phaseMinutes * 60;
  endTime = Date.now() + secondsLeft * 1000;
  // NEW (2026-12-12): the focus session is over and the break has begun, so any new
  // milestones can pop up now (after the pet's own celebration has had a moment)
  if (!isFocus) {
    releaseCelebrations(1500);
  }
}

// The Start/Pause button.
startButton.addEventListener("click", function () {
  if (timerId === null) {
    // Start: work out when this period should end, then check 4 times a second.
    endTime = Date.now() + secondsLeft * 1000;
    timerId = setInterval(tick, 250);
    startButton.textContent = "Pause";
    pet.dataset.state = isFocus ? "focus" : "idle";
    if (isFocus) {
      message.textContent = data.pet.name + " is studying with you.";
      // NEW (2026-12-12): a pep talk, but only at the very start (not after a pause)
      if (secondsLeft === phaseMinutes * 60) {   // CHANGED (2026-12-12)
        petSay("start");
        saidHalfway = false;
      }
    }
  } else {
    stopTimer();
    message.textContent = "Paused.";
    releaseCelebrations(600);   // NEW (2026-12-12): paused, so waiting milestones can show
  }
});

// Stops the timer. secondsLeft keeps the time that was left, so Start carries on.
function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  startButton.textContent = "Start";
  pet.dataset.state = "idle";
}

// The Reset button puts the timer back to the beginning.
resetButton.addEventListener("click", function () {
  // Did you quit in the middle of a focus session?
  const quitEarly = isFocus && secondsLeft < phaseMinutes * 60;   // CHANGED (2026-12-12)

  stopTimer();
  isFocus = true;
  phaseMinutes = data.timer.focus;   // CHANGED (2026-12-12): back to a fresh session of your chosen length
  secondsLeft = phaseMinutes * 60;

  if (quitEarly) {
    // CHANGED (2026-12-13): no guilt for stopping early. A calm face and a kind note
    // (unfinished sessions still don't earn XP).
    message.textContent = "No worries! Only finished sessions earn XP, so start a new one whenever you're ready.";
    moodOverride = "okay";
    updatePet();          // NEW (2026-12-12): show the sad face before it speaks
    petSay("quit");       // NEW (2026-12-12)
    setTimeout(function () {
      moodOverride = null;
      updatePet();
    }, 4000);
  } else {
    message.textContent = "Ready when you are.";
  }

  updatePet();
  updateScreen();
  releaseCelebrations(600);   // NEW (2026-12-12): show any milestones that were waiting
});

// ===== 10. Start-up =====
// Runs once when the page loads.
updateScreen();
showSoundButton();
buildCollection();
showWardrobeButton();   // NEW (2026-12-12)

if (data.pet === null || findSpecies(data.pet.species) === undefined) {
  // No egg picked yet (or it was a species we removed): show the picker
  data.pet = null;
  showPicker(true);
} else {
  // NEW (2026-12-12): pets that were already Teens before paths existed get one now
  if (getStageIndex(data.pet.xp) >= EVOLVE_STAGE && !data.pet.form) {
    data.pet.form = choosePath(data.pet.habits);
    saveData();
  }
  // CHANGED (2026-12-12): also draws the pet's evolution path
  drawCurrentPet();
  showPicker(false);
  updatePet();
  if (data.totalSessions > 0) {
    message.textContent = data.pet.name + " is waiting for you. Press Start to study together.";
  } else {
    // CHANGED (2026-12-12): sessions can be any length now
    message.textContent = "Focus for " + STAGES[1].xp + " minutes in total to hatch your egg.";
  }
  setTimeout(greet, 700);   // NEW (2026-12-12): say hello once the page has settled
}
