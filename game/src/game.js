// Core Harvest rules: waves of drifting shards, amber cores that pay more when grabbed near
// danger, a chain multiplier for fast harvesting, and three lives. Every scoring event fires
// particles, sound and a popup together so the action always answers back.
import { CHAIN, COLORS, CORE, DRONE, START_LIVES, VIEW } from './config.js';
import { makeCore, makeDrone, makePools, makeShard } from './entities.js';

export function makeGame(random, audio) {
  const pools = makePools();
  const game = {
    state: 'title',
    score: 0,
    lives: START_LIVES,
    wave: 1,
    chain: 1,
    chainTimer: 0,
    coresHarvested: 0,
    drone: makeDrone(),
    shards: [],
    cores: [],
    pools,
    trauma: 0,
    flash: 0,
    hitStop: 0,
    bannerTimer: 0,
    coreTimer: 0,
    time: 0,
  };

  function speedScale() {
    return 1 + (game.wave - 1) * 0.12;
  }

  function spawnWave() {
    game.shards = [];
    const count = 2 + game.wave;
    for (let i = 0; i < count; i += 1) {
      let shard = makeShard(random, 0, undefined, undefined, speedScale());
      let guard = 0;
      while (Math.hypot(shard.x - game.drone.x, shard.y - game.drone.y) < 150 && guard < 12) {
        shard = makeShard(random, 0, undefined, undefined, speedScale());
        guard += 1;
      }
      game.shards.push(shard);
    }
    game.bannerTimer = 1.6;
  }

  function startRun() {
    game.state = 'playing';
    game.score = 0;
    game.lives = START_LIVES;
    game.wave = 1;
    game.chain = 1;
    game.chainTimer = 0;
    game.coresHarvested = 0;
    game.drone = makeDrone();
    game.cores = [];
    game.coreTimer = 0.4;
    game.trauma = 0;
    game.flash = 0;
    spawnWave();
    audio.wave();
  }

  function addScore(base, x, y, label) {
    const gained = base * game.chain;
    game.score += gained;
    pools.popup(x, y - 14, label ? `${label} +${gained}` : `+${gained}`, COLORS.core);
  }

  function breakShard(shard, index) {
    game.shards.splice(index, 1);
    addScore(shard.score, shard.x, shard.y, 'SHARD');
    pools.burst(shard.x, shard.y, COLORS.shard, 14, 180, random);
    game.trauma = Math.min(1, game.trauma + 0.35);
    game.hitStop = Math.max(game.hitStop, 0.05);
    audio.breakShard();
    if (shard.sizeIndex < 2) {
      for (let i = 0; i < 2; i += 1) {
        game.shards.push(makeShard(random, shard.sizeIndex + 1, shard.x, shard.y, speedScale()));
      }
    }
  }

  function loseLife() {
    game.lives -= 1;
    game.flash = 1;
    game.trauma = 1;
    game.chain = 1;
    game.chainTimer = 0;
    pools.burst(game.drone.x, game.drone.y, COLORS.drone, 26, 240, random);
    audio.hurt();
    if (game.lives <= 0) {
      game.drone.alive = false;
      game.state = 'gameover';
      audio.gameOver();
    } else {
      game.drone.x = VIEW.width / 2;
      game.drone.y = VIEW.height / 2;
      game.drone.vx = 0;
      game.drone.vy = 0;
      game.drone.invuln = DRONE.invulnTime;
    }
  }

  function nearestShardDistance(x, y) {
    let best = Infinity;
    for (const shard of game.shards) {
      best = Math.min(best, Math.hypot(shard.x - x, shard.y - y) - shard.radius);
    }
    return best;
  }

  function stepPlaying(dt, input) {
    const drone = game.drone;
    const move = input.moveVector();
    drone.vx += move.x * DRONE.accel * dt;
    drone.vy += move.y * DRONE.accel * dt;
    drone.vx *= Math.pow(DRONE.drag, dt * 60);
    drone.vy *= Math.pow(DRONE.drag, dt * 60);
    const speed = Math.hypot(drone.vx, drone.vy);
    if (speed > DRONE.maxSpeed) {
      drone.vx = (drone.vx / speed) * DRONE.maxSpeed;
      drone.vy = (drone.vy / speed) * DRONE.maxSpeed;
    }
    drone.x = Math.min(VIEW.width - DRONE.radius, Math.max(DRONE.radius, drone.x + drone.vx * dt));
    drone.y = Math.min(VIEW.height - DRONE.radius, Math.max(DRONE.radius + 40, drone.y + drone.vy * dt));
    drone.angle = Math.atan2(input.state.mouseY - drone.y, input.state.mouseX - drone.x);
    if (drone.invuln > 0) drone.invuln -= dt;

    // Thrust trail: a short-lived puff behind the drone while it accelerates, so movement reads at a glance.
    if (move.active && random.next() < 0.55) {
      const backX = drone.x - Math.cos(drone.angle) * 14;
      const backY = drone.y - Math.sin(drone.angle) * 14;
      pools.burst(backX, backY, COLORS.bullet, 1, 40, random);
    }

    drone.fireTimer -= dt;
    if (input.wantsFire() && drone.fireTimer <= 0) {
      pools.fireBullet(drone.x + Math.cos(drone.angle) * 18, drone.y + Math.sin(drone.angle) * 18, drone.angle);
      drone.fireTimer = DRONE.fireGap;
      audio.shoot();
    }

    for (const shard of game.shards) {
      shard.x += shard.vx * dt;
      shard.y += shard.vy * dt;
      shard.rotation += shard.spin * dt;
      if (shard.x < shard.radius || shard.x > VIEW.width - shard.radius) shard.vx *= -1;
      if (shard.y < shard.radius + 44 || shard.y > VIEW.height - shard.radius) shard.vy *= -1;
      shard.x = Math.min(VIEW.width - shard.radius, Math.max(shard.radius, shard.x));
      shard.y = Math.min(VIEW.height - shard.radius, Math.max(shard.radius + 44, shard.y));
    }

    game.coreTimer -= dt;
    if (game.coreTimer <= 0 && game.cores.length < 3) {
      game.cores.push(makeCore(random));
      game.coreTimer = CORE.spawnGap;
    }
    for (let i = game.cores.length - 1; i >= 0; i -= 1) {
      game.cores[i].life -= dt;
      if (game.cores[i].life <= 0) game.cores.splice(i, 1);
    }

    if (game.chainTimer > 0) {
      game.chainTimer -= dt;
      if (game.chainTimer <= 0) game.chain = 1;
    }

    for (const bullet of pools.bullets) {
      if (!bullet.active) continue;
      for (let i = game.shards.length - 1; i >= 0; i -= 1) {
        const shard = game.shards[i];
        if (Math.hypot(bullet.x - shard.x, bullet.y - shard.y) < shard.radius + 4) {
          bullet.active = false;
          breakShard(shard, i);
          break;
        }
      }
    }

    for (let i = game.cores.length - 1; i >= 0; i -= 1) {
      const core = game.cores[i];
      if (Math.hypot(drone.x - core.x, drone.y - core.y) < DRONE.radius + core.radius + 4) {
        const risky = nearestShardDistance(core.x, core.y) < 90;
        addScore(risky ? CORE.riskScore : CORE.baseScore, core.x, core.y, risky ? 'RISK' : 'CORE');
        pools.burst(core.x, core.y, COLORS.core, 10, 140, random);
        game.coresHarvested += 1;
        game.chain = Math.min(CHAIN.max, game.chain + 1);
        game.chainTimer = CHAIN.decay;
        audio.collect(game.chain);
        game.cores.splice(i, 1);
      }
    }

    if (drone.invuln <= 0) {
      for (const shard of game.shards) {
        if (Math.hypot(drone.x - shard.x, drone.y - shard.y) < DRONE.radius + shard.radius - 4) {
          loseLife();
          break;
        }
      }
    }

    if (game.state === 'playing' && game.shards.length === 0) {
      game.wave += 1;
      game.score += 50 * game.wave;
      pools.popup(VIEW.width / 2, VIEW.height / 2, `WAVE CLEAR +${50 * game.wave}`, COLORS.good);
      spawnWave();
      audio.wave();
    }
  }

  function step(rawDt, input) {
    game.time += rawDt;
    game.trauma = Math.max(0, game.trauma - rawDt * 1.8);
    game.flash = Math.max(0, game.flash - rawDt * 2.4);
    if (game.bannerTimer > 0) game.bannerTimer -= rawDt;

    let dt = rawDt;
    if (game.hitStop > 0) {
      game.hitStop -= rawDt;
      dt = rawDt * 0.12;
    }

    if (game.state === 'title' && input.consumeStart()) startRun();
    else if (game.state === 'gameover' && (input.consumeRestart() || input.consumeStart())) startRun();
    else if (game.state === 'playing') stepPlaying(dt, input);

    pools.step(dt);
  }

  function setupShot(kind) {
    game.drone = makeDrone();
    game.cores = [];
    game.shards = [];
    if (kind === 'start') {
      game.state = 'title';
      game.score = 0;
      game.lives = START_LIVES;
      game.wave = 1;
      for (let i = 0; i < 4; i += 1) game.shards.push(makeShard(random, i % 2, undefined, undefined, 1));
      game.cores.push(makeCore(random, 300, 330));
      game.cores.push(makeCore(random, 660, 250));
    } else if (kind === 'play') {
      game.state = 'playing';
      game.score = 1240;
      game.lives = 2;
      game.wave = 3;
      game.chain = 3;
      game.coresHarvested = 9;
      game.drone.x = 470;
      game.drone.y = 340;
      game.drone.angle = -0.5;
      game.shards.push(makeShard(random, 0, 210, 210, 1));
      game.shards.push(makeShard(random, 1, 720, 190, 1));
      game.shards.push(makeShard(random, 1, 640, 420, 1));
      game.shards.push(makeShard(random, 2, 300, 450, 1));
      game.shards.push(makeShard(random, 2, 820, 330, 1));
      game.cores.push(makeCore(random, 560, 270));
      game.cores.push(makeCore(random, 380, 220));
      pools.fireBullet(520, 315, -0.5);
      pools.fireBullet(565, 295, -0.5);
      pools.burst(700, 210, COLORS.shard, 12, 160, random);
      pools.popup(560, 240, 'RISK +180', COLORS.core);
      game.trauma = 0.25;
    } else if (kind === 'end') {
      game.state = 'gameover';
      game.score = 3860;
      game.lives = 0;
      game.wave = 5;
      game.coresHarvested = 23;
      game.drone.alive = false;
      for (let i = 0; i < 5; i += 1) game.shards.push(makeShard(random, i % 3, undefined, undefined, 1));
      pools.burst(VIEW.width / 2, VIEW.height / 2, COLORS.drone, 20, 200, random);
    }
  }

  return { game, step, startRun, setupShot };
}
