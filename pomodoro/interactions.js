// NEW (2026-12-13): Interactive study pets.
//
// A little menu in the corner of the room lets you Pet, Boop, give a Treat, Play,
// let your pet Rest, or Celebrate. You can also stroke the pet by dragging across it
// (or swiping on a phone), and click its nose to boop it.
//
// It's all just for fun: nothing here changes XP, shinies, evolution or anything
// else, and your pet never gets hungry, tired or sad if you don't use it.
// While a focus session is running, the menu hides and the pet ignores clicks.
//
// How it works: we set data-react (what it's doing) and data-face (its expression)
// on the pet, and style.css does the animating. Little props (treats, toys,
// bubbles...) are drawn as SVG on top of the pet and removed afterwards.

const care = document.getElementById("care");
const careToggle = document.getElementById("care-toggle");
const careMenu = document.getElementById("care-menu");
const careButtons = careMenu.querySelectorAll(".care-button");

// How long each interaction lasts, in milliseconds. You can't start a new one
// before the current one has finished (so fast clicks can't stack them up).
const ACTION_TIME = { petting: 1100, boop: 1300, treat: 3000, play: 3400, celebrate: 2600, cheer: 1000 };

const EGG_CAN = ["pet", "boop", "celebrate"];   // eggs can't eat, play or nap
const STAGE_SCALE = { baby: 0.6, kid: 0.75, teen: 0.9, graduate: 1 };   // same as style.css

let busyUntil = 0;         // the time the current interaction ends
let actionTimers = [];     // timers we may need to cancel (e.g. when focus starts)
let resting = false;       // is the pet taking a nap?
let lastPettingLine = 0;   // when the pet last spoke while being petted
let propCount = 0;         // gives every prop's gradients their own ids

// ----- Small helpers -----

// Can you interact with the pet right now? Not while a focus session is running.
function canInteract() {
  return data.pet !== null && !app.hidden && !focusingNow();
}
function isEgg() {
  return pet.dataset.stage === "egg";
}
function isBusy() {
  return Date.now() < busyUntil;
}
// Like setTimeout, but remembered so endInteraction() can cancel it
function later(fn, ms) {
  actionTimers.push(setTimeout(fn, ms));
}
function setFace(face) {
  if (face && !isEgg()) {
    pet.dataset.face = face;
  } else {
    delete pet.dataset.face;
  }
}
function removeProps() {
  pet.querySelectorAll(".prop").forEach(prop => prop.remove());
}

// Stops whatever the pet is doing right away and tidies up (props, faces, timers)
function endInteraction() {
  actionTimers.forEach(clearTimeout);
  actionTimers = [];
  delete pet.dataset.react;
  delete pet.dataset.play;
  delete pet.dataset.face;
  removeProps();
  resting = false;
  busyUntil = 0;
  updateCareMenu();
}

// Starts an interaction: sets data-react (style.css animates it) and ends it on time
function begin(react, face) {
  endInteraction();               // also wakes the pet if it was napping
  void pet.getBoundingClientRect();   // lets the same animation play again from the start
  pet.dataset.react = react;
  setFace(face);
  busyUntil = Date.now() + ACTION_TIME[react];
  later(endInteraction, ACTION_TIME[react]);
}

// Hearts (or sparkles for eggs) that float up, using the hearts from the old click
function floatHearts(count) {
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = isEgg() ? "✨" : "♥";
    heart.style.left = (40 + Math.random() * 20) + "%";
    heart.style.animationDelay = (i * 0.15) + "s";
    petArea.appendChild(heart);
    heart.addEventListener("animationend", function () { heart.remove(); });
  }
}

// ----- Props: small SVG drawings in the same Blend style as the pets -----

