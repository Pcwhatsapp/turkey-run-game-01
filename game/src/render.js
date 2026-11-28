// The renderer: every pixel of Gobble Dash is drawn here, in code. No images, no
// fonts from the network — a turkey, a farmer, an oven, a carving knife, the
// farmyard, the barn and the kitchen, the HUD and the title and end screens.
// The canvas is a fixed 1280x720; CSS scales it to the window.
import { GROUND_Y, STAGES, VIEW } from './config.js';
import {
  SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE,
} from './config.js';

const TURKEY_BROWN = '#8a5a2b';
const TURKEY_DARK = '#6b4423';
const TURKEY_LIGHT = '#a9743f';
const FEATHER_RED = '#c0392b';
const FEATHER_ORANGE = '#e67e22';
const BEAK = '#f39c12';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const w = turkey.width;
  const h = turkey.height;
  const ducking = turkey.ducking;
  const blink = turkey.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  const legSwing = turkey.grounded ? Math.sin(turkey.runPhase * 2) * 10 : 0;
  const cx = x + w / 2;

  // Legs, scissoring as it runs; tucked when it jumps.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const footY = y + h;
  if (turkey.grounded && !ducking) {
    ctx.beginPath();
    ctx.moveTo(cx - 10, footY - 14);
    ctx.lineTo(cx - 10 + legSwing, footY);
    ctx.moveTo(cx + 10, footY - 14);
    ctx.lineTo(cx + 10 - legSwing, footY);
    ctx.stroke();
  } else if (!turkey.grounded) {
    ctx.beginPath();
    ctx.moveTo(cx - 10, footY - 14);
    ctx.lineTo(cx - 16, footY - 2);
    ctx.moveTo(cx + 10, footY - 14);
    ctx.lineTo(cx + 16, footY - 2);
    ctx.stroke();
  }

  // Tail feathers, fanned behind it.
  const tailX = cx - w / 2 + 6;
  const tailY = y + h * 0.42;
  const featherColors = [FEATHER_RED, FEATHER_ORANGE, '#d35400', FEATHER_RED, FEATHER_ORANGE];
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(tailX, tailY);
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(-16, -8, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body, a plump brown oval; flatter and longer when it ducks.
  ctx.fillStyle = TURKEY_BROWN;
  ellipse(ctx, cx, y + h * 0.58, w * 0.52, h * (ducking ? 0.36 : 0.44));
  // Wing.
  ctx.fillStyle = TURKEY_DARK;
  ctx.beginPath();
  ctx.ellipse(cx - 2, y + h * 0.56, w * 0.26, h * 0.22, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head and neck, up front; lowered when it ducks.
  const headY = ducking ? y + h * 0.28 : y + h * 0.08;
  const headX = cx + w * 0.34;
  ctx.fillStyle = TURKEY_LIGHT;
  ctx.beginPath();
  ctx.ellipse(headX - 6, y + h * 0.3, 9, 18, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, headX, headY, 15, 14);
  // Beak.
  ctx.fillStyle = BEAK;
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 26, headY + 3);
  ctx.lineTo(headX + 10, headY + 8);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 12, 5, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye, always looking where it runs.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, headX + 5, headY - 4, 3.2, 3.2);
  ctx.fillStyle = '#fff';
  ellipse(ctx, headX + 6, headY - 5, 1.2, 1.2);

  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, x, time, running) {
  const groundY = GROUND_Y;
  const bob = running ? Math.abs(Math.sin(time * 11)) * 4 : 0;
  const y = groundY - bob;
  // Legs.
  ctx.strokeStyle = '#2c4a6e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = running ? Math.sin(time * 11) * 12 : 0;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 52);
  ctx.lineTo(x + 22 + swing, y);
  ctx.moveTo(x + 40, y - 52);
  ctx.lineTo(x + 40 - swing, y);
  ctx.stroke();
  // Overalls body.
  ctx.fillStyle = '#3a6ea5';
  roundRect(ctx, x + 8, y - 108, 54, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#2c4a6e';
  ctx.fillRect(x + 18, y - 108, 8, 58);
  ctx.fillRect(x + 36, y - 108, 8, 58);
  // Shirt arms, one stretched forward holding the pitchfork.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 56, y - 96);
  ctx.lineTo(x + 78, y - 78);
  ctx.moveTo(x + 12, y - 96);
  ctx.lineTo(x - 4, y - 80);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 78, y - 30);
  ctx.lineTo(x + 84, y - 110);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 84, y - 110);
  ctx.lineTo(x + 76, y - 132);
  ctx.moveTo(x + 84, y - 110);
  ctx.lineTo(x + 84, y - 134);
  ctx.moveTo(x + 84, y - 110);
  ctx.lineTo(x + 92, y - 132);
  ctx.stroke();
  // Head and beard.
  ctx.fillStyle = '#f0c8a0';
  ellipse(ctx, x + 35, y - 122, 17, 16);
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(x + 35, y - 108, 15, 9, 0, 0, Math.PI);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x + 35, y - 134, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 35, y - 140, 17, 10, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + 41, y - 124, 2.4, 2.4);
  ellipse(ctx, x + 30, y - 124, 2.4, 2.4);
}

