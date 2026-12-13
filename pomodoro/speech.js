// NEW (2026-12-12): Speech bubbles. Your pet says short lines at key moments.
//
// Each species starts its lines with its own little sound ("Yip!", "Rawr!"...).
// Eggs can't talk yet, so they just wiggle.
// The pet stays quiet during a focus session, except at the start and halfway.

const PET_SOUNDS = {
  fox: "Yip!", cat: "Mrrp!", bunny: "Squeak!", bear: "Grr~", owl: "Hoo!", penguin: "Squawk!",
  dragon: "Rawr!", unicorn: "Neigh~", phoenix: "Kree!", spiritfox: "Kon kon~", kraken: "Blub!",
  jackalope: "Boing!", griffin: "Skree!", yeti: "Hooo!", ghost: "Boo~", slime: "Blorp!",
  thunderbird: "Kraa!", mandrake: "Eep!", imp: "Hehe!", kappa: "Kwa!",
  reindeer: "Jingle!", lamb: "Baa~", crab: "Click-clack!", pumpkin: "Ooo~",
  // NEW (2026-12-12)
  hedgehog: "Snuffle!", frog: "Ribbit!", fairy: "Tinkle~✨", wisp: "Whoosh~", owlbear: "Hoo-grr!",
  mimic: "Chomp!", tanuki: "Pon!", nessie: "Mrooo~",
  moonmoth: "Flutter~", cloudwhale: "Wooo~", mossgolem: "Rumble.", galaxycat: "Mew~✨",
};

// Lists of lines for each moment. One is picked at random each time.
const LINES = {
  morning:   ["Good morning! Ready to study?", "Rise and shine! Let's learn something.", "Morning! I saved you a seat."],
  afternoon: ["Good afternoon! Study time?", "Hi hi! Let's get some focus in.", "Perfect time for a session!"],
  evening:   ["Good evening! One more session?", "Evening study club, let's go!", "Cozy evening for studying."],
  night:     ["It's late… just one more?", "Night owl mode activated!", "Don't stay up too late, okay?"],
  missed:    ["I missed you…", "You're back! I was so lonely.", "Where did you go? Let's study!"],
  start:     ["Let's do this! 📚", "Focus mode: ON!", "I'll study right here with you.", "You've got this!"],
  halfway:   ["Halfway there, keep going!", "Half done! You're doing great.", "Ooh, we're halfway!"],
  done:      ["We did it!! 🎉", "Great focus! Take a break.", "Yay! Time to stretch!", "So proud of you!"],
  hatched:   ["Hello world!", "I'm out! Hi!!", "Hi! Nice to meet you!"],
  grew:      ["Look how big I am now!", "I grew! Did you see?", "Growing up thanks to you!"],
  evolved:   ["Whoa, I evolved!", "Check out my new look!", "I feel so powerful now!"],
  graduated: ["I graduated! 🎓", "We made it all the way!", "Best study buddy ever!"],
  breakOver: ["Break's over, back to it!", "Ready for another round?", "Let's get back to it!"],
  quit:      ["Aww… we were so close.", "Next time we'll finish it!", "Oh no… it's okay, try again?"],
  pet:       ["Hehe, that tickles!", "More pats please!", "I like you too!", "♥ ♥ ♥", "Yay, pets!"],
  egg:       ["*wiggle wiggle*", "*tap tap*", "*rock rock*", "*crack?*"],
};

const speechBubble = document.getElementById("speech");
let speechTimer = null;   // so a new line can cut off the old one

// How far down the picture the pet's head is at each stage (0 = top, 1 = bottom),
// so the bubble's tail points at the head as the pet grows.
const HEAD_HEIGHT = { egg: 0.27, baby: 0.5, kid: 0.4, teen: 0.31, graduate: 0.24 };

function pickLine(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Shows a bubble with this text above the pet for a few seconds.
function say(text, milliseconds = 4000) {
  speechBubble.textContent = text;
  // Place it above the pet's head. getBoundingClientRect() tells us where something
  // is on the screen; subtracting the pet area's position gives where the pet sits
  // inside the pet area (the bubble is positioned inside the pet area).
  const petBox = pet.getBoundingClientRect();
  const areaBox = petArea.getBoundingClientRect();
  speechBubble.style.left = (petBox.left - areaBox.left + petBox.width / 2) + "px";
  let headHeight = HEAD_HEIGHT[pet.dataset.stage];
  if (data.pet.outfit && data.pet.outfit.head && pet.dataset.stage !== "egg") {
    headHeight = headHeight - 0.1;   // wearing a hat: go a bit higher so the bubble doesn't cover it
  }
  speechBubble.style.top = (petBox.top - areaBox.top + petBox.height * headHeight) + "px";
  // The bubble is tinted in the pet's own trait colours
  const colors = TRAITS[data.pet.species].colors;
  speechBubble.style.setProperty("--c1", colors[0]);
  speechBubble.style.setProperty("--c2", colors[1]);

  // Restart the pop-in animation: remove the class, force the browser to notice, add it back
  speechBubble.hidden = false;
  speechBubble.classList.remove("pop");
  void speechBubble.offsetWidth;
  speechBubble.classList.add("pop");

  clearTimeout(speechTimer);
  speechTimer = setTimeout(function () {
    speechBubble.hidden = true;
  }, milliseconds);
}

// Makes the current pet say a line for a moment, e.g. petSay("start").
// Hatched pets put their species sound in front: "Rawr! Let's do this!"
function petSay(moment, milliseconds) {
  if (data.pet === null) {
    return;
  }
  if (pet.dataset.stage === "egg") {
    say(pickLine(LINES.egg), milliseconds);
    return;
  }
  say(PET_SOUNDS[data.pet.species] + " " + pickLine(LINES[moment]), milliseconds);
}

// What the pet says when you open the page: depends on its mood, its trait and the time.
function greetingMoment() {
  if (getMood() === "sad") {
    return "missed";
  }
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

function greet() {
  const trait = TRAITS[data.pet.species];
  // Half the time, if its trait is helping right now, it tells you about it instead
  if (pet.dataset.stage !== "egg" && isTraitUsefulNow(trait) && Math.random() < 0.5) {
    say(PET_SOUNDS[data.pet.species] + " My " + trait.name + " bonus is on right now! ✨", 5000);
  } else {
    petSay(greetingMoment(), 5000);
  }
}
