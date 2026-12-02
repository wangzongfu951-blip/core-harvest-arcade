// Game entities with pooled bullets and particles, so steady play allocates almost nothing per frame.
import { BULLET, CORE, SHARD, VIEW } from './config.js';

export function makeDrone() {
  return { x: VIEW.width / 2, y: VIEW.height / 2, vx: 0, vy: 0, angle: -Math.PI / 2, fireTimer: 0, invuln: 0, alive: true };
}

export function makeShard(random, sizeIndex, x, y, speedScale) {
  const spec = SHARD.sizes[sizeIndex];
  const angle = random.range(0, Math.PI * 2);
  const speed = spec.speed * speedScale * random.range(0.8, 1.2);
  const points = [];
  const corners = 7;
  for (let i = 0; i < corners; i += 1) {
    points.push(random.range(0.72, 1.08));
  }
  return {
    x: x ?? random.range(60, VIEW.width - 60),
    y: y ?? random.range(90, VIEW.height - 80),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: spec.radius,
    sizeIndex,
    score: spec.score,
    spin: random.range(-1.2, 1.2),
    rotation: random.range(0, Math.PI * 2),
    points,
  };
}

export function makeCore(random, x, y) {
  return {
    x: x ?? random.range(50, VIEW.width - 50),
    y: y ?? random.range(100, VIEW.height - 60),
    radius: CORE.radius,
    life: CORE.life,
    pulse: random.range(0, Math.PI * 2),
  };
}

export function makePools() {
  const bullets = [];
  const particles = [];
  const popups = [];

  function fireBullet(x, y, angle) {
    let bullet = bullets.find((item) => !item.active);
    if (!bullet) {
      bullet = { x: 0, y: 0, vx: 0, vy: 0, life: 0, active: false };
      bullets.push(bullet);
    }
    bullet.x = x;
    bullet.y = y;
    bullet.vx = Math.cos(angle) * BULLET.speed;
    bullet.vy = Math.sin(angle) * BULLET.speed;
    bullet.life = BULLET.life;
    bullet.active = true;
  }

  function burst(x, y, color, count, speed, random) {
    for (let i = 0; i < count; i += 1) {
      let particle = particles.find((item) => !item.active);
      if (!particle) {
        particle = { x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0, color: '#fff', size: 2, active: false };
        particles.push(particle);
      }
      const angle = random.range(0, Math.PI * 2);
      const velocity = random.range(speed * 0.3, speed);
      particle.x = x;
      particle.y = y;
      particle.vx = Math.cos(angle) * velocity;
      particle.vy = Math.sin(angle) * velocity;
      particle.maxLife = random.range(0.3, 0.7);
      particle.life = particle.maxLife;
      particle.color = color;
      particle.size = random.range(1.5, 3.5);
      particle.active = true;
    }
  }

  function popup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.9 });
  }

  function step(dt) {
    for (const bullet of bullets) {
      if (!bullet.active) continue;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      if (bullet.life <= 0 || bullet.x < -20 || bullet.x > VIEW.width + 20 || bullet.y < -20 || bullet.y > VIEW.height + 20) {
        bullet.active = false;
      }
    }
    for (const particle of particles) {
      if (!particle.active) continue;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.92;
      particle.vy *= 0.92;
      particle.life -= dt;
      if (particle.life <= 0) particle.active = false;
    }
    for (let i = popups.length - 1; i >= 0; i -= 1) {
      popups[i].y -= 34 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
  }

  return { bullets, particles, popups, fireBullet, burst, popup, step };
}
