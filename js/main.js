/* 主程式：把全域狀態接到每個章節的互動元件 */
(function () {
  'use strict';
  var App = window.App;
  var store = App.store, calc = App.calc, C = App.content;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }
  function quadName(map, q) {
    if (q === 'center') return '平衡點（交會處）';
    if (q === 'x0') return '左右交界';
    if (q === 'y0') return '上下交界';
    return map[q].name;
  }
  function fmt(n) { return calc.signed(n); }

  /* ───────── 滑桿 ───────── */
  var SLIDERS = {
    workGain: { label: '工作帶來的非金錢收穫', ends: ['0 完全沒有收穫', '10 非常有收穫'], tone: 'nourish' },
    workCost: { label: '工作所造成的身心消耗', ends: ['0 幾乎沒有消耗', '10 極度消耗'], tone: 'drain' },
    relativeIncome: { label: '主觀相對收入感受', ends: ['0 遠低於比較對象', '5 相近', '10 遠高於比較對象'], tone: 'compare' },
    incomeSufficiency: { label: '收入充足感', ends: ['0 完全不足以支持需求', '5 勉強足夠', '10 充分支持想要的生活'], tone: 'money' },
    perceivedFairness: { label: '報酬公平感', ends: ['0 與付出非常不相稱', '10 非常相稱'], tone: 'money' },
    comparisonConcern: { label: '對社會比較的在意程度', ends: ['0 幾乎不在意', '10 非常在意'], tone: 'compare' }
  };
  var sliderInputs = [];
  var sid = 0;

  function readKey(s, key) {
    if (key.indexOf('ideal.') === 0) return s.idealWork[key.slice(6)];
    return s[key];
  }

  $$('.slider[data-slider]').forEach(function (box) {
    var key = box.getAttribute('data-slider');
    var base = SLIDERS[key.replace('ideal.', '')];
    var id = 'sl-' + (++sid);
    var label = box.getAttribute('data-label') || base.label;
    box.setAttribute('data-tone', base.tone);
    box.innerHTML =
      '<div class="slider-head"><label for="' + id + '">' + esc(label) + '</label><output for="' + id + '" aria-hidden="true"></output></div>' +
      '<input type="range" id="' + id + '" min="0" max="10" step="1">' +
      '<div class="slider-ends" aria-hidden="true">' + base.ends.map(function (e) { return '<span>' + esc(e) + '</span>'; }).join('') + '</div>';
    var input = $('input', box);
    var out = $('output', box);
    input.addEventListener('input', function () {
      var v = Number(input.value);
      if (key.indexOf('ideal.') === 0) {
        var p = {}; p[key.slice(6)] = v; store.setIdeal(p);
      } else {
        var patch = {}; patch[key] = v; store.set(patch, { manual: true, source: 'slider' });
      }
    });
    sliderInputs.push({ key: key, input: input, out: out, base: base });
  });

  function updateSliders(s) {
    sliderInputs.forEach(function (o) {
      var v = readKey(s, o.key);
      if (Number(o.input.value) !== v || o.input.value === '') o.input.value = v;
      o.out.textContent = v;
      o.input.style.setProperty('--pct', (v * 10) + '%');
      o.input.setAttribute('aria-valuetext', v + ' 分（0 為' + o.base.ends[0].replace(/^0 /, '') + '，10 為' + o.base.ends[o.base.ends.length - 1].replace(/^10 /, '') + '）');
    });
  }

  /* ───────── 天平 ───────── */
  var balance = (function () {
    var host = $('#balance');
    host.innerHTML =
      '<svg viewBox="0 0 400 250" role="img" aria-labelledby="balTitle"><title id="balTitle">非金錢收穫與身心消耗的天平</title>' +
      '<path d="M200 74 L200 222" stroke="#303830" stroke-width="3"/>' +
      '<path d="M160 230 L240 230 L200 214 Z" fill="#303830"/>' +
      '<g class="beam" style="transform-box:view-box;transform-origin:200px 74px"><rect x="48" y="71" width="304" height="6" rx="3" fill="#303830"/></g>' +
      '<circle cx="200" cy="74" r="7" fill="#F7F4ED" stroke="#303830" stroke-width="3"/>' +
      panG('L', '#91A98B', '#D9E5D4', '非金錢收穫') + panG('R', '#C79885', '#EAD6D0', '身心消耗') +
      '</svg>';
    function panG(side, c, light, name) {
      return '<g class="pan-g" id="pan' + side + '">' +
        '<path d="M0 0 L-44 70 M0 0 L44 70" stroke="#77786F" stroke-width="1.2"/>' +
        '<g class="blocks"></g>' +
        '<path d="M-54 70 Q0 96 54 70 Z" fill="' + light + '" stroke="' + c + '" stroke-width="2"/>' +
        '<text class="pan-lab" x="0" y="118" text-anchor="middle" font-size="14" fill="#303830">' + name + '</text>' +
        '<text class="pan-val" x="0" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="#303830" font-family="Noto Serif TC, serif"></text>' +
        '</g>';
    }
    var beam = $('.beam', host), L = $('#panL', host), R = $('#panR', host);
    function blocks(g, n, color) {
      var b = $('.blocks', g), html = '';
      for (var i = 0; i < n; i++) {
        var row = Math.floor(i / 5), col = i % 5;
        html += '<rect x="' + (-35 + col * 14) + '" y="' + (58 - row * 10) + '" width="12" height="8" rx="2" fill="' + color + '"/>';
      }
      b.innerHTML = html;
    }
    return function (s) {
      var th = Math.max(-22, Math.min(22, (s.workCost - s.workGain) * 2.2));
      var r = th * Math.PI / 180;
      beam.style.transform = 'rotate(' + th + 'deg)';
      L.style.transform = 'translate(' + (200 - 150 * Math.cos(r)) + 'px,' + (74 - 150 * Math.sin(r)) + 'px)';
      R.style.transform = 'translate(' + (200 + 150 * Math.cos(r)) + 'px,' + (74 + 150 * Math.sin(r)) + 'px)';
      blocks(L, s.workGain, '#91A98B');
      blocks(R, s.workCost, '#C79885');
      $('.pan-val', L).textContent = s.workGain;
      $('.pan-val', R).textContent = s.workCost;
      var net = calc.net(s);
      var verdict = net > 0 ? '正值：工作整體上偏向<b>滋養</b>' : net < 0 ? '負值：工作整體上偏向<b>消耗</b>' : '零：收穫與消耗<b>大致平衡</b>';
      $('#formula').innerHTML =
        '<span class="f-eq">工作非金錢淨收益 ＝ 非金錢收穫 − 身心消耗</span>' +
        '<span class="f-num">' + s.workGain + ' − ' + s.workCost + ' ＝ ' + fmt(net) + '</span>' +
        '<span class="f-verdict">' + verdict + '</span>';
    };
  })();

  /* ───────── 象限說明（第 03 章） ───────── */
  function renderQuadDetail(q) {
    var d = C.WORK_QUADRANTS[q];
    var li = function (arr) { return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    $('#workQuadDetail').innerHTML =
      '<h3>' + d.name + '</h3><p class="qd-short">' + d.short + '</p>' +
      '<p>' + d.meaning + '</p>' +
      '<div class="qd-grid">' +
      '<div><h4>可能的生活樣貌</h4><p>' + d.life + '</p></div>' +
      '<div><h4>潛在優勢</h4>' + li(d.strengths) + '</div>' +
      '<div><h4>潛在風險</h4>' + li(d.risks) + '</div>' +
      '<div><h4>可以思考的問題</h4>' + li(d.questions) + '</div>' +
      '<div><h4>可能的改善方向</h4>' + li(d.directions) + '</div>' +
      '</div>';
  }
  App.Quadrant.create($('#chartWorkStatic'), { kind: 'work', clickable: true, hideDot: true, title: '工作四象限（可點擊查看說明）', onSelect: renderQuadDetail });

  /* ───────── 拖曳更新規則 ───────── */
  function applyWorkXY(targetX, y) {
    var s = store.get();
    var cost = s.workCost, gain = cost + targetX;
    // 優先維持消耗值、調整收穫值；超出範圍時再調整消耗值
    if (gain > 10) { gain = 10; cost = 10 - targetX; }
    else if (gain < 0) { gain = 0; cost = -targetX; }
    store.set({ workGain: gain, workCost: cost, relativeIncome: y + 5 }, { manual: true, source: 'drag' });
  }
  function applyIncomeXY(x, y) {
    store.set({ incomeSufficiency: x + 5, relativeIncome: y + 5 }, { manual: true, source: 'drag' });
  }

  var chartWork = App.Quadrant.create($('#chartWork'), { kind: 'work', interactive: true, title: '我的工作在哪裡：互動式工作四象限', onMove: applyWorkXY });
  var chartIncome = App.Quadrant.create($('#chartIncome'), { kind: 'income', interactive: true, title: '收入心理感受四象限', onMove: applyIncomeXY });
  var miniWork = App.Quadrant.create($('#miniWork'), { kind: 'work', interactive: true, compact: true, title: '整合面板：工作四象限', onMove: applyWorkXY });
  var miniIncome = App.Quadrant.create($('#miniIncome'), { kind: 'income', interactive: true, compact: true, title: '整合面板：收入四象限', onMove: applyIncomeXY });
  /* 手機上兩張小四象限改為切換顯示 */
  $$('[data-mini]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-mini');
      $('#miniCharts').setAttribute('data-show', k);
      $$('[data-mini]').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  });

  /* ───────── 第 04 章：讀數、理想工作、記錄位置 ───────── */
  var GENERIC_Q = ['如果只能調整一件事，我會先改變收穫、消耗，還是比較對象？', '這個位置是暫時的，還是已經持續一段時間？'];

  function renderWorkReadout(s) {
    var x = calc.net(s), y = calc.relY(s), q = calc.quadrant(x, y);
    var name = quadName(C.WORK_QUADRANTS, q);
    var body, qs;
    if (typeof q === 'number') {
      var d = C.WORK_QUADRANTS[q];
      body = '<p>' + d.meaning + '</p><p class="muted">' + d.life + '</p>';
      qs = d.questions;
    } else {
      body = '<p>' + C.BOUNDARY_TEXT[q] + '</p><p class="muted">交界不屬於任何一個象限。小小的變化，就可能讓位置往不同方向移動。</p>';
      qs = ['此刻讓我覺得「剛好打平」的，是哪些收穫與哪些消耗？', GENERIC_Q[0]];
    }
    $('#workReadout').innerHTML =
      '<div class="ro-stats">' +
      '<div class="ro-stat"><span class="k">工作非金錢淨收益</span><span class="v">' + fmt(x) + '</span></div>' +
      '<div class="ro-stat"><span class="k">相對收入感受</span><span class="v">' + fmt(y) + '</span></div>' +
      '<div class="ro-stat"><span class="k">目前所在</span><span class="v" style="font-size:1rem">' + name + '</span></div>' +
      '</div>' +
      '<p class="ro-quad">' + name + (typeof q === 'number' ? '<span class="tag" style="background:var(--q' + q + ')">' + C.WORK_QUADRANTS[q].short + '</span>' : '') + '</p>' +
      body +
      '<p class="r-title" style="font-family:var(--serif);font-weight:700;margin:.8em 0 0">個人反思</p>' +
      '<ul class="ro-q">' + qs.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }

  var idealBtn = $('#toggleIdeal');
  idealBtn.addEventListener('click', function () {
    store.setIdeal({ enabled: !store.get().idealWork.enabled });
  });
  function renderIdeal(s) {
    var on = !!s.idealWork.enabled;
    idealBtn.setAttribute('aria-pressed', String(on));
    $('#idealPanel').hidden = !on;
    if (on) {
      var iw = s.idealWork;
      var dx = (iw.workGain - iw.workCost) - calc.net(s), dy = iw.relativeIncome - s.relativeIncome;
      var parts = [];
      parts.push('淨收益差距 ' + fmt(dx));
      parts.push('相對收入感受差距 ' + fmt(dy));
      var iq = calc.quadrant(iw.workGain - iw.workCost, iw.relativeIncome - 5);
      $('#idealGap').textContent = '理想位置：' + quadName(C.WORK_QUADRANTS, iq) + '。與目前相比，' + parts.join('、') + '。差距本身不是問題，而是可以思考：哪一段距離最值得先靠近？';
    }
  }

  $('#savePosition').addEventListener('click', function () {
    var s = store.get();
    var list = s.savedPositions.slice();
    var n = list.length ? list[list.length - 1].n + 1 : 1;
    var d = new Date();
    list.push({ n: n, gain: s.workGain, cost: s.workCost, rel: s.relativeIncome, t: d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() });
    if (list.length > 6) list.shift();
    store.set({ savedPositions: list }, { source: 'save' });
    toast('已記錄目前位置（第 ' + n + ' 筆）');
  });
  $('#savedList').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-del]');
    if (!b) return;
    var n = Number(b.getAttribute('data-del'));
    store.set({ savedPositions: store.get().savedPositions.filter(function (p) { return p.n !== n; }) }, { source: 'save' });
  });
  function renderSaved(s) {
    $('#savedWrap').hidden = !s.savedPositions.length;
    $('#savedList').innerHTML = s.savedPositions.map(function (p) {
      var q = calc.quadrant(p.gain - p.cost, p.rel - 5);
      return '<li><span><span class="sv-no">' + p.n + '</span>' + esc(p.t) + '｜收穫 ' + p.gain + '、消耗 ' + p.cost + '、相對收入 ' + p.rel + '（' + quadName(C.WORK_QUADRANTS, q) + '）</span>' +
        '<button type="button" data-del="' + p.n + '" aria-label="刪除第 ' + p.n + ' 筆記錄">刪除</button></li>';
    }).join('');
  }

  /* ───────── 第 06 章：收入讀數 ───────── */
  function renderIncomeReadout(s) {
    var x = calc.suffX(s), y = calc.relY(s), q = calc.quadrant(x, y);
    var name = quadName(C.INCOME_QUADRANTS, q);
    var body = typeof q === 'number'
      ? '<p>' + C.INCOME_QUADRANTS[q].meaning + '</p><p class="muted">可以思考：' + C.INCOME_QUADRANTS[q].question + '</p>'
      : '<p>' + C.BOUNDARY_TEXT_INCOME[q] + '</p>';
    $('#incomeReadout').innerHTML =
      '<div class="ro-stats">' +
      '<div class="ro-stat"><span class="k">收入充足感</span><span class="v">' + s.incomeSufficiency + '</span></div>' +
      '<div class="ro-stat"><span class="k">相對收入感受</span><span class="v">' + s.relativeIncome + '</span></div>' +
      '<div class="ro-stat"><span class="k">目前所在</span><span class="v" style="font-size:1rem">' + name + '</span></div>' +
      '</div>' + body;
  }

  /* ───────── 第 07 章：案例切換與流程播放 ───────── */
  $$('#caseViz .seg').forEach(function (b) {
    b.addEventListener('click', function () {
      var after = b.getAttribute('data-case') === 'after';
      $$('#caseViz .seg').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-pressed', String(on));
      });
      $('#caseFeel').style.setProperty('--v', after ? '.35' : '.75');
      $('#caseFeelText').textContent = after ? '好像沒那麼滿意了' : '還算滿意';
    });
  });
  var flowTimers = [];
  $('#flowPlay').addEventListener('click', function () {
    var flow = $('#flow');
    var steps = $$('[data-step]', flow);
    flowTimers.forEach(clearTimeout);
    if (reduceMotion) { flow.classList.remove('is-playing'); return; }
    steps.forEach(function (st) { st.classList.remove('is-lit'); });
    flow.classList.add('is-playing');
    steps.forEach(function (st, i) {
      flowTimers.push(setTimeout(function () { st.classList.add('is-lit'); }, 300 + i * 750));
    });
    flowTimers.push(setTimeout(function () { flow.classList.remove('is-playing'); }, 300 + steps.length * 750 + 1200));
  });

  /* ───────── 社會比較模擬器 ───────── */
  var refList = $('#refList');
  refList.innerHTML = C.REFERENCE_GROUPS.map(function (g) {
    return '<label><input type="radio" name="refgroup" value="' + g.id + '"><span>' + g.label + '</span></label>';
  }).join('');
  refList.addEventListener('change', function (e) {
    if (e.target.name !== 'refgroup') return;
    var s = store.get(), g = e.target.value;
    var saved = s.relativeByGroup[g];
    store.set({ referenceGroup: g, relativeIncome: typeof saved === 'number' ? saved : s.relativeIncome }, { manual: true, source: 'group' });
  });
  $('#customRef').addEventListener('input', function (e) { store.set({ customReference: e.target.value.slice(0, 30) }, { source: 'text' }); });
  // 已經填過實際收入的讀者，回來時直接展開
  if (store.get().myIncome || store.get().otherIncome) $('#simIncome').open = true;
  ['myIncome', 'otherIncome'].forEach(function (k) {
    $('#' + k).addEventListener('input', function (e) {
      var p = {}; p[k] = e.target.value; store.set(p, { source: 'text' });
    });
  });
  $('#currency').addEventListener('change', function (e) { store.set({ currency: e.target.value }, { source: 'text' }); });

  function groupLabel(s, id) {
    if (id === 'custom') return s.customReference ? s.customReference : '自訂比較對象';
    var g = C.REFERENCE_GROUPS.filter(function (x) { return x.id === id; })[0];
    return g ? g.label : id;
  }

  function renderSimulator(s) {
    $$('input[name=refgroup]').forEach(function (r) { r.checked = r.value === s.referenceGroup; });
    $('#customRefWrap').hidden = s.referenceGroup !== 'custom';
    if (document.activeElement !== $('#customRef')) $('#customRef').value = s.customReference;
    ['myIncome', 'otherIncome'].forEach(function (k) { if (document.activeElement !== $('#' + k)) $('#' + k).value = s[k]; });
    $('#currency').value = s.currency;

    var ids = C.REFERENCE_GROUPS.map(function (g) { return g.id; }).filter(function (id) { return typeof s.relativeByGroup[id] === 'number'; });
    $('#groupStrip').innerHTML = '<p class="gs-title">你對不同比較對象的相對收入感受（中線為「相近」）</p>' +
      ids.map(function (id) {
        var v = s.relativeByGroup[id];
        return '<div class="gs-row' + (id === s.referenceGroup ? ' is-current' : '') + '"><span>' + esc(groupLabel(s, id)) + '</span>' +
          '<span class="gs-track" aria-hidden="true"><span class="gs-dot" style="left:' + (v * 10) + '%"></span></span><span>' + v + '</span></div>';
      }).join('') +
      (ids.length < 2 ? '<p class="note" style="margin:.4em 0 0">切換到其他比較對象並調整感受，這裡會並列顯示。</p>' : '');

    var my = parseFloat(s.myIncome), other = parseFloat(s.otherIncome), calcEl = $('#incomeCalc');
    if (my > 0 && other > 0) {
      var PREFIX = { TWD: 'NT$', USD: 'US$', JPY: 'JP¥', HKD: 'HK$', EUR: '€' };
      var f = { format: function (n) { return (PREFIX[s.currency] || '') + ' ' + Math.round(n).toLocaleString('zh-TW'); } };
      var diff = other - my, ratio = other / my;
      var who = diff > 0 ? '比較對象比你多 ' + f.format(diff) : diff < 0 ? '你比比較對象多 ' + f.format(-diff) : '兩者相同';
      calcEl.innerHTML = '金額差距：' + who + '；比較對象的收入約為你的 <b>' + ratio.toFixed(2) + '</b> 倍。<br><span class="muted">這只是金額上的差距。它會不會帶來不滿，還取決於你是否覺得足夠、差距是否公平，以及你有多在意。</span>';
    } else {
      calcEl.innerHTML = '';
    }

    var lines = C.simulatorReflection(s);
    $('#simReflect').innerHTML = '<p class="note" style="margin-bottom:.5em">目前比較對象：' + esc(groupLabel(s, s.referenceGroup)) + '</p>' +
      lines.map(function (l) { return '<p>' + l + '</p>'; }).join('');
  }

  $$('[data-try]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = store.get(), kind = b.getAttribute('data-try'), note = '';
      if (kind === 'group') {
        var order = C.REFERENCE_GROUPS.map(function (g) { return g.id; }).filter(function (id) { return id !== 'custom'; });
        var next = order[(order.indexOf(s.referenceGroup) + 1) % order.length];
        var saved = s.relativeByGroup[next];
        store.set({ referenceGroup: next, relativeIncome: typeof saved === 'number' ? saved : s.relativeIncome }, { manual: true, source: 'group' });
        note = '已切換比較對象為「' + groupLabel(s, next) + '」。你的收入、充足感與公平感都沒有改變。如果你對這個群體的感受不同，請調整「相對收入感受」滑桿，觀察位置的變化。';
      } else if (kind === 'fair') {
        store.set({ perceivedFairness: 2 }, { manual: true });
        note = '收入充足感維持 ' + s.incomeSufficiency + '，公平感降到 2。生活資源沒有改變，但下方的反思方向可能已經不同。';
      } else {
        store.set({ relativeIncome: 3, incomeSufficiency: 8, perceivedFairness: 7, comparisonConcern: 2 }, { manual: true });
        note = '示範數值：相對收入感受 3、收入充足感 8、公平感 7、在意程度 2。相對偏低，但生活足夠、也接受差距。';
      }
      $('#tryNote').textContent = note;
      // 試用情境時展開「此刻可以思考的方向」，讓讀者看到反思的變化
      $('#simReflect').closest('details').open = true;
    });
  });

  /* ───────── 第 08 章：虛構案例與比較 ───────── */
  var personaList = $('#personaList');
  personaList.innerHTML = C.PERSONAS.map(function (p, i) {
    var v = p.values;
    return '<button type="button" class="persona-btn" data-persona="' + p.id + '" aria-pressed="false">' +
      '<span class="ptag" aria-hidden="true">' + p.tag + '</span><span>情境' + '一二三四五'[i] + '：' + p.name + '（虛構）' +
      '<small>收穫 ' + v.workGain + '・消耗 ' + v.workCost + '・相對 ' + v.relativeIncome + '・充足 ' + v.incomeSufficiency + '・公平 ' + v.perceivedFairness + '・在意 ' + v.comparisonConcern + '</small></span></button>';
  }).join('');
  personaList.addEventListener('click', function (e) {
    var b = e.target.closest('[data-persona]');
    if (!b) return;
    var p = C.PERSONAS.filter(function (x) { return x.id === b.getAttribute('data-persona'); })[0];
    var patch = Object.assign({}, p.values, { currentScenario: p.id });
    store.set(patch, { source: 'persona' });
    toast('已載入虛構案例：' + p.name);
  });
  var opts = '<option value="">（未選擇）</option>' + C.PERSONAS.map(function (p) { return '<option value="' + p.id + '">' + p.tag + '｜' + p.name + '</option>'; }).join('');
  $('#compareA').innerHTML = opts;
  $('#compareB').innerHTML = opts;
  var compare = ['', ''];
  $('#compareA').addEventListener('change', function (e) { compare[0] = e.target.value; render(store.get()); });
  $('#compareB').addEventListener('change', function (e) { compare[1] = e.target.value; render(store.get()); });
  function personaById(id) { return C.PERSONAS.filter(function (p) { return p.id === id; })[0]; }

  function renderCompare() {
    var a = personaById(compare[0]), b = personaById(compare[1]);
    var host = $('#compareTable');
    if (!a || !b || a === b) {
      host.innerHTML = (a && b && a === b) ? '<p class="note">請選擇兩個不同的案例。</p>' : '<p class="note">選擇兩個案例後，會在下方兩張小四象限中以菱形標示，並列出差異。</p>';
      return;
    }
    var rows = [['工作非金錢淨收益', a.values.workGain - a.values.workCost, b.values.workGain - b.values.workCost, true]];
    C.DIMENSIONS.forEach(function (d) { rows.push([d.label, a.values[d.key], b.values[d.key]]); });
    var html = '<table><thead><tr><th scope="col">維度</th><th scope="col">' + a.tag + '｜' + esc(a.name) + '</th><th scope="col">' + b.tag + '｜' + esc(b.name) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var same = r[1] === r[2];
        return '<tr' + (same ? ' class="same"' : '') + '><th scope="row">' + r[0] + (same ? '（相同）' : '') + '</th><td class="num">' + (r[3] ? fmt(r[1]) : r[1]) + '</td><td class="num">' + (r[3] ? fmt(r[2]) : r[2]) + '</td></tr>';
      }).join('') + '</tbody></table>';
    var ins = [];
    var av = a.values, bv = b.values;
    if (av.relativeIncome === bv.relativeIncome) ins.push('兩人的相對收入感受相同（' + av.relativeIncome + '），但工作非金錢淨收益分別是 ' + fmt(av.workGain - av.workCost) + ' 與 ' + fmt(bv.workGain - bv.workCost) + '：相同的收入感受，可能對應不同的工作滿足感。');
    if (av.incomeSufficiency === bv.incomeSufficiency) ins.push('兩人的收入充足感相同（' + av.incomeSufficiency + '），公平感卻是 ' + av.perceivedFairness + ' 與 ' + bv.perceivedFairness + '：相同的充足感，可能對應不同的公平感。');
    if (Math.abs(av.relativeIncome - bv.relativeIncome) >= 4) ins.push('相對收入感受差距明顯，但收入充足感分別是 ' + av.incomeSufficiency + ' 與 ' + bv.incomeSufficiency + '：賺得比較多，不一定比較夠。');
    if (!ins.length) ins.push('可以留意：哪些維度相近、哪些差異最大？差異最大的地方，往往也是兩種生活樣貌真正不同之處。');
    host.innerHTML = html + '<ul class="compare-insights">' + ins.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  }

  /* ───────── 第 08 章：整合面板 ───────── */
  function levelText(v, kind) {
    var L = {
      suff: ['完全不足', '明顯不足', '明顯不足', '偏緊', '略緊', '勉強足夠', '足夠', '足夠', '寬裕', '寬裕', '充分支持'],
      fair: ['非常不相稱', '明顯不相稱', '明顯不相稱', '偏不相稱', '略不相稱', '普通', '大致相稱', '大致相稱', '相稱', '相稱', '非常相稱'],
      concern: ['幾乎不在意', '不太在意', '不太在意', '稍微在意', '稍微在意', '中等', '有點在意', '有點在意', '相當在意', '相當在意', '非常在意']
    };
    return L[kind][v];
  }

  function renderDash(s) {
    var net = calc.net(s);
    var pct = Math.abs(net) * 5;
    $('#netBox').innerHTML =
      '<div class="nb-top"><span>工作非金錢淨收益</span><span class="nb-val">' + fmt(net) + '</span></div>' +
      '<div class="nb-track" aria-hidden="true"><span class="nb-fill" style="left:' + (net >= 0 ? 50 : 50 - pct) + '%;width:' + pct + '%;background:' + (net >= 0 ? 'var(--nourish)' : 'var(--drain)') + '"></span></div>' +
      '<div class="nb-ends"><span>−10 消耗大於收穫</span><span>+10 收穫大於消耗</span></div>';

    $('#bars').innerHTML = C.DIMENSIONS.map(function (d) {
      var v = s[d.key];
      return '<div class="br"><div class="br-head"><span>' + d.label + '</span><b>' + v + '</b></div>' +
        '<div class="br-track"><div class="br-fill ' + d.tone + '" style="width:' + (v * 10) + '%"></div></div>' +
        '<div class="br-ends"><span>0 ' + d.low + '</span><span>10 ' + d.high + '</span></div>' +
        (d.note ? '<div class="br-note">' + d.note + '</div>' : '') + '</div>';
    }).join('');
    $('#bars').setAttribute('aria-label', '六個維度：' + C.DIMENSIONS.map(function (d) { return d.label + ' ' + s[d.key] + ' 分'; }).join('，'));

    var wq = calc.quadrant(net, calc.relY(s)), iq = calc.quadrant(calc.suffX(s), calc.relY(s));
    $('#sumCard').innerHTML = '<h3>摘要</h3><dl>' +
      '<dt>工作位置</dt><dd>' + quadName(C.WORK_QUADRANTS, wq) + '</dd>' +
      '<dt>收入位置</dt><dd>' + quadName(C.INCOME_QUADRANTS, iq) + '</dd>' +
      '<dt>收入充足感</dt><dd>' + s.incomeSufficiency + '｜' + levelText(s.incomeSufficiency, 'suff') + '</dd>' +
      '<dt>報酬公平感</dt><dd>' + s.perceivedFairness + '｜' + levelText(s.perceivedFairness, 'fair') + '</dd>' +
      '<dt>比較在意度</dt><dd>' + s.comparisonConcern + '｜' + levelText(s.comparisonConcern, 'concern') + '</dd>' +
      (s.currentScenario ? '<dt>目前載入</dt><dd>虛構案例：' + esc(personaById(s.currentScenario).name) + '</dd>' : '') +
      '</dl>';

    var list = C.scenarios(s);
    $('#tensions').innerHTML = (list.length
      ? list.map(function (t) { return '<div class="tension"><b>' + t.title + '</b><p>' + t.text + '</p></div>'; }).join('')
      : '<p class="muted">目前的組合沒有特別明顯的張力。這不代表一切都沒問題，只是這幾個維度之間，暫時沒有互相拉扯的訊號。</p>');

    var qs = [];
    if (net <= 0) qs.push('如果收入不變，有什麼方式可以讓工作多一點滋養、少一點消耗？');
    else qs.push('目前工作中最滋養我的部分是什麼？我要怎麼保護它？');
    if (s.incomeSufficiency <= 4) qs.push('「足夠」對我而言具體是多少？差距主要在生活需求、家庭責任，還是未來安全感？');
    else qs.push('如果其他人賺得比我多，我是否仍然願意選擇現在的生活？');
    if (s.perceivedFairness <= 4) qs.push('我覺得不公平的地方，是否有具體的依據？有哪些管道可以爭取？');
    if (s.comparisonConcern >= 7) qs.push('我最常比較的對象是誰？這個對象，適合拿來衡量我的生活嗎？');
    qs.push('我現在最想改變的是工作內容、收入條件、生活需求，還是看待差距的方式？');
    $('#dashQuestions').innerHTML = '<ul class="ro-q">' + qs.map(function (q) { return '<li>' + q + '</li>'; }).join('') + '</ul>';

    $$('.persona-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-persona') === s.currentScenario)); });
  }

  /* ───────── 第 09 章：移動路徑圖 ───────── */
  var PATHS = [
    { id: '2-1', from: '有償消耗', to: '雙重富足', d: 'M150 78 Q200 52 250 78', mid: [200, 64],
      body: '<p>不一定需要離職。</p><p>透過改善工作條件、增加自主權、減少不必要的情緒勞動、重新設計工作內容，提高非金錢淨收益。</p>' },
    { id: '4-1', from: '精神富足', to: '雙重富足', d: 'M322 250 Q348 200 322 150', mid: [336, 200],
      body: '<p>在保留工作滋養性的前提下，改善收入與報酬條件。</p><p class="muted">例如爭取合理調薪、調整計價方式，或在同一領域尋找報酬更好的位置。</p>' },
    { id: '3-2', from: '雙重耗損', to: '有償消耗', d: 'M78 250 Q52 200 78 150', mid: [64, 200],
      body: '<p>改善收入，取得更多經濟資源與選擇權。</p><p class="muted">但工作消耗仍然需要面對；這一步可能是取得餘裕，而不是終點。</p>' },
    { id: '3-4', from: '雙重耗損', to: '精神富足', d: 'M150 322 Q200 348 250 322', mid: [200, 336],
      body: '<p>透過調整工作內容或轉換工作，提升工作本身的滋養性。</p><p class="muted">在經濟壓力大的情況下，這一步也需要考量生活風險與支持資源。</p>' },
    { id: '2-4', from: '有償消耗', to: '精神富足', d: 'M138 138 Q170 230 262 262', mid: [166, 214],
      body: '<p>先透過高收入工作累積資產與經濟安全感，再轉向收入相對較低、但更喜歡的工作。</p><p><strong>第二象限可以成為第四象限的底氣。</strong></p><p class="muted">但也應提醒：身心健康、時間與家庭關係的消耗，未必都能由金錢補償。</p>' }
  ];
  (function buildPathMap() {
    var names = C.WORK_QUADRANTS;
    var svg = '<svg viewBox="0 0 400 400" class="quadrant" role="img" aria-labelledby="pmT pmD"><title id="pmT">四象限之間的移動路徑</title>' +
      '<desc id="pmD">五條路徑：' + PATHS.map(function (p, i) { return (i + 1) + '. ' + p.from + '到' + p.to; }).join('；') + '。</desc>' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="rgba(48,56,48,.5)"/></marker>' +
      '<marker id="ahOn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#303830"/></marker></defs>' +
      '<rect x="40" y="40" width="160" height="160" fill="var(--q2)"/><rect x="200" y="40" width="160" height="160" fill="var(--q1)"/>' +
      '<rect x="40" y="200" width="160" height="160" fill="var(--q3)"/><rect x="200" y="200" width="160" height="160" fill="var(--q4)"/>' +
      '<line x1="40" y1="200" x2="360" y2="200" class="q-axis"/><line x1="200" y1="40" x2="200" y2="360" class="q-axis"/>' +
      '<g class="q-labels">' +
      '<text x="120" y="122" text-anchor="middle" class="q-name">' + names[2].name + '</text>' +
      '<text x="280" y="122" text-anchor="middle" class="q-name">' + names[1].name + '</text>' +
      '<text x="112" y="292" text-anchor="middle" class="q-name">' + names[3].name + '</text>' +
      '<text x="290" y="300" text-anchor="middle" class="q-name">' + names[4].name + '</text></g>' +
      '<g class="q-axislabels"><text x="200" y="27" text-anchor="middle" class="q-axlab">相對收入高 ↑</text><text x="200" y="384" text-anchor="middle" class="q-axlab">相對收入低 ↓</text>' +
      '<text x="24" y="200" text-anchor="middle" class="q-axlab" transform="rotate(-90 24 200)">← 消耗大於收穫</text><text x="376" y="200" text-anchor="middle" class="q-axlab" transform="rotate(90 376 200)">收穫大於消耗 →</text></g>' +
      PATHS.map(function (p, i) {
        return '<g data-path="' + p.id + '"><path class="pm-arrow" d="' + p.d + '" marker-end="url(#ah)"/><path class="pm-hit" d="' + p.d + '"/>' +
          '<g class="pm-numwrap"><circle class="pm-badge" cx="' + p.mid[0] + '" cy="' + p.mid[1] + '" r="11"/><text class="pm-num" x="' + p.mid[0] + '" y="' + (p.mid[1] + 4.5) + '" text-anchor="middle">' + (i + 1) + '</text></g></g>';
      }).join('') + '</svg>';
    $('#pathMap').innerHTML = svg;
    $('#pathButtons').innerHTML = PATHS.map(function (p, i) {
      return '<button type="button" class="btn btn-small" data-path="' + p.id + '" aria-pressed="false">' + (i + 1) + '　' + p.from + ' → ' + p.to + '</button>';
    }).join('');
    function choose(id) {
      var p = PATHS.filter(function (x) { return x.id === id; })[0];
      $$('#pathMap [data-path]').forEach(function (g) {
        var on = g.getAttribute('data-path') === id;
        var a = $('.pm-arrow', g);
        a.classList.toggle('is-active', on);
        a.setAttribute('marker-end', on ? 'url(#ahOn)' : 'url(#ah)');
        $('.pm-badge', g).classList.toggle('is-active', on);
        $('.pm-numwrap', g).classList.toggle('is-active', on);
      });
      $$('#pathButtons [data-path]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-path') === id)); });
      $('#pathDetail').innerHTML = '<h3>' + p.from + ' → ' + p.to + '</h3>' + p.body;
    }
    $('#pathMap').addEventListener('click', function (e) { var g = e.target.closest('[data-path]'); if (g) choose(g.getAttribute('data-path')); });
    $('#pathButtons').addEventListener('click', function (e) { var b = e.target.closest('[data-path]'); if (b) choose(b.getAttribute('data-path')); });
    choose('2-1');
  })();

  /* ───────── 第 11 章：思考筆記 ───────── */
  var NOTE_Q = [
    '我目前工作最大的非金錢收穫是什麼？',
    '我目前工作最大的身心消耗是什麼？',
    '什麼樣的生活，對我而言才算足夠？',
    '我通常會與哪些人比較收入與成就？',
    '我的不滿足主要來自生活需求、社會比較、報酬不公平，還是其他原因？',
    '如果收入沒有改變，我能做什麼讓工作更有滋養性？',
    '如果其他人賺得比我多，我是否仍然願意選擇現在的生活？',
    '我現在最想改變的是工作內容、收入條件、生活需求，還是看待差距的方式？'
  ];
  $('#notes').innerHTML = NOTE_Q.map(function (q, i) {
    return '<div><label for="note' + (i + 1) + '"><span>' + (i + 1) + '.</span>' + q + '</label><textarea id="note' + (i + 1) + '" data-note="' + (i + 1) + '" rows="3"></textarea></div>';
  }).join('');
  function fillNotes(s) {
    $$('[data-note]').forEach(function (t) { t.value = s.reflectionNotes[t.getAttribute('data-note')] || ''; });
  }
  var noteTimer;
  $('#notes').addEventListener('input', function (e) {
    var t = e.target;
    if (!t.hasAttribute('data-note')) return;
    store.setNote(t.getAttribute('data-note'), t.value);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () {
      var d = new Date();
      $('#noteStatus').textContent = '已儲存於本機瀏覽器（' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '）';
    }, 400);
  });

  /* 列印筆記／存成 PDF：只印出問題與回答，不印整篇文章 */
  function escHtml(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  $('#printNotes').addEventListener('click', function () {
    var notes = store.get().reflectionNotes || {};
    var d = new Date();
    var date = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
    $('#printSheet').innerHTML =
      '<p class="ps-site">Work, Income &amp; Well-being</p>' +
      '<h1 class="ps-title">我的思考筆記</h1>' +
      '<p class="ps-sub">喜歡的工作、足夠的收入，就能讓人滿足嗎？｜' + date + '</p>' +
      '<ol class="ps-list">' + NOTE_Q.map(function (q, i) {
        var a = (notes[i + 1] || '').trim();
        return '<li><p class="ps-q">' + escHtml(q) + '</p>' +
          (a ? '<p class="ps-a">' + escHtml(a) + '</p>' : '<p class="ps-a ps-empty">（尚未填寫）</p>') + '</li>';
      }).join('') + '</ol>' +
      '<p class="ps-foot">' + escHtml(siteUrl()) + '</p>';
    document.body.classList.add('printing-notes');
    window.print();
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('printing-notes'); });

  /* 再次確認對話框 */
  var confirmDlg = $('#confirmDialog'), confirmAction = null;
  function askConfirm(text, action) {
    $('#confirmText').textContent = text;
    confirmAction = action;
    if (confirmDlg.showModal) confirmDlg.showModal();
    else if (window.confirm(text)) action();
  }
  $('#confirmOk').addEventListener('click', function () {
    confirmDlg.close();
    if (confirmAction) confirmAction();
    confirmAction = null;
  });
  $('#clearNotes').addEventListener('click', function () {
    askConfirm('將刪除這台裝置上的 8 則思考筆記，刪除後無法復原。', function () {
      store.clearNotes(); fillNotes(store.get()); $('#noteStatus').textContent = '筆記已清除。'; toast('筆記已清除');
    });
  });
  $('#clearAll').addEventListener('click', function () {
    askConfirm('將刪除這台裝置上的所有紀錄：筆記、滑桿數值、已記錄位置與比較對象設定，並恢復初始狀態。刪除後無法復原。', function () {
      store.clearAll(); fillNotes(store.get()); $('#noteStatus').textContent = '所有本機紀錄已清除。'; toast('所有本機紀錄已清除');
    });
  });
  $$('dialog [data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });

  /* 恢復初始值 */
  $$('[data-action=reset]').forEach(function (b) {
    b.addEventListener('click', function () { store.resetValues(); toast('已恢復初始值（筆記與已記錄位置會保留）'); });
  });

  /* ───────── 分享 ───────── */
  var CANONICAL = (document.querySelector('meta[property="og:url"]') || {}).content || '';
  function siteUrl() {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return CANONICAL || location.href.split('#')[0];
      return location.href.split('#')[0].split('?')[0];
    }
    return CANONICAL;
  }
  var url = siteUrl();
  App.siteUrl = url;
  $('#shareFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  $('#shareLine').href = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url);
  if (navigator.share) {
    $('#shareNative').hidden = false;
    $('#shareNative').addEventListener('click', function () {
      navigator.share({ title: document.title, text: '透過互動式四象限，重新理解工作滋養、收入充足感、社會比較與報酬公平之間的關係。', url: url }).catch(function () {});
    });
  }
  $('#copyLink').addEventListener('click', function () {
    function done() { $('#shareStatus').textContent = '已複製連結：' + url; toast('已複製網站連結'); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { $('#shareStatus').textContent = '無法自動複製，請手動複製：' + url; }
      document.body.removeChild(ta);
    }
  });
  $('#makeCard').addEventListener('click', function () {
    var btn = $('#makeCard');
    btn.disabled = true;
    App.card.render(store.get(), { values: $('#optValues').checked, line: $('#optLine').checked, url: url }).then(function (canvas) {
      var data = canvas.toDataURL('image/png');
      $('#cardPreview').src = data;
      $('#cardDownload').href = data;
      $('#cardDialog').showModal();
    }).catch(function () { toast('圖卡產生失敗，請再試一次'); }).then(function () { btn.disabled = false; });
  });

  /* ───────── 章節導覽與閱讀進度 ───────── */
  (function nav() {
    var mob = $('#tocMobile'), tog = $('#tocToggle');
    mob.innerHTML = '<ol>' + $('#tocList').innerHTML + '</ol>';
    tog.addEventListener('click', function () {
      var open = mob.hidden;
      mob.hidden = !open;
      tog.setAttribute('aria-expanded', String(open));
    });
    mob.addEventListener('click', function (e) {
      if (e.target.closest('a')) { mob.hidden = true; tog.setAttribute('aria-expanded', 'false'); }
    });
    var bar = $('#progressBar'), top = $('#topbar'), ticking = false;
    function onScroll() {
      ticking = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + '%';
      top.classList.toggle('is-scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    if ('IntersectionObserver' in window) {
      var links = $$('#tocSide a, #tocMobile a');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id;
          links.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + id;
            a.classList.toggle('is-active', on);
            if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      $$('main > section.chapter').forEach(function (s) { io.observe(s); });
    }
  })();

  /* ───────── 統一更新 ───────── */
  function render(s) {
    updateSliders(s);
    balance(s);
    var net = calc.net(s), ry = calc.relY(s), sx = calc.suffX(s);
    var iw = s.idealWork;
    chartWork.update(net, ry, {
      ideal: iw.enabled ? [iw.workGain - iw.workCost, iw.relativeIncome - 5] : null,
      saved: s.savedPositions.map(function (p) { return [p.gain - p.cost, p.rel - 5, String(p.n)]; })
    });
    chartIncome.update(sx, ry);
    var a = personaById(compare[0]), b = personaById(compare[1]);
    var pw = [], pi = [];
    [a, b].forEach(function (p) {
      if (!p || (a === b && p === b && pw.length)) return;
      pw.push({ x: p.values.workGain - p.values.workCost, y: p.values.relativeIncome - 5, tag: p.tag });
      pi.push({ x: p.values.incomeSufficiency - 5, y: p.values.relativeIncome - 5, tag: p.tag });
    });
    miniWork.update(net, ry, { personas: pw });
    miniIncome.update(sx, ry, { personas: pi });
    renderWorkReadout(s);
    renderIdeal(s);
    renderSaved(s);
    renderIncomeReadout(s);
    renderSimulator(s);
    renderCompare();
    renderDash(s);
  }

  store.subscribe(function (s, meta) {
    render(s);
    if (meta.source === 'init') fillNotes(s);
  });
})();