// Gives shapes the Blend look, like buildPetSVG does for pets: stroke="ink" becomes an
// outline in a darker shade of the shape's own colour, and every fill gets a soft gradient.
function blendArt(art) {
  propCount = propCount + 1;
  const id = "prop" + propCount;
  const gradients = {};
  art = art.replace(/fill="(#[0-9a-fA-F]{6})" stroke="ink"/g, function (match, color) {
    return `fill="${color}" stroke="${mixColor(color, INK, 0.5)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  });
  art = art.replace(/fill="(#[0-9a-fA-F]{6})"/g, function (match, color) {
    const gradientId = id + "-" + color.slice(1);
    gradients[gradientId] = `
      <radialGradient id="${gradientId}" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stop-color="${mixColor(color, "#ffffff", 0.45)}" />
        <stop offset="55%" stop-color="${color}" />
        <stop offset="100%" stop-color="${mixColor(color, "#000000", 0.18)}" />
      </radialGradient>`;
    return `fill="url(#${gradientId})"`;
  });
  return `<defs>${Object.values(gradients).join("")}</defs>${art}`;
}

// Adds a prop to the pet drawing. "sized" props grow with the pet (a treat should be
// at a baby's mouth, not floating above it), using the same scale as style.css.
function addProp(className, art, sized = false) {
  const scale = STAGE_SCALE[pet.dataset.stage] || 1;
  const prop = document.createElementNS("http://www.w3.org/2000/svg", "g");
  prop.setAttribute("class", "prop " + className);
  if (sized) {
    prop.setAttribute("transform", `translate(100 190) scale(${scale}) translate(-100 -190)`);
  }
  prop.innerHTML = blendArt(art);
  pet.appendChild(prop);
  return prop;
}

// One little piece of a prop: placed at x, y, with its own animation and delay
function piece(x, y, className, delay, art) {
  return `<g transform="translate(${x} ${y})"><g class="${className}" style="animation-delay: ${delay}s">${art}</g></g>`;
}

const SPARKLE = `<path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z" fill="#ffe08a" stroke="ink" />`;
const BUBBLE = `<circle r="7" fill="#cfefff" stroke="ink" /><circle cx="-2.5" cy="-2.5" r="2" fill="#ffffff" />`;
const LEAF = `<path d="M0 -10 C8 -6 8 6 0 10 C-8 6 -8 -6 0 -10 Z" fill="#e8a03c" stroke="ink" />
              <path d="M0 -8 L0 9" stroke="#b8741f" stroke-width="1.5" />`;
const GREEN_LEAF = LEAF.replace("#e8a03c", "#8fd16a").replace("#b8741f", "#5f9a43");
const TOY_STAR = `<path d="M0 -9 L2.6 -3 L9 -2.8 L4 1.4 L5.6 8 L0 4.4 L-5.6 8 L-4 1.4 L-9 -2.8 L-2.6 -3 Z" fill="#ffe08a" stroke="ink" />`;
const YARN = `<circle r="11" fill="#e86a8a" stroke="ink" />
              <path d="M-8 -6 Q0 0 -4 9 M-2 -10 Q6 -2 2 10 M5 -9 Q11 0 7 7" stroke="#c44d70" stroke-width="1.8" fill="none" />`;
const SNOWFLAKE = `<path d="M0 -6 L0 6 M-5 -3 L5 3 M-5 3 L5 -3" stroke="#a8cdf0" stroke-width="2.2" stroke-linecap="round" />`;

function feather(color) {
  return `<path d="M0 -9 C5 -5 5 5 0 9 C-5 5 -5 -5 0 -9 Z" fill="${color}" stroke="ink" />`;
}
function ball(color) {
  return `<circle r="10" fill="${color}" stroke="ink" /><path d="M-9 -3 Q0 3 9 -3" stroke="#ffffff" stroke-width="2.5" fill="none" />`;
}

// A few sparkles that pop around the pet (celebrations and shinies)
function sparkleProp(count = 6) {
  const spots = [[40, 70], [160, 64], [28, 130], [172, 126], [70, 40], [134, 38], [100, 24], [52, 170]];
  return spots.slice(0, count).map(([x, y], i) => piece(x, y, "pop", i * 0.18, SPARKLE)).join("");
}

// ----- Treats (no hunger, no inventory: just a snack for fun) -----

const TREATS = {
  berry: `<path d="M0 12 C-12 4 -13 -8 -5 -10 C-2 -11 2 -11 5 -10 C13 -8 12 4 0 12 Z" fill="#e8434f" stroke="ink" />
          <path d="M-7 -10 L-3 -15 L0 -11 L3 -15 L7 -10 Z" fill="#5fa84a" stroke="ink" />
          <g fill="#ffe08a"><ellipse cx="-4" cy="-3" rx="1" ry="1.5" /><ellipse cx="4" cy="-2" rx="1" ry="1.5" /><ellipse cx="0" cy="4" rx="1" ry="1.5" /></g>`,
  biscuit: `<circle r="11" fill="#d9a35b" stroke="ink" />
            <g fill="#6b4128"><circle cx="-4" cy="-3" r="1.8" /><circle cx="4" cy="-1" r="1.8" /><circle cx="-1" cy="5" r="1.8" /></g>`,
  apple: `<path d="M-13 -3 A13 13 0 0 0 13 -3 Z" fill="#d9473f" stroke="ink" />
          <path d="M-10 -3 A10 10 0 0 0 10 -3 Z" fill="#fff3d1" />
          <g fill="#6b4128"><ellipse cx="-3" cy="1" rx="1" ry="1.8" /><ellipse cx="3" cy="1" rx="1" ry="1.8" /></g>`,
  blueberries: `<circle cx="-6" cy="3" r="6" fill="#5b6fd1" stroke="ink" /><circle cx="6" cy="3" r="6" fill="#5b6fd1" stroke="ink" />
                <circle cx="0" cy="-5" r="6" fill="#6c7fe0" stroke="ink" />`,
  // Species-themed magical snacks
  starcookie: `<path d="M0 -12 L3.5 -4 L12 -3.6 L5.4 1.8 L7.4 10.6 L0 5.8 L-7.4 10.6 L-5.4 1.8 L-12 -3.6 L-3.5 -4 Z" fill="#ffd36b" stroke="ink" />
               <g fill="#ffffff"><circle cx="0" cy="0" r="1.6" /><circle cx="-3" cy="-4" r="1" /><circle cx="3" cy="3" r="1" /></g>`,
  emberberry: `<circle r="10" fill="#ff8a3d" stroke="ink" /><path d="M0 -10 C4 -16 8 -14 6 -10 C4 -12 2 -11 0 -10 Z" fill="#ffd36b" stroke="ink" />
               <circle cx="-3" cy="-3" r="2.5" fill="#ffd36b" />`,
  fish: `<path d="M-12 0 C-6 -9 6 -9 10 0 C6 9 -6 9 -12 0 Z" fill="#f2a65a" stroke="ink" />
         <path d="M8 0 L16 -7 L16 7 Z" fill="#f2a65a" stroke="ink" /><circle cx="-5" cy="-2" r="1.6" fill="#6b4128" />`,
  cucumber: `<circle r="11" fill="#6fbf5a" stroke="ink" /><circle r="8" fill="#d8f0b0" />
             <g fill="#a9d68a"><ellipse cx="0" cy="-4" rx="1" ry="2" /><ellipse cx="-4" cy="2" rx="1" ry="2" /><ellipse cx="4" cy="2" rx="1" ry="2" /></g>`,
  carrot: `<path d="M-5 -6 L5 -6 L0 14 Z" fill="#f08a24" stroke="ink" />
           <path d="M-2 -6 L-6 -14 M0 -6 L0 -15 M2 -6 L6 -14" stroke="#5fa84a" stroke-width="3" stroke-linecap="round" />`,
  honeycake: `<rect x="-11" y="-8" width="22" height="16" rx="5" fill="#f2c14e" stroke="ink" />
              <path d="M-9 -8 L9 -8 L9 -4 Q6 0 4 -4 Q1 2 -2 -4 Q-5 1 -9 -4 Z" fill="#ffe08a" />`,
  acorn: `<ellipse cx="0" cy="3" rx="8" ry="9" fill="#c98a4b" stroke="ink" />
          <path d="M-10 -2 Q0 -12 10 -2 Z" fill="#8a5a3a" stroke="ink" /><path d="M0 -8 L1 -13" stroke="#8a5a3a" stroke-width="2.5" stroke-linecap="round" />`,
  cloudcandy: `<circle cx="-6" cy="2" r="7" fill="#ffc6e0" stroke="ink" /><circle cx="6" cy="2" r="7" fill="#ffc6e0" stroke="ink" />
               <circle cx="0" cy="-5" r="8" fill="#ffd9ea" stroke="ink" />`,
};
const EVERYDAY_TREATS = ["berry", "biscuit", "apple", "blueberries"];
const THEMED_TREAT = {
  galaxycat: "starcookie", moonmoth: "starcookie", fairy: "starcookie", unicorn: "starcookie", wisp: "starcookie", spiritfox: "starcookie",
  dragon: "emberberry", phoenix: "emberberry", imp: "emberberry", thunderbird: "emberberry",
  cat: "fish", penguin: "fish", kraken: "fish", nessie: "fish", crab: "fish",
  kappa: "cucumber", frog: "cucumber",
  bunny: "carrot", jackalope: "carrot", reindeer: "carrot", lamb: "carrot",
  bear: "honeycake", owlbear: "honeycake", yeti: "honeycake",
  hedgehog: "acorn", tanuki: "acorn", mandrake: "acorn", mossgolem: "acorn", owl: "acorn", griffin: "acorn", pumpkin: "acorn",
  ghost: "cloudcandy", slime: "cloudcandy", cloudwhale: "cloudcandy", mimic: "biscuit",
};
// Half the time its favourite snack, otherwise an everyday one
function pickTreat() {
  const themed = THEMED_TREAT[data.pet.species];
  if (themed && Math.random() < 0.5) {
    return themed;
  }
  return EVERYDAY_TREATS[Math.floor(Math.random() * EVERYDAY_TREATS.length)];
}

// ----- Play: each species plays its own way -----

// kind = how the body moves (style.css), toy = what appears, needsWings = only once the
// wings have grown (Teen); before that it does a simple happy bounce instead.
const PLAY_STYLE = {
  fox: "pounce", spiritfox: "pounce", tanuki: "pounce", cat: "yarn",
  bunny: "bounce", frog: "bounce", slime: "bounce", jackalope: "bounce", lamb: "bounce",
  reindeer: "bounce", unicorn: "bounce", mimic: "bounce",
  owl: "flutter", dragon: "flutter", phoenix: "flutter", griffin: "flutter", thunderbird: "flutter",
  imp: "flutter", fairy: "flutter", moonmoth: "flutter",
  kraken: "bubbles", nessie: "bubbles", kappa: "bubbles",
  ghost: "drift", wisp: "drift", cloudwhale: "drift",
  galaxycat: "stars", mandrake: "leaves", mossgolem: "leaves", pumpkin: "leaves",
  bear: "roll", hedgehog: "roll", yeti: "roll", owlbear: "roll",
  crab: "snip", penguin: "waddle",
};
const NEEDS_WINGS = ["flutter"];
const BALL_COLOR = { bear: "#e8534f", hedgehog: "#d9473f", yeti: "#eef6ff", owlbear: "#5b8fd1" };

function playToy(kind, species) {
  switch (kind) {
    case "pounce":   // a leaf drifts down and gets pounced on
      return piece(62, 178, "toy-leaf-fall", 0, LEAF);
    case "yarn":     // a ball of yarn rolls in
      return piece(150, 180, "toy-roll-in", 0, YARN);
    case "flutter":  // a few feathers float down
      return [[46, 90], [154, 84], [100, 60]].map(([x, y], i) => piece(x, y, "toy-fall", i * 0.4, feather(mixColor(species.body, "#ffffff", 0.3)))).join("");
    case "bubbles":
    case "snip":     // bubbles float up
      return [[52, 170], [150, 166], [76, 180], [128, 178], [100, 172]].map(([x, y], i) => piece(x, y, "toy-rise", i * 0.35, BUBBLE)).join("");
    case "stars":    // tiny stars zoom past to be chased
      return [0, 0.5, 1].map(i => piece(100, 120 - i * 30, "toy-chase", i, TOY_STAR)).join("");
    case "leaves":   // leaves twirl down
      return [[44, 70], [156, 64], [100, 40]].map(([x, y], i) => piece(x, y, "toy-fall", i * 0.45, GREEN_LEAF)).join("");
    case "roll":     // a ball rolls past
      return piece(100, 182, "toy-roll-past", 0, ball(BALL_COLOR[species.id] || "#e8534f"));
    case "waddle":   // snowflakes
      return [[40, 60], [160, 70], [100, 40], [70, 90]].map(([x, y], i) => piece(x, y, "toy-fall", i * 0.4, SNOWFLAKE)).join("");
    default:         // bounce and drift: sparkles
      return sparkleProp(5);
  }
}

// ----- The six interactions -----

function petPet() {
  if (!canInteract() || isBusy()) {
    return;
  }
  begin("petting", "content");
  floatHearts(3);
  playSound("pat");
  // It says something now and then, not every single stroke
  if (Date.now() - lastPettingLine > 6000) {
    lastPettingLine = Date.now();
    petSay("petting");
  }
}

function boopPet() {
  if (!canInteract() || isBusy()) {
    return;
  }
  begin("boop", "surprised");
  playSound("boop");
  later(function () { setFace("content"); }, 450);   // surprised... then happy
  later(function () { petSay("boop"); }, 450);
}

function giveTreat() {
  if (!canInteract() || isBusy() || isEgg()) {
    return;
  }
  begin("treat", null);
  addProp("treat", piece(100, 152, "treat-arrive", 0,
    `<g class="treat-bite">${TREATS[pickTreat()]}</g>`), true);
  later(function () { setFace("munch"); playSound("munch"); }, 1100);
  later(function () {
    setFace("content");
    floatHearts(2);
    petSay("treat");
  }, 2100);
}

function playWithPet() {
  if (!canInteract() || isBusy() || isEgg()) {
    return;
  }
  const species = findSpecies(data.pet.species);
  let kind = PLAY_STYLE[species.id] || "bounce";
  const hasWings = pet.dataset.stage === "teen" || pet.dataset.stage === "graduate";
  if (NEEDS_WINGS.includes(kind) && !hasWings) {
    kind = "bounce";   // no wings yet: a simple happy bounce instead
  }
  begin("play", "content");
  pet.dataset.play = kind;
  addProp("toy", playToy(kind, species), kind === "pounce" || kind === "yarn" || kind === "roll");
  playSound("play");
  later(function () { petSay("play"); }, 1400);
}

function restPet() {
  if (!canInteract() || isEgg()) {
    return;
  }
  if (resting) {
    endInteraction();   // pressing Rest again wakes it up
    return;
  }
  endInteraction();
  resting = true;
  pet.dataset.react = "rest";
  setFace("sleep");
  // A small "z z z" by its head (it grows with the pet)
  addProp("zzz", [0, 1.2, 2.4].map(delay => piece(138, 84, "zz", delay,
    `<text font-family="Fredoka, sans-serif" font-size="16" font-weight="600" fill="#7d8fc9">z</text>`)).join(""), true);
  playSound("nap");
  petSay("rest");
  updateCareMenu();
}

function celebrateWithPet() {
  if (!canInteract() || isBusy()) {
    return;
  }
  begin("celebrate", "content");
  if (!isEgg()) {
    addProp("sparkle", sparkleProp(8));
  }
  floatHearts(2);
  burstConfetti();      // room.js
  playSound("cheer");
  petSay("celebrate");
}

// Used by other files: a quick happy hop when a milestone pops up (achievements.js)
function cheerPet() {
  if (!canInteract() || isBusy()) {
    return;
  }
  begin("cheer", "content");
}
// ...and sparkles when a shiny hatches (script.js)
function sparkleBurst() {
  if (isEgg()) {
    return;
  }
  const sparkles = addProp("sparkle", sparkleProp(8));
  setTimeout(function () { sparkles.remove(); }, 2600);
}

const ACTIONS = {
  pet: petPet, boop: boopPet, treat: giveTreat, play: playWithPet, rest: restPet, celebrate: celebrateWithPet,
};

// ----- The menu -----

// Shows, hides and labels the buttons to match the pet right now
function updateCareMenu() {
  const show = !focusingNow();   // (the whole app is hidden while you pick an egg)
  care.hidden = !show;
  if (!show) {
    closeCareMenu(false);
    return;
  }
  const name = data.pet ? data.pet.name : "your pet";
  const labels = {
    pet: "Pet " + name,
    boop: (isEgg() ? "Tap " : "Boop ") + name,
    treat: "Give " + name + " a treat",
    play: "Play with " + name,
    rest: resting ? "Wake " + name + " up" : "Let " + name + " take a nap",
    celebrate: "Celebrate with " + name,
  };
  careButtons.forEach(function (button) {
    const action = button.dataset.action;
    button.hidden = isEgg() && !EGG_CAN.includes(action);
    button.setAttribute("aria-label", labels[action]);
    button.title = labels[action];
    if (action === "rest") {
      button.setAttribute("aria-pressed", resting ? "true" : "false");
      button.querySelector(".care-label").textContent = resting ? "Wake" : "Rest";
    }
    if (action === "boop") {
      button.querySelector(".care-label").textContent = isEgg() ? "Tap" : "Boop";
    }
  });
}

function openCareMenu() {
  careMenu.hidden = false;
  careToggle.setAttribute("aria-expanded", "true");
  updateCareMenu();
}
function closeCareMenu(returnFocus) {
  careMenu.hidden = true;
  careToggle.setAttribute("aria-expanded", "false");
  if (returnFocus) {
    careToggle.focus();
  }
}

careToggle.addEventListener("click", function () {
  if (careMenu.hidden) {
    openCareMenu();
  } else {
    closeCareMenu(false);
  }
});
careButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    ACTIONS[button.dataset.action]();
  });
});
// Escape closes the menu
care.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !careMenu.hidden) {
    closeCareMenu(true);
  }
});

