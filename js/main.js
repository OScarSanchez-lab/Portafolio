'use strict';

const GITHUB_USERNAME = 'OScarSanchez-lab';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}`;
const GITHUB_REPOS_URL = `${GITHUB_API_URL}/repos?sort=updated&per_page=100`;

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const filterButtons = document.querySelectorAll('.filter-button');
const projectCards = document.querySelectorAll('.project-card');
const repoGrid = document.querySelector('#repo-grid');
const repoStatus = document.querySelector('#repo-status');

// Menú adaptable para pantallas pequeñas.
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
    mainNav.classList.toggle('is-open', !isOpen);
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menú');
      mainNav.classList.remove('is-open');
    });
  });
}

// Filtros de la selección de proyectos.
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle('is-active', isSelected);
      filterButton.setAttribute('aria-pressed', String(isSelected));
    });

    projectCards.forEach((card) => {
      const shouldShow = selectedFilter === 'all' || card.dataset.category === selectedFilter;
      card.hidden = !shouldShow;
    });
  });
});

// Animaciones de entrada al entrar en pantalla, respetando movimiento reducido.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Año automático en el pie de página.
const yearElement = document.querySelector('#current-year');
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

// Datos del perfil y listado de repositorios públicos desde GitHub.
function updateStat(id, value) {
  const element = document.getElementById(id);
  if (!element) return;
  const target = Number(value);
  if (!Number.isFinite(target) || prefersReducedMotion || target === 0) { element.textContent = String(value); return; }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / 900, 1);
    element.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function createRepositoryCard(repository) {
  const card = document.createElement('article');
  card.className = 'repo-card';

  const head = document.createElement('div');
  head.className = 'repo-card-head';
  const visibility = document.createElement('span');
  visibility.textContent = repository.fork ? 'FORK PÚBLICO' : 'REPO PÚBLICO';
  const stars = document.createElement('span');
  stars.textContent = `★ ${repository.stargazers_count}`;
  head.append(visibility, stars);

  const content = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = repository.name;
  const description = document.createElement('p');
  description.textContent = repository.description || 'Repositorio de práctica y aprendizaje.';
  content.append(title, description);

  const footer = document.createElement('div');
  footer.className = 'repo-card-foot';
  const language = document.createElement('span');
  language.className = 'repo-language';
  language.textContent = repository.language || 'Código';
  const link = document.createElement('a');
  link.className = 'repo-link';
  link.href = repository.html_url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `Abrir el repositorio ${repository.name} en GitHub`);
  link.textContent = '↗';
  footer.append(language, link);

  card.append(head, content, footer);
  return card;
}

async function loadGitHubContent() {
  if (!repoGrid || !repoStatus) return;

  try {
    const [profileResponse, repositoriesResponse] = await Promise.all([
      fetch(GITHUB_API_URL, { headers: { Accept: 'application/vnd.github+json' } }),
      fetch(GITHUB_REPOS_URL, { headers: { Accept: 'application/vnd.github+json' } })
    ]);

    if (!profileResponse.ok || !repositoriesResponse.ok) {
      throw new Error('GitHub no ha devuelto los datos públicos.');
    }

    const [profile, repositories] = await Promise.all([
      profileResponse.json(),
      repositoriesResponse.json()
    ]);

    updateStat('stat-repos', profile.public_repos ?? repositories.length);
    updateStat('stat-followers', profile.followers ?? 0);
    updateStat('stat-gists', profile.public_gists ?? 0);

    const sortedRepositories = repositories
      .filter((repository) => !repository.archived)
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

    repoGrid.replaceChildren();
    if (sortedRepositories.length === 0) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'repo-loading';
      emptyMessage.textContent = 'Todavía no hay repositorios públicos para mostrar.';
      repoGrid.append(emptyMessage);
    } else {
      sortedRepositories.forEach((repository) => {
        repoGrid.append(createRepositoryCard(repository));
      });
    }

    repoStatus.textContent = `${sortedRepositories.length} repositorios cargados`;
  } catch (error) {
    repoStatus.textContent = 'No disponible ahora';
    repoGrid.replaceChildren();

    const fallback = document.createElement('div');
    fallback.className = 'repo-loading';
    fallback.textContent = 'No se ha podido conectar con GitHub en este momento. Puedes consultar todos los repositorios directamente en mi perfil.';

    const link = document.createElement('a');
    link.href = `https://github.com/${GITHUB_USERNAME}?tab=repositories`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-link';
    link.textContent = 'Abrir GitHub ↗';
    fallback.append(' ', link);
    repoGrid.append(fallback);

    console.warn('No se pudieron cargar los repositorios de GitHub:', error);
  }
}

loadGitHubContent();


// ===== Mejoras v2 =====
const root = document.documentElement;

// Modo oscuro / claro con preferencia guardada.
const themeToggle = document.querySelector('.theme-toggle');
function applyTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    themeToggle.setAttribute('aria-label', theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f3f6fc' : '#090c12');
}
applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* sin almacenamiento */ }
  });
}

// Banner: si falta images/banner.png, se usa el de tu repositorio de GitHub.
const bannerImg = document.querySelector('.hero-banner__img');
if (bannerImg) {
  bannerImg.addEventListener('error', () => {
    const fallback = bannerImg.dataset.fallback;
    if (fallback && bannerImg.src !== fallback) bannerImg.src = fallback;
  });
}

// Progreso de scroll + botón volver arriba.
const toTop = document.querySelector('.to-top');
let scrollTicking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  root.style.setProperty('--progress', progress.toFixed(4));
  if (toTop) {
    const show = window.scrollY > 600;
    if (show) toTop.hidden = false;
    toTop.classList.toggle('is-visible', show);
  }
  scrollTicking = false;
}
window.addEventListener('scroll', () => { if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));

// Banner con parallax suave al mover el ratón.
const hero = document.querySelector('.hero');
if (hero && bannerImg && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('mousemove', (event) => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    bannerImg.style.setProperty('--px', `${(-x * 24).toFixed(1)}px`);
    bannerImg.style.setProperty('--py', `${(-y * 16).toFixed(1)}px`);
  });
  hero.addEventListener('mouseleave', () => {
    bannerImg.style.setProperty('--px', '0px');
    bannerImg.style.setProperty('--py', '0px');
  });
}

// Palabra rotatoria del titular.
const rotator = document.getElementById('hero-rotator');
if (rotator && !prefersReducedMotion) {
  const words = rotator.dataset.words.split(',');
  let index = 0;
  setInterval(() => {
    rotator.classList.add('is-out');
    setTimeout(() => {
      index = (index + 1) % words.length;
      rotator.textContent = words[index];
      rotator.classList.remove('is-out');
    }, 350);
  }, 2800);
}

// Pantalla de carga: se muestra al menos un par de rebotes de la gota y se retira al terminar de cargar.
const loader = document.getElementById('loader');
if (loader) {
  const startedAt = performance.now();
  const minTime = prefersReducedMotion ? 500 : 2600;
  const hideLoader = () => { loader.classList.add('is-done'); setTimeout(() => loader.remove(), 800); };
  const whenReady = () => setTimeout(hideLoader, Math.max(0, minTime - (performance.now() - startedAt)));
  if (document.readyState === 'complete') whenReady(); else window.addEventListener('load', whenReady, { once: true });
  setTimeout(hideLoader, 8000);
}
