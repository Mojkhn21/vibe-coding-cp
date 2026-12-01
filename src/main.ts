import "./style.css";

type Rect = { x: number; y: number; width: number; height: number };
type Level = {
  name: string;
  platforms: Rect[];
  spikes: Rect[];
  goal: Rect;
  start: { x: number; y: number };
};

const WIDTH = 960;
const HEIGHT = 540;
const PLAYER_SIZE = 24;
const MAX_JUMPS = 2;
const DEATH_PAUSE_SECONDS = 1.5;
const GRAVITY = 1750;
const JUMP_SPEED = 650;
const RUN_SPEED = 300;

const levels: Level[] = [
  {
    name: "Broken path",
    start: { x: 24, y: 446 },
    platforms: [
      { x: 0, y: 470, width: 126, height: 70 },
      { x: 182, y: 432, width: 72, height: 20 },
      { x: 310, y: 470, width: 114, height: 70 },
      { x: 478, y: 412, width: 78, height: 20 },
      { x: 622, y: 452, width: 106, height: 88 },
      { x: 792, y: 356, width: 168, height: 184 },
    ],
    spikes: [
      { x: 82, y: 446, width: 24, height: 24 },
      { x: 220, y: 408, width: 22, height: 24 },
      { x: 376, y: 446, width: 26, height: 24 },
      { x: 522, y: 388, width: 24, height: 24 },
      { x: 682, y: 428, width: 22, height: 24 },
      { x: 844, y: 332, width: 26, height: 24 },
    ],
    goal: { x: 900, y: 304, width: 42, height: 52 },
  },
  {
    name: "High ground",
    start: { x: 26, y: 446 },
    platforms: [
      { x: 0, y: 470, width: 110, height: 70 },
      { x: 166, y: 394, width: 58, height: 20 },
      { x: 302, y: 314, width: 54, height: 20 },
      { x: 436, y: 226, width: 52, height: 20 },
      { x: 570, y: 148, width: 50, height: 20 },
      { x: 694, y: 212, width: 56, height: 20 },
      { x: 826, y: 156, width: 134, height: 384 },
    ],
    spikes: [
      { x: 182, y: 370, width: 22, height: 24 },
      { x: 316, y: 290, width: 22, height: 24 },
      { x: 450, y: 202, width: 22, height: 24 },
      { x: 584, y: 124, width: 20, height: 24 },
      { x: 712, y: 188, width: 22, height: 24 },
      { x: 850, y: 132, width: 28, height: 24 },
    ],
    goal: { x: 904, y: 104, width: 42, height: 52 },
  },
  {
    name: "Valley crossing",
    start: { x: 26, y: 446 },
    platforms: [
      { x: 0, y: 470, width: 122, height: 70 },
      { x: 190, y: 354, width: 66, height: 20 },
      { x: 344, y: 238, width: 60, height: 20 },
      { x: 486, y: 334, width: 66, height: 20 },
      { x: 628, y: 414, width: 92, height: 20 },
      { x: 784, y: 292, width: 62, height: 20 },
      { x: 888, y: 208, width: 72, height: 332 },
    ],
    spikes: [
      { x: 210, y: 330, width: 22, height: 24 },
      { x: 360, y: 214, width: 24, height: 24 },
      { x: 506, y: 310, width: 22, height: 24 },
      { x: 668, y: 390, width: 24, height: 24 },
      { x: 800, y: 268, width: 22, height: 24 },
      { x: 906, y: 184, width: 24, height: 24 },
    ],
    goal: { x: 920, y: 156, width: 36, height: 52 },
  },
  {
    name: "The long way round",
    start: { x: 24, y: 446 },
    platforms: [
      { x: 0, y: 470, width: 132, height: 70 },
      { x: 204, y: 398, width: 62, height: 20 },
      { x: 350, y: 398, width: 56, height: 20 },
      { x: 488, y: 316, width: 54, height: 20 },
      { x: 620, y: 316, width: 58, height: 20 },
      { x: 762, y: 230, width: 198, height: 310 },
    ],
    spikes: [
      { x: 228, y: 374, width: 24, height: 24 },
      { x: 370, y: 374, width: 22, height: 24 },
      { x: 504, y: 292, width: 24, height: 24 },
      { x: 640, y: 292, width: 22, height: 24 },
      { x: 790, y: 206, width: 26, height: 24 },
    ],
    goal: { x: 902, y: 178, width: 42, height: 52 },
  },
  {
    name: "Final ascent",
    start: { x: 18, y: 446 },
    platforms: [
      { x: 0, y: 470, width: 100, height: 70 },
      { x: 150, y: 364, width: 48, height: 20 },
      { x: 286, y: 238, width: 46, height: 20 },
      { x: 422, y: 348, width: 46, height: 20 },
      { x: 556, y: 214, width: 44, height: 20 },
      { x: 688, y: 326, width: 46, height: 20 },
      { x: 824, y: 168, width: 136, height: 372 },
    ],
    spikes: [
      { x: 160, y: 340, width: 26, height: 24 },
      { x: 296, y: 214, width: 26, height: 24 },
      { x: 432, y: 324, width: 26, height: 24 },
      { x: 566, y: 190, width: 24, height: 24 },
      { x: 700, y: 302, width: 24, height: 24 },
      { x: 844, y: 144, width: 30, height: 24 },
    ],
    goal: { x: 906, y: 116, width: 42, height: 52 },
  },
];

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("The page is missing its #app main element.");
const appRoot = app;