// ----- Stroking, clicking and booping the pet itself -----

let stroke = null;           // the drag in progress: where it is and how far it went
let skipNextClick = false;   // a drag shouldn't also count as a click
const STROKE_LENGTH = 50;    // pixels of stroking that count as one pat

pet.addEventListener("pointerdown", function (event) {
  if (canInteract()) {
    stroke = { x: event.clientX, y: event.clientY, distance: 0 };
  }
});
pet.addEventListener("pointermove", function (event) {
  if (stroke === null) {
    return;
  }
  stroke.distance += Math.hypot(event.clientX - stroke.x, event.clientY - stroke.y);
  stroke.x = event.clientX;
  stroke.y = event.clientY;
  if (stroke.distance > STROKE_LENGTH) {
    stroke.distance = 0;     // keep stroking for another pat (once the last one has finished)
    skipNextClick = true;
    petPet();
  }
});
["pointerup", "pointercancel", "pointerleave"].forEach(function (name) {
  pet.addEventListener(name, function () { stroke = null; });
});

pet.addEventListener("click", function (event) {
  if (skipNextClick) {
    skipNextClick = false;
    return;
  }
  if (!canInteract()) {
    return;                  // studying: the pet stays focused
  }
  if (event.target.closest(".nose-spot")) {
    boopPet();
  } else {
    petPet();
  }
});

// ----- Focus sessions come first -----

// When a focus session starts, the pet stops playing (or wakes up) at once,
// and the menu hides. It comes back for breaks and when the timer is stopped.
new MutationObserver(function () {
  if (pet.dataset.state === "focus" || focusingNow()) {
    endInteraction();
  }
  updateCareMenu();
}).observe(pet, { attributes: true, attributeFilter: ["data-state", "data-stage"] });

updateCareMenu();
