/**
 * Kitsune — Tecnologia & Gestão Integrada
 * Componente Compartilhado de Navegação, Sessão e Identidade (KitsuneShell)
 *
 * Uso nas páginas internas em admin/:
 *   KitsuneShell.init({ activeModule: 'painel' });
 */

(function (global) {
  'use strict';

  const THEME_STORAGE_KEY = 'kitsune-theme';
  const INACTIVITY_LIMIT_SECONDS = 20 * 60; // 20 minutos
  const WARNING_THRESHOLD_SECONDS = 2 * 60; // Alerta visual nos últimos 2 minutos

  function isInsideAdminDir() {
    const pathname = (global.location && global.location.pathname) || '';
    return /(?:^|\/)admin(?:\/|$)/i.test(pathname);
  }

  function getLoginRedirectUrl() {
    return isInsideAdminDir() ? '../index.html' : 'index.html';
  }

  const MODULES = [
    {
      id: 'painel',
      label: 'Painel Principal',
      href: '../index.html',
      category: 'Hub',
      badgeClass: 'badge-primary',
      allowedRoles: ['Admin', 'Operacional', 'Diretora', 'Instrutor'],
      description: 'Visão geral da plataforma e acesso rápido a todos os módulos administrativos.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    },
    {
      id: 'secretaria',
      label: 'Secretaria CCP',
      href: 'secretaria.html',
      category: 'Kitsune Acadêmico',
      badgeClass: 'badge-primary',
      allowedRoles: ['Admin', 'Operacional', 'Diretora'],
      description: 'Atendimento, protocolos, conferência de documentos e rotinas da secretaria.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/><path d="M9 18v.01"/></svg>',
    },
    {
      id: 'cursos',
      label: 'Cursos e Turmas',
      href: 'cursos.html',
      category: 'Kitsune Acadêmico',
      badgeClass: 'badge-primary',
      allowedRoles: ['Admin', 'Operacional', 'Diretora'],
      description: 'Cadastro de cursos, carga horária, abertura de turmas, vagas e calendário letivo.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    },
    {
      id: 'alunos',
      label: 'Gestão de Alunos',
      href: 'alunos.html',
      category: 'Kitsune Acadêmico',
      badgeClass: 'badge-primary',
      allowedRoles: ['Admin', 'Operacional', 'Diretora'],
      description: 'Matrículas, dossiê discente, histórico de frequência e acompanhamento de desempenho.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    },
    {
      id: 'instrutor',
      label: 'Área do Instrutor',
      href: 'instrutor.html',
      category: 'Kitsune Acadêmico',
      badgeClass: 'badge-primary',
      allowedRoles: ['Admin', 'Instrutor'],
      description: 'Diário de classe, registro de presença, lançamento de avaliações e planos de aula.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    },
    {
      id: 'estoque',
      label: 'Estoque',
      href: 'estoque.html',
      category: 'Operações',
      badgeClass: 'badge-warning',
      allowedRoles: ['Admin', 'Operacional', 'Diretora'],
      description: 'Controle de insumos, materiais didáticos, kits de alunos e movimentações de almoxarifado.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    },
    {
      id: 'comunicacao',
      label: 'Comunicação',
      href: 'comunicacao.html',
      category: 'Operações',
      badgeClass: 'badge-warning',
      allowedRoles: ['Admin', 'Operacional', 'Diretora'],
      description: 'Envio de avisos institucionais, convocações, notificações por turma e comunicados oficiais.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    },
    {
      id: 'godmod',
      label: 'Configurações',
      href: 'godmod.html',
      category: 'Administração',
      badgeClass: 'badge-error',
      allowedRoles: ['Admin'],
      description: 'Configurações avançadas, permissões de usuários, auditoria e parâmetros globais do sistema.',
      icon: '<svg class="kitsune-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    },
  ];

  let remainingSeconds = INACTIVITY_LIMIT_SECONDS;
  let timerIntervalId = null;
  let lastActivityTimestamp = Date.now();
  let activityListenersAttached = false;
  let isLoggingOut = false;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCountdown(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function getSavedTheme() {
    try {
      const stored = global.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
    } catch (_) {
      // Ignora erro de acesso ao localStorage
    }
    return 'light';
  }

  function applyTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', normalized);
    document.documentElement.classList.toggle('dark', normalized === 'dark');
    try {
      global.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (_) {
      // Ignora erro de persistência
    }
    updateThemeButtonUI(normalized);
    return normalized;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    return applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function updateThemeButtonUI(theme) {
    const btn = document.getElementById('kitsune-theme-toggle');
    if (!btn) return;
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('title', isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro');
    btn.innerHTML = isDark
      ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg><span class="kitsune-topbar__btn-label">Claro</span>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="kitsune-topbar__btn-label">Escuro</span>';
  }

  function redirectToLogin(paramsObj) {
    const targetUrl = getLoginRedirectUrl();
    if (!paramsObj) {
      global.location.replace(targetUrl);
      return;
    }
    if (typeof paramsObj === 'string') {
      global.location.replace(targetUrl + '?reason=' + encodeURIComponent(paramsObj));
      return;
    }
    const query = Object.keys(paramsObj)
      .filter(function (k) { return paramsObj[k]; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(paramsObj[k]); })
      .join('&');
    global.location.replace(targetUrl + (query ? '?' + query : ''));
  }

  async function logout(reasonOrParams) {
    if (isLoggingOut) return;
    isLoggingOut = true;

    if (timerIntervalId) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }

    try {
      if (global.KitsuneSupabase && typeof global.KitsuneSupabase.clearAllSessions === 'function') {
        await global.KitsuneSupabase.clearAllSessions();
      } else {
        if (global.kitsuneSgeClient && global.kitsuneSgeClient.auth) {
          await global.kitsuneSgeClient.auth.signOut().catch(function () {});
        }
        if (global.kitsuneSelecaoClient && global.kitsuneSelecaoClient.auth) {
          await global.kitsuneSelecaoClient.auth.signOut().catch(function () {});
        }
      }
    } catch (err) {
      console.warn('[KitsuneShell] Erro ao encerrar sessão:', err);
    } finally {
      redirectToLogin(reasonOrParams);
    }
  }

  function updateTimerDisplay() {
    const timerEl = document.getElementById('kitsune-session-timer');
    const textEl = document.getElementById('kitsune-session-timer-text');
    if (!timerEl || !textEl) return;

    textEl.textContent = 'Sessão: ' + formatCountdown(remainingSeconds);
    if (remainingSeconds <= WARNING_THRESHOLD_SECONDS) {
      timerEl.classList.add('kitsune-session-timer--warning');
    } else {
      timerEl.classList.remove('kitsune-session-timer--warning');
    }
  }

  function resetInactivityTimer() {
    const now = Date.now();
    // Evita trabalho excessivo em eventos contínuos como mousemove/scroll
    if (now - lastActivityTimestamp < 500 && remainingSeconds === INACTIVITY_LIMIT_SECONDS) {
      return;
    }
    lastActivityTimestamp = now;
    remainingSeconds = INACTIVITY_LIMIT_SECONDS;
    updateTimerDisplay();
  }

  function startInactivityMonitor() {
    if (timerIntervalId) {
      clearInterval(timerIntervalId);
    }

    remainingSeconds = INACTIVITY_LIMIT_SECONDS;
    lastActivityTimestamp = Date.now();
    updateTimerDisplay();

    if (!activityListenersAttached) {
      const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
      activityEvents.forEach(function (eventName) {
        global.addEventListener(eventName, resetInactivityTimer, { passive: true });
      });
      activityListenersAttached = true;
    }

    timerIntervalId = setInterval(function () {
      const elapsed = Math.floor((Date.now() - lastActivityTimestamp) / 1000);
      remainingSeconds = Math.max(0, INACTIVITY_LIMIT_SECONDS - elapsed);
      updateTimerDisplay();

      if (remainingSeconds <= 0) {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
        logout('timeout');
      }
    }, 1000);
  }

  function applyRoleBodyClasses(primaryRole) {
    document.body.classList.remove('admin-mode', 'operacional-mode', 'instrutor-mode', 'diretora-mode');
    if (primaryRole === 'Admin') {
      document.body.classList.add('admin-mode');
    } else if (primaryRole === 'Operacional') {
      document.body.classList.add('operacional-mode');
    } else if (primaryRole === 'Diretora') {
      document.body.classList.add('operacional-mode', 'diretora-mode');
    } else if (primaryRole === 'Instrutor') {
      document.body.classList.add('instrutor-mode');
    }
  }

  function getRoleBadgeClass(primaryRole) {
    if (primaryRole === 'Admin') return 'kitsune-session-role--admin';
    if (primaryRole === 'Operacional' || primaryRole === 'Diretora' || primaryRole === 'Operador') return 'kitsune-session-role--operacional';
    if (primaryRole === 'Instrutor') return 'kitsune-session-role--instrutor';
    return '';
  }

  function renderTopBar(options, userEmail, primaryRole, profile) {
    const existing = document.getElementById('kitsune-shell-topbar');
    if (existing) {
      existing.remove();
    }

    const activeModule = (options && options.activeModule) || '';
    const institutionTitle =
      (options && options.institutionTitle) || 'Prefeitura de Iguaba Grande • SDETR';
    const platformSubtitle =
      (options && options.platformSubtitle) || 'Plataforma Kitsune • Tecnologia & Gestão Integrada';

    const hasSgeAccess = Boolean(profile && profile.hasSgeSession && profile.roleSge && profile.roleSge !== 'Alunos' && profile.roleSge !== 'Operador');
    const visibleModules = (!hasSgeAccess || primaryRole === 'Operador')
      ? []
      : MODULES.filter(function (mod) {
          if (!Array.isArray(mod.allowedRoles) || mod.allowedRoles.length === 0) return true;
          return mod.allowedRoles.indexOf(primaryRole) !== -1;
        });

    const brandHref = (!hasSgeAccess && primaryRole === 'Operador') ? 'triagem.html' : '../index.html';
    const brandAriaLabel = (!hasSgeAccess && primaryRole === 'Operador')
      ? 'Ir para Triagem Presencial Kitsune'
      : 'Ir para o Painel Principal Kitsune';

    const navLinksHtml = visibleModules.map(function (mod) {
      const isActive = mod.id === activeModule;
      return (
        '<a href="' +
        mod.href +
        '" class="kitsune-nav-item' +
        (isActive ? ' kitsune-nav-item--active' : '') +
        '" data-module="' +
        mod.id +
        '"' +
        (isActive ? ' aria-current="page"' : '') +
        '>' +
        mod.icon +
        '<span>' +
        escapeHtml(mod.label) +
        '</span>' +
        '</a>'
      );
    }).join('');

    const roleBadgeHtml = primaryRole
      ? '<span class="kitsune-session-role ' +
        getRoleBadgeClass(primaryRole) +
        '">' +
        escapeHtml(primaryRole) +
        '</span>'
      : '';

    const headerEl = document.createElement('header');
    headerEl.id = 'kitsune-shell-topbar';
    headerEl.className = 'kitsune-topbar no-print';
    headerEl.setAttribute('role', 'banner');
    headerEl.innerHTML =
      '<div class="kitsune-topbar__row-top">' +
      '  <a href="' + brandHref + '" class="kitsune-topbar__brand" aria-label="' + brandAriaLabel + '">' +
      '    <img' +
      '      src="../assets/img/logo-kitsune.png"' +
      '      alt="Logo Kitsune"' +
      '      class="kitsune-topbar__logo"' +
      '      onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'../assets/img/logo-kitsune.png.jpg\';}else{this.style.display=\'none\';}"' +
      '    >' +
      '    <div class="kitsune-topbar__brand-text">' +
      '      <span class="kitsune-topbar__title">' +
      escapeHtml(institutionTitle) +
      '</span>' +
      '      <span class="kitsune-topbar__subtitle">' +
      escapeHtml(platformSubtitle) +
      '</span>' +
      '    </div>' +
      '  </a>' +
      '  <div class="kitsune-topbar__controls">' +
      '    <div class="kitsune-session-user" title="Servidor autenticado: ' +
      escapeHtml(userEmail) +
      (primaryRole ? ' (' + escapeHtml(primaryRole) + ')' : '') +
      '">' +
      '      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
      '      <span class="kitsune-session-user__email">' +
      escapeHtml(userEmail) +
      '</span>' +
      roleBadgeHtml +
      '    </div>' +
      '    <div id="kitsune-session-timer" class="kitsune-session-timer" title="Tempo restante de inatividade antes do encerramento automático">' +
      '      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' +
      '      <span id="kitsune-session-timer-text">Sessão: 20:00</span>' +
      '    </div>' +
      '    <button type="button" id="kitsune-theme-toggle" class="kitsune-topbar__btn" aria-label="Alternar tema claro ou escuro"></button>' +
      '    <button type="button" id="kitsune-logout-btn" class="kitsune-topbar__btn kitsune-topbar__btn--logout" title="Encerrar sessão">' +
      '      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' +
      '      <span class="kitsune-topbar__btn-label">Sair</span>' +
      '    </button>' +
      '  </div>' +
      '</div>' +
      '<nav class="kitsune-topbar__nav-wrap" aria-label="Navegação de Módulos da Plataforma Kitsune">' +
      '  <div class="kitsune-nav-strip" id="kitsune-nav-strip">' +
      navLinksHtml +
      '  </div>' +
      '</nav>';

    document.body.insertBefore(headerEl, document.body.firstChild);
    document.body.classList.add('kitsune-shell-active');

    // Ajusta dinamicamente o espaçamento superior conforme a altura real da barra fixa
    const syncHeaderHeight = function () {
      const rect = headerEl.getBoundingClientRect();
      if (rect && rect.height > 0) {
        document.documentElement.style.setProperty(
          '--shell-header-height',
          Math.ceil(rect.height) + 'px'
        );
      }
    };
    syncHeaderHeight();
    global.addEventListener('resize', syncHeaderHeight, { passive: true });
    if (typeof global.ResizeObserver === 'function') {
      const resizeObserver = new global.ResizeObserver(syncHeaderHeight);
      resizeObserver.observe(headerEl);
    }

    // Centraliza o módulo ativo na barra horizontal em telas menores
    const activeLink = headerEl.querySelector('.kitsune-nav-item--active');
    if (activeLink && typeof activeLink.scrollIntoView === 'function') {
      activeLink.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    // Eventos de controle
    const themeBtn = document.getElementById('kitsune-theme-toggle');
    if (themeBtn) {
      updateThemeButtonUI(getSavedTheme());
      themeBtn.addEventListener('click', toggleTheme);
    }

    const logoutBtn = document.getElementById('kitsune-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        logout();
      });
    }
  }

  function renderFooter() {
    let footerEl = document.getElementById('kitsune-shell-footer');
    if (!footerEl) {
      footerEl = document.querySelector('footer.footer-kitsune');
    }

    if (!footerEl) {
      footerEl = document.createElement('footer');
      footerEl.id = 'kitsune-shell-footer';
      footerEl.className = 'footer-kitsune no-print';
      document.body.appendChild(footerEl);
    } else {
      footerEl.classList.add('no-print');
    }

    footerEl.innerHTML =
      '<div class="kitsune-container footer-kitsune__inner">' +
      '  <p class="footer-kitsune__assinatura">' +
      '    <strong>Kitsune</strong> &bull; Tecnologia &amp; Gestão Integrada | Desenvolvido por Klauss Losso' +
      '  </p>' +
      '  <p class="footer-kitsune__modulos">' +
      '    Seleção &bull; Acadêmico &bull; Certifica' +
      '  </p>' +
      '</div>';
  }

  async function init(options) {
    const config = options || {};

    // Aplica tema salvo imediatamente
    applyTheme(getSavedTheme());

    // Oculta conteúdo enquanto valida sessão para evitar flash de tela protegida
    document.body.classList.add('kitsune-auth-pending');

    const sgeClient = global.kitsuneSgeClient;
    const selecaoClient = global.kitsuneSelecaoClient;

    if ((!sgeClient || !sgeClient.auth) && (!selecaoClient || !selecaoClient.auth)) {
      console.error(
        '[KitsuneShell] Nenhum cliente de autenticação Supabase encontrado. Redirecionando para o login.'
      );
      redirectToLogin();
      return null;
    }

    try {
      const authStatus =
        global.KitsuneSupabase && typeof global.KitsuneSupabase.getAuthSessionsStatus === 'function'
          ? await global.KitsuneSupabase.getAuthSessionsStatus()
          : null;

      let sgeSession = authStatus ? authStatus.sgeSession : null;
      let selecaoSession = authStatus ? authStatus.selecaoSession : null;

      if (!authStatus) {
        if (sgeClient && sgeClient.auth && typeof sgeClient.auth.getSession === 'function') {
          const rSge = await sgeClient.auth.getSession();
          sgeSession = rSge && rSge.data ? rSge.data.session : null;
        }
        if (selecaoClient && selecaoClient.auth && typeof selecaoClient.auth.getSession === 'function') {
          const rSel = await selecaoClient.auth.getSession();
          selecaoSession = rSel && rSel.data ? rSel.data.session : null;
        }
      }

      const primarySession = sgeSession || selecaoSession;
      if (!primarySession || !primarySession.user) {
        redirectToLogin();
        return null;
      }

      // Consulta centralizada do perfil de acesso por sessão ativa (SGE + Seleção)
      const profile =
        global.KitsuneSupabase && typeof global.KitsuneSupabase.getUserProfile === 'function'
          ? await global.KitsuneSupabase.getUserProfile(primarySession.user)
          : {
              roleSge: null,
              roleSelecao: null,
              primaryRole: null,
              hasSgeSession: Boolean(sgeSession),
              hasSelecaoSession: Boolean(selecaoSession),
            };

      const isSelecaoModule = config.activeModule === 'triagem' || config.activeModule === 'selecao';
      let activeSession = primarySession;
      let effectiveRole = null;

      if (isSelecaoModule) {
        if (!profile.hasSelecaoSession || !selecaoSession || !selecaoSession.user) {
          global.alert(
            'Acesso restrito: este módulo exige autenticação ativa no projeto Processo Seletivo / Triagem.'
          );
          redirectToLogin({ erro: 'acesso_restrito' });
          return null;
        }
        activeSession = selecaoSession;
        effectiveRole = profile.roleSelecao || (profile.hasSgeSession ? profile.roleSge : null);
      } else {
        if (
          !profile.hasSgeSession ||
          !sgeSession ||
          !sgeSession.user ||
          !profile.roleSge ||
          profile.roleSge === 'Alunos' ||
          profile.roleSge === 'Operador'
        ) {
          if (profile.hasSelecaoSession && profile.roleSelecao === 'Operador') {
            global.location.replace('triagem.html');
            return null;
          }
          global.alert(
            'Acesso restrito: o seu perfil não possui autorização para acessar este módulo do SGE.'
          );
          redirectToLogin({ erro: 'acesso_restrito' });
          return null;
        }
        activeSession = sgeSession;
        effectiveRole = profile.roleSge;
      }

      if (!effectiveRole || effectiveRole === 'Alunos') {
        await logout({ erro: 'acesso_negado' });
        return null;
      }

      const userEmail = activeSession.user.email || 'Servidor autenticado';

      // Verifica restrição por módulo (allowedRoles explícito ou padrão do módulo)
      const activeModConfig = MODULES.find(function (m) {
        return m.id === config.activeModule;
      });
      const requiredRoles =
        Array.isArray(config.allowedRoles) && config.allowedRoles.length > 0
          ? config.allowedRoles
          : activeModConfig && Array.isArray(activeModConfig.allowedRoles)
          ? activeModConfig.allowedRoles
          : null;

      if (requiredRoles) {
        const normalize =
          global.KitsuneSupabase && typeof global.KitsuneSupabase.normalizeRole === 'function'
            ? global.KitsuneSupabase.normalizeRole
            : function (r) { return r; };
        const normalizedAllowed = requiredRoles.map(normalize).filter(Boolean);

        if (normalizedAllowed.indexOf(effectiveRole) === -1) {
          global.alert(
            'Acesso restrito: o seu perfil (' +
              effectiveRole +
              ') não possui autorização para acessar este módulo.'
          );
          redirectToLogin({ erro: 'acesso_restrito' });
          return null;
        }
      }

      applyRoleBodyClasses(effectiveRole);
      renderTopBar(config, userEmail, effectiveRole, profile);
      renderFooter();
      startInactivityMonitor();

      // Monitora encerramento de sessão no cliente que autorizou o módulo atual
      const monitoredClient = isSelecaoModule ? selecaoClient : sgeClient;
      if (monitoredClient && monitoredClient.auth && typeof monitoredClient.auth.onAuthStateChange === 'function') {
        monitoredClient.auth.onAuthStateChange(function (event, nextSession) {
          if (event === 'INITIAL_SESSION') return;
          if (event === 'SIGNED_OUT' || !nextSession) {
            redirectToLogin();
          }
        });
      }

      document.body.classList.remove('kitsune-auth-pending');

      const readyCtx = {
        session: activeSession,
        user: activeSession.user,
        profile: profile,
        effectiveRole: effectiveRole,
      };

      if (typeof config.onReady === 'function') {
        config.onReady(readyCtx);
      }

      return readyCtx;
    } catch (err) {
      console.error('[KitsuneShell] Falha ao validar sessão administrativa:', err);
      redirectToLogin();
      return null;
    }
  }

  // Aplica o tema salvo assim que o script é carregado
  applyTheme(getSavedTheme());

  global.KitsuneShell = {
    MODULES: MODULES,
    init: init,
    logout: logout,
    toggleTheme: toggleTheme,
    applyTheme: applyTheme,
    resetInactivityTimer: resetInactivityTimer,
  };
})(window);
