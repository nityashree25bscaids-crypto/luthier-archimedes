(() => {
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const scoreText = document.querySelector('#score');
  const bestText = document.querySelector('#best');
  const statusText = document.querySelector('#status');
  const screen = document.querySelector('#screen');
  const screenKicker = document.querySelector('#screen-kicker');
  const screenTitle = document.querySelector('#screen-title');
  const screenCopy = document.querySelector('#screen-copy');
  const startButton = document.querySelector('#start-button');
  const menuOptions = document.querySelector('#menu-options');
  const instructionsPanel = document.querySelector('#instructions-panel');
  const instructionsButton = document.querySelector('#instructions-button');
  const exitButton = document.querySelector('#exit-button');
  const pauseButton = document.querySelector('#pause-button');
  const restartButton = document.querySelector('#restart-button');
  const pauseBadge = document.querySelector('#pause-badge');
  const W = canvas.width;
  const H = canvas.height;
  const storageKey = 'night-shift-best';
  const keys = new Set();
  const pointer = { left: false, right: false };
  let state = 'ready';
  let screenMode = 'menu';
  let score = 0;
  let best = Number(localStorage.getItem(storageKey)) || 0;
  let elapsed = 0;
  let spawnClock = 0;
  let lastTime = 0;
  let objects = [];
  let particles = [];
  let stars = Array.from({ length: 95 }, (_, index) => ({
    x: (index * 173.7) % W,
    y: (index * 89.3) % H,
    size: index % 8 === 0 ? 2 : 1,
    phase: index * 0.41
  }));
  const player = { x: W / 2, y: H - 74, radius: 17, speed: 390, invulnerable: 0 };

  bestText.textContent = formatScore(best);

  function formatScore(value) {
    return String(Math.floor(value)).padStart(4, '0');
  }

  function setStatus(value) {
    statusText.textContent = value;
  }

  function drawBackground(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, '#1b2b2c');
    gradient.addColorStop(1, '#101a1d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(190, 219, 192, 0.055)';
    ctx.lineWidth = 1;
    for (let x = 26; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 24; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (const star of stars) {
      const alpha = 0.22 + (Math.sin(time * 0.001 + star.phase) + 1) * 0.17;
      ctx.fillStyle = `rgba(218, 237, 206, ${alpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(215, 244, 124, 0.12)';
    ctx.setLineDash([3, 10]);
    ctx.beginPath();
    ctx.moveTo(28, H - 27);
    ctx.lineTo(W - 28, H - 27);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayer(time) {
    const flicker = player.invulnerable > 0 && Math.floor(time / 65) % 2 === 0;
    if (flicker) return;
    const x = player.x;
    const y = player.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = '#d7f47c';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#d7f47c';
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(15, 11);
    ctx.lineTo(0, 6);
    ctx.lineTo(-15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#20302b';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(5, 5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f08a5d';
    ctx.globalAlpha = 0.65 + Math.sin(time * 0.025) * 0.25;
    ctx.beginPath();
    ctx.moveTo(-5, 12);
    ctx.lineTo(0, 23 + Math.random() * 5);
    ctx.lineTo(5, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawObject(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rotation);
    if (item.type === 'shard') {
      ctx.shadowColor = '#d7f47c';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#d7f47c';
      ctx.beginPath();
      ctx.moveTo(0, -item.size);
      ctx.lineTo(item.size * 0.67, 0);
      ctx.lineTo(0, item.size);
      ctx.lineTo(-item.size * 0.67, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.7)';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e9815b';
      ctx.beginPath();
      ctx.moveTo(-item.size, -item.size * 0.2);
      ctx.lineTo(-item.size * 0.45, -item.size);
      ctx.lineTo(item.size * 0.48, -item.size * 0.8);
      ctx.lineTo(item.size, item.size * 0.28);
      ctx.lineTo(item.size * 0.2, item.size);
      ctx.lineTo(-item.size * 0.74, item.size * 0.69);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(73, 39, 31, .45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-item.size * 0.4, -item.size * 0.1);
      ctx.lineTo(item.size * 0.3, item.size * 0.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  function updateParticles(delta) {
    for (const particle of particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.life -= delta;
    }
    particles = particles.filter(particle => particle.life > 0);
  }

  function render(time = 0) {
    drawBackground(time);
    for (const item of objects) drawObject(item);
    drawParticles();
    drawPlayer(time);
    if (state === 'ready') {
      ctx.fillStyle = 'rgba(215, 244, 124, .7)';
      ctx.font = '10px monospace';
      ctx.fillText('ORBITAL RELAY / 07', 28, 35);
      ctx.fillStyle = 'rgba(226, 238, 226, .42)';
      ctx.textAlign = 'right';
      ctx.fillText('AWAITING PILOT', W - 28, 35);
      ctx.textAlign = 'left';
    }
  }

  function spawnObject() {
    const shard = Math.random() < 0.27;
    objects.push({
      type: shard ? 'shard' : 'debris',
      x: 45 + Math.random() * (W - 90),
      y: -25,
      size: shard ? 11 : 13 + Math.random() * 10,
      speed: (shard ? 150 : 190) + Math.min(elapsed * 3.2, 230) + Math.random() * 55,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.8
    });
  }

  function burst(x, y, color, count = 10) {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 150;
      particles.push({
        x, y, color,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.5,
        maxLife: 0.95
      });
    }
  }

  function update(delta) {
    elapsed += delta;
    spawnClock += delta;
    const spawnEvery = Math.max(0.34, 0.82 - elapsed * 0.006);
    if (spawnClock >= spawnEvery) {
      spawnClock = 0;
      spawnObject();
    }

    const movingLeft = keys.has('ArrowLeft') || keys.has('a') || keys.has('A') || pointer.left;
    const movingRight = keys.has('ArrowRight') || keys.has('d') || keys.has('D') || pointer.right;
    player.x += ((movingRight ? 1 : 0) - (movingLeft ? 1 : 0)) * player.speed * delta;
    player.x = Math.max(25, Math.min(W - 25, player.x));
    player.invulnerable = Math.max(0, player.invulnerable - delta);

    for (const item of objects) {
      item.y += item.speed * delta;
      item.rotation += item.spin * delta;
      const hitDistance = item.size + player.radius * 0.72;
      if (Math.hypot(item.x - player.x, item.y - player.y) < hitDistance) {
        if (item.type === 'shard') {
          score += 100;
          scoreText.textContent = formatScore(score);
          burst(item.x, item.y, '#d7f47c', 12);
          item.remove = true;
        } else {
          endRun();
          burst(player.x, player.y, '#f08a5d', 24);
          return;
        }
      }
      if (item.y > H + 30) item.remove = true;
    }
    objects = objects.filter(item => !item.remove);

    updateParticles(delta);
  }

  function frame(time) {
    const delta = Math.min((time - (lastTime || time)) / 1000, 0.04);
    lastTime = time;
    if (state === 'running') update(delta);
    else if (state === 'over') updateParticles(delta);
    render(time);
    requestAnimationFrame(frame);
  }

  function beginRun() {
    score = 0;
    elapsed = 0;
    spawnClock = 0;
    objects = [];
    particles = [];
    player.x = W / 2;
    player.invulnerable = 0;
    scoreText.textContent = formatScore(score);
    state = 'running';
    screenMode = 'playing';
    setStatus('IN FLIGHT');
    screen.classList.add('is-hidden');
    pauseBadge.hidden = true;
    pauseButton.disabled = false;
    pauseButton.setAttribute('aria-label', 'Pause game');
  }

  function endRun() {
    if (state !== 'running') return;
    state = 'over';
    screenMode = 'gameover';
    setStatus('SIGNAL LOST');
    pauseButton.disabled = true;
    if (score > best) {
      best = score;
      localStorage.setItem(storageKey, String(best));
      bestText.textContent = formatScore(best);
    }
    screenKicker.textContent = 'TRANSMISSION ENDED';
    screenTitle.innerHTML = 'SIGNAL<br><em>LOST.</em>';
    screenCopy.innerHTML = `You brought back ${formatScore(score)} points.<br>The relay is waiting when you are.`;
    startButton.querySelector('span:first-child').textContent = 'RUN IT BACK';
    menuOptions.hidden = true;
    instructionsPanel.hidden = true;
    screen.classList.remove('is-hidden');
    pauseBadge.hidden = true;
  }

  function showMainMenu() {
    state = 'ready';
    screenMode = 'menu';
    setStatus('READY');
    screenKicker.textContent = 'ARCADE TRANSMISSION / 01';
    screenTitle.innerHTML = 'NIGHT<br><em>SHIFT.</em>';
    screenCopy.innerHTML = 'The old relay is still out there.<br>Keep the signal alive.';
    startButton.querySelector('span:first-child').textContent = 'START GAME';
    menuOptions.hidden = false;
    instructionsPanel.hidden = true;
    screen.classList.remove('is-hidden');
  }

  function showInstructions() {
    screenMode = 'instructions';
    screenKicker.textContent = 'FIELD GUIDE / 01';
    screenTitle.innerHTML = 'FLIGHT<br><em>NOTES.</em>';
    screenCopy.textContent = 'A few things to know before takeoff.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    instructionsPanel.hidden = false;
  }

  function showExitMessage() {
    screenMode = 'exit';
    screenKicker.textContent = 'TRANSMISSION COMPLETE';
    screenTitle.innerHTML = 'FLY<br><em>WELL.</em>';
    screenCopy.textContent = 'You can close this tab to leave the game.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    instructionsPanel.hidden = true;
  }

  function handlePrimaryAction() {
    if (screenMode === 'instructions' || screenMode === 'exit') {
      showMainMenu();
      return;
    }
    beginRun();
  }

  function togglePause() {
    if (state === 'running') {
      state = 'paused';
      setStatus('ON HOLD');
      pauseBadge.hidden = false;
      pauseButton.setAttribute('aria-label', 'Resume game');
    } else if (state === 'paused') {
      state = 'running';
      setStatus('IN FLIGHT');
      pauseBadge.hidden = true;
      pauseButton.setAttribute('aria-label', 'Pause game');
    }
  }

  startButton.addEventListener('click', handlePrimaryAction);
  instructionsButton.addEventListener('click', showInstructions);
  exitButton.addEventListener('click', showExitMessage);
  restartButton.addEventListener('click', beginRun);
  pauseButton.addEventListener('click', togglePause);
  window.addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (event.key === 'Escape' || event.key.toLowerCase() === 'p') togglePause();
    if (event.key === ' ' && state !== 'running' && state !== 'paused') handlePrimaryAction();
  });
  window.addEventListener('keyup', event => keys.delete(event.key));
  window.addEventListener('blur', () => {
    keys.clear();
    pointer.left = false;
    pointer.right = false;
    if (state === 'running') togglePause();
  });

  document.querySelectorAll('.direction-button').forEach(button => {
    const direction = button.dataset.direction;
    const release = () => {
      pointer[direction] = false;
      button.classList.remove('is-active');
    };
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      pointer[direction] = true;
      button.classList.add('is-active');
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  });

  requestAnimationFrame(frame);
})();