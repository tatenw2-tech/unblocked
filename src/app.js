const STORAGE_KEYS = {
  favorites: 'playvault_favorites_v1',
  recent: 'playvault_recent_v1',
  customGames: 'playvault_custom_games_v1'
};

const state = {
  baseGames: [],
  customGames: loadJsonStorage(STORAGE_KEYS.customGames, []),
  favorites: loadJsonStorage(STORAGE_KEYS.favorites, []),
  recent: loadJsonStorage(STORAGE_KEYS.recent, []),
  view: 'all',
  category: 'All',
  search: '',
  activeGameId: null,
  cloaked: false
};

const els = {
  brandLink: document.getElementById('brandLink'),
  navLinks: document.querySelectorAll('.nav-link[data-view]'),
  randomGameBtn: document.getElementById('randomGameBtn'),
  catalogView: document.getElementById('catalogView'),
  playerView: document.getElementById('playerView'),
  gamesGrid: document.getElementById('gamesGrid'),
  emptyState: document.getElementById('emptyState'),
  emptyTitle: document.getElementById('emptyTitle'),
  emptyDesc: document.getElementById('emptyDesc'),
  errorState: document.getElementById('errorState'),
  errorDesc: document.getElementById('errorDesc'),
  retryLoadBtn: document.getElementById('retryLoadBtn'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  filterTabs: document.querySelectorAll('.filter-tab'),
  searchInput: document.getElementById('searchInput'),
  totalGamesCount: document.getElementById('totalGamesCount'),
  favoritesCount: document.getElementById('favoritesCount'),
  cloakBtn: document.getElementById('cloakBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),

  backToLibraryBtn: document.getElementById('backToLibraryBtn'),
  playerTitle: document.getElementById('playerTitle'),
  playerSubtitle: document.getElementById('playerSubtitle'),
  playerFavBtn: document.getElementById('playerFavBtn'),
  toggleJsonBtn: document.getElementById('toggleJsonBtn'),
  reloadFrameBtn: document.getElementById('reloadFrameBtn'),
  fullscreenBtn: document.getElementById('fullscreenBtn'),
  playerFrameWrap: document.getElementById('playerFrameWrap'),
  iframeMount: document.getElementById('iframeMount'),
  jsonInspector: document.getElementById('jsonInspector'),
  jsonCode: document.getElementById('jsonCode'),
  copyJsonBtn: document.getElementById('copyJsonBtn'),

  openAddModalBtn: document.getElementById('openAddModalBtn'),
  addGameModal: document.getElementById('addGameModal'),
  closeAddModalBtn: document.getElementById('closeAddModalBtn'),
  cancelAddModalBtn: document.getElementById('cancelAddModalBtn'),
  addGameForm: document.getElementById('addGameForm'),
  gameTitleInput: document.getElementById('gameTitleInput'),
  gameCategoryInput: document.getElementById('gameCategoryInput'),
  gameControlsInput: document.getElementById('gameControlsInput'),
  gameIframeInput: document.getElementById('gameIframeInput'),
  gameDescInput: document.getElementById('gameDescInput'),
  formError: document.getElementById('formError'),

  viewCatalogJsonBtn: document.getElementById('viewCatalogJsonBtn'),
  clearLocalDataBtn: document.getElementById('clearLocalDataBtn'),
  jsonModal: document.getElementById('jsonModal'),
  closeJsonModalBtn: document.getElementById('closeJsonModalBtn'),
  fullJsonCode: document.getElementById('fullJsonCode'),
  downloadJsonModalBtn: document.getElementById('downloadJsonModalBtn')
};

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function getAllGames() {
  return [...state.baseGames, ...state.customGames];
}

function isSafeIframeSrc(src) {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function buildSafeIframe(iframeMarkup, fallbackTitle) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(iframeMarkup || ''), 'text/html');
  const parsedFrame = doc.querySelector('iframe');
  if (!parsedFrame) return null;

  const src = parsedFrame.getAttribute('src');
  if (!isSafeIframeSrc(src)) return null;

  const iframe = document.createElement('iframe');
  iframe.src = src;
  iframe.title = parsedFrame.getAttribute('title') || fallbackTitle || 'Browser Game';
  iframe.loading = 'eager';
  iframe.setAttribute('allowfullscreen', '');
  const allowAttr = parsedFrame.getAttribute('allow');
  iframe.setAttribute('allow', allowAttr || 'fullscreen; autoplay; gamepad');

  // Apply sandbox for external cross-origin URLs while keeping local games full-featured
  const isLocal = src.startsWith('/');
  if (!isLocal) {
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-pointer-lock');
  }
  return iframe;
}

function createInlineSvgCover(artType, title) {
  const wrap = document.createElement('div');
  wrap.className = 'cover-fallback';

  if (artType === 'minesweeper') {
    wrap.innerHTML = `
      <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="28" y="12" width="144" height="126" rx="10" fill="#172030" stroke="#334155" stroke-width="2"/>
        <rect x="40" y="24" width="26" height="24" rx="4" fill="#0F1623"/>
        <rect x="72" y="24" width="26" height="24" rx="4" fill="#0F1623"/>
        <rect x="104" y="24" width="26" height="24" rx="4" fill="#334155"/>
        <rect x="136" y="24" width="24" height="24" rx="4" fill="#334155"/>
        <rect x="40" y="54" width="26" height="24" rx="4" fill="#0F1623"/>
        <rect x="72" y="54" width="26" height="24" rx="4" fill="#1E293B" stroke="#F59E0B" stroke-width="1.5"/>
        <rect x="104" y="54" width="26" height="24" rx="4" fill="#0F1623"/>
        <rect x="136" y="54" width="24" height="24" rx="4" fill="#334155"/>
        <rect x="40" y="84" width="26" height="24" rx="4" fill="#334155"/>
        <rect x="72" y="84" width="26" height="24" rx="4" fill="#0F1623"/>
        <rect x="104" y="84" width="26" height="24" rx="4" fill="#DC2626"/>
        <rect x="136" y="84" width="24" height="24" rx="4" fill="#334155"/>
        <text x="53" y="41" fill="#38BDF8" font-size="14" font-weight="800" text-anchor="middle" font-family="monospace">1</text>
        <text x="85" y="71" fill="#F59E0B" font-size="13" font-weight="800" text-anchor="middle" font-family="monospace">F</text>
        <text x="117" y="71" fill="#34D399" font-size="14" font-weight="800" text-anchor="middle" font-family="monospace">2</text>
        <circle cx="117" cy="96" r="6" fill="#FFFFFF"/>
      </svg>`;
    return wrap;
  }

  if (artType === 'flappy') {
    wrap.innerHTML = `
      <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="16" y="10" width="168" height="130" rx="10" fill="#0B1120" stroke="#334155" stroke-width="2"/>
        <rect x="58" y="12" width="22" height="44" rx="3" fill="#10B981"/>
        <rect x="58" y="96" width="22" height="42" rx="3" fill="#10B981"/>
        <rect x="128" y="12" width="22" height="62" rx="3" fill="#10B981"/>
        <rect x="128" y="110" width="22" height="28" rx="3" fill="#10B981"/>
        <circle cx="96" cy="76" r="11" fill="#F59E0B"/>
        <circle cx="100" cy="73" r="2.5" fill="#0F1623"/>
        <path d="M107 76L114 79L107 82Z" fill="#FB7185"/>
      </svg>`;
    return wrap;
  }

  // Generic SVG fallback for custom added games
  const initial = (title || 'G').trim().charAt(0).toUpperCase();
  wrap.innerHTML = `
    <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="20" y="14" width="160" height="122" rx="12" fill="#172030" stroke="#334155" stroke-width="2"/>
      <circle cx="100" cy="75" r="32" fill="#0F1623" stroke="#F59E0B" stroke-width="2.5"/>
      <text x="100" y="85" fill="#F8FAFC" font-size="28" font-weight="800" text-anchor="middle" font-family="sans-serif">${escapeHtml(initial)}</text>
    </svg>`;
  return wrap;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFilteredGames() {
  const all = getAllGames();
  let list = all;

  if (state.view === 'favorites') {
    list = list.filter((g) => state.favorites.includes(g.id));
  } else if (state.view === 'recent') {
    const order = new Map(state.recent.map((id, idx) => [id, idx]));
    list = list
      .filter((g) => order.has(g.id))
      .sort((a, b) => order.get(a.id) - order.get(b.id));
  }

  if (state.category !== 'All') {
    list = list.filter((g) => g.category === state.category);
  }

  const q = state.search.trim().toLowerCase();
  if (q) {
    list = list.filter((g) => {
      return (
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        (g.controls || '').toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q)
      );
    });
  }

  return list;
}

function renderStats() {
  els.totalGamesCount.textContent = String(getAllGames().length);
  els.favoritesCount.textContent = String(state.favorites.length);
}

function renderGrid() {
  const games = getFilteredGames();
  els.gamesGrid.innerHTML = '';
  els.errorState.classList.add('is-hidden');

  if (games.length === 0) {
    els.gamesGrid.classList.add('is-hidden');
    els.emptyState.classList.remove('is-hidden');
    if (state.view === 'favorites') {
      els.emptyTitle.textContent = 'No favorite games yet';
      els.emptyDesc.textContent = 'Star any game card to save it here for quick access.';
    } else if (state.view === 'recent') {
      els.emptyTitle.textContent = 'No recently played games';
      els.emptyDesc.textContent = 'Launch any game from the catalog and it will appear here.';
    } else {
      els.emptyTitle.textContent = 'No matching games';
      els.emptyDesc.textContent = 'Try clearing your search or switching back to all categories.';
    }
    return;
  }

  els.emptyState.classList.add('is-hidden');
  els.gamesGrid.classList.remove('is-hidden');

  for (const game of games) {
    const card = document.createElement('article');
    card.className = 'game-card';

    const cover = document.createElement('div');
    cover.className = 'card-cover';
    cover.addEventListener('click', () => openGame(game.id));

    if (game.thumbnail) {
      const img = document.createElement('img');
      img.src = game.thumbnail;
      img.alt = `${game.title} cover art`;
      img.loading = 'lazy';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.addEventListener('error', () => {
        cover.innerHTML = '';
        cover.appendChild(createInlineSvgCover(game.artType, game.title));
      });
      cover.appendChild(img);
    } else {
      cover.appendChild(createInlineSvgCover(game.artType, game.title));
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const top = document.createElement('div');
    top.className = 'card-top';

    const title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = game.title;

    const isFav = state.favorites.includes(game.id);
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-icon-btn${isFav ? ' is-saved' : ''}`;
    favBtn.setAttribute('aria-label', isFav ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`);
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.innerHTML = isFav
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(game.id);
    });

    top.appendChild(title);
    top.appendChild(favBtn);

    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = game.controls ? `${game.category} · ${game.controls}` : game.category;

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = game.description || 'Playable browser game loaded directly inside an iframe.';

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'btn btn-primary card-play-btn';
    playBtn.textContent = 'Play Game';
    playBtn.addEventListener('click', () => openGame(game.id));
    actions.appendChild(playBtn);

    if (game.isCustom) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost';
      delBtn.textContent = 'Remove';
      delBtn.addEventListener('click', () => removeCustomGame(game.id));
      actions.appendChild(delBtn);
    }

    body.appendChild(top);
    body.appendChild(meta);
    body.appendChild(desc);
    body.appendChild(actions);

    card.appendChild(cover);
    card.appendChild(body);
    els.gamesGrid.appendChild(card);
  }
}

