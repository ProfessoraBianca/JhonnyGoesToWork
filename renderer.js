const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const CAR_WIDTH = 85;
const CAR_HEIGHT = 100;
const PLAYER_SCALE_MULTIPLIER = 0.8;
const HORIZON_Y = 360;
const ROAD_DEPTH = canvas.height - 250;
const ROAD_CENTER_X = canvas.width / 2;
const ROAD_WIDTH_FAR = canvas.width * 0.10;
const ROAD_WIDTH_NEAR = canvas.width * 2;
const roadVideo = document.createElement("video");
roadVideo.src = "./assets/background.mp4";
roadVideo.loop = true;
roadVideo.muted = true;
roadVideo.autoplay = true;
roadVideo.playsInline = true;
roadVideo.addEventListener("canplay", () => {
  roadVideo.play().catch(() => {});
});
export const playerImage = new Image();
playerImage.src = "./assets/ematrol.png";
export function clear() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}
export function drawVideoBackground() {
  if (roadVideo.readyState >= 2) {
    ctx.drawImage(roadVideo, 0, 0, canvas.width, canvas.height);
  }
}
export function drawAtmosphere() {
  const fog = ctx.createLinearGradient(0, HORIZON_Y, 0, canvas.height);
  fog.addColorStop(0, "rgba(0,0,0,0.35)");
  fog.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fog;
  ctx.fillRect(0, HORIZON_Y, canvas.width, canvas.height);
}
export function project(z, maxZ) {
  const t = Math.pow(Math.min(z / maxZ, 1), 1.25);
  return {
    y: HORIZON_Y + t * ROAD_DEPTH,
    scale: 0.5 + t * 1.3
  };
}
export function projectX(lane, lanes, z, maxZ) {
  const t = Math.pow(Math.min(z / maxZ, 1), 1.25);
  const roadWidth =
    ROAD_WIDTH_FAR +
    t * (ROAD_WIDTH_NEAR - ROAD_WIDTH_FAR);
  const laneWidth = roadWidth / lanes;
  return (
    ROAD_CENTER_X -
    roadWidth / 2 +
    laneWidth * (lane + 0.5)
  );
}
export function projectPlayerX(lane, lanes) {
  const margin = 40;
  const usableWidth = canvas.width - margin * 2;
  const laneWidth = usableWidth / (lanes - 1);
  return margin + lane * laneWidth;
}
export function drawCarSprite(x, projection, image, isPlayer = false) {
  if (!image || !image.complete) return;
  let { y, scale } = projection;
  if (isPlayer) {
    scale *= PLAYER_SCALE_MULTIPLIER;
    y -= 100;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.drawImage(
    image,
    -CAR_WIDTH / 2,
    -CAR_HEIGHT,
    CAR_WIDTH,
    CAR_HEIGHT
  );
  ctx.restore();
}
