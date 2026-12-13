// Every kind of pet you can hatch.
//
// All pets share the same face: eyes, cheeks and mouth (see buildPetSVG in
// script.js). Each species describes what makes it different:
//   shape         - body outline: "round", "tall", "wide" or "pear" (see SHAPES)
//   body          - main colour. The outline and shading are worked out from it.
//   egg           - the egg's shell and spot colours
//   feet          - foot colour (if different from the body)
//   noMouth       - true for birds: the beak replaces the mouth
//   noFeet        - true for pets that float or ooze instead of standing
//   season        - NEW (2026-12-12): seasonal species can only be hatched in this season (see SEASONS)
//   ears          - behind the head, appear at the Kid stage
//   top           - in front of everything (horns, crests), appear at Kid
//   back          - tails, wings and so on, behind the body, appear at Teen
//   markings      - patterns ON the body (bellies, stripes, face masks)
//   face          - details over the face (noses, beaks, whiskers)
//   glow          - (secret pets) colour of the soft glow around them
//   unlockAt      - (secret pets) the best streak, in days, needed to unlock the egg
//   shinyHue      - how far shiny pets shift their colours (0-360, default 150)
//   shinyTint     - for grey pets: shinies are re-coloured in this colour instead
//
// The drawings use SVG shapes on a 200 x 200 grid. The eyes are at
// (76, 112) and (124, 112), and the feet stand on the ground at y = 186.
//
// Two special words get swapped for real values by script.js:
//   stroke="ink"        - draws this shape's outline (thin, in a darker shade of the body)
//   stroke="ink-color"  - just the outline colour, when you choose your own width
// Any fill colour written as "#rrggbb" automatically gets soft 3D shading.
//
// To add a new pet, copy one entry and change its shapes and colours.

// Body outlines. "M", "C" and "Z" are path commands: Move, Curve, close.
const SHAPES = {
  round: "M100 66 C146 66 166 102 166 138 C166 170 138 186 100 186 C62 186 34 170 34 138 C34 102 54 66 100 66 Z",
  tall:  "M100 58 C140 58 160 98 160 136 C160 170 134 186 100 186 C66 186 40 170 40 136 C40 98 60 58 100 58 Z",
  wide:  "M100 70 C152 70 172 104 172 140 C172 172 140 186 100 186 C60 186 28 172 28 140 C28 104 48 70 100 70 Z",
  pear:  "M100 62 C134 62 150 96 156 130 C162 166 140 186 100 186 C60 186 38 166 44 130 C50 96 66 62 100 62 Z",
  // A floating sheet with a wavy bottom edge ("Q" makes each little wave)
  ghost: "M100 58 C140 58 160 94 160 130 L160 176 Q150 188 140 176 Q130 164 120 178 Q110 190 100 178 " +
         "Q90 166 80 178 Q70 190 60 176 Q50 164 40 176 L40 130 C40 94 60 58 100 58 Z",
  // A droplet: pointed at the top, round at the bottom
  drop:  "M100 54 C112 80 160 110 164 150 C168 180 144 186 100 186 C56 186 32 180 36 150 C40 110 88 80 100 54 Z",
};

// NEW (2026-12-12): The four seasons, for seasonal eggs.
// months: which months count (0 = January ... 11 = December).
// label and until are just for the text in the picker.
// CHANGED (2026-12-12): colors = the season's two text colours (dark enough to read on cream)
const SEASONS = {
  winter: { name: "Winter", emoji: "❄️", months: [11, 0, 1], label: "Dec–Feb", until: "February", colors: ["#1f5f99", "#4fa3d1"] },
  spring: { name: "Spring", emoji: "🌸", months: [2, 3, 4], label: "Mar–May", until: "May", colors: ["#d6488f", "#4f9a3a"] },
  summer: { name: "Summer", emoji: "☀️", months: [5, 6, 7], label: "Jun–Aug", until: "August", colors: ["#c98a00", "#1f8fb8"] },
  autumn: { name: "Autumn", emoji: "🍂", months: [8, 9, 10], label: "Sep–Nov", until: "November", colors: ["#d9661a", "#7a3f8f"] },
};

// A thick line with an outline around it. Used for tails, tentacles and antlers.
function tube(path, color, width) {
  return `
    <path d="${path}" stroke="ink-color" stroke-width="${width + 7}" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${path}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round" />`;
}

// CHANGED (2026-12-13): Blend 2.0. A bigger, fluffier fox tail and a mask with cheek tufts.
const FOX_TAIL = "M134 170 C170 180 198 152 192 112 C188 90 172 78 160 86 C160 100 168 114 164 132 C160 148 148 156 132 158 Z";
const FOX_TIP = "M192 112 C188 90 172 78 160 86 C160 92 161 98 163 104 C172 101 184 104 192 112 Z";
const FOX_MASK = "M40 126 L34 118 L48 118 L44 112 L58 116 C72 114 90 122 100 134 C110 122 128 114 142 116 " +
                 "L156 112 L152 118 L166 118 L160 126 C156 164 128 182 100 182 C72 182 44 164 40 126 Z";
// NEW (2026-12-13): a curved fox ear (the left one), its pink inside and its dark tip
const FOX_EAR = "M48 102 C42 76 44 50 54 32 C70 40 88 56 100 72 Z";
const FOX_EAR_IN = "M60 88 C57 70 58 56 61 48 C71 55 80 63 86 70 Z";
const FOX_EAR_TIP = "M54 32 C51 38 49 45 48 52 C54 47 60 43 66 40 C62 37 58 34 54 32 Z";
// NEW (2026-12-13): a feathered wing (the left one) with three layered tips
const OWL_WING = "M50 112 C30 118 22 142 28 170 C32 164 36 164 38 168 C40 160 44 160 46 164 C48 152 52 146 58 142 Z";
// NEW (2026-12-13): more left-hand shapes for Blend 2.0 (mirrorPath makes the right-hand ones)
const DRAGON_WING = "M50 114 C40 84 18 58 2 64 C8 74 8 84 4 92 C12 92 16 98 14 106 C22 104 26 110 24 118 C32 116 38 122 40 130 Z";
const PHOENIX_WING = "M52 104 Q30 106 8 80 Q10 96 18 100 Q2 104 2 118 Q14 116 20 120 Q6 128 10 140 Q28 136 48 142 Z";
const GRIFFIN_WING = "M48 122 Q0 98 8 54 Q22 70 32 68 Q28 84 42 86 Q38 100 56 102 Z";
const THUNDER_WING = "M52 104 Q26 92 4 60 Q8 76 14 82 Q2 84 0 96 Q12 96 18 100 Q6 106 8 118 Q24 116 34 122 " +
                     "Q30 132 38 142 Q44 132 50 134 Z";
const IMP_WING = "M50 116 C38 98 22 90 12 96 C16 102 16 108 12 114 C20 114 24 118 22 126 C30 124 36 128 36 136 C42 130 48 132 50 138 Z";
const FAIRY_WING_TOP = "M54 108 C34 80 6 74 4 92 C2 108 22 118 50 120 Z";
const FAIRY_WING_LOW = "M52 124 C30 124 16 138 22 152 C28 162 44 152 54 136 Z";
const CRAB_CLAW = "M24 98 C8 96 2 78 12 66 C18 58 28 58 32 64 L24 72 C22 78 26 84 32 82 L38 76 C42 86 38 98 24 98 Z";
const MOTH_TAIL = "M56 140 C36 142 24 156 28 170 C30 180 24 190 16 196 C34 194 46 180 50 166 Z";
const YETI_FUR ="M36 106 Q18 108 22 120 Q8 126 20 136 Q6 144 22 152 Q12 162 34 166 Z";
// One spirit-fox tail pointing right from (140, 160), and its glowing tip. The Spirit Fox
// turns copies of it to make three tails.
const SPIRIT_TAIL = "M138 166 C160 176 186 170 194 152 C196 144 192 138 186 136 C182 146 168 152 150 150 C144 150 140 154 138 158 Z";
const SPIRIT_TIP = "M194 152 C196 144 192 138 186 136 C184 142 182 146 178 148 C184 152 190 154 194 152 Z";
// The Kraken's left tentacles: the curve, how thick it is, where it joins the body
// (it sways around that point) and where its suckers go. The right ones are mirrored.
const KRAKEN_LEFT = [
  { path: "M54 164 Q22 170 20 186 Q20 196 32 194", width: 11, base: [54, 164], dots: [[36, 171], [24, 182]] },
  { path: "M44 152 Q14 160 8 176 Q4 188 14 188", width: 10, base: [44, 152], dots: [[24, 160], [10, 172]] },
  { path: "M40 140 Q8 142 6 120 Q6 106 18 108", width: 10, base: [40, 140], dots: [[20, 138], [9, 126]] },
];
const KRAKEN_ARMS = KRAKEN_LEFT.concat(KRAKEN_LEFT.map(arm => ({
  path: mirrorPath(arm.path), width: arm.width, base: [200 - arm.base[0], arm.base[1]],
  dots: arm.dots.map(d => [200 - d[0], d[1]]),
}))).map(arm => ({ ...arm, base: arm.base[0] + "px " + arm.base[1] + "px" }));

// NEW (2026-12-13): flips a shape from the left side to the right side (x becomes 200 - x),
// so we only have to draw one ear or wing. It works for paths written with capital
// M, L, Q, C and Z, where the numbers come in "x y" pairs.
function mirrorPath(path) {
  let isX = true;
  return path.replace(/-?\d+(\.\d+)?/g, function (number) {
    const value = isX ? 200 - Number(number) : Number(number);
    isX = !isX;
    return String(Math.round(value * 10) / 10);
  });
}

// NEW (2026-12-13): like spikeRing below, but each spike is a soft, curved point
// (a path made of "Q" curves) instead of a sharp triangle.
function softSpikes(cx, cy, inner, outer, from, to, count) {
  function at(r, degrees) {
    const angle = degrees * Math.PI / 180;
    return (cx + r * Math.cos(angle)).toFixed(1) + " " + (cy + r * Math.sin(angle)).toFixed(1);
  }
  const step = (to - from) / count;
  let path = "M" + at(inner, from);
  for (let i = 0; i < count; i++) {
    const start = from + i * step;
    path += " Q" + at(outer * 0.86, start + step * 0.2) + " " + at(outer, start + step * 0.55);
    path += " Q" + at(inner + (outer - inner) * 0.35, start + step * 0.85) + " " + at(inner, start + step);
  }
  return path + " Z";
}

