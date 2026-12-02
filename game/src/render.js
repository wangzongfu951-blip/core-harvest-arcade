// Canvas drawing: a pre-rendered starfield, bold shapes for every entity, and the trauma
// screen shake offset. The simulation never moves for the shake, only the view does.
import { COLORS, VIEW } from './config.js';

export function makeStarfield(random) {
  const layer = document.createElement('canvas');
  layer.width = VIEW.width;
  layer.height = VIEW.height;
  const ctx = layer.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#171e4d');
  gradient.addColorStop(0.55, COLORS.voidDeep);
  gradient.addColorStop(1, '#0d1233');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 130; i += 1) {
    const x = random.range(0, VIEW.width);
    const y = random.range(0, VIEW.height);
    const size = random.range(0.6, 2.2);
    ctx.fillStyle = `rgba(238, 241, 255, ${random.range(0.25, 0.9)})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(139, 123, 255, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
  for (let y = 0; y <= VIEW.height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  return layer;
}

function drawDrone(ctx, drone, time) {
  ctx.save();
  ctx.translate(drone.x, drone.y);
  ctx.rotate(drone.angle);
  if (drone.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.fillStyle = COLORS.drone;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.voidDeep;
  ctx.beginPath();
  ctx.arc(4, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.bullet;
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-20 - Math.sin(time * 30) * 3, 0);
  ctx.lineTo(-12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.rotation);
  ctx.fillStyle = COLORS.shardDark;
  ctx.strokeStyle = COLORS.shard;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const corners = shard.points.length;
  for (let i = 0; i < corners; i += 1) {
    const angle = (i / corners) * Math.PI * 2;
    const radius = shard.radius * shard.points[i];
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.shard;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, shard.radius * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCore(ctx, core, time) {
  const pulse = 1 + Math.sin(time * 5 + core.pulse) * 0.16;
  ctx.save();
  ctx.translate(core.x, core.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = COLORS.core;
  ctx.beginPath();
  ctx.moveTo(0, -core.radius);
  ctx.lineTo(core.radius, 0);
  ctx.lineTo(0, core.radius);
  ctx.lineTo(-core.radius, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, game, starfield, time) {
  ctx.save();
  const shake = game.trauma * game.trauma * 14;
  const shakeX = Math.sin(time * 61) * shake;
  const shakeY = Math.cos(time * 53) * shake;
  ctx.translate(shakeX, shakeY);
  ctx.drawImage(starfield, -16, -16, VIEW.width + 32, VIEW.height + 32);

  for (const core of game.cores) drawCore(ctx, core, time);
  for (const shard of game.shards) drawShard(ctx, shard);

  ctx.fillStyle = COLORS.bullet;
  for (const bullet of game.pools.bullets) {
    if (!bullet.active) continue;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const particle of game.pools.particles) {
    if (!particle.active) continue;
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (game.drone.alive) drawDrone(ctx, game.drone, time);

  ctx.textAlign = 'center';
  ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
  for (const popup of game.pools.popups) {
    ctx.globalAlpha = Math.min(1, popup.life * 1.6);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, popup.x, popup.y);
  }
  ctx.globalAlpha = 1;

  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255, 90, 110, ${game.flash * 0.35})`;
    ctx.fillRect(-16, -16, VIEW.width + 32, VIEW.height + 32);
  }
  ctx.restore();
}