function getElement<T extends HTMLElement>(selector: string): T {
  const element = appRoot.querySelector<T>(selector);
  if (!element) throw new Error(`The game is missing its ${selector} element.`);
  return element;
}

const canvas = getElement<HTMLCanvasElement>("#game-canvas");
const drawingContext = canvas.getContext("2d");
if (!drawingContext) throw new Error("The browser could not create the game canvas.");
const context = drawingContext;

const levelLabel = getElement<HTMLElement>("#level-label");
const levelName = getElement<HTMLElement>("#level-name");
const attemptsLabel = getElement<HTMLElement>("#attempts-label");
const jumpsLabel = getElement<HTMLElement>("#jumps-label");
const gameStatus = getElement<HTMLElement>("#game-status");
const levelButtons = [...appRoot.querySelectorAll<HTMLButtonElement>("[data-level]")];
if (levelButtons.length !== levels.length) {
  throw new Error(`The game needs ${levels.length} level buttons.`);
}

const player: Rect & {
  velocityX: number;
  velocityY: number;
  grounded: boolean;
  jumpsRemaining: number;
} = {
  x: 0,
  y: 0,
  width: PLAYER_SIZE,
  height: PLAYER_SIZE,
  velocityX: 0,
  velocityY: 0,
  grounded: false,
  jumpsRemaining: MAX_JUMPS,
};
const keys = new Set<string>();
const heldControls = new Set<string>();
let levelIndex = 0;
let attempts = 1;
let previousFrame = 0;
let complete = false;
let respawnTimeRemaining = 0;

function currentLevel(): Level {
  const level = levels[levelIndex];
  if (!level) throw new Error(`Unknown level ${levelIndex + 1}.`);
  return level;
}

function overlaps(first: Rect, second: Rect): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function resetPlayer(): void {
  const { start } = currentLevel();
  player.x = start.x;
  player.y = start.y;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = true;
  player.jumpsRemaining = MAX_JUMPS;
}

function selectLevel(index: number): void {
  levelIndex = index;
  attempts = 1;
  complete = false;
  respawnTimeRemaining = 0;
  resetPlayer();
  updateHud("Reach the flag. You have two jumps.");
}

