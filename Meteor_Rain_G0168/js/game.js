
import { CONFIG } from "./config.js";
import { Meteor, Shield, Shelter } from "./entities.js";

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.width = CONFIG.width;
    this.height = CONFIG.height;

    this.stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      size: Math.random() * 2 + 0.5,
      alpha: Math.random()
    }));

    this.levelIndex = 0;
    this.score = 0;
    this.state = "ready";
    this.selectedMaterial = "metal";
    this.lastTime = 0;
    this.spawnTimer = 0;
    this.elapsed = 0;

    this.resetLevel();
    this.ui.update(this);
    this.draw();
  }

  get level() {
    return CONFIG.levels[this.levelIndex];
  }

  resetLevel() {
    this.timeLeft = CONFIG.duration;
    this.meteors = [];
    this.shields = [];
    this.shelters = [];

    this.materials = {};
    for (const [name, data] of Object.entries(CONFIG.materials)) {
      this.materials[name] = data.count;
    }

    const positions = this.level.shelters === 1
      ? [this.width / 2]
      : [this.width * 0.3, this.width * 0.7];

    positions.forEach(x => {
      this.shelters.push(new Shelter(x, this.height - 105));
    });

    this.spawnTimer = 0;
    this.elapsed = 0;
  }

  start() {
    if (this.state === "running") return;

    if (this.state === "ready" || this.state === "ended") {
      this.resetLevel();
    }

    this.state = "running";
    this.lastTime = performance.now();
    this.ui.hideOverlay();
    this.ui.update(this);
  }

  pause() {
    if (this.state === "running") {
      this.state = "paused";
      this.ui.showOverlay(
        "MISSION PAUSED",
        "Your shelters are waiting. Resume when ready.",
        "RESUME MISSION"
      );
    } else if (this.state === "paused") {
      this.state = "running";
      this.lastTime = performance.now();
      this.ui.hideOverlay();
    }

    this.ui.update(this);
  }

  restart() {
    this.resetLevel();
    this.score = 0;
    this.state = "ready";

    this.ui.showOverlay(
      "READY FOR IMPACT?",
      "Deploy your shields and protect the shelter.",
      "START MISSION"
    );

    this.ui.update(this);
    this.draw();
  }

  nextLevel() {
    if (this.levelIndex < CONFIG.levels.length - 1) {
      this.levelIndex++;
      this.resetLevel();
      this.state = "ready";

      this.ui.showOverlay(
        "LEVEL COMPLETE!",
        "Excellent defense. Level 02 has two shelters and faster meteors.",
        "START LEVEL 02"
      );
    } else {
      this.state = "ended";
      this.ui.showOverlay(
        "YOU SURVIVED!",
        `Final score: ${this.score}. You protected the planet!`,
        "PLAY AGAIN",
        "MISSION SUCCESS"
      );
    }

    this.ui.update(this);
    this.draw();
  }

  placeShield(x, y) {
    if (this.state !== "running") return;

    const material = this.selectedMaterial;
    if (this.materials[material] <= 0) return;

    if (y < 70 || y > this.height - 125) return;

    const settings = CONFIG.materials[material];

    const shield = new Shield(x, y, material, settings);

    const overlaps = this.shields.some(existing =>
      Math.abs(existing.x - shield.x) <
        (existing.width + shield.width) / 2 &&
      Math.abs(existing.y - shield.y) < 18
    );

    if (overlaps) return;

    this.shields.push(shield);
    this.materials[material]--;
    this.ui.update(this);
  }

  spawnMeteor() {
    const x = 25 + Math.random() * (this.width - 50);
    const size = 9 + Math.random() * 8;

    this.meteors.push(
      new Meteor(
        x,
        -25,
        this.level.meteorSpeed + Math.random() * 1.5,
        size
      )
    );
  }

  averageHealth() {
    if (!this.shelters.length) return 0;

    const total = this.shelters.reduce(
      (sum, shelter) => sum + shelter.health,
      0
    );

    return total / this.shelters.length;
  }

  update(delta) {
    if (this.state !== "running") return;

    this.timeLeft -= delta / 1000;
    this.elapsed += delta;
    this.spawnTimer += delta;

    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.nextLevel();
      return;
    }

    if (this.spawnTimer >= this.level.spawnInterval) {
      this.spawnMeteor();
      this.spawnTimer = 0;
    }

    for (const meteor of this.meteors) {
      meteor.update(this.level.wind);

      for (const shield of this.shields) {
        if (!shield.dead && shield.collides(meteor)) {
          shield.health--;
          meteor.dead = true;
          this.score += 10;
          break;
        }
      }

      if (meteor.dead) continue;

      for (const shelter of this.shelters) {
        const hit =
          meteor.x > shelter.x - shelter.width / 2 &&
          meteor.x < shelter.x + shelter.width / 2 &&
          meteor.y + meteor.radius >= shelter.y &&
          meteor.y - meteor.radius <= shelter.y + shelter.height;

        if (hit) {
          shelter.hit(meteor.damage);
          meteor.dead = true;
          break;
        }
      }

      if (meteor.y > this.height + 30) {
        meteor.dead = true;
      }
    }

    this.meteors = this.meteors.filter(m => !m.dead);

    this.shields.forEach(shield => shield.update());
    this.shields = this.shields.filter(shield => !shield.dead);

    if (this.shelters.some(shelter => shelter.health <= 0)) {
      this.state = "ended";
      this.ui.showOverlay(
        "SHELTER DESTROYED",
        `Your defense failed. Final score: ${this.score}.`,
        "TRY AGAIN",
        "MISSION FAILED"
      );
    }

    this.ui.update(this);
  }

  drawBackground() {
    const ctx = this.ctx;

    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, "#08162b");
    gradient.addColorStop(1, "#101c31");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      ctx.globalAlpha = 0.35 + star.alpha * 0.65;
      ctx.fillStyle = "#d9f6ff";
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    ctx.globalAlpha = 1;

    ctx.strokeStyle = "#21405a";
    ctx.lineWidth = 1;

    for (let x = 0; x < this.width; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    for (let y = 0; y < this.height; y += 45) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#172d42";
    ctx.fillRect(
      0,
      this.height - CONFIG.groundHeight,
      this.width,
      CONFIG.groundHeight
    );

    ctx.fillStyle = "#48e8ff";
    ctx.fillRect(
      0,
      this.height - CONFIG.groundHeight,
      this.width,
      3
    );
  }

  draw() {
    this.drawBackground();

    this.shelters.forEach(shelter => shelter.draw(this.ctx));
    this.shields.forEach(shield => shield.draw(this.ctx));
    this.meteors.forEach(meteor => meteor.draw(this.ctx));

    this.ctx.fillStyle = "#8caec6";
    this.ctx.font = "12px Rajdhani";
    this.ctx.fillText(
      "DEFEND THE SHELTER",
      20,
      this.height - 20
    );
  }

  loop = (timestamp) => {
    const delta = this.lastTime
      ? Math.min(timestamp - this.lastTime, 50)
      : 16;

    this.lastTime = timestamp;

    this.update(delta);
    this.draw();

    requestAnimationFrame(this.loop);
  };
}
