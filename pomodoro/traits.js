// Every species has a trait: a small bonus that rewards a study habit.
// Traits never let you study LESS. They reward WHEN and HOW you study,
// so picking a pet that fits your routine pays off.
//
// Each trait has two colours (its name is drawn in a gradient between them),
// a name, a short description, and a list of "effects".
// An effect is a small object whose "kind" says what it does:
//   hours        - bonus for sessions finished between two hours (24-hour clock)
//   days         - bonus on certain days of the week (0 = Sunday ... 6 = Saturday)
//   months       - bonus in certain months (0 = January ... 11 = December)
//   nthToday     - bonus on your Nth session of the day ("from" = that one and later,
//                  "exactly" = only that one)
//   firstToday   - bonus on your first session each day
//   comeback     - bonus on your first session after being away for "minDays" days
//   always       - bonus on every session
//   flat         - a fixed amount of extra XP every session
//   perStreakDay - extra XP for each day of your streak, up to "max"
//   perCollected - extra XP for each species in your collection, up to "max"
//   perSessions  - extra XP for every "every" sessions you've ever finished, up to "max"
//   lucky        - a "chance" (0 to 1) of getting double XP
//   shinyLuck    - multiplies the chance of hatching shiny
//   forgive      - your streak and mood forgive this many missed days
// "bonus" is a fraction: 0.25 means +25%.

