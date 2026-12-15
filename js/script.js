/*
 * AMANITA — site configuration
 * Replace empty strings below with real project data before publishing.
 */
const SITE_CONFIG = {
  serverAddress: '', // Example: play.example.net
  discordUrl: 'https://discord.gg/GArnadwmtj',
};

(() => {
  'use strict';

  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-page]'));
  const pages = Array.from(document.querySelectorAll('[role="tabpanel"][data-section]'));
  const nav = document.querySelector('.primary-nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const toast = document.getElementById('toast');
  const backToTop = document.getElementById('back-to-top');
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  };

  const closeMenu = () => {
    nav?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Открыть меню');
  };

  const activatePage = (pageName, options = {}) => {
    const target = pages.find((page) => page.dataset.section === pageName) || pages[0];
    if (!target) return;

    pages.forEach((page) => {
      const isActive = page === target;
      page.hidden = !isActive;
      page.classList.toggle('is-active', isActive);
    });

    tabs.forEach((tab) => {
      const isActive = tab.dataset.page === target.dataset.section;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    if (options.updateHash !== false) {
      const nextHash = `#${target.dataset.section}`;
      if (window.location.hash !== nextHash) {
        if (options.replace) window.history.replaceState(null, '', nextHash);
        else window.history.pushState({ page: target.dataset.section }, '', nextHash);
      }
    }

    closeMenu();
    if (options.scroll !== false) window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const navigate = (pageName) => activatePage(pageName);

  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scrolls to an element inside the active page, accounting for a sticky/fixed header.
  const scrollToElement = (element) => {
    const header = document.querySelector('.site-header');
    const headerPosition = header ? window.getComputedStyle(header).position : '';
    const headerOffset = headerPosition === 'sticky' || headerPosition === 'fixed' ? header.offsetHeight : 0;
    const top = element.getBoundingClientRect().top + window.scrollY - headerOffset - 16;
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  // Rules table of contents: scroll to the section but keep the URL hash as "#rules",
  // otherwise the hash becomes "#rule-…", which isn't a page name.
  document.addEventListener('click', (event) => {
    const ruleLink = event.target.closest('.rules-index a[href^="#"]');
    if (!ruleLink) return;
    const target = document.getElementById(ruleLink.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    scrollToElement(target);
  });

  // Maps a location hash to a page name; old links like "#rule-chat" open the rules page.
  const resolveHash = (hash) => {
    const name = hash.replace('#', '');
    return name.startsWith('rule-') ? 'rules' : name || 'home';
  };

  document.addEventListener('click', (event) => {
    const navTrigger = event.target.closest('[data-nav]');
    if (navTrigger) {
      event.preventDefault();
      navigate(navTrigger.dataset.nav);
    }
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => navigate(tab.dataset.page));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        tabs[nextIndex].focus();
        navigate(tabs[nextIndex].dataset.page);
      }
    });
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = nav?.classList.toggle('is-open') ?? false;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  window.addEventListener('popstate', () => {
    activatePage(resolveHash(window.location.hash), { updateHash: false, scroll: false });
  });

  // Open the correct tab when a user visits a direct URL such as /#rules.
  const initialHash = window.location.hash.replace('#', '');
  activatePage(resolveHash(window.location.hash), { replace: true, scroll: false });
  if (initialHash.startsWith('rule-')) {
    const ruleTarget = document.getElementById(initialHash);
    if (ruleTarget) scrollToElement(ruleTarget);
  }

  // Server address and Discord invitation are deliberately empty until supplied by the owner.
  const serverAddress = SITE_CONFIG.serverAddress.trim();
  const serverText = serverAddress || '[ТУТ БУДЕТ IP-АДРЕС]';
  const serverDisplay = document.getElementById('server-address');
  const communityServerDisplay = document.getElementById('community-server-address');
  const copyButtons = [document.getElementById('copy-server'), document.getElementById('copy-server-secondary')].filter(Boolean);

  if (serverDisplay) serverDisplay.textContent = serverAddress || '[ТУТ БУДЕТ IP-АДРЕС]';
  if (communityServerDisplay) communityServerDisplay.textContent = serverAddress || '[ТУТ БУДЕТ IP-АДРЕС]';
  copyButtons.forEach((button) => {
    button.disabled = !serverAddress;
    // button.title = serverAddress ? 'Скопировать адрес сервера' : 'Сначала укажите адрес сервера в js/script.js';
    button.title = 'Скопировать адрес сервера';
    button.addEventListener('click', async () => {
      if (!serverAddress) return;
      try {
        await navigator.clipboard.writeText(serverAddress);
        showToast('Адрес сервера скопирован.');
      } catch (error) {
        showToast('Не удалось скопировать автоматически. Адрес: ' + serverText);
      }
    });
  });

  const discordLink = document.querySelector('[data-placeholder="discord"]');
  if (discordLink && SITE_CONFIG.discordUrl.trim()) {
    discordLink.href = SITE_CONFIG.discordUrl.trim();
    discordLink.target = '_blank';
    discordLink.rel = 'noopener noreferrer';
    discordLink.removeAttribute('aria-disabled');
    discordLink.classList.remove('is-placeholder-link');
    discordLink.innerHTML = 'Перейти в Discord <span aria-hidden="true">↗</span>';
    discordLink.nextElementSibling?.remove();
  } else if (discordLink) {
    discordLink.addEventListener('click', (event) => {
      event.preventDefault();
      showToast('Ссылка Discord ещё не добавлена. Укажите её в js/script.js.');
    });
  }

  document.getElementById('current-year').textContent = String(new Date().getFullYear());

  const updateBackToTop = () => {
    backToTop?.classList.toggle('is-visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
})();
