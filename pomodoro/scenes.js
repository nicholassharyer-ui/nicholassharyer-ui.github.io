// Each species has a little "world" that appears behind it when you hover
// over its egg in the picker: a castle for the Dragon, a cave for the Bear...
//
// Scenes use the same 200 x 200 grid as the pets. On hover the pet shrinks a
// little, so scene details go along the top and the left and right edges.
// The whole scene is clipped to a circle (a round "window").
//
// stroke="auto" gives a shape an outline in a darker shade of its own colour,
// and every "#rrggbb" fill gets the same soft shading as the pets (see buildPetSVG).

// ----- Small helper drawings, reused by many scenes -----

// Fills the whole window with a colour
function sky(color) {
  return `<rect x="0" y="0" width="200" height="200" fill="${color}" />`;
}

// A gently curved patch of ground along the bottom
function ground(color) {
  return `<path d="M-4 166 Q100 150 204 166 L204 204 L-4 204 Z" fill="${color}" stroke="auto" />`;
}

// A fluffy cloud centred on (x, y)
function cloud(x, y, color = "#ffffff") {
  return `<path d="M${x - 22} ${y + 8} Q${x - 28} ${y - 4} ${x - 12} ${y - 4} Q${x - 8} ${y - 16} ${x + 4} ${y - 12}
    Q${x + 16} ${y - 20} ${x + 20} ${y - 4} Q${x + 32} ${y - 2} ${x + 24} ${y + 8} Z" fill="${color}" stroke="auto" />`;
}

// A round sun or moon
function orb(x, y, r, color) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="auto" />`;
}

// Tiny twinkly stars. "points" is a list of [x, y] pairs.
function stars(points, color = "#fff6c2") {
  return points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${color}" />`).join("");
}

// A pine tree standing on y = 172, centred on x, h tall
function pine(x, h, color = "#4f8a4a") {
  return `<rect x="${x - 4}" y="160" width="8" height="14" fill="#7a5a3a" />
    <polygon points="${x},${172 - h} ${x - h * 0.32},${162} ${x + h * 0.32},${162}" fill="${color}" stroke="auto" />`;
}

// A flame shape (s = size)
function flame(x, y, s, color) {
  return `<path d="M${x} ${y - 28 * s} Q${x + 16 * s} ${y - 6 * s} ${x + 10 * s} ${y + 6 * s} Q${x} ${y + 14 * s}
    ${x - 10 * s} ${y + 6 * s} Q${x - 16 * s} ${y - 6 * s} ${x} ${y - 28 * s} Z" fill="${color}" stroke="auto" />`;
}

// A toadstool mushroom: stem from the ground up h, with a coloured cap
function mushroom(x, h, cap) {
  const top = 168 - h;
  return `<rect x="${x - 6}" y="${top}" width="12" height="${h}" rx="5" fill="#f4ead8" stroke="auto" />
    <path d="M${x - 26} ${top + 6} Q${x} ${top - 30} ${x + 26} ${top + 6} Z" fill="${cap}" stroke="auto" />
    <circle cx="${x - 9}" cy="${top - 4}" r="3.5" fill="#ffffff" />
    <circle cx="${x + 8}" cy="${top - 8}" r="3" fill="#ffffff" />`;
}

// Mountains with snowy peaks along the back
function mountains(color) {
  return `<polygon points="-4,170 -4,100 40,40 86,118 124,62 170,30 204,84 204,170" fill="${color}" stroke="auto" />
    <polygon points="29,57 40,40 53,61 46,57 40,64 34,58" fill="#ffffff" />
    <polygon points="157,48 170,30 182,46 176,44 170,51 164,46" fill="#ffffff" />`;
}

// ----- The scenes, one per species id -----