function toggleFavorite(gameId) {
  if (state.favorites.includes(gameId)) {
    state.favorites = state.favorites.filter((id) => id !== gameId);
  } else {
    state.favorites = [gameId, ...state.favorites];
  }
  saveJsonStorage(STORAGE_KEYS.favorites, state.favorites);
  renderStats();
  renderGrid();
  updatePlayerFavButton();
}

function removeCustomGame(gameId) {
  state.customGames = state.customGames.filter((g) => g.id !== gameId);
  state.favorites = state.favorites.filter((id) => id !== gameId);
  state.recent = state.recent.filter((id) => id !== gameId);
  saveJsonStorage(STORAGE_KEYS.customGames, state.customGames);
  saveJsonStorage(STORAGE_KEYS.favorites, state.favorites);
  saveJsonStorage(STORAGE_KEYS.recent, state.recent);
  renderStats();
  renderGrid();
}

function updatePlayerFavButton() {
  if (!state.activeGameId) return;
  const saved = state.favorites.includes(state.activeGameId);
  els.playerFavBtn.textContent = saved ? 'Saved in Favorites' : 'Save Favorite';
  els.playerFavBtn.classList.toggle('is-active', saved);
}

function openGame(gameId) {
  const game = getAllGames().find((g) => g.id === gameId);
  if (!game) return;

  const iframe = buildSafeIframe(game.iframe, game.title);
  if (!iframe) return;

  state.activeGameId = game.id;
  state.recent = [game.id, ...state.recent.filter((id) => id !== game.id)].slice(0, 12);
  saveJsonStorage(STORAGE_KEYS.recent, state.recent);

  els.playerTitle.textContent = game.title;
  els.playerSubtitle.textContent = game.controls ? `${game.category} · ${game.controls}` : game.category;
  els.jsonCode.textContent = JSON.stringify(game, null, 2);
  els.jsonInspector.classList.add('is-hidden');
  els.toggleJsonBtn.textContent = 'Inspect JSON';

  els.iframeMount.innerHTML = '';
  els.iframeMount.appendChild(iframe);
  updatePlayerFavButton();

  els.catalogView.classList.add('is-hidden');
  els.playerView.classList.remove('is-hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closePlayer() {
  state.activeGameId = null;
  els.iframeMount.innerHTML = '';
  els.playerView.classList.add('is-hidden');
  els.catalogView.classList.remove('is-hidden');
  renderGrid();
}

function setView(viewName) {
  state.view = viewName;
  els.navLinks.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName);
  });
  if (state.activeGameId) {
    closePlayer();
  } else {
    renderGrid();
  }
}

