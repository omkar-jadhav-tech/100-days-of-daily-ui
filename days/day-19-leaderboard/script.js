const CONTEST_DATA = {
  march5: {
    label: 'March 5 Token Balance',
    players: [
      {
        id: 'rachel',
        name: 'Rachel W.',
        balance: 22000,
        avatar: 'avatar-rachel.png',
        gain: '+18.4%',
        streak: '5 days',
        bestRank: '#1',
        activity: 'Earned +2,450 B from Sprint Bonus at 14:20 UTC'
      },
      {
        id: 'anna',
        name: 'Anna Marie R.',
        balance: 18908,
        avatar: 'avatar-anna.png',
        gain: '+12.7%',
        streak: '4 days',
        bestRank: '#1',
        activity: 'Earned +1,680 B from Daily Trivia streak'
      },
      {
        id: 'dona',
        name: 'Dona J.',
        balance: 11867,
        avatar: 'avatar-dona.png',
        gain: '+9.3%',
        streak: '3 days',
        bestRank: '#2',
        activity: 'Earned +940 B from Speed Round multiplier'
      },
      {
        id: 'monic',
        name: 'Monic P.',
        balance: 6768,
        avatar: 'avatar-monic.png',
        gain: '+6.1%',
        streak: '2 days',
        bestRank: '#4',
        activity: 'Earned +420 B from Evening Check-in'
      }
    ],
    self: {
      rank: 356,
      balance: 209,
      sub: 'You \u2022 Top 8% today',
      gain: '+14.2%',
      streak: '3 days',
      gap: '+1,240 B'
    }
  },
  yesterday: {
    label: 'Yesterday Token Balance',
    players: [
      {
        id: 'anna',
        name: 'Anna Marie R.',
        balance: 20450,
        avatar: 'avatar-anna.png',
        gain: '+21.0%',
        streak: '3 days',
        bestRank: '#1',
        activity: 'Claimed Yesterday Winner prize pool (+20 B)'
      },
      {
        id: 'rachel',
        name: 'Rachel W.',
        balance: 19908,
        avatar: 'avatar-rachel.png',
        gain: '+15.8%',
        streak: '4 days',
        bestRank: '#1',
        activity: 'Finished 542 B behind 1st place'
      },
      {
        id: 'monic',
        name: 'Monic P.',
        balance: 10867,
        avatar: 'avatar-monic.png',
        gain: '+11.4%',
        streak: '1 day',
        bestRank: '#3',
        activity: 'Completed 4 bonus token quests'
      },
      {
        id: 'dona',
        name: 'Dona J.',
        balance: 5768,
        avatar: 'avatar-dona.png',
        gain: '+4.5%',
        streak: '2 days',
        bestRank: '#2',
        activity: 'Maintained top-5 streak overnight'
      }
    ],
    self: {
      rank: 412,
      balance: 183,
      sub: 'You \u2022 Top 11% yesterday',
      gain: '+8.6%',
      streak: '2 days',
      gap: '+1,410 B'
    }
  },
  alltime: {
    label: 'All Time Token Balance',
    players: [
      {
        id: 'dona',
        name: 'Dona J.',
        balance: 148200,
        avatar: 'avatar-dona.png',
        gain: '+34.6%',
        streak: '19 days',
        bestRank: '#1',
        activity: 'Season Leader \u2022 14 daily wins this quarter'
      },
      {
        id: 'rachel',
        name: 'Rachel W.',
        balance: 132640,
        avatar: 'avatar-rachel.png',
        gain: '+29.1%',
        streak: '16 days',
        bestRank: '#1',
        activity: '2-time Weekly Champion in February'
      },
      {
        id: 'anna',
        name: 'Anna Marie R.',
        balance: 119450,
        avatar: 'avatar-anna.png',
        gain: '+24.8%',
        streak: '12 days',
        bestRank: '#1',
        activity: 'Longest active top-3 streak (12 days)'
      },
      {
        id: 'monic',
        name: 'Monic P.',
        balance: 84310,
        avatar: 'avatar-monic.png',
        gain: '+17.3%',
        streak: '9 days',
        bestRank: '#3',
        activity: 'Climbed 6 spots this month'
      }
    ],
    self: {
      rank: 289,
      balance: 4820,
      sub: 'You \u2022 Top 6% all time',
      gain: '+22.5%',
      streak: '3 days',
      gap: '+8,900 B'
    }
  }
};

const state = {
  period: 'march5',
  sortDesc: true,
  expandedId: null,
  remainingSeconds: 12 * 3600 + 18 * 60 + 45
};

