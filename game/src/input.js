// Keyboard and mouse input, read once a frame. Keys are the turkey's legs: jump,
// duck, pause, restart and mute. A click or a tap does what Space does on the
// screen the game is on (start, jump, restart).
export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_RESTART = 8;
export const ACTION_MUTE = 16;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Enter', 'Space']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const RESTART_KEYS = new Set(['KeyR']);
const MUTE_KEYS = new Set(['KeyM']);

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let clicked = false;

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code) || DUCK_KEYS.has(event.code) || event.code === 'Space') {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(event.code);
    if (JUMP_KEYS.has(event.code)) actions |= ACTION_JUMP | ACTION_CONFIRM;
    if (CONFIRM_KEYS.has(event.code)) actions |= ACTION_CONFIRM;
    if (PAUSE_KEYS.has(event.code)) actions |= ACTION_PAUSE;
    if (RESTART_KEYS.has(event.code)) actions |= ACTION_RESTART;
    if (MUTE_KEYS.has(event.code)) actions |= ACTION_MUTE;
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onPointerDown(event) {
    event.preventDefault();
    clicked = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Is the turkey ducking right now (a held key)?
    ducking() {
      for (const code of DUCK_KEYS) if (held.has(code)) return true;
      return false;
    },
    // One-shot actions since the last read; reading clears them.
    takeActions() {
      const out = actions | (clicked ? ACTION_JUMP | ACTION_CONFIRM : 0);
      actions = 0;
      clicked = false;
      return out;
    },
  };
}
