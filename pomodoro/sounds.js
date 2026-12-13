// Every pet's sound, made with code: no sound files needed.
//
// The browser's Web Audio API can make sounds from scratch:
//   - an "oscillator" makes a steady tone, like a tuning fork. We slide its
//     pitch up and down and fade its volume in and out to make animal-ish noises.
//   - "noise" is random static (like "shhh"). Filtered, it sounds like
//     breath, wind, a roar or fluttering wings.
//
// Pitch is measured in Hz (vibrations per second): 100 is low like a growl,
// 1000 is a high beep, 2000+ is a squeak or a chime.
//
// To give a new pet a sound, add an entry to SOUNDS with the same id as
// the species in species.js.

let audioContext = null;     // created the first time a sound plays
let lastSoundTime = 0;       // so sounds don't pile up if you wiggle the mouse

function getAudio() {
  if (audioContext === null) {
    audioContext = new AudioContext();
  }
  // Browsers keep audio "suspended" until you've clicked or pressed a key on
  // the page, so a sound can't blast at you the moment a page opens.
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

// Plays one tone. The {...} means you pass options by name, for example:
//   tone({ pitches: [[0, 400], [0.3, 800]], wave: "triangle" })
//     pitches - a list of [seconds, pitch] pairs; the pitch slides between them
//     wave    - "sine" (soft), "triangle" (flute-y), "square" (beepy), "sawtooth" (buzzy)
//     start   - seconds to wait before playing
//     volume  - 0 to 1. Keep it low!
//     wobble  - how much the pitch shakes (vibrato). 0 = steady
//     muffle  - removes sound above this pitch, which makes buzzy waves softer
function tone({ pitches, wave = "sine", start = 0, volume = 0.15, wobble = 0, muffle = 5000 }) {
  const audio = getAudio();
  const begin = audio.currentTime + start;
  const length = pitches[pitches.length - 1][0];

  const oscillator = audio.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(pitches[0][1], begin);
  for (const [time, pitch] of pitches.slice(1)) {
    oscillator.frequency.exponentialRampToValueAtTime(pitch, begin + time);
  }

  if (wobble > 0) {
    // A second, very slow oscillator that shakes the first one's pitch
    const shaker = audio.createOscillator();
    const shakeAmount = audio.createGain();
    shaker.frequency.value = 7;              // 7 shakes per second
    shakeAmount.gain.value = wobble;
    shaker.connect(shakeAmount).connect(oscillator.frequency);
    shaker.start(begin);
    shaker.stop(begin + length + 0.05);
  }

  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = muffle;

  // Volume: fade in quickly, hold, then fade out (so it doesn't click)
  const volumeControl = audio.createGain();
  volumeControl.gain.setValueAtTime(0.0001, begin);
  volumeControl.gain.exponentialRampToValueAtTime(volume, begin + Math.min(0.03, length / 3));
  volumeControl.gain.setValueAtTime(volume, begin + length * 0.7);
  volumeControl.gain.exponentialRampToValueAtTime(0.0001, begin + length);

  // Connect the pieces like cables: oscillator -> filter -> volume -> speakers
  oscillator.connect(filter).connect(volumeControl).connect(audio.destination);
  oscillator.start(begin);
  oscillator.stop(begin + length + 0.05);
}

// Plays a burst of filtered noise. The filter sweeps from one pitch to another.
//   kind - "lowpass" (rumbly), "highpass" (hissy) or "bandpass" (whooshy)
function noise({ length, start = 0, volume = 0.15, from = 1000, to = 1000, kind = "lowpass" }) {
  const audio = getAudio();
  const begin = audio.currentTime + start;

  // Fill a sound buffer with random numbers: that's what static is
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;    // a random number from -1 to 1
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;

  const filter = audio.createBiquadFilter();
  filter.type = kind;
  filter.frequency.setValueAtTime(from, begin);
  filter.frequency.exponentialRampToValueAtTime(to, begin + length);

  const volumeControl = audio.createGain();
  volumeControl.gain.setValueAtTime(0.0001, begin);
  volumeControl.gain.exponentialRampToValueAtTime(volume, begin + 0.03);
  volumeControl.gain.exponentialRampToValueAtTime(0.0001, begin + length);

  source.connect(filter).connect(volumeControl).connect(audio.destination);
  source.start(begin);
}

// A quick sparkly run of notes going up (C, E, G, C).
function chime(start = 0, volume = 0.07) {
  const notes = [1047, 1319, 1568, 2093];
  notes.forEach(function (pitch, i) {
    tone({ pitches: [[0, pitch], [0.35, pitch]], start: start + i * 0.08, volume: volume });
  });
}

// ===== The sounds, one per species id =====
const SOUNDS = {
  // --- Real animals ---
  fox() {        // two quick yips
    tone({ pitches: [[0, 700], [0.08, 1300]], wave: "triangle", volume: 0.12 });
    tone({ pitches: [[0, 760], [0.08, 1400]], wave: "triangle", start: 0.13, volume: 0.12 });
  },
  cat() {        // meow: up, then down, with a little wobble
    tone({ pitches: [[0, 450], [0.15, 760], [0.45, 420]], wave: "sawtooth", muffle: 1400, volume: 0.1, wobble: 8 });
  },
  bunny() {      // a tiny squeak, then two foot thumps
    tone({ pitches: [[0, 1400], [0.07, 1900]], volume: 0.07 });
    tone({ pitches: [[0, 150], [0.09, 70]], start: 0.14, volume: 0.35 });
    tone({ pitches: [[0, 150], [0.09, 70]], start: 0.28, volume: 0.35 });
  },
  bear() {       // a low, friendly grumble
    tone({ pitches: [[0, 110], [0.3, 96], [0.6, 82]], wave: "sawtooth", muffle: 500, volume: 0.22, wobble: 14 });
  },
  owl() {        // hoo... hoooo
    tone({ pitches: [[0, 420], [0.25, 385]], volume: 0.2 });
    tone({ pitches: [[0, 440], [0.45, 360]], start: 0.35, volume: 0.2 });
  },
  penguin() {    // honky squawks
    tone({ pitches: [[0, 320], [0.1, 540], [0.3, 340]], wave: "square", muffle: 1200, volume: 0.07 });
    tone({ pitches: [[0, 340], [0.08, 560], [0.2, 380]], wave: "square", muffle: 1200, start: 0.35, volume: 0.07 });
  },

  // NEW (2026-12-12)
  hedgehog() {   // little sniffly snuffles, then a squeak
    for (let i = 0; i < 3; i++) {
      noise({ length: 0.07, start: i * 0.12, from: 2600, to: 1500, kind: "bandpass", volume: 0.12 });
    }
    tone({ pitches: [[0, 900], [0.08, 1250]], start: 0.42, volume: 0.06 });
  },
  frog() {       // a two-part "rib-bit"
    tone({ pitches: [[0, 250], [0.08, 320]], wave: "square", muffle: 900, volume: 0.08 });
    tone({ pitches: [[0, 300], [0.1, 390]], wave: "square", muffle: 900, start: 0.17, volume: 0.08 });
  },

  // --- Mythical creatures ---
  dragon() {     // a small (but fierce) roar
    noise({ length: 0.7, from: 1500, to: 200, volume: 0.25 });
    tone({ pitches: [[0, 170], [0.7, 55]], wave: "sawtooth", muffle: 700, volume: 0.16, wobble: 20 });
  },
  unicorn() {    // a magical sparkle
    chime(0, 0.08);
    tone({ pitches: [[0, 2637], [0.5, 2637]], start: 0.32, volume: 0.04, wobble: 30 });
  },
  phoenix() {    // a rising, shimmering whistle
    tone({ pitches: [[0, 800], [0.5, 2200]], volume: 0.1, wobble: 30 });
    tone({ pitches: [[0, 1200], [0.5, 3000]], wave: "triangle", start: 0.05, volume: 0.04 });
    noise({ length: 0.5, from: 4000, to: 8000, kind: "highpass", volume: 0.03 });
  },
  spiritfox() {  // a ghostly call that echoes
    tone({ pitches: [[0, 660], [0.6, 880]], wave: "triangle", wobble: 12, volume: 0.1 });
    tone({ pitches: [[0, 660], [0.6, 880]], wave: "triangle", wobble: 12, start: 0.2, volume: 0.04 });
    tone({ pitches: [[0, 660], [0.6, 880]], wave: "triangle", wobble: 12, start: 0.4, volume: 0.015 });
  },
  kraken() {     // bubbly blubs
    for (let i = 0; i < 5; i++) {
      const pitch = 300 + Math.random() * 250;   // a slightly different bubble each time
      tone({ pitches: [[0, pitch], [0.08, 140]], start: i * 0.09, volume: 0.16 });
    }
  },
  jackalope() {  // a springy "boing"
    tone({ pitches: [[0, 300], [0.15, 900], [0.35, 500]], wobble: 25, volume: 0.12 });
  },

  griffin() {    // an eagle screech, then a lion-ish growl
    tone({ pitches: [[0, 1900], [0.3, 1300]], wave: "sawtooth", muffle: 3000, volume: 0.05, wobble: 40 });
    tone({ pitches: [[0, 130], [0.4, 90]], wave: "sawtooth", muffle: 500, start: 0.3, volume: 0.18, wobble: 14 });
  },
  yeti() {       // a big, deep "hoo-AH!"
    tone({ pitches: [[0, 160], [0.2, 150]], wave: "sawtooth", muffle: 600, volume: 0.15 });
    tone({ pitches: [[0, 170], [0.15, 250], [0.5, 140]], wave: "sawtooth", muffle: 700, start: 0.25, volume: 0.18, wobble: 10 });
  },
  ghost() {      // a spooky "oooOOOooo" with an echo
    tone({ pitches: [[0, 300], [0.4, 520], [0.9, 280]], volume: 0.14, wobble: 20 });
    tone({ pitches: [[0, 300], [0.4, 520], [0.9, 280]], start: 0.3, volume: 0.05, wobble: 20 });
  },
  slime() {      // a squishy "blorp" and a little bubble pop
    tone({ pitches: [[0, 180], [0.12, 520]], volume: 0.18 });
    tone({ pitches: [[0, 520], [0.15, 140]], start: 0.12, volume: 0.16 });
    tone({ pitches: [[0, 1200], [0.04, 1800]], start: 0.35, volume: 0.06 });
  },
  thunderbird() { // a thunder crack and a sharp cry
    noise({ length: 0.6, from: 700, to: 80, volume: 0.35 });
    tone({ pitches: [[0, 1600], [0.35, 1150]], wave: "sawtooth", muffle: 2500, start: 0.15, volume: 0.05, wobble: 30 });
  },
  mandrake() {   // a tiny (harmless) scream
    tone({ pitches: [[0, 900], [0.1, 1500], [0.45, 1100]], wave: "sawtooth", muffle: 3000, volume: 0.05, wobble: 45 });
  },
  imp() {        // a cheeky "hehehe"
    for (let i = 0; i < 3; i++) {
      tone({ pitches: [[0, 700 + i * 90], [0.07, 900 + i * 90]], wave: "square", muffle: 1600, start: i * 0.11, volume: 0.05 });
    }
  },
  kappa() {      // a watery "kwa" and a couple of bubbles
    tone({ pitches: [[0, 520], [0.15, 300]], wave: "triangle", volume: 0.15 });
    tone({ pitches: [[0, 400], [0.06, 700]], start: 0.22, volume: 0.07 });
    tone({ pitches: [[0, 500], [0.06, 850]], start: 0.32, volume: 0.06 });
  },

  // --- NEW (2026-12-12): Six more mythical creatures ---
  fairy() {      // two twinkly sparkle runs
    chime(0, 0.06);
    chime(0.2, 0.04);
  },
  wisp() {       // an airy whoosh with a shimmering note
    noise({ length: 0.6, from: 600, to: 2400, kind: "bandpass", volume: 0.08 });
    tone({ pitches: [[0, 1400], [0.5, 1800]], wobble: 20, start: 0.1, volume: 0.04 });
  },
  owlbear() {    // a hoot that turns into a growl
    tone({ pitches: [[0, 420], [0.25, 380]], wobble: 6, volume: 0.12 });
    noise({ length: 0.35, start: 0.32, from: 320, to: 140, volume: 0.18 });
  },
  mimic() {      // a creaky lid, then CHOMP CHOMP
    noise({ length: 0.3, from: 800, to: 1600, kind: "bandpass", volume: 0.08 });
    noise({ length: 0.08, start: 0.38, from: 2000, to: 400, volume: 0.25 });
    noise({ length: 0.08, start: 0.52, from: 2000, to: 400, volume: 0.25 });
  },
  tanuki() {     // "pon pon!": a drum on its tummy
    tone({ pitches: [[0, 180], [0.12, 110]], volume: 0.2 });
    tone({ pitches: [[0, 200], [0.12, 120]], start: 0.2, volume: 0.2 });
  },
  nessie() {     // a long, low call across the lake
    tone({ pitches: [[0, 180], [0.5, 320], [0.9, 220]], wave: "triangle", wobble: 6, volume: 0.12 });
  },

  // --- NEW (2026-12-12): Seasonal creatures ---
  reindeer() {   // jingling sleigh bells, then a soft snort
    for (let i = 0; i < 4; i++) {
      tone({ pitches: [[0, 2350 + (i % 2) * 300]], wave: "triangle", start: i * 0.07, volume: 0.05 });
    }
    noise({ length: 0.2, start: 0.35, from: 400, to: 200, volume: 0.15 });
  },
  lamb() {       // a wobbly little "baa-aa"
    tone({ pitches: [[0, 420], [0.5, 380]], wave: "sawtooth", muffle: 1400, volume: 0.07, wobble: 25 });
  },
  crab() {       // click-clack go the claws, then a bubble
    for (let i = 0; i < 3; i++) {
      noise({ length: 0.04, start: i * 0.12, from: 3000, to: 2000, volume: 0.3 });
    }
    tone({ pitches: [[0, 500], [0.06, 900]], start: 0.4, volume: 0.07 });
  },
  pumpkin() {    // a spooky "hoo-hoo" and rustling leaves
    tone({ pitches: [[0, 260], [0.25, 200]], volume: 0.14, wobble: 8 });
    tone({ pitches: [[0, 260], [0.3, 180]], start: 0.3, volume: 0.14, wobble: 8 });
    noise({ length: 0.4, start: 0.1, from: 5000, to: 3000, volume: 0.06 });
  },

  // --- Secret creatures ---
  moonmoth() {   // fluttering wings and a soft twinkle
    noise({ length: 0.4, from: 3000, to: 5000, kind: "bandpass", volume: 0.06 });
    tone({ pitches: [[0, 1568], [0.4, 1568]], start: 0.12, volume: 0.05 });
    tone({ pitches: [[0, 2093], [0.4, 2093]], start: 0.24, volume: 0.04 });
  },
  cloudwhale() { // a slow whale song
    tone({ pitches: [[0, 260], [0.4, 480], [1.1, 240]], wobble: 6, volume: 0.18 });
  },
  mossgolem() {  // a deep rumble and a stony clack
    tone({ pitches: [[0, 80], [0.6, 58]], wave: "triangle", volume: 0.35 });
    noise({ length: 0.15, start: 0.3, from: 900, to: 300, volume: 0.25 });
  },
  galaxycat() {  // a cosmic meow with an echo and a sparkle
    tone({ pitches: [[0, 560], [0.15, 900], [0.45, 520]], wave: "triangle", volume: 0.1, wobble: 8 });
    tone({ pitches: [[0, 560], [0.15, 900], [0.45, 520]], wave: "triangle", start: 0.25, volume: 0.035, wobble: 8 });
    chime(0.5, 0.04);
  },

  // --- Other sounds ---
  egg() {        // tok tok
    tone({ pitches: [[0, 900], [0.05, 650]], volume: 0.12 });
    tone({ pitches: [[0, 950], [0.05, 680]], start: 0.12, volume: 0.12 });
  },
  hatch() {      // a crack, then a sparkle
    noise({ length: 0.12, from: 3000, to: 800, kind: "bandpass", volume: 0.3 });
    chime(0.1, 0.08);
  },
  // NEW (2026-12-12): soft twinkling bells for the shiny bonus hint. Quiet on purpose:
  // a gentle "ooh, magic" rather than an alarm.
  sparkle() {
    const bells = [1568, 2093, 2637, 3136, 2637];       // G, C, E, G, E (high and bell-like)
    bells.forEach(function (pitch, i) {
      tone({ pitches: [[0, pitch], [0.6, pitch]], start: i * 0.09, volume: 0.035 });
      tone({ pitches: [[0, pitch * 2], [0.3, pitch * 2]], start: i * 0.09, volume: 0.01 });   // a faint shimmer on top
    });
    noise({ length: 0.5, start: 0.05, from: 7000, to: 9000, kind: "bandpass", volume: 0.015 });
  },

  // NEW (2026-12-13): quiet little sounds for pet interactions (interactions.js)
  pat() {        // a soft two-note chime
    tone({ pitches: [[0, 1047], [0.4, 1047]], volume: 0.03 });
    tone({ pitches: [[0, 1319], [0.4, 1319]], start: 0.09, volume: 0.025 });
  },
  boop() {       // a gentle "pop"
    tone({ pitches: [[0, 520], [0.07, 1150]], volume: 0.07 });
  },
  munch() {      // three quiet crunchy nibbles
    [0, 0.17, 0.34].forEach(function (start) {
      noise({ length: 0.06, start: start, from: 1600, to: 500, kind: "bandpass", volume: 0.07 });
    });
  },
  play() {       // a playful upward twinkle
    [1319, 1568, 2093].forEach(function (pitch, i) {
      tone({ pitches: [[0, pitch], [0.25, pitch]], start: i * 0.07, volume: 0.03 });
    });
  },
  nap() {        // a sleepy, falling "mmm"
    tone({ pitches: [[0, 520], [0.6, 330]], volume: 0.035, muffle: 1200 });
  },
  cheer() {      // a soft magical chime that climbs up
    [1047, 1319, 1568, 2093, 2637].forEach(function (pitch, i) {
      tone({ pitches: [[0, pitch], [0.5, pitch]], start: i * 0.07, volume: 0.03 });
    });
    noise({ length: 0.4, start: 0.2, from: 7000, to: 9000, kind: "bandpass", volume: 0.012 });
  },
};

// Plays a sound by name, unless sound is switched off.
// "force" skips the short wait between sounds (used when you click).
function playSound(name, force = false) {
  if (!data.soundOn || SOUNDS[name] === undefined) {
    return;
  }
  const now = Date.now();
  if (!force && now - lastSoundTime < 500) {
    return;                    // a sound just played: don't stack them up
  }
  lastSoundTime = now;
  SOUNDS[name]();
}
