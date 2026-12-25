// The Bull follows the cloth, but only when it's red. Like the real robot, it uses a
// proportional controller: faster when the target is far, with a top speed and a
// deadzone so it stops short of whoever is holding the cloth.

const GAIN = 2.2; // Speed per pixel of distance
const TOP_SPEED = 420; // Pixels per second
const DEADZONE = 6;

for (const game of document.querySelectorAll('[data-game="bull"]')) {
  const arena = game.querySelector(".arena");
  const bull = game.querySelector(".bull");
  const cloth = game.querySelector(".cloth");
  const button = game.querySelector("button");
  const status = game.querySelector("[role=status]");

  // Positions are the centers of each piece, in pixels from the arena's top left
  let robot = null;
  let target = null;
  let facing = 1; // The drawing faces left, so -1 flips it to the right
  let red = true;
  let frame = 0;
  let last = 0;

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function place() {
    if (!arena.clientWidth) return;
    robot ??= { x: arena.clientWidth * 0.72, y: arena.clientHeight * 0.55 };
    target ??= { x: arena.clientWidth * 0.2, y: arena.clientHeight * 0.5 };
    // Things lower in the arena are closer, so they're drawn bigger
    const size = 0.75 + (robot.y / arena.clientHeight) * 0.4;
    bull.style.transform = `translate(${robot.x}px, ${robot.y}px) translate(-50%, -50%) scale(${size * facing}, ${size})`;
    cloth.style.transform = `translate(${target.x}px, ${target.y}px) translate(-50%, -50%)`;
  }

  function say(text) {
    if (status.textContent !== text) status.textContent = text;
  }

  function tick(now) {
    const elapsed = Math.min((now - last) / 1000, 0.05);
    last = now;
    const dx = target.x - robot.x;
    const dy = target.y - robot.y;
    const distance = Math.hypot(dx, dy) || 1;
    const error = distance - (bull.offsetWidth * 0.5 + 34);

    if (error <= DEADZONE) {
      say("Close enough. It stops before it runs you over.");
      frame = 0;
      return;
    }
    say("Red cloth spotted. Following you.");
    const speed = Math.min(error * GAIN, TOP_SPEED);
    robot.x += (dx / distance) * speed * elapsed;
    robot.y += (dy / distance) * speed * elapsed;
    if (Math.abs(dx) > 12) facing = dx < 0 ? 1 : -1;
    place();
    frame = requestAnimationFrame(tick);
  }

  function chase() {
    if (!red) return say("Blue cloth. It couldn’t care less.");
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function moveCloth(x, y) {
    target = { x: clamp(x, 20, arena.clientWidth - 20), y: clamp(y, 24, arena.clientHeight - 24) };
    place();
    chase();
  }

  function onPointer(event) {
    const box = arena.getBoundingClientRect();
    moveCloth(event.clientX - box.left, event.clientY - box.top);
  }
  arena.addEventListener("pointermove", onPointer);
  arena.addEventListener("pointerdown", onPointer);

  arena.addEventListener("keydown", (event) => {
    const moves = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    place();
    moveCloth(target.x + move[0], target.y + move[1]);
  });

  button.addEventListener("click", () => {
    red = !red;
    cloth.classList.toggle("blue", !red);
    button.textContent = red ? "Swap to a blue cloth" : "Swap to a red cloth";
    if (!red) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    place();
    chase();
  });

  new ResizeObserver(() => {
    if (robot && arena.clientWidth) {
      robot.x = clamp(robot.x, 0, arena.clientWidth);
      target.x = clamp(target.x, 20, arena.clientWidth - 20);
    }
    place();
  }).observe(arena);
}
