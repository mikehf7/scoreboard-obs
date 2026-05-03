(function () {
  const els = {
    homeName: document.getElementById('homeName'),
    homeScore: document.getElementById('homeScore'),
    homeInitial: document.getElementById('homeInitial'),
    awayName: document.getElementById('awayName'),
    awayScore: document.getElementById('awayScore'),
    awayInitial: document.getElementById('awayInitial'),
    competition: document.getElementById('competition'),
    period: document.getElementById('period'),
    clock: document.getElementById('clock'),
    goalBurst: document.getElementById('goalBurst'),
    goalBurstTeam: document.getElementById('goalBurstTeam'),
    scoreboard: document.getElementById('scoreboard'),
  };

  let lastEventAt = 0;

  function formatClock(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function bump(el) {
    el.classList.remove('is-bumped');
    void el.offsetWidth;
    el.classList.add('is-bumped');
    setTimeout(() => el.classList.remove('is-bumped'), 600);
  }

  function fireGoalBurst(side, name) {
    els.goalBurstTeam.textContent = name;
    els.goalBurst.classList.remove('is-active');
    void els.goalBurst.offsetWidth;
    els.goalBurst.classList.add('is-active');
    setTimeout(() => els.goalBurst.classList.remove('is-active'), 1500);
  }

  function render(state, reason) {
    document.documentElement.style.setProperty('--home-color', state.home.color);
    document.documentElement.style.setProperty('--away-color', state.away.color);

    els.homeName.textContent = state.home.name;
    els.homeInitial.textContent = state.home.initial || (state.home.name?.[0] || '?').toUpperCase();
    els.awayName.textContent = state.away.name;
    els.awayInitial.textContent = state.away.initial || (state.away.name?.[0] || '?').toUpperCase();

    if (els.homeScore.textContent !== String(state.home.score)) {
      els.homeScore.textContent = state.home.score;
      if (reason === 'goal') bump(els.homeScore);
    }
    if (els.awayScore.textContent !== String(state.away.score)) {
      els.awayScore.textContent = state.away.score;
      if (reason === 'goal') bump(els.awayScore);
    }

    els.competition.textContent = state.competition || 'EN VIVO';
    els.period.textContent = state.period || '1T';

    if (reason === 'goal' && state.lastEvent && state.lastEvent.at !== lastEventAt) {
      lastEventAt = state.lastEvent.at;
      const team = state[state.lastEvent.side];
      fireGoalBurst(state.lastEvent.side, team.name);
    }
  }

  function tickClock() {
    const state = window.Store.get();
    els.clock.textContent = formatClock(window.Store.currentClockMs());
  }

  window.Store.subscribe(render);
  setInterval(tickClock, 250);
  tickClock();
})();
