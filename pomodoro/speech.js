// NEW (2026-12-12): Speech bubbles. Your pet says short lines at key moments.
//
// Each species starts its lines with its own little sound ("Yip!", "Rawr!"...).
// Eggs can't talk yet, so they just wiggle.
// The pet stays quiet during a focus session, except at the start and halfway.
//
// CHANGED (2026-12-13): Blend 2.0 personality update:
//   - lots more lines, and every species has some lines of its own (SPECIES_LINES)
//   - three new moments: shinyFound, accessoryEquipped and taskDone
//   - important moments win over small ones (SPEECH_PRIORITY), so a quick pat on the
//     head can't cover up "You hatched a shiny!"
//   - the same line never plays twice in a row, and clicking fast doesn't spam bubbles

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
// CHANGED (2026-12-13): many more lines. Lines that could make you feel guilty (for being
// away, staying up late or stopping early) were swapped for kind ones.
const LINES = {
  morning: ["Good morning! Ready to study?", "Rise and shine! Let's learn something.", "Morning! I saved you a seat.",
    "Good morning, little sunshine!", "A fresh page for today.", "Let's begin whenever you're ready.",
    "Morning stretches first!", "A cozy start sounds lovely.", "The day is yours to explore."],
  afternoon: ["Good afternoon! Study time?", "Hi hi! Let's get some focus in.", "Perfect time for a session!",
    "Hello, afternoon adventurer!", "A little midday magic awaits.", "I'm keeping your seat warm.",
    "Ready for another tiny step?", "What a lovely time to learn.", "Let's make ourselves comfortable."],
  evening: ["Good evening! One more session?", "Evening study club, let's go!", "Cozy evening for studying.",
    "The evening feels extra cozy.", "Hello, sleepy sunshine.", "A soft landing for your day.",
    "We can take things gently.", "The desk looks lovely tonight.", "Welcome to our little evening nook."],
  night: ["Night owl mode activated!", "Don't stay up too late, okay?",
    "The stars are keeping us company.", "A quiet hello from me.", "Rest is lovely, too.",
    "Moonlight makes this desk cozy.", "Welcome to our little night sky.", "It's okay to call it a night."],
  missed: ["Welcome back! Good to see you.", "Our cozy spot was here all along.", "Let's start wherever you are.",
    "It's lovely to see you again.", "No rush. I'm right here.", "A fresh little beginning!"],
  start: ["Let's do this! 📚", "Focus mode: ON!", "I'll study right here with you.", "You've got this!",
    "Ready when you are.", "Let's take it one thought at a time.", "Cozy mode activated.",
    "I'll quietly keep you company.", "One little adventure begins.", "Let's settle in together."],
  halfway: ["Halfway there, keep going!", "Half done! You're doing great.", "Ooh, we're halfway!",
    "Halfway there. Take it gently.", "Look at us making progress!", "A cozy little midpoint.",
    "One thought at a time is enough.", "You're finding your rhythm.", "Still here beside you."],
  done: ["We did it!! 🎉", "Great focus! Take a break.", "Yay! Time to stretch!", "So proud of you!",
    "Look at what we did together!", "A little victory worth celebrating.", "Time for a happy stretch!",
    "That was a lovely bit of progress.", "You showed up for yourself.", "Let's enjoy this little win."],
  hatched: ["Hello world!", "I'm out! Hi!!", "Hi! Nice to meet you!",
    "Hello, new friend!", "Is this our little home?", "Everything looks so big!",
    "I'm ready for cuddly adventures.", "Hi! I just discovered the world.", "Can we be study buddies?"],
  grew: ["Look how big I am now!", "I grew! Did you see?", "Growing up thanks to you!",
    "I think I grew a little!", "Look at my new little features!", "Growing alongside you feels nice.",
    "A new chapter for both of us.", "I'm still tiny on the inside.", "Do I look extra cozy today?"],
  evolved: ["Whoa, I evolved!", "Check out my new look!", "I feel so powerful now!",
    "Something magical just happened!", "A new look, same little buddy.", "Look what we've grown into!",
    "This feels wonderfully different.", "A new chapter has opened.", "I'm excited for our next adventure."],
  graduated: ["I graduated! 🎓", "We made it all the way!", "Best study buddy ever!",
    "Look at my little cap!", "We made so many cozy memories.", "A little graduation celebration!",
    "I feel very fancy now.", "Thank you for our adventures.", "Our story is still growing."],
  breakOver: ["Break's over, back to it!", "Ready for another round?", "Let's get back to it!",
    "Ready whenever you are.", "Hope that break felt nice.", "We can ease back into things.",
    "A new little chapter awaits.", "Shall we settle in again?", "Take another breath if you need one."],
  quit: ["It's okay to change plans.", "We can try again whenever.", "Your well-being comes first.",
    "Not every moment needs a timer.", "A pause is perfectly fine.", "I'm still happy to sit with you."],
  // CHANGED (2026-12-13): renamed from "pet" to "petting"
  petting: ["Hehe, that tickles!", "More pats please!", "I like you too!", "♥ ♥ ♥", "Yay, pets!",
    "A little boop for a little buddy.", "I'm feeling extra cozy.", "My favorite greeting!",
    "You found my happy spot.", "Hello again, gentle human."],
  egg: ["*wiggle wiggle*", "*tap tap*", "*rock rock*", "*crack?*",
    "*tiny shuffle*", "*soft wobble*", "*little bounce*", "*gentle rustle*"],
  // NEW (2026-12-13): pet interactions (interactions.js)
  boop: ["Boop! Hehe!", "My nose! You got me!", "Boop received!", "That was a perfect boop.",
    "Hehe, again? Gently!", "Bip! Hello to you too."],
  treat: ["Yum! Thank you!", "That was so tasty!", "Crunchy and cozy!", "My favorite snack!",
    "Mmm, a tiny feast!", "Thank you for sharing!"],
  play: ["Wheee! That was fun!", "Again, again!", "Best playtime ever!", "I love playing with you!",
    "That was a happy little game.", "Fun break, happy buddy!"],
  rest: ["Just a tiny nap...", "Wake me for adventures.", "Cozy nap time...", "Mmm, so comfy...",
    "Resting my little eyes.", "Nap mode: snug."],
  celebrate: ["Yay! Party time!", "Woohoo! Let's celebrate!", "Happy dance!", "Hooray for us!",
    "Confetti for everyone!", "Celebrating the little things!"],
  // NEW (2026-12-13): three new moments
  shinyFound: ["A little sparkle found us!", "Look at those lovely new colors!", "What a sweet surprise.",
    "A rare little moment to remember.", "Our journal has a new sparkle.", "Same cozy buddy, extra shimmer."],
  accessoryEquipped: ["Do I look fancy now?", "A little style goes a long way.", "This feels wonderfully cozy.",
    "Time for a tiny fashion show.", "A new favorite little accessory.", "Looking rather snazzy!"],
  taskDone: ["One little task tucked away.", "A checkmark worth celebrating.", "You made some room in your day.",
    "That was a lovely bit of progress.", "A tiny task-shaped victory.", "Look at that little step forward."],
};