const rankingsList = document.getElementById('rankingsList');
const filterTabs = document.querySelectorAll('.filter-tab');
const statusNote = document.getElementById('statusNote');
const countdownTimer = document.getElementById('countdownTimer');
const backBtn = document.getElementById('backBtn');
const menuBtn = document.getElementById('menuBtn');
const overflowMenu = document.getElementById('overflowMenu');
const sortMenuLabel = document.getElementById('sortMenuLabel');
const rulesModal = document.getElementById('rulesModal');
const closeRulesBtn = document.getElementById('closeRulesBtn');
const yourRankSheet = document.getElementById('yourRankSheet');
const sheetToggleBtn = document.getElementById('sheetToggleBtn');
const selfDetails = document.getElementById('selfDetails');
const selfRankBadge = document.getElementById('selfRankBadge');
const selfRankScore = document.getElementById('selfRankScore');
const selfRankSub = document.getElementById('selfRankSub');
const selfGain = document.getElementById('selfGain');
const selfStreak = document.getElementById('selfStreak');
const selfGap = document.getElementById('selfGap');

function formatTokens(value) {
  return `${value.toLocaleString('en-US')} B`;
}

function getTierClass(rank) {
  if (rank === 1) return 'rank-item--gold';
  if (rank === 2) return 'rank-item--silver';
  if (rank === 3) return 'rank-item--bronze';
  return 'rank-item--default';
}

function getTrophySvg(color, accent) {
  return `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4H17V10C17 12.76 14.76 15 12 15C9.24 15 7 12.76 7 10V4Z" fill="${color}"/>
      <path d="M7 6H4.5C4.5 9 5.5 11 7 11.2M17 6H19.5C19.5 9 18.5 11 17 11.2" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 15V19M8.5 19.5H15.5" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
  `;
}

function getBadgeMarkup(rank) {
  if (rank === 1) {
    return `<span class="rank-badge rank-badge--trophy" aria-label="Rank 1">${getTrophySvg('#F6B800', '#D98C00')}</span>`;
  }
  if (rank === 2) {
    return `<span class="rank-badge rank-badge--trophy" aria-label="Rank 2">${getTrophySvg('#9EA4B0', '#79808C')}</span>`;
  }
  if (rank === 3) {
    return `<span class="rank-badge rank-badge--trophy" aria-label="Rank 3">${getTrophySvg('#D97E38', '#B86222')}</span>`;
  }
  return `<span class="rank-badge rank-badge--num" aria-label="Rank ${rank}">${rank}</span>`;
}

function getCoinSvg() {
  return `
    <svg class="coin-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#FFCE2B" stroke="#F49B16" stroke-width="1.2"/>
      <circle cx="12" cy="12" r="7.8" fill="#FFD949"/>
      <path d="M7.8 14.8L8.8 9.6L12 12L15.2 9.6L16.2 14.8H7.8Z" fill="#DF8308"/>
    </svg>
  `;
}

function renderSelfRank() {
  const self = CONTEST_DATA[state.period].self;
  selfRankBadge.textContent = String(self.rank);
  selfRankScore.textContent = formatTokens(self.balance);
  selfRankSub.textContent = self.sub;
  selfGain.textContent = self.gain;
  selfStreak.textContent = self.streak;
  selfGap.textContent = self.gap;
}

function renderLeaderboard() {
  const dataset = CONTEST_DATA[state.period];
  const rankedPlayers = dataset.players.map((player, idx) => ({
    ...player,
    rank: idx + 1
  }));

  const ordered = state.sortDesc ? rankedPlayers : [...rankedPlayers].reverse();

  rankingsList.innerHTML = '';

  ordered.forEach((player, visualIdx) => {
    const isExpanded = state.expandedId === player.id;
    const item = document.createElement('li');
    item.className = `rank-item ${getTierClass(player.rank)}`;
    item.style.animationDelay = `${visualIdx * 40}ms`;

    item.innerHTML = `
      <button
        type="button"
        class="rank-row-btn"
        aria-expanded="${isExpanded ? 'true' : 'false'}"
        aria-controls="details-${player.id}"
      >
        <div class="player-meta">
          <div class="avatar-wrap">
            <img src="images/${player.avatar}" alt="${player.name}" class="avatar-img" width="42" height="42">
            ${getBadgeMarkup(player.rank)}
          </div>
          <div class="player-text">
            <span class="player-name">${player.name}</span>
          </div>
        </div>
        <div class="token-score">
          ${getCoinSvg()}
          <span class="score-value">${formatTokens(player.balance)}</span>
        </div>
      </button>
      <div class="row-details" id="details-${player.id}" ${isExpanded ? '' : 'hidden'}>
        <div class="detail-grid">
          <div class="detail-cell">
            <span class="detail-label">Daily Gain</span>
            <span class="detail-val">${player.gain}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-label">Win Streak</span>
            <span class="detail-val">${player.streak}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-label">Best Rank</span>
            <span class="detail-val">${player.bestRank}</span>
          </div>
        </div>
        <p class="row-activity">${player.activity}</p>
      </div>
    `;

    const rowBtn = item.querySelector('.rank-row-btn');
    rowBtn.addEventListener('click', () => {
      state.expandedId = state.expandedId === player.id ? null : player.id;
      renderLeaderboard();
    });

    rankingsList.appendChild(item);
  });

  renderSelfRank();
}

