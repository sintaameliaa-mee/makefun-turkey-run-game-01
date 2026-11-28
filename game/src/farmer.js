// Turkey Escape — the farmer. He never stops chasing: the gap behind the
// turkey shrinks on every stumble and grows on every clean jump and corn.
// He has three moods the renderer shows: CHASING, CLOSING IN, SEARCHING
// (he pauses, scratches his head, when the turkey pulls far ahead).
import { CONFIG } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CONFIG.farmerGapStart; // pixels behind the turkey
    this.mood = 'CHASING';
    this.runPhase = 0;
    this.shoutUntil = 0;
  }

  get x() { return 190 - this.gap; }

  get closingIn() { return this.gap < CONFIG.farmerCloseWarn; }

  // Called when the turkey trips: the farmer lunges forward.
  onStumble() {
    this.gap = Math.max(0, this.gap - CONFIG.farmerStumbleCost);
    this.mood = 'CLOSING IN';
    this.shoutUntil = performance.now() + 900;
  }

  // Called on a clean clear / corn: the turkey pulls away.
  onCleanEscape(kind) {
    const gain = kind === 'corn' ? CONFIG.farmerCornReward : CONFIG.farmerJumpReward;
    this.gap = Math.min(CONFIG.farmerGapMax, this.gap + gain);
  }

  // After a grab the farmer is shoved back and briefly SEARCHING.
  onGrabReset() {
    this.gap = CONFIG.farmerGapStart;
    this.mood = 'SEARCHING';
  }

  update(dt) {
    this.runPhase += dt * 9;
    // When far behind he jogs to keep pressure; never auto-catches.
    if (this.gap > CONFIG.farmerGapMax - 30) this.gap -= dt * 6;
    if (this.gap >= CONFIG.farmerGapMax - 30 && this.mood !== 'CLOSING IN') {
      this.mood = 'SEARCHING';
    } else if (!this.closingIn && this.mood !== 'SEARCHING') {
      this.mood = 'CHASING';
    }
    if (this.closingIn) this.mood = 'CLOSING IN';
    if (performance.now() > this.shoutUntil && this.mood === 'CLOSING IN' && !this.closingIn) {
      this.mood = 'CHASING';
    }
  }
}
