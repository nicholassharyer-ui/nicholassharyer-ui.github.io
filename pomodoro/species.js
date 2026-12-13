// Every kind of pet you can hatch.
//
// All pets share the same face: eyes, cheeks and mouth (see buildPetSVG in
// script.js). Each species describes what makes it different:
//   shape         - body outline: "round", "tall", "wide" or "pear" (see SHAPES)
//   body          - main colour. The outline and shading are worked out from it.
//   egg           - the egg's shell and spot colours
//   feet          - foot colour (if different from the body)
//   noMouth       - true for birds: the beak replaces the mouth
//   ears          - behind the head, appear at the Kid stage
//   top           - in front of everything (horns, crests), appear at Kid
//   back          - tails, wings and so on, behind the body, appear at Teen
//   markings      - patterns ON the body (bellies, stripes, face masks)
//   face          - details over the face (noses, beaks, whiskers)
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
    body: "#a49c98",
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
    body: "#3f4a5e", feet: "#f2a93b", noMouth: true,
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
];

// Finds a species by its id, e.g. findSpecies("fox").
function findSpecies(id) {
  return SPECIES.find(function (s) { return s.id === id; });
}