// NEW (2026-12-12): a ring of spikes around the top of the head (for the Hedgehog).
// Goes round the circle centred on (cx, cy), from angle "from" to "to" in degrees,
// switching between the inner and outer size to make the points.
function spikeRing(cx, cy, inner, outer, from, to, count) {
  const points = [];
  for (let i = 0; i <= count * 2; i++) {
    const angle = (from + (to - from) * i / (count * 2)) * Math.PI / 180;
    const r = i % 2 === 0 ? inner : outer;
    points.push((cx + r * Math.cos(angle)).toFixed(1) + "," + (cy + r * Math.sin(angle)).toFixed(1));
  }
  return points.join(" ");
}

const SPECIES = [
  // ===== Real animals =====
  // CHANGED (2026-12-13): Blend 2.0 redesign. Same colours and shapes, but each pet got a
  // stronger look (curvier ears, fur marks, tails) and some got a gentle idle animation.
  {
    id: "fox", name: "Fox", type: "real", shape: "round",
    body: "#e0662f", feet: "#5a3426",
    egg: { shell: "#ffe6cf", spots: "#e0662f" },
    // Curved ears with dark tips (fill first, then the tip, then the outline on top)
    ears: `
      <path d="${FOX_EAR}" fill="#e0662f" />
      <path d="${FOX_EAR_IN}" fill="#ffb08a" />
      <path d="${FOX_EAR_TIP}" fill="#5a3426" />
      <path d="${FOX_EAR}" fill="none" stroke="ink" />
      <path d="${mirrorPath(FOX_EAR)}" fill="#e0662f" />
      <path d="${mirrorPath(FOX_EAR_IN)}" fill="#ffb08a" />
      <path d="${mirrorPath(FOX_EAR_TIP)}" fill="#5a3426" />
      <path d="${mirrorPath(FOX_EAR)}" fill="none" stroke="ink" />`,
    back: `
      <g class="swish">
        <path d="${FOX_TAIL}" fill="#e0662f" />
        <path d="${FOX_TIP}" fill="#fff4e6" />
        <path d="${FOX_TAIL}" fill="none" stroke="ink" />
      </g>`,
    // A cream mask with fluffy cheek tufts, and a darker widow's peak
    markings: `
      <path d="${FOX_MASK}" fill="#fff4e6" />
      <path d="M88 66 Q100 88 112 66 Z" fill="#c9541f" />`,
    face: `<path d="M94 125 Q100 121 106 125 Q100 132 94 125 Z" fill="#3d2a1e" />`,
  },
  {
    id: "cat", name: "Cat", type: "real", shape: "round",
    body: "#a49c98", feet: "#f6f0ea", shinyTint: "#ffb3d9",
    egg: { shell: "#f1ece8", spots: "#847a76" },
    // The right ear twitches now and then (class="twitch", see style.css)
    ears: `
      <path d="M46 106 C40 82 42 58 50 42 C64 50 80 62 92 74 Z" fill="#a49c98" stroke="ink" />
      <path d="M57 92 C54 77 55 64 58 56 C66 62 74 68 80 74 Z" fill="#ffb3b3" />
      <g class="twitch">
        <path d="M154 106 C160 82 158 58 150 42 C136 50 120 62 108 74 Z" fill="#a49c98" stroke="ink" />
        <path d="M143 92 C146 77 145 64 142 56 C134 62 126 68 120 74 Z" fill="#ffb3b3" />
      </g>`,
    // A curly tail with tabby stripes
    back: `
      <g class="swish">
        ${tube("M146 168 Q190 170 184 128 Q180 106 190 96", "#a49c98", 11)}
        <g stroke="#7d726d" stroke-width="3.5" stroke-linecap="round">
          <line x1="172" y1="154" x2="183" y2="164" />
          <line x1="179" y1="136" x2="190" y2="136" />
          <line x1="178" y1="108" x2="189" y2="110" />
        </g>
      </g>`,
    // The classic tabby "M" on the forehead, side stripes, a white muzzle and belly
    markings: `
      <path d="M78 72 L83 88 L91 78 L100 90 L109 78 L117 88 L122 72" stroke="#7d726d" stroke-width="5"
            fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="100" cy="131" rx="20" ry="12" fill="#f6f0ea" />
      <ellipse cx="100" cy="168" rx="30" ry="18" fill="#f6f0ea" />
      <g stroke="#7d726d" stroke-width="5" stroke-linecap="round">
        <line x1="34" y1="122" x2="48" y2="126" />
        <line x1="34" y1="138" x2="48" y2="139" />
        <line x1="38" y1="154" x2="50" y2="151" />
        <line x1="166" y1="122" x2="152" y2="126" />
        <line x1="166" y1="138" x2="152" y2="139" />
        <line x1="162" y1="154" x2="150" y2="151" />
      </g>`,
    face: `
      <path d="M95 123 L105 123 L100 129 Z" fill="#ff8f9a" stroke-linejoin="round" />
      <g stroke="ink-color" stroke-width="2" stroke-linecap="round">
        <line x1="54" y1="122" x2="28" y2="116" />
        <line x1="54" y1="128" x2="28" y2="131" />
        <line x1="146" y1="122" x2="172" y2="116" />
        <line x1="146" y1="128" x2="172" y2="131" />
      </g>`,
  },
  {
    id: "bunny", name: "Bunny", type: "real", shape: "tall",
    body: "#efe0cf", feet: "#f7ece0",
    egg: { shell: "#fdf3e8", spots: "#ffc4cf" },
    // One floppy caramel ear and one that stands up (and wiggles)
    ears: `
      <path d="M86 66 C78 40 60 28 42 34 C30 40 32 56 46 58 C58 60 70 62 76 72 Z" fill="#d8b48e" stroke="ink" />
      <path d="M78 62 C70 46 58 40 46 42 C40 46 42 52 48 52 C58 54 66 56 72 62 Z" fill="#ffc4cf" />
      <g class="wiggle">
        <ellipse cx="120" cy="40" rx="14" ry="34" transform="rotate(10 120 40)" fill="#efe0cf" stroke="ink" />
        <ellipse cx="120" cy="44" rx="7" ry="25" transform="rotate(10 120 44)" fill="#ffc4cf" />
      </g>`,
    back: `
      <circle cx="158" cy="168" r="15" fill="#fffaf4" stroke="ink" />
      <circle cx="152" cy="163" r="5" fill="#ffffff" />`,
    // A caramel patch around one eye, a fluffy muzzle and a white tummy
    markings: `
      <path d="M48 104 C48 88 64 82 78 86 C92 90 98 108 92 120 C86 132 64 134 54 126 C49 120 48 112 48 104 Z" fill="#d8b48e" />
      <ellipse cx="100" cy="131" rx="17" ry="10" fill="#fffaf4" />
      <ellipse cx="100" cy="164" rx="30" ry="22" fill="#fffaf4" />`,
    face: `<ellipse cx="100" cy="124" rx="5" ry="3.5" fill="#ff9ea8" />`,
  },
  {
    id: "bear", name: "Bear", type: "real", shape: "wide", motion: "breathe",
    body: "#9a6845",
    egg: { shell: "#f3e3d2", spots: "#9a6845" },
    // Round ears and a little tuft of fur on top of the head
    ears: `
      <circle cx="54" cy="84" r="19" fill="#9a6845" stroke="ink" />
      <circle cx="146" cy="84" r="19" fill="#9a6845" stroke="ink" />
      <circle cx="54" cy="84" r="9" fill="#e3c09c" />
      <circle cx="146" cy="84" r="9" fill="#e3c09c" />
      <path d="M90 76 C88 62 98 56 104 60 C99 63 100 67 104 70 C108 63 116 64 112 76 Z" fill="#9a6845" stroke="ink" />`,
    back: `<circle cx="160" cy="172" r="12" fill="#9a6845" stroke="ink" />`,
    // A pale muzzle and a round teddy tummy with a little honey-coloured heart
    markings: `
      <ellipse cx="100" cy="132" rx="22" ry="15" fill="#e3c09c" />
      <ellipse cx="100" cy="172" rx="36" ry="21" fill="#e3c09c" />
      <path d="M100 174 C88 166 86 156 93 153 C97 151 100 155 100 157 C100 155 103 151 107 153 C114 156 112 166 100 174 Z" fill="#f2b84b" />`,
    face: `
      <ellipse cx="100" cy="125" rx="7" ry="5" fill="#3d2a1e" />
      <ellipse cx="98" cy="123.5" rx="2.2" ry="1.4" fill="#ffffff" />`,
  },
  {
    id: "owl", name: "Owl", type: "real", shape: "tall",
    body: "#8a6a52", feet: "#f2a93b", noMouth: true,
    egg: { shell: "#f3e6d6", spots: "#8a6a52" },
    // Feathery ear tufts
    ears: `
      <path d="M58 96 C48 78 46 58 52 40 C57 48 61 51 66 49 C67 58 73 66 86 72 Z" fill="#8a6a52" stroke="ink" />
      <path d="M142 96 C152 78 154 58 148 40 C143 48 139 51 134 49 C133 58 127 66 114 72 Z" fill="#8a6a52" stroke="ink" />`,
    // Feathered wings with layered tips (they rustle gently)
    back: `
      <g class="flap-l slow">
        <path d="${OWL_WING}" fill="#6b503d" stroke="ink" />
        <path d="M44 128 C36 136 32 150 34 162" stroke="#8a6a52" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>
      <g class="flap-r slow">
        <path d="${mirrorPath(OWL_WING)}" fill="#6b503d" stroke="ink" />
        <path d="${mirrorPath("M44 128 C36 136 32 150 34 162")}" stroke="#8a6a52" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>`,
    // A heart-shaped face with a dark feathery rim, and a scalloped chest
    markings: `
      <path d="M100 86 C86 72 46 74 45 110 C44 140 76 150 100 142 C124 150 156 140 155 110 C154 74 114 72 100 86 Z" fill="#6b503d" />
      <path d="M100 92 C88 80 54 80 52 110 C50 134 76 144 100 136 C124 144 150 134 148 110 C146 80 112 80 100 92 Z" fill="#fff4e6" />
      <ellipse cx="100" cy="166" rx="32" ry="22" fill="#efdcc3" />
      <g stroke="#b89a7e" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M78 156 q5.5 6 11 0 q5.5 6 11 0 q5.5 6 11 0 q5.5 6 11 0" />
        <path d="M83.5 168 q5.5 6 11 0 q5.5 6 11 0 q5.5 6 11 0" />
      </g>`,
    face: `<path d="M93 123 L107 123 L100 135 Z" fill="#f2a93b" stroke="ink" />`,
  },
  {
    id: "penguin", name: "Penguin", type: "real", shape: "pear", motion: "waddle",
    body: "#3f4a5e", feet: "#f2a93b", noMouth: true, shinyTint: "#9cc8ff",
    egg: { shell: "#e9edf3", spots: "#3f4a5e" },
    // Tapered flippers that wave a little
    ears: `
      <g class="flap-l slow">
        <path d="M52 120 C34 128 22 150 26 172 C38 168 48 152 56 136 Z" fill="#3f4a5e" stroke="ink" />
      </g>
      <g class="flap-r slow">
        <path d="M148 120 C166 128 178 150 174 172 C162 168 152 152 144 136 Z" fill="#3f4a5e" stroke="ink" />
      </g>`,
    back: `<path d="M124 178 Q150 192 164 182 Q148 178 140 166 Z" fill="#3f4a5e" stroke="ink" />`,
    // A white heart-shaped face and tummy, with golden patches on the cheeks
    markings: `
      <path d="M56 112 C56 86 84 84 100 98 C116 84 144 86 144 112 C150 150 128 182 100 182 C72 182 50 150 56 112 Z"
            fill="#fffaf4" />
      <ellipse cx="54" cy="118" rx="6" ry="14" transform="rotate(-18 54 118)" fill="#ffc65c" />
      <ellipse cx="146" cy="118" rx="6" ry="14" transform="rotate(18 146 118)" fill="#ffc65c" />`,
    face: `<path d="M92 122 L108 122 L100 132 Z" fill="#f2a93b" stroke="ink" />`,
  },
  // Hedgehog: a spiky "hairline" even as a baby; the full spikes grow in at Kid.
  {
    id: "hedgehog", name: "Hedgehog", type: "real", shape: "round",
    body: "#e2c39a", feet: "#6b4428",
    egg: { shell: "#f6ead8", spots: "#7a5232" },
    ears: `
      <path d="${softSpikes(100, 132, 60, 88, 196, 344, 9)}" fill="#7a5232" stroke="ink" />
      <path d="${softSpikes(100, 132, 58, 76, 206, 334, 8)}" fill="#9a6a42" />
      <circle cx="60" cy="86" r="10" fill="#e2c39a" stroke="ink" />
      <circle cx="140" cy="86" r="10" fill="#e2c39a" stroke="ink" />
      <circle cx="60" cy="87" r="4.5" fill="#f2a7a0" />
      <circle cx="140" cy="87" r="4.5" fill="#f2a7a0" />`,
    back: `
      <path d="${softSpikes(100, 140, 60, 84, 150, 200, 3)}" fill="#6b4428" stroke="ink" />
      <path d="${softSpikes(100, 140, 60, 84, 340, 390, 3)}" fill="#6b4428" stroke="ink" />`,
    markings: `
      <path d="M20 40 L180 40 L180 98 Q170 96 166 108 Q160 92 150 98 Q146 86 134 92 Q130 80 118 88 Q112 76 100 86
               Q88 76 82 88 Q70 80 66 92 Q54 86 50 98 Q40 92 34 108 Q30 96 20 98 Z" fill="#7a5232" />
      <g stroke="#9a6a42" stroke-width="3" stroke-linecap="round">
        <path d="M62 74 l5 9 M82 68 l3 10 M100 66 l0 10 M118 68 l-3 10 M138 74 l-5 9" />
      </g>
      <ellipse cx="100" cy="162" rx="36" ry="22" fill="#f7e6cc" />`,
    face: `<ellipse cx="100" cy="125" rx="7" ry="5" fill="#3d2a1e" />`,
  },
  // Frog: eye ridges, little hands resting on its tummy and webbed back legs.
  {
    id: "frog", name: "Frog", type: "real", shape: "wide", motion: "squash",
    body: "#6fbf5a",
    egg: { shell: "#e8f6dc", spots: "#4f9a3a" },
    ears: `
      <circle cx="66" cy="82" r="20" fill="#6fbf5a" stroke="ink" />
      <circle cx="134" cy="82" r="20" fill="#6fbf5a" stroke="ink" />`,
    back: `
      <path d="M46 148 C24 148 12 168 22 182 C30 190 48 188 56 176 Z" fill="#5aa848" stroke="ink" />
      <path d="M154 148 C176 148 188 168 178 182 C170 190 152 188 144 176 Z" fill="#5aa848" stroke="ink" />
      <g fill="#5aa848" stroke="ink">
        <circle cx="16" cy="186" r="4" /><circle cx="26" cy="190" r="4" />
        <circle cx="184" cy="186" r="4" /><circle cx="174" cy="190" r="4" />
      </g>`,
    markings: `
      <circle cx="76" cy="111" r="18" fill="#86cc70" />
      <circle cx="124" cy="111" r="18" fill="#86cc70" />
      <ellipse cx="100" cy="164" rx="44" ry="22" fill="#dcf2b8" />
      <g fill="#57a845">
        <circle cx="44" cy="132" r="6" /><circle cx="156" cy="132" r="6" /><circle cx="54" cy="150" r="4" /><circle cx="146" cy="150" r="4" />
      </g>
      <g fill="#5aa848">
        <ellipse cx="78" cy="158" rx="10" ry="6" />
        <circle cx="70" cy="153" r="3" /><circle cx="77" cy="151" r="3" /><circle cx="84" cy="152" r="3" />
        <ellipse cx="122" cy="158" rx="10" ry="6" />
        <circle cx="130" cy="153" r="3" /><circle cx="123" cy="151" r="3" /><circle cx="116" cy="152" r="3" />
      </g>`,
    face: `<circle cx="95" cy="124" r="2" fill="#2f5a22" /><circle cx="105" cy="124" r="2" fill="#2f5a22" />`,
  },

  // ===== Mythical creatures =====
  // CHANGED (2026-12-13): Blend 2.0 redesign (softer wings, manes, tails and tentacles).
  {
    id: "dragon", name: "Dragon", type: "mythical", shape: "wide",
    body: "#5fa86b",
    egg: { shell: "#e3f1e0", spots: "#3f8150" },
    // Curved horns, plus a row of soft spines peeking over the head
    ears: `
      <path d="M84 76 Q88 56 94 70 Q100 50 106 70 Q112 56 116 76 Z" fill="#3f8150" stroke="ink" />
      <path d="M66 86 Q50 60 56 36 Q70 58 86 76 Z" fill="#f3e3a0" stroke="ink" />
      <path d="M134 86 Q150 60 144 36 Q130 58 114 76 Z" fill="#f3e3a0" stroke="ink" />`,
    // Bat wings with finger ridges (they give a little flutter now and then)
    back: `
      <g class="flap-l flutter">
        <path d="${DRAGON_WING}" fill="#3f8150" stroke="ink" />
        <path d="M46 112 L8 70 M44 118 L10 96 M42 124 L18 112" stroke="#2f6b3c" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <g class="flap-r flutter">
        <path d="${mirrorPath(DRAGON_WING)}" fill="#3f8150" stroke="ink" />
        <path d="${mirrorPath("M46 112 L8 70 M44 118 L10 96 M42 124 L18 112")}" stroke="#2f6b3c" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <g class="swish">
        ${tube("M146 170 Q186 176 188 142", "#5fa86b", 11)}
        <path d="M188 146 C177 142 175 127 188 116 C201 127 199 142 188 146 Z" fill="#3f8150" stroke="ink" />
      </g>`,
    // Cheek scales, three little forehead scales and a striped belly
    markings: `
      <circle cx="46" cy="124" r="5" fill="#4c9159" />
      <circle cx="154" cy="124" r="5" fill="#4c9159" />
      <circle cx="40" cy="138" r="3.5" fill="#4c9159" />
      <circle cx="160" cy="138" r="3.5" fill="#4c9159" />
      <path d="M100 74 l5 6 l-5 6 l-5 -6 Z M88 80 l4 5 l-4 5 l-4 -5 Z M112 80 l4 5 l-4 5 l-4 -5 Z" fill="#4c9159" />
      <ellipse cx="100" cy="162" rx="34" ry="26" fill="#f3e3a0" />
      <g stroke="#d6c27a" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M70 150 Q100 156 130 150" />
        <path d="M70 163 Q100 169 130 163" />
        <path d="M76 176 Q100 182 124 176" />
      </g>`,
    face: `
      <circle cx="95" cy="124" r="2.2" fill="#2f6b3c" />
      <circle cx="105" cy="124" r="2.2" fill="#2f6b3c" />`,
  },
  {
    id: "unicorn", name: "Unicorn", type: "mythical", shape: "tall",
    body: "#e6d8f5", feet: "#cdb8ea",
    egg: { shell: "#f6effc", spots: "#ff9ec7" },
    // A flowing pastel mane down one side (it sways gently)
    ears: `
      <g class="sway" style="transform-origin: 90% 5%">
        <path d="M74 64 C54 62 40 80 42 98 C44 112 36 122 28 126 C46 132 60 120 62 104 Z" fill="#ff9ec7" stroke="ink" />
        <path d="M58 92 C40 98 32 116 36 132 C38 142 32 150 24 154 C42 158 54 144 54 128 Z" fill="#9ad0ff" stroke="ink" />
        <path d="M52 124 C38 132 34 148 40 162 C42 170 38 176 32 180 C48 180 58 166 56 150 Z" fill="#ffe08a" stroke="ink" />
      </g>
      <path d="M62 92 C58 76 58 62 62 52 C72 60 82 68 90 76 Z" fill="#e6d8f5" stroke="ink" />
      <path d="M138 92 C142 76 142 62 138 52 C128 60 118 68 110 76 Z" fill="#e6d8f5" stroke="ink" />
      <path d="M131 82 C133 74 133 66 131 60 C125 65 120 69 116 74 Z" fill="#ffc4dc" />`,
    // A matching flowing tail
    back: `
      <g class="sway" style="transform-origin: 0% 80%">
        <path d="M146 164 C168 170 186 160 186 140 C186 128 192 120 198 116 C182 110 170 122 170 136 C170 148 160 154 146 156 Z" fill="#9ad0ff" stroke="ink" />
        <path d="M146 170 C166 182 190 178 196 160 C186 164 176 162 170 156 C164 164 154 166 146 164 Z" fill="#ff9ec7" stroke="ink" />
      </g>`,
    // A pink forelock swooping over the forehead, and a white tummy
    markings: `
      <path d="M104 56 C90 62 76 76 74 92 C84 82 96 80 108 82 C102 74 102 64 104 56 Z" fill="#ff9ec7" />
      <path d="M108 82 C100 80 92 82 86 86 C92 80 98 70 104 66 C104 72 104 78 108 82 Z" fill="#9ad0ff" />
      <ellipse cx="100" cy="152" rx="34" ry="26" fill="#fffaf4" />`,
    // The golden spiral horn
    top: `
      <path d="M90 76 C94 56 97 34 100 16 C103 34 106 56 110 76 Z" fill="#f6c955" stroke="ink" />
      <g stroke="#c9952a" stroke-width="2.5" stroke-linecap="round">
        <line x1="92" y1="62" x2="107" y2="56" />
        <line x1="95" y1="46" x2="104" y2="42" />
        <line x1="97" y1="32" x2="102" y2="29" />
      </g>`,
  },
  {
    id: "phoenix", name: "Phoenix", type: "mythical", shape: "round",
    body: "#e8553d", feet: "#f2c14e", noMouth: true,
    egg: { shell: "#ffe9c2", spots: "#e8553d" },
    // Wings shaped like flames, and long flowing tail plumes
    back: `
      <g class="flap-l slow">
        <path d="${PHOENIX_WING}" fill="#f28a3b" stroke="ink" />
        <path d="M50 110 Q34 112 20 104 Q30 118 48 126 Z" fill="#f8c15c" />
      </g>
      <g class="flap-r slow">
        <path d="${mirrorPath(PHOENIX_WING)}" fill="#f28a3b" stroke="ink" />
        <path d="${mirrorPath("M50 110 Q34 112 20 104 Q30 118 48 126 Z")}" fill="#f8c15c" />
      </g>
      <g class="swish">
        <path d="M128 170 Q164 168 192 144 Q178 166 196 168 Q170 184 134 180 Z" fill="#f28a3b" stroke="ink" />
        <path d="M124 176 Q156 200 194 186 Q162 182 146 166 Z" fill="#f8c15c" stroke="ink" />
      </g>`,
    // A golden flame belly and a little flame mark on the forehead
    markings: `
      <path d="M100 136 C122 136 134 152 132 168 C130 180 116 184 100 184 C84 184 70 180 68 168 C66 152 78 136 100 136 Z"
            fill="#f8c15c" />
      <path d="M100 148 Q92 160 100 172 Q108 160 100 148 Z" fill="#fff0c2" />
      <path d="M100 70 Q92 82 100 94 Q108 82 100 70 Z" fill="#f8c15c" />`,
    // A crest of flames (it flickers)
    top: `
      <g class="flicker">
        <path d="M90 74 Q70 58 76 34 Q92 54 96 72 Z" fill="#f28a3b" stroke="ink" />
        <path d="M110 74 Q130 58 124 34 Q108 54 104 72 Z" fill="#f28a3b" stroke="ink" />
        <path d="M100 72 Q84 46 100 18 Q116 46 100 72 Z" fill="#f8c15c" stroke="ink" />
      </g>`,
    face: `<path d="M93 121 L107 121 L100 132 Z" fill="#f2c14e" stroke="ink" />`,
  },
  {
    id: "spiritfox", name: "Spirit Fox", type: "mythical", shape: "round",
    body: "#c7b6ee",
    egg: { shell: "#efeafc", spots: "#7fd4f5" },
    ears: `
      <path d="${FOX_EAR}" fill="#c7b6ee" />
      <path d="${FOX_EAR_IN}" fill="#7fd4f5" />
      <path d="${FOX_EAR}" fill="none" stroke="ink" />
      <path d="${mirrorPath(FOX_EAR)}" fill="#c7b6ee" />
      <path d="${mirrorPath(FOX_EAR_IN)}" fill="#7fd4f5" />
      <path d="${mirrorPath(FOX_EAR)}" fill="none" stroke="ink" />`,
    // Three flame-tipped tails, each drifting on its own
    back: [-50, -22, 6].map((angle, i) => `
      <g class="drift d${i + 1}" style="transform-box: view-box; transform-origin: 148px 168px">
        <g transform="translate(148 168) rotate(${angle}) scale(1.15) translate(-140 -160)">
          <path d="${SPIRIT_TAIL}" fill="#c7b6ee" />
          <path d="${SPIRIT_TIP}" fill="#7fd4f5" />
          <path d="${SPIRIT_TAIL}" fill="none" stroke="ink" />
        </g>
      </g>`).join(""),
    // A white mask, a blue flame on the forehead and spirit marks on the cheeks
    markings: `
      <path d="${FOX_MASK}" fill="#fffaf4" />
      <path d="M100 70 Q92 84 100 98 Q108 84 100 70 Z" fill="#7fd4f5" />
      <g stroke="#7fd4f5" stroke-width="4" fill="none" stroke-linecap="round">
        <path d="M40 106 Q50 108 52 118" />
        <path d="M160 106 Q150 108 148 118" />
      </g>`,
    face: `<path d="M94 125 Q100 121 106 125 Q100 132 94 125 Z" fill="#6a5a94" />`,
  },
  {
    id: "kraken", name: "Kraken", type: "mythical", shape: "wide",
    body: "#6f7fd6",
    egg: { shell: "#e4e8fb", spots: "#6f7fd6" },
    // Soft fins on the sides of the head
    ears: `
      <path d="M40 114 C24 110 12 96 16 82 C24 88 30 86 34 80 C36 92 46 98 56 98 Z" fill="#8e9be3" stroke="ink" />
      <path d="${mirrorPath("M40 114 C24 110 12 96 16 82 C24 88 30 86 34 80 C36 92 46 98 56 98 Z")}" fill="#8e9be3" stroke="ink" />`,
    // Six curling tentacles with suckers (each sways slowly)
    back: KRAKEN_ARMS.map((arm, i) => `
      <g class="sway" style="transform-box: view-box; transform-origin: ${arm.base}; animation-duration: ${3.6 + i * 0.5}s">
        ${tube(arm.path, "#6f7fd6", arm.width)}
        ${arm.dots.map(d => `<circle cx="${d[0]}" cy="${d[1]}" r="2.6" fill="#c3cbf7" />`).join("")}
      </g>`).join(""),
    markings: `
      <circle cx="80" cy="84" r="6" fill="#8e9be3" />
      <circle cx="118" cy="80" r="8" fill="#8e9be3" />
      <circle cx="140" cy="96" r="4" fill="#8e9be3" />
      <circle cx="58" cy="98" r="4" fill="#8e9be3" />
      <ellipse cx="100" cy="166" rx="36" ry="20" fill="#c3cbf7" />
      <g fill="#8e9be3">
        <circle cx="80" cy="166" r="3.5" /><circle cx="93" cy="172" r="3.5" /><circle cx="107" cy="172" r="3.5" /><circle cx="120" cy="166" r="3.5" />
      </g>`,
  },
  {
    id: "jackalope", name: "Jackalope", type: "mythical", shape: "tall",
    body: "#b98b62",
    egg: { shell: "#f5ebde", spots: "#8a6440" },
    // One ear stands tall, the other bends a little (and wiggles)
    ears: `
      <ellipse cx="70" cy="48" rx="13" ry="32" transform="rotate(-25 70 48)" fill="#b98b62" stroke="ink" />
      <ellipse cx="70" cy="50" rx="6" ry="23" transform="rotate(-25 70 50)" fill="#ffb3a7" />
      <g class="wiggle">
        <path d="M118 74 C116 54 122 34 136 22 C148 14 154 24 146 34 C140 42 134 56 132 74 Z" fill="#b98b62" stroke="ink" />
        <path d="M122 70 C122 56 126 42 136 32 C142 28 144 32 140 36 C134 44 130 56 128 70 Z" fill="#ffb3a7" />
      </g>`,
    // Branching antlers with rounded tips, and a cotton tail
    back: `
      ${tube("M90 66 Q86 44 82 22 M85 44 Q76 40 68 32 M83 32 Q88 24 94 18", "#ead3b0", 5)}
      ${tube("M110 66 Q114 44 118 22 M115 44 Q124 40 132 32 M117 32 Q112 24 106 18", "#ead3b0", 5)}
      <circle cx="158" cy="168" r="14" fill="#fffaf4" stroke="ink" />`,
    // Antler buds on the forehead, a white muzzle and a fluffy chest ruff
    markings: `
      <circle cx="88" cy="66" r="5" fill="#ead3b0" />
      <circle cx="112" cy="66" r="5" fill="#ead3b0" />
      <ellipse cx="100" cy="131" rx="17" ry="10" fill="#f3e3cc" />
      <path d="M58 146 Q66 156 74 148 Q82 158 90 150 Q100 160 110 150 Q118 158 126 148 Q134 156 142 146 L150 196 L50 196 Z" fill="#f3e3cc" />`,
    face: `<ellipse cx="100" cy="124" rx="5" ry="3.5" fill="#ff8f80" />`,
  },
  {
    id: "griffin", name: "Griffin", type: "mythical", shape: "round",
    body: "#d9a85b", noMouth: true,
    egg: { shell: "#fbf0dc", spots: "#b9853f" },
    // Soft pointed ears
    ears: `
      <path d="M54 96 C50 80 48 64 50 50 C62 58 74 66 84 74 Z" fill="#fff4e6" stroke="ink" />
      <path d="${mirrorPath("M54 96 C50 80 48 64 50 50 C62 58 74 66 84 74 Z")}" fill="#fff4e6" stroke="ink" />`,
    // Big feathered wings and a lion's tail with a fluffy tuft
    back: `
      <g class="flap-l slow">
        <path d="${GRIFFIN_WING}" fill="#b9853f" stroke="ink" />
        <path d="M42 100 Q28 92 22 76 M40 110 Q24 104 16 88" stroke="#e0b874" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>
      <g class="flap-r slow">
        <path d="${mirrorPath(GRIFFIN_WING)}" fill="#b9853f" stroke="ink" />
        <path d="${mirrorPath("M42 100 Q28 92 22 76 M40 110 Q24 104 16 88")}" stroke="#e0b874" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>
      <g class="swish">
        ${tube("M146 170 Q188 178 184 140", "#d9a85b", 7)}
        <path d="M184 128 C196 124 202 136 196 144 C192 152 180 150 178 144 C172 138 174 130 184 128 Z" fill="#8a5a2b" stroke="ink" />
      </g>`,
    // A white eagle hood with a feathered edge, and a lion's belly
    markings: `
      <ellipse cx="100" cy="166" rx="36" ry="22" fill="#efd2a0" />
      <path d="M30 142 C30 100 56 64 100 64 C144 64 170 100 170 142 Q160 130 152 140 Q144 126 134 136 Q126 122 116 132
               Q108 120 100 132 Q92 120 84 132 Q74 122 66 136 Q56 126 48 140 Q40 130 30 142 Z" fill="#fff4e6" />`,
    face: `<path d="M91 120 L109 120 Q109 133 100 138 Q95 131 91 120 Z" fill="#f2a93b" stroke="ink" />`,
  },
  {
    id: "yeti", name: "Yeti", type: "mythical", shape: "wide", motion: "breathe",
    body: "#e8f0f6", feet: "#9fb6c8", shinyTint: "#ffd1a8",
    egg: { shell: "#f4f8fb", spots: "#9fb6c8" },
    // Curly horns
    ears: `
      <path d="M64 86 C48 76 42 56 52 44 C56 40 62 44 58 50 C54 58 62 68 78 74 Z" fill="#c9b8a0" stroke="ink" />
      <path d="${mirrorPath("M64 86 C48 76 42 56 52 44 C56 40 62 44 58 50 C54 58 62 68 78 74 Z")}" fill="#c9b8a0" stroke="ink" />`,
    // Soft shaggy fur on the sides (no more zigzags)
    back: `
      <path d="${YETI_FUR}" fill="#e8f0f6" stroke="ink" />
      <path d="${mirrorPath(YETI_FUR)}" fill="#e8f0f6" stroke="ink" />`,
    // A heart-shaped blue face, a fluffy fringe and soft fur lines
    markings: `
      <path d="M100 98 C84 88 56 92 56 116 C56 140 80 150 100 146 C120 150 144 140 144 116 C144 92 116 88 100 98 Z" fill="#9fb6c8" />
      <path d="M30 50 L170 50 L170 84 Q160 94 150 84 Q140 96 130 86 Q120 98 110 88 Q100 100 90 88 Q80 98 70 86
               Q60 96 50 84 Q40 94 30 84 Z" fill="#ffffff" />
      <g stroke="#c4d4e0" stroke-width="3" stroke-linecap="round" fill="none">
        <path d="M44 158 q6 6 4 14 M156 158 q-6 6 -4 14 M74 172 q4 6 2 12 M126 172 q-4 6 -2 12" />
      </g>`,
  },
  {
    id: "ghost", name: "Ghost", type: "mythical", shape: "ghost", motion: "float",
    body: "#eef0ff", noFeet: true, shinyTint: "#b8f5d0",
    egg: { shell: "#f7f8ff", spots: "#c9cff5" },
    top: `<path d="M100 60 Q112 46 104 34 Q122 42 114 62 Z" fill="#eef0ff" stroke="ink" />`,
    // Little floppy sleeve arms that wave
    back: `
      <g class="flap-l slow"><path d="M44 116 C26 112 16 124 20 136 C28 132 34 134 40 142 Z" fill="#eef0ff" stroke="ink" /></g>
      <g class="flap-r slow"><path d="M156 116 C174 112 184 124 180 136 C172 132 166 134 160 142 Z" fill="#eef0ff" stroke="ink" /></g>`,
    // A misty lavender hem and a few floating sparkles
    markings: `
      <ellipse cx="100" cy="176" rx="70" ry="16" fill="#dde1fb" />
      <g fill="#dde1fb">
        <circle cx="56" cy="152" r="4" /><circle cx="144" cy="150" r="5" /><circle cx="70" cy="90" r="3" />
      </g>`,
  },
  {
    id: "slime", name: "Slime", type: "mythical", shape: "drop", motion: "squash",
    body: "#7ddc8a", noFeet: true,
    egg: { shell: "#e8f9ea", spots: "#7ddc8a" },
    // Wobbly antennae
    ears: `
      <g class="sway" style="transform-origin: 80% 100%">
        ${tube("M84 82 Q74 70 68 62", "#7ddc8a", 6)}
        <circle cx="66" cy="58" r="9" fill="#7ddc8a" stroke="ink" />
      </g>
      <g class="sway" style="transform-origin: 20% 100%; animation-delay: -2s">
        ${tube("M116 82 Q126 70 132 62", "#7ddc8a", 6)}
        <circle cx="134" cy="58" r="9" fill="#7ddc8a" stroke="ink" />
      </g>`,
    // A gooey puddle with a few drips
    back: `
      <ellipse cx="100" cy="184" rx="78" ry="11" fill="#7ddc8a" stroke="ink" />
      <ellipse cx="38" cy="190" rx="9" ry="6" fill="#7ddc8a" stroke="ink" />
      <ellipse cx="166" cy="191" rx="7" ry="5" fill="#7ddc8a" stroke="ink" />`,
    // Bubbles floating inside
    markings: `
      <circle cx="62" cy="152" r="7" fill="#b6f0be" />
      <circle cx="134" cy="162" r="9" fill="#b6f0be" />
      <circle cx="122" cy="88" r="4" fill="#b6f0be" />
      <circle cx="110" cy="172" r="4" fill="#b6f0be" />
      <circle cx="80" cy="170" r="3" fill="#b6f0be" />
      <circle cx="146" cy="136" r="3" fill="#b6f0be" />
      <circle cx="132" cy="159" r="3" fill="#ffffff" />`,
  },
  {
    id: "thunderbird", name: "Thunderbird", type: "mythical", shape: "round",
    body: "#3d5a9e", feet: "#f2c14e", noMouth: true,
    egg: { shell: "#e3e9f7", spots: "#ffd84d" },
    // Broad swept wings with a lightning streak (they flutter now and then), and a feathered tail
    back: `
      <g class="flap-l flutter">
        <path d="${THUNDER_WING}" fill="#2c4380" stroke="ink" />
        <path d="M46 108 L26 96 L32 94 L14 80" stroke="#ffd84d" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <g class="flap-r flutter">
        <path d="${mirrorPath(THUNDER_WING)}" fill="#2c4380" stroke="ink" />
        <path d="${mirrorPath("M46 108 L26 96 L32 94 L14 80")}" stroke="#ffd84d" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <path d="M130 176 Q160 196 190 188 Q176 182 186 170 Q166 176 152 162 Z" fill="#2c4380" stroke="ink" />`,
    // A storm-cloud belly with a lightning bolt, and a zigzag band on the forehead
    markings: `
      <ellipse cx="100" cy="164" rx="34" ry="22" fill="#9fb8f0" />
      <polygon points="104,144 92,162 101,162 96,180 112,158 103,158 108,144" fill="#ffd84d" />
      <path d="M76 82 L84 75 L92 83 L100 75 L108 83 L116 75 L124 82" stroke="#ffd84d" stroke-width="4" fill="none"
            stroke-linecap="round" stroke-linejoin="round" />`,
    top: `<polygon points="95,72 104,46 97,48 108,22 113,46 106,44 108,72" fill="#ffd84d" stroke="ink" />`,
    face: `<path d="M92 121 L108 121 L100 132 Z" fill="#f2c14e" stroke="ink" />`,
  },
  {
    id: "mandrake", name: "Mandrake", type: "mythical", shape: "pear",
    body: "#e8cfa8",
    egg: { shell: "#f8efe1", spots: "#7cc35b" },
    // A crown of veined leaves that sways in the breeze
    top: `
      <g class="sway">
        ${tube("M100 66 L100 42", "#5f9a43", 4)}
        <path d="M100 42 C88 44 74 38 70 26 C84 24 96 30 100 42 Z" fill="#7cc35b" stroke="ink" />
        <path d="M100 42 C112 44 126 38 130 26 C116 24 104 30 100 42 Z" fill="#7cc35b" stroke="ink" />
        <path d="M100 42 C92 32 92 18 100 8 C108 18 108 32 100 42 Z" fill="#8fd16a" stroke="ink" />
        <path d="M98 38 L80 30 M102 38 L120 30 M100 36 L100 16" stroke="#5f9a43" stroke-width="2" stroke-linecap="round" />
      </g>`,
    // Root arms with little branches, and root feet
    back: `
      ${tube("M48 138 Q28 148 24 170 M32 154 Q22 152 16 156", "#d9bb8f", 6)}
      ${tube("M152 138 Q172 148 176 170 M168 154 Q178 152 184 156", "#d9bb8f", 6)}
      ${tube("M88 184 Q84 196 74 200", "#d9bb8f", 4)}
      ${tube("M112 184 Q116 196 126 200", "#d9bb8f", 4)}`,
    // Curved root grooves, a soil smudge and a few tiny root hairs
    markings: `
      <g stroke="#d4b384" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M66 92 Q56 124 64 156" />
        <path d="M134 92 Q144 124 136 156" />
        <path d="M84 166 Q100 172 116 166" />
      </g>
      <ellipse cx="128" cy="172" rx="10" ry="5" fill="#c9a87a" />
      <g stroke="#c9a878" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M58 100 Q64 108 62 118" />
        <path d="M142 100 Q136 108 138 118" />
      </g>`,
  },
  {
    id: "imp", name: "Imp", type: "mythical", shape: "round",
    body: "#d9534f",
    egg: { shell: "#fbe3df", spots: "#a8323a" },
    // Curved horns and pointy ears
    ears: `
      <path d="M66 84 Q52 64 60 42 Q68 54 72 54 Q70 66 84 74 Z" fill="#6b3b2e" stroke="ink" />
      <path d="M134 84 Q148 64 140 42 Q132 54 128 54 Q130 66 116 74 Z" fill="#6b3b2e" stroke="ink" />
      <path d="M42 116 Q22 108 12 94 Q30 94 46 102 Z" fill="#d9534f" stroke="ink" />
      <path d="M158 116 Q178 108 188 94 Q170 94 154 102 Z" fill="#d9534f" stroke="ink" />`,
    // Little bat wings and a tail with a heart on the end
    back: `
      <g class="flap-l flutter"><path d="${IMP_WING}" fill="#a8323a" stroke="ink" /></g>
      <g class="flap-r flutter"><path d="${mirrorPath(IMP_WING)}" fill="#a8323a" stroke="ink" /></g>
      <g class="swish">
        ${tube("M148 170 Q188 174 184 142", "#d9534f", 6)}
        <path d="M184 146 C172 138 172 124 180 122 C184 120 186 124 186 126 C188 120 196 120 196 128 C196 136 190 142 184 146 Z"
              fill="#a8323a" stroke="ink" />
      </g>`,
    // A little diamond on the forehead, freckles and a pink belly
    markings: `
      <path d="M100 74 l6 8 l-6 8 l-6 -8 Z" fill="#a8323a" />
      <g fill="#a8323a">
        <circle cx="50" cy="126" r="2.5" /><circle cx="56" cy="132" r="2.5" /><circle cx="48" cy="134" r="2.5" />
        <circle cx="150" cy="126" r="2.5" /><circle cx="144" cy="132" r="2.5" /><circle cx="152" cy="134" r="2.5" />
      </g>
      <ellipse cx="100" cy="164" rx="34" ry="22" fill="#f7b2a6" />`,
    face: `<polygon points="103,137 109,137 106,143" fill="#ffffff" />`,
  },
  {
    id: "kappa", name: "Kappa", type: "mythical", shape: "round",
    body: "#6fbf8f", noMouth: true,
    egg: { shell: "#e5f4ea", spots: "#7a6a3a" },
    // The famous water dish on its head (with a floating leaf), and a fringe of hair
    top: `
      <path d="M68 74 Q72 60 84 64 Q90 52 100 58 Q110 52 116 64 Q128 60 132 74" stroke="ink-color"
            stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M68 74 Q72 60 84 64 Q90 52 100 58 Q110 52 116 64 Q128 60 132 74" stroke="#2f6b4c"
            stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="100" cy="68" rx="24" ry="8" fill="#bfe3ff" stroke="ink" />
      <ellipse cx="94" cy="67" rx="7" ry="3" transform="rotate(-10 94 67)" fill="#8fd16a" />`,
    // A turtle shell with a pale rim
    back: `
      <ellipse cx="100" cy="132" rx="78" ry="62" fill="#7a6a3a" stroke="ink" />
      <path d="M24 126 Q22 150 34 170 M176 126 Q178 150 166 170" stroke="#a8935a" stroke-width="6" fill="none" stroke-linecap="round" />`,
    // A shell belly and webbed hands
    markings: `
      <ellipse cx="100" cy="162" rx="36" ry="24" fill="#f3e3a0" />
      <g stroke="#d6c27a" stroke-width="2.5" stroke-linecap="round">
        <line x1="100" y1="140" x2="100" y2="184" />
        <line x1="70" y1="160" x2="130" y2="160" />
      </g>
      <g fill="#4f9f6f">
        <ellipse cx="72" cy="150" rx="9" ry="6" />
        <circle cx="65" cy="145" r="3" /><circle cx="71" cy="143" r="3" /><circle cx="77" cy="144" r="3" />
        <ellipse cx="128" cy="150" rx="9" ry="6" />
        <circle cx="135" cy="145" r="3" /><circle cx="129" cy="143" r="3" /><circle cx="123" cy="144" r="3" />
      </g>`,
    face: `<path d="M91 121 L109 121 L100 133 Z" fill="#f2c14e" stroke="ink" />`,
  },

  // ===== NEW (2026-12-12): Six more mythical creatures =====
  // Fairy: pointy ears, a flower bun, and butterfly wings at Teen
  {
    id: "fairy", name: "Fairy", type: "mythical", shape: "pear",
    body: "#f6c8de",
    egg: { shell: "#fdeef6", spots: "#b48ae0" },
    ears: `
      <path d="M50 110 Q30 100 20 88 Q36 90 54 100 Z" fill="#f6c8de" stroke="ink" />
      <path d="M150 110 Q170 100 180 88 Q164 90 146 100 Z" fill="#f6c8de" stroke="ink" />`,
    top: `
      <circle cx="100" cy="58" r="13" fill="#9a6fd0" stroke="ink" />
      <g transform="translate(112 50)">
        <circle cx="0" cy="-5" r="4" fill="#ffffff" /><circle cx="5" cy="0" r="4" fill="#ffffff" />
        <circle cx="0" cy="5" r="4" fill="#ffffff" /><circle cx="-5" cy="0" r="4" fill="#ffffff" />
        <circle r="3" fill="#ffd84d" />
      </g>`,
    // CHANGED (2026-12-13): solid butterfly wings with spots (no see-through), that flutter
    back: `
      <g class="flap-l">
        <path d="${FAIRY_WING_TOP}" fill="#cdeeff" stroke="ink" />
        <path d="${FAIRY_WING_LOW}" fill="#e3d4ff" stroke="ink" />
        <circle cx="22" cy="94" r="5" fill="#ffffff" /><circle cx="34" cy="104" r="3" fill="#ffffff" />
      </g>
      <g class="flap-r">
        <path d="${mirrorPath(FAIRY_WING_TOP)}" fill="#cdeeff" stroke="ink" />
        <path d="${mirrorPath(FAIRY_WING_LOW)}" fill="#e3d4ff" stroke="ink" />
        <circle cx="178" cy="94" r="5" fill="#ffffff" /><circle cx="166" cy="104" r="3" fill="#ffffff" />
      </g>`,
    // A starry dress, and a little golden star on the forehead
    markings: `
      <path d="M62 150 Q100 136 138 150 Q144 172 130 184 L70 184 Q56 172 62 150 Z" fill="#b48ae0" />
      <circle cx="84" cy="164" r="2.5" fill="#ffffff" /><circle cx="104" cy="172" r="2.5" fill="#ffffff" /><circle cx="120" cy="160" r="2.5" fill="#ffffff" />
      <path d="M100 76 L102.5 82 L109 82.5 L104 86.5 L105.5 93 L100 89.5 L94.5 93 L96 86.5 L91 82.5 L97.5 82 Z" fill="#ffd84d" />`,
  },
  // Will-o'-Wisp: a floating flame with a flickering outer glow
  {
    id: "wisp", name: "Will-o'-Wisp", type: "mythical", shape: "drop", motion: "float",
    body: "#7fd3ff", noFeet: true, shinyHue: 200,
    egg: { shell: "#e4f6ff", spots: "#4fa3d1" },
    top: `
      <circle cx="70" cy="70" r="4" fill="#bfeaff" /><circle cx="134" cy="62" r="3" fill="#bfeaff" /><circle cx="150" cy="90" r="2.5" fill="#bfeaff" />`,
    // CHANGED (2026-12-13): a solid flickering flame around it (no see-through)
    back: `
      <g class="flicker">
        <path d="M100 30 C108 50 124 52 128 38 C136 62 176 98 182 146 C186 184 150 194 100 194 C50 194 14 184 18 146
                 C24 98 64 62 72 38 C76 52 92 50 100 30 Z" fill="#c8eeff" />
      </g>`,
    markings: `
      <ellipse cx="100" cy="154" rx="32" ry="24" fill="#e6f8ff" />`,
  },
  // Owlbear: a bear with an owl's face, beak, ear tufts and feathered arms
  {
    id: "owlbear", name: "Owlbear", type: "mythical", shape: "round", motion: "breathe",
    body: "#8a5a3a", noMouth: true,
    egg: { shell: "#efe2d2", spots: "#6b4226" },
    ears: `
      <circle cx="52" cy="82" r="17" fill="#8a5a3a" stroke="ink" /><circle cx="52" cy="82" r="8" fill="#c9a070" />
      <circle cx="148" cy="82" r="17" fill="#8a5a3a" stroke="ink" /><circle cx="148" cy="82" r="8" fill="#c9a070" />`,
    top: `
      <path d="M78 76 C72 68 70 60 72 54 C76 58 80 59 84 58 C84 64 88 68 92 72 Z" fill="#b07a52" stroke="ink" />
      <path d="M122 76 C128 68 130 60 128 54 C124 58 120 59 116 58 C116 64 112 68 108 72 Z" fill="#b07a52" stroke="ink" />`,
    // Feathered arms
    back: `
      <path d="${OWL_WING}" fill="#6b4226" stroke="ink" />
      <path d="${mirrorPath(OWL_WING)}" fill="#6b4226" stroke="ink" />`,
    // A heart-shaped owl face and feathery chest marks
    markings: `
      <path d="M100 94 C88 82 50 82 48 112 C46 136 76 144 100 138 C124 144 154 136 152 112 C150 82 112 82 100 94 Z" fill="#d9b48a" />
      <path d="M78 156 l8 8 l8 -8 M106 156 l8 8 l8 -8 M92 170 l8 8 l8 -8" stroke="#c9a070" stroke-width="3" fill="none" stroke-linecap="round" />`,
    face: `<path d="M92 120 L108 120 L100 134 Z" fill="#f2b33d" stroke="ink" />`,
  },
  // Mimic: a treasure chest with teeth, a gold lock and spilled coins
  {
    id: "mimic", name: "Mimic", type: "mythical", shape: "wide", motion: "squash",
    body: "#b5793f", noMouth: true,
    egg: { shell: "#f6e8d0", spots: "#e0b13a" },
    top: `<path d="M100 66 l8 8 l-8 8 l-8 -8 Z" fill="#e0475a" stroke="ink" />`,
    back: `
      <g fill="#f2c94c" stroke="ink">
        <ellipse cx="26" cy="182" rx="10" ry="5" /><ellipse cx="172" cy="184" rx="10" ry="5" /><ellipse cx="182" cy="176" rx="9" ry="4.5" />
      </g>
      <path d="M14 172 l5 6 l-5 6 l-5 -6 Z" fill="#7fd4f5" stroke="ink" />`,
    // Gold bands with rivets, a wooden lid line and a lock
    markings: `
      <rect x="44" y="72" width="12" height="114" fill="#e0b13a" />
      <rect x="144" y="72" width="12" height="114" fill="#e0b13a" />
      <g fill="#a87a20">
        <circle cx="50" cy="84" r="2.2" /><circle cx="50" cy="112" r="2.2" /><circle cx="50" cy="170" r="2.2" />
        <circle cx="150" cy="84" r="2.2" /><circle cx="150" cy="112" r="2.2" /><circle cx="150" cy="170" r="2.2" />
      </g>
      <path d="M30 98 Q100 90 170 98" stroke="#6b4226" stroke-width="4" fill="none" />
      <g stroke="#9a6532" stroke-width="2" stroke-linecap="round">
        <path d="M60 150 L88 150 M112 150 L140 150 M62 172 L88 172 M112 172 L138 172" />
      </g>
      <rect x="90" y="156" width="20" height="22" rx="4" fill="#e0b13a" stroke="#a87a20" stroke-width="2" />
      <circle cx="100" cy="165" r="3" fill="#6b4226" /><rect x="98.7" y="165" width="2.6" height="8" fill="#6b4226" />`,
    // A wide, toothy grin with a little tongue poking out
    face: `
      <path d="M70 128 Q100 152 130 128 Q100 138 70 128 Z" fill="#5a2a1e" stroke="ink" />
      <path d="M92 141 Q100 152 108 141 Q100 144 92 141 Z" fill="#ff8fa0" />
      <path d="M78 131 l4 7 l4 -6 M92 134 l4 7 l4 -7 M104 134 l4 7 l4 -7 M114 132 l4 6 l4 -7" fill="#ffffff" />`,
  },
  // Tanuki: a raccoon-dog with a mask, a magic leaf, a big drum belly and a ringed tail
  {
    id: "tanuki", name: "Tanuki", type: "mythical", shape: "round",
    body: "#9a7550", feet: "#4a3626",
    egg: { shell: "#f2e6d4", spots: "#4f9a3a" },
    ears: `
      <circle cx="56" cy="80" r="15" fill="#5a4230" stroke="ink" />
      <circle cx="144" cy="80" r="15" fill="#5a4230" stroke="ink" />
      <circle cx="56" cy="82" r="7" fill="#c9a070" />
      <circle cx="144" cy="82" r="7" fill="#c9a070" />`,
    top: `
      <g class="sway">
        <path d="M100 70 Q86 50 102 34 Q118 52 100 70 Z" fill="#6fbf5a" stroke="ink" />
        <path d="M100 68 Q100 52 102 38" stroke="#3f7a35" stroke-width="2" fill="none" />
      </g>`,
    // A big fluffy ringed tail
    back: `
      <g class="swish">
        ${tube("M146 166 Q186 168 184 130 Q182 110 194 100", "#9a7550", 20)}
        <g stroke="#4a3626" stroke-width="9" stroke-linecap="round">
          <line x1="170" y1="160" x2="174" y2="148" /><line x1="186" y1="134" x2="174" y2="130" /><line x1="190" y1="110" x2="180" y2="106" />
        </g>
      </g>`,
    // A raccoon mask across the eyes, a pale muzzle and a round drum belly
    markings: `
      <path d="M44 112 C48 96 70 96 84 104 Q100 112 116 104 C130 96 152 96 156 112 C152 128 132 130 116 122 Q100 116 84 122
               C68 130 48 128 44 112 Z" fill="#5a4230" />
      <ellipse cx="100" cy="130" rx="16" ry="10" fill="#eed9b8" />
      <ellipse cx="100" cy="166" rx="38" ry="22" fill="#eed9b8" />
      <path d="M86 160 Q100 154 114 160" stroke="#d9bf98" stroke-width="2.5" fill="none" stroke-linecap="round" />`,
    face: `<ellipse cx="100" cy="126" rx="6" ry="4.5" fill="#2a1e16" />`,
  },
  // Nessie: a lake monster with soft flippers, a ridge of fins, spots and humps in the water
  {
    id: "nessie", name: "Nessie", type: "mythical", shape: "wide",
    body: "#4f9a8a",
    egg: { shell: "#e2f2ee", spots: "#2f6b5e" },
    ears: `
      <path d="M80 76 Q86 60 92 72 Q98 56 104 72 Q110 58 116 72 Q120 64 124 78 Z" fill="#3f8676" stroke="ink" />
      <g class="flap-l slow"><path d="M38 122 C20 118 6 130 10 146 C18 144 28 144 38 140 Z" fill="#3f8676" stroke="ink" /></g>
      <g class="flap-r slow"><path d="M162 122 C180 118 194 130 190 146 C182 144 172 144 162 140 Z" fill="#3f8676" stroke="ink" /></g>`,
    top: `
      <circle cx="84" cy="70" r="6" fill="#3f8676" stroke="ink" />
      <circle cx="116" cy="70" r="6" fill="#3f8676" stroke="ink" />`,
    back: `
      <path d="M150 186 Q164 150 180 186 Z" fill="#4f9a8a" stroke="ink" />
      <path d="M170 186 Q184 160 198 186 Z" fill="#4f9a8a" stroke="ink" />
      <path d="M2 186 Q12 164 26 186 Z" fill="#4f9a8a" stroke="ink" />`,
    // CHANGED (2026-12-13): solid spots (no see-through), and a pale belly
    markings: `
      <ellipse cx="100" cy="162" rx="44" ry="22" fill="#bfe3c8" />
      <g fill="#3a7c6e">
        <circle cx="56" cy="104" r="5" /><circle cx="146" cy="100" r="6" /><circle cx="44" cy="142" r="4" /><circle cx="156" cy="140" r="4" />
        <circle cx="132" cy="88" r="3.5" />
      </g>`,
    face: `<circle cx="95" cy="124" r="2" fill="#1f4a40" /><circle cx="105" cy="124" r="2" fill="#1f4a40" />`,
  },

  // ===== NEW (2026-12-12): Seasonal creatures =====
  // Only hatchable during their season. "type" puts them in their own picker section.
  // CHANGED (2026-12-13): Blend 2.0 redesign for the seasonal and secret creatures too.
  {
    id: "reindeer", name: "Reindeer", type: "seasonal", season: "winter", shape: "round",
    body: "#a0673f", feet: "#5a3a22",
    egg: { shell: "#fde8e8", spots: "#2f8a4a" },
    ears: `
      <ellipse cx="48" cy="92" rx="16" ry="8" transform="rotate(-25 48 92)" fill="#a0673f" stroke="ink" />
      <g class="twitch"><ellipse cx="152" cy="92" rx="16" ry="8" transform="rotate(25 152 92)" fill="#a0673f" stroke="ink" /></g>`,
    // Branching antlers with soft rounded tips
    top: `
      ${tube("M80 72 Q74 50 60 34 M71 54 Q58 52 48 58 M66 44 Q60 36 60 26", "#c9a070", 5)}
      ${tube("M120 72 Q126 50 140 34 M129 54 Q142 52 152 58 M134 44 Q140 36 140 26", "#c9a070", 5)}`,
    back: `<circle cx="160" cy="168" r="10" fill="#fff4e6" stroke="ink" />`,
    // A cosy red scarf with a little gold bell, a pale muzzle and fawn spots
    markings: `
      <ellipse cx="100" cy="172" rx="34" ry="18" fill="#e8c9a0" />
      <ellipse cx="100" cy="130" rx="24" ry="15" fill="#e8c9a0" />
      <g fill="#c48a5c">
        <circle cx="52" cy="104" r="3.5" /><circle cx="44" cy="118" r="3" /><circle cx="148" cy="104" r="3.5" /><circle cx="156" cy="118" r="3" />
      </g>
      <path d="M28 146 Q100 168 172 146 L174 160 Q100 182 26 160 Z" fill="#d9473f" />
      <path d="M60 156 L66 170 M140 156 L134 170" stroke="#ffffff" stroke-width="4" />
      <circle cx="100" cy="174" r="7" fill="#f2c14e" stroke="#b88a1a" stroke-width="2" />
      <path d="M96 176 L104 176" stroke="#8a6410" stroke-width="2" stroke-linecap="round" />`,
    face: `
      <circle cx="100" cy="124" r="7.5" fill="#e8333a" stroke="ink" />
      <circle cx="97.5" cy="121.5" r="2.2" fill="#ffffff" />`,
  },
  {
    id: "lamb", name: "Lamb", type: "seasonal", season: "spring", shape: "round",
    body: "#fbf6ee", feet: "#5a4a4a", shinyTint: "#ffc6e0",
    egg: { shell: "#fff4f8", spots: "#ffb3d1" },
    ears: `
      <ellipse cx="44" cy="106" rx="17" ry="8" transform="rotate(20 44 106)" fill="#e8cdb6" stroke="ink" />
      <g class="twitch"><ellipse cx="156" cy="106" rx="17" ry="8" transform="rotate(-20 156 106)" fill="#e8cdb6" stroke="ink" /></g>`,
    top: [74, 87, 100, 113, 126].map((x, i) => `
      <circle cx="${x}" cy="${i % 2 ? 62 : 66}" r="6" fill="${i % 2 ? "#ffb3d1" : "#ff8fbf"}" stroke="ink-color" stroke-width="1.5" />
      <circle cx="${x}" cy="${i % 2 ? 62 : 66}" r="2" fill="#ffd84d" />`).join(""),
    back: `
      <circle cx="160" cy="160" r="13" fill="#fbf6ee" stroke="ink" />
      <circle cx="168" cy="152" r="7" fill="#fbf6ee" stroke="ink" />`,
    // A fluffy wool fringe, a soft face patch and wool curls all over
    markings: `
      ${[56, 76, 100, 124, 144].map(x => `<circle cx="${x}" cy="80" r="15" fill="#ffffff" />`).join("")}
      <ellipse cx="100" cy="124" rx="38" ry="30" fill="#f3dfcb" />
      <g stroke="#e3d6c2" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M50 150 q6 -8 12 0 q6 -8 12 0" />
        <path d="M126 150 q6 -8 12 0 q6 -8 12 0" />
        <path d="M40 120 q5 -7 10 0" />
        <path d="M150 120 q5 -7 10 0" />
        <path d="M86 176 q7 -8 14 0 q7 -8 14 0" />
        <path d="M58 166 q5 -7 10 0 M132 166 q5 -7 10 0" />
      </g>`,
  },
  {
    id: "crab", name: "Crab", type: "seasonal", season: "summer", shape: "wide",
    body: "#e8533f", feet: "#c43a2a",
    egg: { shell: "#fde2d6", spots: "#e8533f" },
    ears: `
      ${tube("M40 148 L14 140", "#e8533f", 4)}
      ${tube("M40 160 L14 164", "#e8533f", 4)}
      ${tube("M160 148 L186 140", "#e8533f", 4)}
      ${tube("M160 160 L186 164", "#e8533f", 4)}`,
    // Big rounded pincers that wave hello
    back: `
      <g class="flap-l slow">
        ${tube("M42 118 Q26 110 24 94", "#e8533f", 6)}
        <path d="${CRAB_CLAW}" fill="#e8533f" stroke="ink" />
      </g>
      <g class="flap-r slow">
        ${tube("M158 118 Q174 110 176 94", "#e8533f", 6)}
        <path d="${mirrorPath(CRAB_CLAW)}" fill="#e8533f" stroke="ink" />
      </g>`,
    // A sandy belly and shell spots
    markings: `
      <ellipse cx="100" cy="168" rx="44" ry="20" fill="#f7a48a" />
      <circle cx="58" cy="94" r="5" fill="#c43a2a" />
      <circle cx="142" cy="92" r="6" fill="#c43a2a" />
      <circle cx="100" cy="80" r="4" fill="#c43a2a" />`,
    top: `<polygon points="100,52 104,62 115,62 106,69 109,80 100,73 91,80 94,69 85,62 96,62"
                   fill="#ffcc66" stroke="ink-color" stroke-width="2" stroke-linejoin="round" />`,
  },
  {
    id: "pumpkin", name: "Pumpkin", type: "seasonal", season: "autumn", shape: "wide",
    body: "#f08a24", feet: "#7a4a2a",
    egg: { shell: "#fde3c4", spots: "#f08a24" },
    top: `
      <path d="M93 74 C92 62 94 52 102 46 L110 50 C104 56 104 64 107 74 Z" fill="#6b8e3a" stroke="ink" />
      <g class="sway" style="transform-origin: 0% 100%">
        <path d="M108 58 C112 44 128 40 138 48 C130 58 118 62 108 58 Z" fill="#7cc35b" stroke="ink" />
        <path d="M110 57 Q122 50 134 48" stroke="#5f9a43" stroke-width="2" fill="none" stroke-linecap="round" />
      </g>`,
    // Curly vine tendrils that sway
    back: `
      <g class="sway" style="transform-origin: 100% 100%">
        <path d="M36 110 Q14 96 22 78 Q32 66 40 80 Q44 90 34 90" stroke="#5f9a43" stroke-width="4" fill="none" stroke-linecap="round" />
        <ellipse cx="30" cy="100" rx="8" ry="5" transform="rotate(-30 30 100)" fill="#7cc35b" stroke="ink" />
      </g>
      <g class="sway" style="transform-origin: 0% 100%; animation-delay: -2s">
        <path d="M164 110 Q186 96 178 78 Q168 66 160 80 Q156 90 166 90" stroke="#5f9a43" stroke-width="4" fill="none" stroke-linecap="round" />
      </g>`,
    // Deeper pumpkin ribs
    markings: `
      <g stroke="#c96a12" stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M56 76 Q34 128 56 182" />
        <path d="M144 76 Q166 128 144 182" />
        <path d="M78 72 Q66 100 70 112 M122 72 Q134 100 130 112" />
        <path d="M72 150 Q74 170 82 184 M128 150 Q126 170 118 184" />
      </g>`,
  },

  // ===== Secret creatures =====
  // Unlocked by reaching a study streak. They glow to show they're special.
  {
    id: "moonmoth", name: "Moon Moth", type: "secret", unlockAt: 3, shape: "round",
    body: "#f3edc8", glow: "#fff3a6",
    egg: { shell: "#fdfbea", spots: "#b7e4d8" },
    // Feathery antennae
    ears: `
      ${tube("M88 70 Q80 44 66 32", "#8a7a5a", 3)}
      ${tube("M112 70 Q120 44 134 32", "#8a7a5a", 3)}
      <path d="M66 34 C54 30 50 20 56 12 C64 14 70 24 66 34 Z" fill="#c9b98a" stroke="ink" />
      <path d="M134 34 C146 30 150 20 144 12 C136 14 130 24 134 34 Z" fill="#c9b98a" stroke="ink" />`,
    // Big wings with crescent moons, and long luna-moth tails on the lower wings
    back: `
      <g class="flap-l slow">
        <path d="${MOTH_TAIL}" fill="#9fd3c7" stroke="ink" />
        <ellipse cx="38" cy="108" rx="36" ry="27" transform="rotate(-20 38 108)" fill="#b7e4d8" stroke="ink" />
        <path d="M18 90 A11 11 0 1 0 30 110 A8 8 0 1 1 18 90 Z" fill="#fffbe0" />
      </g>
      <g class="flap-r slow">
        <path d="${mirrorPath(MOTH_TAIL)}" fill="#9fd3c7" stroke="ink" />
        <ellipse cx="162" cy="108" rx="36" ry="27" transform="rotate(20 162 108)" fill="#b7e4d8" stroke="ink" />
        <path d="M182 90 A11 11 0 1 1 170 110 A8 8 0 1 0 182 90 Z" fill="#fffbe0" />
      </g>`,
    // A fluffy collar and a little crescent moon on the forehead
    markings: `
      <ellipse cx="100" cy="166" rx="40" ry="22" fill="#fffdf0" />
      <circle cx="64" cy="146" r="12" fill="#fffdf0" />
      <circle cx="82" cy="142" r="12" fill="#fffdf0" />
      <circle cx="100" cy="141" r="12" fill="#fffdf0" />
      <circle cx="118" cy="142" r="12" fill="#fffdf0" />
      <circle cx="136" cy="146" r="12" fill="#fffdf0" />
      <path d="M96 74 A10 10 0 1 0 108 92 A7.5 7.5 0 1 1 96 74 Z" fill="#b7e4d8" />`,
  },
  {
    id: "cloudwhale", name: "Cloud Whale", type: "secret", unlockAt: 7, shape: "wide", motion: "float",
    body: "#7fb8e8", glow: "#bfe3ff", noFeet: true,
    egg: { shell: "#eef7ff", spots: "#7fb8e8" },
    // It floats on its own little cloud, with rounded flippers and a two-lobed tail
    back: `
      <g fill="#ffffff" stroke="ink">
        <circle cx="34" cy="184" r="14" /><circle cx="62" cy="190" r="16" /><circle cx="100" cy="192" r="16" />
        <circle cx="138" cy="190" r="16" /><circle cx="166" cy="184" r="14" />
      </g>
      <path d="M40 150 C22 146 12 156 16 166 C26 166 36 162 44 158 Z" fill="#6aa3d6" stroke="ink" />
      <g class="swish">
        <path d="M154 150 Q174 146 182 126 Q186 112 198 108 Q196 124 188 132 Q200 136 198 152 Q184 148 176 152 Q170 160 156 160 Z"
              fill="#7fb8e8" stroke="ink" />
      </g>`,
    markings: `
      <ellipse cx="100" cy="172" rx="48" ry="22" fill="#e6f3ff" />
      <g stroke="#c4dcf2" stroke-width="2.5" stroke-linecap="round">
        <line x1="80" y1="158" x2="80" y2="182" />
        <line x1="100" y1="156" x2="100" y2="184" />
        <line x1="120" y1="158" x2="120" y2="182" />
      </g>
      <circle cx="62" cy="86" r="11" fill="#ffffff" />
      <circle cx="76" cy="80" r="13" fill="#ffffff" />
      <circle cx="90" cy="84" r="9" fill="#ffffff" />
      <circle cx="134" cy="84" r="8" fill="#ffffff" />
      <circle cx="144" cy="88" r="9" fill="#ffffff" />`,
    top: `
      <g class="sway">
        ${tube("M100 70 L100 52", "#bfe3ff", 4)}
        <circle cx="90" cy="46" r="6" fill="#bfe3ff" stroke="ink" />
        <circle cx="100" cy="40" r="6" fill="#bfe3ff" stroke="ink" />
        <circle cx="110" cy="46" r="6" fill="#bfe3ff" stroke="ink" />
      </g>`,
  },
  {
    id: "mossgolem", name: "Moss Golem", type: "secret", unlockAt: 14, shape: "wide", motion: "breathe",
    body: "#9aa3ad", glow: "#7ff0d0", shinyTint: "#d6b8ff",
    egg: { shell: "#e9ecef", spots: "#7cb35b" },
    ears: `
      <circle cx="36" cy="142" r="17" fill="#8a929b" stroke="ink" />
      <circle cx="164" cy="142" r="17" fill="#8a929b" stroke="ink" />
      <path d="M24 134 Q36 126 48 134 Q40 130 36 132 Q30 130 24 134 Z" fill="#7cb35b" />`,
    back: `
      <circle cx="26" cy="96" r="8" fill="#8a929b" stroke="ink" />
      <circle cx="174" cy="96" r="8" fill="#8a929b" stroke="ink" />
      <circle cx="18" cy="72" r="5" fill="#7ff0d0" />
      <circle cx="182" cy="72" r="5" fill="#7ff0d0" />`,
    // A mossy cap, stone cracks and a glowing rune
    markings: `
      <path d="M28 96 C40 68 78 62 100 70 C124 62 160 68 172 96 C150 86 128 92 112 88 C96 96 80 86 64 92 C52 96 40 92 28 96 Z"
            fill="#7cb35b" />
      <g fill="#9ccf72"><circle cx="70" cy="80" r="4" /><circle cx="128" cy="78" r="5" /><circle cx="150" cy="88" r="3" /></g>
      <g stroke="#7d858e" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M44 150 l10 6 l-4 10" />
        <path d="M156 146 l-8 8 l6 8" />
        <path d="M60 110 l6 4 l-2 6" />
      </g>
      <g stroke="#5fe0c0" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M100 148 L110 160 L100 172 L90 160 Z" />
        <circle cx="100" cy="160" r="2" />
      </g>`,
    // A little sprout and a tiny spotted mushroom growing on its head
    top: `
      <g class="sway">
        ${tube("M100 72 Q100 58 106 50", "#5f9a43", 3)}
        <ellipse cx="112" cy="48" rx="9" ry="5" transform="rotate(-25 112 48)" fill="#8fd16a" stroke="ink" />
        <ellipse cx="96" cy="56" rx="7" ry="4" transform="rotate(30 96 56)" fill="#8fd16a" stroke="ink" />
      </g>
      <rect x="70" y="66" width="6" height="10" rx="2" fill="#f6ead8" stroke="ink-color" stroke-width="1.5" />
      <path d="M62 68 Q73 52 84 68 Z" fill="#e0475a" stroke="ink-color" stroke-width="1.5" />
      <circle cx="69" cy="63" r="1.8" fill="#ffffff" /><circle cx="77" cy="62" r="1.5" fill="#ffffff" />`,
  },
  {
    id: "galaxycat", name: "Galaxy Cat", type: "secret", unlockAt: 30, shape: "round",
    body: "#3b3f7a", glow: "#b9a7ff",
    egg: { shell: "#d9d4ff", spots: "#3b3f7a" },
    ears: `
      <path d="M46 106 C40 82 42 58 50 42 C64 50 80 62 92 74 Z" fill="#3b3f7a" stroke="ink" />
      <path d="M57 92 C54 77 55 64 58 56 C66 62 74 68 80 74 Z" fill="#b9a7ff" />
      <g class="twitch">
        <path d="M154 106 C160 82 158 58 150 42 C136 50 120 62 108 74 Z" fill="#3b3f7a" stroke="ink" />
        <path d="M143 92 C146 77 145 64 142 56 C134 62 126 68 120 74 Z" fill="#b9a7ff" />
      </g>`,
    // A comet tail: a star on the end and a trail of stardust
    back: `
      <g class="swish">
        ${tube("M146 168 Q190 170 186 128 Q183 106 196 98", "#3b3f7a", 10)}
        <g fill="#ffe08a"><circle cx="176" cy="158" r="2" /><circle cx="186" cy="138" r="1.6" /><circle cx="184" cy="116" r="2" /></g>
        <polygon points="190,84 194,94 204,96 196,102 198,112 190,106 182,112 184,102 176,96 186,94"
                 fill="#ffe08a" stroke="ink" />
      </g>`,
    // CHANGED (2026-12-13): solid nebula colours (no see-through), stars and a crescent moon
    markings: `
      <ellipse cx="114" cy="92" rx="28" ry="12" transform="rotate(-15 114 92)" fill="#5a4fa8" />
      <ellipse cx="70" cy="168" rx="26" ry="10" transform="rotate(10 70 168)" fill="#544b9e" />
      <circle cx="76" cy="112" r="16" fill="#6d72c0" />
      <circle cx="124" cy="112" r="16" fill="#6d72c0" />
      <ellipse cx="100" cy="134" rx="18" ry="11" fill="#6d72c0" />
      <path d="M96 74 A11 11 0 1 0 108 94 A8 8 0 1 1 96 74 Z" fill="#ffe08a" />
      <g fill="#ffffff">
        <circle cx="52" cy="100" r="2.5" />
        <circle cx="146" cy="128" r="2" />
        <circle cx="132" cy="162" r="2.5" />
        <circle cx="60" cy="146" r="1.8" />
        <circle cx="150" cy="104" r="1.5" />
        <circle cx="96" cy="170" r="1.8" />
      </g>`,
    face: `<path d="M95 128 L105 128 L100 134 Z" fill="#ffb3d9" />`,
  },
];

// Finds a species by its id, e.g. findSpecies("fox").
function findSpecies(id) {
  return SPECIES.find(function (s) { return s.id === id; });
}
