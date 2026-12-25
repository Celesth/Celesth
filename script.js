(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const root = document.documentElement;

  const icon = (name) =>
    `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

  const escapeHtml = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));

  // ─── Segmented control ──────────────────────────────────────────────────

  function createSegmented(container, onChange) {
    if (!container) return null;
    const segments = $$('.segment', container);
    const count = segments.length;
    if (!count) return null;
    container.style.setProperty('--segments', String(count));

    let selected = Math.max(0, segments.findIndex((s) => s.classList.contains('is-selected')));

    function setSelected(index, { notify = true } = {}) {
      selected = Math.min(Math.max(index, 0), count - 1);
      container.style.setProperty('--seg-index', String(selected));

      segments.forEach((segment, i) => {
        const on = i === selected;
        segment.classList.toggle('is-selected', on);
        segment.setAttribute('aria-selected', String(on));
        segment.tabIndex = on ? 0 : -1;
      });

      if (notify && typeof onChange === 'function') {
        onChange(selected, segments[selected]);
      }
    }

    segments.forEach((segment, i) => {
      segment.addEventListener('click', () => {
        if (i !== selected) setSelected(i);
      });

      segment.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const next = (selected + direction + count) % count;
        setSelected(next);
        segments[next].focus();
      });
    });

    setSelected(selected, { notify: false });

    return {
      setSelected,
      get selected() {
        return selected;
      },
    };
  }

  // ─── Appearance: theme ──────────────────────────────────────────────────

  const themeSegmentEl = $('#theme-segment');
  let themeControl = null;

  function applyTheme(theme, { persist = true, sync = true } = {}) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;

    if (persist) {
      try {
        localStorage.setItem('celesth-theme', next);
      } catch (_) {}
    }

    if (sync && themeControl && themeSegmentEl) {
      const index = $$('.segment', themeSegmentEl).findIndex(
        (segment) => segment.dataset.themeValue === next
      );
      if (index >= 0) themeControl.setSelected(index, { notify: false });
    }
  }

  if (themeSegmentEl) {
    themeControl = createSegmented(themeSegmentEl, (_index, segment) => {
      applyTheme(segment.dataset.themeValue, { persist: true, sync: false });
    });
  }

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', {
    persist: false,
    sync: true,
  });

  // ─── Projects ───────────────────────────────────────────────────────────

  const projects = [
    {
      name: 'Modules',
      desc: "A Collection Of Scripts I've Used Or Made.",
      url: 'https://github.com/Celesth/Modules.git',
    },
    {
      name: 'RUSniper',
      desc: 'Python Script To Snipe/Generate Names :3',
      url: 'https://github.com/Celesth/Roblox-Username-Sniper.git',
    },
    {
      name: 'Stellarium',
      desc: 'A Project Mainly Focused On Useful, Trolling etc..',
      url: 'https://github.com/Celesth/Stellarium.git',
    },
    {
      name: 'Varveil',
      desc: 'Script to Download Video From Various Sources Using yt-dlp.',
      url: 'https://github.com/Celesth/Varveil.git',
      archived: true,
    },
  ];

  let activeProjectFilter = 'all';

  function renderProjects() {
    const grid = $('#projects-grid');
    if (!grid) return;

    const filtered = projects.filter((project) => {
      if (activeProjectFilter === 'archived') return Boolean(project.archived);
      if (activeProjectFilter === 'active') return !project.archived;
      return true;
    });

    const countEl = $('#project-count');
    if (countEl) countEl.textContent = String(filtered.length);

    grid.innerHTML = '';

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="ios-row empty-row">
          <div class="row-content">
            <div class="row-subtitle">No projects here yet</div>
          </div>
        </div>`;
      return;
    }

    filtered.forEach((project) => {
      const link = document.createElement('a');
      link.className = 'ios-row project-row';
      link.href = project.url;
      link.target = '_blank';
      link.rel = 'noopener';

      link.innerHTML = `
        <span class="row-icon">${icon(project.archived ? 'archive' : 'box')}</span>
        <span class="row-content">
          <span class="row-title">${escapeHtml(project.name)}</span>
          <span class="row-subtitle">${escapeHtml(project.desc)}</span>
        </span>
        <span class="row-trailing">
          ${project.archived ? '<span class="ios-pill">Archived</span>' : ''}
          ${icon('external')}
        </span>`;

      grid.appendChild(link);
    });
  }

  const projectFilterEl = $('#project-filter');
  createSegmented(projectFilterEl, (_index, segment) => {
    activeProjectFilter = segment.dataset.filter || 'all';
    renderProjects();
  });

  renderProjects();

  // ─── Templates / Buns ───────────────────────────────────────────────────

  const templateItems = [
    { title: '0x01', body: 'dhauhdiqd', meta: 'daid' },
    { title: 'Tool Tile', body: 'god saves queen', meta: '-x2' },
    { title: '0x02', body: 'oh my days', meta: '-1x' },
    { title: '0x03', body: '-0x', meta: 'let template remain the same' },
  ];

  function renderTemplates() {
    const grid = $('#template-grid');
    if (!grid) return;

    grid.innerHTML = templateItems
      .map(
        (item) => `
        <div class="ios-row template-row">
          <span class="row-icon">${icon('sparkles')}</span>
          <div class="row-content">
            <div class="row-title">${escapeHtml(item.title)}</div>
            <div class="row-subtitle">${escapeHtml(item.body)}</div>
          </div>
          <span class="ios-pill template-meta">${escapeHtml(item.meta)}</span>
        </div>`
      )
      .join('');
  }

  renderTemplates();

  // ─── GitHub repos carousel ──────────────────────────────────────────────

  const langColors = {
    JavaScript: '#f1e05a',
    Python: '#3572a5',
    Lua: '#000080',
    Luau: '#00A2FF',
    Shell: '#89e051',
    CSS: '#563d7c',
    HTML: '#e34c26',
    TypeScript: '#3178c6',
  };

  let allRepos = [];
  let currentPage = 0;
  const PER_PAGE = 4;

  function emptyRepoRow(text) {
    return `
      <div class="ios-row empty-row">
        <div class="row-content">
          <div class="row-subtitle">${escapeHtml(text)}</div>
        </div>
      </div>`;
  }

  function buildRepoCard(repo) {
    const card = document.createElement('a');
    card.href = repo.html_url;
    card.target = '_blank';
    card.rel = 'noopener';
    card.className = 'ios-row repo-row';

    const language = repo.language || 'N/A';
    const color = langColors[language] || '#8e8e93';
    const description = repo.description || 'No description';
    const stars = Number(repo.stargazers_count) || 0;

    card.innerHTML = `
      <span class="row-icon">${icon('repo')}</span>
      <span class="row-content">
        <span class="row-title">${escapeHtml(repo.name || 'Untitled')}</span>
        <span class="row-subtitle">${escapeHtml(description)}</span>
        <span class="repo-meta">
          <span><span class="repo-lang-dot" style="background:${color}"></span>${escapeHtml(language)}</span>
          <span>${icon('star')}${stars}</span>
          ${repo.fork ? `<span>${icon('fork')}Fork</span>` : ''}
        </span>
      </span>
      <span class="row-trailing">${icon('chevron-right')}</span>`;

    return card;
  }

  function updateDots() {
    const dots = $('#repo-dots');
    if (!dots) return;

    const total = Math.max(1, Math.ceil(allRepos.length / PER_PAGE));
    dots.innerHTML = '';

    if (!allRepos.length) return;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `carousel-dot${i === currentPage ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Repositories page ${i + 1}`);
      dot.addEventListener('click', () => {
        currentPage = i;
        renderCarouselPage();
      });
      dots.appendChild(dot);
    }
  }

  function updateButtons() {
    const prev = $('#repo-prev');
    const next = $('#repo-next');
    if (!prev || !next) return;

    const total = Math.ceil(allRepos.length / PER_PAGE);
    prev.disabled = total <= 1;
    next.disabled = total <= 1;
  }

  function renderCarouselPage() {
    const track = $('#repo-track');
    if (!track) return;

    const totalPages = Math.max(1, Math.ceil(allRepos.length / PER_PAGE));
    if (currentPage >= totalPages) currentPage = 0;
    if (currentPage < 0) currentPage = totalPages - 1;

    const start = currentPage * PER_PAGE;
    const items = allRepos.slice(start, start + PER_PAGE);

    track.innerHTML = '';

    if (!items.length) {
      track.innerHTML = emptyRepoRow('No repositories found');
    } else {
      items.forEach((repo) => track.appendChild(buildRepoCard(repo)));
    }

    updateDots();
    updateButtons();
  }

  async function loadRepos() {
    const track = $('#repo-track');
    if (!track) return;

    track.innerHTML = emptyRepoRow('Loading repos...');

    try {
      const response = await fetch(
        'https://api.github.com/users/Celesth/repos?per_page=20&sort=updated'
      );
      if (!response.ok) throw new Error('Failed to load repositories');
      allRepos = await response.json();
      currentPage = 0;
      renderCarouselPage();
    } catch (_error) {
      allRepos = [];
      track.innerHTML = emptyRepoRow('Could not load repos');
      updateDots();
      updateButtons();
    }
  }

  const repoPrev = $('#repo-prev');
  const repoNext = $('#repo-next');

  if (repoPrev) {
    repoPrev.addEventListener('click', () => {
      currentPage -= 1;
      renderCarouselPage();
    });
  }

  if (repoNext) {
    repoNext.addEventListener('click', () => {
      currentPage += 1;
      renderCarouselPage();
    });
  }

  loadRepos();

  // ─── Discord presence ───────────────────────────────────────────────────

  function getStatusClass(status) {
    switch ((status || '').toLowerCase()) {
      case 'online':
        return 'online';
      case 'idle':
        return 'idle';
      case 'dnd':
        return 'dnd';
      default:
        return 'offline';
    }
  }

  function resolveImage(activity) {
    const image = activity?.assets?.large_image;
    if (!image) return null;
    if (image.startsWith('http://') || image.startsWith('https://')) return image;
    if (image.startsWith('mp:')) {
      const path = image.slice(3).replace(/^\/+/, '');
      return `https://media.discordapp.net/${path}`;
    }
    if (activity.application_id) {
      return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${image}.png`;
    }
    return null;
  }

  function makeStatusRow(text) {
    const row = document.createElement('div');
    row.className = 'ios-row custom-status';
    const content = document.createElement('div');
    content.className = 'row-content';
    const paragraph = document.createElement('div');
    paragraph.className = 'row-subtitle';
    paragraph.textContent = text;
    content.appendChild(paragraph);
    row.appendChild(content);
    return row;
  }

  function makeActivityRow(activity) {
    const row = document.createElement('div');
    row.className = 'ios-row activity-card';

    const image = document.createElement('img');
    image.src = resolveImage(activity) || 'https://cdn.discordapp.com/embed/avatars/0.png';
    image.alt = activity.name || '';
    image.loading = 'lazy';
    row.appendChild(image);

    const info = document.createElement('div');
    info.className = 'row-content activity-info';

    const title = document.createElement('h3');
    title.textContent = activity.name || 'Unknown';
    info.appendChild(title);

    if (activity.details) {
      const details = document.createElement('p');
      details.textContent = activity.details;
      info.appendChild(details);
    }

    if (activity.state) {
      const state = document.createElement('p');
      state.textContent = activity.state;
      info.appendChild(state);
    }

    row.appendChild(info);
    return row;
  }

  async function loadDiscord() {
    try {
      const response = await fetch('https://api.lanyard.rest/v1/users/744471023834890330');
      if (!response.ok) return;
      const payload = await response.json();
      if (!payload.success) return;

      const user = payload.data.discord_user;
      const status = payload.data.discord_status;
      const activities = payload.data.activities || [];

      const avatar = $('#discord-avatar');
      if (avatar && user?.id && user?.avatar) {
        avatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`;
      }

      const username = $('#discord-username');
      const statusEl = $('#discord-status');
      const presencePill = $('#presence-pill');

      if (username) {
        const display = user?.global_name || user?.display_name || user?.username || 'Unknown';
        username.textContent = `${display} (@${user?.username || 'unknown'})`;
      }

      if (statusEl) {
        statusEl.textContent = `Status: ${(status || 'OFFLINE').toUpperCase()}`;
      }

      if (presencePill) {
        presencePill.textContent = (status || 'OFFLINE').toUpperCase();
      }

      const dot = $('#discord-status-dot');
      if (dot) dot.className = `status-dot ${getStatusClass(status)}`;

      const container = $('#activities-container');
      if (!container) return;

      container.innerHTML = '';

      if (!activities.length) {
        container.appendChild(makeStatusRow('No current activity'));
        return;
      }

      activities.forEach((activity) => {
        if (activity.type === 4) {
          container.appendChild(makeStatusRow(activity.state || 'Custom status'));
        } else {
          container.appendChild(makeActivityRow(activity));
        }
      });
    } catch (error) {
      console.error('Discord error', error);
    }
  }

  loadDiscord();
  setInterval(loadDiscord, 30000);

  // ─── Birthday countdown ─────────────────────────────────────────────────

  const countdownEl = $('#dob-countdown');

  function updateCountdown() {
    if (!countdownEl) return;

    const now = new Date();
    const target = new Date(now.getFullYear(), 11, 18, 0, 0, 0);
    if (now > target) target.setFullYear(now.getFullYear() + 1);

    const difference = Math.max(0, target - now);
    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference / 3600000) % 24);
    const minutes = Math.floor((difference / 60000) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownEl.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s until my birthday!`;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ─── Hero artwork slideshow ─────────────────────────────────────────────

  const heroSlides = $$('.hero-slide');
  const heroDots = $$('.hero-dot');
  let currentSlide = 0;
  let slideTimer = null;
  let reduceMotion = false;

  function showSlide(index) {
    if (!heroSlides.length) return;
    currentSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentSlide);
    });

    heroDots.forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function startSlideTimer() {
    clearInterval(slideTimer);
    slideTimer = null;
    if (reduceMotion || heroSlides.length < 2) return;
    slideTimer = setInterval(() => showSlide(currentSlide + 1), 5500);
  }

  function updateSlideshowState() {
    clearInterval(slideTimer);
    slideTimer = null;
    if (!reduceMotion && heroSlides.length > 1) startSlideTimer();
  }

  heroDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.slide ?? i));
      if (!reduceMotion) startSlideTimer();
    });
  });

  showSlide(0);

  // ─── Reduce motion switch ───────────────────────────────────────────────

  const motionSwitch = $('#motion-switch');

  function applyReduceMotion(enabled, { persist = false } = {}) {
    reduceMotion = Boolean(enabled);
    root.classList.toggle('reduce-motion', reduceMotion);

    if (motionSwitch) {
      motionSwitch.classList.toggle('is-on', reduceMotion);
      motionSwitch.setAttribute('aria-checked', String(reduceMotion));
    }

    if (persist) {
      try {
        localStorage.setItem('celesth-reduce-motion', reduceMotion ? '1' : '0');
      } catch (_) {}
    }

    updateSlideshowState();
  }

  let initialReduceMotion = false;
  try {
    const saved = localStorage.getItem('celesth-reduce-motion');
    initialReduceMotion =
      saved === null
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : saved === '1';
  } catch (_) {
    initialReduceMotion = false;
  }

  applyReduceMotion(initialReduceMotion, { persist: false });

  if (motionSwitch) {
    motionSwitch.addEventListener('click', () => {
      applyReduceMotion(!reduceMotion, { persist: true });
    });
  }

  // ─── Floating dock navigation state ─────────────────────────────────────

  const dockItems = $$('.dock-item');
  const navSections = ['home', 'projects', 'repos', 'activity']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveDock(sectionId) {
    dockItems.forEach((item) => {
      const active = item.dataset.section === sectionId;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }

  dockItems.forEach((item) => {
    item.addEventListener('click', () => setActiveDock(item.dataset.section));
  });

  let dockTicking = false;

  function updateActiveDockOnScroll() {
    if (window.scrollY <= 8) {
      setActiveDock('home');
      dockTicking = false;
      return;
    }

    const marker = window.innerHeight * 0.32;
    let active = navSections[0]?.id || 'home';

    navSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) active = section.id;
    });

    setActiveDock(active);
    dockTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (dockTicking) return;
      dockTicking = true;
      requestAnimationFrame(updateActiveDockOnScroll);
    },
    { passive: true }
  );

  window.addEventListener('resize', updateActiveDockOnScroll);
  updateActiveDockOnScroll();
})();
