
export class Meteor {

    constructor(x, y, radius, speed) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speed = speed;

        this.vx = (Math.random() - 0.5) * 35;
        this.rotation = Math.random() * 6;
        this.dead = false;
    }

    update(dt, wind) {
        this.x += (this.vx + wind) * dt;
        this.y += this.speed * dt;
        this.rotation += dt * 2;
    }

    draw(ctx) {
        ctx.save();

        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        const glow = ctx.createRadialGradient(
            -5, -5, 1,
            0, 0, this.radius * 1.5
        );

        glow.addColorStop(0, "#fff2c5");
        glow.addColorStop(0.4, "#ffad62");
        glow.addColorStop(1, "#9b3d43");

        ctx.fillStyle = glow;
        ctx.shadowColor = "#ff8048";
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

export class Shield {

    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;

        this.hp = type === "steel" ? 2 : 1;
        this.width = type === "steel" ? 92 : 78;
        this.height = 17;
        this.broken = false;
    }

    draw(ctx) {
        ctx.save();

        ctx.shadowBlur = 14;

        ctx.shadowColor =
            this.type === "steel" ? "#72c9e8" : "#f5c56c";

        ctx.fillStyle =
            this.type === "steel" ? "#6c9bb5" : "#d6a957";

        ctx.fillRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );

        ctx.strokeStyle = "#d8f5ff";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );

        ctx.restore();
    }
}
