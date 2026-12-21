
export class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = (Math.random() - 0.5) * 8;
    this.vy = (Math.random() - 0.5) * 8;
    this.life = 1;
    this.size = Math.random() * 4 + 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 0.025;
    this.size *= 0.98;
  }

  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export class Meteor {
  constructor(x, y, speed, size = 13) {
    this.x = x;
    this.y = y;
    this.radius = size;
    this.speed = speed;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.angle = Math.random() * 6;
    this.rotation = (Math.random() - 0.5) * 0.1;
    this.dead = false;
    this.damage = 10;
    this.trail = [];
  }

  update(wind = 0) {
    this.trail.push({ x: this.x, y: this.y });

    if (this.trail.length > 9) {
      this.trail.shift();
    }

    this.x += this.vx + wind;
    this.y += this.speed;
    this.angle += this.rotation;
  }

  draw(ctx) {
    ctx.save();

    this.trail.forEach((point, index) => {
      ctx.globalAlpha = (index / this.trail.length) * 0.4;
      ctx.fillStyle = "#ff783e";
      ctx.beginPath();
      ctx.arc(point.x, point.y, this.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const glow = ctx.createRadialGradient(
      0, 0, 2, 0, 0, this.radius * 3
    );

    glow.addColorStop(0, "#fff6cb");
    glow.addColorStop(0.3, "#ffad4f");
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e85b31";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffc477";
    ctx.beginPath();
    ctx.arc(-this.radius * 0.3, -this.radius * 0.3,
      this.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class Shield {
  constructor(x, y, material, settings) {
    this.x = x;
    this.y = y;
    this.material = material;
    this.width = settings.width;
    this.height = 15;
    this.health = settings.health;
    this.maxHealth = settings.health;
    this.color = settings.color;
    this.dead = false;
    this.pulse = 0;
  }

  update() {
    this.pulse += 0.08;
    if (this.health <= 0) this.dead = true;
  }

  draw(ctx) {
    ctx.save();

    const glow = 12 + Math.sin(this.pulse) * 5;
    ctx.shadowBlur = glow;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;

    ctx.beginPath();
    ctx.roundRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height,
      6
    );
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff99";
    ctx.fillRect(
      this.x - this.width / 2 + 8,
      this.y - 5,
      this.width - 16,
      2
    );

    const healthWidth =
      this.width * (this.health / this.maxHealth);

    ctx.fillStyle = "#07101e";
    ctx.fillRect(
      this.x - this.width / 2,
      this.y + 11,
      this.width,
      3
    );

    ctx.fillStyle = "#7bf5c4";
    ctx.fillRect(
      this.x - this.width / 2,
      this.y + 11,
      healthWidth,
      3
    );

    ctx.restore();
  }

  collides(meteor) {
    const left = this.x - this.width / 2;
    const right = this.x + this.width / 2;
    const top = this.y - this.height / 2;
    const bottom = this.y + this.height / 2;

    const closestX = Math.max(left, Math.min(meteor.x, right));
    const closestY = Math.max(top, Math.min(meteor.y, bottom));

    const dx = meteor.x - closestX;
    const dy = meteor.y - closestY;

    return dx * dx + dy * dy <
      meteor.radius * meteor.radius;
  }
}

export class Shelter {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.health = 100;
    this.width = 90;
    this.height = 55;
    this.flash = 0;
  }

  hit(damage = 10) {
    this.health = Math.max(0, this.health - damage);
    this.flash = 1;
  }

  draw(ctx) {
    ctx.save();

    if (this.flash > 0) {
      ctx.shadowColor = "#ff573d";
      ctx.shadowBlur = 25;
      this.flash -= 0.05;
    }

    ctx.fillStyle = "#263f5c";
    ctx.fillRect(
      this.x - this.width / 2,
      this.y,
      this.width,
      this.height
    );

    ctx.fillStyle = "#48e8ff";
    ctx.fillRect(
      this.x - this.width / 2 + 12,
      this.y + 13,
      17,
      18
    );

    ctx.fillRect(
      this.x + this.width / 2 - 29,
      this.y + 13,
      17,
      18
    );

    ctx.fillStyle = "#15263b";
    ctx.fillRect(this.x - 9, this.y + 29, 18, 26);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#48e8ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      this.x - this.width / 2,
      this.y,
      this.width,
      this.height
    );

    ctx.fillStyle = "#08111e";
    ctx.fillRect(this.x - 45, this.y - 10, 90, 5);

    ctx.fillStyle = this.health > 50
      ? "#7bf5c4"
      : this.health > 20
        ? "#ffb84d"
        : "#ff4f4f";

    ctx.fillRect(
      this.x - 45,
      this.y - 10,
      90 * this.health / 100,
      5
    );

    ctx.restore();
  }
}
