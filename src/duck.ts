import { GameObject } from "./game-object";
import { random } from "./utils";
import { createVector } from "./vector";

const SLOP = 0.01;
const PERCENT = 0.3;

const TAG_NAME = "duck";
const RADIUS = 80;

export class Duck extends GameObject {
  tags = [TAG_NAME];
  pos = createVector();
  vel = createVector();
  acc = createVector();

  angle = 0;

  mount() {
    this.pos = createVector(random(RADIUS, this.scene.width - RADIUS), -(RADIUS * 4));
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.angle = random(0, Math.PI * 2);
  }

  private boundaries() {
    if (this.pos.x > this.scene.width - RADIUS) {
      this.pos.x = this.scene.width - RADIUS;
      this.vel.x = 0;
    }
    if (this.pos.x < RADIUS) {
      this.pos.x = RADIUS;
      this.vel.x = 0;
    }
    if (this.scene.floor && this.pos.y > this.scene.height - RADIUS) {
      this.pos.y = this.scene.height - RADIUS;
      this.vel.y = 0;
    }
  }

  private resolve() {
    const ducks = this.scene.gameObjects as Duck[];

    for (const duck of ducks) {
      if (duck === this) {
        continue;
      }

      const delta = duck.pos.clone().sub(this.pos);

      const minDist = RADIUS * 2;
      const dist = delta.mag();

      if (dist > 0 && dist < minDist) {
        const normal = delta.clone().normalize();
        const overlap = minDist - dist;

        if (overlap > SLOP) {
          const correction = normal.clone().mult((overlap - SLOP) * PERCENT);
          this.pos.sub(correction);
          duck.pos.add(correction);
        }

        const relativeVelocity = duck.vel.clone().sub(this.vel);
        const velAlongNormal = relativeVelocity.dot(normal);

        // do not resolve if velocities are separating
        if (velAlongNormal < 0) {
          const impulseMagnitude = 0.9 * velAlongNormal;
          const impulse = normal.clone().mult(impulseMagnitude);
          this.vel.add(impulse);
          duck.vel.sub(impulse);
        }
      }
    }
  }

  update(): void {
    this.acc.add(createVector(0, 1));
    this.vel.add(this.acc);
    this.pos.add(this.vel);

    this.acc.mult(0);
    this.vel.mult(0.98);

    for (let i = 0; i < 8; i++) {
      this.boundaries();
      this.resolve();
    }

    if (this.pos.y >= this.scene.height + RADIUS) {
      this.remove();
    }
  }

  render(): void {
    const ctx = this.scene.ctx;

    ctx.save();

    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.angle);

    ctx.drawImage(this.scene.images.duck, -RADIUS, -RADIUS, RADIUS * 2, RADIUS * 2);

    // ctx.beginPath();
    // ctx.arc(0, 0, RADIUS, 0, 2 * Math.PI);
    // ctx.stroke();

    ctx.restore();
  }
}
