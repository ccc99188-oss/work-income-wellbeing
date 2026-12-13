/* 個人結果圖卡：以 Canvas 繪製 1080 × 1350 PNG，不包含薪資或筆記 */
(function () {
  'use strict';
  var App = (window.App = window.App || {});
  var W = 1080, H = 1350;
  var SERIF = '"Noto Serif TC", "Songti TC", "PMingLiU", serif';
  var SANS = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  var COL = { bg: '#F7F4ED', paper: '#FBF9F4', ink: '#303830', muted: '#66675E', line: '#DCD7CB', q1: '#D9E5D4', q2: '#E8DDBF', q3: '#EAD6D0', q4: '#D8E2E8', nourish: '#91A98B', drain: '#C79885' };

  function wrap(ctx, text, maxW) {
    var lines = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i], test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur) {
        // 避免標點落在行首
        if (/[，。、；：！？」）]/.test(ch)) { test = cur.slice(0, -1); lines.push(test); cur = cur.slice(-1) + ch; }
        else { lines.push(cur); cur = ch; }
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function quadrant(ctx, x0, y0, size, kind, px, py, title, axisX) {
    var h = size / 2, names = kind === 'income' ? App.content.INCOME_QUADRANTS : App.content.WORK_QUADRANTS;
    ctx.fillStyle = COL.ink;
    ctx.font = '700 30px ' + SERIF;
    ctx.textAlign = 'left';
    ctx.fillText(title, x0, y0 - 22);
    ctx.fillStyle = COL.q2; ctx.fillRect(x0, y0, h, h);
    ctx.fillStyle = COL.q1; ctx.fillRect(x0 + h, y0, h, h);
    ctx.fillStyle = COL.q3; ctx.fillRect(x0, y0 + h, h, h);
    ctx.fillStyle = COL.q4; ctx.fillRect(x0 + h, y0 + h, h, h);
    ctx.strokeStyle = 'rgba(48,56,48,.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + h); ctx.lineTo(x0 + size, y0 + h);
    ctx.moveTo(x0 + h, y0); ctx.lineTo(x0 + h, y0 + size);
    ctx.stroke();
    ctx.font = '700 25px ' + SERIF;
    ctx.fillStyle = COL.ink;
    ctx.textAlign = 'left'; ctx.fillText(names[2].name, x0 + 16, y0 + 40);
    ctx.textAlign = 'right'; ctx.fillText(names[1].name, x0 + size - 16, y0 + 40);
    ctx.textAlign = 'left'; ctx.fillText(names[3].name, x0 + 16, y0 + size - 18);
    ctx.textAlign = 'right'; ctx.fillText(names[4].name, x0 + size - 16, y0 + size - 18);
    ctx.font = '400 20px ' + SANS;
    ctx.fillStyle = COL.muted;
    ctx.textAlign = 'center';
    ctx.fillText('縱軸：相對收入感受　橫軸：' + axisX, x0 + h, y0 + size + 34);
    // 目前位置
    var dx = x0 + h + px * h, dy = y0 + h - py * h;
    ctx.beginPath(); ctx.arc(dx, dy, 17, 0, Math.PI * 2);
    ctx.fillStyle = COL.ink; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = COL.paper; ctx.stroke();
    ctx.font = '700 22px ' + SANS;
    ctx.textAlign = 'center';
    var ly = dy < y0 + 50 ? dy + 44 : dy - 28;
    ctx.lineWidth = 6; ctx.strokeStyle = COL.paper; ctx.strokeText('目前', dx, ly);
    ctx.fillStyle = COL.ink; ctx.fillText('目前', dx, ly);
  }

  function render(s, opts) {
    var calc = App.calc, C = App.content;
    var net = calc.net(s), ry = calc.relY(s), sx = calc.suffX(s);
    var line = C.cardLine(s);
    var wq = calc.quadrant(net, ry), iq = calc.quadrant(sx, ry);
    function qn(map, q) { return typeof q === 'number' ? map[q].name : (q === 'center' ? '平衡點' : '交界'); }
    var sample = '喜歡的工作足夠收入就能讓人滿足嗎工作四象限收入目前位置非金錢淨收益充足感相對公平概念性自我探索工具非經驗證心理量表不提供診斷或排名' + line +
      C.WORK_QUADRANTS[1].name + C.WORK_QUADRANTS[2].name + C.WORK_QUADRANTS[3].name + C.WORK_QUADRANTS[4].name +
      C.INCOME_QUADRANTS[1].name + C.INCOME_QUADRANTS[2].name + C.INCOME_QUADRANTS[3].name + C.INCOME_QUADRANTS[4].name + '縱軸橫軸感受交界平衡點｜：，。、＋−0123456789';
    var fontReady = document.fonts && document.fonts.load
      ? Promise.race([
          Promise.all([document.fonts.load('700 30px "Noto Serif TC"', sample), document.fonts.load('400 20px "Noto Sans TC"', sample), document.fonts.load('700 22px "Noto Sans TC"', sample)]),
          new Promise(function (r) { setTimeout(r, 2500); })
        ]).catch(function () {})
      : Promise.resolve();

    return fontReady.then(function () {
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'alphabetic';

      ctx.fillStyle = COL.muted;
      ctx.font = '400 24px ' + SERIF;
      ctx.textAlign = 'left';
      ctx.fillText('Work, Income & Well-being', 80, 108);
      ctx.fillStyle = COL.ink;
      ctx.font = '700 60px ' + SERIF;
      ctx.fillText('喜歡的工作、足夠的收入，', 80, 196);
      ctx.fillText('就能讓人滿足嗎？', 80, 276);
      ctx.fillStyle = COL.nourish; ctx.fillRect(80, 312, 64, 4);

      quadrant(ctx, 80, 410, 420, 'work', net / 10, ry / 5, '工作四象限', '工作非金錢淨收益');
      quadrant(ctx, 580, 410, 420, 'income', sx / 5, ry / 5, '收入四象限', '收入充足感');

      var y = 922;
      ctx.textAlign = 'left';
      ctx.fillStyle = COL.ink;
      ctx.font = '700 30px ' + SERIF;
      ctx.fillText('我的位置：工作｜' + qn(C.WORK_QUADRANTS, wq) + '　收入｜' + qn(C.INCOME_QUADRANTS, iq), 80, y);

      if (opts.values) {
        var items = [['工作非金錢淨收益', calc.signed(net)], ['收入充足感', String(s.incomeSufficiency)], ['相對收入感受', String(s.relativeIncome)], ['報酬公平感', String(s.perceivedFairness)]];
        var bw = 218, gap = 16, by = y + 30;
        items.forEach(function (it, i) {
          var bx = 80 + i * (bw + gap);
          ctx.fillStyle = COL.paper; ctx.fillRect(bx, by, bw, 120);
          ctx.strokeStyle = COL.line; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 120);
          ctx.textAlign = 'center';
          ctx.fillStyle = COL.ink; ctx.font = '700 50px ' + SERIF;
          ctx.fillText(it[1], bx + bw / 2, by + 64);
          ctx.fillStyle = COL.muted; ctx.font = '400 21px ' + SANS;
          ctx.fillText(it[0], bx + bw / 2, by + 100);
        });
        y = by + 120;
      }

      if (opts.line) {
        ctx.textAlign = 'left';
        ctx.font = '500 30px ' + SERIF;
        var lines = wrap(ctx, line, 880).slice(0, 3);
        var ly = y + 64;
        ctx.fillStyle = COL.nourish; ctx.fillRect(80, ly - 30, 4, lines.length * 46 - 6);
        ctx.fillStyle = COL.ink;
        lines.forEach(function (l, i) { ctx.fillText(l, 104, ly + i * 46); });
      }

      ctx.strokeStyle = COL.line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(80, 1240); ctx.lineTo(W - 80, 1240); ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = COL.ink; ctx.font = '700 23px ' + SERIF;
      ctx.fillText('工作、收入與幸福感', 80, 1280);
      ctx.textAlign = 'right'; ctx.fillStyle = COL.muted; ctx.font = '400 20px ' + SANS;
      ctx.fillText((opts.url || '').replace(/^https?:\/\//, '').replace(/\/$/, ''), W - 80, 1280);
      ctx.textAlign = 'left'; ctx.font = '400 19px ' + SANS;
      ctx.fillText('概念性自我探索工具，非經驗證的心理量表，不提供診斷或幸福程度排名。', 80, 1316);
      return cv;
    });
  }

  App.card = { render: render };
})();
