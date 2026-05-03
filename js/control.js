(function () {
  const Store = window.Store;

  const els = {
    homeName: document.getElementById('homeName'),
    homeColor: document.getElementById('homeColor'),
    homeScore: document.getElementById('homeScore'),
    awayName: document.getElementById('awayName'),
    awayColor: document.getElementById('awayColor'),
    awayScore: document.getElementById('awayScore'),
    competition: document.getElementById('competition'),
    clockDisplay: document.getElementById('clockDisplay'),
    btnReset: document.getElementById('btnReset'),
    btnSwap: document.getElementById('btnSwap'),
    btnClockStart: document.getElementById('btnClockStart'),
    btnClockPause: document.getElementById('btnClockPause'),
    btnClockReset: document.getElementById('btnClockReset'),
    periodButtons: document.querySelectorAll('[data-period]'),
    setClockButtons: document.querySelectorAll('[data-set-clock]'),
    scoreButtons: document.querySelectorAll('[data-action]'),
  };

  function formatClock(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function syncFromState(state) {
    if (document.activeElement !== els.homeName) els.homeName.value = state.home.name;
    if (document.activeElement !== els.awayName) els.awayName.value = state.away.name;
    if (document.activeElement !== els.competition) els.competition.value = state.competition || '';
    els.homeColor.value = state.home.color;
    els.awayColor.value = state.away.color;
    els.homeScore.textContent = state.home.score;
    els.awayScore.textContent = state.away.score;

    document.querySelector('.team-card[data-side="home"]').style.setProperty('--accent', state.home.color);
    document.querySelector('.team-card[data-side="away"]').style.setProperty('--accent', state.away.color);

    els.periodButtons.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.period === state.period);
    });
  }

  Store.subscribe(syncFromState);

  els.scoreButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const side = btn.dataset.side;
      if (btn.dataset.action === 'add') Store.addGoal(side);
      else Store.subGoal(side);
    });
  });

  els.homeName.addEventListener('input', () => {
    const v = els.homeName.value.toUpperCase();
    Store.setTeam('home', { name: v, initial: (v[0] || '?').toUpperCase() });
  });
  els.awayName.addEventListener('input', () => {
    const v = els.awayName.value.toUpperCase();
    Store.setTeam('away', { name: v, initial: (v[0] || '?').toUpperCase() });
  });
  els.homeColor.addEventListener('input', () => Store.setTeam('home', { color: els.homeColor.value }));
  els.awayColor.addEventListener('input', () => Store.setTeam('away', { color: els.awayColor.value }));

  els.competition.addEventListener('input', () => Store.set({ competition: els.competition.value.toUpperCase() }));

  els.periodButtons.forEach((btn) => {
    btn.addEventListener('click', () => Store.set({ period: btn.dataset.period }));
  });

  els.btnReset.addEventListener('click', () => {
    if (confirm('¿Resetear todo el marcador?')) Store.reset();
  });
  els.btnSwap.addEventListener('click', () => Store.swapTeams());

  els.btnClockStart.addEventListener('click', () => Store.startClock());
  els.btnClockPause.addEventListener('click', () => Store.pauseClock());
  els.btnClockReset.addEventListener('click', () => Store.resetClock());

  els.setClockButtons.forEach((btn) => {
    btn.addEventListener('click', () => Store.setClockMinutes(parseInt(btn.dataset.setClock, 10)));
  });

  function tickClock() {
    els.clockDisplay.textContent = formatClock(Store.currentClockMs());
  }
  setInterval(tickClock, 250);
  tickClock();

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'q') Store.addGoal('home');
    else if (k === 'a') Store.subGoal('home');
    else if (k === 'p') Store.addGoal('away');
    else if (k === 'l') Store.subGoal('away');
    else if (k === ' ') {
      e.preventDefault();
      const s = Store.get();
      s.clock.running ? Store.pauseClock() : Store.startClock();
    } else if (k === 'r') Store.resetClock();
  });
})();
