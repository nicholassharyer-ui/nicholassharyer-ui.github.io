// NEW (2026-12-12): Timer settings. Choose how long you focus and how long you rest.
//
// The ⏱️ button under the timer opens a small pop-up with:
//   - four presets (Quick, Classic, Deep, Extended),
//   - a slider and a number box for focus (5–120 min) and break (1–60 min),
//   - a live summary: cycle length, XP, whether it counts for milestones, shiny chance,
//   - Apply, Cancel and Restore defaults.
//
// Your choice is saved in data.timer ({ focus, break }). Nothing changes until you
// press Apply. If a session or break is already going, it keeps its length and the
// new lengths start with the next phase (see phaseMinutes in script.js).

const PRESETS = [
  { name: "Quick Focus",      emoji: "🌱", focus: 15, break: 5 },
  { name: "Classic Pomodoro", emoji: "🍅", focus: 25, break: 5 },
  { name: "Deep Focus",       emoji: "🌊", focus: 50, break: 10 },
  { name: "Extended Focus",   emoji: "🏔️", focus: 90, break: 15 },
];

const timerSettingsButton = document.getElementById("timer-settings-button");
const timerSettingsLabel = document.getElementById("timer-settings-label");
const timerDialog = document.getElementById("timer-dialog");
const timerPresets = document.getElementById("timer-presets");
const timerCustomTag = document.getElementById("timer-custom-tag");
const timerSummary = document.getElementById("timer-summary");
const timerNote = document.getElementById("timer-note");
const timerError = document.getElementById("timer-error");
const timerApply = document.getElementById("timer-apply");
const timerCancel = document.getElementById("timer-cancel");
const timerRestore = document.getElementById("timer-restore");

// The two lengths, each with its slider, number box and allowed range
const TIMER_FIELDS = {
  focus: { slider: document.getElementById("focus-slider"), number: document.getElementById("focus-number"),
           limits: FOCUS_LIMITS, name: "Focus" },
  break: { slider: document.getElementById("break-slider"), number: document.getElementById("break-number"),
           limits: BREAK_LIMITS, name: "Break" },
};

// What's in the pop-up right now (only saved when you press Apply)
let draft = { focus: DEFAULT_FOCUS, break: DEFAULT_BREAK };
// Which boxes have something that isn't a valid number in them
const badFields = new Set();

// "25 / 5 min" on the button
function showTimerLabel() {
  timerSettingsLabel.textContent = data.timer.focus + " / " + data.timer.break + " min";
  timerSettingsButton.setAttribute("aria-label", "Timer settings: " + data.timer.focus
    + " minute focus, " + data.timer.break + " minute break");
}

// Has the phase on the clock started? (running, or paused partway through)
function phaseInProgress() {
  return timerId !== null || secondsLeft < phaseMinutes * 60;
}
// Is a focus session going on right now (running or paused)?
function focusSessionInProgress() {
  return isFocus && phaseInProgress();
}

// The preset these lengths match, or undefined for your own custom mix
function matchingPreset(focus, rest) {
  return PRESETS.find(p => p.focus === focus && p.break === rest);
}

// "×1.25" (or "×1" when there's no bonus)
function shinyText(bonus) {
  return "×" + bonus;
}

// Draws the preset cards, marking the one that matches the draft
function buildPresets() {
  timerPresets.innerHTML = "";
  const picked = matchingPreset(draft.focus, draft.break);
  for (const preset of PRESETS) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "timer-preset" + (preset === picked ? " picked" : "");
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", preset === picked);
    const bonus = shinyDurationBonus(preset.focus);
    card.innerHTML = `
      <span class="preset-emoji" aria-hidden="true">${preset.emoji}</span>
      <span class="preset-name">${preset.name}</span>
      <span class="preset-times">${preset.focus} / ${preset.break} min</span>
      ${bonus > 1 ? `<span class="preset-shiny">✨ ${shinyText(bonus)} shiny</span>` : ""}`;
    card.addEventListener("click", function () {
      setDraft(preset.focus, preset.break);
    });
    timerPresets.appendChild(card);
  }
  timerCustomTag.hidden = picked !== undefined;   // "✏️ Custom" when no preset matches
}

