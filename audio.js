const DEFAULT_VOLUME = 0.25;
let globalVolume = DEFAULT_VOLUME;
let muted = false;
const savedVolume = localStorage.getItem("game_volume");
if (savedVolume !== null) {
  globalVolume = Math.max(0, Math.min(1, parseFloat(savedVolume)));
}
const savedMuted = localStorage.getItem("game_muted");
if (savedMuted !== null) {
  muted = savedMuted === "true";
}
const music = new Audio("./assets/theme.mp3");
music.loop = true;
music.preload = "auto";
const sfxSpawn = new Audio("./assets/pass.wav");
const sfxCrash = new Audio("./assets/crash.mp3");
function applyVolume() {
  const v = muted ? 0 : globalVolume;
  music.volume = v * 0.8;
  sfxSpawn.volume = v;
  sfxCrash.volume = v;
}
function playSFX(audio) {
  if (muted) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}
export function playMusic() {
  applyVolume();           
  music.currentTime = 0;
  music.play().catch(() => {});
}
export function stopMusic() {
  music.pause();
  music.currentTime = 0;
}
export function playSpawnSFX() {
  playSFX(sfxSpawn);
}
export function playCrashSFX() {
  playSFX(sfxCrash);
}
export function setVolume(value) {
  globalVolume = Math.max(0, Math.min(1, value));
  localStorage.setItem("game_volume", globalVolume);
  applyVolume();
}
export function toggleMute() {
  muted = !muted;
  localStorage.setItem("game_muted", muted);
  applyVolume();
  return muted;
}
export function isMuted() {
  return muted;
}
applyVolume();