// NEW (2026-12-13): each species' own personality lines. When one exists for a moment,
// the pet uses it some of the time instead of the shared lines.
const SPECIES_LINES = {
  fox:       { petting: ["I saved you a cozy spot.", "My tail is feeling fancy.", "A boop for the brush, please."],
               start: ["I have a fox-sized plan.", "Ready for a quiet little hunt?"], done: ["A cunning little accomplishment."],
               play: ["Pounce! Got it... almost!"], treat: ["Mmm, a fox-approved snack!"] },
  cat:       { petting: ["I supervise from this exact spot.", "My tail has a mind of its own.", "A purr for your troubles."],
               start: ["I'll supervise very quietly.", "This desk is officially mine."], done: ["Excellent lap-sized progress."],
               play: ["This yarn has met its match."], treat: ["I'll allow this snack."] },
  bunny:     { petting: ["My ears approve.", "You get a nose twitch!", "I accept payment in gentle boops."],
               start: ["Let's hop into a cozy start.", "I'll be your soft little study buddy."], done: ["One tiny hop at a time."],
               play: ["Hop, hop, hooray!"], treat: ["Crunchy and perfect!"] },
  bear:      { petting: ["That deserves a bear hug.", "My paws are very soft.", "A dignified teddy wiggle."],
               start: ["I'll make this desk extra cozy.", "Bear hugs after we're done."], done: ["Slow and steady suits us."],
               play: ["Roly-poly time!"], treat: ["Sweet as honey!"], rest: ["Hibernation, but tiny..."] },
  owl:       { petting: ["The notes look splendid.", "My feathers feel fancy.", "I heard that little click."],
               start: ["A little wisdom, one page at a time.", "I'll be your quiet library owl."], done: ["A wise little win."],
               play: ["Wheee, a little glide!"], treat: ["A most scholarly snack."] },
  penguin:   { petting: ["A flipper-five for you!", "My flippers say hello.", "A tiny penguin bow!"],
               start: ["Let's waddle into focus mode.", "I'll keep my flippers folded."], done: ["Waddle by waddle, we made it."],
               play: ["Waddle, waddle, slide!"], treat: ["Fishy-delicious!"] },
  hedgehog:  { petting: ["My spikes are just decorative.", "Careful, I'm pointy but friendly.", "A soft snuffle for you."],
               start: ["I'll curl up beside your notes.", "Let's be gentle with our thoughts."], done: ["Small steps are still steps."],
               play: ["Rolling into fun!"], treat: ["Snuffle-approved!"], rest: ["Curling up in a ball..."] },
  frog:      { petting: ["A little pond break?", "My toes are extremely fancy.", "A tiny pond splash!"],
               start: ["Let's settle on our lily pad.", "I'm hopping into quiet mode."], done: ["Leap into whatever comes next."],
               play: ["Boing! Best hop ever!"], treat: ["Ribbit-ing taste!"] },
  dragon:    { petting: ["I guard your little wins.", "Do you like my little horns?", "A mighty dragon boop!"],
               start: ["I shall guard this study session.", "My tiny wings are on quiet mode."], done: ["Tiny dragon, mighty notes."],
               play: ["My wings are getting strong!"], treat: ["Toasty and tasty!"], rest: ["Guarding my dreams..."] },
  unicorn:   { petting: ["A little magic in the making.", "My horn is just for decoration.", "A magical little nuzzle."],
               start: ["Let's begin with a bit of wonder.", "My mane is ready for quiet mode."], done: ["You sparkle in your own way."],
               play: ["Prancing is my cardio."], treat: ["That tasted like rainbows."] },
  phoenix:   { petting: ["Our little flame is glowing.", "My feathers are warm today.", "A tiny flutter of hello."],
               start: ["A fresh little spark for this session.", "I'll keep the flame cozy and low."], done: ["Every ending can be a beginning."],
               play: ["Fluttering like a spark!"], treat: ["Warm and wonderful!"], rest: ["Letting my flame rest..."] },
  spiritfox: { petting: ["I drift beside your thoughts.", "My tails are in a fluffy mood.", "A soft spirit nuzzle."],
               start: ["I'll settle beside your thoughts.", "Let's make a quiet little moment."], done: ["Quiet magic is still magic."],
               play: ["Catch me if you can!"], treat: ["A snack fit for a spirit."] },
  kraken:    { petting: ["I could hold so many pencils.", "That touched three tentacles!", "My arms do a tiny wave."],
               start: ["Tentacles folded, ready to focus.", "I promise not to steal your pencils."], done: ["Eight arms, one cozy goal."],
               play: ["Bubbles for every arm!"], treat: ["Eight arms, one happy tummy."] },
  jackalope: { petting: ["My antlers heard that!", "Antlers are excellent decorations.", "A little woodland hop!"],
               start: ["I bring a little woodland luck.", "Our quiet quest begins."], done: ["An unusual little victory."],
               play: ["Boing! Antlers first!"], treat: ["Crunchy woodland treat!"] },
  griffin:   { petting: ["My wings are very impressed.", "My feathers salute you.", "A regal little chirp."],
               start: ["I shall guard our cozy nest.", "Wings folded for quiet time."], done: ["A heroic little effort."],
               play: ["Look at my wings go!"], treat: ["A noble nibble."] },
  yeti:      { petting: ["Warm thoughts, frosty toes.", "My fluff is extra fluffy.", "A little snowy nuzzle."],
               start: ["A warm desk on a frosty day.", "Let's settle in like fresh snow."], done: ["A snow-sized triumph!"],
               play: ["Snowball fight? Gently!"], treat: ["Frosty and fabulous!"], rest: ["Snug as a snowdrift..."] },
  ghost:     { petting: ["I haunt this cozy desk.", "Did your finger go through me?", "A very friendly boo."],
               start: ["I'll keep my haunting very quiet.", "A peaceful little haunt begins."], done: ["Spookily good work."],
               play: ["Whooo can float the highest?"], treat: ["Boo-tifully tasty."], rest: ["Sleeping like a ghost..."] },
  slime:     { petting: ["My jelly is proud of you.", "That was a premium squish!", "I'm approximately ninety percent wiggle."],
               start: ["Loading maximum squish focus.", "I'll settle into my jelly shape."], done: ["A squishy little success."],
               play: ["Squish, bounce, repeat!"], treat: ["Absorbed! Delicious."] },
  thunderbird: { petting: ["A storm of lovely little ideas.", "My feathers feel electric today.", "A very gentle thunderclap."],
               start: ["I'll keep the storms outside.", "A calm sky for our thoughts."], done: ["You brought the thunder today."],
               play: ["Zoom! Like a little storm!"], treat: ["Electrifyingly good!"] },
  mandrake:  { petting: ["My roots are quite content.", "My leaves love a little attention.", "That tickled my roots!"],
               start: ["Let's plant a little seed of focus.", "I'll quietly grow beside you."], done: ["Good things grow slowly."],
               play: ["My leaves are dancing!"], treat: ["Good for my roots!"] },
  imp:       { petting: ["I solemnly promise mild mischief.", "I planned absolutely zero pranks.", "My horns are mostly for style."],
               start: ["Mischief paused. Focus engaged.", "I'll be an extremely polite imp."], done: ["A devilishly good little win."],
               play: ["Mischief, but the nice kind!"], treat: ["Devilishly delicious!"] },
  kappa:     { petting: ["My pond is feeling peaceful.", "Careful, my dish is full of water.", "A very polite pond bow."],
               start: ["A calm pond for our thoughts.", "I'll keep my little dish steady."], done: ["A ripple of progress."],
               play: ["Splish, splash, bubbles!"], treat: ["A cucumber dream!"] },
  fairy:     { petting: ["A sprinkle of happy thoughts.", "A sprinkle of imaginary pixie dust!", "My wings did a happy flutter."],
               start: ["Let's make some quiet little magic.", "My wings will rest beside you."], done: ["Your effort made a little magic."],
               play: ["Twirling through the air!"], treat: ["Pixie-perfect!"] },
  wisp:      { petting: ["I light the little steps.", "My little light is listening.", "A warm, floaty hello."],
               start: ["I'll light this quiet little path.", "A small flame for a focused mind."], done: ["A bright moment in the day."],
               play: ["Flickering for fun!"], treat: ["That made my glow brighter."], rest: ["Dimming my light a little..."] },
  owlbear:   { petting: ["A bear-sized hoot for you.", "Feathers AND fluff. Excellent.", "A very dignified bear hoot."],
               start: ["I'll guard our cozy library nest.", "Let's think little wise thoughts."], done: ["Cozy wisdom unlocked."],
               play: ["Hoo-roly-poly!"], treat: ["Bear-y good snack."] },
  mimic:     { petting: ["No trap, just tiny treasures.", "No biting, only treasure.", "My lid is feeling very polite."],
               start: ["I'll guard your precious notes.", "I promise this desk isn't a trap."], done: ["You found a precious little win."],
               play: ["Bounce! Nothing inside!"], treat: ["Treasure-grade snack!"], rest: ["Lid closed. Nap time."] },
  tanuki:    { petting: ["My tail is doing a happy dance.", "A very good tail pat.", "I am round for strategic reasons."],
               start: ["Let's make a clever little plan.", "My fluffy tail is on quiet mode."], done: ["A wonderfully clever little win."],
               play: ["Pon! Pounce! Pon!"], treat: ["A clever little snack."] },
  nessie:    { petting: ["A very legendary little effort.", "My fins are very ticklish.", "A rare little lake monster boop."],
               start: ["Let's dive into a quiet little task.", "I'll float gently beside your notes."], done: ["Let's float for a moment."],
               play: ["Bubble party in the lake!"], treat: ["Legendary flavor."] },
  reindeer:  { petting: ["A little winter wonder.", "My antlers say hello.", "A tiny reindeer nose wiggle."],
               start: ["A quiet little sleigh ride begins.", "Let's settle into our winter nook."], done: ["My nose is extra rosy today."],
               play: ["Prancing practice!"], treat: ["Crunchy and festive!"] },
  lamb:      { petting: ["Soft little moments matter.", "My wool is freshly imaginary.", "A very sheepish hello."],
               start: ["I'll keep our little nook soft.", "Let's settle in like a fluffy cloud."], done: ["Woolly proud of you."],
               play: ["Spring in my step!"], treat: ["Fluffy tummy, happy lamb."], rest: ["Counting sheep... wait..."] },
  crab:      { petting: ["A little claw applause!", "My claws are for clapping today.", "A little sideways wiggle."],
               start: ["Let's sidestep into quiet mode.", "Claws folded, I solemnly promise."], done: ["Sideways steps still count."],
               play: ["Snip, snap, side-step!"], treat: ["Claw-some snack!"] },
  pumpkin:   { petting: ["A harvest of little wins.", "My vine is having a lovely day.", "A pumpkin-sized boop."],
               start: ["Let's plant a cozy little focus seed.", "I'll sit like a desk pumpkin."], done: ["You're doing gourd-geous work."],
               play: ["Leaf pile party!"], treat: ["Gourd-geous flavor!"] },
  moonmoth:  { petting: ["A moonbeam for your thoughts.", "My feelers say a gentle hello.", "A tiny dusting of moon magic."],
               start: ["I'll keep the moonlight soft.", "Wings folded for our quiet adventure."], done: ["Even small lights guide the way."],
               play: ["Dancing in moonlight!"], treat: ["Sweet as starlight."], rest: ["Folding my wings..."] },
  cloudwhale: { petting: ["Floating beside your little wins.", "My fluke is doing a little wave.", "I'm mostly cloud and cuddles."],
               start: ["I'll float beside your quiet thoughts.", "Let's sail gently through this session."], done: ["The sky has room for rest."],
               play: ["Floating loop-de-loop!"], treat: ["Fluffy and delightful."], rest: ["Drifting off to cloudland..."] },
  mossgolem: { petting: ["A pebble of progress matters.", "My moss is having a lovely day.", "Careful, I'm a soft-hearted rock."],
               start: ["Let's build progress pebble by pebble.", "I'll be your quiet little rock."], done: ["Even stone grows moss with time."],
               play: ["Leaves are falling. Fun!"], treat: ["Earthy and delicious."], rest: ["Resting like a quiet stone..."] },
  galaxycat: { petting: ["The universe has room for rest.", "My tail contains imaginary stars.", "A purr from the faraway cosmos."],
               start: ["I'll guard our tiny corner of space.", "Let's make a quiet little orbit."], done: ["A tiny constellation of wins."],
               play: ["I'll catch a star yet!"], treat: ["Out of this world!"], rest: ["Dreaming of stars..."] },
};
// CHANGED (2026-12-13): every species also has its own play and treat lines (some nap lines too)
const SPECIES_LINE_CHANCE = 0.4;   // how often a species line is used when it has one

