(() => {
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const scoreText = document.querySelector('#score');
  const comboDisplay = document.querySelector('#combo-display');
  const levelText = document.querySelector('#level');
  const timerText = document.querySelector('#timer');
  const timerStat = document.querySelector('#timer-stat');
  const timerLabel = timerStat.querySelector('.stat-label');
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
  const recordsButton = document.querySelector('#records-button');
  const finalButton = document.querySelector('#final-button');
  const settingsButton = document.querySelector('#settings-button');
  const settingsPanel = document.querySelector('#settings-panel');
  const settingSound = document.querySelector('#setting-sound');
  const settingMotion = document.querySelector('#setting-motion');
  const settingDifficulty = document.querySelector('#setting-difficulty');
  const settingReset = document.querySelector('#setting-reset');
  const progressSummary = document.querySelector('#progress-summary');
  const victoryStats = document.querySelector('#victory-stats');
  const victoryGrade = document.querySelector('#victory-grade');
  const victoryScore = document.querySelector('#victory-score');
  const victoryCombo = document.querySelector('#victory-combo');
  const victoryDrops = document.querySelector('#victory-drops');
  const victoryBreach = document.querySelector('#victory-breach');
  const achievementToast = document.querySelector('#achievement-toast');
  const toastIcon = document.querySelector('#toast-icon');
  const toastTitle = document.querySelector('#toast-title');
  const toastDesc = document.querySelector('#toast-desc');
  const recordsPanel = document.querySelector('#records-panel');
  const badgeCount = document.querySelector('#badge-count');
  const badgeList = document.querySelector('#badge-list');
  const leaderboardList = document.querySelector('#leaderboard-list');
  const exitButton = document.querySelector('#exit-button');
  const pauseButton = document.querySelector('#pause-button');
  const restartButton = document.querySelector('#restart-button');
  const soundButton = document.querySelector('#sound-button');
  const pauseBadge = document.querySelector('#pause-badge');
  const gameHint = document.querySelector('#game-hint');
  const hintText = document.querySelector('#hint-text');
  const pipePuzzle = document.querySelector('#pipe-puzzle');
  const pipeKickerLabel = document.querySelector('#pipe-kicker-label');
  const pipeBonusLabel = document.querySelector('#pipe-bonus-label');
  const pipePuzzleTitle = document.querySelector('#pipe-puzzle-title');
  let pipePuzzleLevel = document.querySelector('#pipe-level');
  const pipePuzzleCopy = document.querySelector('#pipe-puzzle-copy');
  const pipeGrid = document.querySelector('#pipe-grid');
  const pipeTurns = document.querySelector('#pipe-turns');
  const pipeReset = document.querySelector('#pipe-reset');
  const pipeProgress = document.querySelector('#pipe-progress');
  const pipeFeedback = document.querySelector('#pipe-feedback');
  const W = canvas.width;
  const H = canvas.height;
  const storageKey = 'night-shift-best';
  const unlockedLevelKey = 'night-shift-unlocked-level';
  const soundMutedKey = 'night-shift-sound-muted';
  const achievementsKey = 'night-shift-achievements';
  const leaderboardKey = 'night-shift-leaderboard';
  const settingsKey = 'night-shift-settings';
  const progressKey = 'night-shift-progress';
  const MAX_PARTICLES = 120;
  const levelDuration = 60;
  const routeDuration = 45;
  const routeBonusPerSecond = 20;
  const achievementCatalog = [
    { id: 'first-flow', icon: 'D', title: 'First Flow', description: 'Catch your first water drop.' },
    { id: 'quick-fitter', icon: 'Q', title: 'Quick Fitter', description: 'Solve a route with 25 seconds left.' },
    { id: 'combo-crew', icon: 'X', title: 'Combo Crew', description: 'Build a combo multiplier of x2.' },
    { id: 'pipe-veteran', icon: '3', title: 'Bay Regular', description: 'Clear workshop level 3.' },
    { id: 'workshop-ace', icon: '1K', title: 'Workshop Ace', description: 'Score at least 1,000 points.' },
    { id: 'pipe-master', icon: '7', title: 'Pipe Master', description: 'Solve a level 7 route.' },
    { id: 'breach-hero', icon: 'B', title: 'Breach Hero', description: 'Seal the mid-shift Emergency Breach.' },
    { id: 'overdrive-pro', icon: '3X', title: 'Overdrive Pro', description: 'Activate 3-pump Overdrive ×3.' },
    { id: 'final-engineer', icon: 'F', title: 'Final Engineer', description: 'Complete the Level 08 Final Challenge.' }
  ];
  const difficultyConfig = {
    relaxed: { label: 'RELAXED', speedScale: 0.85, routeOffset: 10 },
    standard: { label: 'STANDARD', speedScale: 1.0, routeOffset: 0 },
    veteran: { label: 'VETERAN', speedScale: 1.15, routeOffset: -5 }
  };
  const difficultyOrder = ['relaxed', 'standard', 'veteran'];
  const savedSettings = readStoredObject(settingsKey);
  let settings = {
    reducedMotion: Boolean(savedSettings.reducedMotion),
    difficulty: difficultyConfig[savedSettings.difficulty] ? savedSettings.difficulty : 'standard'
  };
  const savedProgress = readStoredObject(progressKey);
  let progressStats = {
    totalRuns: Number(savedProgress.totalRuns) || 0,
    totalClears: Number(savedProgress.totalClears) || 0,
    totalDrops: Number(savedProgress.totalDrops) || 0,
    bestCombo: Math.max(1, Number(savedProgress.bestCombo) || 1)
  };
  let toastRemaining = 0;
  let screenShake = 0;
  let resetConfirmArmed = false;
  const unlockedAchievements = new Set(readStoredArray(achievementsKey).filter(id => achievementCatalog.some(achievement => achievement.id === id)));
  let leaderboardEntries = readStoredArray(leaderboardKey)
    .filter(entry => entry && typeof entry === 'object' && !Array.isArray(entry))
    .map(entry => ({ id: String(entry.id || ''), score: Number(entry.score), level: Number(entry.level), timestamp: Number(entry.timestamp) || 0 }))
    .filter(entry => entry.id && Number.isFinite(entry.score) && Number.isFinite(entry.level));
  const savedUnlockedLevel = Number(localStorage.getItem(unlockedLevelKey));
  const keys = new Set();
  const pointer = { left: false, right: false };
  let state = 'ready';
  let screenMode = 'menu';
  let score = 0;
  let comboCount = 0;
  let comboMultiplier = 1;
  let comboRemaining = 0;
  let currentRunId = null;
  let best = Number(localStorage.getItem(storageKey)) || 0;
  let highestUnlockedLevel = Number.isInteger(savedUnlockedLevel) ? Math.max(1, savedUnlockedLevel) : 1;
  let elapsed = 0;
  let currentLevel = highestUnlockedLevel;
  let levelRemaining = levelDuration;
  let routeRemaining = routeDuration;
  let soundEnabled = localStorage.getItem(soundMutedKey) !== 'true';
  let audioContext = null;
  let hintRemaining = 0;
  let displayedSecond = -1;
  let spawnClock = 0;
  let lastTime = 0;
  let objects = [];
  let particles = [];
  const leakPoints = [260, 485, 710];
  const pumps = [
    { label: 'INTAKE', keys: ['q', 'e'], sound: 'pump-intake', x: leakPoints[0], y: 314, radius: 36, angle: 0, flow: 0, dragging: false, lastPointerAngle: 0 },
    { label: 'FILTER', keys: ['r', 'f'], sound: 'pump-filter', x: leakPoints[1], y: 314, radius: 36, angle: 0, flow: 0, dragging: false, lastPointerAngle: 0 },
    { label: 'PRESSURE', keys: ['t', 'g'], sound: 'pump-pressure', x: leakPoints[2], y: 314, radius: 36, angle: 0, flow: 0, dragging: false, lastPointerAngle: 0 }
  ];
  const pipeDirections = ['n', 'e', 's', 'w'];
  const pipeMoves = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] };
  const pipeOpposites = { n: 's', e: 'w', s: 'n', w: 'e' };
  const pipeTypePorts = {
    straight: ['n', 's'],
    elbow: ['n', 'e'],
    tee: ['n', 'e', 'w'],
    crossover: ['n', 'e', 's', 'w'],
    cap: ['n'],
    valve: ['n', 's'],
    leak: ['n', 's'],
    impeller: ['n', 's']
  };
  const pipeRouteLayouts = [
    [0, 1, 4, 7, 8],
    [0, 3, 4, 5, 8],
    [0, 1, 2, 5, 8],
    [0, 3, 6, 7, 8],
    [0, 1, 2, 5, 4, 7, 8],
    [0, 3, 6, 7, 4, 5, 8],
    [0, 1, 2, 5, 4, 3, 6, 7, 8]
  ];
  const pipeAlternativeRoutes = {
    3: [0, 3, 6, 7, 8],
    4: [0, 1, 2, 5, 8],
    5: [0, 3, 6, 7, 8],
    6: [0, 1, 2, 5, 8],
    7: [0, 3, 6, 7, 8]
  };
  let pipeGridSize = 3;
  let pipeDrainIndex = 8;
  let pipeTiles = Array(9).fill(null);
  let pipeButtons = Array(9).fill(null);
  let pipeObstacles = new Set();
  let pipeBarrier = null;
  let pipeBarriers = [];
  let puzzleMode = 'standard';
  let isFinalChallenge = false;
  let finalBreachTriggered = false;
  let finalShiftElapsed = 0;
  let finalPhase = 1;
  let finalDropsCaught = 0;
  let finalPeakCombo = 1;
  let finalBreachBonus = 0;
  let savedComboBeforeBreach = null;
  let steamVents = [];
  let ventClock = 0;
  let routeElapsed = 0;
  let pressureImpellerEnabled = false;
  const pipeBarrierPeriod = 6;
  const pipeBarrierOpenDuration = 2.2;
  const FC = window.FinalChallenge;
  let pipeTurnLimit = 0;
  let pipeTurnsRemaining = 0;
  const player = { x: W / 2, y: H - 74, radius: 17, speed: 390, invulnerable: 0 };

  bestText.textContent = formatScore(best);
  updateComboHud();
  updateLevelHud();
  updateSoundButton();
  applyMotionSetting();
  updateSettingsUI();
  renderRecords();

  function formatScore(value) {
    return String(Math.floor(value)).padStart(4, '0');
  }

  function formatLevel(value) {
    return String(value).padStart(2, '0');
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function readStoredObject(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  }

  function saveSettings() {
    safeStorageSet(settingsKey, JSON.stringify(settings));
  }

  function saveProgress() {
    safeStorageSet(progressKey, JSON.stringify(progressStats));
  }

  function applyMotionSetting() {
    if (document.body && document.body.classList) {
      document.body.classList.toggle('reduced-motion', settings.reducedMotion);
    }
  }

  function updateSettingsUI() {
    settingSound.textContent = soundEnabled ? 'ON' : 'OFF';
    settingSound.setAttribute('aria-pressed', String(soundEnabled));
    settingSound.classList.toggle('is-off', !soundEnabled);
    settingMotion.textContent = settings.reducedMotion ? 'ON' : 'OFF';
    settingMotion.setAttribute('aria-pressed', String(settings.reducedMotion));
    settingMotion.classList.toggle('is-off', !settings.reducedMotion);
    settingDifficulty.textContent = difficultyConfig[settings.difficulty].label;
    progressSummary.textContent = `Best ${formatScore(best)} · Runs ${progressStats.totalRuns} · Clears ${progressStats.totalClears}`;
    settingReset.textContent = resetConfirmArmed ? 'CONFIRM?' : 'RESET';
  }

  function showAchievementToast(achievement) {
    toastIcon.textContent = achievement.icon;
    toastTitle.textContent = `BADGE: ${achievement.title}`;
    toastDesc.textContent = achievement.description;
    toastRemaining = 3.2;
    achievementToast.hidden = false;
  }

  function readStoredArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function renderRecords() {
    badgeCount.textContent = `${unlockedAchievements.size} / ${achievementCatalog.length}`;
    badgeList.replaceChildren();
    for (const achievement of achievementCatalog) {
      const unlocked = unlockedAchievements.has(achievement.id);
      const item = document.createElement('li');
      item.className = `badge-item${unlocked ? ' is-unlocked' : ''}`;
      item.innerHTML = `<span class="badge-icon" aria-hidden="true">${achievement.icon}</span><span class="badge-copy"><strong>${achievement.title}</strong><small>${achievement.description}</small></span><span class="badge-state">${unlocked ? 'EARNED' : 'LOCKED'}</span>`;
      badgeList.appendChild(item);
    }

    leaderboardList.replaceChildren();
    const rankedEntries = leaderboardEntries
      .slice()
      .sort((left, right) => right.score - left.score || right.level - left.level || right.timestamp - left.timestamp)
      .slice(0, 5);
    if (!rankedEntries.length) {
      const empty = document.createElement('li');
      empty.className = 'leaderboard-empty';
      empty.textContent = 'No cleared runs yet.';
      leaderboardList.appendChild(empty);
      return;
    }
    rankedEntries.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'leaderboard-item';
      item.innerHTML = `<span class="leaderboard-rank">${String(index + 1).padStart(2, '0')}</span><span>${formatScore(entry.score)}</span><strong class="leaderboard-level">LV ${formatLevel(entry.level)}</strong>`;
      leaderboardList.appendChild(item);
    });
  }

  function awardAchievement(id) {
    if (unlockedAchievements.has(id)) return false;
    const achievement = achievementCatalog.find(item => item.id === id);
    if (!achievement) return false;
    unlockedAchievements.add(id);
    safeStorageSet(achievementsKey, JSON.stringify([...unlockedAchievements]));
    showAchievementToast(achievement);
    renderRecords();
    return true;
  }

  function checkScoreAchievements() {
    if (score >= 1000) awardAchievement('workshop-ace');
  }

  function saveLeaderboardEntry() {
    if (!currentRunId || score <= 0) return;
    const existing = leaderboardEntries.find(entry => entry.id === currentRunId);
    if (existing) {
      existing.score = Math.max(existing.score, score);
      existing.level = Math.max(existing.level, currentLevel);
      existing.timestamp = Date.now();
    } else {
      leaderboardEntries.push({ id: currentRunId, score, level: currentLevel, timestamp: Date.now() });
    }
    leaderboardEntries.sort((left, right) => right.score - left.score || right.level - left.level || right.timestamp - left.timestamp);
    leaderboardEntries = leaderboardEntries.slice(0, 5);
    localStorage.setItem(leaderboardKey, JSON.stringify(leaderboardEntries));
    renderRecords();
  }

  function updateComboHud() {
    comboDisplay.hidden = comboCount === 0;
    comboDisplay.textContent = `CHAIN ${String(comboCount).padStart(2, '0')} / x${comboMultiplier}`;
    comboDisplay.classList.toggle('is-hot', comboMultiplier > 1);
  }

  function resetCombo() {
    comboCount = 0;
    comboMultiplier = 1;
    comboRemaining = 0;
    updateComboHud();
  }

  function registerComboAction() {
    const previousMultiplier = comboMultiplier;
    comboCount = comboRemaining > 0 ? comboCount + 1 : 1;
    comboRemaining = 5.5;
    comboMultiplier = Math.min(5, 1 + Math.floor((comboCount - 1) / 3));
    updateComboHud();
    return { multiplier: comboMultiplier, tierUp: comboMultiplier > previousMultiplier };
  }

  function updateLevelHud() {
    const routing = state === 'puzzling' || state === 'puzzleFailed';
    const totalSeconds = Math.max(0, Math.ceil(routing ? routeRemaining : levelRemaining));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    levelText.textContent = formatLevel(currentLevel);
    timerLabel.textContent = routing ? 'ROUTE TIME' : 'TIME LEFT';
    if (totalSeconds !== displayedSecond) {
      timerText.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      timerText.setAttribute('aria-label', `${minutes} minutes ${seconds} seconds remaining ${routing ? 'to connect the route' : `in level ${currentLevel}`}`);
      displayedSecond = totalSeconds;
    }
    timerStat.classList.toggle('is-critical', totalSeconds <= 10);
  }

  function getPipePorts(tile, rotation = tile.rotation) {
    return tile.basePorts.map(port => pipeDirections[(pipeDirections.indexOf(port) + rotation) % pipeDirections.length]);
  }

  function getPipeMovement(fromIndex, toIndex) {
    const rowChange = Math.floor(toIndex / pipeGridSize) - Math.floor(fromIndex / pipeGridSize);
    const columnChange = toIndex % pipeGridSize - fromIndex % pipeGridSize;
    return pipeDirections.find(direction => {
      const [rowOffset, columnOffset] = pipeMoves[direction];
      return rowOffset === rowChange && columnOffset === columnChange;
    });
  }

  function getActiveBarriers() {
    if (pipeBarriers.length) return pipeBarriers;
    return pipeBarrier ? [pipeBarrier] : [];
  }

  function setPipePuzzleHeader(kickerHtml, bonusText, titleText) {
    pipeKickerLabel.innerHTML = kickerHtml;
    pipePuzzleLevel = document.querySelector('#pipe-level');
    pipeBonusLabel.textContent = bonusText;
    pipePuzzleTitle.textContent = titleText;
  }

  function createPipeTile(ports, type = 'auto', flowDirection = null, isDecoy = false) {
    if (type === 'auto') {
      type = ports.length === 1 ? 'cap'
        : ports.length === 3 ? 'tee'
          : ports.length === 4 ? 'crossover'
            : pipeOpposites[ports[0]] === ports[1] ? 'straight' : 'elbow';
    }
    const routeShapePorts = pipeOpposites[ports[0]] === ports[1] ? ['n', 's'] : ['n', 'e'];
    const basePorts = type === 'leak' || type === 'impeller' ? routeShapePorts : pipeTypePorts[type];
    let solutionRotation = 0;
    for (let rotation = 0; rotation < 4; rotation += 1) {
      const rotatedPorts = getPipePorts({ basePorts, rotation });
      if (ports.every(port => rotatedPorts.includes(port))) {
        solutionRotation = rotation;
        break;
      }
    }
    const baseFlowPort = type === 'valve' && flowDirection
      ? pipeDirections[(pipeDirections.indexOf(flowDirection) - solutionRotation + 4) % 4]
      : null;
    return {
      type,
      label: type === 'valve' ? 'Check valve' : type === 'leak' ? 'Leaking coupling' : type === 'impeller' ? 'Impeller' : type[0].toUpperCase() + type.slice(1),
      basePorts,
      solutionRotation,
      baseFlowPort,
      rotation: solutionRotation,
      isDecoy
    };
  }

  function getPipeExits(tile, entryPort) {
    if (tile.type === 'leak' && tile.leaking) return [];
    const ports = getPipePorts(tile);
    if (!ports.includes(entryPort)) return [];
    if (tile.type === 'crossover') {
      const straightThrough = pipeOpposites[entryPort];
      return ports.includes(straightThrough) ? [straightThrough] : [];
    }
    if (tile.type === 'valve') {
      const flowPort = pipeDirections[(pipeDirections.indexOf(tile.baseFlowPort) + tile.rotation) % 4];
      return entryPort === pipeOpposites[flowPort] ? [flowPort] : [];
    }
    return ports.filter(port => port !== entryPort);
  }

  function isPipeBarrierBlocking(fromIndex, direction, toIndex) {
    for (const barrier of getActiveBarriers()) {
      if (barrier.open) continue;
      if ((barrier.fromIndex === fromIndex && barrier.direction === direction)
        || (barrier.fromIndex === toIndex && barrier.direction === pipeOpposites[direction])) {
        return true;
      }
    }
    return false;
  }

  function tracePipeRoute(ignoreBarrier = false) {
    const connected = new Set();
    if (!pipeTiles[0] || !getPipePorts(pipeTiles[0]).includes('w')) return connected;
    const queue = [{ index: 0, entryPort: 'w' }];
    const visited = new Set(['0:w']);
    connected.add(0);
    while (queue.length) {
      const { index, entryPort } = queue.shift();
      const row = Math.floor(index / pipeGridSize);
      const column = index % pipeGridSize;
      for (const direction of getPipeExits(pipeTiles[index], entryPort)) {
        const [rowOffset, columnOffset] = pipeMoves[direction];
        const nextRow = row + rowOffset;
        const nextColumn = column + columnOffset;
        if (nextRow < 0 || nextRow >= pipeGridSize || nextColumn < 0 || nextColumn >= pipeGridSize) continue;
        const nextIndex = nextRow * pipeGridSize + nextColumn;
        if (!ignoreBarrier && isPipeBarrierBlocking(index, direction, nextIndex)) continue;
        const nextEntry = pipeOpposites[direction];
        const visitKey = `${nextIndex}:${nextEntry}`;
        if (!pipeTiles[nextIndex] || visited.has(visitKey)) continue;
        if (!getPipePorts(pipeTiles[nextIndex]).includes(nextEntry)) continue;
        visited.add(visitKey);
        connected.add(nextIndex);
        queue.push({ index: nextIndex, entryPort: nextEntry });
      }
    }
    return connected;
  }

  function hasPipeConnection(connected = tracePipeRoute()) {
    return connected.has(pipeDrainIndex) && Boolean(pipeTiles[pipeDrainIndex]) && getPipePorts(pipeTiles[pipeDrainIndex]).includes('e');
  }

  function rotatePipe(index, direction = 1) {
    if (state !== 'puzzling' || !pipeTiles[index] || pipeTiles[index].type === 'crossover' || pipeTurnsRemaining <= 0) return;
    const tile = pipeTiles[index];
    if (tile.tensioned) {
      tile.tensioned = false;
      pipeTurnsRemaining -= 1;
      playSound('pipe-turn');
      updatePipePuzzle();
      return;
    }
    if (tile.leaking) {
      tile.leaking = false;
      pipeTurnsRemaining -= 1;
      playSound('pipe-turn');
      updatePipePuzzle();
      return;
    }
    tile.rotation = (tile.rotation + direction + 4) % 4;
    pipeTurnsRemaining -= 1;
    playSound('pipe-turn');
    updatePipePuzzle();
  }

  function resetPipePuzzle() {
    if (state !== 'puzzling' && state !== 'puzzleFailed') return;
    state = 'puzzling';
    screenMode = 'pipePuzzle';
    routeRemaining = puzzleMode === 'breach'
      ? FC.FINAL_BREACH_DURATION
      : puzzleMode === 'final' ? FC.FINAL_ROUTE_DURATION : routeDuration;
    routeElapsed = 0;
    if (pipeBarrier) pipeBarrier.open = true;
    pipeBarriers.forEach(barrier => {
      barrier.open = FC.isBarrierOpenAt(barrier, 0);
    });
    pipeReset.textContent = 'RESET';
    setStatus(puzzleMode === 'breach' ? 'BREACH PATCH' : 'ROUTING');
    updateLevelHud();
    pipeTiles.forEach(tile => {
      if (tile) {
        tile.rotation = tile.startRotation;
        tile.tensioned = tile.startTensioned;
        tile.leaking = tile.startLeaking;
      }
    });
    pipeTurnsRemaining = pipeTurnLimit;
    updatePipePuzzle();
  }

  function updatePipePuzzle() {
    const connected = tracePipeRoute();
    const activeBarriers = getActiveBarriers();
    pipeButtons.forEach((button, index) => {
      const tile = pipeTiles[index];
      if (!button || !tile) return;
      const ports = getPipePorts(tile);
      const cellBarrier = activeBarriers.find(barrier => barrier.fromIndex === index) || null;
      button.dataset.ports = ports.join(' ');
      button.dataset.kind = tile.type;
      button.dataset.rotation = String(tile.rotation);
      button.dataset.tensioned = String(tile.tensioned);
      button.dataset.leaking = String(tile.leaking);
      button.dataset.barrier = cellBarrier ? cellBarrier.direction : '';
      button.dataset.barrierOpen = String(Boolean(cellBarrier && cellBarrier.open));
      const flowDirection = tile.type === 'valve'
        ? pipeDirections[(pipeDirections.indexOf(tile.baseFlowPort) + tile.rotation) % 4]
        : null;
      const flowGlyphs = { n: '↑', e: '→', s: '↓', w: '←' };
      button.querySelector('.pipe-core').setAttribute('data-flow-glyph', flowGlyphs[flowDirection] || '');
      button.classList.toggle('is-connected', connected.has(index));
      button.classList.toggle('is-tensioned', tile.tensioned);
      button.classList.toggle('is-leaking', tile.leaking);
      const role = tile.isDecoy ? 'decoy ' : '';
      const valveFlow = flowDirection ? `, flow arrow ${flowGlyphs[flowDirection]}` : '';
      const stringStatus = tile.tensioned ? ', held by a tension string; rotate once to release' : '';
      const leakStatus = tile.leaking ? ', leaking; activate once to seal' : '';
      const impellerStatus = tile.type === 'impeller' ? ', boosts water pressure when connected' : '';
      const barrierStatus = cellBarrier ? `, moving barrier ${cellBarrier.open ? 'open' : 'closed'}` : '';
      button.setAttribute('aria-label', tile.type === 'crossover'
        ? `${role}Crossover fitting, horizontal and vertical channels stay separate.`
        : `${role}${tile.label} fitting, ports ${ports.join(' and ')}${valveFlow}${stringStatus}${leakStatus}${impellerStatus}${barrierStatus}. Activate to rotate.`);
      button.disabled = state !== 'puzzling' || pipeTurnsRemaining <= 0 || tile.type === 'crossover';
    });
    pipeTurns.textContent = `TURNS ${String(pipeTurnsRemaining).padStart(2, '0')}`;
    pipeReset.disabled = state === 'puzzling' && pipeTurnsRemaining === pipeTurnLimit;
    pipePuzzle.classList.toggle('is-low-turns', pipeTurnsRemaining <= 3);
    pipeProgress.textContent = `${connected.size} / ${pipeTiles.filter(Boolean).length} CONNECTED`;
    const closedBarriers = activeBarriers.filter(barrier => !barrier.open);
    const waitingForBarrier = closedBarriers.length > 0 && hasPipeConnection(tracePipeRoute(true));
    const activeLeak = pipeTiles.some((tile, index) => tile && tile.leaking && connected.has(index));
    if (hasPipeConnection(connected)) {
      pipeFeedback.textContent = puzzleMode === 'breach'
        ? 'Breach sealed! Restoring full workshop pressure.'
        : 'Route complete. Starting the pumps.';
      completePipePuzzle();
    } else if (waitingForBarrier) {
      pipeFeedback.textContent = activeBarriers.length > 1
        ? `Waiting for barrier sync (${activeBarriers.length - closedBarriers.length}/${activeBarriers.length} open). Hold the route!`
        : 'The moving barrier is closed. Hold the route until it opens.';
    } else if (activeLeak) {
      pipeFeedback.textContent = 'Water is escaping. Seal the leaking coupling to restore pressure.';
    } else if (connected.size) {
      pipeFeedback.textContent = puzzleMode === 'final'
        ? 'Good. Loop through the crossover, seal the leak, and hit the impeller.'
        : 'Good. Extend the highlighted route to the drain.';
    } else if (pipeTurnsRemaining === 0) {
      pipeFeedback.textContent = 'Turn budget used. Reset the route to try again.';
    } else {
      pipeFeedback.textContent = puzzleMode === 'final'
        ? 'Route the 4×4 grid through the valve, crossover (twice!), leak, and impeller.'
        : 'Connect the inlet at upper left to the outlet at lower right.';
    }
  }

  function renderPipeGridCells() {
    pipeGrid.replaceChildren();
    pipeGrid.classList.toggle('is-final', pipeGridSize === 4);
    for (let index = 0; index < pipeTiles.length; index += 1) {
      const tile = pipeTiles[index];
      if (!tile) {
        const emptyCell = document.createElement('div');
        emptyCell.dataset.pipeIndex = String(index);
        if (pipeObstacles.has(index)) {
          emptyCell.className = 'pipe-obstacle';
          emptyCell.setAttribute('role', 'img');
          emptyCell.setAttribute('aria-label', 'Fixed mechanical gear blocks this cell');
          emptyCell.textContent = '⚙';
        } else {
          emptyCell.className = 'pipe-empty';
          emptyCell.setAttribute('aria-hidden', 'true');
        }
        pipeGrid.appendChild(emptyCell);
        continue;
      }
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'pipe-cell';
      if (index === 0) cell.classList.add('is-source');
      if (index === pipeDrainIndex) cell.classList.add('is-drain');
      cell.dataset.pipeIndex = String(index);
      cell.innerHTML = '<span class="pipe-arm north"></span><span class="pipe-arm east"></span><span class="pipe-arm south"></span><span class="pipe-arm west"></span><span class="pipe-string"></span><span class="pipe-leak"></span><span class="pipe-impeller"></span><span class="pipe-barrier"></span><span class="pipe-core" data-flow-glyph=""></span>';
      cell.addEventListener('click', () => rotatePipe(index));
      cell.addEventListener('keydown', event => {
        if (['ArrowLeft', 'ArrowDown'].includes(event.key)) {
          event.preventDefault();
          rotatePipe(index, -1);
        } else if (['ArrowRight', 'ArrowUp', ' '].includes(event.key)) {
          event.preventDefault();
          rotatePipe(index);
        }
      });
      pipeButtons[index] = cell;
      pipeGrid.appendChild(cell);
    }
  }

  function buildConfiguredPipePuzzle(config, mode) {
    puzzleMode = mode;
    pipeGridSize = config.gridSize;
    pipeDrainIndex = config.drainIndex;
    const totalCells = pipeGridSize * pipeGridSize;
    pipeTiles = Array(totalCells).fill(null);
    pipeButtons = Array(totalCells).fill(null);
    pipeObstacles = new Set(config.obstacles);
    pipeBarrier = null;
    pipeBarriers = FC.cloneBarriers(config.barriers);
    routeElapsed = 0;
    routeRemaining = config.routeDuration;
    pipeReset.textContent = 'RESET';
    pipePuzzle.classList.toggle('is-final', mode === 'final');
    pipePuzzle.classList.toggle('is-emergency', mode === 'breach');

    for (const def of config.tiles) {
      const tile = createPipeTile(def.ports, def.type, def.flowDirection || null, Boolean(def.isDecoy));
      const scrambleTurns = typeof def.scramble === 'number' ? def.scramble : 1;
      tile.rotation = def.type === 'crossover'
        ? tile.solutionRotation
        : (tile.solutionRotation - scrambleTurns + 4) % 4;
      tile.tensioned = Boolean(def.tensioned);
      tile.leaking = Boolean(def.leaking);
      pipeTiles[def.index] = tile;
    }

    let inletAttempts = 0;
    while (pipeTiles[0] && getPipePorts(pipeTiles[0]).includes('w') && inletAttempts < 4) {
      pipeTiles[0].rotation = (pipeTiles[0].rotation + 1) % 4;
      inletAttempts += 1;
    }

    pipeTiles.forEach(tile => {
      if (tile) {
        tile.startRotation = tile.rotation;
        tile.startTensioned = Boolean(tile.tensioned);
        tile.startLeaking = Boolean(tile.leaking);
      }
    });

    pipeTurnLimit = config.turnLimit;
    pipeTurnsRemaining = pipeTurnLimit;
    if (mode === 'final') {
      setPipePuzzleHeader('FINAL CHALLENGE / LEVEL <strong id="pipe-level">08</strong>', 'ALL MECHANICS · 4×4', 'Master the main line.');
      pipePuzzleCopy.textContent = 'Valve, tee, crossover (cross twice!), leak, impeller, tension strings, dual barriers, decoys & gears.';
    } else {
      setPipePuzzleHeader('EMERGENCY BREACH / LV <strong id="pipe-level">08</strong>', `PATCH BONUS +${FC.FINAL_BREACH_BONUS}`, 'Seal the line!');
      pipePuzzleCopy.textContent = 'Mid-shift pipe failure! Clear the string, seal the leak, align the valve & impeller, and beat the barrier.';
    }
    renderPipeGridCells();
    updatePipePuzzle();
  }

  function buildPipePuzzle() {
    puzzleMode = 'standard';
    pipeGridSize = 3;
    pipeDrainIndex = 8;
    pipeTiles = Array(9).fill(null);
    pipeButtons = Array(9).fill(null);
    pipeObstacles = new Set();
    pipeBarrier = null;
    pipeBarriers = [];
    routeElapsed = 0;
    pipeReset.textContent = 'RESET';
    pipePuzzle.classList.remove('is-final', 'is-emergency');
    setPipePuzzleHeader(`ROUTE CHECK / LEVEL <strong id="pipe-level">${formatLevel(currentLevel)}</strong>`, `FAST BONUS +${routeBonusPerSecond} / SEC`, 'Guide the water.');
    const routeLayout = pipeRouteLayouts[Math.min(currentLevel - 1, pipeRouteLayouts.length - 1)];
    const alternativeRoute = pipeAlternativeRoutes[currentLevel] || null;
    const routePaths = alternativeRoute ? [routeLayout, alternativeRoute] : [routeLayout];
    const requiredPortsByCell = new Map();
    const routeOutgoingByCell = new Map();
    for (const routePath of routePaths) {
      routePath.forEach((cellIndex, pathIndex) => {
        const previousIndex = pathIndex === 0 ? null : routePath[pathIndex - 1];
        const nextIndex = pathIndex === routePath.length - 1 ? null : routePath[pathIndex + 1];
        const incoming = previousIndex === null ? 'w' : pipeOpposites[getPipeMovement(previousIndex, cellIndex)];
        const outgoing = nextIndex === null ? 'e' : getPipeMovement(cellIndex, nextIndex);
        const requiredPorts = requiredPortsByCell.get(cellIndex) || new Set();
        requiredPorts.add(incoming);
        requiredPorts.add(outgoing);
        requiredPortsByCell.set(cellIndex, requiredPorts);
        if (!routeOutgoingByCell.has(cellIndex)) routeOutgoingByCell.set(cellIndex, outgoing);
      });
    }
    const routeCells = [...requiredPortsByCell.keys()];
    const straightRouteCells = routeCells.filter(cellIndex => {
      const ports = [...requiredPortsByCell.get(cellIndex)];
      return ports.length === 2 && pipeOpposites[ports[0]] === ports[1] && cellIndex !== 0 && cellIndex !== 8;
    });
    const valveCellIndex = currentLevel >= 5 ? straightRouteCells.shift() ?? -1 : -1;
    const crossoverCellIndex = currentLevel >= 7 ? straightRouteCells.shift() ?? -1 : -1;
    const remainingSpecialCells = routeCells.filter(cellIndex => cellIndex !== 0 && cellIndex !== 8
      && cellIndex !== valveCellIndex && cellIndex !== crossoverCellIndex && requiredPortsByCell.get(cellIndex).size === 2);
    const leakCellIndex = currentLevel >= 4 ? remainingSpecialCells.shift() ?? -1 : -1;
    const impellerCellIndex = currentLevel >= 6 ? remainingSpecialCells.shift() ?? -1 : -1;
    const tensionTarget = currentLevel >= 2 ? Math.min(1 + Math.floor((currentLevel - 2) / 2), routeCells.length - 2) : 0;
    const tensionCandidates = routeCells.filter(cellIndex => cellIndex !== 0 && cellIndex !== 8 && cellIndex !== crossoverCellIndex);
    for (let index = tensionCandidates.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [tensionCandidates[index], tensionCandidates[swapIndex]] = [tensionCandidates[swapIndex], tensionCandidates[index]];
    }
    const tensionCells = new Set(tensionCandidates.slice(0, tensionTarget));
    routeCells.forEach(cellIndex => {
      const requiredPorts = [...requiredPortsByCell.get(cellIndex)];
      const kind = cellIndex === valveCellIndex ? 'valve'
        : cellIndex === crossoverCellIndex ? 'crossover'
          : cellIndex === leakCellIndex ? 'leak'
            : cellIndex === impellerCellIndex ? 'impeller' : 'auto';
      const tile = createPipeTile(requiredPorts, kind, routeOutgoingByCell.get(cellIndex));
      const scrambleTurns = 1 + Math.floor(Math.random() * 2);
      tile.rotation = (tile.solutionRotation - scrambleTurns + 4) % 4;
      tile.tensioned = tensionCells.has(cellIndex);
      tile.leaking = kind === 'leak';
      pipeTiles[cellIndex] = tile;
    });
    const availableCells = pipeTiles.map((tile, index) => tile ? null : index).filter(index => index !== null);
    const obstacleCount = Math.min(Math.floor(currentLevel / 4), availableCells.length);
    const decoyCount = Math.min(Math.floor(currentLevel / 2), Math.max(0, availableCells.length - obstacleCount));
    for (let decoy = 0; decoy < decoyCount; decoy += 1) {
      const availableIndex = Math.floor(Math.random() * availableCells.length);
      const cellIndex = availableCells.splice(availableIndex, 1)[0];
      const decoyKind = currentLevel >= 4 && decoy % 3 === 1 ? 'tee'
          : currentLevel >= 3 && decoy % 2 === 0 ? 'cap' : 'auto';
      const ports = decoyKind === 'cap' ? ['n']
        : decoyKind === 'tee' ? ['n', 'e', 'w']
          : decoyKind === 'crossover' ? ['n', 'e', 's', 'w']
            : Math.random() < 0.5 ? ['n', 's'] : ['n', 'e'];
      const tile = createPipeTile(ports, decoyKind, null, true);
      tile.rotation = Math.floor(Math.random() * 4);
      pipeTiles[cellIndex] = tile;
    }
    const obstacleCells = pipeTiles.map((tile, index) => tile ? null : index).filter(index => index !== null);
    for (let obstacle = 0; obstacle < obstacleCount && obstacleCells.length; obstacle += 1) {
      const obstacleIndex = Math.floor(Math.random() * obstacleCells.length);
      pipeObstacles.add(obstacleCells.splice(obstacleIndex, 1)[0]);
    }
    if (currentLevel >= 3 && routeLayout.length > 3) {
      const barrierPathIndex = Math.floor((routeLayout.length - 1) / 2);
      const barrierFromIndex = routeLayout[barrierPathIndex];
      pipeBarrier = {
        fromIndex: barrierFromIndex,
        direction: getPipeMovement(barrierFromIndex, routeLayout[barrierPathIndex + 1]),
        open: true
      };
    }
    let inletAttempts = 0;
    while (getPipePorts(pipeTiles[0]).includes('w') && inletAttempts < 4) {
      pipeTiles[0].rotation = (pipeTiles[0].rotation + 1) % 4;
      inletAttempts += 1;
    }
    pipeTiles.forEach(tile => {
      if (tile) {
        tile.startRotation = tile.rotation;
        tile.startTensioned = Boolean(tile.tensioned);
        tile.startLeaking = Boolean(tile.leaking);
      }
    });
    const movableRouteTiles = routeCells.filter(cellIndex => cellIndex !== crossoverCellIndex).length;
    pipeTurnLimit = (movableRouteTiles + decoyCount) * 2 + tensionCells.size + (leakCellIndex >= 0 ? 1 : 0);
    pipeTurnsRemaining = pipeTurnLimit;
    pipePuzzleLevel.textContent = formatLevel(currentLevel);
    const challengeTypes = [];
    if (currentLevel >= 3) challengeTypes.push('tee junctions');
    if (currentLevel >= 5) challengeTypes.push('one-way valves');
    if (currentLevel >= 7) challengeTypes.push('isolated crossovers');
    if (alternativeRoute) challengeTypes.push('two possible water routes');
    if (leakCellIndex >= 0) challengeTypes.push('a leaking coupling to seal');
    if (impellerCellIndex >= 0) challengeTypes.push('an impeller that boosts flow');
    if (tensionCells.size) challengeTypes.push('tension strings');
    if (pipeBarrier) challengeTypes.push('a timed moving barrier');
    if (decoyCount) challengeTypes.push(`${decoyCount} dead-end decoys`);
    if (obstacleCount) challengeTypes.push(`${obstacleCount} fixed gear${obstacleCount > 1 ? 's' : ''}`);
    pipePuzzleCopy.textContent = challengeTypes.length
      ? `Connect the inlet to the drain. Watch for ${challengeTypes.join(', ')}.`
      : 'Connect the inlet to the drain. You have a limited number of fitting turns.';
    renderPipeGridCells();
    updatePipePuzzle();
  }

  function setStatus(value) {
    statusText.textContent = value;
  }

  function updateSoundButton() {
    soundButton.textContent = soundEnabled ? '♫' : '×';
    soundButton.setAttribute('aria-label', soundEnabled ? 'Mute sounds' : 'Enable sounds');
    soundButton.title = soundEnabled ? 'Mute sounds' : 'Enable sounds';
    soundButton.classList.toggle('is-muted', !soundEnabled);
  }

  function getAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!soundEnabled || !AudioContextClass) return null;
    try {
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended' && typeof audioContext.resume === 'function') {
        const resumeResult = audioContext.resume();
        if (resumeResult && typeof resumeResult.catch === 'function') resumeResult.catch(() => {});
      }
      return audioContext;
    } catch {
      return null;
    }
  }

  function playTone(context, frequency, delay, duration, waveform, endFrequency = frequency) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startTime = context.currentTime + delay;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.04, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.015);
  }

  function playSound(effect) {
    const context = getAudioContext();
    if (!context) return;
    const patterns = {
      start: [[440, 0, 0.11, 'sine'], [660, 0.07, 0.14, 'sine']],
      collect: [[660, 0, 0.1, 'triangle'], [880, 0.055, 0.14, 'triangle']],
      combo: [[740, 0, 0.1, 'sine'], [990, 0.06, 0.17, 'triangle']],
      'pump-intake': [[180, 0, 0.08, 'sine'], [240, 0.05, 0.09, 'sine']],
      'pump-filter': [[260, 0, 0.08, 'triangle'], [330, 0.05, 0.09, 'triangle']],
      'pump-pressure': [[360, 0, 0.08, 'sine'], [480, 0.05, 0.09, 'sine']],
      'pipe-turn': [[390, 0, 0.045, 'square', 270]],
      hit: [[220, 0, 0.24, 'sawtooth', 75]],
      clear: [[523, 0, 0.13, 'triangle'], [659, 0.12, 0.13, 'triangle'], [784, 0.24, 0.22, 'triangle']]
    };
    for (const [frequency, delay, duration, waveform, endFrequency] of patterns[effect] || []) {
      playTone(context, frequency, delay, duration, waveform, endFrequency);
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    safeStorageSet(soundMutedKey, String(!soundEnabled));
    updateSoundButton();
    updateSettingsUI();
    if (soundEnabled) playSound('start');
  }

  function showHint(message, duration = 4.5) {
    hintText.textContent = message;
    hintRemaining = duration;
    gameHint.hidden = false;
  }

  function hideHint() {
    hintRemaining = 0;
    gameHint.hidden = true;
  }

  function pulseScore() {
    scoreText.classList.remove('score-pop');
    void scoreText.offsetWidth;
    scoreText.classList.add('score-pop');
  }

  function drawPipe(points, width = 14) {
    const strokePath = () => {
      ctx.beginPath();
      points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    ctx.save();
    ctx.lineCap = 'square';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#202a27';
    ctx.lineWidth = width + 7;
    strokePath();
    ctx.strokeStyle = '#718078';
    ctx.lineWidth = width;
    strokePath();
    ctx.strokeStyle = 'rgba(217, 226, 205, .6)';
    ctx.lineWidth = 2;
    strokePath();
    ctx.restore();
  }

  function drawDrop(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.bezierCurveTo(x + size * 0.18, y - size * 0.4, x + size * 0.86, y + size * 0.32, x, y + size);
    ctx.bezierCurveTo(x - size * 0.86, y + size * 0.32, x - size * 0.18, y - size * 0.4, x, y - size);
    ctx.fill();
  }

  function drawBackground(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, '#657066');
    gradient.addColorStop(0.66, '#444d47');
    gradient.addColorStop(1, '#303632');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = 'rgba(220, 226, 205, .045)';
    for (let x = 0; x < W; x += 160) {
      ctx.fillRect(x, 0, 1, 455);
      ctx.fillRect(x + 78, 0, 1, 455);
    }
    ctx.strokeStyle = 'rgba(24, 31, 28, .23)';
    ctx.lineWidth = 2;
    for (let y = 55; y < 430; y += 86) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#38433d';
    ctx.fillRect(170, 235, 620, 173);
    ctx.strokeStyle = 'rgba(213, 221, 199, .16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(170, 235, 620, 173);
    ctx.fillStyle = 'rgba(20, 28, 25, .48)';
    for (let x = 185; x < 780; x += 24) {
      for (let y = 248; y < 398; y += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#65736a';
    ctx.fillRect(49, 48, 111, 121);
    ctx.fillStyle = '#293631';
    ctx.fillRect(58, 57, 93, 103);
    ctx.fillStyle = 'rgba(75, 190, 205, .7)';
    ctx.fillRect(65, 103, 79, 50);
    ctx.fillStyle = 'rgba(164, 238, 233, .6)';
    ctx.fillRect(65, 101, 79, 3);
    ctx.strokeStyle = '#9da997';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 57, 93, 103);
    ctx.fillStyle = '#d7dfca';
    ctx.font = '9px monospace';
    ctx.fillText('WATER', 82, 87);
    ctx.fillStyle = 'rgba(220, 228, 205, .72)';
    ctx.fillRect(86, 35, 38, 13);
    ctx.fillStyle = '#313b36';
    ctx.fillRect(89, 39, 32, 7);
    ctx.restore();

    drawPipe([[124, 167], [124, 177], [899, 177]], 13);
    drawPipe([[180, 177], [180, 202]], 10);
    leakPoints.forEach((x, index) => {
      drawPipe([[x, 177], [x, 278]], 10);
      drawPipe([[x, 216], [x + 10, 216]], 8);
      drawPipe([[x, 350], [x, 384], [x + 45, 384]], 10);
      ctx.save();
      ctx.fillStyle = '#b28a58';
      ctx.fillRect(x - 9, 185, 18, 5);
      ctx.fillStyle = '#d7c08b';
      ctx.fillRect(x - 6, 185, 3, 5);
      const dripPhase = (time * 0.00065 + index * 0.37) % 1;
      if (dripPhase < 0.72) {
        const dripY = 229 + (dripPhase / 0.72) * 24;
        ctx.shadowColor = '#78d7df';
        ctx.shadowBlur = 8;
        drawDrop(x + 10, dripY, 5, '#78d7df');
      }
      ctx.restore();
    });

    ctx.save();
    ctx.fillStyle = '#758076';
    ctx.fillRect(790, 55, 107, 28);
    ctx.fillStyle = '#f2d394';
    ctx.fillRect(800, 82, 87, 5);
    ctx.fillStyle = `rgba(245, 210, 135, ${0.08 + Math.sin(time * 0.003) * 0.015})`;
    ctx.beginPath();
    ctx.moveTo(801, 88);
    ctx.lineTo(888, 88);
    ctx.lineTo(955, 227);
    ctx.lineTo(735, 227);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#b0a27d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(346, 290);
    ctx.lineTo(367, 256);
    ctx.lineTo(390, 290);
    ctx.stroke();
    ctx.strokeStyle = '#bf7855';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(564, 274);
    ctx.lineTo(564, 314);
    ctx.moveTo(552, 285);
    ctx.lineTo(576, 285);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#725c43';
    ctx.fillRect(105, 425, 750, 14);
    ctx.fillStyle = '#b18a5c';
    ctx.fillRect(105, 421, 750, 6);
    ctx.fillStyle = '#594a39';
    ctx.fillRect(121, 439, 718, 52);
    ctx.fillStyle = '#8b714f';
    ctx.fillRect(121, 439, 718, 4);
    ctx.fillStyle = '#403c33';
    ctx.fillRect(148, 452, 190, 27);
    ctx.fillRect(366, 452, 190, 27);
    ctx.fillRect(584, 452, 190, 27);
    ctx.fillStyle = '#b18a5c';
    ctx.fillRect(232, 462, 22, 3);
    ctx.fillRect(450, 462, 22, 3);
    ctx.fillRect(668, 462, 22, 3);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(205, 215, 191, .58)';
    ctx.font = '9px monospace';
    ctx.fillText('MAIN LINE  /  03', 179, 222);
    ctx.fillText('REPAIR BENCH', 123, 414);
    ctx.restore();
  }

  function drawPump(pump) {
    ctx.save();
    ctx.translate(pump.x, pump.y);
    ctx.fillStyle = '#28312c';
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pump.flow > 0.02 ? '#78d7df' : '#9b8a68';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#78d7df';
    ctx.shadowBlur = pump.flow * 14;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#c9b17d';
    ctx.lineWidth = 5;
    ctx.rotate(pump.angle);
    for (let spoke = 0; spoke < 4; spoke += 1) {
      ctx.save();
      ctx.rotate(spoke * Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -26);
      ctx.stroke();
      ctx.fillStyle = '#d1bd8e';
      ctx.fillRect(-5, -31, 10, 7);
      ctx.restore();
    }
    ctx.fillStyle = '#d1bd8e';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pump.flow > 0.02 ? '#78d7df' : '#38433d';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.rotate(-pump.angle);
    ctx.fillStyle = '#d7dfca';
    ctx.font = '7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${pump.label} / ${pump.keys[0].toUpperCase()} ${pump.keys[1].toUpperCase()}`, 0, 51);
    ctx.restore();
    ctx.restore();
  }

  function drawPipeFlow(time) {
    const drawRoute = points => {
      ctx.beginPath();
      points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    pumps.forEach((pump, index) => {
      if (pump.flow <= 0.01) return;
      ctx.save();
      ctx.strokeStyle = `rgba(106, 225, 235, ${0.86 * pump.flow})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([12, 16]);
      ctx.lineDashOffset = -time * 0.045 - index * 7;
      drawRoute([[124, 177], [pump.x, 177], [pump.x, 278], [pump.x, 314], [pump.x, 350], [pump.x, 384], [pump.x + 45, 384]]);
      drawRoute([[pump.x, 177], [pump.x, 216], [pump.x + 10, 216]]);
      ctx.restore();
    });
  }

  function drawPlayer(time) {
    const flicker = player.invulnerable > 0 && Math.floor(time / 65) % 2 === 0;
    if (flicker) return;
    const x = player.x;
    const y = player.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(16, 20, 17, .45)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#25332d';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(-7, 18);
    ctx.moveTo(5, 8);
    ctx.lineTo(7, 18);
    ctx.stroke();
    ctx.fillStyle = '#252d29';
    ctx.fillRect(-12, 16, 9, 5);
    ctx.fillRect(3, 16, 9, 5);
    ctx.fillStyle = '#8eb36b';
    ctx.fillRect(-10, -5, 20, 17);
    ctx.fillStyle = '#c9d5a5';
    ctx.fillRect(-2, -4, 4, 15);
    ctx.strokeStyle = '#d0aa72';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-9, -1);
    ctx.lineTo(-15, 7);
    ctx.moveTo(9, -1);
    ctx.lineTo(15, 7);
    ctx.stroke();
    ctx.fillStyle = '#d0a47c';
    ctx.beginPath();
    ctx.arc(0, -13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e08b51';
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.quadraticCurveTo(-9, -25, 1, -24);
    ctx.quadraticCurveTo(10, -23, 10, -14);
    ctx.lineTo(7, -12);
    ctx.lineTo(-8, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0be74';
    ctx.fillRect(-12, -15, 24, 3);
    ctx.restore();
  }

  function drawObject(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rotation);
    if (item.type === 'water') {
      ctx.shadowColor = '#78d7df';
      ctx.shadowBlur = 16;
      drawDrop(0, 0, item.size, '#78d7df');
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(242, 255, 248, .78)';
      ctx.fillRect(-2, -item.size * 0.45, 2, 4);
    } else if (item.type === 'gear') {
      const teeth = 8;
      const outer = item.size;
      const inner = item.size * 0.72;
      ctx.fillStyle = '#6f6556';
      ctx.strokeStyle = '#e08b51';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i += 1) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / teeth;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#252d29';
      ctx.beginPath();
      ctx.arc(0, 0, item.size * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d1bd8e';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#86918b';
      ctx.fillRect(-3, -item.size * 0.35, 6, item.size * 1.35);
      ctx.fillStyle = '#c1a779';
      ctx.beginPath();
      ctx.moveTo(-item.size * 0.72, -item.size * 0.3);
      ctx.lineTo(-item.size * 0.38, -item.size * 0.82);
      ctx.lineTo(item.size * 0.38, -item.size * 0.82);
      ctx.lineTo(item.size * 0.72, -item.size * 0.3);
      ctx.lineTo(item.size * 0.38, item.size * 0.18);
      ctx.lineTo(-item.size * 0.38, item.size * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#665b49';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-item.size * 0.28, -item.size * 0.3);
      ctx.lineTo(item.size * 0.28, -item.size * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#d8c59d';
      ctx.fillRect(-1, item.size * 0.52, 2, 3);
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      if (particle.shape === 'score') {
        ctx.font = '600 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(particle.text, particle.x, particle.y);
      } else if (particle.shape === 'droplet') {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(242, 255, 248, .8)';
        ctx.fillRect(particle.x - 1, particle.y - particle.size * 0.45, 2, 3);
      } else {
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillRect(-particle.size, -1, particle.size * 2, 2);
      }
      ctx.restore();
    }
  }

  function updateParticles(delta) {
    for (const particle of particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += particle.gravity * delta;
      particle.rotation += particle.spin * delta;
      particle.life -= delta;
    }
    particles = particles.filter(particle => particle.life > 0);
  }

  function drawSteamVents(time) {
    for (const vent of steamVents) {
      const width = 56;
      const left = vent.x - width / 2;
      ctx.save();
      if (vent.warnTimer > 0) {
        const pulse = 0.28 + Math.abs(Math.sin(time * 0.015)) * 0.38;
        ctx.fillStyle = `rgba(240, 138, 93, ${pulse * 0.42})`;
        ctx.fillRect(left, H - 150, width, 150);
        ctx.strokeStyle = `rgba(240, 138, 93, ${pulse + 0.2})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(left, H - 150, width, 150);
        ctx.setLineDash([]);
        ctx.fillStyle = '#f6c989';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STEAM', vent.x, H - 156);
      } else if (vent.activeTimer > 0) {
        const intensity = Math.min(1, vent.activeTimer / 0.25);
        const grad = ctx.createLinearGradient(vent.x, H, vent.x, H - 220);
        grad.addColorStop(0, `rgba(255, 240, 220, ${0.9 * intensity})`);
        grad.addColorStop(0.45, `rgba(240, 138, 93, ${0.72 * intensity})`);
        grad.addColorStop(1, 'rgba(240, 138, 93, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(left, H - 220, width, 220);
        ctx.fillStyle = `rgba(255, 250, 240, ${0.8 * intensity})`;
        ctx.fillRect(vent.x - 10, H - 205, 20, 205);
      }
      ctx.fillStyle = '#38302a';
      ctx.fillRect(left - 4, H - 12, width + 8, 12);
      ctx.fillStyle = vent.activeTimer > 0 ? '#f08a5d' : '#b18a5c';
      for (let gx = left + 4; gx < left + width - 4; gx += 10) {
        ctx.fillRect(gx, H - 9, 5, 6);
      }
      ctx.restore();
    }
  }

  function drawFinalChallengeHud() {
    if (!isFinalChallenge || (state !== 'running' && state !== 'paused')) return;
    const phaseInfo = FC.getPhaseForElapsed(finalShiftElapsed);
    const activePumpCount = pumps.filter(pump => pump.flow >= 0.45).length;
    const overdrive = activePumpCount === pumps.length;
    const progress = Math.max(0, Math.min(1, 1 - levelRemaining / FC.FINAL_SHIFT_DURATION));

    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 21, .76)';
    ctx.fillRect(20, 14, 248, 28);
    ctx.strokeStyle = overdrive ? '#d7f47c' : 'rgba(240, 190, 116, .55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 14, 248, 28);
    ctx.fillStyle = '#f0be74';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`FINAL · PHASE ${phaseInfo.id}/3 — ${phaseInfo.name}`, 30, 31);

    // Progress bar along top center with breach marker at 50%
    const barX = 286;
    const barW = 388;
    const barY = 23;
    ctx.fillStyle = 'rgba(13, 21, 21, .72)';
    ctx.fillRect(barX, barY, barW, 8);
    ctx.fillStyle = overdrive ? '#d7f47c' : '#78d7df';
    ctx.fillRect(barX, barY, barW * progress, 8);
    ctx.fillStyle = finalBreachTriggered ? '#78d7df' : '#f08a5d';
    ctx.fillRect(barX + barW * 0.5 - 1, barY - 3, 2, 14);
    ctx.strokeStyle = 'rgba(215, 227, 216, .28)';
    ctx.strokeRect(barX, barY, barW, 8);

    ctx.fillStyle = 'rgba(13, 21, 21, .76)';
    ctx.fillRect(W - 196, 14, 176, 28);
    ctx.strokeStyle = overdrive ? '#d7f47c' : 'rgba(120, 215, 223, .45)';
    ctx.strokeRect(W - 196, 14, 176, 28);
    ctx.fillStyle = overdrive ? '#d7f47c' : '#78d7df';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(overdrive ? 'OVERDRIVE ×3 ACTIVE' : `PUMPS ACTIVE ${activePumpCount} / 3`, W - 108, 31);
    ctx.restore();
  }

  function render(time = 0) {
    ctx.save();
    if (screenShake > 0.01 && !settings.reducedMotion) {
      const mag = screenShake * 7;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    drawBackground(time);
    drawPipeFlow(time);
    pumps.forEach(drawPump);
    drawSteamVents(time);
    for (const item of objects) drawObject(item);
    drawParticles();
    drawPlayer(time);
    drawFinalChallengeHud();
    if (state === 'ready') {
      ctx.fillStyle = 'rgba(235, 223, 180, .78)';
      ctx.font = '10px monospace';
      ctx.fillText('BAY 03 / RESERVOIR', 28, 35);
      ctx.fillStyle = 'rgba(226, 238, 226, .7)';
      ctx.textAlign = 'right';
      ctx.fillText('SHIFT STARTS WHEN YOU DO', W - 28, 35);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  function spawnObject() {
    const intakePump = pumps[0];
    const phaseInfo = isFinalChallenge ? FC.getPhaseForElapsed(finalShiftElapsed) : null;
    const water = Math.random() < 0.27 + intakePump.flow * 0.28 + (pressureImpellerEnabled ? 0.08 : 0);
    const activePumps = pumps.filter(pump => pump.flow > 0.25);
    const sourcePump = water && activePumps.length
      ? activePumps[Math.floor(Math.random() * activePumps.length)]
      : null;
    const leakIndex = sourcePump ? pumps.indexOf(sourcePump) : Math.floor(Math.random() * leakPoints.length);
    const leakX = leakPoints[leakIndex];
    const isGear = !water && isFinalChallenge && Math.random() < phaseInfo.gearChance;
    objects.push({
      type: water ? 'water' : isGear ? 'gear' : 'bolt',
      x: water ? leakX + (Math.random() - 0.5) * 12 : 45 + Math.random() * (W - 90),
      y: water ? 230 : -28,
      size: water ? 9 : isGear ? 19 + Math.random() * 4 : 13 + Math.random() * 5,
      speed: (water ? 175 : isGear ? 150 : 205) + Math.min(elapsed * 2.6, 210) + Math.random() * 40,
      rotation: Math.random() * Math.PI * 2,
      spin: isGear ? (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4) : (Math.random() - 0.5) * 2.8
    });
  }

  function spawnSteamVent() {
    const phaseInfo = FC.getPhaseForElapsed(finalShiftElapsed);
    const count = phaseInfo.id >= 3 ? 2 : 1;
    const lanes = FC.FINAL_VENT_LANES.slice();
    for (let i = 0; i < count && lanes.length; i += 1) {
      const pick = Math.floor(Math.random() * lanes.length);
      const x = lanes.splice(pick, 1)[0];
      steamVents.push({ x, warnTimer: 1.45, activeTimer: 0.75 });
    }
    playSound('pump-filter');
  }

  function triggerEmergencyBreach() {
    if (!isFinalChallenge || state !== 'running') return;
    savedComboBeforeBreach = { count: comboCount, multiplier: comboMultiplier, remaining: comboRemaining };
    state = 'puzzling';
    screenMode = 'pipePuzzle';
    setStatus('BREACH PATCH');
    hideHint();
    pauseButton.disabled = true;
    pauseBadge.hidden = true;
    pipePuzzle.hidden = false;
    buildConfiguredPipePuzzle(FC.BREACH_PUZZLE_CONFIG, 'breach');
    displayedSecond = -1;
    updateLevelHud();
    playSound('hit');
  }

  function burst(x, y, color, count = 10, shape = 'spark') {
    const allowed = Math.max(0, Math.min(count, MAX_PARTICLES - particles.length));
    for (let index = 0; index < allowed; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 150;
      const life = 0.45 + Math.random() * 0.5;
      particles.push({
        x, y, color, shape,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (shape === 'droplet' ? 28 : 0),
        gravity: shape === 'droplet' ? 75 : 125,
        rotation: angle,
        spin: (Math.random() - 0.5) * 9,
        size: 2 + Math.random() * 2.5,
        life,
        maxLife: life
      });
    }
  }

  function showScorePopup(x, y, points) {
    particles.push({
      x, y: y - 16, color: '#e5ffff', shape: 'score', text: `+${points}`,
      vx: 0, vy: -32, gravity: 0, rotation: 0, spin: 0,
      size: 12, life: 0.8, maxLife: 0.8
    });
  }

  function update(delta) {
    elapsed += delta;
    levelRemaining -= delta;
    if (levelRemaining <= 0) {
      levelRemaining = 0;
      completeLevel();
      return;
    }
    if (isFinalChallenge) {
      finalShiftElapsed += delta;
      const phaseInfo = FC.getPhaseForElapsed(finalShiftElapsed);
      if (phaseInfo.id !== finalPhase) {
        finalPhase = phaseInfo.id;
        showHint(`PHASE ${finalPhase}/3 — ${phaseInfo.name}! Hazards intensify. Spin all 3 pumps for Overdrive ×3!`, 4.2);
        playSound('combo');
      }
      if (!finalBreachTriggered && levelRemaining <= FC.FINAL_BREACH_TRIGGER_REMAINING) {
        finalBreachTriggered = true;
        triggerEmergencyBreach();
        return;
      }
      ventClock += delta;
      if (ventClock >= phaseInfo.ventInterval) {
        ventClock = 0;
        spawnSteamVent();
      }
    }
    updateLevelHud();
    if (hintRemaining > 0) {
      hintRemaining = Math.max(0, hintRemaining - delta);
      if (hintRemaining === 0) gameHint.hidden = true;
    }
    if (comboRemaining > 0) {
      comboRemaining = Math.max(0, comboRemaining - delta);
      if (comboRemaining === 0) resetCombo();
    }
    spawnClock += delta;
    const baseSpawn = Math.max(0.34, 0.82 - elapsed * 0.006);
    const spawnEvery = isFinalChallenge
      ? Math.max(0.30, 0.72 * FC.getPhaseForElapsed(finalShiftElapsed).spawnScale)
      : baseSpawn;
    if (spawnClock >= spawnEvery) {
      spawnClock = 0;
      spawnObject();
    }

    const movingLeft = keys.has('ArrowLeft') || keys.has('a') || keys.has('A') || pointer.left;
    const movingRight = keys.has('ArrowRight') || keys.has('d') || keys.has('D') || pointer.right;
    for (const pump of pumps) {
      const reverse = keys.has(pump.keys[0]) || keys.has(pump.keys[0].toUpperCase());
      const forward = keys.has(pump.keys[1]) || keys.has(pump.keys[1].toUpperCase());
      const direction = (forward ? 1 : 0) - (reverse ? 1 : 0);
      pump.angle = (pump.angle + direction * 2.4 * delta) % (Math.PI * 2);
      const pumpActive = direction !== 0 || pump.dragging;
      pump.flow = Math.max(0, Math.min(1, pump.flow + (pumpActive ? 2.5 : -0.65) * delta));
    }
    player.x += ((movingRight ? 1 : 0) - (movingLeft ? 1 : 0)) * player.speed * delta;
    player.x = Math.max(25, Math.min(W - 25, player.x));
    player.invulnerable = Math.max(0, player.invulnerable - delta);

    const overdrive = isFinalChallenge && pumps.every(pump => pump.flow >= 0.45);
    if (overdrive) awardAchievement('overdrive-pro');
    const diffSpeed = difficultyConfig[settings.difficulty].speedScale;
    for (const item of objects) {
      const filterEffect = item.type === 'bolt'
        ? (1 - pumps[1].flow * 0.45) * diffSpeed
        : item.type === 'gear' ? (1 - pumps[1].flow * 0.35) * diffSpeed : 1;
      item.y += item.speed * filterEffect * delta;
      item.rotation += item.spin * delta;
      const hitDistance = item.size + player.radius * 0.72;
      if (Math.hypot(item.x - player.x, item.y - player.y) < hitDistance) {
        if (item.type === 'water') {
          const combo = registerComboAction();
          progressStats.totalDrops += 1;
          progressStats.bestCombo = Math.max(progressStats.bestCombo, combo.multiplier);
          if (isFinalChallenge) {
            finalDropsCaught += 1;
            finalPeakCombo = Math.max(finalPeakCombo, combo.multiplier);
          }
          const pumpMultiplier = overdrive ? 3 : pumps[2].flow >= 0.6 ? 2 : 1;
          const points = 100 * pumpMultiplier * combo.multiplier;
          score += points;
          scoreText.textContent = formatScore(score);
          awardAchievement('first-flow');
          if (combo.multiplier >= 2) awardAchievement('combo-crew');
          checkScoreAchievements();
          pulseScore();
          showScorePopup(item.x, item.y, points);
          burst(item.x, item.y, '#78d7df', 14, 'droplet');
          if (combo.tierUp) playSound('combo');
          const comboHint = combo.multiplier > 1 ? `Combo x${combo.multiplier}! Keep the chain going.` : 'Nice catch! Keep clear of the loose bolts.';
          showHint(overdrive ? `Overdrive ×3! ${comboHint}` : pumpMultiplier > 1 ? `Pressure bonus! ${comboHint}` : comboHint, 2.5);
          playSound('collect');
          item.remove = true;
        } else if (player.invulnerable <= 0) {
          screenShake = 1;
          playSound('hit');
          hideHint();
          endRun();
          burst(player.x, player.y, '#e08b51', 24);
          return;
        }
      }
      if (item.y > H + 30) item.remove = true;
    }
    objects = objects.filter(item => !item.remove);

    for (const vent of steamVents) {
      if (vent.warnTimer > 0) {
        vent.warnTimer = Math.max(0, vent.warnTimer - delta);
      } else {
        vent.activeTimer -= delta;
        if (vent.activeTimer > 0 && player.invulnerable <= 0 && Math.abs(player.x - vent.x) < 28 + player.radius * 0.6) {
          screenShake = 1;
          playSound('hit');
          hideHint();
          endRun();
          burst(player.x, player.y, '#f08a5d', 26);
          return;
        }
      }
    }
    steamVents = steamVents.filter(vent => vent.warnTimer > 0 || vent.activeTimer > 0);

    updateParticles(delta);
  }

  function expirePipeRoute() {
    if (state !== 'puzzling') return;
    routeRemaining = 0;
    state = 'puzzleFailed';
    setStatus('ROUTE EXPIRED');
    hideHint();
    pipeFeedback.textContent = 'Time ran out. Retry the route for a fresh timer.';
    pipeButtons.forEach(button => {
      if (button) button.disabled = true;
    });
    pipeReset.textContent = 'TRY AGAIN';
    pipeReset.disabled = false;
    updateLevelHud();
    playSound('hit');
  }

  function updatePipeTimer(delta) {
    routeElapsed += delta;
    let barrierChanged = false;
    if (pipeBarriers.length) {
      for (const barrier of pipeBarriers) {
        const nextOpen = FC.isBarrierOpenAt(barrier, routeElapsed);
        if (nextOpen !== barrier.open) {
          barrier.open = nextOpen;
          barrierChanged = true;
        }
      }
    } else if (pipeBarrier) {
      const barrierWasOpen = pipeBarrier.open;
      pipeBarrier.open = routeElapsed % pipeBarrierPeriod < pipeBarrierOpenDuration;
      barrierChanged = pipeBarrier.open !== barrierWasOpen;
    }
    routeRemaining = Math.max(0, routeRemaining - delta);
    if (routeRemaining <= 0.001) {
      expirePipeRoute();
      return;
    }
    if (barrierChanged) {
      updatePipePuzzle();
      if (state !== 'puzzling') return;
    }
    updateLevelHud();
  }

  function frame(time) {
    const delta = Math.min((time - (lastTime || time)) / 1000, 0.04);
    lastTime = time;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - delta * 2.8);
    if (toastRemaining > 0) {
      toastRemaining = Math.max(0, toastRemaining - delta);
      if (toastRemaining === 0) achievementToast.hidden = true;
    }
    if (state === 'puzzling') updatePipeTimer(delta);
    else if (state === 'running') update(delta);
    else if (state === 'over') updateParticles(delta);
    render(time);
    requestAnimationFrame(frame);
  }

  function beginLevel(level, resetScore = false) {
    resetCombo();
    if (resetScore) {
      score = 0;
      scoreText.textContent = formatScore(score);
    }
    currentLevel = level;
    isFinalChallenge = level >= FC.FINAL_LEVEL;
    finalBreachTriggered = false;
    finalShiftElapsed = 0;
    finalPhase = 1;
    finalDropsCaught = 0;
    finalPeakCombo = 1;
    finalBreachBonus = 0;
    savedComboBeforeBreach = null;
    steamVents = [];
    ventClock = 0;
    elapsed = isFinalChallenge ? 0 : (level - 1) * levelDuration;
    levelRemaining = isFinalChallenge ? FC.FINAL_SHIFT_DURATION : levelDuration;
    const diffOffset = difficultyConfig[settings.difficulty].routeOffset;
    routeRemaining = Math.max(20, (isFinalChallenge ? FC.FINAL_ROUTE_DURATION : routeDuration) + diffOffset);
    state = 'puzzling';
    displayedSecond = -1;
    updateLevelHud();
    spawnClock = 0;
    objects = [];
    particles = [];
    player.x = W / 2;
    player.invulnerable = 0;
    pumps.forEach(pump => {
      pump.flow = 0;
      pump.dragging = false;
    });
    pressureImpellerEnabled = false;
    screenMode = 'pipePuzzle';
    setStatus('ROUTING');
    hideHint();
    victoryStats.hidden = true;
    settingsPanel.hidden = true;
    screen.classList.add('is-hidden');
    screen.classList.remove('is-instructions', 'is-records', 'is-settings');
    recordsPanel.hidden = true;
    pauseBadge.hidden = true;
    pauseButton.disabled = true;
    pipePuzzle.hidden = false;
    if (isFinalChallenge) {
      buildConfiguredPipePuzzle(FC.MASTER_PUZZLE_CONFIG, 'final');
    } else {
      buildPipePuzzle();
    }
  }

  function beginFinalChallenge() {
    currentRunId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    beginLevel(FC.FINAL_LEVEL, true);
  }

  function completePipePuzzle() {
    if (state !== 'puzzling') return;
    const wasBreach = puzzleMode === 'breach';
    const connectedRoute = tracePipeRoute();
    pressureImpellerEnabled = pipeTiles.some((tile, index) => tile && tile.type === 'impeller' && connectedRoute.has(index));
    const baseRouteBonus = Math.ceil(routeRemaining) * routeBonusPerSecond;
    const routeBonus = (pressureImpellerEnabled ? Math.floor(baseRouteBonus * 1.5) : baseRouteBonus)
      + (wasBreach ? FC.FINAL_BREACH_BONUS : 0);
    if (wasBreach) {
      finalBreachBonus = routeBonus;
      awardAchievement('breach-hero');
    }
    score += routeBonus;
    scoreText.textContent = formatScore(score);
    if (routeRemaining >= 25) awardAchievement('quick-fitter');
    if (currentLevel >= 7) awardAchievement('pipe-master');
    checkScoreAchievements();
    pulseScore();
    showScorePopup(W / 2, H / 2, routeBonus);
    burst(W / 2, H / 2, wasBreach ? '#78d7df' : '#d7f47c', wasBreach ? 24 : 18);
    state = 'running';
    screenMode = 'playing';
    puzzleMode = 'standard';
    pipePuzzle.hidden = true;
    pipePuzzle.classList.remove('is-final', 'is-emergency');
    pipeGrid.classList.remove('is-final');
    setStatus('IN FLIGHT');
    displayedSecond = -1;
    updateLevelHud();
    pauseButton.disabled = false;
    pauseButton.setAttribute('aria-label', 'Pause game');
    if (wasBreach) {
      objects = [];
      steamVents = [];
      player.invulnerable = 2.2;
      if (savedComboBeforeBreach && savedComboBeforeBreach.count > 0) {
        comboCount = savedComboBeforeBreach.count;
        comboMultiplier = savedComboBeforeBreach.multiplier;
        comboRemaining = 5.5;
        updateComboHud();
      }
      savedComboBeforeBreach = null;
      const combo = registerComboAction();
      finalPeakCombo = Math.max(finalPeakCombo, combo.multiplier);
      showHint(`Breach sealed! +${routeBonus} bonus. Hazards cleared — push to the finish!`, 4.5);
    } else {
      registerComboAction();
      const impellerHint = pressureImpellerEnabled ? ' Impeller pressure is boosting water flow.' : '';
      const finalHint = isFinalChallenge ? ' Watch for gears & steam vents; all 3 pumps trigger Overdrive ×3!' : ' Intake Q/E boosts drops; Filter R/F slows bolts.';
      showHint(`Fast route! +${routeBonus} bonus points.${impellerHint}${finalHint}`, 5);
    }
    playSound('clear');
  }

  function beginRun() {
    progressStats.totalRuns += 1;
    saveProgress();
    currentRunId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    beginLevel(highestUnlockedLevel, true);
  }

  function computeVictoryGrade(finalScore, isFinal) {
    if (isFinal) {
      if (finalScore >= 4500) return 'S';
      if (finalScore >= 3000) return 'A';
      if (finalScore >= 1800) return 'B';
      return 'C';
    }
    if (finalScore >= 2500) return 'S';
    if (finalScore >= 1400) return 'A';
    if (finalScore >= 700) return 'B';
    return 'C';
  }

  function restartCurrentLevel() {
    if (!currentRunId || state === 'over' || state === 'levelComplete' || state === 'finalComplete') {
      currentRunId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    pauseBadge.hidden = true;
    beginLevel(currentLevel, true);
  }

  function completeLevel() {
    if (state !== 'running') return;
    if (currentLevel >= 3) awardAchievement('pipe-veteran');
    if (isFinalChallenge) awardAchievement('final-engineer');
    progressStats.totalClears += 1;
    saveProgress();
    saveLeaderboardEntry();
    updateLevelHud();
    hideHint();
    playSound('clear');
    steamVents = [];
    highestUnlockedLevel = Math.min(FC.FINAL_LEVEL, Math.max(highestUnlockedLevel, currentLevel + 1));
    safeStorageSet(unlockedLevelKey, String(highestUnlockedLevel));
    if (score > best) {
      best = score;
      safeStorageSet(storageKey, String(best));
      bestText.textContent = formatScore(best);
    }
    updateSettingsUI();
    victoryGrade.textContent = computeVictoryGrade(score, isFinalChallenge);
    victoryScore.textContent = formatScore(score);
    victoryCombo.textContent = `×${Math.max(comboMultiplier, finalPeakCombo)}`;
    victoryDrops.textContent = String(isFinalChallenge ? finalDropsCaught : progressStats.totalDrops);
    victoryBreach.textContent = `+${isFinalChallenge ? finalBreachBonus : 0}`;
    victoryStats.hidden = false;
    settingsPanel.hidden = true;
    pauseButton.disabled = true;
    pipePuzzle.hidden = true;
    pipePuzzle.classList.remove('is-final', 'is-emergency');
    pipeGrid.classList.remove('is-final');
    instructionsPanel.hidden = true;
    recordsPanel.hidden = true;
    screen.classList.remove('is-records', 'is-instructions', 'is-settings', 'is-hidden');
    pauseBadge.hidden = true;
    if (isFinalChallenge) {
      state = 'finalComplete';
      screenMode = 'finalComplete';
      setStatus('SHIFT SAVED');
      screenKicker.textContent = 'FINAL CHALLENGE COMPLETE';
      screenTitle.innerHTML = 'WORKSHOP<br><em>SAVED.</em>';
      screenCopy.innerHTML = `Score ${formatScore(score)} · Peak combo ×${finalPeakCombo} · ${finalDropsCaught} drops saved.<br>Breach patch bonus: +${finalBreachBonus}.`;
      startButton.querySelector('span:first-child').textContent = 'PLAY FINAL AGAIN';
      menuOptions.hidden = false;
      return;
    }
    state = 'levelComplete';
    screenMode = 'levelComplete';
    setStatus('LEVEL CLEAR');
    screenKicker.textContent = `LEVEL ${formatLevel(currentLevel)} COMPLETE`;
    screenTitle.innerHTML = 'LEVEL<br><em>CLEAR.</em>';
    screenCopy.innerHTML = currentLevel + 1 === FC.FINAL_LEVEL
      ? `You saved ${formatScore(score)} points.<br>Final Challenge (Level ${formatLevel(FC.FINAL_LEVEL)}) is unlocked!`
      : `You saved ${formatScore(score)} points.<br>Level ${formatLevel(currentLevel + 1)} is now unlocked.`;
    startButton.querySelector('span:first-child').textContent = currentLevel + 1 === FC.FINAL_LEVEL
      ? 'ENTER FINAL CHALLENGE'
      : `PLAY LEVEL ${formatLevel(currentLevel + 1)}`;
    menuOptions.hidden = true;
  }

  function endRun() {
    if (state !== 'running') return;
    saveLeaderboardEntry();
    state = 'over';
    screenMode = 'gameover';
    setStatus('SHIFT ENDED');
    hideHint();
    resetCombo();
    pipePuzzle.hidden = true;
    pauseButton.disabled = true;
    if (score > best) {
      best = score;
      localStorage.setItem(storageKey, String(best));
      bestText.textContent = formatScore(best);
    }
    screenKicker.textContent = 'SHIFT COMPLETE';
    screenTitle.innerHTML = 'SHIFT<br><em>OVER.</em>';
    screenCopy.innerHTML = isFinalChallenge
      ? `Final Challenge ended on Phase ${finalPhase}/3.<br>You saved ${formatScore(score)} points (${finalDropsCaught} drops).`
      : `Shift ended on level ${formatLevel(currentLevel)}.<br>You saved ${formatScore(score)} points.`;
    startButton.querySelector('span:first-child').textContent = isFinalChallenge ? 'RETRY FINAL' : 'RUN IT BACK';
    menuOptions.hidden = !isFinalChallenge;
    instructionsPanel.hidden = true;
    recordsPanel.hidden = true;
    screen.classList.remove('is-records');
    screen.classList.remove('is-instructions');
    screen.classList.remove('is-hidden');
    pauseBadge.hidden = true;
  }

  function showMainMenu() {
    state = 'ready';
    screenMode = 'menu';
    puzzleMode = 'standard';
    isFinalChallenge = false;
    steamVents = [];
    resetConfirmArmed = false;
    hideHint();
    pauseBadge.hidden = true;
    pauseButton.disabled = true;
    pipePuzzle.hidden = true;
    pipePuzzle.classList.remove('is-final', 'is-emergency');
    pipeGrid.classList.remove('is-final');
    recordsPanel.hidden = true;
    settingsPanel.hidden = true;
    victoryStats.hidden = true;
    screen.classList.remove('is-records', 'is-instructions', 'is-settings');
    setStatus('READY');
    updateLevelHud();
    screenKicker.textContent = 'WORKSHOP SESSION / 01';
    screenTitle.innerHTML = 'NIGHT<br><em>SHIFT.</em>';
    screenCopy.innerHTML = `Clock's out. The workshop isn't.<br>Level ${formatLevel(highestUnlockedLevel)} is unlocked.`;
    startButton.querySelector('span:first-child').textContent = 'START GAME';
    menuOptions.hidden = false;
    instructionsPanel.hidden = true;
    screen.classList.remove('is-hidden');
  }

  function showSettings() {
    state = 'ready';
    screenMode = 'settings';
    resetConfirmArmed = false;
    recordsPanel.hidden = true;
    victoryStats.hidden = true;
    instructionsPanel.hidden = true;
    settingsPanel.hidden = false;
    screen.classList.remove('is-instructions', 'is-records', 'is-hidden');
    screen.classList.add('is-settings');
    screenKicker.textContent = 'PREFERENCES / LOCAL';
    screenTitle.innerHTML = '<em>SETTINGS.</em>';
    screenCopy.textContent = 'Adjust workshop audio, motion, difficulty, and saved progress.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    updateSettingsUI();
  }

  function resetAllProgress() {
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      updateSettingsUI();
      return;
    }
    resetConfirmArmed = false;
    best = 0;
    highestUnlockedLevel = 1;
    currentLevel = 1;
    unlockedAchievements.clear();
    leaderboardEntries = [];
    progressStats = { totalRuns: 0, totalClears: 0, totalDrops: 0, bestCombo: 1 };
    [storageKey, unlockedLevelKey, achievementsKey, leaderboardKey, progressKey].forEach(key => {
      try { localStorage.removeItem(key); } catch {}
    });
    bestText.textContent = formatScore(0);
    updateLevelHud();
    renderRecords();
    updateSettingsUI();
  }

  function showInstructions() {
    screenMode = 'instructions';
    recordsPanel.hidden = true;
    screen.classList.remove('is-records');
    screen.classList.add('is-instructions');
    screenKicker.textContent = 'SHOP NOTES / BAY 03';
    screenTitle.innerHTML = 'MIND<br><em>THE PIPES.</em>';
    screenCopy.textContent = 'Keep the workbench clear and your boots dry.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    instructionsPanel.hidden = false;
  }

  function showRecords() {
    state = 'ready';
    screenMode = 'records';
    screen.classList.remove('is-instructions');
    screen.classList.add('is-records');
    screenKicker.textContent = 'WORKSHOP ARCHIVE / LOCAL';
    screenTitle.innerHTML = '<em>RECORDS.</em>';
    screenCopy.textContent = 'Badges earned and top scores on this device.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    instructionsPanel.hidden = true;
    recordsPanel.hidden = false;
    screen.classList.remove('is-hidden');
    renderRecords();
  }

  function showExitMessage() {
    screenMode = 'exit';
    recordsPanel.hidden = true;
    screen.classList.remove('is-records', 'is-instructions');
    screenKicker.textContent = 'TRANSMISSION COMPLETE';
    screenTitle.innerHTML = 'FLY<br><em>WELL.</em>';
    screenCopy.textContent = 'You can close this tab to leave the game.';
    startButton.querySelector('span:first-child').textContent = 'BACK TO MENU';
    menuOptions.hidden = true;
    instructionsPanel.hidden = true;
  }

  function handlePrimaryAction() {
    if (screenMode === 'pipePuzzle') return;
    if (screenMode === 'finalComplete') {
      beginFinalChallenge();
      return;
    }
    if (screenMode === 'gameover' && isFinalChallenge) {
      beginFinalChallenge();
      return;
    }
    if (screenMode === 'levelComplete') {
      beginLevel(currentLevel + 1);
      return;
    }
    if (screenMode === 'instructions' || screenMode === 'exit' || screenMode === 'records' || screenMode === 'settings') {
      showMainMenu();
      return;
    }
    beginRun();
  }

  function togglePause() {
    if (state === 'running') {
      state = 'paused';
      setStatus('ON HOLD');
      hideHint();
      pauseBadge.hidden = false;
      pauseButton.setAttribute('aria-label', 'Resume game');
    } else if (state === 'paused') {
      state = 'running';
      setStatus('IN FLIGHT');
      showHint('Back to it: collect water and watch for loose bolts.', 2.5);
      pauseBadge.hidden = true;
      pauseButton.setAttribute('aria-label', 'Pause game');
    }
  }

  startButton.addEventListener('click', handlePrimaryAction);
  instructionsButton.addEventListener('click', showInstructions);
  recordsButton.addEventListener('click', showRecords);
  finalButton.addEventListener('click', beginFinalChallenge);
  settingsButton.addEventListener('click', showSettings);
  settingSound.addEventListener('click', toggleSound);
  settingMotion.addEventListener('click', () => {
    settings.reducedMotion = !settings.reducedMotion;
    saveSettings();
    applyMotionSetting();
    updateSettingsUI();
  });
  settingDifficulty.addEventListener('click', () => {
    const nextIdx = (difficultyOrder.indexOf(settings.difficulty) + 1) % difficultyOrder.length;
    settings.difficulty = difficultyOrder[nextIdx];
    saveSettings();
    updateSettingsUI();
  });
  settingReset.addEventListener('click', resetAllProgress);
  exitButton.addEventListener('click', showExitMessage);
  soundButton.addEventListener('click', toggleSound);
  pipeReset.addEventListener('click', resetPipePuzzle);
  restartButton.addEventListener('click', restartCurrentLevel);
  pauseButton.addEventListener('click', togglePause);
  window.addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    const controlledPump = pumps.find(pump => pump.keys.includes(event.key.toLowerCase()));
    if (state === 'running' && !event.repeat && controlledPump) playSound(controlledPump.sound);
    if (event.key === 'Escape' || event.key.toLowerCase() === 'p') togglePause();
    if (event.key === ' ' && state !== 'running' && state !== 'paused') handlePrimaryAction();
  });
  window.addEventListener('keyup', event => keys.delete(event.key));
  window.addEventListener('blur', () => {
    keys.clear();
    pointer.left = false;
    pointer.right = false;
    pumps.forEach(pump => { pump.dragging = false; });
    if (state === 'running') togglePause();
  });

  function getCanvasPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * W / bounds.width,
      y: (event.clientY - bounds.top) * H / bounds.height
    };
  }

  canvas.addEventListener('pointerdown', event => {
    if (state !== 'running') return;
    const point = getCanvasPoint(event);
    const selectedPump = pumps.find(pump => Math.hypot(point.x - pump.x, point.y - pump.y) <= pump.radius + 10);
    if (!selectedPump) return;
    event.preventDefault();
    selectedPump.dragging = true;
    selectedPump.lastPointerAngle = Math.atan2(point.y - selectedPump.y, point.x - selectedPump.x);
    canvas.setPointerCapture(event.pointerId);
    playSound(selectedPump.sound);
  });
  canvas.addEventListener('pointermove', event => {
    const selectedPump = pumps.find(pump => pump.dragging);
    if (!selectedPump) return;
    const point = getCanvasPoint(event);
    const pointerAngle = Math.atan2(point.y - selectedPump.y, point.x - selectedPump.x);
    const angleDelta = Math.atan2(
      Math.sin(pointerAngle - selectedPump.lastPointerAngle),
      Math.cos(pointerAngle - selectedPump.lastPointerAngle)
    );
    selectedPump.angle += angleDelta;
    selectedPump.flow = Math.min(1, selectedPump.flow + Math.abs(angleDelta) * 0.55);
    selectedPump.lastPointerAngle = pointerAngle;
  });
  const stopPumpDrag = () => { pumps.forEach(pump => { pump.dragging = false; }); };
  canvas.addEventListener('pointerup', stopPumpDrag);
  canvas.addEventListener('pointercancel', stopPumpDrag);
  canvas.addEventListener('lostpointercapture', stopPumpDrag);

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