// Turkey Escape — the game loop: states (title / play / paused / caught /
// escaped), collisions, scoring, the farmer catch, and the HUD. Reset all
// per-run state at the start of every run.
import { CONFIG, speedFor } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { drawScene } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const el = {
  hud: document.getElementById('hud'),
  score: document.getElementById('hud-score'),
  corn: document.getElementById('hud-corn'),
  lives: document.getElementById('hud-lives'),
  stage: document.getElementById('hud-stage'),
  fill: document.getElementById('hud-fill'),
  turkey: document.getElementById('hud-turkey'),
  dist: document.getElementById('hud-dist'),
  farmer: document.getElementById('hud-farmer'),
  title: document.getElementById('title'),
  end: document.getElementById('end'),
  endKicker: document.getElementById('end-kicker'),
  endTitle: document.getElementById('end-title'),
  endText: document.getElementById('end-text'),
  endStats: document.getElementById('end-stats'),
  toast: document.getElementById('toast'),
  btnStart: document.getElementById('btn-start'),
  btnAgain: document.getElementById('btn-again'),
  btnMute: document.getElementById('btn-mute'),
  btnPause: document.getElementById('btn-pause'),
};

export class Game {
  constructor() {
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World();
    this.sounds = new SoundBank();
    this.phase = 'title'; // title | play | paused | caught | escaped
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.lives = CONFIG.startLives;
    this.runTime = 0;
    this.speed = CONFIG.speedStart;
    this.lastTs = 0;
    this.toastTimer = 0;
    this.shotMode = new URLSearchParams(location.search).get('shot');
  }

  resetRunState(seed) {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset(seed);
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.lives = CONFIG.startLives;
    this.runTime = 0;
    this.speed = CONFIG.speedStart;
  }

  startRun(seed = (Math.random() * 1e9) | 0) {
    this.resetRunState(seed);
    this.phase = 'play';
    el.title.classList.add('hidden');
    el.end.classList.add('hidden');
    el.hud.classList.remove('hidden');
    this.sounds.ensure();
    this.updateHud();
  }

  showTitle() {
    this.phase = 'title';
    this.resetRunState(20261128);
    el.title.classList.remove('hidden');
    el.end.classList.add('hidden');
    el.hud.classList.add('hidden');
  }

  endRun(escaped, text) {
    this.phase = escaped ? 'escaped' : 'caught';
    el.hud.classList.add('hidden');
    el.end.classList.remove('hidden');
    el.endKicker.textContent = escaped ? '🦃 FREEDOM!' : '🍗 CAUGHT!';
    el.endTitle.textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
    el.endText.textContent = text;
    const mins = Math.floor(this.runTime / 60);
    const secs = Math.floor(this.runTime % 60).toString().padStart(2, '0');
    const stats = [
      ['DISTANCE', `${Math.floor(this.distance)} m`],
      ['SCORE', `${this.score}`],
      ['CORN', `🌽 ${this.corn}`],
      ['TIME', `${mins}:${secs}`],
    ];
    el.endStats.innerHTML = stats
      .map(([k, v]) => `<div class="stat"><small>${k}</small>${v}</div>`)
      .join('');
    if (escaped) this.sounds.escaped();
    else this.sounds.caught();
  }

