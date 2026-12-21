
import { CONFIG } from "./config.js";
import { Meteor, Shield } from "./entities.js";

export class Game {

    constructor(canvas, ui) {

        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.ui = ui;

        this.levelIndex = 0;
        this.material = "steel";

        this.last = 0;

        this.resetState();

        this.loop = this.loop.bind(this);

        requestAnimationFrame(this.loop);
    }

    resetState() {

        const level = CONFIG.levels[this.levelIndex];

        this.s = {
            time: CONFIG.duration,
            health: 100,
            stopped: 0,

            materials: { ...level.materials },

            meteors: [],
            shields: [],

            running: false,
            paused: false,
            ended: false,

            spawn: 0,
            wind: 0,
            windTimer: 0
        };

        this.ui.level(level);
        this.ui.update(this.s);
    }

    start() {

        if (this.s.ended) return;

        this.s.running = true;
        this.s.paused = false;

        this.ui.hideOverlay();
        this.ui.update(this.s);
    }

    restart() {

        this.resetState();

        this.ui.showOverlay(
            "READY YOUR DEFENCE",
            "Place your shields and protect the shelter."
        );

        this.ui.el.start.onclick = null;
    }

    togglePause() {

        if (!this.s.running || this.s.ended) return;

        this.s.paused = !this.s.paused;

        this.ui.update(this.s);
    }

    setMaterial(material) {
        this.material = material;
    }

    placeShield(x, y) {

        if (
            !this.s.running ||
            this.s.paused ||
            this.s.ended
        ) return;

        if (y < 150 || y > 410 || x < 55 || x > 905) return;

        if (this.s.materials[this.material] <= 0) return;

        const overlap = this.s.shields.some(shield =>
            Math.abs(shield.x - x) < shield.width * 0.72 &&
            Math.abs(shield.y - y) < 35
        );

        if (overlap) return;

        this.s.materials[this.material]--;

        this.s.shields.push(
            new Shield(x, y, this.material)
        );

        this.ui.update(this.s);
    }

    spawnMeteor() {

        const x = 55 + Math.random() * 850;

        const radius = 10 + Math.random() * 10;

        const speed = 125 + Math.random() * 95;

        this.s.meteors.push(
            new Meteor(x, -25, radius, speed)
        );
    }

    update(dt) {

        const s = this.s;

        const level = CONFIG.levels[this.levelIndex];

        if (!s.running || s.paused || s.ended) return;

        s.time -= dt;
        s.spawn -= dt;
        s.windTimer -= dt;

        if (s.spawn <= 0) {

            this.spawnMeteor();

            s.spawn = level.spawn *
                (0.65 + Math.random() * 0.75);
        }

        if (level.wind) {

            if (s.windTimer <= 0) {

                s.wind = (Math.random() - 0.5) * 105;

                s.windTimer = 2 + Math.random() * 3;
            }

        } else {

            s.wind = 0;
        }

        for (const meteor of s.meteors) {

            meteor.update(dt, s.wind);

            for (const shield of s.shields) {

                if (
                    meteor.y + meteor.radius > shield.y - shield.height / 2 &&
                    meteor.y - meteor.radius < shield.y + shield.height / 2 &&
                    Math.abs(meteor.x - shield.x) <
                        shield.width / 2 + meteor.radius &&
                    !meteor.dead
                ) {

                    shield.hp--;

                    meteor.dead = true;

                    s.stopped++;

                    if (shield.hp <= 0) {
                        shield.broken = true;
                    }

                    break;
                }
            }

            if (!meteor.dead && meteor.y > 405) {

                const targets = level.shelters === 1
                    ? [480]
                    : [315, 645];

                if (targets.some(x => Math.abs(meteor.x - x) < 85)) {

                    s.health -= level.shelters === 1 ? 13 : 10;

                    meteor.dead = true;
                }
            }

            if (meteor.y > 570) {
                meteor.dead = true;
            }
        }

        s.meteors = s.meteors.filter(m => !m.dead);

        s.shields = s.shields.filter(b => !b.broken);

        if (s.time <= 0) {

            s.time = 0;

            this.finish(true);
        }

        if (s.health <= 0) {

            s.health = 0;

            this.finish(false);
        }

        this.ui.update(s);
    }

