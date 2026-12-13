// NEW (2026-12-12): The cozy study room your pet lives in.
//
// The room is one big SVG drawing (600 wide, 400 tall) behind the pet:
// a window showing the REAL time of day, a wall clock showing the real time,
// a cork board, shelves, fairy lights, and a desk with a lamp, books and a mug.
//
// The time of day (dawn, day, sunset or night) changes:
//   - the sky in the window (colours, sun or moon, stars),
//   - how dim the room is, and whether the lamp, candle and fairy lights glow,
//   - the colours of the whole page (see body[data-time] in style.css).
// While you focus, the room dims a little more and the desk lamp switches on.

const stage = document.getElementById("stage");
const room = document.getElementById("room");

// The four times of day. Each one has its own sky, hills, clouds and sun/moon.
const TIMES_OF_DAY = {
  dawn: {
    sky: ["#9fb8ec", "#f5b3c4", "#ffd6a8"],   // top, middle, bottom of the sky
    hills: ["#c79ab0", "#a07a98"],
    cloud: "#ffe6ef",
    orb: { x: 250, y: 188, r: 16, color: "#ffd27a" },
  },
  day: {
    sky: ["#6fb6f0", "#a9d8fb", "#dff2ff"],
    hills: ["#8fcb84", "#62a86c"],
    cloud: "#ffffff",
    orb: { x: 348, y: 84, r: 15, color: "#ffe27a" },
  },
  sunset: {
    sky: ["#6b5ea8", "#e86f8a", "#f9a66b"],
    hills: ["#a8607a", "#7a4a6a"],
    cloud: "#ffc2a8",
    orb: { x: 345, y: 186, r: 18, color: "#ff9a5a" },
  },
  night: {
    sky: ["#141b42", "#24306a", "#3b3f7f"],
    hills: ["#2b3a5a", "#1f2a45"],
    cloud: "#7d86ad",
    orb: { x: 335, y: 88, r: 14, color: "#f4f1dc" },
  },
};

// Works out the time of day from the clock: dawn 5–8am, day 8am–5pm,
// sunset 5–8pm, night the rest.
// CHANGED (2026-12-12): you can pass an hour (0–23) to ask about another time;
// without one it uses the hour right now. The Milestone Journal uses this.
function timeOfDay(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "sunset";
  return "night";
}

// A point along a curved line (a "quadratic Bézier" curve) from a to b, bent
// towards control point c. t goes from 0 (at a) to 1 (at b). Used to hang the
// fairy-light bulbs along their sagging string.
function curvePoint(a, c, b, t) {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

// The fairy lights: a string sagging in 4 loops across the top of the wall,
// with little coloured bulbs that twinkle one after another.
function fairyLights() {
  const colors = ["#ffd36b", "#ff8fa3", "#8fd3ff", "#b6f09c"];
  let string = "";
  let bulbs = "";
  let n = 0;
  for (let i = 0; i < 4; i++) {
    const a = { x: i * 150, y: 6 };
    const b = { x: (i + 1) * 150, y: 6 };
    const c = { x: i * 150 + 75, y: 52 };       // pulling the middle down makes the sag
    string += `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y} `;
    for (let t = 0.14; t < 0.9; t += 0.18) {
      const p = curvePoint(a, c, b, t);
      const color = colors[n % colors.length];
      // --i staggers each bulb's twinkle so they don't all blink together
      bulbs += `<g style="--i:${n}">
        <circle class="bulb-glow" cx="${p.x}" cy="${p.y + 5}" r="10" fill="${color}" />
        <rect x="${p.x - 2}" y="${p.y - 1}" width="4" height="4" rx="1" fill="#5a6b4a" />
        <ellipse class="bulb" cx="${p.x}" cy="${p.y + 6}" rx="3.6" ry="4.6" fill="${color}" />
      </g>`;
      n++;
    }
  }
  return `<path d="${string}" fill="none" stroke="#5a6b4a" stroke-width="1.6" />${bulbs}`;
}

// A few stars for the night sky (they twinkle, see .star in style.css)
function nightStars() {
  const spots = [[225, 64], [262, 96], [286, 62], [318, 112], [372, 70], [356, 122], [240, 126], [380, 104]];
  return spots.map(function (s, i) {
    return `<path class="star" style="--i:${i}" d="M${s[0]} ${s[1] - 3} L${s[0] + 1} ${s[1] - 1} L${s[0] + 3} ${s[1]}
      L${s[0] + 1} ${s[1] + 1} L${s[0]} ${s[1] + 3} L${s[0] - 1} ${s[1] + 1} L${s[0] - 3} ${s[1]} L${s[0] - 1} ${s[1] - 1} Z" fill="#fff7d6" />`;
  }).join("");
}

// A fluffy cloud made of overlapping circles, at (x, y)
function windowCloud(x, y, scale) {
  return `<g class="cloud-shape" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="6" rx="26" ry="9" />
    <circle cx="-10" cy="0" r="10" /><circle cx="6" cy="-4" r="13" /><circle cx="18" cy="3" r="8" />
  </g>`;
}

// The clock's 12 little tick marks
function clockTicks() {
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const long = i % 3 === 0;
    ticks += `<line x1="0" y1="-27" x2="0" y2="${long ? -21 : -24}" stroke="#7a5236"
      stroke-width="${long ? 3 : 1.6}" stroke-linecap="round" transform="rotate(${i * 30})" />`;
  }
  return ticks;
}