function updateHud(message: string): void {
  levelLabel.textContent = `${String(levelIndex + 1).padStart(2, "0")} / ${String(levels.length).padStart(2, "0")}`;
  levelName.textContent = currentLevel().name;
  attemptsLabel.textContent = String(attempts).padStart(2, "0");
  jumpsLabel.textContent = String(player.jumpsRemaining).padStart(2, "0");
  gameStatus.textContent = message;
  canvas.setAttribute(
    "aria-label",
    `Platform game: level ${levelIndex + 1}, ${currentLevel().name}`,
  );
  levelButtons.forEach((button, index) => {
    button.setAttribute("aria-current", index === levelIndex ? "step" : "false");
  });
}

function jump(): void {
  if (player.jumpsRemaining === 0 || complete || respawnTimeRemaining > 0) return;
  player.velocityY = -JUMP_SPEED;
  player.grounded = false;
  player.jumpsRemaining -= 1;
  jumpsLabel.textContent = String(player.jumpsRemaining).padStart(2, "0");
}

function die(): void {
  attempts += 1;
  respawnTimeRemaining = DEATH_PAUSE_SECONDS;
  player.velocityX = 0;
  player.velocityY = 0;
  keys.clear();
  heldControls.clear();
  updateHud("Take a breath. You'll be back in a moment.");
}

function advanceLevel(): void {
  if (levelIndex === levels.length - 1) {
    complete = true;
    updateHud("All five levels cleared. Beautifully done.");
    return;
  }
  levelIndex += 1;
  attempts = 1;
  resetPlayer();
  updateHud(`${levels[levelIndex - 1]?.name} clear. On to the next.`);
}

function update(delta: number): void {
  if (complete) return;
  if (respawnTimeRemaining > 0) {
    respawnTimeRemaining = Math.max(0, respawnTimeRemaining - delta);
    if (respawnTimeRemaining === 0) {
      resetPlayer();
      updateHud("Back in. Take another run.");
    }
    return;
  }
  const direction =
    Number(keys.has("arrowright") || keys.has("d") || heldControls.has("right")) -
    Number(keys.has("arrowleft") || keys.has("a") || heldControls.has("left"));
  player.velocityX = direction * RUN_SPEED;
  const previousBottom = player.y + player.height;
  player.velocityY += GRAVITY * delta;
  player.x = Math.max(0, Math.min(WIDTH - player.width, player.x + player.velocityX * delta));
  player.y += player.velocityY * delta;
  player.grounded = false;

  for (const platform of currentLevel().platforms) {
    const bottom = player.y + player.height;
    if (
      player.velocityY >= 0 &&
      previousBottom <= platform.y &&
      bottom >= platform.y &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width
    ) {
      player.y = platform.y - player.height;
      player.velocityY = 0;
      player.grounded = true;
      if (player.jumpsRemaining !== MAX_JUMPS) {
        player.jumpsRemaining = MAX_JUMPS;
        jumpsLabel.textContent = String(MAX_JUMPS).padStart(2, "0");
      }
    }
  }

  if (currentLevel().spikes.some((spike) => overlaps(player, spike)) || player.y > HEIGHT + 64) {
    die();
    return;
  }
  if (overlaps(player, currentLevel().goal)) advanceLevel();
}

function drawBackground(): void {
  const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#111a35");
  gradient.addColorStop(1, "#202747");
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "rgba(255,255,255,.55)";
  for (let index = 0; index < 38; index += 1) {
    const x = ((index * 157 + 47) % WIDTH) + 1;
    const y = ((index * 83 + 29) % 310) + 1;
    context.fillRect(x, y, index % 4 === 0 ? 3 : 2, index % 4 === 0 ? 3 : 2);
  }

  context.fillStyle = "rgba(103,120,176,.12)";
  context.beginPath();
  context.moveTo(0, 430);
  context.lineTo(182, 322);
  context.lineTo(340, 430);
  context.lineTo(500, 300);
  context.lineTo(714, 436);
  context.lineTo(862, 338);
  context.lineTo(WIDTH, 410);
  context.lineTo(WIDTH, HEIGHT);
  context.lineTo(0, HEIGHT);
  context.fill();
}