// The live summary under the controls
function buildSummary() {
  const focus = draft.focus;
  const percent = Math.round(focus / STANDARD_MINUTES * 100);
  const counts = focus >= COUNTED_MINUTES;
  const bonus = shinyDurationBonus(focus);
  const isEgg = data.pet !== null && getStageIndex(data.pet.xp) === 0;
  timerSummary.innerHTML = `
    <li><span aria-hidden="true">📚</span> Focus <b>${focus} min</b> · <span aria-hidden="true">☕</span> Break <b>${draft.break} min</b></li>
    <li><span aria-hidden="true">🔁</span> One full cycle: <b>${formatMinutes(focus + draft.break)}</b></li>
    <li><span aria-hidden="true">⭐</span> <b>+${focus} XP</b> per finished session
      <small>(${percent}% of a classic session, plus your pet's trait bonus)</small></li>
    <li class="${counts ? "yes" : "no"}"><span aria-hidden="true">🏅</span> ${counts
      ? "Counts toward session milestones"
      : "Under " + COUNTED_MINUTES + " min: earns XP and a study day, but doesn't count toward session milestones"}</li>
    <li class="${bonus > 1 ? "shiny" : ""}"><span aria-hidden="true">✨</span> Shiny chance <b>${shinyText(bonus)}</b>
      <small>${bonus > 1
        ? "more likely when an egg hatches" + (isEgg ? "" : " (your next egg)") + ", never guaranteed"
        : "normal chance when an egg hatches"}</small></li>`;

  // Tell them if the new lengths will wait for the current phase to finish
  if (phaseInProgress()) {
    timerNote.hidden = false;
    timerNote.textContent = isFocus
      ? "⏳ Your current focus session keeps its " + phaseMinutes + " minutes. New lengths start after it."
      : "⏳ Your current break keeps its " + phaseMinutes + " minutes. New lengths start with your next focus session.";
  } else {
    timerNote.hidden = true;
  }
}

// Puts new lengths in the pop-up (from a preset, a slider or Restore defaults)
function setDraft(focus, rest) {
  draft = { focus: focus, break: rest };
  badFields.clear();
  for (const key of ["focus", "break"]) {
    TIMER_FIELDS[key].slider.value = draft[key];
    TIMER_FIELDS[key].number.value = draft[key];
    TIMER_FIELDS[key].number.removeAttribute("aria-invalid");
  }
  showErrors();
  buildPresets();
  buildSummary();
}

// Shows a message under the boxes if something typed isn't valid, and blocks Apply
function showErrors() {
  if (badFields.size === 0) {
    timerError.hidden = true;
    timerApply.disabled = false;
    return;
  }
  const messages = [...badFields].map(function (key) {
    const field = TIMER_FIELDS[key];
    return field.name + " must be a whole number from " + field.limits.min + " to " + field.limits.max + " minutes.";
  });
  timerError.textContent = messages.join(" ");
  timerError.hidden = false;
  timerApply.disabled = true;
}

// Wires up one length's slider and number box
function setUpField(key) {
  const field = TIMER_FIELDS[key];

  // Dragging the slider: always a valid whole number
  field.slider.addEventListener("input", function () {
    draft[key] = Number(field.slider.value);
    field.number.value = draft[key];
    badFields.delete(key);
    field.number.removeAttribute("aria-invalid");
    showErrors();
    buildPresets();
    buildSummary();
  });

  // Don't even let these keys be typed: minus, plus, decimal points and "e" (as in 1e5)
  field.number.addEventListener("keydown", function (event) {
    if (["-", "+", ".", ",", "e", "E"].includes(event.key)) {
      event.preventDefault();
    }
  });

  // Typing: only whole numbers inside the limits are accepted
  field.number.addEventListener("input", function () {
    const text = field.number.value.trim();
    const value = Number(text);
    if (/^\d+$/.test(text) && value >= field.limits.min && value <= field.limits.max) {
      draft[key] = value;
      field.slider.value = value;
      badFields.delete(key);
      field.number.removeAttribute("aria-invalid");
      buildPresets();
      buildSummary();
    } else {
      badFields.add(key);
      field.number.setAttribute("aria-invalid", "true");
    }
    showErrors();
  });

  // Leaving the box: tidy up whatever's there into the nearest allowed value
  field.number.addEventListener("change", function () {
    const value = Number(field.number.value);
    if (field.number.value.trim() === "" || Number.isNaN(value)) {
      field.number.value = draft[key];               // empty or nonsense: put back the last good value
    } else {
      draft[key] = Math.min(field.limits.max, Math.max(field.limits.min, Math.round(value)));
      field.number.value = draft[key];
    }
    field.slider.value = draft[key];
    badFields.delete(key);
    field.number.removeAttribute("aria-invalid");
    showErrors();
    buildPresets();
    buildSummary();
  });
}
setUpField("focus");
setUpField("break");