// Draws the whole room into <svg id="room">.
function buildRoom() {
  room.innerHTML = `
    <defs>
      <linearGradient id="wall-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f8e6cf" /><stop offset="1" stop-color="#eccdaa" />
      </linearGradient>
      <!-- Soft wallpaper stripes, repeated across the wall -->
      <pattern id="wallpaper" width="30" height="30" patternUnits="userSpaceOnUse">
        <rect width="15" height="30" fill="#f3d9bb" opacity="0.55" />
        <circle cx="22.5" cy="15" r="1.6" fill="#e2b98f" opacity="0.6" />
      </pattern>
      <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
        <stop id="sky-top" offset="0" /><stop id="sky-mid" offset="0.6" /><stop id="sky-bottom" offset="1" />
      </linearGradient>
      <clipPath id="sky-clip"><rect x="210" y="50" width="180" height="172" rx="4" /></clipPath>
      <linearGradient id="curtain-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#e9a3a3" /><stop offset="0.5" stop-color="#f2bcb6" /><stop offset="1" stop-color="#d98289" />
      </linearGradient>
      <linearGradient id="desk-top-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d39a6a" /><stop offset="1" stop-color="#b27646" />
      </linearGradient>
      <linearGradient id="desk-front-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#96603a" /><stop offset="1" stop-color="#7a4a2a" />
      </linearGradient>
      <!-- The lamp's light: bright near the bulb, fading out towards the desk -->
      <linearGradient id="lamp-cone-grad" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.75" /><stop offset="1" stop-color="#ffd98a" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="lamp-pool-grad">
        <stop offset="0" stop-color="#ffe3a0" stop-opacity="0.8" /><stop offset="1" stop-color="#ffd98a" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="orb-glow-grad">
        <stop offset="0" stop-color="#fff6d0" stop-opacity="0.9" /><stop offset="1" stop-color="#fff6d0" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- The wall -->
    <rect width="600" height="400" fill="url(#wall-grad)" />
    <rect width="600" height="400" fill="url(#wallpaper)" />

    <!-- The window: the sky first, clipped to the glass, then the wooden frame on top -->
    <rect x="196" y="36" width="208" height="200" rx="10" fill="#a8744f" stroke="#7a5236" stroke-width="3" />
    <g clip-path="url(#sky-clip)">
      <rect x="210" y="50" width="180" height="172" fill="url(#sky-grad)" />
      <g id="sky-stars">${nightStars()}</g>
      <circle id="orb-glow" r="34" fill="url(#orb-glow-grad)" />
      <circle id="orb" />
      <!-- Moon craters (only shown at night) -->
      <g id="moon-craters" fill="#d9d3b4">
        <circle cx="330" cy="84" r="3" /><circle cx="339" cy="93" r="2.2" /><circle cx="328" cy="95" r="1.6" />
      </g>
      <g class="clouds">
        <g class="cloud cloud-a">${windowCloud(250, 82, 0.9)}</g>
        <g class="cloud cloud-b">${windowCloud(330, 128, 0.7)}</g>
      </g>
      <path id="hills-back" d="M210 198 Q250 176 292 194 Q340 172 390 190 L390 222 L210 222 Z" />
      <path id="hills-front" d="M210 210 Q262 194 312 210 Q352 200 390 208 L390 222 L210 222 Z" />
    </g>
    <rect x="296" y="50" width="8" height="172" fill="#a8744f" />
    <rect x="210" y="132" width="180" height="8" fill="#a8744f" />
    <!-- A shine on the glass -->
    <path d="M222 60 L240 60 L218 96 L218 66 Z" fill="white" opacity="0.25" />
    <rect x="184" y="230" width="232" height="12" rx="4" fill="#b98560" stroke="#7a5236" stroke-width="2.5" />

    <!-- The curtain rod and curtains, tied back at the sides -->
    <rect x="148" y="24" width="304" height="6" rx="3" fill="#7a5236" />
    <circle cx="148" cy="27" r="6.5" fill="#8f6240" stroke="#6b4428" stroke-width="2" />
    <circle cx="452" cy="27" r="6.5" fill="#8f6240" stroke="#6b4428" stroke-width="2" />
    <g stroke="#b8606a" stroke-width="2" stroke-linejoin="round">
      <path d="M154 30 L226 30 Q214 110 196 168 Q210 210 214 254 L154 254 Z" fill="url(#curtain-grad)" />
      <path d="M446 30 L374 30 Q386 110 404 168 Q390 210 386 254 L446 254 Z" fill="url(#curtain-grad)" />
    </g>
    <g stroke="#c9787f" stroke-width="1.5" fill="none" opacity="0.7">
      <path d="M176 34 Q178 110 174 166 M196 34 Q194 100 186 164" />
      <path d="M424 34 Q422 110 426 166 M404 34 Q406 100 414 164" />
    </g>
    <rect x="152" y="162" width="50" height="10" rx="5" fill="#e0a84f" stroke="#b07a2a" stroke-width="2" />
    <rect x="398" y="162" width="50" height="10" rx="5" fill="#e0a84f" stroke="#b07a2a" stroke-width="2" />

    <!-- The wall clock. JavaScript turns its hands to the real time. -->
    <g transform="translate(86 92)">
      <circle r="34" fill="#fffaf0" stroke="#7a5236" stroke-width="5" />
      ${clockTicks()}
      <line id="clock-hour" x1="0" y1="3" x2="0" y2="-15" stroke="#4a3426" stroke-width="4" stroke-linecap="round" />
      <line id="clock-minute" x1="0" y1="4" x2="0" y2="-23" stroke="#4a3426" stroke-width="2.6" stroke-linecap="round" />
      <circle r="3.5" fill="#d9665b" />
    </g>

    <!-- The cork board with sticky notes. The yellow note counts your sessions. -->
    <rect x="34" y="150" width="112" height="86" rx="6" fill="#cf9b62" stroke="#8a5a34" stroke-width="5" />
    <g fill="#b98550" opacity="0.5">
      <circle cx="60" cy="170" r="1.4" /><circle cx="120" cy="190" r="1.4" /><circle cx="84" cy="222" r="1.4" /><circle cx="130" cy="164" r="1.2" />
    </g>
    <g transform="rotate(-6 64 180)">
      <rect x="46" y="162" width="40" height="36" fill="#ffe27a" />
      <text id="note-count" x="66" y="186" text-anchor="middle" class="note-text"></text>
      <circle cx="66" cy="165" r="3" fill="#d9665b" />
    </g>
    <g transform="rotate(5 114 178)">
      <rect x="96" y="160" width="38" height="34" fill="#ffb3c7" />
      <path d="M103 172 H127 M103 179 H123 M103 186 H119" stroke="#c97a92" stroke-width="2" stroke-linecap="round" />
      <circle cx="115" cy="163" r="3" fill="#5b8fd9" />
    </g>
    <g transform="rotate(3 86 216)">
      <rect x="64" y="203" width="46" height="26" fill="#b8ebd0" />
      <path d="M70 212 l4 4 l8 -8 M88 213 H104 M70 222 H100" stroke="#5f9f7d" stroke-width="2" fill="none" stroke-linecap="round" />
      <circle cx="87" cy="206" r="3" fill="#e0a84f" />
    </g>

    <!-- The shelves on the right -->
    <g stroke="#6e4226" stroke-width="2">
      <rect x="452" y="128" width="130" height="9" rx="2" fill="#a8744f" />
      <path d="M466 137 L466 150 L478 137 Z M566 137 L566 150 L554 137 Z" fill="#8f6240" />
      <rect x="462" y="88" width="12" height="40" rx="2" fill="#d9665b" />
      <rect x="475" y="94" width="10" height="34" rx="2" fill="#5b8fd9" />
      <rect x="486" y="84" width="14" height="44" rx="2" fill="#e8b04a" />
      <rect x="501" y="92" width="11" height="36" rx="2" fill="#6fae8f" />
      <rect x="512" y="90" width="11" height="38" rx="2" fill="#9a6fd0" transform="rotate(14 523 128)" />
      <path d="M540 108 L568 108 L564 128 L544 128 Z" fill="#d9825b" />
    </g>
    <g fill="#6fae6a" stroke="#3f7a45" stroke-width="1.6">
      <ellipse cx="546" cy="96" rx="6" ry="13" transform="rotate(-25 546 96)" />
      <ellipse cx="562" cy="96" rx="6" ry="13" transform="rotate(25 562 96)" />
      <ellipse cx="554" cy="90" rx="6" ry="15" />
    </g>
    <g stroke="#6e4226" stroke-width="2">
      <rect x="452" y="206" width="130" height="9" rx="2" fill="#a8744f" />
      <path d="M466 215 L466 228 L478 215 Z M566 215 L566 228 L554 215 Z" fill="#8f6240" />
      <rect x="462" y="194" width="60" height="12" rx="2" fill="#6fae8f" />
      <rect x="466" y="182" width="52" height="12" rx="2" fill="#e8b04a" />
      <rect x="460" y="170" width="56" height="12" rx="2" fill="#d9665b" />
      <rect x="538" y="184" width="22" height="22" rx="4" fill="#f3efe6" opacity="0.9" />
      <rect x="541" y="190" width="16" height="16" rx="2" fill="#f7d8a0" />
    </g>
    <line x1="549" y1="190" x2="549" y2="184" stroke="#4a3426" stroke-width="1.5" />

    <!-- The desk -->
    <rect x="0" y="292" width="600" height="22" fill="url(#desk-top-grad)" />
    <line x1="0" y1="293" x2="600" y2="293" stroke="#e6b98a" stroke-width="2" />
    <rect x="0" y="314" width="600" height="86" fill="url(#desk-front-grad)" />
    <g stroke="#5e3920" stroke-width="1.5" fill="none" opacity="0.35">
      <path d="M20 336 Q120 330 190 338 M410 330 Q500 340 590 332 M30 372 Q100 366 180 376 M420 368 Q520 374 590 364" />
    </g>
    <rect x="210" y="330" width="180" height="48" rx="6" fill="#9c6540" stroke="#6e4226" stroke-width="2.5" />
    <rect x="276" y="350" width="48" height="8" rx="4" fill="#e8c07a" stroke="#b08440" stroke-width="1.5" />

    <!-- The desk lamp -->
    <g stroke="#2f6b64" stroke-width="2.5" stroke-linejoin="round">
      <ellipse cx="92" cy="291" rx="34" ry="8" fill="#4fa39a" />
      <path d="M92 287 L110 232 L148 200" fill="none" stroke="#3f8f86" stroke-width="7" stroke-linecap="round" />
      <circle cx="110" cy="232" r="5.5" fill="#4fa39a" />
      <g transform="translate(152 196) rotate(25)">
        <path d="M-24 -16 L24 -16 L34 16 L-34 16 Z" fill="#4fa39a" />
        <path d="M-24 -16 L24 -16" stroke="#7fc9bf" stroke-width="3" />
      </g>
    </g>

    <!-- Books lying on the desk -->
    <g stroke="#6e4226" stroke-width="2">
      <rect x="168" y="279" width="62" height="13" rx="2" fill="#6fae8f" />
      <rect x="172" y="266" width="56" height="13" rx="2" fill="#d9665b" />
      <rect x="166" y="253" width="58" height="13" rx="2" fill="#5b8fd9" />
    </g>
    <path d="M176 259 H214 M180 272 H220" stroke="white" stroke-width="2" opacity="0.5" />

    <!-- The mug, with steam that curls up -->
    <g class="steam" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round">
      <path style="--i:0" d="M446 254 q-6 -9 0 -18 q6 -9 0 -18" />
      <path style="--i:1" d="M456 252 q-6 -9 0 -18 q6 -9 0 -18" />
      <path style="--i:2" d="M466 254 q-6 -9 0 -18 q6 -9 0 -18" />
    </g>
    <g stroke="#b8a690" stroke-width="2.5">
      <path d="M472 268 q16 0 16 11 q0 11 -16 9" fill="none" stroke-width="5" />
      <rect x="438" y="260" width="36" height="32" rx="7" fill="#f6f1e7" />
      <ellipse cx="456" cy="262" rx="15" ry="3.4" fill="#7a4a2a" stroke="none" />
    </g>
    <path d="M456 284 l-6 -6 a3.4 3.4 0 0 1 6 -4 a3.4 3.4 0 0 1 6 4 Z" fill="#ff8fa3" />

    <!-- The pencil cup -->
    <g stroke-linecap="round" stroke-width="4">
      <line x1="506" y1="262" x2="502" y2="236" stroke="#e8b04a" />
      <line x1="514" y1="262" x2="518" y2="232" stroke="#5b8fd9" />
      <line x1="522" y1="262" x2="530" y2="240" stroke="#d9665b" />
    </g>
    <rect x="500" y="258" width="30" height="34" rx="5" fill="#9a6fd0" stroke="#6e4aa0" stroke-width="2.5" />

    <!-- A little succulent -->
    <g fill="#8fcb84" stroke="#4f8f55" stroke-width="1.6">
      <ellipse cx="556" cy="262" rx="5" ry="11" transform="rotate(-30 556 262)" />
      <ellipse cx="572" cy="262" rx="5" ry="11" transform="rotate(30 572 262)" />
      <ellipse cx="564" cy="258" rx="5" ry="12" />
    </g>
    <path d="M548 270 L580 270 L576 292 L552 292 Z" fill="#e0a84f" stroke="#a87a30" stroke-width="2.5" />

    <!-- Everything above is dimmed at night and during focus... -->
    <rect class="room-dim" width="600" height="400" fill="#1e1433" />

    <!-- ...and the lights are drawn after the dimming, so they glow -->
    <g class="lamp-light">
      <polygon points="114,196 176,225 318,304 92,304" fill="url(#lamp-cone-grad)" />
      <ellipse cx="200" cy="298" rx="140" ry="18" fill="url(#lamp-pool-grad)" />
      <ellipse cx="146" cy="212" rx="14" ry="8" fill="#fff4c8" transform="rotate(25 146 212)" />
    </g>
    <g class="candle-light">
      <ellipse cx="549" cy="182" rx="12" ry="14" fill="#ffd98a" opacity="0.35" />
      <path class="candle-flame" d="M549 177 q-4 5 0 9 q4 -4 0 -9 Z" fill="#ffb347" />
    </g>
    <g class="fairy-lights">${fairyLights()}</g>
  `;
  updateRoom();
}