function drawLevel(): void {
  drawBackground();
  context.fillStyle = "#34405f";
  context.strokeStyle = "#657392";
  context.lineWidth = 2;
  for (const platform of currentLevel().platforms) {
    context.fillRect(platform.x, platform.y, platform.width, platform.height);
    context.fillStyle = "#b9f4d0";
    context.fillRect(platform.x, platform.y, platform.width, 4);
    context.fillStyle = "#34405f";
  }

  for (const spike of currentLevel().spikes) {
    const count = Math.max(2, Math.floor(spike.width / 12));
    const triangleWidth = spike.width / count;
    context.fillStyle = "#ff7583";
    context.beginPath();
    for (let index = 0; index < count; index += 1) {
      const x = spike.x + index * triangleWidth;
      context.moveTo(x, spike.y + spike.height);
      context.lineTo(x + triangleWidth / 2, spike.y);
      context.lineTo(x + triangleWidth, spike.y + spike.height);
    }
    context.fill();
  }

  const goal = currentLevel().goal;
  context.fillStyle = "#f4ce79";
  context.fillRect(goal.x + 5, goal.y, 3, goal.height);
  context.fillStyle = "#f4ce79";
  context.beginPath();
  context.moveTo(goal.x + 8, goal.y + 2);
  context.lineTo(goal.x + goal.width, goal.y + 11);
  context.lineTo(goal.x + 8, goal.y + 21);
  context.fill();

  context.fillStyle = "#fff1bd";
  context.fillRect(player.x, player.y, player.width, player.height);
  context.fillStyle = "#24304f";
  context.fillRect(player.x + 15, player.y + 6, 4, 4);

  if (complete) {
    context.fillStyle = "rgba(13, 19, 39, .76)";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#fff1bd";
    context.font = "700 36px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("FIVE LEVELS CLEARED!", WIDTH / 2, HEIGHT / 2);
  } else if (respawnTimeRemaining > 0) {
    context.fillStyle = "rgba(13, 19, 39, .64)";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#fff1bd";
    context.font = "700 30px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText("TAKE A BREATHER", WIDTH / 2, HEIGHT / 2 - 8);
    context.fillStyle = "#d6ffe5";
    context.font = "500 16px system-ui, sans-serif";
    context.fillText(
      `Back in ${(respawnTimeRemaining / 1).toFixed(1)}...`,
      WIDTH / 2,
      HEIGHT / 2 + 24,
    );
  }
}

function frame(timestamp: number): void {
  const delta = previousFrame === 0 ? 0 : Math.min((timestamp - previousFrame) / 1000, 0.032);
  previousFrame = timestamp;
  update(delta);
  drawLevel();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.target instanceof HTMLElement && event.target.tagName === "BUTTON" && key === "enter") {
    return;
  }
  if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w"].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
  if (["arrowup", " ", "w"].includes(key) && !event.repeat) jump();
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear();
  heldControls.clear();
});

for (const button of appRoot.querySelectorAll<HTMLButtonElement>("[data-control]")) {
  const control = button.dataset.control;
  if (!control) continue;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (control === "jump") jump();
    else heldControls.add(control);
  });
  const release = () => heldControls.delete(control);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

levelButtons.forEach((button) => {
  const index = Number(button.dataset.level);
  if (!Number.isInteger(index) || index < 0 || index >= levels.length) {
    throw new Error(`Invalid level button: ${button.dataset.level ?? "missing level index"}.`);
  }
  button.addEventListener("click", () => selectLevel(index));
});
getElement<HTMLButtonElement>("#restart").addEventListener("click", () => {
  attempts = 1;
  complete = false;
  respawnTimeRemaining = 0;
  resetPlayer();
  updateHud("Fresh start. Find your rhythm.");
});

resetPlayer();
updateHud("Reach the flag. You have two jumps.");
drawLevel();
requestAnimationFrame(frame);
