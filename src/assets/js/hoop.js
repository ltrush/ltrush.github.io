// A small basketball game. Drag back to aim, release to shoot.
// Everything is in canvas units (640 x 400) and seconds.

const GRAVITY = 1400;
const BALL_RADIUS = 17;
const FLOOR = 372;
const RIM = { left: 508, right: 562, y: 168 };
const BACKBOARD = { x: 570, top: 88, bottom: 182 };
const MAX_PULL = 170;
const POWER = 6.6;
const STEP = 1 / 240;

for (const game of document.querySelectorAll('[data-game="hoop"]')) {
  const canvas = game.querySelector("canvas");
  const status = game.querySelector("[role=status]");
  const ctx = canvas.getContext("2d");
  const scheme = matchMedia("(prefers-color-scheme: dark)");

  const ball = { x: 0, y: 0, vx: 0, vy: 0, spin: 0 };
  let pull = null; // How far back the ball is pulled, as { x, y }
  let dragStart = null;
  let flying = false;
  let scored = false;
  let bounces = 0;
  let restUntil = 0;
  let net = 0;
  let made = 0;
  let streak = 0;
  let best = 0;
  let frame = 0;
  let last = 0;

  const launchSpeed = () => ({ vx: -pull.x * POWER, vy: -pull.y * POWER });

  function placeBall() {
    Object.assign(ball, { x: 70 + Math.random() * 260, y: 290, vx: 0, vy: 0, spin: 0 });
    flying = scored = false;
    bounces = 0;
    restUntil = 0;
  }

  function shoot() {
    if (!pull || Math.hypot(pull.x, pull.y) < 12) {
      pull = null;
      return draw();
    }
    Object.assign(ball, launchSpeed());
    pull = null;
    flying = true;
    last = performance.now();
    frame ||= requestAnimationFrame(tick);
  }

  function finishShot() {
    if (!scored) streak = 0;
    const shots = made === 1 ? "1 shot made" : `${made} shots made`;
    status.textContent = scored
      ? `Nice! ${shots}, ${streak} in a row. Best streak: ${best}.`
      : `Missed. ${shots}. Best streak: ${best}.`;
    placeBall();
  }

  // Bounce off a single point, which is all the two sides of the rim are
  function bounceOff(x, y) {
    const dx = ball.x - x;
    const dy = ball.y - y;
    const distance = Math.hypot(dx, dy);
    if (distance >= BALL_RADIUS || distance === 0) return;
    const nx = dx / distance;
    const ny = dy / distance;
    ball.x = x + nx * BALL_RADIUS;
    ball.y = y + ny * BALL_RADIUS;
    const into = ball.vx * nx + ball.vy * ny;
    if (into < 0) {
      ball.vx -= 1.55 * into * nx;
      ball.vy -= 1.55 * into * ny;
    }
  }

  function step() {
    const previousY = ball.y;
    ball.vy += GRAVITY * STEP;
    ball.x += ball.vx * STEP;
    ball.y += ball.vy * STEP;
    ball.spin += (ball.vx / BALL_RADIUS) * STEP * 0.5;

    if (previousY < RIM.y && ball.y >= RIM.y && ball.x > RIM.left && ball.x < RIM.right && !scored) {
      scored = true;
      made += 1;
      streak += 1;
      best = Math.max(best, streak);
      net = 1;
      ball.vx *= 0.35;
      ball.vy *= 0.6;
    }

    bounceOff(RIM.left, RIM.y);
    bounceOff(RIM.right, RIM.y);

    const besideBoard = ball.y > BACKBOARD.top && ball.y < BACKBOARD.bottom;
    if (besideBoard && ball.vx > 0 && ball.x + BALL_RADIUS > BACKBOARD.x && ball.x < BACKBOARD.x) {
      ball.x = BACKBOARD.x - BALL_RADIUS;
      ball.vx *= -0.6;
    }

    if (ball.y + BALL_RADIUS > FLOOR && ball.vy > 0) {
      ball.y = FLOOR - BALL_RADIUS;
      ball.vy *= -0.62;
      ball.vx *= 0.8;
      bounces += 1;
    }
  }

  function tick(now) {
    const elapsed = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (let t = 0; t < elapsed; t += STEP) step();
    net = Math.max(0, net - elapsed * 2);

    const gone = ball.x < -40 || ball.x > canvas.width + 40;
    if (!restUntil && (gone || bounces >= 2)) restUntil = now + 250;
    if (restUntil && now > restUntil) finishShot();

    draw();
    frame = flying ? requestAnimationFrame(tick) : 0;
  }

  function line(points, width, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function draw() {
    const style = getComputedStyle(canvas);
    const ink = style.color;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = ctx.lineJoin = "round";

    line([[0, FLOOR], [canvas.width, FLOOR]], 3, ink);
    line([[606, FLOOR], [606, 140], [BACKBOARD.x + 4, 140]], 5, ink);
    line([[BACKBOARD.x + 3, BACKBOARD.top], [BACKBOARD.x + 3, BACKBOARD.bottom]], 6, ink);

    drawBall();

    // The net swings down and out for a moment after a made shot
    const depth = 44 + net * 14;
    const flare = Math.sin(net * Math.PI) * 6;
    for (let i = 0; i <= 4; i++) {
      const top = RIM.left + ((RIM.right - RIM.left) * i) / 4;
      const bottom = (x) => RIM.left + 11 - flare + ((RIM.right - RIM.left - 22 + flare * 2) * x) / 4;
      if (i < 4) line([[top, RIM.y], [bottom(i + 1), RIM.y + depth]], 1.5, ink);
      if (i > 0) line([[top, RIM.y], [bottom(i - 1), RIM.y + depth]], 1.5, ink);
    }
    line([[RIM.left, RIM.y], [RIM.right + 8, RIM.y]], 5, "#d8432b");
  }

  function drawBall() {
    let { x, y } = ball;
    if (pull) {
      const { vx, vy } = launchSpeed();
      ctx.fillStyle = getComputedStyle(canvas).color;
      for (let t = 0.05; t < 0.4; t += 0.05) {
        ctx.beginPath();
        ctx.arc(ball.x + vx * t, ball.y + vy * t + (GRAVITY * t * t) / 2, 3, 0, 7);
        ctx.fill();
      }
      x += pull.x * 0.35;
      y += pull.y * 0.35;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ball.spin);
    ctx.beginPath();
    ctx.arc(0, 0, BALL_RADIUS, 0, 7);
    ctx.fillStyle = "#e8792b";
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = "#3a1c08";
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(-BALL_RADIUS, 0);
    ctx.lineTo(BALL_RADIUS, 0);
    ctx.moveTo(0, -BALL_RADIUS);
    ctx.lineTo(0, BALL_RADIUS);
    ctx.moveTo(-6, 0);
    ctx.arc(-22, 0, 16, 0, 1.2);
    ctx.moveTo(-6, 0);
    ctx.arc(-22, 0, 16, 0, -1.2, true);
    ctx.moveTo(6, 0);
    ctx.arc(22, 0, 16, Math.PI, Math.PI - 1.2, true);
    ctx.moveTo(6, 0);
    ctx.arc(22, 0, 16, Math.PI, Math.PI + 1.2);
    ctx.stroke();
    ctx.restore();
  }

  function setPull(x, y) {
    const length = Math.hypot(x, y) || 1;
    const scale = Math.min(1, MAX_PULL / length);
    pull = { x: x * scale, y: y * scale };
    draw();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (flying) return;
    canvas.setPointerCapture(event.pointerId);
    dragStart = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragStart) return;
    const scale = canvas.width / canvas.getBoundingClientRect().width;
    // Small screens have less room to drag, so the pull is scaled up at most 1.5x
    const reach = Math.min(scale, 1.5);
    setPull((event.clientX - dragStart.x) * reach, (event.clientY - dragStart.y) * reach);
  });
  canvas.addEventListener("pointerup", () => {
    if (!dragStart) return;
    dragStart = null;
    shoot();
  });
  canvas.addEventListener("pointercancel", () => {
    dragStart = pull = null;
    draw();
  });

  canvas.addEventListener("keydown", (event) => {
    const moves = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
    const move = moves[event.key];
    if (!move && event.key !== " ") return;
    event.preventDefault();
    if (flying) return;
    pull ??= { x: -70, y: 100 };
    if (move) setPull(pull.x + move[0], pull.y + move[1]);
    else shoot();
  });

  scheme.addEventListener("change", draw);
  placeBall();
  draw();
}
