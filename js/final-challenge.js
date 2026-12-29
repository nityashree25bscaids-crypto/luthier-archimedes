(() => {
  const FINAL_LEVEL = 8;
  const FINAL_SHIFT_DURATION = 75;
  const FINAL_ROUTE_DURATION = 65;
  const FINAL_BREACH_TRIGGER_REMAINING = 37.5;
  const FINAL_BREACH_DURATION = 30;
  const FINAL_BREACH_BONUS = 500;
  const FINAL_VENT_LANES = [190, 480, 770];

  const FINAL_PHASES = [
    { id: 1, name: 'MAIN LINE', startElapsed: 0, spawnScale: 1.0, gearChance: 0.16, ventInterval: 8.0 },
    { id: 2, name: 'SURGE', startElapsed: 25, spawnScale: 0.86, gearChance: 0.22, ventInterval: 6.2 },
    { id: 3, name: 'OVERLOAD', startElapsed: 50, spawnScale: 0.72, gearChance: 0.28, ventInterval: 4.8 }
  ];

  // 4x4 Master Grid (16 cells, indices 0..15)
  // Verified main path passes through EVERY puzzle mechanic, crossing the isolated crossover twice:
  // 0(IN) -> 1(VALVE ->) -> 2(ELBOW, tension) -> 6(CROSSOVER N->S) -> 10(TEE) -> 9(LEAK) -> 5(IMPELLER)
  // -> 6(CROSSOVER W->E) -> 7(ELBOW, tension) -> 11(STRAIGHT) -> 15(OUT)
  const MASTER_PUZZLE_CONFIG = {
    gridSize: 4,
    routeDuration: FINAL_ROUTE_DURATION,
    turnLimit: 32,
    sourceIndex: 0,
    drainIndex: 15,
    obstacles: [3, 4, 12],
    barriers: [
      { fromIndex: 1, direction: 'e', period: 6, openStart: 0.0, openEnd: 3.8, open: true },
      { fromIndex: 11, direction: 's', period: 6, openStart: 1.6, openEnd: 5.4, open: false }
    ],
    tiles: [
      { index: 0, ports: ['w', 'e'], type: 'straight', scramble: 1 },
      { index: 1, ports: ['w', 'e'], type: 'valve', flowDirection: 'e', scramble: 1 },
      { index: 2, ports: ['w', 's'], type: 'elbow', tensioned: true, scramble: 2 },
      { index: 5, ports: ['s', 'e'], type: 'impeller', scramble: 1 },
      { index: 6, ports: ['n', 'e', 's', 'w'], type: 'crossover', scramble: 0 },
      { index: 7, ports: ['w', 's'], type: 'elbow', tensioned: true, scramble: 2 },
      { index: 8, ports: ['n'], type: 'cap', isDecoy: true, scramble: 2 },
      { index: 9, ports: ['e', 'n'], type: 'leak', leaking: true, scramble: 1 },
      { index: 10, ports: ['n', 'w', 's'], type: 'tee', tensioned: true, scramble: 2 },
      { index: 11, ports: ['n', 's'], type: 'straight', scramble: 1 },
      { index: 13, ports: ['n', 'e'], type: 'elbow', isDecoy: true, scramble: 2 },
      { index: 14, ports: ['n'], type: 'cap', isDecoy: true, scramble: 3 },
      { index: 15, ports: ['n', 'e'], type: 'elbow', scramble: 1 }
    ]
  };

  // 3x3 Mid-Shift Emergency Breach Patch (indices 0..8)
  // Path: 0(IN) -> 1(VALVE ->) -> 2(ELBOW, tension) ->[barrier]-> 5(ELBOW) -> 4(LEAK) -> 7(IMPELLER) -> 8(OUT)
  const BREACH_PUZZLE_CONFIG = {
    gridSize: 3,
    routeDuration: FINAL_BREACH_DURATION,
    turnLimit: 22,
    sourceIndex: 0,
    drainIndex: 8,
    obstacles: [3],
    barriers: [
      { fromIndex: 2, direction: 's', period: 5, openStart: 0.0, openEnd: 3.0, open: true }
    ],
    tiles: [
      { index: 0, ports: ['w', 'e'], type: 'straight', scramble: 1 },
      { index: 1, ports: ['w', 'e'], type: 'valve', flowDirection: 'e', scramble: 1 },
      { index: 2, ports: ['w', 's'], type: 'elbow', tensioned: true, scramble: 2 },
      { index: 4, ports: ['e', 's'], type: 'leak', leaking: true, scramble: 1 },
      { index: 5, ports: ['n', 'w'], type: 'elbow', scramble: 2 },
      { index: 6, ports: ['n'], type: 'cap', isDecoy: true, scramble: 2 },
      { index: 7, ports: ['n', 'e'], type: 'impeller', scramble: 1 },
      { index: 8, ports: ['w', 'e'], type: 'straight', scramble: 1 }
    ]
  };

  function isBarrierOpenAt(barrier, elapsed) {
    const phase = ((elapsed % barrier.period) + barrier.period) % barrier.period;
    return phase >= barrier.openStart && phase < barrier.openEnd;
  }

  function getPhaseForElapsed(shiftElapsed) {
    let active = FINAL_PHASES[0];
    for (const phase of FINAL_PHASES) {
      if (shiftElapsed >= phase.startElapsed) active = phase;
    }
    return active;
  }

  function cloneBarriers(barriers) {
    return barriers.map(barrier => ({ ...barrier }));
  }

  window.FinalChallenge = {
    FINAL_LEVEL,
    FINAL_SHIFT_DURATION,
    FINAL_ROUTE_DURATION,
    FINAL_BREACH_TRIGGER_REMAINING,
    FINAL_BREACH_DURATION,
    FINAL_BREACH_BONUS,
    FINAL_VENT_LANES,
    FINAL_PHASES,
    MASTER_PUZZLE_CONFIG,
    BREACH_PUZZLE_CONFIG,
    isBarrierOpenAt,
    getPhaseForElapsed,
    cloneBarriers
  };
})();
