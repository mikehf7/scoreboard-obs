(function () {
  const STORAGE_KEY = 'scoreboard:v1';
  const CHANNEL_NAME = 'scoreboard';

  const defaultState = {
    home: { name: 'TIGRES', score: 0, color: '#FFCC00', initial: 'T' },
    away: { name: 'CHIVAS', score: 0, color: '#C8102E', initial: 'C' },
    competition: 'LIGA MX',
    period: '1T',
    clock: { running: false, startedAt: null, accumulatedMs: 0 },
    lastEvent: null,
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  const channel = ('BroadcastChannel' in window) ? new BroadcastChannel(CHANNEL_NAME) : null;
  const listeners = new Set();

  let state = load();

  function notify(reason) {
    listeners.forEach((fn) => fn(state, reason));
  }

  function broadcast(reason) {
    save(state);
    if (channel) channel.postMessage({ type: 'state', state, reason });
    notify(reason);
  }

  if (channel) {
    channel.onmessage = (e) => {
      if (e.data?.type === 'state') {
        state = e.data.state;
        notify(e.data.reason);
      }
    };
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        notify('storage');
      } catch {}
    }
  });

  const Store = {
    get: () => state,
    subscribe(fn) { listeners.add(fn); fn(state, 'init'); return () => listeners.delete(fn); },
    set(patch, reason = 'set') {
      state = { ...state, ...patch };
      broadcast(reason);
    },
    setTeam(side, patch, reason = 'team') {
      state[side] = { ...state[side], ...patch };
      state = { ...state };
      broadcast(reason);
    },
    addGoal(side) {
      state[side].score += 1;
      state.lastEvent = { type: 'goal', side, at: Date.now() };
      state = { ...state };
      broadcast('goal');
    },
    subGoal(side) {
      state[side].score = Math.max(0, state[side].score - 1);
      state = { ...state };
      broadcast('goal-sub');
    },
    setScore(side, value) {
      state[side].score = Math.max(0, parseInt(value, 10) || 0);
      state = { ...state };
      broadcast('score-set');
    },
    swapTeams() {
      const h = state.home; state.home = state.away; state.away = h;
      state = { ...state };
      broadcast('swap');
    },
    reset() {
      state = structuredClone(defaultState);
      broadcast('reset');
    },
    startClock() {
      const now = Date.now();
      state.clock = { running: true, startedAt: now, accumulatedMs: state.clock.accumulatedMs };
      state = { ...state };
      broadcast('clock-start');
    },
    pauseClock() {
      const now = Date.now();
      const elapsed = state.clock.running && state.clock.startedAt
        ? now - state.clock.startedAt
        : 0;
      state.clock = {
        running: false,
        startedAt: null,
        accumulatedMs: state.clock.accumulatedMs + elapsed,
      };
      state = { ...state };
      broadcast('clock-pause');
    },
    resetClock() {
      state.clock = { running: false, startedAt: null, accumulatedMs: 0 };
      state = { ...state };
      broadcast('clock-reset');
    },
    setClockMinutes(minutes) {
      state.clock = { running: false, startedAt: null, accumulatedMs: Math.max(0, minutes) * 60_000 };
      state = { ...state };
      broadcast('clock-set');
    },
    currentClockMs() {
      const base = state.clock.accumulatedMs;
      if (state.clock.running && state.clock.startedAt) {
        return base + (Date.now() - state.clock.startedAt);
      }
      return base;
    },
  };

  window.Store = Store;
})();