  toast(msg, ms = 1600) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.toast.classList.add('hidden'), ms);
  }

  togglePause() {
    if (this.phase === 'play') {
      this.phase = 'paused';
      this.toast('⏸ PAUSED — press P to keep running', 3000);
    } else if (this.phase === 'paused') {
      this.phase = 'play';
      this.toast('▶ RUN!', 700);
    }
  }

  toggleMute() {
    this.sounds.ensure();
    const muted = this.sounds.toggleMute();
    el.btnMute.textContent = muted ? '🔇' : '🔊';
    this.toast(muted ? '🔇 Sound off' : '🔊 Sound on', 900);
  }

  restart() {
    if (this.phase === 'play' || this.phase === 'paused'
      || this.phase === 'caught' || this.phase === 'escaped') {
      this.startRun();
    }
  }

  confirm() {
    if (this.phase === 'title') this.startRun();
    else if (this.phase === 'caught' || this.phase === 'escaped') this.startRun();
  }

  jump() {
    if (this.phase === 'title' || this.phase === 'caught' || this.phase === 'escaped') {
      this.startRun();
      return;
    }
    if (this.phase !== 'play') return;
    this.sounds.ensure();
    if (this.turkey.jump()) this.sounds.jump();
  }

  jumpRelease() {
    this.turkey.cutJump();
  }

  duck(on) {
    if (this.phase === 'play') this.turkey.setDuck(on);
  }

  // ---- per-frame update (play phase only) ----
  update(dt) {
    const now = performance.now();
    this.runTime += dt;
    this.speed = speedFor(this.distance);
    this.distance += this.speed * dt;
    this.world.update(dt, this.speed, this.distance);
    this.turkey.update(dt, now, this.speed);
    this.farmer.update(dt);

    // The farmer grabs the turkey the moment the gap closes to zero.
    // Checked BEFORE clean-clear / corn rewards, so a passing obstacle
    // can never rescue the turkey in the same frame the gap hits zero.
    if (this.farmer.gap <= CONFIG.farmerCatchGap && !this.turkey.invulnerable) {
      this.lives -= 1;
      this.turkey.invulnerableUntil = now + 2000;
      if (this.lives <= 0) {
        this.endRun(false, 'The farmer finally got his Thanksgiving dinner. The oven was already hot…');
        return;
      }
      this.farmer.onGrabReset();
      this.sounds.caught();
      this.toast(`🖐 GRABBED! You wriggled free — ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left!`, 2000);
    }

    const tb = this.turkey.box();

    // Corn pickups.
    for (const c of this.world.corns) {
      if (!c.taken && World.overlaps(tb, this.world.cornBox(c))) {
        c.taken = true;
        this.corn += 1;
        this.score += 10;
        this.farmer.onCleanEscape('corn');
        this.sounds.corn();
        if (this.corn % CONFIG.cornPerBonusLife === 0 && this.lives < CONFIG.startLives) {
          this.lives += 1;
          this.toast(`🌽 ${this.corn} corn — BONUS LIFE! ❤`, 1800);
        }
      }
    }

    // Obstacles: clean clear scores, a hit is a stumble.
    for (const o of this.world.obstacles) {
      const ob = this.world.obstacleBox(o);
      if (!o.passed && o.x + o.w < this.turkey.x - this.turkey.w / 2) {
        o.passed = true;
        if (!o.scored) {
          o.scored = true;
          this.score += o.kind === 'oven' ? 25 : o.kind === 'knife' ? 20 : o.kind === 'fence' ? 15 : 10;
          this.farmer.onCleanEscape('jump');
        }
      }
      if (!o.scored && !this.turkey.invulnerable && World.overlaps(tb, ob)) {
        o.scored = true; // hit once, never twice
        this.farmer.onStumble();
        this.turkey.invulnerableUntil = now + 1000;
        this.sounds.stumble();
        this.toast('💥 STUMBLE! The farmer is closing in!', 1500);
      }
    }

    // Freedom!
    if (this.distance >= CONFIG.winDistance) {
      this.distance = CONFIG.winDistance;
      this.endRun(true, '1000 metres, three ovens and one very angry farmer behind you — you are free, and dinner is cancelled!');
      return;
    }

    this.updateHud();
  }

  updateHud() {
    el.score.textContent = `SCORE ${this.score}`;
    el.corn.textContent = `🌽 ${this.corn}`;
    el.lives.textContent = '❤'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, CONFIG.startLives - this.lives));
    el.stage.textContent = this.world.stage.name;
    const p = Math.min(1, this.distance / CONFIG.winDistance);
    el.fill.style.width = `${p * 100}%`;
    el.turkey.style.left = `${p * 100}%`;
    el.dist.textContent = `${Math.floor(this.distance)} m / ${CONFIG.winDistance} m`;
    el.farmer.classList.toggle('hidden', !this.farmer.closingIn);
  }

  frame(ts) {
    const dt = Math.min(0.05, this.lastTs ? (ts - this.lastTs) / 1000 : 0.016);
    this.lastTs = ts;
    if (this.phase === 'play') this.update(dt);
    drawScene(ctx, this, ts / 1000);
    requestAnimationFrame((t) => this.frame(t));
  }

  // Read-only snapshot for playtests and debugging.
  snapshot() {
    return {
      phase: this.phase,
      distance: Math.floor(this.distance),
      lives: this.lives,
      score: this.score,
      corn: this.corn,
      farmerGap: Math.round(this.farmer.gap),
      farmerMood: this.farmer.mood,
      speed: +this.speed.toFixed(2),
      stage: this.world.stage.name,
      obstacles: this.world.obstacles.length,
      turkeyY: Math.round(this.turkey.y),
      grounded: this.turkey.grounded,
    };
  }
}

const game = new Game();
window.__turkey = game; // playtest hook: game.snapshot(), game.startRun(), …

const input = new Input({
  jump: () => game.jump(),
  jumpRelease: () => game.jumpRelease(),
  duck: (on) => game.duck(on),
  togglePause: () => game.togglePause(),
  toggleMute: () => game.toggleMute(),
  restart: () => game.restart(),
  confirm: () => game.confirm(),
});
input.attach();

el.btnStart.addEventListener('click', () => game.startRun());
el.btnAgain.addEventListener('click', () => game.startRun());
el.btnMute.addEventListener('click', () => game.toggleMute());
el.btnPause.addEventListener('click', () => game.togglePause());

if (!applyShot(game, game.shotMode)) game.showTitle();
requestAnimationFrame((t) => game.frame(t));