const SCENES = {
  // --- Real animals ---
  fox: `${sky("#ffe3b8")} ${orb(100, 44, 22, "#ffc94d")}
    ${pine(22, 100)} ${pine(178, 100)} ${pine(48, 64, "#5f9a52")} ${pine(152, 64, "#5f9a52")}
    ${ground("#8cc265")}`,

  cat: `${sky("#ffe9d6")}
    <rect x="58" y="16" width="84" height="58" rx="4" fill="#bfe6ff" stroke="auto" />
    ${orb(122, 38, 11, "#ffd84d")}
    <path d="M100 16 L100 74 M58 45 L142 45" stroke="#c9a070" stroke-width="4" />
    ${ground("#e2b98a")}
    <circle cx="26" cy="160" r="13" fill="#ff8fb1" stroke="auto" />
    <path d="M16 154 Q26 162 36 152 M14 164 Q26 170 38 162" stroke="#e0668f" stroke-width="2" fill="none" />
    <rect x="164" y="146" width="24" height="24" rx="3" fill="#d9774a" stroke="auto" />
    <ellipse cx="170" cy="136" rx="6" ry="12" fill="#7cc35b" stroke="auto" />
    <ellipse cx="182" cy="134" rx="6" ry="13" fill="#7cc35b" stroke="auto" />`,

  bunny: `${sky("#d6f0ff")} ${cloud(46, 40)} ${cloud(158, 58)}
    ${ground("#8fd16a")}
    ${[[24, 150], [178, 154], [40, 176]].map(([x, y]) => `
      <path d="M${x} ${y} L${x + 2} ${y + 14}" stroke="#4f8a3a" stroke-width="2.5" />
      <circle cx="${x - 5}" cy="${y - 4}" r="5" fill="#5fb04a" /><circle cx="${x + 5}" cy="${y - 4}" r="5" fill="#5fb04a" />
      <circle cx="${x - 5}" cy="${y + 4}" r="5" fill="#5fb04a" /><circle cx="${x + 5}" cy="${y + 4}" r="5" fill="#5fb04a" />`).join("")}`,

  bear: `${sky("#d9ecd2")}
    <path d="M6 172 Q6 36 100 30 Q194 36 194 172 Z" fill="#9a7b5a" stroke="auto" />
    <path d="M36 172 Q40 68 100 62 Q160 68 164 172 Z" fill="#4a3426" />
    <text x="150" y="30" font-size="16" font-weight="700" fill="#5a6a7a">z</text>
    <text x="164" y="18" font-size="12" font-weight="700" fill="#5a6a7a">z</text>
    ${ground("#7a9a5a")}`,

  owl: `${sky("#2c3566")} ${orb(158, 40, 18, "#fff3b0")}
    ${stars([[40, 30], [80, 18], [118, 34], [186, 82], [60, 60], [130, 12]])}
    <rect x="-4" y="0" width="30" height="180" fill="#6b4a32" stroke="auto" />
    <path d="M26 96 Q60 92 78 80" stroke="#6b4a32" stroke-width="8" stroke-linecap="round" fill="none" />
    ${ground("#34503a")}`,

  penguin: `${sky("#ffd6c4")} ${orb(160, 56, 18, "#ffb36b")}
    <polygon points="-4,168 16,92 40,108 60,168" fill="#e8f6ff" stroke="auto" />
    <polygon points="204,168 186,104 166,116 148,168" fill="#e8f6ff" stroke="auto" />
    ${ground("#dff1fb")}`,

  // NEW (2026-12-12)
  // A garden with a toadstool, in autumn
  hedgehog: `${sky("#ffe9cc")} ${cloud(150, 40)} ${mushroom(28, 30, "#d9473f")} ${ground("#9ccf6a")}
    <ellipse cx="160" cy="172" rx="9" ry="5" transform="rotate(20 160 172)" fill="#e0782f" stroke="auto" />
    <ellipse cx="178" cy="180" rx="9" ry="5" transform="rotate(-25 178 180)" fill="#d9a13a" stroke="auto" />`,
  // A pond with lily pads and a lotus flower
  frog: `${sky("#d8f0ff")} ${cloud(50, 36)} ${ground("#7ac4e0")}
    <path d="M24 178 a16 6 0 1 1 6 4 L40 178 Z" fill="#5fae5a" stroke="auto" />
    <path d="M150 172 a18 7 0 1 1 8 4 L168 172 Z" fill="#6fb05a" stroke="auto" />
    <g fill="#ff9ac8" stroke="auto"><circle cx="166" cy="164" r="5" /><circle cx="160" cy="166" r="4" /><circle cx="172" cy="166" r="4" /></g>`,

  // --- Mythical creatures ---
  dragon: `${sky("#ffe6c7")} ${cloud(100, 26)}
    <rect x="44" y="110" width="112" height="60" fill="#a9a4b6" stroke="auto" />
    <path d="M44 110 L44 100 L56 100 L56 110 L72 110 L72 100 L84 100 L84 110 L116 110 L116 100 L128 100 L128 110
      L144 110 L144 100 L156 100 L156 110 Z" fill="#a9a4b6" stroke="auto" />
    <rect x="6" y="70" width="38" height="100" fill="#b9b4c4" stroke="auto" />
    <rect x="156" y="70" width="38" height="100" fill="#b9b4c4" stroke="auto" />
    <polygon points="0,72 25,26 50,72" fill="#c9524a" stroke="auto" />
    <polygon points="150,72 175,26 200,72" fill="#c9524a" stroke="auto" />
    <path d="M25 26 L25 10 L38 15 L25 20" fill="#ffd84d" stroke="auto" />
    <path d="M175 26 L175 10 L188 15 L175 20" fill="#ffd84d" stroke="auto" />
    <rect x="19" y="94" width="12" height="18" rx="6" fill="#3d2a1e" />
    <rect x="169" y="94" width="12" height="18" rx="6" fill="#3d2a1e" />
    ${ground("#9cc27a")}
    ${[[28, 176], [40, 182], [22, 186], [164, 182], [176, 176], [184, 186]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="6" fill="#f2c14e" stroke="auto" />`).join("")}`,

  unicorn: `${sky("#eef2ff")}
    ${[["#ff8fa3", 90], ["#ffc86b", 81], ["#fff08a", 72], ["#9fe3a8", 63], ["#9cc8ff", 54]].map(([c, r]) =>
      `<path d="M${100 - r} 160 A${r} ${r} 0 0 1 ${100 + r} 160" stroke="${c}" stroke-width="9" fill="none" />`).join("")}
    ${cloud(22, 150)} ${cloud(178, 150)}
    ${ground("#c7efb8")}`,

  phoenix: `${sky("#ffb27a")} ${orb(100, 40, 26, "#ffe08a")}
    ${stars([[30, 60], [170, 40], [150, 90], [44, 100]], "#ffe08a")}
    ${ground("#8a4a3a")}
    ${flame(24, 150, 1, "#ff7a2a")} ${flame(24, 156, 0.55, "#ffd84d")}
    ${flame(178, 152, 1.1, "#ff7a2a")} ${flame(178, 158, 0.6, "#ffd84d")}`,

  spiritfox: `${sky("#6f5aa8")} ${orb(156, 36, 15, "#fff3b0")} <circle cx="163" cy="31" r="13" fill="#6f5aa8" />
    ${stars([[40, 20], [80, 14], [120, 30], [186, 70]])}
    <rect x="34" y="56" width="11" height="116" fill="#d9473f" stroke="auto" />
    <rect x="155" y="56" width="11" height="116" fill="#d9473f" stroke="auto" />
    <path d="M10 44 Q100 54 190 44 L188 58 Q100 66 12 58 Z" fill="#d9473f" stroke="auto" />
    <rect x="26" y="74" width="148" height="8" fill="#d9473f" stroke="auto" />
    ${ground("#4a5a8a")}`,

  kraken: `${sky("#4aa3c9")}
    ${[[30, 30, 6], [44, 56, 4], [170, 24, 7], [156, 60, 4], [100, 14, 5]].map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#d8f4ff" stroke="auto" />`).join("")}
    <path d="M18 170 Q6 140 20 120 Q34 100 18 78" stroke="#3f9a5a" stroke-width="8" fill="none" stroke-linecap="round" />
    <path d="M184 170 Q196 144 182 126 Q170 108 184 92" stroke="#3f9a5a" stroke-width="8" fill="none" stroke-linecap="round" />
    ${ground("#e8d39a")}
    <polygon points="170,166 173,174 182,174 175,179 178,188 170,183 162,188 165,179 158,174 167,174"
             fill="#ff9a6b" stroke="auto" />`,

  jackalope: `${sky("#ffe3b0")} ${orb(160, 40, 16, "#ffd84d")}
    <polygon points="-4,150 10,96 64,96 78,150" fill="#d98a5a" stroke="auto" />
    ${ground("#e8c48a")}
    ${[22, 178].map(x => `
      <rect x="${x - 7}" y="104" width="14" height="66" rx="7" fill="#5fa05a" stroke="auto" />
      <rect x="${x - 20}" y="118" width="9" height="24" rx="4.5" fill="#5fa05a" stroke="auto" />
      <rect x="${x + 11}" y="110" width="9" height="22" rx="4.5" fill="#5fa05a" stroke="auto" />`).join("")}`,

  griffin: `${sky("#cfe8ff")} ${mountains("#8a9ab0")}
    <path d="M70 26 q6 -6 12 0 q6 -6 12 0 M120 16 q5 -5 10 0 q5 -5 10 0" stroke="#4a5a6a" stroke-width="2.5" fill="none" />
    ${ground("#a8c47a")}`,

  yeti: `${sky("#dbe9f7")} ${mountains("#b8c8dc")}
    ${pine(20, 90, "#4f8a6a")} ${pine(180, 90, "#4f8a6a")}
    ${stars([[50, 20], [90, 40], [140, 14], [160, 70], [30, 80], [120, 90], [60, 110]], "#ffffff")}
    ${ground("#f4f8fb")}`,

  ghost: `${sky("#3a3466")} ${orb(40, 38, 16, "#fff3b0")}
    ${stars([[80, 20], [120, 36], [100, 60]])}
    <rect x="140" y="72" width="54" height="100" fill="#5a4a6e" stroke="auto" />
    <polygon points="132,74 167,34 202,74" fill="#463a58" stroke="auto" />
    <rect x="152" y="92" width="11" height="14" fill="#ffd84d" />
    <rect x="173" y="92" width="11" height="14" fill="#ffd84d" />
    ${ground("#4a4060")}
    <path d="M10 174 L10 142 Q27 124 44 142 L44 174 Z" fill="#a9a4b6" stroke="auto" />
    <path d="M27 140 L27 160 M19 148 L35 148" stroke="#7a7488" stroke-width="3" />`,

  slime: `${sky("#cfe8c0")}
    ${[[60, 30, 5], [140, 20, 4], [100, 50, 3]].map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#b6f0be" stroke="auto" />`).join("")}
    ${mushroom(26, 74, "#e8574f")} ${mushroom(176, 54, "#b77fd6")}
    ${ground("#6fae5a")}`,

  thunderbird: `${sky("#5a6a9a")}
    ${cloud(40, 30, "#8790b0")} ${cloud(100, 20, "#7c86a8")} ${cloud(164, 32, "#8790b0")}
    <polygon points="36,40 22,82 34,82 24,120 52,72 40,72 50,40" fill="#ffd84d" stroke="auto" />
    <path d="M150 54 l-6 14 M170 60 l-6 14 M180 90 l-6 14 M140 84 l-6 14 M70 50 l-6 14"
          stroke="#b8c8e8" stroke-width="2.5" stroke-linecap="round" />
    ${ground("#4f6f5a")}`,

  mandrake: `${sky("#eef4d8")} ${orb(160, 36, 16, "#ffd84d")}
    ${[8, 36, 164, 192].map(x => `<rect x="${x - 5}" y="112" width="10" height="58" rx="3" fill="#c9a070" stroke="auto" />`).join("")}
    <rect x="-4" y="124" width="48" height="8" fill="#c9a070" stroke="auto" />
    <rect x="156" y="124" width="48" height="8" fill="#c9a070" stroke="auto" />
    ${ground("#7a5a3a")}
    ${[24, 176, 44, 156].map(x => `
      <ellipse cx="${x - 5}" cy="160" rx="6" ry="3.5" transform="rotate(-30 ${x - 5} 160)" fill="#7cc35b" />
      <ellipse cx="${x + 5}" cy="160" rx="6" ry="3.5" transform="rotate(30 ${x + 5} 160)" fill="#7cc35b" />`).join("")}`,

  imp: `${sky("#ffc79a")}
    ${cloud(52, 26, "#b5a6a0")} ${cloud(76, 12, "#c9bcb6")}
    <polygon points="-14,170 36,64 70,64 120,170" fill="#8a4a3a" stroke="auto" />
    <polygon points="36,64 70,64 64,80 56,72 48,84 42,74" fill="#ff7a2a" />
    ${ground("#a8583a")}
    <path d="M150 168 L162 180 L176 174 L190 186" stroke="#ff7a2a" stroke-width="3.5" fill="none" />
    ${flame(176, 150, 0.7, "#ff7a2a")}`,

  kappa: `${sky("#d8f0ff")} ${cloud(150, 34)}
    ${[14, 30, 170, 186].map((x, i) => `
      <path d="M${x} 170 L${x + (i % 2 ? 4 : -4)} ${92 + i * 6}" stroke="#5f9a43" stroke-width="4" />
      <ellipse cx="${x + (i % 2 ? 4 : -4)}" cy="${100 + i * 6}" rx="5" ry="12" fill="#8a5a2b" stroke="auto" />`).join("")}
    ${ground("#7ac4e0")}
    <ellipse cx="40" cy="178" rx="16" ry="5" fill="#5fae5a" stroke="auto" />
    <ellipse cx="164" cy="174" rx="18" ry="7" transform="rotate(-15 164 174)" fill="#6fb05a" stroke="auto" />`,

  // --- NEW (2026-12-12): Six more mythical creatures ---
  // An enchanted forest with glowing toadstools
  fairy: `${sky("#e8dcff")} ${stars([[30, 30], [70, 50], [130, 24], [170, 44]], "#ffffff")}
    ${mushroom(30, 34, "#b48ae0")} ${mushroom(172, 24, "#ff9ac8")} ${ground("#8fcb84")}`,
  // A misty swamp at night
  wisp: `${sky("#1f2a4a")} ${stars([[40, 24], [90, 40], [150, 20], [178, 54]])}
    ${pine(24, 100, "#1f3a33")} ${pine(178, 80, "#1f3a33")} ${ground("#2f4a3a")}
    <ellipse cx="100" cy="160" rx="110" ry="14" fill="#ffffff" opacity="0.18" />`,
  // A forest under the moon
  owlbear: `${sky("#2c3566")} ${orb(160, 48, 14, "#f4f1dc")}
    ${pine(26, 110, "#2f5a3a")} ${pine(178, 90, "#2f5a3a")} ${ground("#4a6a3a")}`,
  // A dungeon with a torch and a pile of gold
  mimic: `${sky("#4a4058")}
    <g stroke="#3a3248" stroke-width="2" fill="none">
      <path d="M0 40 H200 M0 80 H200 M0 120 H200 M40 0 V40 M120 0 V40 M80 40 V80 M160 40 V80 M40 80 V120 M120 80 V120" />
    </g>
    <rect x="25" y="78" width="6" height="34" fill="#6b4a34" stroke="auto" />
    ${flame(28, 74, 0.8, "#ffb347")} ${ground("#6b5a4a")}
    <g fill="#f2c94c" stroke="auto">
      <ellipse cx="160" cy="172" rx="10" ry="5" /><ellipse cx="176" cy="178" rx="10" ry="5" /><ellipse cx="34" cy="180" rx="9" ry="4.5" />
    </g>`,
  // A shrine gate at sunset
  tanuki: `${sky("#ffe0d0")} ${orb(150, 50, 16, "#ff8a5a")}
    <rect x="18" y="92" width="8" height="74" fill="#d9473f" stroke="auto" />
    <rect x="48" y="92" width="8" height="74" fill="#d9473f" stroke="auto" />
    <rect x="8" y="84" width="58" height="9" rx="3" fill="#d9473f" stroke="auto" />
    <rect x="14" y="102" width="46" height="6" fill="#d9473f" stroke="auto" />
    ${ground("#c9a070")}`,
  // A Scottish loch with mountains behind
  nessie: `${sky("#cfe3ee")} ${cloud(150, 30)} ${mountains("#7a8fa0")} ${ground("#3f7a9a")}`,

  // --- NEW (2026-12-12): Seasonal creatures ---
  // A snowy night with a decorated tree and presents
  reindeer: `${sky("#2f4a7a")} ${stars([[60, 20], [100, 34], [150, 16], [186, 60], [120, 70]])}
    ${pine(26, 112, "#2f7a4a")}
    <rect x="152" y="140" width="26" height="24" fill="#d9473f" stroke="auto" />
    <rect x="162" y="140" width="6" height="24" fill="#ffd84d" />
    <rect x="176" y="148" width="20" height="18" fill="#5aa0d9" stroke="auto" />
    ${ground("#f4f8fb")}`,

  // A spring meadow under a cherry blossom tree
  lamb: `${sky("#e3f4ff")} ${cloud(150, 40)}
    <rect x="18" y="80" width="12" height="90" fill="#8a5a3a" stroke="auto" />
    ${[[10, 70, 20], [36, 60, 22], [20, 46, 18], [52, 80, 14]].map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc2dc" stroke="auto" />`).join("")}
    ${ground("#a8e08a")}
    ${[[150, 172], [172, 164], [186, 178]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff6a0" stroke="auto" />`).join("")}`,

  // A sunny beach with the sea and an umbrella
  crab: `${sky("#9fdcff")} ${orb(40, 36, 16, "#ffd84d")}
    <rect x="-4" y="110" width="208" height="50" fill="#4ab3d9" />
    <path d="M-4 112 Q20 104 44 112 Q68 120 92 112 Q116 104 140 112 Q164 120 204 112" stroke="#ffffff"
          stroke-width="3" fill="none" />
    <path d="M172 168 L172 90" stroke="#8a6a3a" stroke-width="4" />
    <path d="M140 94 Q172 56 204 94 Z" fill="#ff6f61" stroke="auto" />
    <path d="M162 94 Q172 62 182 94" fill="#ffffff" />
    ${ground("#f3dca0")}
    <path d="M24 176 q6 -10 12 0 z" fill="#ffb3a0" stroke="auto" />`,

  // An autumn evening with a harvest moon and pumpkins
  pumpkin: `${sky("#f7a35c")} ${orb(150, 44, 22, "#ffe3a0")}
    <path d="M-4 60 Q30 66 48 50 M24 62 Q30 44 22 34" stroke="#5a3a2a" stroke-width="5" fill="none"
          stroke-linecap="round" />
    ${ground("#b8743a")}
    <ellipse cx="26" cy="168" rx="16" ry="12" fill="#f08a24" stroke="auto" />
    <ellipse cx="176" cy="170" rx="13" ry="10" fill="#f2a93b" stroke="auto" />
    <rect x="24" y="152" width="4" height="7" fill="#6b8e3a" />`,

  // --- Secret creatures ---
  moonmoth: `${sky("#2a2f5a")} ${orb(100, 48, 40, "#fff3b0")}
    <circle cx="84" cy="36" r="6" fill="#f2e08a" /><circle cx="116" cy="58" r="8" fill="#f2e08a" />
    ${stars([[24, 40], [176, 30], [160, 90], [36, 96], [186, 120]])}
    <rect x="20" y="70" width="6" height="100" fill="#4a4a5a" stroke="auto" />
    <circle cx="23" cy="66" r="10" fill="#ffd84d" stroke="auto" />
    ${ground("#3a4a6a")}`,

  cloudwhale: `${sky("#a8d8ff")} ${orb(36, 36, 14, "#ffe08a")}
    ${cloud(150, 30)} ${cloud(96, 18)} ${cloud(180, 96)} ${cloud(22, 100)}
    ${ground("#ffffff")}`,

  mossgolem: `${sky("#d8ecd0")}
    <polygon points="6,170 6,64 20,56 30,66 42,58 42,170" fill="#c8c0ae" stroke="auto" />
    <polygon points="158,170 158,96 172,90 194,100 194,170" fill="#c8c0ae" stroke="auto" />
    <ellipse cx="22" cy="66" rx="16" ry="6" fill="#7ab86a" />
    <ellipse cx="176" cy="98" rx="18" ry="6" fill="#7ab86a" />
    <path d="M40 70 Q30 100 40 130 M160 104 Q170 130 162 150" stroke="#5f9a43" stroke-width="3" fill="none" />
    ${ground("#7ab86a")}`,

  galaxycat: `${sky("#1e1a40")}
    ${stars([[20, 60], [60, 18], [100, 34], [140, 12], [186, 90], [30, 120], [176, 130], [80, 70]])}
    ${orb(158, 46, 16, "#ff9ad5")}
    <ellipse cx="158" cy="46" rx="28" ry="7" transform="rotate(-20 158 46)" stroke="#ffd8a8" stroke-width="3" fill="none" />
    ${orb(34, 34, 9, "#7fd6ff")}
    ${ground("#6a5aa8")}
    <ellipse cx="30" cy="178" rx="9" ry="3.5" fill="#54468a" />
    <ellipse cx="172" cy="174" rx="11" ry="4" fill="#54468a" />`,
};

// ----- Animated extras -----
// A little extra that plays in a pet's scene when its trait is working:
// the Owl's moon pulses, the Dragon breathes fire...
// The "x-..." classes are animations defined in style.css. A shape that
// moves is wrapped in a <g> with that class, so the animation's movement
// doesn't clash with the shape's own position.
// "animation-delay" starts copies at different times, so they don't move in sync.

const STAR = "l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z";   // a small 4-point star

// Lets a list of copies start one after another: delay(2) = "animation-delay: 0.6s" etc.
function delay(n, step = 0.3) {
  return `style="animation-delay: ${(n * step).toFixed(2)}s"`;
}

// A soft glowing circle that pulses (for suns and moons)
function pulseGlow(x, y, r, color) {
  return `<circle class="x-pulse" cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="0.5" />`;
}

// Twinkling stars at a list of [x, y] spots
function twinkles(points, color) {
  return points.map(([x, y], i) =>
    `<path class="x-twinkle" ${delay(i, 0.4)} d="M${x - 2} ${y} ${STAR}" fill="${color}" />`).join("");
}

// Little dots that float up from a list of [x, y] spots
function risers(points, color, r = 2.5) {
  return points.map(([x, y], i) =>
    `<g class="x-rise" ${delay(i, 0.5)}><circle cx="${x}" cy="${y}" r="${r}" fill="${color}" /></g>`).join("");
}

const SCENE_EXTRAS = {
  // --- Real animals ---
  fox: `<g class="x-spin" style="transform-origin: 100px 44px">
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
        const r = Math.PI * a / 180;
        return `<line x1="${100 + 28 * Math.cos(r)}" y1="${44 + 28 * Math.sin(r)}" x2="${100 + 36 * Math.cos(r)}"
          y2="${44 + 36 * Math.sin(r)}" stroke="#ffb02e" stroke-width="4" stroke-linecap="round" />`;
      }).join("")}
    </g>`,

  cat: `<polygon class="x-glow" points="64,74 98,74 56,172 6,172" fill="#fff3b0" />`,

  bunny: twinkles([[24, 138], [178, 142], [40, 166], [60, 30], [150, 24]], "#ffd84d"),

  bear: [0, 1, 2].map(i => `<g class="x-rise" ${delay(i, 1)}>
      <text x="${144 + i * 8}" y="60" font-size="${12 + i * 3}" font-weight="700" fill="#5a6a7a">z</text></g>`).join(""),

  owl: `${pulseGlow(158, 40, 28, "#fff3b0")} ${twinkles([[40, 30], [118, 34], [186, 82]], "#fff6c2")}`,

  penguin: `${pulseGlow(160, 56, 28, "#ffd0a0")}`,

  // NEW (2026-12-12)
  // Autumn leaves drift down onto the garden
  hedgehog: [30, 70, 150, 184].map((x, i) => `<g class="x-fall" ${delay(i, 0.8)}>
      <ellipse cx="${x}" cy="40" rx="5" ry="3" fill="${i % 2 ? "#e0782f" : "#d9a13a"}" /></g>`).join(""),
  // Ripples spread around the lily pads
  frog: [[40, 178], [166, 172]].map(([x, y], i) =>
    `<ellipse class="x-ripple" ${delay(i, 1.1)} cx="${x}" cy="${y}" rx="18" ry="6"
              stroke="#ffffff" stroke-width="2" fill="none" />`).join(""),

  // --- Mythical creatures ---
  // Puffs of fire leave its mouth and grow as they fly off to the side
  dragon: [0, 1, 2].map(i => `<g class="x-breath" ${delay(i, 0.45)}>
      <ellipse cx="128" cy="150" rx="15" ry="10" fill="#ff7a2a" stroke="auto" />
      <ellipse cx="125" cy="151" rx="8" ry="5" fill="#ffd84d" /></g>`).join("")
    + twinkles([[28, 172], [176, 172]], "#fff6c2"),

  unicorn: twinkles([30, 70, 110, 150].map(a =>
    [100 - 72 * Math.cos(Math.PI * a / 180), 160 - 72 * Math.sin(Math.PI * a / 180)]), "#ffffff"),

  phoenix: risers([[18, 150], [26, 140], [30, 152], [172, 150], [180, 140], [186, 152]], "#ffb02e"),

  // Floating blue spirit flames
  spiritfox: [[62, 32], [140, 24], [100, 14]].map(([x, y], i) => `<g class="x-float" ${delay(i, 0.8)}>
      <path d="M${x} ${y - 10} Q${x + 7} ${y} ${x + 4} ${y + 5} Q${x} ${y + 8} ${x - 4} ${y + 5} Q${x - 7} ${y} ${x} ${y - 10} Z"
            fill="#9cc8ff" stroke="auto" /></g>`).join(""),

  kraken: risers([[26, 176], [40, 182], [162, 178], [178, 182], [100, 60]], "#d8f4ff", 4),

  // A tumbleweed rolls across the ground
  jackalope: `<g class="x-drift" style="animation-duration: 5s"><g class="x-roll">
      <circle cx="0" cy="180" r="9" fill="#c9a070" stroke="auto" />
      <path d="M-6 176 Q0 186 6 176 M-4 184 Q0 172 5 184" stroke="#8a6a3a" stroke-width="1.5" fill="none" />
    </g></g>`,

  griffin: `<g class="x-drift" style="animation-duration: 8s">
      <path d="M0 40 q6 -6 12 0 q6 -6 12 0" stroke="#4a5a6a" stroke-width="2.5" fill="none" />
      <path d="M-30 24 q5 -5 10 0 q5 -5 10 0" stroke="#4a5a6a" stroke-width="2.5" fill="none" /></g>`,

  yeti: [14, 40, 70, 96, 126, 150, 176, 192].map((x, i) => `<g class="x-fall" ${delay(i, 0.5)}>
      <circle cx="${x}" cy="0" r="2.8" fill="#ffffff" stroke="auto" /></g>`).join(""),

  // The haunted house windows flicker, and a bat flaps across the sky
  ghost: `<rect class="x-flicker" x="152" y="92" width="11" height="14" fill="#fffbd0" />
    <rect class="x-flicker" style="animation-delay: 0.7s" x="173" y="92" width="11" height="14" fill="#fffbd0" />
    <g class="x-drift" style="animation-duration: 7s">
      <path d="M0 30 Q-6 22 -14 26 Q-10 30 -12 34 Q-6 30 0 34 Q6 30 12 34 Q10 30 14 26 Q6 22 0 30 Z" fill="#2a2440" /></g>`,

  slime: risers([[20, 90], [30, 86], [170, 110], [182, 112]], "#f0c8ff", 2.2),

  // Lightning flashes across the sky
  thunderbird: `<rect class="x-flash" x="0" y="0" width="200" height="200" fill="#ffffff" opacity="0.6" />
    <polygon class="x-flash" style="animation-delay: 0.1s" points="168,40 156,74 166,74 158,104 182,66 170,66 178,40"
             fill="#fff3a0" stroke="auto" />`,

  // New sprouts pop up from the soil
  mandrake: [62, 138, 100].map((x, i) => `<g class="x-pop" ${delay(i, 0.6)}>
      <path d="M${x} 176 L${x} 168" stroke="#5f9a43" stroke-width="2.5" />
      <ellipse cx="${x - 4}" cy="166" rx="5" ry="3" fill="#7cc35b" />
      <ellipse cx="${x + 4}" cy="166" rx="5" ry="3" fill="#7cc35b" /></g>`).join(""),

  // Lava blobs shoot out of the volcano
  imp: [-14, 0, 12].map((dx, i) => `<g class="x-erupt" style="--dx: ${dx}px; animation-delay: ${i * 0.5}s">
      <circle cx="54" cy="64" r="4.5" fill="#ff7a2a" stroke="auto" /></g>`).join(""),

  // Ripples spread across the pond
  kappa: [[40, 180], [164, 176]].map(([x, y], i) =>
    `<ellipse class="x-ripple" ${delay(i, 1.1)} cx="${x}" cy="${y}" rx="18" ry="6"
              stroke="#ffffff" stroke-width="2" fill="none" />`).join(""),

  // --- NEW (2026-12-12): Six more mythical creatures ---
  // Sparkles twinkle around the toadstools
  fairy: twinkles([[24, 120], [176, 132], [40, 70], [160, 64], [100, 30]], "#ffd84d"),
  // Little blue lights float up from the swamp
  wisp: risers([[30, 168], [62, 178], [140, 176], [172, 166]], "#9fe0ff", 3),
  // The moon glows and the stars twinkle
  owlbear: pulseGlow(160, 48, 24, "#fff6d0") + twinkles([[40, 30], [96, 20], [124, 52]], "#fff6c2"),
  // The torch flickers and the gold glints
  mimic: `<g class="x-flicker">${flame(28, 74, 0.8, "#ffd06b")}</g>` + twinkles([[150, 168], [176, 176], [34, 180]], "#fff2a8"),
  // Leaves drift down past the shrine gate
  tanuki: [60, 120, 160, 186].map((x, i) => `<g class="x-fall" ${delay(i, 0.9)}>
      <ellipse cx="${x}" cy="30" rx="5" ry="3" fill="#6fbf5a" /></g>`).join(""),
  // Rings spread across the loch
  nessie: [[30, 178], [170, 176], [100, 190]].map(([x, y], i) =>
    `<ellipse class="x-ripple" ${delay(i, 0.9)} cx="${x}" cy="${y}" rx="18" ry="5"
              stroke="#ffffff" stroke-width="2" fill="none" />`).join(""),

  // --- NEW (2026-12-12): Seasonal creatures ---
  // Snow falls and the tree's lights twinkle
  reindeer: [20, 56, 96, 140, 180].map((x, i) => `<g class="x-fall" ${delay(i, 0.7)}>
      <circle cx="${x}" cy="0" r="2.8" fill="#ffffff" /></g>`).join("")
    + twinkles([[18, 120], [34, 140], [24, 100], [30, 160]], "#ffd84d"),

  // Blossom petals drift down
  lamb: [20, 44, 64, 150, 180].map((x, i) => `<g class="x-fall" ${delay(i, 0.8)}>
      <ellipse cx="${x}" cy="40" rx="4" ry="2.5" fill="#ff9ac8" /></g>`).join(""),

  // Waves foam and a seagull glides by
  crab: `<g class="x-drift" style="animation-duration: 8s">
      <path d="M0 70 q6 -6 12 0 q6 -6 12 0" stroke="#ffffff" stroke-width="3" fill="none" /></g>
    <ellipse class="x-ripple" cx="60" cy="140" rx="20" ry="4" stroke="#ffffff" stroke-width="2" fill="none" />
    <ellipse class="x-ripple" style="animation-delay: 1.1s" cx="150" cy="134" rx="18" ry="4"
             stroke="#ffffff" stroke-width="2" fill="none" />`,

  // Leaves tumble down
  pumpkin: [16, 50, 140, 170, 190].map((x, i) => `<g class="x-fall" ${delay(i, 0.8)}>
      <ellipse cx="${x}" cy="30" rx="6" ry="3.5" fill="${i % 2 ? "#d9473f" : "#f2a93b"}" /></g>`).join("")
    + pulseGlow(150, 44, 30, "#ffe3a0"),

  // --- Secret creatures ---
  moonmoth: `${pulseGlow(100, 48, 52, "#fff3b0")} ${twinkles([[24, 40], [176, 30], [160, 90]], "#fff6c2")}`,

  cloudwhale: `<g class="x-drift" style="animation-duration: 14s">${cloud(-20, 70)}</g>
    <g class="x-drift" style="animation-duration: 11s; animation-delay: -5s">${cloud(-20, 130)}</g>`,

  // Fireflies drift around the ruins
  mossgolem: [[24, 40], [50, 100], [174, 70], [160, 130], [100, 24]].map(([x, y], i) => `<g class="x-float" ${delay(i, 0.6)}>
      <circle cx="${x}" cy="${y}" r="3" fill="#e8ff8a" /></g>`).join(""),

  // A shooting star streaks across space
  galaxycat: `<g class="x-shoot">
      <path d="M0 20 L-26 10" stroke="#fff6c2" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="0" cy="20" r="3" fill="#ffffff" /></g>
    ${twinkles([[60, 18], [140, 12], [30, 120]], "#fff6c2")}`,
};
