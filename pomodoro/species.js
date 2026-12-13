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

const FOX_TAIL = "M140 168 C178 172 194 138 186 106 C182 90 168 82 160 92 C170 112 164 138 136 150 Z";
const FOX_TIP = "M186 106 C182 90 168 82 160 92 C165 100 168 110 168 118 C176 114 182 110 186 106 Z";
const FOX_MASK = "M48 130 C64 116 86 120 100 134 C114 120 136 116 152 130 C152 164 128 180 100 180 C72 180 48 164 48 130 Z";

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
  {
    id: "fox", name: "Fox", type: "real", shape: "round",
    body: "#e0662f",
    egg: { shell: "#ffe6cf", spots: "#e0662f" },
    ears: `
      <polygon points="50,100 52,34 100,72" fill="#e0662f" stroke="ink" />
      <polygon points="150,100 148,34 100,72" fill="#e0662f" stroke="ink" />
      <polygon points="62,86 61,54 84,72" fill="#ffb08a" />
      <polygon points="138,86 139,54 116,72" fill="#ffb08a" />`,
    back: `
      <g class="swish">
        <path d="${FOX_TAIL}" fill="#e0662f" />
        <path d="${FOX_TIP}" fill="#fff4e6" />
        <path d="${FOX_TAIL}" fill="none" stroke="ink" />
      </g>`,
    markings: `<path d="${FOX_MASK}" fill="#fff4e6" />`,
    face: `<path d="M94 125 Q100 121 106 125 Q100 132 94 125 Z" fill="#3d2a1e" />`,
  },
  {
    id: "cat", name: "Cat", type: "real", shape: "round",
    body: "#a49c98", shinyTint: "#ffb3d9",
    egg: { shell: "#f1ece8", spots: "#847a76" },
    ears: `
      <polygon points="48,104 50,44 92,74" fill="#a49c98" stroke="ink" />
      <polygon points="152,104 150,44 108,74" fill="#a49c98" stroke="ink" />
      <polygon points="60,90 59,60 80,76" fill="#ffb3b3" />
      <polygon points="140,90 141,60 120,76" fill="#ffb3b3" />`,
    back: `<g class="swish">${tube("M146 168 Q190 170 186 128 Q183 106 198 98", "#a49c98", 10)}</g>`,
    markings: `
      <ellipse cx="100" cy="162" rx="34" ry="24" fill="#f6f0ea" />
      <g stroke="#847a76" stroke-width="6" stroke-linecap="round">
        <line x1="100" y1="70" x2="100" y2="86" />
        <line x1="86" y1="72" x2="89" y2="84" />
        <line x1="114" y1="72" x2="111" y2="84" />
        <line x1="34" y1="128" x2="50" y2="131" />
        <line x1="34" y1="142" x2="49" y2="143" />
        <line x1="166" y1="128" x2="150" y2="131" />
        <line x1="166" y1="142" x2="151" y2="143" />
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
    body: "#efe0cf",
    egg: { shell: "#fdf3e8", spots: "#ffc4cf" },
    ears: `
      <ellipse cx="80" cy="40" rx="14" ry="36" transform="rotate(-10 80 40)" fill="#efe0cf" stroke="ink" />
      <ellipse cx="120" cy="40" rx="14" ry="36" transform="rotate(10 120 40)" fill="#efe0cf" stroke="ink" />
      <ellipse cx="80" cy="44" rx="7" ry="26" transform="rotate(-10 80 44)" fill="#ffc4cf" />
      <ellipse cx="120" cy="44" rx="7" ry="26" transform="rotate(10 120 44)" fill="#ffc4cf" />`,
    back: `<circle cx="158" cy="168" r="15" fill="#fffaf4" stroke="ink" />`,
    markings: `<ellipse cx="100" cy="158" rx="32" ry="26" fill="#fffaf4" />`,
    face: `<ellipse cx="100" cy="124" rx="5" ry="3.5" fill="#ff9ea8" />`,
  },
  {
    id: "bear", name: "Bear", type: "real", shape: "wide",
    body: "#9a6845",
    egg: { shell: "#f3e3d2", spots: "#9a6845" },
    ears: `
      <circle cx="54" cy="84" r="19" fill="#9a6845" stroke="ink" />
      <circle cx="146" cy="84" r="19" fill="#9a6845" stroke="ink" />
      <circle cx="54" cy="84" r="9" fill="#e3c09c" />
      <circle cx="146" cy="84" r="9" fill="#e3c09c" />`,
    back: `<circle cx="160" cy="172" r="12" fill="#9a6845" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="132" rx="22" ry="15" fill="#e3c09c" />
      <ellipse cx="100" cy="170" rx="36" ry="20" fill="#e3c09c" />`,
    face: `<ellipse cx="100" cy="125" rx="7" ry="5" fill="#3d2a1e" />`,
  },
  {
    id: "owl", name: "Owl", type: "real", shape: "tall",
    body: "#8a6a52", feet: "#f2a93b", noMouth: true,
    egg: { shell: "#f3e6d6", spots: "#8a6a52" },
    ears: `
      <polygon points="50,96 50,44 86,72" fill="#8a6a52" stroke="ink" />
      <polygon points="150,96 150,44 114,72" fill="#8a6a52" stroke="ink" />`,
    back: `
      <ellipse cx="40" cy="138" rx="16" ry="34" transform="rotate(18 40 138)" fill="#6b503d" stroke="ink" />
      <ellipse cx="160" cy="138" rx="16" ry="34" transform="rotate(-18 160 138)" fill="#6b503d" stroke="ink" />`,
    markings: `
      <circle cx="76" cy="112" r="19" fill="#fff4e6" />
      <circle cx="124" cy="112" r="19" fill="#fff4e6" />
      <ellipse cx="100" cy="162" rx="32" ry="24" fill="#efdcc3" />
      <g stroke="#b89a7e" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M84 152 l5 5 l5 -5" />
        <path d="M106 152 l5 5 l5 -5" />
        <path d="M95 166 l5 5 l5 -5" />
      </g>`,
    face: `<path d="M93 123 L107 123 L100 135 Z" fill="#f2a93b" stroke="ink" />`,
  },
  {
    id: "penguin", name: "Penguin", type: "real", shape: "pear",
    body: "#3f4a5e", feet: "#f2a93b", noMouth: true, shinyTint: "#9cc8ff",
    egg: { shell: "#e9edf3", spots: "#3f4a5e" },
    ears: `
      <ellipse cx="42" cy="144" rx="12" ry="28" transform="rotate(25 42 144)" fill="#3f4a5e" stroke="ink" />
      <ellipse cx="158" cy="144" rx="12" ry="28" transform="rotate(-25 158 144)" fill="#3f4a5e" stroke="ink" />`,
    back: `<polygon points="136,174 172,186 150,160" fill="#3f4a5e" stroke="ink" />`,
    markings: `
      <path d="M56 112 C56 86 84 84 100 98 C116 84 144 86 144 112 C150 150 128 182 100 182 C72 182 50 150 56 112 Z"
            fill="#fffaf4" />`,
    face: `<path d="M92 122 L108 122 L100 132 Z" fill="#f2a93b" stroke="ink" />`,
  },
  // NEW (2026-12-12): Hedgehog. Its spikes grow in at the Kid stage.
  {
    id: "hedgehog", name: "Hedgehog", type: "real", shape: "round",
    body: "#e2c39a", feet: "#8a5a3a",
    egg: { shell: "#f6ead8", spots: "#7a5232" },
    ears: `
      <polygon points="${spikeRing(100, 132, 60, 86, 196, 344, 9)}" fill="#7a5232" stroke="ink" stroke-linejoin="round" />
      <circle cx="60" cy="84" r="10" fill="#e2c39a" stroke="ink" />
      <circle cx="140" cy="84" r="10" fill="#e2c39a" stroke="ink" />`,
    back: `<polygon points="${spikeRing(100, 140, 62, 84, 150, 200, 3)} ${spikeRing(100, 140, 62, 84, 340, 390, 3)}"
              fill="#6b4428" stroke="ink" stroke-linejoin="round" />`,
    markings: `<ellipse cx="100" cy="160" rx="38" ry="24" fill="#f7e6cc" />`,
    face: `<ellipse cx="100" cy="125" rx="7" ry="5" fill="#3d2a1e" />`,
  },
  // NEW (2026-12-12): Frog. Eye bumps on top, a pale belly and folded back legs.
  {
    id: "frog", name: "Frog", type: "real", shape: "wide",
    body: "#6fbf5a",
    egg: { shell: "#e8f6dc", spots: "#4f9a3a" },
    ears: `
      <circle cx="66" cy="80" r="20" fill="#6fbf5a" stroke="ink" />
      <circle cx="134" cy="80" r="20" fill="#6fbf5a" stroke="ink" />`,
    back: `
      <ellipse cx="38" cy="172" rx="22" ry="12" transform="rotate(-15 38 172)" fill="#5aa848" stroke="ink" />
      <ellipse cx="162" cy="172" rx="22" ry="12" transform="rotate(15 162 172)" fill="#5aa848" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="160" rx="44" ry="24" fill="#dcf2b8" />
      <g fill="#4f9a3a" opacity="0.6">
        <circle cx="48" cy="134" r="6" /><circle cx="152" cy="134" r="6" /><circle cx="58" cy="152" r="4" /><circle cx="142" cy="152" r="4" />
      </g>`,
    face: `<circle cx="95" cy="124" r="2" fill="#2f5a22" /><circle cx="105" cy="124" r="2" fill="#2f5a22" />`,
  },

  // ===== Mythical creatures =====
  {
    id: "dragon", name: "Dragon", type: "mythical", shape: "wide",
    body: "#5fa86b",
    egg: { shell: "#e3f1e0", spots: "#3f8150" },
    ears: `
      <path d="M66 86 Q50 60 56 36 Q70 58 86 76 Z" fill="#f3e3a0" stroke="ink" />
      <path d="M134 86 Q150 60 144 36 Q130 58 114 76 Z" fill="#f3e3a0" stroke="ink" />`,
    back: `
      <polygon points="46,116 4,78 16,112 2,132 22,130 14,154 44,146" fill="#3f8150" stroke="ink" />
      <polygon points="154,116 196,78 184,112 198,132 178,130 186,154 156,146" fill="#3f8150" stroke="ink" />
      <g class="swish">
        ${tube("M146 170 Q186 176 188 140", "#5fa86b", 11)}
        <polygon points="180,142 198,122 196,150" fill="#3f8150" stroke="ink" />
      </g>`,
    markings: `
      <circle cx="46" cy="124" r="5" fill="#4c9159" />
      <circle cx="154" cy="124" r="5" fill="#4c9159" />
      <circle cx="40" cy="138" r="3.5" fill="#4c9159" />
      <circle cx="160" cy="138" r="3.5" fill="#4c9159" />
      <ellipse cx="100" cy="162" rx="34" ry="26" fill="#f3e3a0" />
      <g stroke="#d6c27a" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M72 154 Q100 160 128 154" />
        <path d="M76 168 Q100 174 124 168" />
      </g>`,
    face: `
      <circle cx="95" cy="124" r="2.2" fill="#2f6b3c" />
      <circle cx="105" cy="124" r="2.2" fill="#2f6b3c" />`,
  },
  {
    id: "unicorn", name: "Unicorn", type: "mythical", shape: "tall",
    body: "#e6d8f5",
    egg: { shell: "#f6effc", spots: "#ff9ec7" },
    ears: `
      <circle cx="66" cy="70" r="16" fill="#ff9ec7" stroke="ink" />
      <circle cx="48" cy="88" r="15" fill="#9ad0ff" stroke="ink" />
      <circle cx="38" cy="110" r="14" fill="#ffe08a" stroke="ink" />
      <polygon points="60,90 58,52 92,74" fill="#e6d8f5" stroke="ink" />
      <polygon points="140,90 142,52 108,74" fill="#e6d8f5" stroke="ink" />
      <polygon points="66,82 65,62 82,74" fill="#ffc4dc" />
      <polygon points="134,82 135,62 118,74" fill="#ffc4dc" />`,
    back: `
      <g class="swish">
        <circle cx="162" cy="166" r="13" fill="#ff9ec7" stroke="ink" />
        <circle cx="176" cy="151" r="12" fill="#9ad0ff" stroke="ink" />
        <circle cx="184" cy="133" r="11" fill="#ffe08a" stroke="ink" />
      </g>`,
    markings: `<ellipse cx="100" cy="148" rx="36" ry="28" fill="#fffaf4" />`,
    top: `
      <circle cx="86" cy="70" r="12" fill="#ff9ec7" stroke="ink" />
      <polygon points="90,74 100,18 110,74" fill="#f6c955" stroke="ink" />
      <g stroke="#c9952a" stroke-width="2.5" stroke-linecap="round">
        <line x1="93" y1="60" x2="107" y2="54" />
        <line x1="96" y1="44" x2="104" y2="40" />
      </g>`,
  },
  {
    id: "phoenix", name: "Phoenix", type: "mythical", shape: "round",
    body: "#e8553d", feet: "#f2c14e", noMouth: true,
    egg: { shell: "#ffe9c2", spots: "#e8553d" },
    back: `
      <path d="M46 142 Q0 130 6 84 Q24 106 52 104 Z" fill="#f28a3b" stroke="ink" />
      <path d="M154 142 Q200 130 194 84 Q176 106 148 104 Z" fill="#f28a3b" stroke="ink" />
      <g class="swish">
        <path d="M124 176 Q156 200 192 186 Q160 182 144 166 Z" fill="#f8c15c" stroke="ink" />
      </g>`,
    markings: `
      <path d="M100 136 C122 136 134 152 132 168 C130 180 116 184 100 184 C84 184 70 180 68 168 C66 152 78 136 100 136 Z"
            fill="#f8c15c" />
      <path d="M100 148 Q92 160 100 172 Q108 160 100 148 Z" fill="#fff0c2" />`,
    top: `
      <path d="M90 74 Q70 58 76 34 Q92 54 96 72 Z" fill="#f28a3b" stroke="ink" />
      <path d="M110 74 Q130 58 124 34 Q108 54 104 72 Z" fill="#f28a3b" stroke="ink" />
      <path d="M100 72 Q84 46 100 18 Q116 46 100 72 Z" fill="#f8c15c" stroke="ink" />`,
    face: `<path d="M93 121 L107 121 L100 132 Z" fill="#f2c14e" stroke="ink" />`,
  },
  {
    id: "spiritfox", name: "Spirit Fox", type: "mythical", shape: "round",
    body: "#c7b6ee",
    egg: { shell: "#efeafc", spots: "#7fd4f5" },
    ears: `
      <polygon points="50,100 52,34 100,72" fill="#c7b6ee" stroke="ink" />
      <polygon points="150,100 148,34 100,72" fill="#c7b6ee" stroke="ink" />
      <polygon points="62,86 61,54 84,72" fill="#7fd4f5" />
      <polygon points="138,86 139,54 116,72" fill="#7fd4f5" />`,
    back: `
      <g class="swish">
        <ellipse cx="170" cy="156" rx="14" ry="36" transform="rotate(80 170 156)" fill="#c7b6ee" stroke="ink" />
        <circle cx="198" cy="151" r="8" fill="#7fd4f5" />
        <ellipse cx="172" cy="140" rx="14" ry="38" transform="rotate(50 172 140)" fill="#c7b6ee" stroke="ink" />
        <circle cx="195" cy="119" r="8" fill="#7fd4f5" />
        <ellipse cx="164" cy="128" rx="14" ry="38" transform="rotate(20 164 128)" fill="#c7b6ee" stroke="ink" />
        <circle cx="175" cy="97" r="8" fill="#7fd4f5" />
      </g>`,
    markings: `
      <path d="${FOX_MASK}" fill="#fffaf4" />
      <path d="M100 74 Q92 86 100 98 Q108 86 100 74 Z" fill="#7fd4f5" />`,
    face: `<path d="M94 125 Q100 121 106 125 Q100 132 94 125 Z" fill="#6a5a94" />`,
  },
  {
    id: "kraken", name: "Kraken", type: "mythical", shape: "wide",
    body: "#6f7fd6",
    egg: { shell: "#e4e8fb", spots: "#6f7fd6" },
    ears: `
      <ellipse cx="42" cy="100" rx="13" ry="24" transform="rotate(-45 42 100)" fill="#5566c0" stroke="ink" />
      <ellipse cx="158" cy="100" rx="13" ry="24" transform="rotate(45 158 100)" fill="#5566c0" stroke="ink" />`,
    back: `
      ${tube("M50 158 Q16 172 30 196", "#6f7fd6", 11)}
      ${tube("M150 158 Q184 172 170 196", "#6f7fd6", 11)}
      ${tube("M38 136 Q6 132 8 108", "#6f7fd6", 10)}
      ${tube("M162 136 Q194 132 192 108", "#6f7fd6", 10)}`,
    markings: `
      <circle cx="80" cy="84" r="6" fill="#8e9be3" />
      <circle cx="118" cy="80" r="8" fill="#8e9be3" />
      <circle cx="140" cy="96" r="4" fill="#8e9be3" />
      <ellipse cx="100" cy="166" rx="36" ry="20" fill="#c3cbf7" />`,
  },
  {
    id: "jackalope", name: "Jackalope", type: "mythical", shape: "tall",
    body: "#b98b62",
    egg: { shell: "#f5ebde", spots: "#8a6440" },
    ears: `
      <ellipse cx="70" cy="48" rx="13" ry="32" transform="rotate(-25 70 48)" fill="#b98b62" stroke="ink" />
      <ellipse cx="130" cy="48" rx="13" ry="32" transform="rotate(25 130 48)" fill="#b98b62" stroke="ink" />
      <ellipse cx="70" cy="50" rx="6" ry="23" transform="rotate(-25 70 50)" fill="#ffb3a7" />
      <ellipse cx="130" cy="50" rx="6" ry="23" transform="rotate(25 130 50)" fill="#ffb3a7" />`,
    back: `
      ${tube("M90 64 L84 22 M86 40 L70 32 M85 30 L94 18", "#ead3b0", 5)}
      ${tube("M110 64 L116 22 M114 40 L130 32 M115 30 L106 18", "#ead3b0", 5)}
      <circle cx="158" cy="168" r="14" fill="#fffaf4" stroke="ink" />`,
    markings: `<ellipse cx="100" cy="158" rx="32" ry="26" fill="#f3e3cc" />`,
    face: `<ellipse cx="100" cy="124" rx="5" ry="3.5" fill="#ff8f80" />`,
  },

  {
    id: "griffin", name: "Griffin", type: "mythical", shape: "round",
    body: "#d9a85b", noMouth: true,
    egg: { shell: "#fbf0dc", spots: "#b9853f" },
    ears: `
      <polygon points="54,94 48,50 84,74" fill="#fff4e6" stroke="ink" />
      <polygon points="146,94 152,50 116,74" fill="#fff4e6" stroke="ink" />`,
    back: `
      <path d="M48 122 Q0 98 8 54 Q22 70 32 68 Q28 84 42 86 Q38 100 56 102 Z" fill="#b9853f" stroke="ink" />
      <path d="M152 122 Q200 98 192 54 Q178 70 168 68 Q172 84 158 86 Q162 100 144 102 Z" fill="#b9853f" stroke="ink" />
      <g class="swish">
        ${tube("M146 170 Q188 178 186 142", "#d9a85b", 7)}
        <circle cx="187" cy="136" r="10" fill="#8a5a2b" stroke="ink" />
      </g>`,
    markings: `
      <ellipse cx="100" cy="166" rx="36" ry="22" fill="#efd2a0" />
      <path d="M30 142 C30 100 56 64 100 64 C144 64 170 100 170 142 C150 128 128 132 100 142 C72 132 50 128 30 142 Z"
            fill="#fff4e6" />`,
    face: `<path d="M91 120 L109 120 Q109 133 100 138 Q95 131 91 120 Z" fill="#f2a93b" stroke="ink" />`,
  },
  {
    id: "yeti", name: "Yeti", type: "mythical", shape: "wide",
    body: "#e8f0f6", feet: "#9fb6c8", shinyTint: "#ffd1a8",
    egg: { shell: "#f4f8fb", spots: "#9fb6c8" },
    ears: `
      <path d="M62 86 Q52 64 62 50 Q68 68 78 76 Z" fill="#c9b8a0" stroke="ink" />
      <path d="M138 86 Q148 64 138 50 Q132 68 122 76 Z" fill="#c9b8a0" stroke="ink" />`,
    back: `
      <polygon points="32,112 12,120 28,130 8,140 28,148 12,160 34,164" fill="#e8f0f6" stroke="ink" />
      <polygon points="168,112 188,120 172,130 192,140 172,148 188,160 166,164" fill="#e8f0f6" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="124" rx="42" ry="30" fill="#9fb6c8" />
      <g stroke="#c4d4e0" stroke-width="3" stroke-linecap="round">
        <line x1="84" y1="74" x2="88" y2="86" />
        <line x1="100" y1="72" x2="100" y2="86" />
        <line x1="116" y1="74" x2="112" y2="86" />
        <line x1="50" y1="164" x2="58" y2="172" />
        <line x1="150" y1="164" x2="142" y2="172" />
      </g>`,
  },
  {
    id: "ghost", name: "Ghost", type: "mythical", shape: "ghost",
    body: "#eef0ff", noFeet: true, shinyTint: "#b8f5d0",
    egg: { shell: "#f7f8ff", spots: "#c9cff5" },
    top: `<path d="M100 60 Q112 46 104 34 Q122 42 114 62 Z" fill="#eef0ff" stroke="ink" />`,
    back: `
      <ellipse cx="36" cy="128" rx="10" ry="20" transform="rotate(-40 36 128)" fill="#eef0ff" stroke="ink" />
      <ellipse cx="164" cy="128" rx="10" ry="20" transform="rotate(40 164 128)" fill="#eef0ff" stroke="ink" />`,
    markings: `<ellipse cx="100" cy="176" rx="70" ry="16" fill="#dde1fb" />`,
  },
  {
    id: "slime", name: "Slime", type: "mythical", shape: "drop",
    body: "#7ddc8a", noFeet: true,
    egg: { shell: "#e8f9ea", spots: "#7ddc8a" },
    ears: `
      ${tube("M82 84 Q74 72 68 64", "#7ddc8a", 6)}
      ${tube("M118 84 Q126 72 132 64", "#7ddc8a", 6)}
      <circle cx="66" cy="60" r="9" fill="#7ddc8a" stroke="ink" />
      <circle cx="134" cy="60" r="9" fill="#7ddc8a" stroke="ink" />`,
    back: `<ellipse cx="100" cy="184" rx="78" ry="11" fill="#7ddc8a" stroke="ink" />`,
    markings: `
      <circle cx="62" cy="152" r="7" fill="#b6f0be" />
      <circle cx="134" cy="162" r="9" fill="#b6f0be" />
      <circle cx="122" cy="88" r="4" fill="#b6f0be" />
      <circle cx="110" cy="172" r="4" fill="#b6f0be" />`,
  },
  {
    id: "thunderbird", name: "Thunderbird", type: "mythical", shape: "round",
    body: "#3d5a9e", feet: "#f2c14e", noMouth: true,
    egg: { shell: "#e3e9f7", spots: "#ffd84d" },
    back: `
      <polygon points="46,136 2,110 20,104 0,84 24,86 14,62 52,100" fill="#2c4380" stroke="ink" />
      <polygon points="154,136 198,110 180,104 200,84 176,86 186,62 148,100" fill="#2c4380" stroke="ink" />
      <polygon points="130,176 172,198 162,180 186,182 150,162" fill="#2c4380" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="164" rx="34" ry="22" fill="#9fb8f0" />
      <polygon points="104,144 92,162 101,162 96,180 112,158 103,158 108,144" fill="#ffd84d" />`,
    top: `<polygon points="95,72 104,46 97,48 108,22 113,46 106,44 108,72" fill="#ffd84d" stroke="ink" />`,
    face: `<path d="M92 121 L108 121 L100 132 Z" fill="#f2c14e" stroke="ink" />`,
  },
  {
    id: "mandrake", name: "Mandrake", type: "mythical", shape: "pear",
    body: "#e8cfa8",
    egg: { shell: "#f8efe1", spots: "#7cc35b" },
    top: `
      ${tube("M100 64 L100 40", "#5f9a43", 4)}
      <ellipse cx="86" cy="36" rx="14" ry="7" transform="rotate(-30 86 36)" fill="#7cc35b" stroke="ink" />
      <ellipse cx="114" cy="36" rx="14" ry="7" transform="rotate(30 114 36)" fill="#7cc35b" stroke="ink" />
      <ellipse cx="100" cy="24" rx="7" ry="13" fill="#8fd16a" stroke="ink" />`,
    back: `
      ${tube("M48 138 Q28 148 24 170", "#d9bb8f", 6)}
      ${tube("M152 138 Q172 148 176 170", "#d9bb8f", 6)}
      ${tube("M88 184 Q84 196 74 200", "#d9bb8f", 4)}
      ${tube("M112 184 Q116 196 126 200", "#d9bb8f", 4)}`,
    markings: `
      <g stroke="#c9a878" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M58 100 Q64 108 62 118" />
        <path d="M142 100 Q136 108 138 118" />
        <path d="M70 158 Q78 166 76 176" />
        <path d="M130 158 Q122 166 124 176" />
      </g>`,
  },
  {
    id: "imp", name: "Imp", type: "mythical", shape: "round",
    body: "#d9534f",
    egg: { shell: "#fbe3df", spots: "#a8323a" },
    ears: `
      <path d="M66 84 Q54 62 62 44 Q72 62 84 74 Z" fill="#6b3b2e" stroke="ink" />
      <path d="M134 84 Q146 62 138 44 Q128 62 116 74 Z" fill="#6b3b2e" stroke="ink" />
      <polygon points="40,114 14,98 42,100" fill="#d9534f" stroke="ink" />
      <polygon points="160,114 186,98 158,100" fill="#d9534f" stroke="ink" />`,
    back: `
      <path d="M48 114 Q20 80 4 96 Q14 104 8 114 Q20 112 20 124 Q32 118 44 132 Z" fill="#a8323a" stroke="ink" />
      <path d="M152 114 Q180 80 196 96 Q186 104 192 114 Q180 112 180 124 Q168 118 156 132 Z" fill="#a8323a" stroke="ink" />
      <g class="swish">
        ${tube("M148 170 Q188 174 182 140", "#d9534f", 6)}
        <polygon points="175,142 182,124 192,140" fill="#d9534f" stroke="ink" />
      </g>`,
    markings: `<ellipse cx="100" cy="164" rx="34" ry="22" fill="#f7b2a6" />`,
    face: `<polygon points="103,137 109,137 106,143" fill="#ffffff" />`,
  },
  {
    id: "kappa", name: "Kappa", type: "mythical", shape: "round",
    body: "#6fbf8f", noMouth: true,
    egg: { shell: "#e5f4ea", spots: "#7a6a3a" },
    top: `
      <path d="M68 74 Q72 60 84 64 Q90 52 100 58 Q110 52 116 64 Q128 60 132 74" stroke="ink-color"
            stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M68 74 Q72 60 84 64 Q90 52 100 58 Q110 52 116 64 Q128 60 132 74" stroke="#2f6b4c"
            stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="100" cy="68" rx="24" ry="8" fill="#bfe3ff" stroke="ink" />`,
    back: `<ellipse cx="100" cy="132" rx="76" ry="60" fill="#7a6a3a" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="162" rx="36" ry="24" fill="#f3e3a0" />
      <g stroke="#d6c27a" stroke-width="2.5" stroke-linecap="round">
        <line x1="100" y1="140" x2="100" y2="184" />
        <line x1="70" y1="160" x2="130" y2="160" />
      </g>`,
    face: `<path d="M91 121 L109 121 L100 133 Z" fill="#f2c14e" stroke="ink" />`,
  },

  // ===== NEW (2026-12-12): Six more mythical creatures =====
  // Fairy: pointy ears, a flower bun, and see-through wings at Teen
  {
    id: "fairy", name: "Fairy", type: "mythical", shape: "pear",
    body: "#f6c8de",
    egg: { shell: "#fdeef6", spots: "#b48ae0" },
    ears: `
      <polygon points="50,110 22,92 52,128" fill="#f6c8de" stroke="ink" stroke-linejoin="round" />
      <polygon points="150,110 178,92 148,128" fill="#f6c8de" stroke="ink" stroke-linejoin="round" />`,
    top: `
      <circle cx="100" cy="58" r="13" fill="#9a6fd0" stroke="ink" />
      <g transform="translate(112 50)">
        <circle cx="0" cy="-5" r="4" fill="#ffffff" /><circle cx="5" cy="0" r="4" fill="#ffffff" />
        <circle cx="0" cy="5" r="4" fill="#ffffff" /><circle cx="-5" cy="0" r="4" fill="#ffffff" />
        <circle r="3" fill="#ffd84d" />
      </g>`,
    back: `
      <g fill="#cdeeff" stroke="ink" opacity="0.85">
        <ellipse cx="44" cy="104" rx="34" ry="18" transform="rotate(-30 44 104)" />
        <ellipse cx="50" cy="146" rx="24" ry="12" transform="rotate(25 50 146)" />
        <ellipse cx="156" cy="104" rx="34" ry="18" transform="rotate(30 156 104)" />
        <ellipse cx="150" cy="146" rx="24" ry="12" transform="rotate(-25 150 146)" />
      </g>`,
    markings: `
      <path d="M62 150 Q100 136 138 150 Q144 172 130 184 L70 184 Q56 172 62 150 Z" fill="#b48ae0" />
      <circle cx="84" cy="164" r="2.5" fill="#ffffff" /><circle cx="104" cy="172" r="2.5" fill="#ffffff" /><circle cx="120" cy="160" r="2.5" fill="#ffffff" />`,
  },
  // Will-o'-Wisp: a floating flame with a bright core and a flickering aura
  {
    id: "wisp", name: "Will-o'-Wisp", type: "mythical", shape: "drop",
    body: "#7fd3ff", noFeet: true, shinyHue: 200,
    egg: { shell: "#e4f6ff", spots: "#4fa3d1" },
    top: `
      <circle cx="70" cy="70" r="4" fill="#bfeaff" /><circle cx="134" cy="62" r="3" fill="#bfeaff" /><circle cx="150" cy="90" r="2.5" fill="#bfeaff" />`,
    back: `<path d="M100 36 C116 70 178 104 182 150 C186 188 150 194 100 194 C50 194 14 188 18 150 C22 104 84 70 100 36 Z"
              fill="#b9e8ff" opacity="0.55" />`,
    markings: `<ellipse cx="100" cy="152" rx="34" ry="26" fill="#e6f8ff" opacity="0.8" />`,
  },
  // Owlbear: a bear with an owl's face, beak, ear tufts and folded wings
  {
    id: "owlbear", name: "Owlbear", type: "mythical", shape: "round",
    body: "#8a5a3a", noMouth: true,
    egg: { shell: "#efe2d2", spots: "#6b4226" },
    ears: `
      <circle cx="52" cy="82" r="17" fill="#8a5a3a" stroke="ink" /><circle cx="52" cy="82" r="8" fill="#c9a070" />
      <circle cx="148" cy="82" r="17" fill="#8a5a3a" stroke="ink" /><circle cx="148" cy="82" r="8" fill="#c9a070" />`,
    top: `
      <polygon points="74,76 68,52 88,70" fill="#6b4226" stroke="ink" stroke-linejoin="round" />
      <polygon points="126,76 132,52 112,70" fill="#6b4226" stroke="ink" stroke-linejoin="round" />`,
    back: `
      <ellipse cx="36" cy="146" rx="16" ry="32" transform="rotate(20 36 146)" fill="#6b4226" stroke="ink" />
      <ellipse cx="164" cy="146" rx="16" ry="32" transform="rotate(-20 164 146)" fill="#6b4226" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="114" rx="52" ry="30" fill="#d9b48a" />
      <path d="M78 156 l8 8 l8 -8 M106 156 l8 8 l8 -8 M92 170 l8 8 l8 -8" stroke="#c9a070" stroke-width="3" fill="none" stroke-linecap="round" />`,
    face: `<path d="M92 120 L108 120 L100 134 Z" fill="#f2b33d" stroke="ink" />`,
  },
  // Mimic: a treasure chest with teeth, a gold lock and spilled coins
  {
    id: "mimic", name: "Mimic", type: "mythical", shape: "wide",
    body: "#b5793f", noMouth: true,
    egg: { shell: "#f6e8d0", spots: "#e0b13a" },
    top: `<path d="M100 66 l8 8 l-8 8 l-8 -8 Z" fill="#e0475a" stroke="ink" />`,
    back: `
      <g fill="#f2c94c" stroke="ink">
        <ellipse cx="26" cy="182" rx="10" ry="5" /><ellipse cx="172" cy="184" rx="10" ry="5" /><ellipse cx="182" cy="176" rx="9" ry="4.5" />
      </g>`,
    markings: `
      <rect x="44" y="72" width="12" height="114" fill="#e0b13a" />
      <rect x="144" y="72" width="12" height="114" fill="#e0b13a" />
      <path d="M30 98 Q100 90 170 98" stroke="#6b4226" stroke-width="4" fill="none" />
      <rect x="90" y="156" width="20" height="22" rx="4" fill="#e0b13a" stroke="#a87a20" stroke-width="2" />
      <circle cx="100" cy="165" r="3" fill="#6b4226" /><rect x="98.7" y="165" width="2.6" height="8" fill="#6b4226" />`,
    // A wide, toothy grin instead of the usual little mouth
    face: `
      <path d="M70 128 Q100 152 130 128 Q100 138 70 128 Z" fill="#5a2a1e" stroke="ink" />
      <path d="M78 131 l4 7 l4 -6 M92 134 l4 7 l4 -7 M104 134 l4 7 l4 -7 M114 132 l4 6 l4 -7" fill="#ffffff" />`,
  },
  // Tanuki: a raccoon-dog with a dark mask, a magic leaf and a ringed tail
  {
    id: "tanuki", name: "Tanuki", type: "mythical", shape: "round",
    body: "#9a7550", feet: "#4a3626",
    egg: { shell: "#f2e6d4", spots: "#4f9a3a" },
    ears: `
      <circle cx="56" cy="80" r="14" fill="#5a4230" stroke="ink" />
      <circle cx="144" cy="80" r="14" fill="#5a4230" stroke="ink" />`,
    top: `
      <path d="M100 70 Q86 50 102 34 Q118 52 100 70 Z" fill="#6fbf5a" stroke="ink" />
      <path d="M100 68 Q100 52 102 38" stroke="#3f7a35" stroke-width="2" fill="none" />`,
    back: `
      <g class="swish">
        ${tube("M146 166 Q186 168 184 130 Q182 110 194 100", "#9a7550", 16)}
        <g stroke="#4a3626" stroke-width="8" stroke-linecap="round">
          <line x1="172" y1="160" x2="174" y2="150" /><line x1="184" y1="134" x2="174" y2="130" /><line x1="188" y1="110" x2="180" y2="108" />
        </g>
      </g>`,
    markings: `
      <ellipse cx="74" cy="114" rx="20" ry="14" fill="#4a3626" />
      <ellipse cx="126" cy="114" rx="20" ry="14" fill="#4a3626" />
      <ellipse cx="100" cy="162" rx="34" ry="22" fill="#eed9b8" />`,
    face: `<ellipse cx="100" cy="126" rx="6" ry="4.5" fill="#2a1e16" />`,
  },
  // Nessie: a lake monster with side flippers, spots and humps behind in the water
  {
    id: "nessie", name: "Nessie", type: "mythical", shape: "wide",
    body: "#4f9a8a",
    egg: { shell: "#e2f2ee", spots: "#2f6b5e" },
    ears: `
      <polygon points="34,124 6,118 30,146" fill="#3f8676" stroke="ink" stroke-linejoin="round" />
      <polygon points="166,124 194,118 170,146" fill="#3f8676" stroke="ink" stroke-linejoin="round" />`,
    top: `
      <circle cx="84" cy="70" r="6" fill="#3f8676" stroke="ink" />
      <circle cx="116" cy="70" r="6" fill="#3f8676" stroke="ink" />`,
    back: `
      <path d="M150 186 Q164 150 180 186 Z" fill="#4f9a8a" stroke="ink" />
      <path d="M170 186 Q184 160 198 186 Z" fill="#4f9a8a" stroke="ink" />
      <path d="M2 186 Q12 164 26 186 Z" fill="#4f9a8a" stroke="ink" />`,
    markings: `
      <ellipse cx="100" cy="162" rx="44" ry="22" fill="#bfe3c8" />
      <g fill="#2f6b5e" opacity="0.5">
        <circle cx="56" cy="104" r="5" /><circle cx="146" cy="100" r="6" /><circle cx="44" cy="142" r="4" /><circle cx="156" cy="140" r="4" />
      </g>`,
    face: `<circle cx="95" cy="124" r="2" fill="#1f4a40" /><circle cx="105" cy="124" r="2" fill="#1f4a40" />`,
  },

  // ===== NEW (2026-12-12): Seasonal creatures =====
  // Only hatchable during their season. "type" puts them in their own picker section.
  {
    id: "reindeer", name: "Reindeer", type: "seasonal", season: "winter", shape: "round",
    body: "#a0673f", feet: "#5a3a22",
    egg: { shell: "#fde8e8", spots: "#2f8a4a" },
    ears: `
      <ellipse cx="48" cy="92" rx="16" ry="8" transform="rotate(-25 48 92)" fill="#a0673f" stroke="ink" />
      <ellipse cx="152" cy="92" rx="16" ry="8" transform="rotate(25 152 92)" fill="#a0673f" stroke="ink" />`,
    top: `
      ${tube("M80 72 Q72 50 58 34", "#c9a070", 5)}
      ${tube("M70 52 Q56 52 46 58", "#c9a070", 5)}
      ${tube("M120 72 Q128 50 142 34", "#c9a070", 5)}
      ${tube("M130 52 Q144 52 154 58", "#c9a070", 5)}`,
    markings: `
      <ellipse cx="100" cy="170" rx="34" ry="20" fill="#e8c9a0" />
      <ellipse cx="100" cy="130" rx="24" ry="15" fill="#e8c9a0" />
      <path d="M28 146 Q100 168 172 146 L174 160 Q100 182 26 160 Z" fill="#d9473f" />
      <path d="M60 156 L66 170 M100 162 L100 176 M140 156 L134 170" stroke="#ffffff" stroke-width="4" />`,
    face: `
      <circle cx="100" cy="124" r="7.5" fill="#e8333a" stroke="ink" />
      <circle cx="97.5" cy="121.5" r="2.2" fill="#ffffff" opacity="0.8" />`,
  },
  {
    id: "lamb", name: "Lamb", type: "seasonal", season: "spring", shape: "round",
    body: "#fbf6ee", feet: "#5a4a4a", shinyTint: "#ffc6e0",
    egg: { shell: "#fff4f8", spots: "#ffb3d1" },
    ears: `
      <ellipse cx="44" cy="106" rx="17" ry="8" transform="rotate(20 44 106)" fill="#f3d9c4" stroke="ink" />
      <ellipse cx="156" cy="106" rx="17" ry="8" transform="rotate(-20 156 106)" fill="#f3d9c4" stroke="ink" />`,
    top: [74, 87, 100, 113, 126].map((x, i) => `
      <circle cx="${x}" cy="${i % 2 ? 62 : 66}" r="6" fill="${i % 2 ? "#ffb3d1" : "#ff8fbf"}" stroke="ink-color" stroke-width="1.5" />
      <circle cx="${x}" cy="${i % 2 ? 62 : 66}" r="2" fill="#ffd84d" />`).join(""),
    back: `<circle cx="160" cy="160" r="13" fill="#fbf6ee" stroke="ink" />`,
    markings: `
      ${[56, 76, 100, 124, 144].map(x => `<circle cx="${x}" cy="80" r="14" fill="#ffffff" />`).join("")}
      <ellipse cx="100" cy="124" rx="38" ry="30" fill="#f6e4d4" />
      <g stroke="#e3d6c2" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M50 150 q6 -8 12 0 q6 -8 12 0" />
        <path d="M126 150 q6 -8 12 0 q6 -8 12 0" />
        <path d="M44 120 q5 -7 10 0" />
        <path d="M146 120 q5 -7 10 0" />
        <path d="M86 176 q7 -8 14 0 q7 -8 14 0" />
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
    back: `
      ${tube("M42 118 Q24 108 22 88", "#e8533f", 6)}
      ${tube("M158 118 Q176 108 178 88", "#e8533f", 6)}
      <ellipse cx="14" cy="76" rx="8" ry="15" transform="rotate(-18 14 76)" fill="#e8533f" stroke="ink" />
      <ellipse cx="29" cy="72" rx="7" ry="13" transform="rotate(22 29 72)" fill="#e8533f" stroke="ink" />
      <ellipse cx="186" cy="76" rx="8" ry="15" transform="rotate(18 186 76)" fill="#e8533f" stroke="ink" />
      <ellipse cx="171" cy="72" rx="7" ry="13" transform="rotate(-22 171 72)" fill="#e8533f" stroke="ink" />`,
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
      <rect x="93" y="48" width="14" height="26" rx="4" fill="#6b8e3a" stroke="ink" />
      <ellipse cx="122" cy="56" rx="15" ry="8" transform="rotate(-20 122 56)" fill="#7cc35b" stroke="ink" />`,
    back: `
      <path d="M36 110 Q14 96 22 78 Q32 66 40 80 Q44 90 34 90" stroke="#5f9a43" stroke-width="4"
            fill="none" stroke-linecap="round" />
      <path d="M164 110 Q186 96 178 78 Q168 66 160 80 Q156 90 166 90" stroke="#5f9a43" stroke-width="4"
            fill="none" stroke-linecap="round" />`,
    markings: `
      <g stroke="#c96a12" stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M58 76 Q36 128 58 182" />
        <path d="M142 76 Q164 128 142 182" />
        <path d="M100 72 L100 92" />
      </g>`,
  },

  // ===== Secret creatures =====
  // Unlocked by reaching a study streak. They glow to show they're special.
  {
    id: "moonmoth", name: "Moon Moth", type: "secret", unlockAt: 3, shape: "round",
    body: "#f3edc8", glow: "#fff3a6",
    egg: { shell: "#fdfbea", spots: "#b7e4d8" },
    ears: `
      ${tube("M88 70 Q80 44 66 32", "#8a7a5a", 3)}
      ${tube("M112 70 Q120 44 134 32", "#8a7a5a", 3)}
      <ellipse cx="64" cy="30" rx="9" ry="6" transform="rotate(-30 64 30)" fill="#c9b98a" stroke="ink" />
      <ellipse cx="136" cy="30" rx="9" ry="6" transform="rotate(30 136 30)" fill="#c9b98a" stroke="ink" />`,
    back: `
      <ellipse cx="46" cy="152" rx="24" ry="18" transform="rotate(20 46 152)" fill="#9fd3c7" stroke="ink" />
      <ellipse cx="154" cy="152" rx="24" ry="18" transform="rotate(-20 154 152)" fill="#9fd3c7" stroke="ink" />
      <ellipse cx="38" cy="108" rx="36" ry="27" transform="rotate(-20 38 108)" fill="#b7e4d8" stroke="ink" />
      <ellipse cx="162" cy="108" rx="36" ry="27" transform="rotate(20 162 108)" fill="#b7e4d8" stroke="ink" />
      <circle cx="32" cy="106" r="10" fill="#fffbe0" />
      <circle cx="168" cy="106" r="10" fill="#fffbe0" />`,
    markings: `
      <ellipse cx="100" cy="166" rx="40" ry="22" fill="#fffdf0" />
      <circle cx="64" cy="146" r="12" fill="#fffdf0" />
      <circle cx="82" cy="142" r="12" fill="#fffdf0" />
      <circle cx="100" cy="141" r="12" fill="#fffdf0" />
      <circle cx="118" cy="142" r="12" fill="#fffdf0" />
      <circle cx="136" cy="146" r="12" fill="#fffdf0" />`,
  },
  {
    id: "cloudwhale", name: "Cloud Whale", type: "secret", unlockAt: 7, shape: "wide",
    body: "#7fb8e8", glow: "#bfe3ff",
    egg: { shell: "#eef7ff", spots: "#7fb8e8" },
    back: `
      <ellipse cx="34" cy="152" rx="12" ry="24" transform="rotate(50 34 152)" fill="#6aa3d6" stroke="ink" />
      <ellipse cx="166" cy="152" rx="12" ry="24" transform="rotate(-50 166 152)" fill="#6aa3d6" stroke="ink" />
      <g class="swish">
        <path d="M156 152 Q176 140 186 116 Q190 134 200 140 Q186 146 184 166 Q176 156 156 162 Z"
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
      ${tube("M100 70 L100 52", "#bfe3ff", 4)}
      <circle cx="90" cy="46" r="6" fill="#bfe3ff" stroke="ink" />
      <circle cx="100" cy="40" r="6" fill="#bfe3ff" stroke="ink" />
      <circle cx="110" cy="46" r="6" fill="#bfe3ff" stroke="ink" />`,
  },
  {
    id: "mossgolem", name: "Moss Golem", type: "secret", unlockAt: 14, shape: "wide",
    body: "#9aa3ad", glow: "#7ff0d0", shinyTint: "#d6b8ff",
    egg: { shell: "#e9ecef", spots: "#7cb35b" },
    ears: `
      <circle cx="36" cy="142" r="17" fill="#8a929b" stroke="ink" />
      <circle cx="164" cy="142" r="17" fill="#8a929b" stroke="ink" />`,
    back: `
      <circle cx="26" cy="96" r="8" fill="#8a929b" stroke="ink" />
      <circle cx="174" cy="96" r="8" fill="#8a929b" stroke="ink" />
      <circle cx="18" cy="72" r="5" fill="#7ff0d0" />
      <circle cx="182" cy="72" r="5" fill="#7ff0d0" />`,
    markings: `
      <path d="M28 96 C40 68 78 62 100 70 C124 62 160 68 172 96 C150 86 128 92 112 88 C96 96 80 86 64 92 C52 96 40 92 28 96 Z"
            fill="#7cb35b" />
      <g stroke="#7d858e" stroke-width="2.5" fill="none" stroke-linecap="round">
        <path d="M44 150 l10 6 l-4 10" />
        <path d="M156 146 l-8 8 l6 8" />
      </g>
      <g stroke="#5fe0c0" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M100 148 L110 160 L100 172 L90 160 Z" />
        <circle cx="100" cy="160" r="2" />
      </g>`,
    top: `
      ${tube("M100 72 Q100 58 106 50", "#5f9a43", 3)}
      <ellipse cx="112" cy="48" rx="9" ry="5" transform="rotate(-25 112 48)" fill="#8fd16a" stroke="ink" />
      <ellipse cx="96" cy="56" rx="7" ry="4" transform="rotate(30 96 56)" fill="#8fd16a" stroke="ink" />`,
  },
  {
    id: "galaxycat", name: "Galaxy Cat", type: "secret", unlockAt: 30, shape: "round",
    body: "#3b3f7a", glow: "#b9a7ff",
    egg: { shell: "#d9d4ff", spots: "#3b3f7a" },
    ears: `
      <polygon points="48,104 50,44 92,74" fill="#3b3f7a" stroke="ink" />
      <polygon points="152,104 150,44 108,74" fill="#3b3f7a" stroke="ink" />
      <polygon points="60,90 59,60 80,76" fill="#b9a7ff" />
      <polygon points="140,90 141,60 120,76" fill="#b9a7ff" />`,
    back: `
      <g class="swish">
        ${tube("M146 168 Q190 170 186 128 Q183 106 196 98", "#3b3f7a", 10)}
        <polygon points="196,84 200,94 210,96 202,102 204,112 196,106 188,112 190,102 182,96 192,94"
                 fill="#ffe08a" stroke="ink" />
      </g>`,
    markings: `
      <ellipse cx="114" cy="92" rx="28" ry="12" transform="rotate(-15 114 92)" fill="#6a5acd" opacity="0.6" />
      <ellipse cx="70" cy="168" rx="26" ry="10" transform="rotate(10 70 168)" fill="#6a5acd" opacity="0.5" />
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