function setCategory(cat) {
  state.category = cat;
  els.filterTabs.forEach((tab) => {
    const active = tab.dataset.category === cat;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  renderGrid();
}

function downloadCatalogJson() {
  const payload = { games: getAllGames().map(({ isCustom, ...rest }) => rest) };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'games.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function loadCatalog() {
  try {
    const res = await fetch('/games.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !Array.isArray(data.games)) throw new Error('Invalid games.json format');

    state.baseGames = data.games;
    renderStats();
    renderGrid();
  } catch (err) {
    els.gamesGrid.classList.add('is-hidden');
    els.emptyState.classList.add('is-hidden');
    els.errorState.classList.remove('is-hidden');
    els.errorDesc.textContent = `Could not load games.json (${err.message}).`;
  }
}

// Event Listeners
els.brandLink.addEventListener('click', (e) => {
  e.preventDefault();
  setView('all');
});

els.navLinks.forEach((btn) => {
  btn.addEventListener('click', () => setView(btn.dataset.view));
});

els.filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => setCategory(tab.dataset.category));
});

els.searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderGrid();
});

els.resetFiltersBtn.addEventListener('click', () => {
  state.search = '';
  els.searchInput.value = '';
  setCategory('All');
  setView('all');
});

els.retryLoadBtn.addEventListener('click', loadCatalog);

