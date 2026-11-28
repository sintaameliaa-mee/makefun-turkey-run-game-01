// Turkey Escape — tuning constants. One place for every number that
// decides how the run feels: speeds, jump, lives, win distance, spawns.
export const CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundY: 462,            // y of the dirt track the turkey runs on
  winDistance: 1000,       // metres to freedom: ESCAPED
  startLives: 3,
  cornPerBonusLife: 10,    // every 10 corn earns a life back (max 3)

  // Turkey physics (pixels, seconds)
  gravity: 2600,
  jumpVelocity: -880,      // full jump; releasing early cuts it (variable jump)
  jumpCut: 0.45,           // velocity kept when the jump key is released early
  runBobHz: 11,

  // Run speed in metres/second; ramps up with distance.
  speedStart: 7.0,
  speedEnd: 12.5,
  pxPerMetre: 46,          // world scroll speed = speed * pxPerMetre

  // Farmer chase: gap in pixels behind the turkey. A stumble shrinks it,
  // a clean jump or corn grows it. Gap <= 0 costs a life.
  farmerGapStart: 190,
  farmerGapMax: 260,
  farmerCatchGap: 0,
  farmerStumbleCost: 95,  // gap lost when the turkey trips on an obstacle
  farmerJumpReward: 14,   // gap regained per cleanly cleared obstacle
  farmerCornReward: 3,
  farmerCloseWarn: 80,    // HUD warning below this gap

  // Spawning: seconds between obstacle groups, shrinking as speed rises.
  spawnGapMin: 0.95,
  spawnGapMax: 1.75,
  cornArcChance: 0.55,     // chance a jump arc carries a corn trail
  cornRowChance: 0.4,      // chance of a ground corn row between obstacles
};

export const STAGES = [
  { from: 0,   name: 'FARMYARD', skyTop: '#7ec8f2', skyBot: '#fde9b8', hill: '#7fae4e' },
  { from: 300, name: 'BARNYARD', skyTop: '#f2a65e', skyBot: '#fbe3a1', hill: '#a8763e' },
  { from: 700, name: 'THE KITCHEN', skyTop: '#8a5a3b', skyBot: '#e8b06a', hill: '#6b4a2f' },
];

export function stageFor(distance) {
  let s = STAGES[0];
  for (const cand of STAGES) if (distance >= cand.from) s = cand;
  return s;
}

export function speedFor(distance) {
  const t = Math.min(1, distance / CONFIG.winDistance);
  return CONFIG.speedStart + (CONFIG.speedEnd - CONFIG.speedStart) * t;
}
