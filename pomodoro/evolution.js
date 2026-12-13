// NEW (2026-12-12): Branching evolution.
//
// While your pet is a Baby and a Kid, it remembers WHEN and HOW MUCH you study.
// When it becomes a Teen, it evolves down one of four paths based on those habits.
// Each path adds an "aura" behind the pet and a little floating "charm".

const PATHS = {
  dawn:  { name: "Dawn",  emoji: "🌅", why: "most of your sessions were in the morning" },
  dusk:  { name: "Dusk",  emoji: "🌙", why: "most of your sessions were at night" },
  blaze: { name: "Blaze", emoji: "🔥", why: "you did 3 or more sessions on the days you studied" },
  bloom: { name: "Bloom", emoji: "🍃", why: "you studied at a nice balanced mix of times" },
};

// The pet evolves when it reaches this stage (3 = Teen, see STAGES in script.js)
const EVOLVE_STAGE = 3;

// Called after every finished focus session: adds it to the pet's habit counts.
// CHANGED (2026-12-12): "size" is the session's length compared with a classic 25-minute
// session (50 min = 2, 5 min = 0.2). Longer sessions count for more, so lots of tiny
// sessions can't push a pet onto the Blaze path ("3+ sessions a day") too easily.
function recordHabit(pet, size = 1) {
  // Older saves don't have habits yet, so start them at zero
  if (pet.habits === undefined) {
    pet.habits = { dawn: 0, dusk: 0, midday: 0, sessions: 0, days: 0, lastDay: null };
  }
  const habits = pet.habits;
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 14) {
    habits.dawn = habits.dawn + size;        // 4 am to 2 pm   (CHANGED (2026-12-12): + size, not + 1)
  } else if (hour >= 18 || hour < 4) {
    habits.dusk = habits.dusk + size;        // 6 pm to 4 am
  } else {
    habits.midday = habits.midday + size;    // 2 pm to 6 pm
  }
  habits.sessions = habits.sessions + size;
  if (habits.lastDay !== todayString()) {    // the first session on a new day
    habits.days = habits.days + 1;
    habits.lastDay = todayString();
  }
}

// Picks a path from the habits. Checked in order: the first rule that fits wins.
function choosePath(habits) {
  if (habits === undefined || habits.sessions === 0) {
    return "bloom";
  }
  if (habits.sessions / habits.days >= 3) {     // average sessions per study day
    return "blaze";
  }
  if (habits.dawn / habits.sessions >= 0.6) {   // 60% or more in the morning
    return "dawn";
  }
  if (habits.dusk / habits.sessions >= 0.6) {
    return "dusk";
  }
  return "bloom";
}

// ----- The art for each path -----
// Drawn on the same 200 x 200 grid as the pets. The pet's body is centred
// near (100, 122), so auras are rings around that point.

// A point on a circle around the pet: angle in degrees (0 = right, 90 = down)
function ringPoint(angle, radius) {
  const r = Math.PI * angle / 180;
  return [100 + radius * Math.cos(r), 122 + radius * Math.sin(r)];
}

// Angles from start to end in equal steps, e.g. angles(0, 360, 16) = 16 spots
function angles(start, end, count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(start + (end - start) * i / count);
  }
  return list;
}

const STAR_SHAPE = "l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z";

const PATH_ART = {
  dawn: {
    // A glowing disc with sun rays that slowly turn
    aura: `<circle cx="100" cy="122" r="80" fill="#ffe9a8" opacity="0.6" />
      <g class="x-spin" style="transform-origin: 100px 122px; animation-duration: 30s">
        ${angles(0, 360, 16).map(a => {
          const [tx, ty] = ringPoint(a, 97);
          const [lx, ly] = ringPoint(a - 6, 78);
          const [rx, ry] = ringPoint(a + 6, 78);
          return `<polygon points="${tx},${ty} ${lx},${ly} ${rx},${ry}" fill="#ffc94d" stroke="auto" />`;
        }).join("")}
      </g>`,
    charm: `<circle cx="166" cy="56" r="9" fill="#ffd84d" stroke="auto" />
      ${angles(0, 360, 8).map(a => {
        const r = Math.PI * a / 180;
        return `<line x1="${166 + 12 * Math.cos(r)}" y1="${56 + 12 * Math.sin(r)}" x2="${166 + 16 * Math.cos(r)}"
          y2="${56 + 16 * Math.sin(r)}" stroke="#f2a93b" stroke-width="2.5" stroke-linecap="round" />`;
      }).join("")}`,
  },
  dusk: {
    // A soft night-sky glow with twinkling stars around it
    aura: `<circle cx="100" cy="122" r="82" fill="#b3a9f5" opacity="0.6" />
      ${angles(180, 360, 7).concat([20, 160]).map((a, i) => {
        const [x, y] = ringPoint(a, 86);
        return `<path class="x-twinkle" style="animation-delay: ${i * 0.35}s" d="M${x - 2} ${y} ${STAR_SHAPE}"
          fill="#fff3b0" />`;
      }).join("")}`,
    charm: `<path d="M168 44 A13 13 0 1 0 178 66 A10 10 0 1 1 168 44 Z" fill="#fff3b0" stroke="auto" />`,
  },
  blaze: {
    // A ring of flickering flames around the sides and top
    aura: `<circle cx="100" cy="122" r="80" fill="#ffd0a0" opacity="0.5" />
      ${angles(170, 380, 9).map((a, i) => {
        const [x, y] = ringPoint(a, 84);
        return `<g class="form-flame" style="animation-delay: ${i * 0.15}s">
          ${flame(x, y, 0.75, "#ff7a2a")} ${flame(x, y + 3, 0.4, "#ffd84d")}</g>`;
      }).join("")}`,
    charm: `<g class="form-flame">${flame(166, 64, 0.6, "#ff7a2a")} ${flame(166, 66, 0.32, "#ffd84d")}</g>`,
  },
  bloom: {
    // A wreath of leaves with little pink flowers
    aura: `<circle cx="100" cy="122" r="80" fill="#d8f5c8" opacity="0.5" />
      ${angles(0, 360, 18).map((a, i) => {
        const [x, y] = ringPoint(a, 86);
        if (i % 3 === 0) {
          return angles(0, 360, 5).map(p => {
            const r = Math.PI * p / 180;
            return `<circle cx="${x + 4.5 * Math.cos(r)}" cy="${y + 4.5 * Math.sin(r)}" r="4" fill="#ff9ad5" />`;
          }).join("") + `<circle cx="${x}" cy="${y}" r="2.8" fill="#ffd84d" />`;
        }
        return `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(${a + 90} ${x} ${y})"
          fill="#7cc35b" stroke="auto" />`;
      }).join("")}`,
    charm: angles(0, 360, 5).map(p => {
      const r = Math.PI * p / 180;
      return `<circle cx="${166 + 6 * Math.cos(r)}" cy="${56 + 6 * Math.sin(r)}" r="5" fill="#ff9ad5" stroke="auto" />`;
    }).join("") + `<circle cx="166" cy="56" r="3.5" fill="#ffd84d" />`,
  },
};