// ----- Opening and closing -----

timerSettingsButton.addEventListener("click", function () {
  setDraft(data.timer.focus, data.timer.break);   // start from what's saved
  timerDialog.showModal();
});

timerCancel.addEventListener("click", function () {
  timerDialog.close();                            // nothing saved
});

// Restore defaults puts 25 / 5 in the pop-up; Apply saves it
timerRestore.addEventListener("click", function () {
  setDraft(DEFAULT_FOCUS, DEFAULT_BREAK);
});

// Closing the pop-up lets any waiting milestone notices through (achievements.js)
timerDialog.addEventListener("close", function () {
  releaseCelebrations(300);
});

timerApply.addEventListener("click", function () {
  if (badFields.size > 0) {
    return;
  }
  const oldBonus = shinyDurationBonus(data.timer.focus);
  const newBonus = shinyDurationBonus(draft.focus);
  const waits = phaseInProgress();

  data.timer = { focus: draft.focus, break: draft.break };
  saveData();
  // Nothing on the clock yet? Show the new length straight away.
  if (!waits) {
    phaseMinutes = isFocus ? data.timer.focus : data.timer.break;
    secondsLeft = phaseMinutes * 60;
    updateScreen();
  }
  timerDialog.close();
  showTimerLabel();

  const preset = matchingPreset(data.timer.focus, data.timer.break);
  message.textContent = "⏱️ " + (preset ? preset.name + ": " : "Custom timer: ")
    + data.timer.focus + " min focus, " + data.timer.break + " min break."
    + (waits ? " It starts after the current " + (isFocus ? "focus session" : "break") + "." : "");

  // A bigger shiny bonus than before? Your pet tells you about it, but never in the
  // middle of a focus session (then it's just a line in the message instead).
  if (newBonus > oldBonus) {
    if (focusSessionInProgress()) {
      message.textContent += " ✨ Your next sessions get a " + shinyText(newBonus) + " shiny chance.";
    } else {
      shinyHint(newBonus);
    }
  }
});

// ----- The shiny bonus speech bubble -----

// CHANGED (2026-12-13): more shiny hint lines (Blend 2.0)
const SHINY_LINES = [
  "A longer study session? We might discover something extra special!",
  "Feeling lucky? Longer focus sessions increase our shiny chances!",
  "I have a feeling something rare is waiting for us…",
  "Extra focus, extra sparkle!",
  "A longer adventure adds a little sparkle.",
  "Our shiny chances just got brighter.",
  "There might be a sparkly surprise.",
];

function shinyHint(bonus) {
  if (data.pet === null) {
    return;
  }
  const opener = pet.dataset.stage === "egg" ? "*wiggle wiggle*" : PET_SOUNDS[data.pet.species];
  // CHANGED (2026-12-13): passes how important the hint is (see SPEECH_PRIORITY in speech.js)
  say(opener + " " + pickLine(SHINY_LINES) + " (" + shinyText(bonus) + " shiny chance)", 6000, "shiny",
    SPEECH_PRIORITY.shinyHint);
  playSound("sparkle", true);   // a soft chime (only if sound is on)
}

// Start-up
showTimerLabel();
updateScreen();
