// NEW (2026-12-12): The share card.
//
// Makes a square picture (1080 × 1080, a good size for social media) of your pet
// in its study room, with its name and your study stats underneath. You can
// download it, or share it straight to an app on phones that support it.
//
// How it works:
//   1. Copy the room and the pet drawings (both SVG) into one bigger SVG,
//      along with the CSS rules they need (which parts show, how big the pet is).
//   2. Turn that SVG into an image and paint it onto a <canvas>, a blank
//      picture you can draw on with code.
//   3. Write the text on the canvas, then save the canvas as a PNG picture.

const shareButton = document.getElementById("share-button");
const shareDialog = document.getElementById("share-dialog");
const shareImage = document.getElementById("share-image");
const shareDownload = document.getElementById("share-download");
const shareNative = document.getElementById("share-native");
const shareClose = document.getElementById("share-close");
const shareShowcase = document.getElementById("share-showcase");   // NEW (2026-12-12)

const CARD_SIZE = 1080;
const ROOM_HEIGHT = 720;   // the room fills the top: 1080 × 720 keeps its 3:2 shape

// Collects the text of this app's own CSS rules, so the copied drawings
// look the same as on the page (e.g. the right parts showing for a Teen).
function appStyles() {
  let css = "";
  for (const sheet of document.styleSheets) {
    if (!sheet.href || !sheet.href.includes("pomodoro/style.css")) {
      continue;   // skip the fonts and the old shared stylesheet
    }
    for (const rule of sheet.cssRules) {
      css += rule.cssText + "\n";
    }
  }
  return css;
}