const TRAITS = {
  // --- Real animals ---
  penguin:   { colors: ["#d9577a", "#2b6cb0"], name: "Early Bird", text: "+25% XP for sessions finished 5–9 am",
               effects: [{ kind: "hours", from: 5, to: 9, bonus: 0.25 }] },
  fox:       { colors: ["#a8321e", "#3f6b2a"], name: "Morning Hunt", text: "+25% XP for sessions finished 9 am–noon",
               effects: [{ kind: "hours", from: 9, to: 12, bonus: 0.25 }] },
  cat:       { colors: ["#b8860b", "#8c5b2e"], name: "Sunny Nap", text: "+25% XP for sessions finished noon–5 pm",
               effects: [{ kind: "hours", from: 12, to: 17, bonus: 0.25 }] },
  owl:       { colors: ["#2c3566", "#6a5acd"], name: "Night Owl", text: "+25% XP for sessions finished 9 pm–4 am",
               effects: [{ kind: "hours", from: 21, to: 4, bonus: 0.25 }] },
  bunny:     { colors: ["#2f8a3a", "#6aa84f"], name: "Lucky Foot", text: "3× more likely to hatch shiny",
               effects: [{ kind: "shinyLuck", times: 3 }] },
  bear:      { colors: ["#6b4226", "#3e5a7a"], name: "Hibernate", text: "Your streak and mood forgive 1 missed day",
               effects: [{ kind: "forgive", days: 1 }] },

  // NEW (2026-12-12)
  hedgehog:  { colors: ["#8a5a2b", "#c0392b"], name: "Midweek Hustle", text: "+40% XP on Wednesdays",
               effects: [{ kind: "days", days: [3], bonus: 0.4 }] },
  frog:      { colors: ["#2f8a3a", "#1f7a8c"], name: "Monday Leap", text: "+35% XP on Mondays",
               effects: [{ kind: "days", days: [1], bonus: 0.35 }] },

  // --- Mythical creatures ---
  spiritfox: { colors: ["#7b4fd0", "#d9473f"], name: "Twilight", text: "+25% XP for sessions finished 5–9 pm",
               effects: [{ kind: "hours", from: 17, to: 21, bonus: 0.25 }] },
  dragon:    { colors: ["#2e7d32", "#c9a227"], name: "Hoard", text: "+1 XP for every 10 sessions you've ever finished (up to +10)",
               effects: [{ kind: "perSessions", every: 10, xp: 1, max: 10 }] },
  unicorn:   { colors: ["#e0559a", "#7b61ff"], name: "Fresh Start", text: "+40% XP on your first session each day",
               effects: [{ kind: "firstToday", bonus: 0.4 }] },
  phoenix:   { colors: ["#c62828", "#d4a017"], name: "Rebirth", text: "+100% XP on your first session after 2+ days away",
               effects: [{ kind: "comeback", minDays: 2, bonus: 1 }] },
  kraken:    { colors: ["#1f6fa8", "#4b3fa8"], name: "Deep Dive", text: "+25% XP on your 3rd session of the day and after",
               effects: [{ kind: "nthToday", from: 3, bonus: 0.25 }] },
  jackalope: { colors: ["#a0522d", "#b8902a"], name: "Weekend Wanderer", text: "+25% XP on Saturdays and Sundays",
               effects: [{ kind: "days", days: [0, 6], bonus: 0.25 }] },
  griffin:   { colors: ["#8a6a2b", "#4a6a8a"], name: "Collector", text: "+2 XP for each species in your collection (up to +12)",
               effects: [{ kind: "perCollected", xp: 2, max: 12 }] },
  yeti:      { colors: ["#2f6a9a", "#5a9ac8"], name: "Winter Spirit", text: "+30% XP in December, January and February",
               effects: [{ kind: "months", months: [11, 0, 1], bonus: 0.3 }] },
  ghost:     { colors: ["#6a5a9e", "#3a3466"], name: "Friday Fright", text: "+40% XP on Fridays",
               effects: [{ kind: "days", days: [5], bonus: 0.4 }] },
  slime:     { colors: ["#2f8f3f", "#5aa84a"], name: "Gooey Growth", text: "+3 XP on every session",
               effects: [{ kind: "flat", xp: 3 }] },
  thunderbird: { colors: ["#2c4380", "#c9970a"], name: "Workday Storm", text: "+15% XP Monday to Friday",
               effects: [{ kind: "days", days: [1, 2, 3, 4, 5], bonus: 0.15 }] },
  mandrake:  { colors: ["#5f9a43", "#8a5a2b"], name: "Deep Roots", text: "+1 XP for each day of your streak (up to +10)",
               effects: [{ kind: "perStreakDay", xp: 1, max: 10 }] },
  imp:       { colors: ["#b22222", "#6b1d2e"], name: "Mischief", text: "20% chance of double XP",
               effects: [{ kind: "lucky", chance: 0.2 }] },
  kappa:     { colors: ["#2f8a6a", "#2b7fb0"], name: "Second Wind", text: "+40% XP on your 2nd session of the day",
               effects: [{ kind: "nthToday", exactly: 2, bonus: 0.4 }] },

  // --- NEW (2026-12-12): Six more mythical creatures ---
  fairy:     { colors: ["#c2458a", "#7b61ff"], name: "Pixie Dust", text: "2× more likely to hatch shiny, and 10% chance of double XP",
               effects: [{ kind: "shinyLuck", times: 2 }, { kind: "lucky", chance: 0.1 }] },
  wisp:      { colors: ["#1f7ab8", "#3a9ac8"], name: "Midsummer Glow", text: "+25% XP in June, July and August",
               effects: [{ kind: "months", months: [5, 6, 7], bonus: 0.25 }] },
  owlbear:   { colors: ["#6b4226", "#2c3566"], name: "Night Den", text: "+15% XP for sessions finished 9 pm–4 am, and your streak forgives 1 missed day",
               effects: [{ kind: "hours", from: 21, to: 4, bonus: 0.15 }, { kind: "forgive", days: 1 }] },
  mimic:     { colors: ["#b8860b", "#a0522d"], name: "Surprise!", text: "30% chance of double XP",
               effects: [{ kind: "lucky", chance: 0.3 }] },
  tanuki:    { colors: ["#4f8a3a", "#8a5a2b"], name: "Lazy Sunday", text: "+40% XP on Sundays",
               effects: [{ kind: "days", days: [0], bonus: 0.4 }] },
  nessie:    { colors: ["#2f6b5e", "#1f5f99"], name: "Hidden Depths", text: "+50% XP on your 4th session of the day and after",
               effects: [{ kind: "nthToday", from: 4, bonus: 0.5 }] },

  // --- NEW (2026-12-12): Seasonal creatures ---
  reindeer:  { colors: ["#c62828", "#2f7a4a"], name: "Gift Giver", text: "25% chance of double XP",
               effects: [{ kind: "lucky", chance: 0.25 }] },
  lamb:      { colors: ["#e0559a", "#5bb04a"], name: "Spring Fever", text: "+25% XP in March, April and May",
               effects: [{ kind: "months", months: [2, 3, 4], bonus: 0.25 }] },
  crab:      { colors: ["#e8533f", "#1f8fb8"], name: "Beach Day", text: "+25% XP for sessions finished 2–8 pm",
               effects: [{ kind: "hours", from: 14, to: 20, bonus: 0.25 }] },
  pumpkin:   { colors: ["#d9661a", "#6b3fa0"], name: "Harvest Moon", text: "+30% XP in September, October and November",
               effects: [{ kind: "months", months: [8, 9, 10], bonus: 0.3 }] },

  // --- Secret creatures: stronger traits ---
  moonmoth:  { colors: ["#b8962a", "#5a4a9e"], name: "Moonlight", text: "+40% XP for sessions finished 7 pm–6 am",
               effects: [{ kind: "hours", from: 19, to: 6, bonus: 0.4 }] },
  cloudwhale: { colors: ["#3b8fd6", "#6a7fd0"], name: "Sky Song", text: "+20% XP on every session",
               effects: [{ kind: "always", bonus: 0.2 }] },
  mossgolem: { colors: ["#4a7a3a", "#8a7a5a"], name: "Unbreakable", text: "Your streak and mood forgive 2 missed days",
               effects: [{ kind: "forgive", days: 2 }] },
  galaxycat: { colors: ["#7b3fd0", "#d14fa0"], name: "Cosmic Luck", text: "25% chance of double XP, and 3× more likely to hatch shiny",
               effects: [{ kind: "lucky", chance: 0.25 }, { kind: "shinyLuck", times: 3 }] },
};

// Is the current hour between "from" and "to"? If "to" is smaller than
// "from" (like 21 to 4), the window wraps around midnight.
function isHourBetween(from, to) {
  const hour = new Date().getHours();
  if (from < to) {
    return hour >= from && hour < to;
  }
  return hour >= from || hour < to;
}