// NEW (2026-12-13): how important each moment is (1 = most important). While a bubble
// is showing, only something at least as important can replace it.
const SPEECH_PRIORITY = {
  shinyFound: 1,
  hatched: 2, evolved: 2, graduated: 2,
  milestone: 3,
  done: 4, start: 4, halfway: 4, breakOver: 4, quit: 4,
  grew: 5,
  taskDone: 6,
  accessoryEquipped: 7, shinyHint: 7,
  treat: 7, play: 7, rest: 7, celebrate: 7,   // NEW (2026-12-13): petting and boop stay ordinary
};
const ORDINARY = 8;                          // greetings, pats on the head, egg wiggles
const FOCUS_MOMENTS = ["start", "halfway"];  // the only things a pet says while you focus
const PAT_COOLDOWN = 1500;                   // ms before another pat can change the bubble

const speechBubble = document.getElementById("speech");
let speechTimer = null;   // so a new line can cut off the old one
let shownPriority = ORDINARY + 1;   // NEW (2026-12-13): how important the bubble showing now is
let shownAt = 0;                    // NEW (2026-12-13): when it appeared
let lastLine = "";                  // NEW (2026-12-13): so the same line isn't said twice in a row

// How far down the picture the pet's head is at each stage (0 = top, 1 = bottom),
// so the bubble's tail points at the head as the pet grows.
const HEAD_HEIGHT = { egg: 0.27, baby: 0.5, kid: 0.4, teen: 0.31, graduate: 0.24 };

