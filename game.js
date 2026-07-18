(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const CANVAS_W = canvas.width;
  const CANVAS_H = canvas.height;

  const hudScore = document.getElementById('hud-score');
  const hudLives = document.getElementById('hud-lives');
  const hudLevel = document.getElementById('hud-level');
  const hudTime = document.getElementById('hud-time');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayText = document.getElementById('overlay-text');
  const overlayControls = document.getElementById('overlay-controls');
  const overlayBtn = document.getElementById('overlay-btn');

  const GRAVITY = 2000;
  const MAX_FALL = 1200;
  const MOVE_ACCEL = 3000;
  const MOVE_MAX_SPEED = 300;
  const FRICTION_DECEL = 3500;
  const JUMP_VELOCITY = 680;
  const COYOTE_TIME = 0.1;
  const JUMP_BUFFER = 0.12;
  const STOMP_BOUNCE = -420;
  const INVULN_TIME = 1.4;
  const PLAYER_W = 30;
  const PLAYER_H = 44;
  const GROUND_Y = 500;

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function makeLevel(def) {
    return {
      width: def.width,
      spawn: def.spawn,
      platforms: def.platforms.map(p => ({ ...p })),
      movers: def.movers.map(m => ({ ...m, x: m.baseX, y: m.baseY, prevX: m.baseX, prevY: m.baseY })),
      coinDefs: def.coins.map(c => ({ x: c[0], y: c[1] })),
      spikes: def.spikes.map(s => ({ ...s })),
      enemyDefs: def.enemies.map(e => ({ ...e })),
      goal: { ...def.goal },
      bg: def.bg
    };
  }

  const LEVELS_RAW = [
    {
      width: 2600,
      spawn: { x: 40, y: GROUND_Y - PLAYER_H },
      bg: '#5c94fc',
      platforms: [
        { x: 0, y: GROUND_Y, w: 480, h: 40 },
        { x: 560, y: GROUND_Y, w: 520, h: 40 },
        { x: 1150, y: GROUND_Y, w: 550, h: 40 },
        { x: 1760, y: GROUND_Y, w: 840, h: 40 },
        { x: 220, y: 400, w: 110, h: 20 },
        { x: 650, y: 380, w: 100, h: 20 },
        { x: 860, y: 300, w: 100, h: 20 },
        { x: 1250, y: 400, w: 130, h: 20 },
        { x: 1450, y: 300, w: 100, h: 20 },
        { x: 1900, y: 400, w: 110, h: 20 },
        { x: 2150, y: 300, w: 110, h: 20 },
        { x: 2380, y: 400, w: 100, h: 20 }
      ],
      movers: [],
      coins: [
        [250, 360], [280, 360], [680, 340], [890, 260],
        [1280, 360], [1320, 360], [1480, 260], [1930, 360],
        [2180, 260], [2410, 360], [300, 460], [2000, 460]
      ],
      spikes: [
        { x: 380, y: 478, w: 36, h: 22 },
        { x: 1450, y: 478, w: 36, h: 22 },
        { x: 2080, y: 478, w: 36, h: 22 }
      ],
      enemies: [
        { x: 700, minX: 620, maxX: 1020, speed: 70 },
        { x: 1250, minX: 1180, maxX: 1370, speed: 90 },
        { x: 1850, minX: 1800, maxX: 2000, speed: 80 }
      ],
      goal: { x: 2520, y: GROUND_Y - 100, w: 40, h: 100 }
    },
    {
      width: 3400,
      spawn: { x: 40, y: GROUND_Y - PLAYER_H },
      bg: '#4f7fe0',
      platforms: [
        { x: 0, y: GROUND_Y, w: 450, h: 40 },
        { x: 540, y: GROUND_Y, w: 510, h: 40 },
        { x: 1200, y: GROUND_Y, w: 450, h: 40 },
        { x: 1720, y: GROUND_Y, w: 580, h: 40 },
        { x: 2370, y: GROUND_Y, w: 1030, h: 40 },
        { x: 250, y: 400, w: 100, h: 20 },
        { x: 700, y: 360, w: 110, h: 20 },
        { x: 900, y: 280, w: 100, h: 20 },
        { x: 1300, y: 380, w: 120, h: 20 },
        { x: 1550, y: 280, w: 100, h: 20 },
        { x: 1820, y: 400, w: 110, h: 20 },
        { x: 2050, y: 300, w: 110, h: 20 },
        { x: 2500, y: 400, w: 110, h: 20 },
        { x: 2750, y: 300, w: 110, h: 20 },
        { x: 3000, y: 400, w: 120, h: 20 },
        { x: 1380, y: 150, w: 120, h: 20 }
      ],
      movers: [
        { baseX: 1125, baseY: 460, w: 90, h: 20, axis: 'x', range: 75, speed: 1.3, phase: 0 },
        { baseX: 1400, baseY: 300, w: 90, h: 20, axis: 'y', range: 90, speed: 0.9, phase: 1.5 }
      ],
      coins: [
        [280, 360], [730, 320], [930, 240], [1330, 340], [1330, 340],
        [1580, 240], [1850, 360], [2080, 260], [2530, 360], [2780, 260],
        [3030, 360], [1410, 110], [1410, 110], [350, 460], [2900, 460]
      ],
      spikes: [
        { x: 300, y: 478, w: 36, h: 22 },
        { x: 900, y: 478, w: 36, h: 22 },
        { x: 1350, y: 478, w: 36, h: 22 },
        { x: 1950, y: 478, w: 36, h: 22 },
        { x: 2650, y: 478, w: 36, h: 22 }
      ],
      enemies: [
        { x: 700, minX: 640, maxX: 990, speed: 90 },
        { x: 1250, minX: 1220, maxX: 1580, speed: 100 },
        { x: 1800, minX: 1750, maxX: 2200, speed: 95 },
        { x: 2450, minX: 2400, maxX: 2750, speed: 110 },
        { x: 3050, minX: 3000, maxX: 3300, speed: 100 }
      ],
      goal: { x: 3300, y: GROUND_Y - 100, w: 40, h: 100 }
    },
    {
      width: 4000,
      spawn: { x: 40, y: GROUND_Y - PLAYER_H },
      bg: '#3a5fc0',
      platforms: [
        { x: 0, y: GROUND_Y, w: 400, h: 40 },
        { x: 500, y: GROUND_Y, w: 420, h: 40 },
        { x: 1020, y: GROUND_Y, w: 380, h: 40 },
        { x: 1560, y: GROUND_Y, w: 400, h: 40 },
        { x: 2100, y: GROUND_Y, w: 420, h: 40 },
        { x: 2680, y: GROUND_Y, w: 400, h: 40 },
        { x: 3200, y: GROUND_Y, w: 800, h: 40 },
        { x: 200, y: 390, w: 100, h: 20 },
        { x: 620, y: 350, w: 100, h: 20 },
        { x: 850, y: 260, w: 100, h: 20 },
        { x: 1120, y: 380, w: 110, h: 20 },
        { x: 1650, y: 350, w: 100, h: 20 },
        { x: 1870, y: 260, w: 100, h: 20 },
        { x: 2200, y: 380, w: 110, h: 20 },
        { x: 2780, y: 350, w: 100, h: 20 },
        { x: 3000, y: 260, w: 100, h: 20 },
        { x: 3400, y: 380, w: 120, h: 20 },
        { x: 3650, y: 280, w: 120, h: 20 }
      ],
      movers: [
        { baseX: 940, baseY: 460, w: 85, h: 20, axis: 'x', range: 65, speed: 1.6, phase: 0 },
        { baseX: 1930, baseY: 460, w: 85, h: 20, axis: 'x', range: 90, speed: 1.5, phase: 0.8 },
        { baseX: 2960, baseY: 420, w: 85, h: 20, axis: 'y', range: 110, speed: 1.1, phase: 2 }
      ],
      coins: [
        [230, 350], [650, 310], [880, 220], [1150, 340], [1680, 310],
        [1900, 220], [2230, 340], [2810, 310], [3030, 220], [3430, 340],
        [3680, 240], [3680, 240], [400, 460], [2400, 460], [3900, 460]
      ],
      spikes: [
        { x: 300, y: 478, w: 36, h: 22 },
        { x: 700, y: 478, w: 36, h: 22 },
        { x: 1100, y: 478, w: 36, h: 22 },
        { x: 1650, y: 478, w: 36, h: 22 },
        { x: 2180, y: 478, w: 36, h: 22 },
        { x: 2760, y: 478, w: 36, h: 22 },
        { x: 3350, y: 478, w: 36, h: 22 }
      ],
      enemies: [
        { x: 550, minX: 520, maxX: 870, speed: 100 },
        { x: 1080, minX: 1040, maxX: 1350, speed: 110 },
        { x: 1620, minX: 1580, maxX: 1900, speed: 105 },
        { x: 2150, minX: 2120, maxX: 2460, speed: 115 },
        { x: 2720, minX: 2700, maxX: 3020, speed: 110 },
        { x: 3260, minX: 3230, maxX: 3550, speed: 120 },
        { x: 3700, minX: 3650, maxX: 3950, speed: 120 }
      ],
      goal: { x: 3920, y: GROUND_Y - 100, w: 40, h: 100 }
    }
  ];

  const keys = {};
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    KeyP: 'pause'
  };

  window.addEventListener('keydown', (e) => {
    const action = keyMap[e.code];
    if (action) {
      if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (action === 'pause') {
        if (!keys.pauseHeld) togglePause();
        keys.pauseHeld = true;
      } else {
        keys[action] = true;
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    const action = keyMap[e.code];
    if (action) {
      if (action === 'pause') keys.pauseHeld = false;
      else keys[action] = false;
    }
  });

  function bindTouch(id, action) {
    const el = document.getElementById(id);
    const set = (v) => (e) => { e.preventDefault(); keys[action] = v; };
    el.addEventListener('touchstart', set(true), { passive: false });
    el.addEventListener('touchend', set(false), { passive: false });
    el.addEventListener('touchcancel', set(false), { passive: false });
    el.addEventListener('mousedown', set(true));
    el.addEventListener('mouseup', set(false));
    el.addEventListener('mouseleave', set(false));
  }
  bindTouch('btn-left', 'left');
  bindTouch('btn-right', 'right');
  bindTouch('btn-jump', 'jump');

  const game = {
    state: 'start',
    levelIndex: 0,
    score: 0,
    lives: 3,
    time: 0,
    camX: 0,
    particles: [],
    level: null,
    player: null,
    jumpBuffer: 0,
    coyote: 0
  };

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      game.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        life: 0, maxLife: 0.4 + Math.random() * 0.3,
        color, size: 3 + Math.random() * 3
      });
    }
  }

  function loadLevel(index) {
    const def = LEVELS_RAW[index];
    game.level = makeLevel(def);
    game.level.coins = game.level.coinDefs.map(c => ({ x: c.x, y: c.y, collected: false }));
    game.level.enemies = game.level.enemyDefs.map(e => ({
      x: e.x, y: GROUND_Y - 34, w: 32, h: 34,
      minX: e.minX, maxX: e.maxX, speed: e.speed, dir: 1, alive: true
    }));
    game.player = {
      x: def.spawn.x, y: def.spawn.y, w: PLAYER_W, h: PLAYER_H,
      vx: 0, vy: 0, onGround: false, facing: 1,
      invuln: 0, ridingPlatform: null, squash: 0
    };
    game.camX = 0;
    game.jumpBuffer = 0;
    game.coyote = 0;
  }

  function respawnPlayer() {
    const s = game.level.spawn;
    game.player.x = s.x;
    game.player.y = s.y;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.invuln = INVULN_TIME;
    game.camX = 0;
  }

  function loseLife() {
    game.lives--;
    spawnParticles(game.player.x + game.player.w / 2, game.player.y + game.player.h / 2, '#ff4d5e', 18);
    if (game.lives <= 0) {
      game.state = 'dead';
      showOverlay('Game Over', `Final Score: ${game.score}`, 'Try Again');
    } else {
      respawnPlayer();
    }
  }

  function collectCoin(coin) {
    coin.collected = true;
    game.score += 10;
    spawnParticles(coin.x, coin.y, '#ffd166', 10);
  }

  function stompEnemy(enemy) {
    enemy.alive = false;
    game.score += 25;
    game.player.vy = STOMP_BOUNCE;
    spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#8ac926', 14);
  }

  function completeLevel() {
    game.score += 100;
    if (game.levelIndex >= LEVELS_RAW.length - 1) {
      game.state = 'win';
      showOverlay('You Win!', `You beat all levels! Final Score: ${game.score}`, 'Play Again');
    } else {
      game.state = 'levelComplete';
      showOverlay('Level Complete!', `Score: ${game.score}`, 'Next Level');
    }
  }

  function showOverlay(title, text, btnText) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlayControls.style.display = 'none';
    overlayBtn.textContent = btnText;
    overlay.classList.remove('hidden');
  }

  function togglePause() {
    if (game.state === 'playing') {
      game.state = 'paused';
      showOverlay('Paused', 'Take a breather.', 'Resume');
    } else if (game.state === 'paused') {
      game.state = 'playing';
      overlay.classList.add('hidden');
    }
  }

  overlayBtn.addEventListener('click', () => {
    if (game.state === 'start') {
      game.levelIndex = 0;
      game.score = 0;
      game.lives = 3;
      game.time = 0;
      loadLevel(0);
      game.state = 'playing';
      overlay.classList.add('hidden');
    } else if (game.state === 'paused') {
      game.state = 'playing';
      overlay.classList.add('hidden');
    } else if (game.state === 'levelComplete') {
      game.levelIndex++;
      loadLevel(game.levelIndex);
      game.state = 'playing';
      overlay.classList.add('hidden');
    } else if (game.state === 'dead' || game.state === 'win') {
      game.levelIndex = 0;
      game.score = 0;
      game.lives = 3;
      game.time = 0;
      loadLevel(0);
      game.state = 'playing';
      overlay.classList.add('hidden');
    }
  });

  function updateMovers(dt, t) {
    for (const m of game.level.movers) {
      m.prevX = m.x;
      m.prevY = m.y;
      if (m.axis === 'x') {
        m.x = m.baseX + Math.sin(t * m.speed + m.phase) * m.range;
      } else {
        m.y = m.baseY + Math.sin(t * m.speed + m.phase) * m.range;
      }
    }
  }

  function allSolids() {
    return [...game.level.platforms, ...game.level.movers];
  }

  function updatePlayer(dt) {
    const p = game.player;
    const solids = allSolids();

    if (keys.left) { p.vx -= MOVE_ACCEL * dt; p.facing = -1; }
    if (keys.right) { p.vx += MOVE_ACCEL * dt; p.facing = 1; }
    if (!keys.left && !keys.right) {
      if (p.vx > 0) p.vx = Math.max(0, p.vx - FRICTION_DECEL * dt);
      else if (p.vx < 0) p.vx = Math.min(0, p.vx + FRICTION_DECEL * dt);
    }
    p.vx = Math.max(-MOVE_MAX_SPEED, Math.min(MOVE_MAX_SPEED, p.vx));

    if (keys.jump) game.jumpBuffer = JUMP_BUFFER;
    else game.jumpBuffer = Math.max(0, game.jumpBuffer - dt);

    if (p.onGround) game.coyote = COYOTE_TIME;
    else game.coyote = Math.max(0, game.coyote - dt);

    if (game.jumpBuffer > 0 && game.coyote > 0) {
      p.vy = -JUMP_VELOCITY;
      game.jumpBuffer = 0;
      game.coyote = 0;
      p.onGround = false;
      p.squash = 0.15;
    }

    p.vy += GRAVITY * dt;
    if (p.vy > MAX_FALL) p.vy = MAX_FALL;

    if (p.ridingPlatform) {
      p.x += p.ridingPlatform.x - p.ridingPlatform.prevX;
      p.y += p.ridingPlatform.y - p.ridingPlatform.prevY;
    }
    p.ridingPlatform = null;

    p.x += p.vx * dt;
    for (const s of solids) {
      if (rectsOverlap(p, s)) {
        if (p.vx > 0) p.x = s.x - p.w;
        else if (p.vx < 0) p.x = s.x + s.w;
        p.vx = 0;
      }
    }
    p.x = Math.max(0, Math.min(game.level.width - p.w, p.x));

    p.onGround = false;
    p.y += p.vy * dt;
    for (const s of solids) {
      if (rectsOverlap(p, s)) {
        if (p.vy > 0) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (game.level.movers.includes(s)) p.ridingPlatform = s;
        } else if (p.vy < 0) {
          p.y = s.y + s.h;
          p.vy = 0;
        }
      }
    }

    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.squash > 0) p.squash = Math.max(0, p.squash - dt);

    if (p.y > CANVAS_H + 150) {
      loseLife();
      return;
    }

    for (const coin of game.level.coins) {
      if (!coin.collected && rectsOverlap(p, { x: coin.x - 10, y: coin.y - 10, w: 20, h: 20 })) {
        collectCoin(coin);
      }
    }

    for (const spike of game.level.spikes) {
      if (p.invuln <= 0 && rectsOverlap(p, spike)) {
        loseLife();
        return;
      }
    }

    for (const enemy of game.level.enemies) {
      if (!enemy.alive) continue;
      if (rectsOverlap(p, enemy)) {
        const stompZone = p.y + p.h - enemy.y;
        if (p.vy > 0 && stompZone < 20) {
          stompEnemy(enemy);
        } else if (p.invuln <= 0) {
          loseLife();
          return;
        }
      }
    }

    if (rectsOverlap(p, game.level.goal)) {
      completeLevel();
    }
  }

  function updateEnemies(dt) {
    for (const e of game.level.enemies) {
      if (!e.alive) continue;
      e.x += e.dir * e.speed * dt;
      if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
      if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.dir = -1; }
    }
  }

  function updateParticles(dt) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) { game.particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 900 * dt;
    }
  }

  function updateCamera() {
    const target = game.player.x - CANVAS_W / 2 + game.player.w / 2;
    game.camX = Math.max(0, Math.min(game.level.width - CANVAS_W, target));
  }

  function updateHUD() {
    hudScore.textContent = `Score: ${game.score}`;
    hudLives.textContent = 'Lives: ' + '❤'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, 3 - game.lives));
    hudLevel.textContent = `Level ${game.levelIndex + 1}`;
    hudTime.textContent = `Time: ${Math.floor(game.time)}`;
  }

  let lastT = performance.now();
  let elapsed = 0;

  function loop(now) {
    let dt = (now - lastT) / 1000;
    lastT = now;
    if (dt > 0.05) dt = 0.05;

    if (game.state === 'playing') {
      elapsed += dt;
      game.time += dt;
      updateMovers(dt, elapsed);
      updatePlayer(dt);
      if (game.state === 'playing') {
        updateEnemies(dt);
        updateCamera();
      }
    }
    updateParticles(dt);
    updateHUD();
    render(elapsed);
    requestAnimationFrame(loop);
  }

  function drawBackground(bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 6; i++) {
      const baseX = i * 300 - (game.camX * 0.2) % 300;
      drawCloud(baseX, 60 + (i % 3) * 30);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i < 8; i++) {
      const baseX = i * 260 - (game.camX * 0.4) % 260;
      ctx.beginPath();
      ctx.arc(baseX, GROUND_Y + 40, 140, Math.PI, 0);
      ctx.fill();
    }
  }

  function drawCloud(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 8, 22, 0, Math.PI * 2);
    ctx.arc(x + 42, y, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlatform(p, isGround) {
    const x = p.x - game.camX;
    if (x + p.w < 0 || x > CANVAS_W) return;
    ctx.fillStyle = isGround ? '#8b5a2b' : '#6b4226';
    ctx.fillRect(x, p.y, p.w, p.h);
    ctx.fillStyle = '#3ea44b';
    ctx.fillRect(x, p.y, p.w, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x, p.y + 8, p.w, 3);
  }

  function drawSpike(s) {
    const x = s.x - game.camX;
    if (x + s.w < 0 || x > CANVAS_W) return;
    ctx.fillStyle = '#c9184a';
    const teeth = 3;
    const tw = s.w / teeth;
    for (let i = 0; i < teeth; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * tw, s.y + s.h);
      ctx.lineTo(x + i * tw + tw / 2, s.y);
      ctx.lineTo(x + i * tw + tw, s.y + s.h);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCoin(c, t) {
    if (c.collected) return;
    const x = c.x - game.camX;
    if (x < -20 || x > CANVAS_W + 20) return;
    const bob = Math.sin(t * 3 + c.x) * 4;
    const squish = Math.abs(Math.cos(t * 2.5 + c.x));
    ctx.save();
    ctx.translate(x, c.y + bob);
    ctx.scale(Math.max(0.25, squish), 1);
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#e0a72f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemy(e) {
    if (!e.alive) return;
    const x = e.x - game.camX;
    if (x + e.w < 0 || x > CANVAS_W) return;
    ctx.fillStyle = '#8ac926';
    ctx.beginPath();
    ctx.moveTo(x, e.y + e.h);
    ctx.quadraticCurveTo(x, e.y, x + e.w / 2, e.y);
    ctx.quadraticCurveTo(x + e.w, e.y, x + e.w, e.y + e.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1b3a1b';
    const eyeOffset = e.dir > 0 ? 6 : -6;
    ctx.beginPath();
    ctx.arc(x + e.w / 2 + eyeOffset - 4, e.y + e.h - 18, 3, 0, Math.PI * 2);
    ctx.arc(x + e.w / 2 + eyeOffset + 4, e.y + e.h - 18, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGoal(g, t) {
    const x = g.x - game.camX;
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(x + g.w / 2 - 3, g.y, 6, g.h);
    const wave = Math.sin(t * 4) * 6;
    ctx.fillStyle = '#06d6a0';
    ctx.beginPath();
    ctx.moveTo(x + g.w / 2 + 3, g.y + 4);
    ctx.lineTo(x + g.w / 2 + 34 + wave, g.y + 14);
    ctx.lineTo(x + g.w / 2 + 3, g.y + 26);
    ctx.closePath();
    ctx.fill();
  }

  function drawPlayer() {
    const p = game.player;
    const x = p.x - game.camX;
    if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) return;

    const squash = p.squash > 0 ? 1 - p.squash * 0.6 : 1;
    ctx.save();
    ctx.translate(x + p.w / 2, p.y + p.h);
    ctx.scale(1 / squash, squash);
    ctx.translate(-p.w / 2, -p.h);

    ctx.fillStyle = '#ef476f';
    ctx.fillRect(0, 0, p.w, p.h);
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(0, 0, p.w, 14);

    ctx.fillStyle = '#222';
    const eyeX = p.facing > 0 ? p.w - 11 : 3;
    ctx.fillRect(eyeX, 4, 6, 6);

    ctx.restore();
  }

  function render(t) {
    if (!game.level) {
      ctx.fillStyle = '#5c94fc';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      return;
    }
    drawBackground(game.level.bg);
    for (const p of game.level.platforms) drawPlatform(p, p.y === GROUND_Y);
    for (const m of game.level.movers) drawPlatform(m, false);
    for (const s of game.level.spikes) drawSpike(s);
    for (const c of game.level.coins) drawCoin(c, t);
    for (const e of game.level.enemies) drawEnemy(e);
    drawGoal(game.level.goal, t);
    drawPlayer();

    for (const pt of game.particles) {
      const alpha = 1 - pt.life / pt.maxLife;
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(pt.x - game.camX - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(loop);
})();
