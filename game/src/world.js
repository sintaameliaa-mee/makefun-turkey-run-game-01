// Turkey Escape — the world scrolling past: fences, hay bales, ovens and
// flying carving knives to dodge, plus corn to collect. Spawning ramps
// with distance: farmyard fences, then barnyard ovens, then the kitchen's
// knife storm. Every obstacle is cleared at most once for score.
import { CONFIG, stageFor } from './config.js';
import { mulberry32, pick, range } from './random.js';

const KINDS = {
  fence: { w: 34, h: 52, jump: true,  score: 15 },
  hay:   { w: 52, h: 40, jump: true,  score: 10 },
  oven:  { w: 58, h: 78, jump: true,  score: 25 },
  knife: { w: 56, h: 14, jump: false, score: 20 }, // flies at head height: DUCK
};

function kindsFor(distance) {
  if (distance < 300) return ['fence', 'fence', 'hay', 'fence', 'hay'];
  if (distance < 700) return ['fence', 'hay', 'oven', 'fence', 'oven', 'hay'];
  return ['oven', 'knife', 'fence', 'oven', 'knife', 'hay', 'oven'];
}

export class World {
  constructor(seed = 20261128) {
    this.reset(seed);
  }

  reset(seed = 20261128) {
    this.rng = mulberry32(seed);
    this.obstacles = [];   // {kind, x, y, w, h, scored, passed}
    this.corns = [];       // {x, y, taken}
    this.nextSpawnX = 980; // x where the next group appears
    this.spawnIn = 1.1;    // seconds until the next group
    this.distance = 0;
    this.scrollX = 0;      // total pixels scrolled (parallax)
  }

  spawnGroup(distance) {
    const kind = pick(this.rng, kindsFor(distance));
    const def = KINDS[kind];
    const x = this.nextSpawnX;
    if (kind === 'knife') {
      // A carving knife sails at head height: duck, don't jump into it.
      const y = CONFIG.groundY - 62 - range(this.rng, 0, 14);
      this.obstacles.push({ kind, x, y, w: def.w, h: def.h, scored: false, passed: false, vy: 0 });
    } else {
      this.obstacles.push({
        kind, x, y: CONFIG.groundY, w: def.w, h: def.h, scored: false, passed: false,
      });
      // A corn arc over jumpable obstacles rewards the leap.
      if (this.rng() < CONFIG.cornArcChance) {
        const apex = CONFIG.groundY - def.h - 46;
        for (let i = -1; i <= 1; i++) {
          this.corns.push({ x: x + def.w / 2 + i * 34, y: apex + Math.abs(i) * 22, taken: false });
        }
      }
    }
    // Sometimes a double: a second fence right behind the first.
    if (kind !== 'knife' && this.rng() < 0.22 && distance > 150) {
      this.obstacles.push({
        kind: 'fence', x: x + 130, y: CONFIG.groundY, w: 34, h: 52, scored: false, passed: false,
      });
    }
    // Sometimes a ground corn row in the gap after the obstacle.
    if (this.rng() < CONFIG.cornRowChance) {
      const n = 3 + Math.floor(this.rng() * 3);
      for (let i = 0; i < n; i++) {
        this.corns.push({ x: x + def.w + 90 + i * 36, y: CONFIG.groundY - 26, taken: false });
      }
    }
  }

  update(dt, speed, distance) {
    this.distance = distance;
    const dx = speed * CONFIG.pxPerMetre * dt;
    this.scrollX += dx;
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnGroup(distance);
      const gap = range(this.rng, CONFIG.spawnGapMin, CONFIG.spawnGapMax);
      this.spawnIn = gap * (CONFIG.speedStart / speed);
      this.nextSpawnX = CONFIG.canvasWidth + 80;
    }
    for (const o of this.obstacles) o.x -= dx;
    for (const c of this.corns) c.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.corns = this.corns.filter((c) => c.x > -40 && !c.taken);
  }

  static overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  obstacleBox(o) {
    if (o.kind === 'knife') return { x: o.x, y: o.y, w: o.w, h: o.h };
    return { x: o.x + 3, y: o.y - o.h, w: o.w - 6, h: o.h };
  }

  cornBox(c) {
    return { x: c.x - 13, y: c.y - 13, w: 26, h: 26 };
  }

  get stage() { return stageFor(this.distance); }
}
