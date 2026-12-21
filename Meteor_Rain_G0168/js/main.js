
import { Game } from "./game.js";
import { UI } from "./ui.js";

const canvas = document.getElementById("gameCanvas");
const ui = new UI();
const game = new Game(canvas, ui);

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

startBtn.addEventListener("click", () => {
  if (game.state === "paused") {
    game.pause();
    return;
  }

  if (game.state === "ended" &&
      game.levelIndex === 0) {
    game.restart();
  }

  if (game.state === "ended" &&
      game.levelIndex === 1) {
    game.levelIndex = 0;
    game.restart();
  }

  game.start();
});

pauseBtn.addEventListener("click", () => {
  game.pause();

  pauseBtn.textContent =
    game.state === "paused" ? "▶ RESUME" : "Ⅱ PAUSE";
});

restartBtn.addEventListener("click", () => {
  game.levelIndex = 0;
  game.restart();
  pauseBtn.textContent = "Ⅱ PAUSE";
});

document.querySelectorAll(".material").forEach(button => {
  button.addEventListener("click", () => {
    game.selectedMaterial = button.dataset.material;
    ui.selectMaterial(game.selectedMaterial);
  });
});

canvas.addEventListener("pointerdown", event => {
  const rect = canvas.getBoundingClientRect();

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

  game.placeShield(x, y);
});

window.addEventListener("keydown", event => {
  if (event.code === "Space") {
    event.preventDefault();
    game.pause();
    pauseBtn.textContent =
      game.state === "paused" ? "▶ RESUME" : "Ⅱ PAUSE";
  }

  if (event.key.toLowerCase() === "r") {
    game.levelIndex = 0;
    game.restart();
    pauseBtn.textContent = "Ⅱ PAUSE";
  }

  if (["1", "2", "3"].includes(event.key)) {
    const materials = ["metal", "energy", "stone"];
    game.selectedMaterial = materials[Number(event.key) - 1];
    ui.selectMaterial(game.selectedMaterial);
  }
});

game.lastTime = performance.now();
requestAnimationFrame(game.loop);

console.log("METEOR RAIN G0168 initialized successfully.");
