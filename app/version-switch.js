/* Classic remains playable. A switch always requires a deliberate click. */
(() => {
  'use strict';
  if (window.self !== window.top) return;
  const v3 = document.currentScript?.hasAttribute('data-root-site') ? '../' : 'v3/';
  const file = location.pathname.split('/').pop() || 'index.html';
  const table = file === 'index.html';
  const routes = {'index.html':'play.html', 'about.html':'index.html', 'brand.html':'design-system.html',
    'design-system.html':'design-system.html','rules.html':'rules.html','arena.html':'arena.html','probability.html':'probability.html'};
  const key = 'sz-v3-notice';
  const read = name => { try { return localStorage.getItem(name); } catch { return null; } };
  const copy = {
    'zh-CN':['体验 V3','深圳新牌面，熟悉的规则。','不再提示','带上本场进度'],
    en:['Try V3','New Shenzhen cards. Same rules.','Dismiss','Copy this match to V3'],
    ja:['V3 を試す','深圳を描いた新しいカード。ルールはそのまま。','閉じる','この対局を V3 にコピー'],
    ko:['V3 체험','같은 규칙으로 만나는 새 선전 카드.','닫기','V3로 대국 복사'],
    es:['Probar V3','Cartas de Shenzhen. Las mismas reglas.','Cerrar','Copiar partida a V3']
  };
  function mount() {
    const anchor = table ? document.querySelector('#settings-preferences') : document.querySelector('.site-header,.ds-header');
    if (!anchor || (!table && read(key))) return;
    const note = document.createElement('aside');
    note.className = 'szv';
    note.dataset.noI18n = '';
    const style = document.createElement('style');
    style.textContent = `
      .szv{box-sizing:border-box;display:flex;align-items:center;gap:12px;width:min(1136px,calc(100% - 40px));margin:8px auto;padding:9px 14px;background:var(--panel,#f6f8f7);color:var(--ink,#15251d);border:1px solid var(--line,#d9dfdb);border-radius:12px;font:500 14px/1.4 system-ui,sans-serif}
      #settings-modal .szv{width:100%;flex-wrap:wrap;gap:8px;margin:0 auto 16px}
      .szv img{width:23px;height:23px}.szv span{flex:1}.szv a{font-weight:650;text-decoration:none;color:inherit;display:inline-flex;gap:5px;align-items:center;min-height:34px}
      .szv a:hover{text-decoration:underline}.szv a:first-of-type{margin-left:auto}
      .szv button.szv-close{background:none!important;box-shadow:none!important;color:inherit!important;opacity:.72;border:0!important;cursor:pointer;min-width:32px;min-height:34px;padding:0;font:400 21px/1 system-ui}
      @media(max-width:640px){.szv{gap:8px;padding:5px 8px;width:calc(100% - 28px);font-size:13px}.szv span{font-size:12px}.szv:lang(ja) span,.szv:lang(es) span,#settings-modal .szv span{display:none}} `;
    document.head.append(style);
    function paint() {
      if (read(key) && !table) { note.remove(); return; }
      const language = document.documentElement.lang || 'zh-CN';
      const lang = /^zh/i.test(language) ? 'zh-CN' : Object.hasOwn(copy,language.split('-')[0]) ? language.split('-')[0] : 'en';
      const [go,info,close,bring] = copy[lang];
      const href = v3 + (routes[file] || 'index.html') + '?lang=' + lang + (file === 'brand.html' ? '#identity' : '');
      note.setAttribute('aria-label', go);
      note.innerHTML = '<img src="'+v3+'petal.svg" alt="">' + (!read(key) ? '<span>'+info+'</span>' : '') +
        '<a href="'+href+'">'+go+' ↗</a>' +
        (table && read('gk033_compact_play_1.0.0') ? '<a href="'+href+'&amp;transfer=1">'+bring+'</a>' : '') +
        (!read(key) ? '<button class="szv-close" type="button" aria-label="'+close+'" title="'+close+'">×</button>' : '');
      note.querySelector('button')?.addEventListener('click', () => {
        try { localStorage.setItem(key, 'dismissed'); } catch {}
        note.remove();
      });
    }
    paint();
    if (table) anchor.before(note); else anchor.after(note);
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if (table) window.addEventListener('sz-drawer-open', e => {
      if (e.detail?.name === 'settings' && note.isConnected) paint();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