// Builds one SVG with the room and the pet, sitting where they sit on the page.
function buildCardSVG() {
  // The pet goes in its own frame (a nested <svg>) at the same spot as on the
  // page (see .stage .pet-area). Inside, a <g class="pet"> carries the pet's
  // stage and mood, so the stylesheet's ".pet[data-stage=...]" rules still work,
  // without the page's "make the pet fill the room" size rules getting in the way.
  const size = 0.34 * CARD_SIZE;
  const petFrame = `<svg x="${0.33 * CARD_SIZE}" y="${0.275 * ROOM_HEIGHT}" width="${size}" height="${size}"
      viewBox="0 0 200 200" overflow="visible">
      <g class="pet" data-stage="${pet.dataset.stage}" data-mood="${pet.dataset.mood}" data-state="idle">
        ${pet.innerHTML}
      </g>
    </svg>`;

  // The <style> uses the stylesheet's CSS; the <g class="stage"> wrapper lets rules
  // like ".stage[data-time='night'] .room-dim" (how dim the room is) still match.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_SIZE}" height="${ROOM_HEIGHT}">
    <style>${appStyles()}</style>
    <g class="stage" data-time="${stage.dataset.time}">
      <svg viewBox="0 0 600 400" width="${CARD_SIZE}" height="${ROOM_HEIGHT}">${room.innerHTML}</svg>
      ${petFrame}
    </g>
  </svg>`;
}

// Turns SVG text into an image the canvas can paint. It waits for the image
// to load, so it returns a "Promise" (a value that arrives a moment later).
function svgToImage(svgText) {
  return new Promise(function (resolve, reject) {
    const blob = new Blob([svgText], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = function () {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = reject;
    image.src = url;
  });
}

// Draws a rounded rectangle path (fill or stroke it afterwards)
function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

// Draws a stat "chip": a rounded box with an emoji, a big number and a label
function drawStat(ctx, x, y, width, emoji, value, label, color) {
  roundedRect(ctx, x, y, width, 104, 24);
  ctx.fillStyle = "#fff3e3";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ecd5bb";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = "600 40px Fredoka, sans-serif";
  ctx.fillText(emoji + " " + value, x + width / 2, y + 52);
  ctx.fillStyle = "#8a6a52";
  // CHANGED (2026-12-12): long labels (like "sessions · 12h 30m") shrink a little to fit
  let labelSize = 22;
  ctx.font = `500 ${labelSize}px Fredoka, sans-serif`;
  while (ctx.measureText(label).width > width - 16 && labelSize > 14) {
    labelSize = labelSize - 1;
    ctx.font = `500 ${labelSize}px Fredoka, sans-serif`;
  }
  ctx.fillText(label, x + width / 2, y + 86);
}

// NEW (2026-12-12): short focus time for the card, e.g. 325 -> "5h 25m", 50 -> "50m"
function shortMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return rest + "m";
  return hours + "h" + (rest > 0 ? " " + rest + "m" : "");
}

// Makes the whole share card and returns it as a canvas.
async function makeShareCard() {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_SIZE;
  canvas.height = CARD_SIZE;
  const ctx = canvas.getContext("2d");   // "ctx" = the drawing tools for this canvas

  // The pet's two colours (set in drawCurrentPet)
  const styles = getComputedStyle(document.body);
  const pet1 = styles.getPropertyValue("--pet1").trim();
  const pet2 = styles.getPropertyValue("--pet2").trim();

  // 1. The cream background
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(0, 0, CARD_SIZE, CARD_SIZE);

  // 2. The room and the pet
  await document.fonts.ready;
  const roomImage = await svgToImage(buildCardSVG());
  ctx.drawImage(roomImage, 0, 0, CARD_SIZE, ROOM_HEIGHT);
  // NEW (2026-12-12): up to 3 milestone badges you pinned in the Journal (achievements.js).
  // If you didn't pin any, nothing is drawn.
  await drawShowcase(ctx, CARD_SIZE);

  // A strip in the pet's colours between the room and the stats
  const strip = ctx.createLinearGradient(0, 0, CARD_SIZE, 0);
  strip.addColorStop(0, pet1);
  strip.addColorStop(1, pet2);
  ctx.fillStyle = strip;
  ctx.fillRect(0, ROOM_HEIGHT, CARD_SIZE, 10);

  // 3. The name and what kind of pet it is
  const species = findSpecies(data.pet.species);
  const stageName = STAGES[getStageIndex(data.pet.xp)].name;
  let kind = stageName + " " + species.name;
  if (data.pet.form) {
    kind = stageName + " " + PATHS[data.pet.form].emoji + " " + PATHS[data.pet.form].name + " " + species.name;
  }
  if (data.pet.shiny) {
    kind = "✨ Shiny " + kind;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#4a3426";
  ctx.font = "700 64px Fredoka, sans-serif";
  ctx.fillText(data.pet.name, 56, ROOM_HEIGHT + 86);
  ctx.fillStyle = pet1;
  ctx.font = "500 32px Fredoka, sans-serif";
  ctx.fillText(kind, 56, ROOM_HEIGHT + 132);

  // The date, top right of the text area
  ctx.textAlign = "right";
  ctx.fillStyle = "#a08670";
  ctx.font = "500 26px Fredoka, sans-serif";
  const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  ctx.fillText(today, CARD_SIZE - 56, ROOM_HEIGHT + 82);

  // 4. Four stats in a row
  const statY = ROOM_HEIGHT + 162;
  const gap = 20;
  const width = (CARD_SIZE - 112 - gap * 3) / 4;
  drawStat(ctx, 56, statY, width, "🔥", currentStreak(), "day streak", "#d9661a");
  // CHANGED (2026-12-12): also shows your real total focus time (breaks not included)
  drawStat(ctx, 56 + (width + gap), statY, width, "✅", data.totalSessions,
    "sessions · " + shortMinutes(data.focusMinutes), "#3f8f5a");
  drawStat(ctx, 56 + (width + gap) * 2, statY, width, "📚", countCollected() + "/" + SPECIES.length, "collected", "#5b6fd9");
  drawStat(ctx, 56 + (width + gap) * 3, statY, width, "🎀", earnedAccessories().length + "/" + ACCESSORIES.length, "accessories", "#c2458a");

  // 5. Where it's from
  ctx.textAlign = "center";
  ctx.fillStyle = "#a08670";
  ctx.font = "500 24px Fredoka, sans-serif";
  ctx.fillText("Study Pet Pomodoro · nicholassharyer-ui.github.io/pomodoro", CARD_SIZE / 2, CARD_SIZE - 26);

  return canvas;
}

// The PNG file of the card, ready to share or save
let shareFile = null;

// Opens the share pop-up with a fresh card
shareButton.addEventListener("click", async function () {
  shareImage.removeAttribute("src");
  shareShowcase.textContent = showcaseShareNote();   // NEW (2026-12-12): about pinned badges
  shareDialog.showModal();   // showModal() opens a <dialog> on top of the page
  const canvas = await makeShareCard();
  notePictureTaken();        // NEW (2026-12-12): the card worked! (a secret milestone)

  // A file name like "Bean-study-pet.png"
  const fileName = data.pet.name.replace(/[^a-z0-9]+/gi, "-") + "-study-pet.png";
  shareImage.src = canvas.toDataURL("image/png");
  shareDownload.href = shareImage.src;
  shareDownload.download = fileName;

  // toBlob gives the picture as a file, for the phone share menu
  canvas.toBlob(function (blob) {
    shareFile = new File([blob], fileName, { type: "image/png" });
    // Only show "Share" where the browser can share picture files (mostly phones)
    shareNative.hidden = !(navigator.canShare && navigator.canShare({ files: [shareFile] }));
  }, "image/png");
});

// Opens the phone's own share menu (Messages, Instagram, ...)
shareNative.addEventListener("click", function () {
  navigator.share({
    files: [shareFile],
    title: data.pet.name + " the study pet",
    text: "Studying with " + data.pet.name + "! 📚",
  }).catch(function () {
    // The person closed the share menu: nothing to do
  });
});

shareClose.addEventListener("click", function () {
  shareDialog.close();
});
