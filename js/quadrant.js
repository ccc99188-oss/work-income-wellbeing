/* 四象限 SVG 元件：可點擊象限、拖曳定位圓點、鍵盤操作、顯示理想位置與比較案例 */
(function () {
  'use strict';
  var App = (window.App = window.App || {});
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  var KINDS = {
    work: {
      xMax: 10, yMax: 5, xStep: 2,
      left: '← 消耗大於收穫', right: '收穫大於消耗 →',
      top: '相對收入高 ↑', bottom: '相對收入低 ↓',
      caption: '橫軸：工作非金錢淨收益　縱軸：主觀相對收入感受',
      xName: '工作非金錢淨收益', yName: '相對收入感受'
    },
    income: {
      xMax: 5, yMax: 5, xStep: 1,
      left: '← 收入不充足', right: '收入充足 →',
      top: '相對收入高 ↑', bottom: '相對收入低 ↓',
      caption: '橫軸：收入充足感　縱軸：主觀相對收入感受',
      xName: '收入充足感（相對於「勉強足夠」）', yName: '相對收入感受'
    }
  };
  var FILLS = { 1: 'var(--q1)', 2: 'var(--q2)', 3: 'var(--q3)', 4: 'var(--q4)' };
  var C = 200, HALF = 160, L = 40, T = 40, SIZE = 320;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, str, cls, extra) {
    var t = el('text', Object.assign({ x: x, y: y, class: cls || '' }, extra || {}), parent);
    t.textContent = str;
    return t;
  }

  function create(container, opts) {
    opts = opts || {};
    var kind = KINDS[opts.kind || 'work'];
    var names = opts.kind === 'income' ? App.content.INCOME_QUADRANTS : App.content.WORK_QUADRANTS;
    var id = 'qd' + (++uid);
    var compact = !!opts.compact;

    function toPx(x, y) { return [C + (x / kind.xMax) * HALF, C - (y / kind.yMax) * HALF]; }
    function fromPx(px, py) {
      var x = ((px - C) / HALF) * kind.xMax, y = ((C - py) / HALF) * kind.yMax;
      return [Math.round(Math.max(-kind.xMax, Math.min(kind.xMax, x))), Math.round(Math.max(-kind.yMax, Math.min(kind.yMax, y)))];
    }

    var svg = el('svg', {
      viewBox: '0 0 400 ' + (compact ? 400 : 420), class: 'quadrant' + (compact ? ' is-compact' : '') + (opts.interactive ? ' is-interactive' : ''),
      role: 'group', 'aria-labelledby': id + '-t', 'aria-describedby': id + '-d'
    });
    el('title', { id: id + '-t' }, svg).textContent = opts.title || '四象限圖';
    var desc = el('desc', { id: id + '-d' }, svg);
    desc.textContent = kind.caption + '。右上為' + names[1].name + '、左上為' + names[2].name + '、左下為' + names[3].name + '、右下為' + names[4].name + '。';

    /* 象限底色 */
    var rects = {};
    var qpos = { 1: [C, T], 2: [L, T], 3: [L, C], 4: [C, C] };
    [1, 2, 3, 4].forEach(function (q) {
      var r = el('rect', { x: qpos[q][0], y: qpos[q][1], width: HALF, height: HALF, fill: FILLS[q], class: 'q-rect', 'data-q': q }, svg);
      if (opts.clickable) {
        r.setAttribute('tabindex', '0');
        r.setAttribute('role', 'button');
        r.setAttribute('aria-label', names[q].name + '：' + names[q].short + '。按下查看說明');
      }
      rects[q] = r;
    });

    /* 格線 */
    var grid = el('g', { class: 'q-grid', 'aria-hidden': 'true' }, svg);
    for (var i = 1; i < 10; i++) {
      if (i === 5) continue;
      var p = L + (SIZE / 10) * i;
      el('line', { x1: p, y1: T, x2: p, y2: T + SIZE }, grid);
      el('line', { x1: L, y1: p, x2: L + SIZE, y2: p }, grid);
    }
    el('rect', { x: L, y: T, width: SIZE, height: SIZE, class: 'q-frame', fill: 'none' }, svg);
    var axX = el('line', { x1: L, y1: C, x2: L + SIZE, y2: C, class: 'q-axis' }, svg);
    var axY = el('line', { x1: C, y1: T, x2: C, y2: T + SIZE, class: 'q-axis' }, svg);

    /* 象限名稱 */
    var labels = el('g', { class: 'q-labels', 'aria-hidden': 'true' }, svg);
    var nameFs = compact ? 'q-name q-name-lg' : 'q-name';
    var lp = {
      1: [L + SIZE - 10, T + 24, 'end', 1], 2: [L + 10, T + 24, 'start', 1],
      3: [L + 10, T + SIZE - 12, 'start', -1], 4: [L + SIZE - 10, T + SIZE - 12, 'end', -1]
    };
    [1, 2, 3, 4].forEach(function (q) {
      var c = lp[q];
      text(labels, c[0], c[1], names[q].name, nameFs, { 'text-anchor': c[2] });
      if (!compact) text(labels, c[0], c[1] + 17 * c[3], names[q].short, 'q-sub', { 'text-anchor': c[2] });
    });

    /* 軸線端點標籤 */
    var ax = el('g', { class: 'q-axislabels', 'aria-hidden': 'true' }, svg);
    text(ax, C, 27, kind.top, 'q-axlab', { 'text-anchor': 'middle' });
    text(ax, C, T + SIZE + 23, kind.bottom, 'q-axlab', { 'text-anchor': 'middle' });
    text(ax, 24, C, kind.left, 'q-axlab', { 'text-anchor': 'middle', transform: 'rotate(-90 24 ' + C + ')' });
    text(ax, 376, C, kind.right, 'q-axlab', { 'text-anchor': 'middle', transform: 'rotate(90 376 ' + C + ')' });
    if (!compact) text(ax, C, 412, kind.caption, 'q-caption', { 'text-anchor': 'middle' });

    /* 圖層：已記錄位置、比較案例、理想位置、目前位置 */
    var savedG = el('g', { class: 'q-saved', 'aria-hidden': 'true' }, svg);
    var personaG = el('g', { class: 'q-personas', 'aria-hidden': 'true' }, svg);
    // 理想位置預設隱藏，只有開啟「理想位置」比較時才顯示
    var idealLine = el('line', { class: 'q-ideal-line', 'aria-hidden': 'true', style: 'display:none' }, svg);
    var idealG = el('g', { class: 'q-dot q-ideal', 'aria-hidden': 'true', style: 'display:none' }, svg);
    el('circle', { r: 9 }, idealG);
    text(idealG, 0, -15, '理想', 'q-dotlab', { 'text-anchor': 'middle' });

    var dot = el('g', { class: 'q-dot q-current' }, svg);
    if (opts.interactive) el('circle', { r: 24, class: 'q-hit' }, dot);
    el('circle', { r: 10, class: 'q-core' }, dot);
    var dotLab = text(dot, 0, -16, '目前', 'q-dotlab', { 'text-anchor': 'middle' });
    if (opts.hideDot) dot.style.display = 'none';
    if (opts.interactive) {
      dot.setAttribute('tabindex', '0');
      dot.setAttribute('role', 'application');
      dot.setAttribute('aria-roledescription', '可拖曳的定位點');
    }

    container.appendChild(svg);

    /* 互動：點擊象限 */
    var selected = null;
    function select(q) {
      selected = q;
      [1, 2, 3, 4].forEach(function (k) { rects[k].classList.toggle('is-selected', k === q); });
      if (opts.onSelect) opts.onSelect(q);
    }
    if (opts.clickable) {
      [1, 2, 3, 4].forEach(function (q) {
        rects[q].addEventListener('click', function () { select(q); });
        rects[q].addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(q); }
        });
      });
    }

    /* 互動：拖曳與點擊定位 */
    var current = [0, 0];
    function svgPoint(evt) {
      var pt = svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    if (opts.interactive && opts.onMove) {
      var dragging = false;
      dot.addEventListener('pointerdown', function (e) {
        dragging = true;
        svg.classList.add('is-dragging');
        dot.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      dot.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var p = svgPoint(e), v = fromPx(p.x, p.y);
        if (v[0] !== current[0] || v[1] !== current[1]) opts.onMove(v[0], v[1]);
      });
      function end() { dragging = false; svg.classList.remove('is-dragging'); }
      dot.addEventListener('pointerup', end);
      dot.addEventListener('pointercancel', end);
      /* 在圖上點一下，圓點移到該處（不攔截手機上的捲動） */
      if (!opts.clickable) {
        [1, 2, 3, 4].forEach(function (q) {
          rects[q].addEventListener('click', function (e) {
            var p = svgPoint(e), v = fromPx(p.x, p.y);
            opts.onMove(v[0], v[1]);
          });
        });
      }
      dot.addEventListener('keydown', function (e) {
        var dx = 0, dy = 0;
        if (e.key === 'ArrowRight') dx = 1;
        else if (e.key === 'ArrowLeft') dx = -1;
        else if (e.key === 'ArrowUp') dy = 1;
        else if (e.key === 'ArrowDown') dy = -1;
        else return;
        e.preventDefault();
        var nx = Math.max(-kind.xMax, Math.min(kind.xMax, current[0] + dx));
        var ny = Math.max(-kind.yMax, Math.min(kind.yMax, current[1] + dy));
        opts.onMove(nx, ny);
      });
    }

    function place(g, x, y) {
      var p = toPx(x, y);
      g.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')');
      return p;
    }

    return {
      svg: svg,
      select: select,
      /* x, y：目前位置；extras：{ideal:[x,y], saved:[[x,y,label]], personas:[{x,y,tag}]} */
      update: function (x, y, extras) {
        extras = extras || {};
        current = [x, y];
        var p = place(dot, x, y);
        // 標籤靠近上緣時改放下方，避免裁切
        dotLab.setAttribute('y', p[1] < T + 30 ? 28 : -16);
        var q = App.calc.quadrant(x, y);
        axY.classList.toggle('is-boundary', q === 'x0' || q === 'center');
        axX.classList.toggle('is-boundary', q === 'y0' || q === 'center');
        if (opts.interactive) {
          dot.setAttribute('aria-label', '目前位置：' + kind.xName + ' ' + App.calc.signed(x) + '，' + kind.yName + ' ' + App.calc.signed(y) + '。可用方向鍵移動。');
        }
        if (extras.ideal) {
          idealG.style.display = '';
          idealLine.style.display = '';
          var ip = place(idealG, extras.ideal[0], extras.ideal[1]);
          idealG.lastChild.setAttribute('y', ip[1] < T + 30 ? 28 : -15);
          idealLine.setAttribute('x1', p[0]); idealLine.setAttribute('y1', p[1]);
          idealLine.setAttribute('x2', ip[0]); idealLine.setAttribute('y2', ip[1]);
        } else {
          idealG.style.display = 'none';
          idealLine.style.display = 'none';
        }
        while (savedG.firstChild) savedG.removeChild(savedG.firstChild);
        (extras.saved || []).forEach(function (s) {
          var g = el('g', { class: 'q-savedpt' }, savedG);
          place(g, s[0], s[1]);
          el('circle', { r: 7 }, g);
          text(g, 0, 4, s[2], 'q-savedlab', { 'text-anchor': 'middle' });
        });
        while (personaG.firstChild) personaG.removeChild(personaG.firstChild);
        (extras.personas || []).forEach(function (s, i) {
          var g = el('g', { class: 'q-persona q-persona-' + i }, personaG);
          place(g, s.x, s.y);
          el('rect', { x: -10, y: -10, width: 20, height: 20, rx: 3, transform: 'rotate(45)' }, g);
          text(g, 0, 5, s.tag, 'q-personalab', { 'text-anchor': 'middle' });
        });
        dot.style.display = (opts.hideDot || extras.hideDot) ? 'none' : '';
      }
    };
  }

  App.Quadrant = { create: create, KINDS: KINDS };
})();
