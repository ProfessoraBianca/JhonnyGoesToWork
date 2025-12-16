import {
  clear,
  drawVideoBackground,
  drawAtmosphere,
  drawCarSprite,
  project,
  projectX,
  projectPlayerX,
  playerImage
} from "./renderer.js";
import {
  playMusic,
  stopMusic,
  playSpawnSFX,
  playCrashSFX,
  setVolume,
  toggleMute
} from "./audio.js";
const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("time");
const messageScreen = document.getElementById("message-screen");
const startButton = document.getElementById("start-button");
const muteBtn = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume-slider");
const messageImage = messageScreen.querySelector("img");
const START_IMAGE = "assets/bandeira.png";
const GAME_OVER_IMAGE = "assets/gameover.png";
const BASE_SPEED = 10;
const SPEED_INCREMENT = 1.2;
const BASE_SPAWN_INTERVAL = 1200;
const MIN_SPAWN_INTERVAL = 400;
const SPAWN_DECREMENT = 100;
const DIFFICULTY_STEP_TIME = 15; 
volumeSlider.addEventListener("input", e => {
  setVolume(parseFloat(e.target.value));
});
muteBtn.addEventListener("click", () => {
  const muted = toggleMute();
  muteBtn.textContent = muted ? "🔇" : "🔊";
});
const LANES = 3;
const MAX_Z = 1000;
const PLAYER_Z = MAX_Z * 0.98;
const enemySprites = [
  "./assets/enemy_1.png"
].map(src => {
  const img = new Image();
  img.src = src;
  return img;
});
let enemies = [];
let playerLane = 1;
let score = 0;
let time = 0;
let speed = BASE_SPEED;
let running = false;
let inputLocked = false;
let currentDifficultyLevel = 0;
document.addEventListener("keydown", e => {
  if (!running || inputLocked) return;
  if (e.key === "ArrowLeft" || e.key === "a") {
    playerLane = Math.max(0, playerLane - 1);
    inputLocked = true;
  }
  if (e.key === "ArrowRight" || e.key === "d") {
    playerLane = Math.min(LANES - 1, playerLane + 1);
    inputLocked = true;
  }
});
document.addEventListener("keyup", () => (inputLocked = false));
function showStartScreen() {
  messageImage.src = START_IMAGE;
  messageScreen.querySelector("h1").textContent = "Jhonny Goes to Work";
  messageScreen.querySelector("p").textContent =
    "Desvie da carteira de trabalho e mantenha o gordinho desempregado";
  startButton.textContent = "START GAME";
  messageScreen.classList.add("active");
}
function spawnEnemy() {
  enemies.push({
    lane: Math.floor(Math.random() * LANES),
    z: -100,
    sprite: enemySprites[Math.floor(Math.random() * enemySprites.length)]
  });
  playSpawnSFX();
}
function updateDifficulty() {
  const level = Math.floor(time / DIFFICULTY_STEP_TIME);
  if (level === currentDifficultyLevel) return;
  currentDifficultyLevel = level;
  speed = BASE_SPEED + level * SPEED_INCREMENT;
  const newSpawnInterval = Math.max(
    BASE_SPAWN_INTERVAL - level * SPAWN_DECREMENT,
    MIN_SPAWN_INTERVAL
  );
  clearInterval(spawnInterval);
  spawnInterval = setInterval(spawnEnemy, newSpawnInterval);
}
function update() {
  enemies.forEach(e => (e.z += speed));
  enemies = enemies.filter(e => {
    if (e.z > MAX_Z) {
      score += 10;
      scoreDisplay.textContent = `SCORE: ${score}`;
      return false;
    }
    return true;
  });
  enemies.forEach(e => {
    if (e.lane === playerLane && e.z > MAX_Z * 0.92) {
      gameOver();
    }
  });
}
function render() {
  clear();
  drawVideoBackground();
  drawAtmosphere();
  enemies.forEach(e => {
    drawCarSprite(
      projectX(e.lane, LANES, e.z, MAX_Z),
      project(e.z, MAX_Z),
      e.sprite
    );
  });
  drawCarSprite(
    projectPlayerX(playerLane, LANES),
    project(PLAYER_Z, MAX_Z),
    playerImage,
    true
  );
}
function loop() {
  update();
  render();
  if (running) requestAnimationFrame(loop);
}
function updateTime() {
  time++;
  const m = String(Math.floor(time / 60)).padStart(2, "0");
  const s = String(time % 60).padStart(2, "0");
  timeDisplay.textContent = `TIME: ${m}:${s}`;
  updateDifficulty();
}
let spawnInterval, timeInterval;
function startGame() {
  enemies = [];
  score = 0;
  time = 0;
  speed = BASE_SPEED;
  playerLane = 1;
  currentDifficultyLevel = 0;
  scoreDisplay.textContent = "SCORE: 0";
  timeDisplay.textContent = "TIME: 00:00";
  running = true;
  messageImage.src = START_IMAGE;
  messageScreen.classList.remove("active");
  clearInterval(spawnInterval);
  clearInterval(timeInterval);
  spawnInterval = setInterval(spawnEnemy, BASE_SPAWN_INTERVAL);
  timeInterval = setInterval(updateTime, 1000);
  playMusic();
  requestAnimationFrame(loop);
}
function gameOver() {
  if (!running) return;
  running = false;
  playCrashSFX();
  stopMusic();
  clearInterval(spawnInterval);
  clearInterval(timeInterval);
  messageImage.src = GAME_OVER_IMAGE;
  messageScreen.querySelector("h1").textContent = "GAME OVER!";
  messageScreen.querySelector("p").innerHTML =
    `Ela venceu 😭<br>Pontuação: <b>${score}</b><br>Tempo: <b>${timeDisplay.textContent.split(" ")[1]}</b>`;
  startButton.textContent = "RESTART GAME";
  messageScreen.classList.add("active");
}
startButton.addEventListener("click", startGame);
showStartScreen();