// Does this effect depend only on the clock or calendar, and does it apply right now?
// Used to show "active now" next to time-based traits.
function isActiveNow(effect) {
  const now = new Date();
  switch (effect.kind) {
    case "hours":  return isHourBetween(effect.from, effect.to);
    case "days":   return effect.days.includes(now.getDay());
    case "months": return effect.months.includes(now.getMonth());
    default:       return false;
  }
}

// How many focus sessions you've finished today
// CHANGED (2026-12-12): counted in classic 25-minute sessions (50 minutes today = 2), to
// match how rewardFocusSession decides "which session of the day" it is
function sessionsToday() {
  return data.todayDate === todayString() ? Math.floor(data.todayMinutes / STANDARD_MINUTES) : 0;
}

// Would this effect help you if you started a session right now?
// Effects that ALWAYS work (like Slime's +3 XP) return false here, because
// we only want to point out traits that depend on timing or your situation.
function isUsefulNow(effect) {
  const away = data.lastStudyDay === null ? null : daysSince(data.lastStudyDay);
  const nextSession = sessionsToday() + 1;     // which session of the day would be next
  switch (effect.kind) {
    case "hours":
    case "days":
    case "months":
      return isActiveNow(effect);
    case "firstToday":
      return nextSession === 1;
    case "nthToday":
      return effect.exactly !== undefined ? nextSession === effect.exactly : nextSession >= effect.from;
    case "comeback":
      return away !== null && away >= effect.minDays;
    case "forgive":
      // Useful if you missed a day, the streak would normally be broken,
      // but this trait would still save it
      return away !== null && data.streak > 0 && away >= 2 && away <= 1 + effect.days;
    default:
      return false;
  }
}

// Does this trait depend on timing or your situation? (false = it always works)
function isTraitSituational(trait) {
  const situational = ["hours", "days", "months", "firstToday", "nthToday", "comeback", "forgive"];
  return trait.effects.some(function (effect) {
    return situational.includes(effect.kind);
  });
}

// Is any part of this trait useful right now? (.some = "is at least one true?")
function isTraitUsefulNow(trait) {
  return trait.effects.some(isUsefulNow);
}

// How much extra XP one effect gives for the session you just finished.
// "info" holds facts about this session: which session of the day it is
// and how many days you were away before it.
// A "switch" picks one case to run based on a value, just like in Java.
function effectBonus(effect, baseXP, info) {
  switch (effect.kind) {
    case "hours":
    case "days":
    case "months":
      return isActiveNow(effect) ? Math.round(baseXP * effect.bonus) : 0;
    case "nthToday": {
      const matches = effect.exactly !== undefined
        ? info.sessionOfDay === effect.exactly
        : info.sessionOfDay >= effect.from;
      return matches ? Math.round(baseXP * effect.bonus) : 0;
    }
    case "firstToday":
      return info.sessionOfDay === 1 ? Math.round(baseXP * effect.bonus) : 0;
    case "comeback":
      return info.daysAway !== null && info.daysAway >= effect.minDays ? Math.round(baseXP * effect.bonus) : 0;
    case "always":
      return Math.round(baseXP * effect.bonus);
    case "flat":
      return effect.xp;
    case "perStreakDay":
      return Math.min(effect.max, effect.xp * data.streak);
    case "perCollected":
      return Math.min(effect.max, effect.xp * countCollected());
    case "perSessions":
      // CHANGED (2026-12-12): counts your focus time in 25-minute sessions, so tiny sessions don't count extra
      return Math.min(effect.max, effect.xp * Math.floor(data.focusMinutes / STANDARD_MINUTES / effect.every));
    case "lucky":
      return Math.random() < effect.chance ? baseXP : 0;    // double = the base XP again
    default:
      return 0;   // shinyLuck and forgive don't give XP
  }
}

// Hands a trait's two colours to the CSS as "variables" (--c1 and --c2),
// which style.css uses to paint the trait name in a gradient.
function traitColors(trait) {
  return `--c1: ${trait.colors[0]}; --c2: ${trait.colors[1]}`;
}

// The trait of the pet you're raising now (or undefined if there's no pet yet).
function currentTrait() {
  return data.pet === null ? undefined : TRAITS[data.pet.species];
}

// Adds up one kind of number across the current trait's effects,
// e.g. traitTotal("forgive", "days") = how many missed days are forgiven.
function traitTotal(kind, field, startValue) {
  let total = startValue;
  const trait = currentTrait();
  if (trait !== undefined) {
    for (const effect of trait.effects) {
      if (effect.kind === kind) {
        total = kind === "shinyLuck" ? total * effect[field] : total + effect[field];
      }
    }
  }
  return total;
}

// How many missed days your streak and mood forgive (0 for most pets).
function forgivenDays() {
  return traitTotal("forgive", "days", 0);
}

// How much more likely the current pet is to hatch shiny (1 = normal).
function shinyMultiplier() {
  return traitTotal("shinyLuck", "times", 1);
}
