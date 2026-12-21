
export class UI {
  constructor() {
    this.el = {
      score: document.getElementById("score"),
      timer: document.getElementById("timer"),
      health: document.getElementById("health"),
      meteorCount: document.getElementById("meteorCount"),
      levelName: document.getElementById("levelName"),
      status: document.getElementById("gameStatus"),

      overlay: document.getElementById("gameOverlay"),
      title: document.getElementById("overlayTitle"),
      message: document.getElementById("overlayMessage"),
      eyebrow: document.getElementById("overlayEyebrow"),
      start: document.getElementById("startBtn"),

      metal: document.getElementById("metalCount"),
      energy: document.getElementById("energyCount"),
      stone: document.getElementById("stoneCount")
    };
  }

  update(game) {
    this.el.score.textContent = String(game.score).padStart(4, "0");
    this.el.timer.textContent = Math.ceil(game.timeLeft);
    this.el.health.textContent = Math.round(game.averageHealth()) + "%";
    this.el.meteorCount.textContent = game.meteors.length;
    this.el.levelName.textContent = game.level.name;

    for (const name of ["metal", "energy", "stone"]) {
      this.el[name].textContent = game.materials[name];
    }

    this.el.status.textContent = game.state.toUpperCase();
  }

  showOverlay(title, message, buttonText, eyebrow = "MISSION CONTROL") {
    this.el.title.textContent = title;
    this.el.message.textContent = message;
    this.el.start.textContent = buttonText;
    this.el.eyebrow.textContent = eyebrow;
    this.el.overlay.classList.remove("hidden");
  }

  hideOverlay() {
    this.el.overlay.classList.add("hidden");
  }

  selectMaterial(name) {
    document.querySelectorAll(".material").forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.material === name
      );
    });
  }
}
