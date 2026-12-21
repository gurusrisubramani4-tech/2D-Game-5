
export class Meteor {
  constructor(x, y, speed, size = 13) {
    this.x = x;
    this.y = y;
    this.radius = size;
    this.speed = speed;
    this.angle = Math.random() * Math.PI * 2;
    this.rotation = (Math.random() - 0.5) * 0.08;
    this.dead = false;
    this.damage = 10;
  }

  update(wind = 0) {
    this.y += this.speed;
    this.x += wind;
    this.angle += this.rotation;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const glow = ctx.createRadialGradient(
      0, 0, 2, 0, 0, this.radius * 2.5
    );

    glow.addColorStop(0, "#fff2c4");
    glow.addColorStop(0.3, "#ff9b47");
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e86b35";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffcc75";
    ctx.beginPath();
    ctx.arc(-3, -3, this.radius * 0.35, 0, Math.PI * 2);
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
    this.height = 13;
    this.health = settings.health;
    this.maxHealth = settings.health;
    this.color = settings.color;
    this.dead = false;
  }

  update() {
    if (this.health <= 0) {
      this.dead = true;
    }
  }

  draw(ctx) {
    ctx.save();

    ctx.shadowBlur = 16;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;

    ctx.beginPath();
    ctx.roundRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height,
      5
    );
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff66";
    ctx.fillRect(
      this.x - this.width / 2 + 8,
      this.y - 4,
      this.width - 16,
      2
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

    return dx * dx + dy * dy < meteor.radius * meteor.radius;
  }
}

export class Shelter {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.health = 100;
    this.width = 90;
    this.height = 55;
  }

  hit(damage = 10) {
    this.health = Math.max(0, this.health - damage);
  }

  draw(ctx) {
    ctx.save();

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

    ctx.strokeStyle = "#48e8ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      this.x - this.width / 2,
      this.y,
      this.width,
      this.height
    );

    ctx.restore();
  }
}