// CHANGED (2026-12-13): skips the line said last time, when there's another to choose from
function pickLine(list) {
  const choices = list.length > 1 ? list.filter(line => typeof line !== "string" || !lastLine.endsWith(line)) : list;
  return choices[Math.floor(Math.random() * choices.length)];
}

// NEW (2026-12-13): is a focus session ticking right now? (When it reaches 0:00 the
// session is over, so the pet can celebrate even though the timer moves on to the break.)
function focusingNow() {
  return isFocus && timerId !== null && secondsLeft > 0;
}

// Shows a bubble with this text above the pet for a few seconds.
// CHANGED (2026-12-12): style = "shiny" gives the bubble golden-lavender colours and
// little twinkling sparkles (used for the shiny bonus hint in timer-settings.js)
// CHANGED (2026-12-13): priority = how important this line is (see SPEECH_PRIORITY).
// It gives back true if the line was shown, false if something more important is showing.
function say(text, milliseconds = 4000, style = null, priority = ORDINARY) {
  if (!speechBubble.hidden) {
    if (priority > shownPriority) {
      return false;                 // a more important line is still showing
    }
    if (priority === ORDINARY && Date.now() - shownAt < PAT_COOLDOWN) {
      return false;                 // lots of quick clicks: let the last line be read
    }
  }
  shownPriority = priority;
  shownAt = Date.now();
  lastLine = text;

  speechBubble.textContent = text;
  speechBubble.classList.toggle("shiny-hint", style === "shiny");
  if (style === "shiny") {
    speechBubble.insertAdjacentHTML("beforeend", `<span class="spark spark-1" aria-hidden="true">✦</span>
      <span class="spark spark-2" aria-hidden="true">✧</span><span class="spark spark-3" aria-hidden="true">✦</span>`);
  }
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
    shownPriority = ORDINARY + 1;   // NEW (2026-12-13): nothing is showing now
  }, milliseconds);
  return true;
}

// Makes the current pet say a line for a moment, e.g. petSay("start").
// Hatched pets put their species sound in front: "Rawr! Let's do this!"
// CHANGED (2026-12-13): stays quiet while you focus (except "start" and "halfway"),
// sometimes uses the species' own lines, and passes on how important the moment is.
function petSay(moment, milliseconds) {
  if (data.pet === null) {
    return false;
  }
  if (focusingNow() && !FOCUS_MOMENTS.includes(moment)) {
    return false;
  }
  const priority = SPEECH_PRIORITY[moment] || ORDINARY;
  if (pet.dataset.stage === "egg") {
    return say(pickLine(LINES.egg), milliseconds, null, priority);
  }
  const own = SPECIES_LINES[data.pet.species];
  const list = own && own[moment] && Math.random() < SPECIES_LINE_CHANCE ? own[moment] : LINES[moment];
  return say(PET_SOUNDS[data.pet.species] + " " + pickLine(list), milliseconds, null, priority);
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
