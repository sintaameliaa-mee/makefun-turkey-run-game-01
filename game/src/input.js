// Turkey Escape — keyboard + mouse + touch input. One jump key, one duck
// key, plus pause / mute / restart. Callbacks are wired by main.js.
export class Input {
  constructor(handlers) {
    this.handlers = handlers;
    this.jumpHeld = false;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  isJumpKey(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }

  isDuckKey(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }

  onKeyDown(e) {
    if (this.isJumpKey(e.code)) {
      e.preventDefault();
      if (!e.repeat) {
        this.jumpHeld = true;
        this.handlers.jump();
      }
    } else if (this.isDuckKey(e.code)) {
      e.preventDefault();
      this.handlers.duck(true);
    } else if (e.code === 'KeyP') {
      this.handlers.togglePause();
    } else if (e.code === 'KeyM') {
      this.handlers.toggleMute();
    } else if (e.code === 'KeyR') {
      this.handlers.restart();
    } else if (e.code === 'Enter') {
      this.handlers.confirm();
    }
  }

  onKeyUp(e) {
    if (this.isJumpKey(e.code)) {
      this.jumpHeld = false;
      this.handlers.jumpRelease();
    } else if (this.isDuckKey(e.code)) {
      this.handlers.duck(false);
    }
  }

  onPointerDown(e) {
    // Clicks on buttons / panels are theirs; a click on the canvas jumps.
    if (e.target.closest('button') || e.target.closest('.panel')) return;
    this.jumpHeld = true;
    this.handlers.jump();
  }

  onPointerUp() {
    if (!this.jumpHeld) return;
    this.jumpHeld = false;
    this.handlers.jumpRelease();
  }
}
