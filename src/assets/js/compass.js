// Redraws the BuddyFinder screen (160 x 80 pixels) with the visitor as the buddy.
// Like the real firmware, it shows NO PEER after 10 seconds without a new position.

const canvas = document.querySelector(".compass canvas");
const ctx = canvas.getContext("2d");
const isLost = "lost" in canvas.dataset;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const PEER_TIMEOUT_MS = 10_000;
const CENTER = { x: 39, y: 40 };
const RADIUS = 33;
const WHITE = "#f4f4f4";
const YELLOW = "#d8f23c";
const ORANGE = "#ff9a3c";
const RED = "#ff5a4a";

// 5x7 font. Each byte is one column, with the lowest bit at the top.
const FONT = {
  0: "3e5149453e", 1: "00427f4000", 2: "4261514946", 3: "2141454b31", 4: "1814127f10",
  5: "2745454539", 6: "3c4a494930", 7: "0171090503", 8: "3649494936", 9: "064949291e",
  A: "7e1111117e", B: "7f49494936", C: "3e41414122", D: "7f4141221c", E: "7f49494941",
  F: "7f09090901", G: "3e4149497a", H: "7f0808087f", I: "00417f4100", J: "2040413f01",
  K: "7f08142241", L: "7f40404040", M: "7f020c027f", N: "7f0408107f", O: "3e4141413e",
  P: "7f09090906", Q: "3e4151215e", R: "7f09192946", S: "4649494931", T: "01017f0101",
  U: "3f4040403f", V: "1f2040201f", W: "3f4038403f", X: "6314081463", Y: "0708700807",
  Z: "6151494543", p: "7c14141408", x: "4428102844", m: "7c04180478",
};

function drawText(text, x, y, color, scale = 1) {
  ctx.fillStyle = color;
  for (const char of text) {
    const columns = FONT[char];
    for (let col = 0; columns && col < 5; col++) {
      const bits = parseInt(columns.slice(col * 2, col * 2 + 2), 16);
      for (let row = 0; row < 7; row++) {
        if (bits & (1 << row)) ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
    x += 6 * scale;
  }
}

function drawLine([x0, y0], [x1, y1], color) {
  ctx.fillStyle = color;
  const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ctx.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 2, 2);
  }
}

function pointFrom(bearing, distance) {
  const rad = (bearing * Math.PI) / 180;
  return [CENTER.x + distance * Math.sin(rad), CENTER.y - distance * Math.cos(rad)];
}

function drawRing() {
  ctx.fillStyle = WHITE;
  for (let bearing = 0; bearing < 360; bearing += 0.5) {
    const [x, y] = pointFrom(bearing, RADIUS);
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

function drawNeedle(bearing) {
  const tip = pointFrom(bearing, 21);
  drawLine(pointFrom(bearing, -12), tip, ORANGE);
  drawLine(tip, pointFrom(bearing + 24, 14), ORANGE);
  drawLine(tip, pointFrom(bearing - 24, 14), ORANGE);
}

// Until the visitor moves, show the reading from the photo on the project page.
// The "page not found" page never finds a peer.
const shown = { bearing: 282, distance: 8, unit: "m", section: "", hasPeer: !isLost };
let target = shown.bearing;
let frame = 0;
let peerTimer = 0;

function draw() {
  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawRing();
  drawText("N", CENTER.x - 2, CENTER.y - 31, RED);
  drawText("S", CENTER.x - 2, CENTER.y + 25, WHITE);
  drawText("W", CENTER.x - 31, CENTER.y - 3, WHITE);
  drawText("E", CENTER.x + 27, CENTER.y - 3, WHITE);

  drawText(shown.section.toUpperCase(), 86, 8, WHITE);
  if (shown.hasPeer) {
    drawNeedle(shown.bearing);
    drawText(`${shown.distance}${shown.unit}`, 86, 24, WHITE, 2);
    drawText(`BRG ${Math.round(shown.bearing) % 360}`, 86, 48, WHITE);
    drawText("PEER OK", 86, 62, YELLOW);
  } else {
    drawText("NO PEER", 86, 62, RED);
  }
}

function animate() {
  const turn = ((target - shown.bearing + 540) % 360) - 180;
  const done = Math.abs(turn) < 0.5 || reducedMotion.matches;
  shown.bearing = done ? target : (shown.bearing + turn * 0.2 + 360) % 360;
  draw();
  frame = done ? 0 : requestAnimationFrame(animate);
}

function pointAt(x, y, section = "") {
  const box = canvas.getBoundingClientRect();
  const scale = box.width / canvas.width;
  const dx = x - (box.left + CENTER.x * scale);
  const dy = y - (box.top + CENTER.y * scale);

  target = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  Object.assign(shown, { distance: Math.round(Math.hypot(dx, dy)), unit: "px", section, hasPeer: true });
  frame ||= requestAnimationFrame(animate);

  clearTimeout(peerTimer);
  peerTimer = setTimeout(() => {
    Object.assign(shown, { hasPeer: false, section: "" });
    draw();
  }, PEER_TIMEOUT_MS);
}

function onPointer(event) {
  const link = event.target.closest?.("[data-section]");
  pointAt(event.clientX, event.clientY, link?.dataset.section);
}
if (!isLost) {
  addEventListener("pointermove", onPointer);
  addEventListener("pointerdown", onPointer);
}

for (const link of document.querySelectorAll("[data-section]")) {
  link.addEventListener("focus", () => {
    if (!link.matches(":focus-visible")) return;
    const box = link.getBoundingClientRect();
    pointAt(box.left + box.width / 2, box.top + box.height / 2, link.dataset.section);
  });
}

draw();