function drawOven(ctx, obstacle, time) {
  const { x, y, width, height } = obstacle;
  // Body.
  ctx.fillStyle = '#5a5a62';
  roundRect(ctx, x, y, width, height, 8);
  ctx.fill();
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(x, y, width, 14);
  // Door with a fire glow that breathes.
  const glow = 0.55 + Math.sin(time * 5 + obstacle.flicker * 9) * 0.25;
  ctx.fillStyle = '#1c1c22';
  roundRect(ctx, x + 12, y + 26, width - 24, height - 38, 6);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 120, 30, ${glow.toFixed(2)})`;
  roundRect(ctx, x + 18, y + 32, width - 36, height - 50, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y + 44);
  ctx.quadraticCurveTo(x + width / 2 + 12, y + 62, x + width / 2, y + height - 22);
  ctx.quadraticCurveTo(x + width / 2 - 12, y + 62, x + width / 2, y + 44);
  ctx.fill();
  // Chimney and knobs.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(x + width - 26, y - 18, 16, 18);
  ctx.fillStyle = '#d8d8d8';
  ellipse(ctx, x + 18, y + 12, 3, 3);
  ellipse(ctx, x + 30, y + 12, 3, 3);
}

function drawKnife(ctx, obstacle, time) {
  if (obstacle.type === 'hangknife') {
    // A carving knife hung from a hook, swaying; the gap below is the way through.
    const sway = Math.sin(time * 1.6 + obstacle.sway) * 0.14;
    const pivotX = obstacle.x + obstacle.width / 2;
    ctx.save();
    ctx.translate(pivotX, 0);
    ctx.rotate(sway);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    // Handle.
    ctx.fillStyle = '#4a2c14';
    roundRect(ctx, -7, 22, 14, 44, 6);
    ctx.fill();
    // Blade, down to the gap.
    const bladeTop = 66;
    const bladeBottom = obstacle.height;
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-13, bladeTop);
    ctx.lineTo(13, bladeTop);
    ctx.lineTo(0, bladeBottom);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-6, bladeTop + 6);
    ctx.lineTo(2, bladeTop + 6);
    ctx.lineTo(-2, bladeBottom - 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Hook.
    ctx.fillStyle = '#6a6a72';
    ellipse(ctx, pivotX, 6, 6, 6);
    return;
  }
  // A knife lying on the ground, blade up: jump it.
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, x, y + height - 12, 22, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + height - 10);
  ctx.lineTo(x + width, y + 4);
  ctx.lineTo(x + width, y + height - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + height - 12);
  ctx.lineTo(x + width - 8, y + 10);
  ctx.lineTo(x + width - 8, y + height - 8);
  ctx.closePath();
  ctx.fill();
}

function drawFence(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x + 4, y, 8, height);
  ctx.fillRect(x + width - 12, y, 8, height);
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(x, y + 12, width, 9);
  ctx.fillRect(x, y + 34, width, 9);
}

function drawHay(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
  ctx.strokeStyle = '#b8862f';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 6, height / 2 - 6 - Math.abs(i) * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + width / 2 - 14, y + 4);
  ctx.lineTo(x + width / 2 + 14, y + 4);
  ctx.stroke();
}

function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 3 + corn.bob) * 4;
  const x = corn.x;
  const y = corn.y + bob;
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath();
  ctx.ellipse(x - 12, y - 14, 10, 4, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 12, y - 14, 10, 4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ellipse(ctx, x, y, 13, 17);
  ctx.fillStyle = '#e8a33d';
  for (let row = -1; row <= 1; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ellipse(ctx, x + col * 6, y + row * 9, 2.2, 2.2);
    }
  }
}

function drawBackground(ctx, stage, distance, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 92, 44, 44);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 1080, 92, 62, 62);
  // Clouds, drifting.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % 1500) - 110;
    const cy = 70 + i * 36;
    ellipse(ctx, cx, cy, 46, 16);
    ellipse(ctx, cx + 30, cy + 6, 34, 13);
    ellipse(ctx, cx - 32, cy + 7, 30, 12);
  }
  // Distant hills or the kitchen wall, by stage.
  if (stage.prop === 'kitchen') {
    ctx.fillStyle = '#e8c39a';
    ctx.fillRect(0, 300, VIEW.width, 300);
    ctx.strokeStyle = 'rgba(160, 110, 70, 0.5)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 300);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    for (let y = 340; y < GROUND_Y; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#b8573f';
    ctx.fillRect(0, 292, VIEW.width, 10);
  } else {
    ctx.fillStyle = stage.prop === 'woods' ? '#3f6d3a' : '#8fae6a';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 80) {
      ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + distance * 0.4) * 0.01) * 26);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // A barn silhouette in the barn stage, trees in the woods.
    if (stage.prop === 'barn') {
      ctx.fillStyle = '#7a3b2e';
      ctx.fillRect(880, 420, 200, 180);
      ctx.beginPath();
      ctx.moveTo(860, 420);
      ctx.lineTo(980, 340);
      ctx.lineTo(1100, 420);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f7e8c8';
      ctx.fillRect(960, 470, 40, 60);
    }
    if (stage.prop === 'woods') {
      ctx.fillStyle = '#2f5d33';
      for (let i = 0; i < 6; i += 1) {
        const tx = 60 + i * 210;
        ctx.beginPath();
        ctx.moveTo(tx, 330);
        ctx.lineTo(tx + 55, 470);
        ctx.lineTo(tx + 110, 330);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(tx + 48, 470, 14, 40);
      }
    }
  }
  // Ground: grass and a dirt track.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.dirt;
  ctx.fillRect(0, GROUND_Y + 46, VIEW.width, VIEW.height - GROUND_Y - 46);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -((distance * 2) % 46); x < VIEW.width; x += 46) {
    ctx.fillRect(x, GROUND_Y + 58, 22, 5);
  }
  // Stage props along the track: pumpkins in the farmyard, hay in the barn.
  if (stage.prop === 'farm' || stage.prop === 'barn') {
    for (let i = 0; i < 3; i += 1) {
      const px = ((i * 520 + 260 - distance * 2) % 1400 + 1400) % 1400 - 60;
      ctx.fillStyle = '#e67e22';
      ellipse(ctx, px, GROUND_Y + 22, 22, 17);
      ctx.fillStyle = '#2f7d32';
      ctx.fillRect(px - 3, GROUND_Y - 2, 6, 10);
    }
  }
}

function drawHud(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  roundRect(ctx, 16, 14, 560, 54, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${state.score}`, 32, 42);
  ctx.fillStyle = '#ffd23d';
  ctx.fillText(`${Math.floor(state.distance)} m`, 250, 42);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`BEST ${best}`, 400, 42);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 1090 + i * 40;
    const hy = 40;
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 14, hy - 4, hx - 6, hy - 14, hx, hy - 5);
    ctx.bezierCurveTo(hx + 6, hy - 14, hx + 14, hy - 4, hx, hy + 10);
    ctx.fill();
  }
  // Stage name, bottom left.
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  roundRect(ctx, 16, VIEW.height - 52, 330, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`▸ ${state.stage.name}`, 30, VIEW.height - 33);
  ctx.fillStyle = '#fff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('ESCAPE AT 1500 m', 190, VIEW.height - 33);
  // The farmer is close: a warning, and the screen edges burn red.
  if (state.farmerGap < 80 && !state.over && !state.escaped) {
    const pulse = 0.25 + Math.sin(state.time * 8) * 0.12;
    ctx.fillStyle = `rgba(230, 57, 70, ${pulse.toFixed(2)})`;
    ctx.fillRect(0, 0, VIEW.width, 10);
    ctx.fillRect(0, VIEW.height - 10, VIEW.width, 10);
    ctx.fillRect(0, 0, 10, VIEW.height);
    ctx.fillRect(VIEW.width - 10, 0, 10, VIEW.height);
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("HE'S CLOSE — RUN!", VIEW.width / 2, 110);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(24, 14, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText("A turkey's great escape", VIEW.width / 2, 240);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The farmer wants Thanksgiving dinner. You are the dinner. Run.', VIEW.width / 2, 282);
  ctx.fillStyle = 'rgba(20, 16, 10, 0.6)';
  roundRect(ctx, VIEW.width / 2 - 330, 320, 660, 150, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '21px system-ui, sans-serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump over fences, hay, the oven and knives', VIEW.width / 2, 356);
  ctx.fillText('S / ↓ — duck under the hanging carving knife', VIEW.width / 2, 392);
  ctx.fillText('Grab corn for +25 · 3 lives · reach the woods at 1500 m to escape', VIEW.width / 2, 428);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press SPACE or click to run', VIEW.width / 2, 540);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE ${best}`, VIEW.width / 2, 580);
  }
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('P pause · R restart · M sound', VIEW.width / 2, 620);
  ctx.textAlign = 'left';
}

