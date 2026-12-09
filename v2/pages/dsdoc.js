(function () {
  'use strict';
  const O = window.OPUS, $ = s => document.querySelector(s);
  O.dict({
    'ds.title': ['Bloom 设计系统 · 深圳花牌 v2', 'Bloom design system · 3Card Royale v2'],
    'ds.eyebrow': ['Bloom 设计系统 · v4', 'Bloom design system · v4'],
    'ds.h1': ['让每一张牌<br>都开出花', 'Every card,<br>in bloom'],
    'ds.lead': ['v4 保留深圳花牌的全部品牌锚点——红花、金牌、绿牌、主板——在其上重建令牌、组件与动效：三层令牌、一个文件、两种光线，牌永远是画面的主角。', 'v4 keeps every brand anchor — flower red, card gold, plate green, board green — and rebuilds tokens, components and motion on top: three tiers, one file, two lights, and the cards always take centre stage.'],
    'ds.chipLayers': ['3 层令牌 · @layer 级联', '3 token tiers · @layer cascade'],
    'ds.chipComp': ['21 个组件', '21 components'],
    'ds.s.principles': ['原则', 'Principles'], 'ds.s.color': ['色彩', 'Colour'], 'ds.s.type': ['字体', 'Type'], 'ds.s.space': ['间距 · 圆角 · 阴影', 'Space · radius · elevation'], 'ds.s.motion': ['动效', 'Motion'],
    'ds.s.controls': ['控件', 'Controls'], 'ds.s.cards': ['牌', 'Playing cards'], 'ds.s.game': ['对局组件', 'Game components'], 'ds.s.changes': ['v3 → v4 变化', 'What changed from v3'],
    'ds.p1.t': ['牌是主角', 'Cards lead'], 'ds.p1.d': ['界面退后，牌向前。牌值更大、一眼可读；桌上的牌平贴，只有手里的牌浮起。', 'Chrome recedes, cards advance. Bigger ranks you read at a glance; cards on the table lie flat, only your hand floats.'],
    'ds.p2.t': ['一眼读懂局势', 'Read the table at a glance'], 'ds.p2.d': ['选牌时立刻显示花样与分数，防守时直接预告结果：受几伤、得几次换牌。不用心算，也不用翻规则。', 'Selecting shows hand type and score instantly; defending previews the result — damage taken or swaps earned. No mental arithmetic.'],
    'ds.p3.t': ['动作有回应', 'Every action answers'], 'ds.p3.d': ['牌从手里飞向桌面、伤牌落下时苞片绽开、按钮按下有回弹。动效讲清因果，并完整尊重“减少动态效果”。', 'Cards fly from hand to table, bracts pop as wounds land, buttons spring back. Motion explains cause and effect and fully respects reduced-motion.'],
    'ds.p4.t': ['一套令牌，两种光线', 'One token set, two lights'], 'ds.p4.d': ['原始色阶 → 语义令牌 → 组件变量。明暗主题只切换语义层，组件代码零分支。', 'Primitive ramps → semantic tokens → component variables. Themes only swap the semantic tier; components never branch.'],
    'ds.color.d': ['品牌锚点一个不改；新增 16 阶板绿、10 阶红花、9 阶金，用于状态、层级和对比度微调。', 'Brand anchors are untouched; new 16-step board green, 10-step flower and 9-step gold ramps cover states, hierarchy and contrast tuning.'],
    'ds.color.brand': ['品牌锚点', 'Brand anchors'], 'ds.color.ramps': ['原始色阶', 'Primitive ramps'], 'ds.color.semantic': ['语义令牌（实时读取当前主题）', 'Semantic tokens (live from current theme)'],
    'ds.color.semanticD': ['切换右上角主题，下面的值会跟着变化。组件只引用这一层。', 'Switch the theme and these values follow. Components only reference this tier.'],
    'ds.type.d': ['系统黑体保证中文清晰；1.25 比例的字阶，展示级字号随视口流动。数字统一等宽，分数与牌值使用 Archivo 800。', 'System sans for crisp CJK; a 1.25 scale with fluid display sizes. Numerals are tabular; scores and ranks use Archivo 800.'],
    'ds.type.rank': ['牌值字体 · SZ Rank', 'Rank face · SZ Rank'], 'ds.type.rankD': ['Archivo 800 十三字形子集（OFL），v4 起也用于分数与级数。', 'Archivo 800, 13-glyph subset (OFL). From v4 it also sets scores and levels.'],
    'ds.space.d': ['4 px 基线；圆角 4 → 32 共六级；阴影用墨绿着色，暗色主题自动加深。', '4 px baseline; six radii from 4 to 32; shadows tinted with ink and deepened automatically in dark.'],
    'ds.space.spacing': ['间距', 'Spacing'], 'ds.space.radius': ['圆角', 'Radius'], 'ds.space.elev': ['阴影', 'Elevation'],
    'ds.motion.d': ['四档时长、三条曲线。回弹曲线只用于“被手拿起”的东西：选中的牌、开关、提示。', 'Four durations, three curves. The spring is reserved for things you pick up: selected cards, switches, toasts.'],
    'ds.motion.play': ['播放对比', 'Play comparison'], 'ds.motion.reduce': ['系统开启“减少动态效果”时全部时长归零。', 'All durations drop to zero under reduced motion.'],
    'ds.controls.d': ['所有可点区域 ≥ 44 px；聚焦统一使用红花双环；禁用态降低不透明度并移除阴影。', 'Every target ≥ 44 px; focus is one flower double-ring everywhere; disabled lowers opacity and drops shadows.'],
    'ds.c.buttons': ['按钮', 'Buttons'], 'ds.c.primary': ['开始对局', 'Start game'], 'ds.c.secondary': ['再练一次', 'Practise again'], 'ds.c.default': ['默认', 'Default'], 'ds.c.ghost': ['跳过', 'Skip'], 'ds.c.gold': ['换牌', 'Swap'],
    'ds.c.large': ['进攻 · 同花 3 分', 'Attack · Flush 3'], 'ds.c.small': ['小按钮', 'Small'], 'ds.c.disabled': ['不可用', 'Disabled'], 'ds.c.loading': ['思考中', 'Thinking'],
    'ds.c.inputs': ['输入', 'Inputs'], 'ds.c.easy': ['轻松', 'Easy'], 'ds.c.standard': ['标准', 'Standard'], 'ds.c.fast': ['快速', 'Fast'], 'ds.c.opt1': ['AI · 标准', 'AI · Standard'], 'ds.c.opt2': ['AI · 轻松', 'AI · Easy'],
    'ds.c.sw': ['自动继续', 'Auto-continue'], 'ds.c.swHelp': ['结算后 1.2 秒进入下一步', 'Advance 1.2 s after each result'],
    'ds.c.chip': ['第 1 局', 'Game 1'], 'ds.c.yourTurn': ['轮到你', 'Your turn'], 'ds.c.oppTurn': ['对手进攻', 'Opponent attacks'], 'ds.c.win': ['防守成功', 'Defended'],
    'ds.c.nav': ['导航与展开', 'Navigation & disclosure'], 'ds.c.tab1': ['对局', 'Table'], 'ds.c.tab2': ['记录', 'Log'], 'ds.c.tab3': ['规则', 'Rules'],
    'ds.c.acc1': ['花牌是什么？', 'What is the flower card?'], 'ds.c.acc1d': ['本局共用的红桃百搭牌，首局为 ♥2。', 'The shared heart wildcard for this game — ♥2 in game one.'],
    'ds.c.acc2': ['伤牌可以出吗？', 'Can I play wound cards?'], 'ds.c.acc2d': ['可以，与手牌混用；打出后原位补回，不回血。', 'Yes, mixed with your hand; the slot refills and the wound stays.'],
    'ds.c.feedback': ['反馈', 'Feedback'], 'ds.c.feedbackD': ['轻提示从底部弹出、不打断操作；浮层在手机上变成底部抽屉，可点背景关闭。', 'Toasts rise from the bottom without blocking; sheets become bottom drawers on phones and close on backdrop tap.'],
    'ds.c.toast': ['显示轻提示', 'Show toast'], 'ds.c.sheet': ['打开浮层', 'Open sheet'], 'ds.c.toastMsg': ['已复制对局种子', 'Game seed copied'],
    'ds.c.sheetT': ['浮层', 'Sheet'], 'ds.c.sheetD': ['桌面居中，手机变为底部抽屉；Esc、关闭按钮或点击背景都能关闭。', 'Centred on desktop, a bottom drawer on phones; closes with Esc, the close button, or a backdrop tap.'], 'ds.c.confirm': ['确定', 'Confirm'],
    'ds.cards.d': ['一个组件、四个尺寸、八种状态。尺寸只改一个变量 --pc-w，内部全部按 em 缩放。', 'One component, four sizes, eight states. Size is a single --pc-w variable; everything inside scales in em.'],
    'ds.cards.sizes': ['尺寸 xs · sm · md · lg', 'Sizes xs · sm · md · lg'], 'ds.cards.states': ['状态', 'States'],
    'ds.cards.try': ['试一试：点选 3–5 张', 'Try it: pick 3–5 cards'], 'ds.cards.tryD': ['评估徽章实时显示花样与分数，使用与正式对局相同的规则引擎。♥2 是花牌。', 'The badge evaluates live with the same engine as real games. ♥2 is the flower card.'],
    'ds.st.default': ['默认', 'Default'], 'ds.st.selected': ['选中', 'Selected'], 'ds.st.hint': ['提示', 'Hint'], 'ds.st.target': ['可换目标', 'Swap target'], 'ds.st.source': ['交出', 'Giving'], 'ds.st.dim': ['不可用', 'Unavailable'], 'ds.st.wild': ['花牌', 'Flower card'], 'ds.st.back': ['牌背', 'Back'],
    'ds.game.d': ['局势信息全部组件化：伤势苞片、升级轨道、评估徽章与结果预告。', 'All table state is componentised: wound bracts, level track, evaluation badge and outcome preview.'],
    'ds.g.petals': ['伤势苞片', 'Wound bracts'], 'ds.g.track': ['升级轨道', 'Level track'], 'ds.g.trackD': ['红点是你，金点是对手；同级时两色各半。', 'Red is you, gold is the opponent; a split dot when level.'],
    'ds.g.eval': ['评估徽章', 'Evaluation badge'], 'ds.g.outcome': ['结果预告', 'Outcome preview'],
    'ds.g.you': ['你', 'You'], 'ds.g.opp': ['对手', 'Opponent'], 'ds.g.pick': ['再选 1 张', 'Pick 1 more'], 'ds.g.invalid': ['四张须同点', '4 cards must match'],
    'ds.o.damage': ['将受到 {n} 伤', 'You take {n} damage'], 'ds.o.swap': ['将获得 {n} 次换牌', 'You earn {n} swaps'], 'ds.o.none': ['完全同点 · 无事发生', 'Exact tie · nothing happens'], 'ds.o.hit': ['对手 +{n} 伤', 'Opponent +{n}'],
    'ds.changes.d': ['以经典版（Codex 实现的 Design System v3）为基线。', 'Baseline: the Classic site (Design System v3, built by Codex).'],
    'ds.ch.h1': ['维度', 'Area'], 'ds.ch.h2': ['v3 经典版', 'v3 Classic'], 'ds.ch.h3': ['v2（Bloom v4）', 'v2（Bloom v4）'],
  });

  const CHANGES = [
    [['令牌结构', 'Token structure'], ['牌桌页加载 36 个样式表（约 390 KB），靠加载顺序与 :root body :is() 提权层层覆盖；tokens.css 注明“最后加载，覆盖所有早期调色层”', 'The table page loads 36 stylesheets (~390 KB) layered by load order and :root body :is() specificity; tokens.css is “loaded last, supersedes every earlier palette”'], ['原始 → 语义 → 组件三层，@layer 控制级联；每页 4 个样式表，全站合计约 83 KB', 'Primitive → semantic → component, cascade governed by @layer; 4 stylesheets per page, ~83 KB for the whole site']],
    [['色彩', 'Colour'], ['组件页展示 7 个色块', 'Component page shows 7 swatches'], ['品牌锚点不变，扩展为 3 条色阶共 35 阶 + 40 余个语义令牌', 'Same anchors, expanded to 3 ramps (35 steps) and 40+ semantic tokens']],
    [['牌面', 'Card face'], ['单角标，花色为右下水印', 'Single index, suit as a corner watermark'], ['保留单角标 + 水印的读法（叠放时也能看清），牌值放大到 0.4 倍牌宽；花牌金面 + 花形角标；10 种状态', 'Keeps the single index + watermark (readable when overlapped), rank enlarged to 0.4× card width; gold flower-card face with a flower tag; 10 states']],
    [['牌桌', 'Table'], ['分隔线划出对手 / 对战区 / 你三段', 'Divider lines split opponent / battle / you'], ['同样三段，对战区加底色；空位用等大的虚线牌位占住，出牌后不跳动；桌上的牌平贴，手牌浮起', 'Same three bands, battle band tinted; empty slots hold same-size ghost cards so nothing jumps; table cards flat, hand cards float']],
    [['选牌反馈', 'Selection feedback'], ['选中后在操作条显示花样与分数（如“高牌 · 0 分”）', 'Shows hand and score in the action bar (e.g. “High card · 0”)'], ['同时在对战区实时亮出、防守时预告受几伤或得几次换牌、主按钮文案同步，H 一键选中建议', 'Also previews in the battle slot, forecasts wounds or swaps when defending, mirrors it on the main button; H selects the suggestion']],
    [['动效', 'Motion'], ['分散在多个 motion 文件', 'Spread across several motion files'], ['一套规则：换区的牌飞过去、新牌从牌库来、离桌的牌回到牌堆；纯布局变化不做动画', 'One rule set: cards changing zone fly, new cards come from the deck, leaving cards return to the pile; pure layout shifts never animate']],
    [['效率', 'Efficiency'], ['空格 / Enter / 方向键操作焦点牌', 'Space / Enter / arrows on the focused card'], ['数字键直选、Enter 出牌、H 提示（再按选中）、S 排序、L 记录', 'Number keys pick directly, Enter plays, H hints (again to select), S sorts, L log']],
    [['多语言', 'Languages'], ['5 种语言', '5 languages'], ['2 种语言（简中 / English），字典式扩展', '2 languages (zh / en), dictionary-based and extendable']],
  ];

  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  function render() {
    const L = O.lang === 'zh' ? 0 : 1;
    // hero
    $('#hero-cards').innerHTML = [[12, -16, -70, 6], [13, 0, 0, 0], [25, 16, 70, 6]].map(([id, rot, x, y], i) =>
      O.card(id, { size: 'lg', wild: id === 13, attrs: ' style="transform:translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg);z-index:' + (i === 1 ? 2 : 1) + '"' })).join('');
    $('#pr-1').innerHTML = O.card(51, { size: 'xs' });
    $('#pr-2').innerHTML = O.ICON.sparkle; $('#pr-3').innerHTML = O.ICON.swap; $('#pr-4').innerHTML = O.ICON.auto;

    const brand = [['红花', 'Flower', '#C5416B', ['花、你、主按钮、选中', 'Flower, you, primary, selection']], ['金牌', 'Card gold', '#ECCE80', ['标志、牌背、花牌', 'Mark, card back, flower card']], ['对手金', 'Opponent', '#D6A41C', ['对手身份与标记', 'Opponent identity']],
      ['绿牌', 'Plate green', '#EDF4EF', ['昼 · 页面底色', 'Day · page']], ['主板', 'Board green', '#0C2118', ['夜 · 页面底色', 'Night · page']], ['电路板绿', 'Circuit', '#16765F', ['成功、品牌页', 'Success, brand']]];
    $('#brand-swatches').innerHTML = brand.map(([zh, en, hex, use]) => '<div class="ds-swatch"><div class="ds-swatch__chip" style="background:' + hex + '"></div><div class="ds-swatch__meta"><b>' + (L ? en : zh) + '</b><code>' + hex + '</code><span>' + use[L] + '</span></div></div>').join('');

    const ramps = [['Board', 'g', [0, 25, 50, 100, 150, 200, 300, 400, 500, 600, 700, 750, 800, 850, 900, 950]], ['Flower', 'f', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]], ['Gold', 'au', [50, 100, 200, 300, 400, 500, 600, 700, 800]]];
    $('#ramps').innerHTML = ramps.map(([name, p, steps]) => '<div class="ds-ramp"><b>' + name + '</b><div class="ds-ramp__steps">' + steps.map((s, i) => '<span style="background:var(--' + p + '-' + s + ');color:' + (i < steps.length / 2 ? '#10231b' : '#fff') + '">' + s + '</span>').join('') + '</div></div>').join('');

    const sem = ['--bg', '--bg-alt', '--surface', '--surface-raised', '--text', '--text-2', '--text-3', '--border', '--accent', '--accent-text', '--accent-soft', '--gold', '--gold-text', '--opponent', '--success', '--felt-1'];
    $('#semantic').innerHTML = sem.map(n => '<div class="ds-token"><i style="background:var(' + n + ')"></i><div><code>' + n + '</code><span>' + css(n) + '</span></div></div>').join('');

    const scale = [['--text-5xl', '花牌开局'], ['--text-4xl', '一攻一守'], ['--text-3xl', '进攻掉血，防守换牌'], ['--text-2xl', '从 2 到 A，过关开花'], ['--text-xl', '八张手牌，选三张出牌'], ['--text-lg', '同花顺 4 分对三炸 5 分，进攻胜一分'], ['--text-md', '伤牌可以和手牌混用，打出后原位补回新牌，伤势不回退。'], ['--text-sm', '花牌即本局共用的红桃百搭牌'], ['--text-xs', 'BLOOM · DESIGN SYSTEM v4']];
    const scaleEn = ['Flower game', 'Attack, defend', 'Attack hurts, defence swaps', 'From 2 to A, then bloom', 'Eight cards, play three', 'Straight flush 4 vs trips 5 — attack wins by one', 'Wound cards mix with your hand; the slot refills and the wound stays.', 'The flower card is the shared heart wildcard', 'BLOOM · DESIGN SYSTEM v4'];
    $('#type-scale').innerHTML = scale.map(([v, s], i) => '<div class="ds-type__row"><code>' + v + ' · ' + css(v).replace(/^clamp\((.*)\)$/, 'fluid') + '</code><p style="font-size:var(' + v + ');font-weight:' + (i < 4 ? 700 : 400) + ';letter-spacing:' + (i < 3 ? '-0.03em' : '0') + '">' + (L ? scaleEn[i] : s) + '</p></div>').join('');

    $('#spacing').innerHTML = [1, 2, 3, 4, 6, 8, 12, 16].map(n => '<div><span>space-' + n + '</span><i style="width:' + css('--space-' + n) + '"></i></div>').join('');
    $('#radius').innerHTML = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(r => '<div><i style="border-radius:var(--radius-' + r + ')"></i>' + r + ' · ' + css('--radius-' + r) + '</div>').join('');
    $('#elev').innerHTML = ['xs', 'sm', 'md', 'lg', 'xl', 'card-lift'].map(e => '<div><i style="box-shadow:var(--shadow-' + e + ')"></i>' + e + '</div>').join('');

    $('#motion-lanes').innerHTML = [['--ease-standard', '--dur-base'], ['--ease-out', '--dur-slow'], ['--ease-spring', '--dur-slower']].map(([e, d]) =>
      '<div class="ds-lane"><code>' + e.slice(2) + '<br>' + d.slice(2) + ' · ' + css(d) + '</code><div class="ds-lane__track" style="--e:var(' + e + ');--d:var(' + d + ')">' + O.card(12, { size: 'xs' }) + '</div></div>').join('');

    $('#icon-row').innerHTML = ['bulb', 'sort', 'log', 'gear', 'restart'].map((k, i) => '<button class="o-icon-btn"' + (i === 0 ? ' aria-pressed="true"' : '') + ' aria-label="' + k + '">' + O.ICON[k] + '</button>').join('');
    document.querySelectorAll('#demo-sheet [data-o-close].o-icon-btn').forEach(b => { b.innerHTML = O.ICON.close; });

    $('#card-sizes').innerHTML = ['xs', 'sm', 'md', 'lg'].map((s, i) => O.card([38, 22, 51, 25][i], { size: s })).join('');
    const st = [['default', ''], ['selected', 'is-selected'], ['hint', 'is-hint'], ['target', 'is-target'], ['source', 'is-source'], ['dim', 'is-dim'], ['wild', ''], ['back', '']];
    $('#card-states').innerHTML = st.map(([k, cls], i) => '<figure>' + (k === 'back' ? O.back({ size: 'sm' }) : O.card(k === 'wild' ? 13 : [12, 25, 38, 44, 30, 2][i] ?? 12, { size: 'sm', cls, wild: k === 'wild' })) + '<figcaption>' + O.t('ds.st.' + k) + '</figcaption></figure>').join('');

    renderTry();

    $('#petals-demo').innerHTML = [[0, ''], [2, ''], [4, ' o-petals--opp'], [6, ' o-petals--opp']].map(([n, c], i) => '<div class="o-row" style="justify-content:space-between"><span style="font-size:14px;font-weight:600">' + O.t(c ? 'ds.g.opp' : 'ds.g.you') + ' · ' + n + '/5</span>' + petals(n, c) + '</div>').join('');
    $('#track-demo').innerHTML = Array.from({ length: 13 }, (_, i) => { const lv = i + 2; return '<span class="' + (lv === 7 ? 'is-me ' : '') + (lv === 4 ? 'is-opp' : '') + '"><em>' + O.rankLabel(lv) + '</em></span>'; }).join('');
    const e1 = O.evalPlay([4, 30, 43], 2), e2 = O.evalPlay([41, 45, 49], 2);
    $('#eval-demo').innerHTML = badge(e1) + badge(e2, 'opp') + '<span class="o-eval" data-tone="muted"><span class="o-eval__score">·</span>' + O.t('ds.g.pick') + '</span>';
    $('#outcome-demo').innerHTML = '<span class="o-outcome" data-tone="bad">' + O.t('ds.o.damage', { n: 2 }) + '</span><span class="o-outcome" data-tone="good">' + O.t('ds.o.swap', { n: 1 }) + '</span><span class="o-outcome" data-tone="neutral">' + O.t('ds.o.none') + '</span>';

    $('#changes-table').innerHTML = '<thead><tr><th>' + O.t('ds.ch.h1') + '</th><th>' + O.t('ds.ch.h2') + '</th><th>' + O.t('ds.ch.h3') + '</th></tr></thead><tbody>' + CHANGES.map(r => '<tr><td>' + r[0][L] + '</td><td>' + r[1][L] + '</td><td>' + r[2][L] + '</td></tr>').join('') + '</tbody>';
  }

  function petals(n, cls = '') {
    return '<span class="o-petals' + cls + '" aria-label="' + n + '/5">' + Array.from({ length: 5 }, (_, i) => '<i class="' + (i < n ? 'is-on is-old' : '') + '"></i>').join('') + (n > 5 ? '<b>+' + (n - 5) + '</b>' : '') + '</span>';
  }
  function badge(e, tone) {
    if (!e) return '';
    return '<span class="o-eval"' + (tone ? ' data-tone="' + tone + '"' : '') + '><span class="o-eval__score">' + e.score + '</span>' + e.label + '</span>';
  }

  // Try-it hand
  const TRY = [13, 12, 25, 38, 44, 45, 46, 3];
  const picked = new Set([12, 25]);
  function renderTry() {
    $('#try-hand').innerHTML = TRY.map(id => O.card(id, { size: 'md', tag: 'button', wild: id === 13, cls: picked.has(id) ? 'is-selected' : '', attrs: ' aria-pressed="' + picked.has(id) + '"' })).join('');
    const cards = [...picked], e = O.evalPlay(cards, 2);
    let html;
    if (e) html = badge(e);
    else if (cards.length < 3) html = '<span class="o-eval" data-tone="muted"><span class="o-eval__score">' + cards.length + '</span>' + O.t('ds.g.pick').replace('1', 3 - cards.length) + '</span>';
    else html = '<span class="o-eval" data-tone="muted"><span class="o-eval__score">!</span>' + O.t('ds.g.invalid') + '</span>';
    $('#try-eval').innerHTML = html;
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('#try-hand .o-pc'); if (c) { const id = +c.dataset.cid; picked.has(id) ? picked.delete(id) : picked.size < 5 && picked.add(id); renderTry(); }
    const s = e.target.closest('#seg-demo button'); if (s) s.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === s)));
    const tb = e.target.closest('#tabs-demo button'); if (tb) tb.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b === tb)));
    if (e.target.closest('#toast-demo')) O.toast(O.ICON.check.replace('<svg', '<svg width="16" height="16"') + O.t('ds.c.toastMsg'));
    if (e.target.closest('#sheet-demo')) O.openSheet('#demo-sheet');
    if (e.target.closest('#play-motion')) {
      document.querySelectorAll('.ds-lane__track').forEach(t => { t.classList.remove('is-go'); void t.offsetWidth; t.classList.add('is-go'); });
    }
  });
  document.addEventListener('o:ready', render);
  document.addEventListener('o:lang', render);
  document.addEventListener('o:theme', () => { if ($('#semantic')) render(); });
})();
