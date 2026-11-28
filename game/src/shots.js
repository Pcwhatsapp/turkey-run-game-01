// The screenshot scenes behind ?shot=title|play|action|end. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot, so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import {
  SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE,
} from './config.js';

const SAMPLE = 1 / 30;
const PLAY_SECONDS = 18;
const END_LIMIT_SECONDS = 600;
const ACTION_LIMIT_SECONDS = 120;

/**
 * The next hazard ahead of the turkey, if any, and how far away its front is.
 */
function nextHazard(state) {
  let found = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < state.turkey.x) continue;
    if (found === null || obstacle.x < found.x) found = obstacle;
  }
  if (found === null) return null;
  return { obstacle: found, gap: found.x - (state.turkey.x + state.turkey.width) };
}

/**
 * The autopilot: jump the low hazards in time, duck under a hanging knife, and
 * otherwise run. A clumsy pilot (lookahead 0) never ducks and jumps too late.
 * The duck is held while a hanging knife is anywhere over the turkey, not just
 * while it approaches, or the turkey stands up into the blade.
 */
function autopilot(state, lookahead) {
  const turkey = state.turkey;
  for (const obstacle of state.obstacles) {
    if (obstacle.type !== 'hangknife') continue;
    if (obstacle.x < turkey.x + turkey.width + 190 && obstacle.x + obstacle.width > turkey.x - 20) {
      if (lookahead > 0) return { jump: false, duck: true };
    }
  }
  const next = nextHazard(state);
  if (next === null) return { jump: false, duck: false };
  const { obstacle, gap } = next;
  if (obstacle.type === 'hangknife') {
    if (lookahead > 0 && gap < 190) return { jump: false, duck: true };
    return { jump: false, duck: false };
  }
  // Jump by time-to-impact, so the floaty jump's apex lands over the hazard at
  // any speed: about 0.42 s before it arrives.
  if (lookahead > 0 && gap < state.speed * 0.42 && turkey.grounded) return { jump: true, duck: false };
  return { jump: false, duck: false };
}

function stepWorld(world, lookahead) {
  const input = autopilot(world.state, lookahead);
  return world.step(STEP, input.jump, input.duck, false);
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Any other name is the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'action' && name !== 'end') {
    for (let i = 0; i < 5 / STEP; i += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (stepWorld(world, 1) & EVENT_OVER) break;
    }
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'action') {
    // Freeze on a near miss: the turkey well airborne over a hazard while a
    // knife hangs close by, the farmer right behind it.
    for (let i = 0; i < ACTION_LIMIT_SECONDS / STEP; i += 1) {
      const events = stepWorld(world, 1);
      if (events & EVENT_OVER) break;
      const turkey = world.state.turkey;
      const wellAirborne = turkey.y + turkey.height < GROUND_Y - 40;
      const next = nextHazard(world.state);
      const knifeNear = world.state.obstacles.some(
        (o) => (o.type === 'knife' || o.type === 'hangknife')
          && o.x > turkey.x - 40 && o.x < turkey.x + 260,
      );
      if (wellAirborne && next !== null && next.obstacle.type !== 'hangknife' && knifeNear) {
        break;
      }
    }
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: a clumsy pilot that never ducks and jumps too late — it is caught.
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
    if (stepWorld(world, 0) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}

export { SCREEN_ESCAPED };
