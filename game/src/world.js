// The world: the turkey, the farmer on its tail, and the farmyard scrolling past.
// The turkey holds one spot on the screen while distance, obstacles and corn flow
// left; the farmer gains on every stumble and falls back on every clean stretch.
// One step is 1/60 s. step() returns the events that happened, as a bitmask.
import {
  FARMER, GROUND_Y, HANG_GAP, OBSTACLES, RUN, STAGES, STEP, TURKEY, VIEW,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_JUMP = 16;

// How far apart, in travelled pixels, two hazards may stand at closest.
const MIN_GAP_PX = 430;
const MAX_GAP_PX = 720;

function stageAt(distanceMetres) {
  let found = STAGES[0];
  for (const stage of STAGES) {
    if (distanceMetres >= stage.from) found = stage;
  }
  return found;
}

function obstacleWeights(stageName) {
  if (stageName === 'FARMYARD') return [['fence', 5], ['hay', 4], ['knife', 3], ['hangknife', 2], ['oven', 1]];
  if (stageName === 'BARN') return [['fence', 4], ['hay', 3], ['knife', 4], ['hangknife', 4], ['oven', 2]];
  return [['oven', 5], ['knife', 4], ['hangknife', 4], ['fence', 2], ['hay', 2]];
}

function pickWeighted(random, table) {
  let total = 0;
  for (const entry of table) total += entry[1];
  let roll = random.next() * total;
  for (const entry of table) {
    roll -= entry[1];
    if (roll <= 0) return entry[0];
  }
  return table[0][0];
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    cornCount: 0,
    lives: RUN.lives,
    speed: RUN.startSpeed,
    farmerGap: FARMER.startGap,
    turkey: {
      x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0,
      width: TURKEY.width, height: TURKEY.height,
      grounded: true, ducking: false, invuln: 0, runPhase: 0,
    },
    obstacles: [],
    corns: [],
    stage: STAGES[0],
    over: false,
    escaped: false,
    cause: '',
    nextSpawnAt: 500,
  };

  function spawnObstacle(x) {
    const type = pickWeighted(random, obstacleWeights(state.stage.name));
    const spec = OBSTACLES[type];
    if (type === 'hangknife') {
      state.obstacles.push({
        type, x, y: 0, width: spec.width, height: GROUND_Y - HANG_GAP,
        sway: random.range(0, Math.PI * 2), passed: false,
      });
    } else {
      state.obstacles.push({
        type, x, y: GROUND_Y - spec.height, width: spec.width, height: spec.height,
        passed: false, flicker: random.next(),
      });
    }
  }

  function spawnCornArc(x) {
    const high = random.next() < 0.5;
    const baseY = high ? GROUND_Y - 190 : GROUND_Y - 70;
    for (let i = 0; i < 3; i += 1) {
      state.corns.push({ x: x + i * 52, y: baseY, taken: false, bob: random.range(0, Math.PI * 2) });
    }
  }

  function overlaps(a, b, shrinkA, shrinkB) {
    return (
      a.x + shrinkA < b.x + b.width - shrinkB
      && a.x + a.width - shrinkA > b.x + shrinkB
      && a.y + shrinkA < b.y + b.height - shrinkB
      && a.y + a.height - shrinkA > b.y + shrinkB
    );
  }

  const world = {
    state,
    reset() {
      state.time = 0;
      state.distance = 0;
      state.score = 0;
      state.cornCount = 0;
      state.lives = RUN.lives;
      state.speed = RUN.startSpeed;
      state.farmerGap = FARMER.startGap;
      state.turkey.x = TURKEY.x;
      state.turkey.y = GROUND_Y - TURKEY.height;
      state.turkey.vy = 0;
      state.turkey.width = TURKEY.width;
      state.turkey.height = TURKEY.height;
      state.turkey.grounded = true;
      state.turkey.ducking = false;
      state.turkey.invuln = 0;
      state.turkey.runPhase = 0;
      state.obstacles.length = 0;
      state.corns.length = 0;
      state.stage = STAGES[0];
      state.over = false;
      state.escaped = false;
      state.cause = '';
      state.nextSpawnAt = 500;
    },

    // jumpHeld is true while the player asks to jump; duckHeld while they duck.
    // ambient (title screen) scrolls the farm without hazards or a chase.
    step(dt, jumpHeld, duckHeld, ambient = false) {
      let events = 0;
      const turkey = state.turkey;
      state.time += dt;

      if (ambient) {
        state.speed = 120;
        state.distance += (state.speed * dt) / RUN.pixelsPerMetre;
        turkey.runPhase += dt * 9;
        return events;
      }

      // Speed grows with distance; the farmer falls back on clean running.
      state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distance * RUN.speedPerMetre);
      state.distance += (state.speed * dt) / RUN.pixelsPerMetre;
      state.score = Math.floor(state.distance) + state.cornCount * RUN.cornScore;
      state.stage = stageAt(state.distance);
      state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cleanRecovery * dt);
      if (turkey.invuln > 0) turkey.invuln -= dt;

      // The turkey: jump, gravity, duck. A jump only leaves the ground from the ground.
      if (jumpHeld && turkey.grounded) {
        turkey.vy = TURKEY.jumpVelocity;
        turkey.grounded = false;
        events |= EVENT_JUMP;
      }
      turkey.vy += TURKEY.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y - turkey.height) {
        turkey.y = GROUND_Y - turkey.height;
        turkey.vy = 0;
        turkey.grounded = true;
      }
      turkey.ducking = duckHeld && turkey.grounded;
      turkey.width = turkey.ducking ? TURKEY.duckWidth : TURKEY.width;
      turkey.height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
      if (turkey.grounded) turkey.y = GROUND_Y - turkey.height;
      if (turkey.grounded) turkey.runPhase += dt * (6 + state.speed / 60);

      // Hazards and corn arrive from the right and scroll left.
      const travelled = state.speed * dt;
      if (state.distance * RUN.pixelsPerMetre >= state.nextSpawnAt) {
        const x = VIEW.width + 60;
        if (random.next() < 0.3) spawnCornArc(x + 120);
        spawnObstacle(x);
        state.nextSpawnAt = state.distance * RUN.pixelsPerMetre
          + random.range(MIN_GAP_PX, MAX_GAP_PX) * (RUN.maxSpeed / state.speed);
      }
      for (const obstacle of state.obstacles) obstacle.x -= travelled;
      for (const corn of state.corns) corn.x -= travelled;
      state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);
      state.corns = state.corns.filter((c) => c.x > -40);

      // Corn: a cob the turkey touches is eaten.
      for (const corn of state.corns) {
        if (!corn.taken && overlaps(
          { x: turkey.x, y: turkey.y, width: turkey.width, height: turkey.height },
          { x: corn.x - 16, y: corn.y - 16, width: 32, height: 32 }, 4, 0,
        )) {
          corn.taken = true;
          state.cornCount += 1;
          state.score = Math.floor(state.distance) + state.cornCount * RUN.cornScore;
          events |= EVENT_CORN;
        }
      }
      state.corns = state.corns.filter((c) => !c.taken);

      // Hazards: one touch costs a life and the farmer gains; three and he catches the turkey.
      if (turkey.invuln <= 0) {
        for (const obstacle of state.obstacles) {
          if (obstacle.passed) continue;
          const box = { x: turkey.x, y: turkey.y, width: turkey.width, height: turkey.height };
          if (overlaps(box, obstacle, 8, 5)) {
            obstacle.passed = true;
            state.lives -= 1;
            state.farmerGap -= FARMER.stumbleGain;
            turkey.invuln = 1.2;
            events |= EVENT_HIT;
            if (state.lives <= 0) {
              state.over = true;
              state.cause = 'caught';
              events |= EVENT_OVER;
            }
            break;
          }
          if (obstacle.x + obstacle.width < turkey.x) obstacle.passed = true;
        }
      }

      // The farmer catches the turkey when the gap closes, and the woods save it at 1500 m.
      if (state.farmerGap <= FARMER.catchGap) {
        state.over = true;
        state.cause = 'caught';
        events |= EVENT_OVER;
      }
      if (!state.over && state.distance >= RUN.escapeMetres) {
        state.escaped = true;
        events |= EVENT_ESCAPED;
      }
      return events;
    },
  };

  return world;
}