els.randomGameBtn.addEventListener('click', () => {
  const all = getAllGames();
  if (!all.length) return;
  const pick = all[Math.floor(Math.random() * all.length)];
  openGame(pick.id);
});

els.cloakBtn.addEventListener('click', () => {
  state.cloaked = !state.cloaked;
  document.title = state.cloaked ? 'Study Notes — Google Docs' : 'Tatens Unblocked Games';
  els.cloakBtn.textContent = state.cloaked ? 'Uncloak Tab' : 'Tab Cloak';
  els.cloakBtn.classList.toggle('is-active', state.cloaked);
});

els.exportJsonBtn.addEventListener('click', downloadCatalogJson);
els.downloadJsonModalBtn.addEventListener('click', downloadCatalogJson);

els.backToLibraryBtn.addEventListener('click', closePlayer);

els.playerFavBtn.addEventListener('click', () => {
  if (state.activeGameId) toggleFavorite(state.activeGameId);
});

els.reloadFrameBtn.addEventListener('click', () => {
  if (state.activeGameId) openGame(state.activeGameId);
});

els.fullscreenBtn.addEventListener('click', () => {
  const target = els.playerFrameWrap;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else if (target.requestFullscreen) {
    target.requestFullscreen().catch(() => {});
  }
});

els.toggleJsonBtn.addEventListener('click', () => {
  const hidden = els.jsonInspector.classList.toggle('is-hidden');
  els.toggleJsonBtn.textContent = hidden ? 'Inspect JSON' : 'Hide JSON';
});

