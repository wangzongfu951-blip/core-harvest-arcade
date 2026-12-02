// Heads-up display: score across the top, lives in the top-left corner, wave in the top-right,
// plus the title and game-over panels. Drawn on the canvas so screenshots carry the whole game.
import { COLORS, VIEW } from './config.js';

function drawDroneIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = COLORS.drone;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-8, -7);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, game) {
  ctx.save();
  ctx.textBaseline = 'middle';

  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(game.score), VIEW.width / 2, 30);
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('SCORE', VIEW.width / 2, 54);

  if (game.chain > 1) {
    ctx.fillStyle = COLORS.core;
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`CHAIN x${game.chain}`, VIEW.width / 2, 76);
  }

  ctx.textAlign = 'left';
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('LIVES', 18, 22);
  for (let i = 0; i < game.lives; i += 1) {
    drawDroneIcon(ctx, 28 + i * 26, 46, 1.1);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('WAVE', VIEW.width - 18, 22);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(game.wave), VIEW.width - 18, 48);

  ctx.textAlign = 'left';
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = COLORS.core;
  ctx.fillText(`CORES ${game.coresHarvested}`, 18, VIEW.height - 20);
  ctx.restore();
}

export function drawTitle(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 13, 36, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 64px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CORE HARVEST', VIEW.width / 2, 190);
  ctx.fillStyle = COLORS.banner;
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('S H A R D   S T O R M', VIEW.width / 2, 232);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '500 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Harvest the amber cores. Blast the coral shards. Survive the waves.', VIEW.width / 2, 292);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Move: WASD or arrow keys    Aim: mouse    Fire: hold mouse or Space', VIEW.width / 2, 330);
  ctx.fillText('Cores grabbed near shards pay a risk bonus and build your chain.', VIEW.width / 2, 358);
  ctx.fillStyle = COLORS.good;
  ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Click or press Enter to launch', VIEW.width / 2, 424);
  ctx.restore();
}

export function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 13, 36, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.shard;
  ctx.font = '800 58px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('GAME OVER', VIEW.width / 2, 190);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 248);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 54px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(game.score), VIEW.width / 2, 296);
  ctx.font = '500 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Wave reached: ${game.wave}    Cores harvested: ${game.coresHarvested}`, VIEW.width / 2, 348);
  ctx.fillStyle = COLORS.good;
  ctx.font = '700 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Press R or click to fly again', VIEW.width / 2, 414);
  ctx.restore();
}

export function drawWaveBanner(ctx, wave, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 46px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`WAVE ${wave}`, VIEW.width / 2, VIEW.height / 2 - 30);
  ctx.restore();
}
