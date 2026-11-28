// Turkey Escape — the player. A plucky turkey: runs, jumps with variable
// height (hold to jump higher), ducks to slide under flying knives.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 190;                 // fixed screen x; the world scrolls past
    this.y = CONFIG.groundY;      // feet y
    this.vy = 0;
    this.w = 46;
    this.h = 58;                  // standing height
    this.ducking = false;
    this.grounded = true;
    this.invulnerableUntil = 0;   // ms timestamp; flashes after a grab
    this.runPhase = 0;
    this.dead = false;
  }

  get height() { return this.ducking ? 34 : this.h; }

  // Hitbox, slightly forgiving so near-misses feel fair.
  box() {
    return {
      x: this.x - this.w / 2 + 7,
      y: this.y - this.height + 4,
      w: this.w - 14,
      h: this.height - 6,
    };
  }

  jump(now) {
    if (!this.grounded || this.dead) return false;
    this.vy = CONFIG.jumpVelocity;
    this.grounded = false;
    this.ducking = false;
    return true;
  }

  // Releasing the jump key early cuts the rise: short hop vs full leap.
  cutJump() {
    if (!this.grounded && this.vy < 0) this.vy *= CONFIG.jumpCut;
  }

  setDuck(on) {
    if (this.grounded) this.ducking = on;
  }

  update(dt, now, speed) {
    if (this.dead) return;
    this.runPhase += dt * CONFIG.runBobHz * (0.7 + speed / 14);
    if (!this.grounded) {
      this.vy += CONFIG.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= CONFIG.groundY) {
        this.y = CONFIG.groundY;
        this.vy = 0;
        this.grounded = true;
      }
    }
  }

  get invulnerable() {
    return performance.now() < this.invulnerableUntil;
  }
}