// Brings the room up to date: the sky, the clock, and the note on the cork board.
function updateRoom() {
  const time = timeOfDay();
  const look = TIMES_OF_DAY[time];

  // data-time on the page and the stage lets style.css change colours and lights
  document.body.dataset.time = time;
  if (stage) {
    stage.dataset.time = time;
  }
  if (!room.firstChild) {
    return;   // the room hasn't been drawn yet
  }

  document.getElementById("sky-top").setAttribute("stop-color", look.sky[0]);
  document.getElementById("sky-mid").setAttribute("stop-color", look.sky[1]);
  document.getElementById("sky-bottom").setAttribute("stop-color", look.sky[2]);
  document.getElementById("hills-back").setAttribute("fill", look.hills[0]);
  document.getElementById("hills-front").setAttribute("fill", look.hills[1]);
  room.querySelectorAll(".cloud-shape").forEach(function (cloud) {
    cloud.setAttribute("fill", look.cloud);
  });

  // The sun or moon
  const orb = document.getElementById("orb");
  orb.setAttribute("cx", look.orb.x);
  orb.setAttribute("cy", look.orb.y);
  orb.setAttribute("r", look.orb.r);
  orb.setAttribute("fill", look.orb.color);
  const glow = document.getElementById("orb-glow");
  glow.setAttribute("cx", look.orb.x);
  glow.setAttribute("cy", look.orb.y);
  document.getElementById("moon-craters").style.display = time === "night" ? "" : "none";
  document.getElementById("sky-stars").style.display = time === "night" ? "" : "none";

  // The clock hands: the minute hand turns 6° a minute, the hour hand 30° an hour
  const now = new Date();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12 + minutes / 60;
  document.getElementById("clock-minute").setAttribute("transform", "rotate(" + minutes * 6 + ")");
  document.getElementById("clock-hour").setAttribute("transform", "rotate(" + hours * 30 + ")");

  // The yellow sticky note keeps count of your finished sessions
  if (typeof data !== "undefined" && data) {
    document.getElementById("note-count").textContent = data.totalSessions + " ✓";
  }
}

// Confetti! Little coloured pieces burst out over the room when a session ends.
function burstConfetti() {
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const styles = getComputedStyle(document.body);
  const colors = [styles.getPropertyValue("--pet1"), styles.getPropertyValue("--pet2"), "#ffd36b", "#ff8fa3", "#8fd3ff"];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = (10 + Math.random() * 80) + "%";
    piece.style.background = colors[i % colors.length];
    // Each piece drifts sideways and spins by its own random amount
    piece.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
    piece.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
    piece.style.animationDelay = (Math.random() * 0.3) + "s";
    stage.appendChild(piece);
    piece.addEventListener("animationend", function () { piece.remove(); });
  }
}

// Draw the room and set the page's time-of-day colours straight away (even on
// the egg picker), then check the clock again every 30 seconds.
buildRoom();
setInterval(updateRoom, 30000);