function showStatusNote(message) {
  statusNote.textContent = message;
  statusNote.hidden = false;
  window.clearTimeout(showStatusNote.timerId);
  showStatusNote.timerId = window.setTimeout(() => {
    statusNote.hidden = true;
  }, 2400);
}

function setPeriod(period) {
  if (!CONTEST_DATA[period]) return;
  state.period = period;
  state.expandedId = null;

  filterTabs.forEach((tab) => {
    const active = tab.dataset.period === period;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  renderLeaderboard();
}

function closeOverflowMenu() {
  overflowMenu.hidden = true;
  menuBtn.setAttribute('aria-expanded', 'false');
}

function openRulesModal() {
  closeOverflowMenu();
  rulesModal.hidden = false;
  closeRulesBtn.focus();
}

function closeRulesModal() {
  rulesModal.hidden = true;
  menuBtn.focus();
}

function formatCountdown(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function startCountdown() {
  countdownTimer.textContent = formatCountdown(state.remainingSeconds);
  window.setInterval(() => {
    state.remainingSeconds = state.remainingSeconds > 0 ? state.remainingSeconds - 1 : 12 * 3600 + 18 * 60 + 45;
    countdownTimer.textContent = formatCountdown(state.remainingSeconds);
  }, 1000);
}

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    setPeriod(tab.dataset.period);
  });
});

backBtn.addEventListener('click', () => {
  state.sortDesc = true;
  sortMenuLabel.textContent = 'Sort: Highest First';
  setPeriod('march5');
  selfDetails.hidden = true;
  sheetToggleBtn.setAttribute('aria-expanded', 'false');
  closeOverflowMenu();
  showStatusNote('View reset to March 5 Token Balance');
});

menuBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  const isOpen = !overflowMenu.hidden;
  overflowMenu.hidden = isOpen;
  menuBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
});

overflowMenu.addEventListener('click', (event) => {
  const actionBtn = event.target.closest('[data-action]');
  if (!actionBtn) return;
  const action = actionBtn.dataset.action;

  if (action === 'toggle-sort') {
    state.sortDesc = !state.sortDesc;
    sortMenuLabel.textContent = state.sortDesc ? 'Sort: Highest First' : 'Sort: Lowest First';
    closeOverflowMenu();
    renderLeaderboard();
    showStatusNote(state.sortDesc ? 'Sorted by highest balance' : 'Sorted by lowest balance');
  } else if (action === 'jump-rank') {
    closeOverflowMenu();
    selfDetails.hidden = false;
    sheetToggleBtn.setAttribute('aria-expanded', 'true');
    yourRankSheet.classList.add('is-highlighted');
    yourRankSheet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => {
      yourRankSheet.classList.remove('is-highlighted');
    }, 1400);
  } else if (action === 'open-rules') {
    openRulesModal();
  }
});

sheetToggleBtn.addEventListener('click', () => {
  const isExpanded = sheetToggleBtn.getAttribute('aria-expanded') === 'true';
  sheetToggleBtn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
  selfDetails.hidden = isExpanded;
});

closeRulesBtn.addEventListener('click', closeRulesModal);

rulesModal.addEventListener('click', (event) => {
  if (event.target === rulesModal) {
    closeRulesModal();
  }
});

document.addEventListener('click', (event) => {
  if (!overflowMenu.hidden && !overflowMenu.contains(event.target) && !menuBtn.contains(event.target)) {
    closeOverflowMenu();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!rulesModal.hidden) {
      closeRulesModal();
    } else if (!overflowMenu.hidden) {
      closeOverflowMenu();
      menuBtn.focus();
    }
  }
});

renderLeaderboard();
startCountdown();