    finish(win) {

        this.s.running = false;
        this.s.ended = true;

        this.ui.update(this.s);

        if (win && this.levelIndex === 0) {

            this.ui.showOverlay(
                "SECTOR SECURED",
                "Level 1 completed! Prepare to defend two shelters.",
                "DEPLOY TO LEVEL 02"
            );

            this.ui.el.start.onclick = () => {

                this.levelIndex = 1;

                this.resetState();

                this.start();

                this.ui.el.start.onclick = null;
            };

        } else if (win) {

            this.ui.showOverlay(
                "YOU SURVIVED",
                "Both shelters survived the meteor storm!",
                "PLAY AGAIN"
            );

            this.ui.el.start.onclick = () => {

                this.levelIndex = 0;

                this.restart();
            };

        } else {

            this.ui.showOverlay(
                "SHELTER LOST",
                "The meteor storm destroyed your defence. Try again!",
                "RETRY MISSION"
            );

            this.ui.el.start.onclick = () => {
                this.restart();
            };
        }
    }

    loop(now) {

        const dt = Math.min(
            (now - this.last) / 1000 || 0,
            0.04
        );

        this.last = now;

        this.update(dt);

        this.draw();

        requestAnimationFrame(this.loop);
    }

    draw() {

        const ctx = this.ctx;
        const s = this.s;

        const level = CONFIG.levels[this.levelIndex];

        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        const sky = ctx.createLinearGradient(0, 0, 0, h);

        sky.addColorStop(0, "#101d36");
        sky.addColorStop(1, "#080f1d");

        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Stars
        for (let i = 0; i < 75; i++) {

            const x = (i * 137) % w;
            const y = (i * 71) % 390;

            ctx.fillStyle = "#8ddde9";
            ctx.globalAlpha = 0.4;

            ctx.fillRect(x, y, 2, 2);
        }

        ctx.globalAlpha = 1;

        // Ground
        ctx.fillStyle = "#263b4d";
        ctx.fillRect(0, 423, w, 117);

        // Static obstacles
        if (level.static) {

            ctx.fillStyle = "#34445a";

            ctx.beginPath();
            ctx.moveTo(130, 390);
            ctx.lineTo(165, 330);
            ctx.lineTo(205, 390);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(745, 390);
            ctx.lineTo(790, 320);
            ctx.lineTo(835, 390);
            ctx.fill();
        }

        // Shelters
        const targets = level.shelters === 1
            ? [480]
            : [315, 645];

        targets.forEach((x, i) => {

            ctx.fillStyle = "#1a2c43";
            ctx.strokeStyle = "#70d9e7";
            ctx.lineWidth = 2;

            ctx.fillRect(x - 63, 377, 126, 48);
            ctx.strokeRect(x - 63, 377, 126, 48);

            ctx.fillStyle = "#54e5f2";
            ctx.fillRect(x - 48, 389, 96, 4);

            ctx.fillStyle = "#b6d5e8";
            ctx.font = "10px monospace";
            ctx.textAlign = "center";

            ctx.fillText("SHELTER " + (i + 1), x, 369);
        });

        // Shields
        s.shields.forEach(shield => shield.draw(ctx));

        // Meteors
        s.meteors.forEach(meteor => meteor.draw(ctx));

        // Wind indicator
        if (level.wind && s.running) {

            ctx.fillStyle = "#54e5f2";
            ctx.font = "13px monospace";

            ctx.fillText(
                "WIND " + (s.wind > 0 ? "→" : "←"),
                25,
                30
            );
        }

        // Pause overlay
        if (s.paused) {

            ctx.fillStyle = "#080d18aa";
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 32px sans-serif";
            ctx.textAlign = "center";

            ctx.fillText("SYSTEM PAUSED", w / 2, h / 2);

            ctx.textAlign = "left";
        }
    }
}