els.copyJsonBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(els.jsonCode.textContent);
    els.copyJsonBtn.textContent = 'Copied';
    setTimeout(() => { els.copyJsonBtn.textContent = 'Copy Entry'; }, 1400);
  } catch {
    els.copyJsonBtn.textContent = 'Copy Failed';
  }
});

// Add Game Modal
function openAddModal() {
  els.formError.classList.add('is-hidden');
  els.addGameModal.classList.remove('is-hidden');
  els.gameTitleInput.focus();
}

function closeAddModal() {
  els.addGameModal.classList.add('is-hidden');
  els.addGameForm.reset();
}

els.openAddModalBtn.addEventListener('click', openAddModal);
els.closeAddModalBtn.addEventListener('click', closeAddModal);
els.cancelAddModalBtn.addEventListener('click', closeAddModal);
els.addGameModal.addEventListener('click', (e) => {
  if (e.target === els.addGameModal) closeAddModal();
});

els.addGameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = els.gameTitleInput.value.trim();
  const category = els.gameCategoryInput.value;
  const controls = els.gameControlsInput.value.trim() || 'Keyboard / Mouse';
  const rawInput = els.gameIframeInput.value.trim();
  const description = els.gameDescInput.value.trim() || 'Custom embedded iframe game.';

  let iframeString = '';
  if (rawInput.toLowerCase().includes('<iframe')) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawInput, 'text/html');
    const frame = doc.querySelector('iframe');
    const src = frame ? frame.getAttribute('src') : '';
    if (!frame || !isSafeIframeSrc(src)) {
      els.formError.textContent = 'Please enter a valid <iframe> tag with an http(s) or /games/ src.';
      els.formError.classList.remove('is-hidden');
      return;
    }
    iframeString = `<iframe src="${escapeHtml(src)}" title="${escapeHtml(title)}" allow="fullscreen" allowfullscreen></iframe>`;
  } else {
    if (!isSafeIframeSrc(rawInput)) {
      els.formError.textContent = 'Please enter a valid https:// URL, /games/... path, or <iframe> tag.';
      els.formError.classList.remove('is-hidden');
      return;
    }
    iframeString = `<iframe src="${escapeHtml(rawInput)}" title="${escapeHtml(title)}" allow="fullscreen" allowfullscreen></iframe>`;
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-game';
  const newGame = {
    id: `${slug}-${Date.now().toString(36)}`,
    title,
    category,
    controls,
    description,
    thumbnail: null,
    iframe: iframeString,
    isCustom: true
  };

  state.customGames.push(newGame);
  saveJsonStorage(STORAGE_KEYS.customGames, state.customGames);
  renderStats();
  closeAddModal();
  setView('all');
  openGame(newGame.id);
});

// Full games.json modal
els.viewCatalogJsonBtn.addEventListener('click', () => {
  const payload = { games: getAllGames().map(({ isCustom, ...rest }) => rest) };
  els.fullJsonCode.textContent = JSON.stringify(payload, null, 2);
  els.jsonModal.classList.remove('is-hidden');
});

els.closeJsonModalBtn.addEventListener('click', () => {
  els.jsonModal.classList.add('is-hidden');
});

els.jsonModal.addEventListener('click', (e) => {
  if (e.target === els.jsonModal) els.jsonModal.classList.add('is-hidden');
});

els.clearLocalDataBtn.addEventListener('click', () => {
  state.favorites = [];
  state.recent = [];
  state.customGames = [];
  localStorage.removeItem(STORAGE_KEYS.favorites);
  localStorage.removeItem(STORAGE_KEYS.recent);
  localStorage.removeItem(STORAGE_KEYS.customGames);
  renderStats();
  renderGrid();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!els.addGameModal.classList.contains('is-hidden')) closeAddModal();
    if (!els.jsonModal.classList.contains('is-hidden')) els.jsonModal.classList.add('is-hidden');
  }
});

loadCatalog();