function drawOver(ctx, state, best) {
  ctx.fillStyle = 'rgba(40, 8, 8, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a5a';
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.fillText('CAUGHT!', VIEW.width / 2, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('The farmer got you. Thanksgiving dinner awaits…', VIEW.width / 2, 280);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`Score ${state.score}   ·   Distance ${Math.floor(state.distance)} m   ·   Best ${best}`, VIEW.width / 2, 340);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 420);
  ctx.textAlign = 'left';
}

function drawEscaped(ctx, state, best) {
  ctx.fillStyle = 'rgba(10, 40, 16, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dff8a';
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.fillText('ESCAPED!', VIEW.width / 2, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('You made it to the woods. No dinner today!', VIEW.width / 2, 280);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`Score ${state.score}   ·   Distance ${Math.floor(state.distance)} m   ·   Best ${best}`, VIEW.width / 2, 340);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 420);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 10, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 340);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Press P or click to keep running', VIEW.width / 2, 392);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');

  return {
    draw(state, screen, best) {
      const time = state.time;
      drawBackground(ctx, state.stage, state.distance, time);
      // Corn, then hazards, then the turkey, then the farmer behind it.
      for (const corn of state.corns) {
        if (!corn.taken) drawCorn(ctx, corn, time);
      }
      for (const obstacle of state.obstacles) {
        if (obstacle.type === 'oven') drawOven(ctx, obstacle, time);
        else if (obstacle.type === 'knife' || obstacle.type === 'hangknife') drawKnife(ctx, obstacle, time);
        else if (obstacle.type === 'fence') drawFence(ctx, obstacle);
        else if (obstacle.type === 'hay') drawHay(ctx, obstacle);
      }
      drawTurkey(ctx, state.turkey, time);
      const farmerX = state.turkey.x - state.farmerGap - 64;
      drawFarmer(ctx, farmerX, time, screen === SCREEN_PLAY);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
        drawHud(ctx, state, best);
      }
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
      else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
      else if (screen === SCREEN_ESCAPED) drawEscaped(ctx, state, best);
      else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    },
  };
}

// Re-exported so the loop can name the screens it draws.
export { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE };
