/* 深圳花牌 · Bloom DS runtime (v2)
 * Theme, i18n, site chrome, playing-card markup, toast and sheet helpers.
 * Classic script, no modules: pages work from file:// and any static host. */
(function () {
  'use strict';
  const root = document.documentElement;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------------- Theme ---------------- */
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function themePref() { return store.get('opus-theme', 'system'); }
  function applyTheme() {
    const p = themePref();
    const t = p === 'system' ? (mq.matches ? 'dark' : 'light') : p;
    root.dataset.theme = t;
    root.dataset.szTheme = t; // read by the shared Classic finale canvas
    root.dataset.themePref = p;
    document.querySelectorAll('[data-o-theme-icon]').forEach(el => { el.innerHTML = ICON[p === 'system' ? 'auto' : p]; });
    document.querySelectorAll('[data-o-theme-seg] button').forEach(b => b.setAttribute('aria-pressed', String(b.value === p)));
    document.dispatchEvent(new CustomEvent('o:theme', { detail: { theme: t, pref: p } }));
  }
  function setTheme(p) { store.set('opus-theme', p); applyTheme(); }
  function cycleTheme() { const order = ['system', 'light', 'dark']; setTheme(order[(order.indexOf(themePref()) + 1) % 3]); }
  mq.addEventListener?.('change', applyTheme);

  /* ---------------- i18n ---------------- */
  const DICT = { zh: {}, en: {} };
  const qsLang = new URLSearchParams(location.search).get('lang');
  const norm = l => (l || '').toLowerCase().startsWith('zh') ? 'zh' : (l ? 'en' : null);
  let lang = norm(qsLang) || store.get('opus-lang', null) || norm(navigator.language) || 'zh';
  function dict(obj) { for (const k in obj) { DICT.zh[k] = obj[k][0]; DICT.en[k] = obj[k][1] ?? obj[k][0]; } }
  function t(key, vars) {
    let s = DICT[lang][key] ?? DICT.zh[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    return s;
  }
  function applyI18n(scope) {
    (scope || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    (scope || document).querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    (scope || document).querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => { const [a, k] = pair.split(':'); if (a && k) el.setAttribute(a.trim(), t(k.trim())); });
    });
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-o-lang]').forEach(s => { s.value = lang; });
    if (document.body.dataset.titleKey) document.title = t(document.body.dataset.titleKey);
  }
  function setLang(l) {
    lang = l; store.set('opus-lang', l);
    const u = new URL(location.href); u.searchParams.set('lang', l === 'zh' ? 'zh-CN' : 'en'); history.replaceState(null, '', u);
    applyI18n(); document.dispatchEvent(new CustomEvent('o:lang', { detail: { lang } }));
  }

  /* ---------------- Icons ---------------- */
  const sv = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const ICON = {
    light: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    dark: sv('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/>'),
    auto: sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5z" fill="currentColor"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    external: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    sort: sv('<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>'),
    log: sv('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    book: sv('<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h14"/>'),
    restart: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    swap: sv('<path d="M7 7h13l-4-4M17 17H4l4 4"/>'),
    deck: sv('<rect x="6" y="3" width="12" height="16" rx="2"/><path d="M9 21h8a2 2 0 0 0 2-2V7"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    keyboard: sv('<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
    sparkle: sv('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>'
  };

  /* ---------------- Cards ---------------- */
  const circle = (cx, cy, r) => 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 -' + (2 * r) + ' 0z';
  const SUIT_PATH = [
    'M12 2C11.3 2.6 2.6 9.2 2.6 15.1C2.6 17.9 4.7 19.9 7.3 19.9C8.9 19.9 10.3 19.2 11.2 18.1C10.9 19.9 10 21.4 8.7 22.6L15.3 22.6C14 21.4 13.1 19.9 12.8 18.1C13.7 19.2 15.1 19.9 16.7 19.9C19.3 19.9 21.4 17.9 21.4 15.1C21.4 9.2 12.7 2.6 12 2Z',
    'M12 22C11.2 21.4 2.2 15.4 2.2 8.9C2.2 5.6 4.6 3 7.6 3C9.5 3 11 4.1 12 5.6C13 4.1 14.5 3 16.4 3C19.4 3 21.8 5.6 21.8 8.9C21.8 15.4 12.8 21.4 12 22Z',
    circle(12, 7.3, 5.1) + circle(6.4, 14, 5.1) + circle(17.6, 14, 5.1) + 'M12 11.2C11.6 16 10.7 19.4 8.9 22.6L15.1 22.6C13.3 19.4 12.4 16 12 11.2Z',
    'M12 2C13.9 6.2 17.6 10 21 12C17.6 14 13.9 17.8 12 22C10.1 17.8 6.4 14 3 12C6.4 10 10.1 6.2 12 2Z'
  ];
  const SUITS = ['♠', '♥', '♣', '♦'];
  const SUIT_NAME = { zh: ['黑桃', '红桃', '梅花', '方块'], en: ['Spades', 'Hearts', 'Clubs', 'Diamonds'] };
  const suitSvg = s => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + SUIT_PATH[s] + '"/></svg>';
  const rankOf = id => id % 13 + 2, suitOf = id => Math.floor(id / 13);
  const rankLabel = n => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[n] || String(n));
  const PETAL = 'M32 36L29.4 34.5C24.8 32 22.1 28 23.9 23C25.7 19 29.3 16 32 12C34.7 16 38.3 19 40.1 23C41.9 28 39.2 32 34.6 34.5Z';
  function flowerSvg(petal = '#C5416B', center = '#F2CD5D') {
    return '<svg viewBox="10 11 44 44" aria-hidden="true"><g fill="' + petal + '"><path d="' + PETAL + '"/><path d="' + PETAL + '" transform="rotate(120 32 36)"/><path d="' + PETAL + '" transform="rotate(240 32 36)"/></g><circle cx="32" cy="36" r="2.6" fill="' + center + '"/></svg>';
  }
  function cardLabel(id) { return SUITS[suitOf(id)] + rankLabel(rankOf(id)); }
  function cardAria(id, wild) {
    const r = rankLabel(rankOf(id)), s = SUIT_NAME[lang][suitOf(id)];
    return (lang === 'zh' ? s + r : r + ' of ' + s) + (wild ? (lang === 'zh' ? '（花牌）' : ' (flower card)') : '');
  }
  /** card(id, {size:'xs|sm|md|lg', tag:'button'|'div', wild, cls, attrs}) */
  function card(id, o = {}) {
    const s = suitOf(id), r = rankOf(id), lab = rankLabel(r), tag = o.tag || 'div';
    const red = s === 1 || s === 3;
    const idx = '<span class="o-pc__idx' + '"><b class="o-pc__rank' + (lab === '10' ? ' is-ten' : '') + '">' + lab + '</b>' + suitSvg(s) + '</span>';
    const attrs = (o.attrs || '') + (tag === 'button' ? ' type="button"' : ' role="img"');
    return '<' + tag + ' class="o-pc o-pc--' + (o.size || 'md') + (o.cls ? ' ' + o.cls : '') + '" data-cid="' + id + '"' + (red ? ' data-red' : '') + (o.wild ? ' data-wild' : '') +
      ' aria-label="' + cardAria(id, o.wild) + '"' + attrs + '>' + idx + '<span class="o-pc__pip">' + suitSvg(s) + '</span></' + tag + '>';
  }
  function back(o = {}) {
    const tag = o.tag || 'div';
    return '<' + tag + ' class="o-pc o-pc--back o-pc--' + (o.size || 'md') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + (tag === 'div' ? ' aria-hidden="true"' : ' type="button"') + '><span class="o-pc__mark">' + flowerSvg() + '</span></' + tag + '>';
  }

  /* ---------------- Toast ---------------- */
  function toast(msg, ms = 2400) {
    let host = document.querySelector('.o-toasts');
    if (!host) { host = document.createElement('div'); host.className = 'o-toasts'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    host.querySelectorAll('.o-toast').forEach(t => t.remove()); // one message at a time, never a stack
    const el = document.createElement('div'); el.className = 'o-toast'; el.innerHTML = msg; host.appendChild(el);
    setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 260); }, ms);
  }

  /* ---------------- Sheet ---------------- */
  function sheet(el) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el || el._oSheet) return el;
    el._oSheet = true;
    el.addEventListener('click', e => { if (e.target === el) el.close(); }); // light dismiss on backdrop
    el.querySelectorAll('[data-o-close]').forEach(b => b.addEventListener('click', () => el.close()));
    return el;
  }
  function openSheet(sel) { const el = sheet(sel); if (el && !el.open) el.showModal(); return el; }

  /* ---------------- Site chrome ---------------- */
  dict({
    'nav.how': ['玩法', 'How to play'],
    'nav.rules': ['规则', 'Rules'],
    'nav.ds': ['设计系统', 'Design system'],
    'nav.classic': ['经典版', 'Classic'],
    'nav.play': ['开始玩', 'Play now'],
    'nav.theme': ['切换主题', 'Toggle theme'],
    'nav.menu': ['菜单', 'Menu'],
    'nav.lang': ['语言', 'Language'],
    'nav.themeLabel': ['外观', 'Appearance'],
    'theme.system': ['跟随系统', 'System'],
    'theme.light': ['浅色', 'Light'],
    'theme.dark': ['深色', 'Dark'],
    'brand.name': ['深圳花牌', '3Card Royale'],
    'foot.tag': ['一副牌，两个人，三张牌，打出花。', 'One deck, two players, three cards — make it bloom.'],
    'foot.note': ['v2 测试版', 'v2 beta'],
    'close': ['关闭', 'Close'],
    'ver.label': ['版本', 'Version'], 'ver.classic': ['经典版', 'Classic'], 'ver.v2': ['v2', 'v2'], 'ver.beta': ['测试版', 'Beta'],
    'ver.introT': ['你正在体验 v2 测试版', 'You are trying v2 (beta)'], 'ver.introS': ['正在体验 v2', 'Trying v2'],
    'ver.introD': ['经典版还在，随时可以切回。', 'Classic is still here. Switch back anytime.'],
    'ver.back': ['切回经典版', 'Back to Classic'], 'ver.ok': ['继续用 v2', 'Stay on v2']
  });

  /* ---------------- Version switch (Classic ⇄ v2) ----------------
   * v2 never replaces Classic. Every v2 page links to the matching Classic page, and remembers the choice. */
  const VMAP = { 'index.html': '../about.html', '': '../about.html', 'play.html': '../index.html', 'rules.html': '../rules.html', 'design-system.html': '../design-system.html' };
  function classicHref() {
    const f = (location.pathname.split('/').pop() || '').toLowerCase();
    return (VMAP[f] || '../about.html') + '?lang=' + (lang === 'zh' ? 'zh-CN' : 'en');
  }
  function vswitchHTML(extra) {
    return '<div class="o-vswitch' + (extra ? ' ' + extra : '') + '" role="group" data-i18n-attr="aria-label:ver.label">' +
      '<a href="' + classicHref() + '" data-o-to-classic data-i18n="ver.classic"></a>' +
      '<span aria-current="true"><b data-i18n="ver.v2"></b><small data-i18n="ver.beta"></small></span></div>';
  }
  function showIntro() {
    if (store.get('sz-v2-intro', '') === 'seen' || document.querySelector('.o-vintro')) return;
    const el = document.createElement('aside');
    el.className = 'o-vintro'; el.setAttribute('role', 'region');
    el.innerHTML = '<div class="o-vintro__top"><span class="o-vintro__tag">v2</span><b data-i18n="ver.introT"></b><b class="o-vintro__short" data-i18n="ver.introS"></b></div><p data-i18n="ver.introD"></p>' +
      '<div class="o-vintro__row"><a class="o-btn o-btn--sm o-btn--secondary" href="' + classicHref() + '" data-o-to-classic data-i18n="ver.back"></a><button class="o-btn o-btn--sm o-btn--primary" type="button" data-o-intro-ok data-i18n="ver.ok"></button></div>';
    document.body.appendChild(el); applyI18n(el);
  }

  function navHTML(page) {
    const link = (href, key, id) => '<a href="' + href + '"' + (page === id ? ' aria-current="page"' : '') + ' data-i18n="' + key + '"></a>';
    return '<div class="o-container o-nav__inner">' +
      '<a class="o-brand" href="index.html"><img src="../brand-mark.svg" alt="" width="30" height="30"><span data-i18n="brand.name"></span></a>' +
      '<nav class="o-nav__links" aria-label="Primary">' + link('index.html#how', 'nav.how', 'how') + link('rules.html', 'nav.rules', 'rules') + link('design-system.html', 'nav.ds', 'ds') + '</nav>' +
      '<div class="o-nav__tools">' + vswitchHTML('o-vswitch--nav') +
      '<select class="o-select o-select--compact" data-o-lang data-i18n-attr="aria-label:nav.lang"><option value="zh">简体中文</option><option value="en">English</option></select>' +
      '<button class="o-icon-btn" data-o-theme data-i18n-attr="aria-label:nav.theme;title:nav.theme"><span data-o-theme-icon></span></button>' +
      '<a class="o-btn o-btn--primary o-btn--sm o-nav__cta" href="play.html" data-i18n="nav.play"></a>' +
      '<button class="o-icon-btn o-nav__menu" data-o-menu data-i18n-attr="aria-label:nav.menu">' + ICON.menu + '</button>' +
      '</div></div>';
  }
  function menuSheetHTML() {
    return '<dialog class="o-sheet o-sheet--side" id="o-menu"><div class="o-sheet__inner"><div class="o-sheet__head"><span class="o-sheet__title" data-i18n="nav.menu"></span><button class="o-icon-btn" data-o-close data-i18n-attr="aria-label:close">' + ICON.close + '</button></div>' +
      '<div class="o-sheet__body o-stack" style="--stack-gap:4px">' +
      ['index.html#how:nav.how', 'rules.html:nav.rules', 'design-system.html:nav.ds'].map(x => { const [h, k] = x.split(':'); return '<a class="o-btn o-btn--ghost o-btn--lg" style="justify-content:flex-start" href="' + h + '" data-i18n="' + k + '"></a>'; }).join('') +
      '<div class="o-field" style="margin-top:12px"><span class="o-field__label" data-i18n="ver.label"></span>' + vswitchHTML() + '</div>' +
      '<div class="o-field"><span class="o-field__label" data-i18n="nav.lang"></span><select class="o-select" data-o-lang><option value="zh">简体中文</option><option value="en">English</option></select></div>' +
      '<div class="o-field"><span class="o-field__label" data-i18n="nav.themeLabel"></span><div class="o-seg" data-o-theme-seg><button value="system" data-i18n="theme.system"></button><button value="light" data-i18n="theme.light"></button><button value="dark" data-i18n="theme.dark"></button></div></div>' +
      '<a class="o-btn o-btn--primary o-btn--lg o-btn--block" style="margin-top:16px" href="play.html" data-i18n="nav.play"></a>' +
      '</div></div></dialog>';
  }
  function footerHTML() {
    return '<div class="o-container o-footer__grid"><div class="o-stack" style="--stack-gap:6px"><a class="o-brand" href="index.html" style="font-size:16px"><img src="../brand-mark.svg" alt="" width="24" height="24"><span data-i18n="brand.name"></span></a><span data-i18n="foot.tag"></span><span data-i18n="foot.note" style="font-size:12px"></span></div>' +
      '<nav aria-label="Footer"><a href="play.html" data-i18n="nav.play"></a><a href="rules.html" data-i18n="nav.rules"></a><a href="design-system.html" data-i18n="nav.ds"></a><a href="' + classicHref() + '" data-o-to-classic data-i18n="nav.classic"></a><a href="https://github.com/lucienzhu/3card-royale">GitHub</a></nav></div>';
  }
  function mountChrome() {
    const nav = document.querySelector('[data-o-nav]');
    if (nav) {
      nav.classList.add('o-nav'); nav.innerHTML = navHTML(nav.dataset.page);
      document.body.insertAdjacentHTML('beforeend', menuSheetHTML());
      const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 4);
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    const foot = document.querySelector('[data-o-footer]');
    if (foot) { foot.classList.add('o-footer'); foot.innerHTML = footerHTML(); }
    document.addEventListener('click', e => {
      const th = e.target.closest('[data-o-theme]'); if (th) cycleTheme();
      const seg = e.target.closest('[data-o-theme-seg] button'); if (seg) setTheme(seg.value);
      const m = e.target.closest('[data-o-menu]'); if (m) openSheet('#o-menu');
      if (e.target.closest('[data-o-to-classic]')) { store.set('sz-version', 'classic'); store.set('sz-v2-intro', 'seen'); }
      if (e.target.closest('[data-o-intro-ok]')) { store.set('sz-v2-intro', 'seen'); e.target.closest('.o-vintro')?.remove(); }
    });
    store.set('sz-version', 'v2');
    // Keep every "back to Classic" link pointing at the same language.
    document.addEventListener('o:lang', () => document.querySelectorAll('[data-o-to-classic]').forEach(a => { a.href = classicHref(); }));
    // No notice on the home page: the first screen stays clean. Inner pages still say this is v2.
    if (document.body.dataset.titleKey !== 'h.title') setTimeout(showIntro, 700);
    document.addEventListener('change', e => { if (e.target.matches('[data-o-lang]')) setLang(e.target.value); });
  }

  /* ---------------- Hand helpers (need ../gamecore.js → window.GK) ---------------- */
  const KIND = { zh: ['高牌', '对子', '顺子', '同花', '三炸', '同花顺', '四炸', '五炸'], en: ['High card', 'Pair', 'Straight', 'Flush', 'Trips', 'Straight flush', 'Four bomb', 'Five bomb'] };
  const kindName = k => KIND[lang][k] ?? '';
  /** evaluate safely: returns null if not a legal play */
  function evalPlay(cards, level = 2) {
    if (!window.GK || cards.length < 3 || cards.length > 5) return null;
    try { const e = GK.evaluate(cards, level, GK.VERSION); return { ...e, label: kindName(e.kind) }; } catch (err) { return null; }
  }
  /** Compare an attack and defence evaluation. Returns {tone, key, n} from the defender's point of view. */
  function predict(attack, defend) {
    const r = GK.outcome(attack, defend, GK.VERSION);
    const d = r.effectiveDelta;
    if (d > 0) return { d, kind: 'damage', n: d, reason: r.reason };
    if (d < 0) return { d, kind: 'swap', n: -d, reason: r.reason };
    return { d: 0, kind: 'none', n: 0, reason: r.reason };
  }

  /* Motion keyframe helper. Individual transform properties (translate/scale) compose with each card's own
   * transform, but older WebViews (some WeChat/X5 builds, Chromium < 104, Safari < 14.1) ignore them silently,
   * which left those browsers with no motion at all. There we fold the move into a transform list instead. */
  const INDIV = !!(window.CSS && CSS.supports && CSS.supports('translate', '1px 1px') && CSS.supports('scale', '1')) && !/[?&]tf=1\b/.test(location.search);
  function mv(el, x, y, s, extra) {
    s = s == null ? 1 : s;
    if (INDIV) return Object.assign({ translate: x + 'px ' + y + 'px', scale: String(s) }, extra);
    const base = getComputedStyle(el).transform;
    return Object.assign({ transform: 'translate(' + x + 'px, ' + y + 'px) scale(' + s + ')' + (base && base !== 'none' ? ' ' + base : '') }, extra);
  }
  if (!INDIV) root.classList.add('no-indiv');

  window.OPUS = { store, mv, theme: { apply: applyTheme, set: setTheme, cycle: cycleTheme, pref: themePref }, dict, t, applyI18n, setLang, get lang() { return lang; },
    ICON, card, back, classicHref, vswitchHTML, cardLabel, cardAria, suitSvg, flowerSvg, rankOf, suitOf, rankLabel, SUITS, toast, sheet, openSheet, kindName, evalPlay, predict };

  applyTheme();
  const boot = () => { mountChrome(); applyTheme(); applyI18n(); document.dispatchEvent(new CustomEvent('o:ready')); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
