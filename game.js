(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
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
  const missionTag = document.getElementById('mission-tag');

  const ASSET_MANIFEST = Object.freeze({
    background: 'assets/generated/moon-background-game.png',
    platform: 'assets/generated/moon-platform-strip.png',
    astronaut: 'assets/generated/sheets/astronaut-sheet.png',
    crawler: 'assets/generated/sheets/moon-crawler-sheet.png',
    oxygen: 'assets/generated/sheets/oxygen-cell-sheet.png',
    spikes: 'assets/generated/crystal-spikes-sprite.png',
    beacon: 'assets/generated/relay-beacon-sprite.png'
  });
  const SHEET_LAYOUTS = Object.freeze({
    astronaut: { frameWidth: 56, frameHeight: 80 },
    crawler: { frameWidth: 58, frameHeight: 32 },
    oxygen: { frameWidth: 28, frameHeight: 28 }
  });
  const assets = {};

  function loadImage(name, src) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        assets[name] = image;
        resolve();
      };
      image.onerror = () => {
        console.warn(`Could not load ${src}; using the procedural fallback.`);
        resolve();
      };
      image.src = src;
    });
  }

  function drawSheetFrame(image, layout, frameIndex, dx, dy, dw, dh) {
    const columns = Math.max(1, Math.floor(image.naturalWidth / layout.frameWidth));
    const frame = ((frameIndex % columns) + columns) % columns;
    ctx.drawImage(
      image,
      frame * layout.frameWidth,
      0,
      layout.frameWidth,
      layout.frameHeight,
      dx,
      dy,
      dw,
      dh
    );
  }

  overlayBtn.disabled = true;
  Promise.all(Object.entries(ASSET_MANIFEST).map(([name, src]) => loadImage(name, src)))
    .then(() => {
      overlayBtn.disabled = false;
      overlayBtn.textContent = 'Begin Mission';
    });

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
      bg: '#081226',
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
      bg: '#11152f',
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
      bg: '#1b1031',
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
    missionTag.textContent = `LUNAR EXPEDITION // ${String(index + 1).padStart(2, '0')}`;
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
    spawnParticles(game.player.x + game.player.w / 2, game.player.y + game.player.h / 2, '#ff4f9a', 18);
    if (game.lives <= 0) {
      game.state = 'dead';
      showOverlay('Mission Lost', `Final sample score: ${game.score}`, 'Retry Mission');
    } else {
      respawnPlayer();
    }
  }

  function collectCoin(coin) {
    coin.collected = true;
    game.score += 10;
    spawnParticles(coin.x, coin.y, '#63e6ff', 10);
  }

  function stompEnemy(enemy) {
    enemy.alive = false;
    game.score += 25;
    game.player.vy = STOMP_BOUNCE;
    spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#d36bff', 14);
  }

  function completeLevel() {
    game.score += 100;
    if (game.levelIndex >= LEVELS_RAW.length - 1) {
      game.state = 'win';
      missionTag.textContent = 'LUNAR EXPEDITION // COMPLETE';
      showOverlay('Mission Complete', `All lunar sectors secured. Final sample score: ${game.score}`, 'Fly Again');
    } else {
      game.state = 'levelComplete';
      showOverlay('Sector Secured', `Sample score: ${game.score}`, 'Next Sector');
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
      showOverlay('Comms Paused', 'Mission clock is holding.', 'Resume Mission');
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
    hudScore.textContent = `Samples: ${game.score}`;
    hudLives.textContent = `Suits: ${Math.max(0, game.lives)}/3`;
    hudLevel.textContent = `Sector ${game.levelIndex + 1}`;
    hudTime.textContent = `MET: ${Math.floor(game.time)}`;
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
    ctx.fillStyle = '#020611';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (assets.background) {
      ctx.drawImage(assets.background, 0, 0, CANVAS_W, CANVAS_H);
    } else {
      ctx.fillStyle = '#d8e7ff';
      for (let i = 0; i < 48; i++) {
        const x = (i * 197) % CANVAS_W;
        const y = (i * 83) % 360;
        ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
    }

    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();

    const abyss = ctx.createLinearGradient(0, 365, 0, CANVAS_H);
    abyss.addColorStop(0, 'rgba(2, 5, 14, 0)');
    abyss.addColorStop(0.72, 'rgba(2, 5, 14, 0.58)');
    abyss.addColorStop(1, 'rgba(2, 5, 14, 0.96)');
    ctx.fillStyle = abyss;
    ctx.fillRect(0, 365, CANVAS_W, CANVAS_H - 365);
  }

  function drawPlatform(p, isGround, isMover = false) {
    const x = Math.round(p.x - game.camX);
    if (x + p.w < 0 || x > CANVAS_W) return;
    const y = Math.round(p.y);
    const width = Math.ceil(p.w);

    ctx.fillStyle = isMover ? '#102238' : '#151525';
    ctx.fillRect(x, y, width, Math.max(p.h, isGround ? 40 : 24));

    if (assets.platform) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, width, isGround ? 40 : 30);
      ctx.clip();
      if (isGround) {
        const tileWidth = 168;
        for (let tileX = x; tileX < x + width; tileX += tileWidth - 1) {
          ctx.drawImage(assets.platform, tileX, y, tileWidth, 40);
        }
      } else {
        ctx.drawImage(assets.platform, x, y, width, isMover ? 24 : 28);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#c6c4c8';
      ctx.fillRect(x, y, width, 7);
      ctx.fillStyle = '#4b485d';
      ctx.fillRect(x, y + 7, width, Math.max(13, p.h - 7));
    }

    if (isMover) {
      ctx.fillStyle = 'rgba(83, 225, 255, 0.25)';
      ctx.fillRect(x + 7, y + p.h, Math.max(0, width - 14), 3);
      ctx.fillStyle = '#63e6ff';
      ctx.fillRect(x + 14, y + p.h - 2, Math.max(0, width - 28), 2);
    }
  }

  function drawSpike(s) {
    const x = Math.round(s.x - game.camX);
    if (x + s.w < 0 || x > CANVAS_W) return;
    if (assets.spikes) {
      ctx.drawImage(assets.spikes, x + Math.round(s.w / 2) - 19, Math.round(s.y + s.h) - 24, 38, 24);
      return;
    }
    ctx.fillStyle = '#c534f4';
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
    const x = Math.round(c.x - game.camX);
    if (x < -20 || x > CANVAS_W + 20) return;
    const bob = Math.sin(t * 3 + c.x) * 4;
    const pulse = 0.94 + Math.sin(t * 4 + c.x) * 0.06;
    ctx.save();
    ctx.translate(x, Math.round(c.y + bob));
    ctx.fillStyle = 'rgba(77, 225, 255, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, 17 + Math.sin(t * 3 + c.x) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(pulse, pulse);
    if (assets.oxygen) {
      const frame = Math.floor(t * 9 + c.x * 0.02) % 4;
      drawSheetFrame(assets.oxygen, SHEET_LAYOUTS.oxygen, frame, -14, -14, 28, 28);
    } else {
      ctx.fillStyle = '#63e6ff';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEnemy(e, t) {
    if (!e.alive) return;
    const x = Math.round(e.x - game.camX);
    if (x + e.w < 0 || x > CANVAS_W) return;
    const bob = Math.round(Math.sin(t * 7 + e.x * 0.03));
    ctx.fillStyle = 'rgba(4, 2, 10, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x + e.w / 2, e.y + e.h + 1, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (assets.crawler) {
      ctx.save();
      ctx.translate(x + e.w / 2, Math.round(e.y + e.h) + bob);
      if (e.dir < 0) ctx.scale(-1, 1);
      const frame = Math.floor(t * 7 + e.x * 0.025) % 2;
      drawSheetFrame(assets.crawler, SHEET_LAYOUTS.crawler, frame, -20, -30, 40, 30);
      ctx.restore();
    } else {
      ctx.fillStyle = '#6d3a8e';
      ctx.fillRect(x, e.y + 8, e.w, e.h - 8);
      ctx.fillStyle = '#ff4fce';
      ctx.fillRect(x + (e.dir > 0 ? 22 : 5), e.y + 17, 5, 5);
    }
  }

  function drawGoal(g, t) {
    const centerX = Math.round(g.x - game.camX + g.w / 2);
    const bottomY = Math.round(g.y + g.h);
    const glow = 0.16 + Math.sin(t * 4) * 0.05;
    ctx.fillStyle = `rgba(73, 225, 255, ${glow})`;
    ctx.beginPath();
    ctx.ellipse(centerX, bottomY - 62, 31, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    if (assets.beacon) {
      ctx.drawImage(assets.beacon, centerX - 25, bottomY - 140);
    } else {
      ctx.fillStyle = '#d7e1e8';
      ctx.fillRect(centerX - 4, g.y, 8, g.h);
      ctx.fillStyle = '#63e6ff';
      ctx.fillRect(centerX - 10, g.y + 32, 20, 42);
    }
  }

  function drawPlayer(t) {
    const p = game.player;
    const x = Math.round(p.x - game.camX);
    if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) return;

    const moving = p.onGround && Math.abs(p.vx) > 20;
    const bob = p.onGround
      ? (moving ? Math.abs(Math.sin(t * 10)) * 2 : Math.sin(t * 2.4) * 0.6)
      : 0;
    const tilt = p.onGround ? 0 : Math.max(-0.09, Math.min(0.09, p.vx / MOVE_MAX_SPEED * 0.09));
    ctx.save();
    ctx.translate(x + p.w / 2, Math.round(p.y + p.h + bob));
    if (p.facing < 0) ctx.scale(-1, 1);
    ctx.rotate(tilt * p.facing);
    if (assets.astronaut) {
      let frame = 0;
      if (!p.onGround) frame = 3;
      else if (moving) frame = 1 + Math.floor(t * 9) % 2;
      drawSheetFrame(assets.astronaut, SHEET_LAYOUTS.astronaut, frame, -21, -60, 42, 60);
    } else {
      ctx.fillStyle = '#f4f6fa';
      ctx.fillRect(-15, -44, p.w, p.h);
      ctx.fillStyle = '#123a6f';
      ctx.fillRect(-12, -41, 24, 14);
      ctx.fillStyle = '#63e6ff';
      ctx.fillRect(6, -38, 4, 4);
    }
    ctx.restore();
  }

  function render(t) {
    if (!game.level) {
      drawBackground('#081226');
      return;
    }
    drawBackground(game.level.bg);
    for (const p of game.level.platforms) drawPlatform(p, p.y === GROUND_Y);
    for (const m of game.level.movers) drawPlatform(m, false, true);
    for (const s of game.level.spikes) drawSpike(s);
    for (const c of game.level.coins) drawCoin(c, t);
    for (const e of game.level.enemies) drawEnemy(e, t);
    drawGoal(game.level.goal, t);
    drawPlayer(t);

    for (const pt of game.particles) {
      const alpha = 1 - pt.life / pt.maxLife;
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(
        Math.round(pt.x - game.camX - pt.size / 2),
        Math.round(pt.y - pt.size / 2),
        Math.ceil(pt.size),
        Math.ceil(pt.size)
      );
    }
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(loop);
})();
