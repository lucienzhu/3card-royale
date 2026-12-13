/* Version switch notice for the Classic site → v2 (beta).
 * Classic stays the default: nothing redirects. A small dismissible card offers the matching v2 page,
 * and v2 always offers the way back. Preference: localStorage sz-version = classic | v2. */
(function () {
  'use strict';
  var KEY_DISMISS = 'sz-v2-notice', KEY_PREF = 'sz-version';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  if (get(KEY_DISMISS) === 'dismissed' || window.self !== window.top) return;

  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  // Home (the game table) stays clean: no notice there. Other pages offer v2.
  if (file === 'index.html' || file === '') return;
  var map = { 'index.html': 'v2/play.html', '': 'v2/play.html', 'about.html': 'v2/index.html', 'rules.html': 'v2/rules.html', 'design-system.html': 'v2/design-system.html' };
  var lang = new URLSearchParams(location.search).get('lang') || document.documentElement.lang || navigator.language || 'zh-CN';
  var zh = /^zh/i.test(lang);
  var target = (map[file] || 'v2/index.html') + '?lang=' + (zh ? 'zh-CN' : 'en');
  var back = get(KEY_PREF) === 'v2';
  var T = zh
    ? { tag: '新', title: back ? '上次你在用 v2' : '深圳花牌 v2 测试版', body: back ? '经典版仍是默认版本，可以随时回到 v2。' : '重做的设计与牌桌交互，规则和 AI 与经典版完全相同。', go: back ? '回到 v2' : '去看看 v2', close: '不再提示' }
    : { tag: 'New', title: back ? 'You were using v2' : '3Card Royale v2 (beta)', body: back ? 'Classic stays the default — jump back to v2 anytime.' : 'A redesigned table and interface. Same rules and AI as Classic.', go: back ? 'Back to v2' : 'Try v2', close: "Don't show again" };

  var css = '.szv{position:fixed;z-index:40;right:16px;top:76px;width:min(340px,calc(100vw - 24px));display:grid;gap:10px;padding:14px 14px 12px 16px;border-radius:16px;background:#0c2118;color:#eaf3ee;box-shadow:0 12px 32px rgb(0 0 0/.28);font:14px/1.5 system-ui,-apple-system,"PingFang SC","Hiragino Sans GB",sans-serif;animation:szv-in .32s cubic-bezier(.2,.75,.25,1)}' +
    '@keyframes szv-in{from{opacity:0;transform:translateY(-8px)}}' +
    '.szv__top{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;padding-right:24px}' +
    '.szv__tag{font-size:11px;font-weight:800;letter-spacing:.04em;padding:2px 7px;border-radius:999px;background:#c5416b;color:#fff}' +
    '.szv p{margin:0;color:rgb(234 243 238/.72);font-size:13px}' +
    '.szv__row{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '.szv .szv__go{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:10px;background:#c5416b;color:#fff;font-weight:700;text-decoration:none}' +
    '.szv .szv__go:hover{background:#b2365a}' +
    '.szv .szv__close{background:none!important;border:0!important;box-shadow:none!important;min-height:0!important;color:rgb(234 243 238/.7)!important;font:inherit;font-size:13px!important;cursor:pointer;padding:6px 4px!important;text-decoration:none!important}' +
    '.szv .szv__close:hover{color:#fff!important}' +
    '.szv .szv__x{position:absolute;top:8px;right:8px;width:28px!important;height:28px!important;min-height:0!important;padding:0!important;border:0!important;border-radius:8px;background:none!important;box-shadow:none!important;color:rgb(234 243 238/.7)!important;font-size:18px!important;line-height:1;cursor:pointer}' +
    '.szv .szv__x:hover{background:rgb(255 255 255/.08)!important;color:#fff!important}' +
    '@media (max-width:640px){.szv{left:12px;right:12px;width:auto;top:auto;bottom:calc(12px + env(safe-area-inset-bottom))}}' +
    '@media (max-width:640px){.szv.szv--top{top:58px;bottom:auto}}' +
    '@media (prefers-reduced-motion:reduce){.szv{animation:none}}';

  function mount() {
    var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
    var el = document.createElement('aside');
    el.className = 'szv' + (file === 'index.html' || file === '' ? ' szv--top' : ''); el.setAttribute('role', 'region'); el.setAttribute('aria-label', T.title);
    el.innerHTML = '<div class="szv__top"><span class="szv__tag">' + T.tag + '</span>' + T.title + '</div><p>' + T.body + '</p>' +
      '<div class="szv__row"><a class="szv__go" href="' + target + '">' + T.go + ' →</a><button class="szv__close" type="button">' + T.close + '</button></div>' +
      '<button class="szv__x" type="button" aria-label="×">×</button>';
    document.body.appendChild(el);
    el.querySelector('.szv__go').addEventListener('click', function () { set(KEY_PREF, 'v2'); });
    el.querySelector('.szv__close').addEventListener('click', function () { set(KEY_DISMISS, 'dismissed'); el.remove(); });
    el.querySelector('.szv__x').addEventListener('click', function () { el.remove(); }); // hide for this visit only
    // On the game table, step aside after a while so it never sits over play.
    if (file === 'index.html' || file === '') setTimeout(function () { if (el.isConnected) { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 320); } }, 12000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 900); }); else setTimeout(mount, 900);
})();
