// Turkey Escape — screenshot staging (?shot=...). Each mode puts the real
// game into a real, rendered state: title, mid-run, caught, or escaped.
// No composited images: every screenshot is the game drawing itself.
import { CONFIG } from './config.js';

function seedRun(game, distance, lives, score, corn) {
  game.startRun(20261128);
  game.distance = distance;
  game.lives = lives;
  game.score = score;
  game.corn = corn;
  game.world.distance = distance;
  game.world.scrollX = distance * CONFIG.pxPerMetre;
  game.world.spawnGroup(distance);
  game.world.spawnGroup(distance);
  // Nudge the spawned groups into frame so the shot reads at a glance.
  game.world.obstacles.forEach((o, i) => { o.x = 560 + i * 260; });
  game.world.corns.forEach((c, i) => { c.x = 330 + i * 46; c.y = 400 - (i % 3) * 26; });
  game.farmer.gap = 150;
}

export function applyShot(game, shot) {
  if (!shot) return false;
  if (shot === 'start') {
    game.showTitle();
    return true;
  }
  if (shot === 'play') {
    seedRun(game, 412, 3, 640, 7);
    game.turkey.y = CONFIG.groundY - 170; // high over the fence ahead
    game.turkey.vy = -380;
    game.turkey.grounded = false;
    // Put the first fence right in the jump's path so the leap reads.
    if (game.world.obstacles[0]) game.world.obstacles[0].x = 285;
    return true;
  }
  if (shot === 'caught') {
    seedRun(game, 731, 0, 1180, 12);
    game.runTime = 87;
    game.endRun(false, 'The farmer finally got his Thanksgiving dinner.');
    return true;
  }
  if (shot === 'escaped') {
    seedRun(game, 1000, 2, 2140, 18);
    game.runTime = 132;
    game.endRun(true, '1000 metres, three ovens, one very angry farmer — free at last!');
    return true;
  }
  return false;
}
