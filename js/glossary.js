/* 名詞小卡：文中第一次出現的重要名詞，點一下會出現「定義／例子／它不是」三行說明 */
(function () {
  'use strict';
  var App = (window.App = window.App || {});

  var GLOSSARY = {
    'cognitive-labor': {
      term: '認知勞動',
      def: '工作中需要動腦的付出：專注、判斷、記憶、規劃與做決定。',
      eg: '一天下來身體不累，但腦袋很滿，回家什麼都不想思考。',
      not: '不只是「困難的工作」；許多看不見的安排、提醒與掛念，也是認知勞動。'
    },
    'emotional-labor': {
      term: '情緒勞動',
      def: '工作時，為了符合職務期待，而必須調整、壓抑或表現出某種情緒所付出的心力。這個概念由社會學家 Hochschild（1983）提出。',
      eg: '心情很差，面對客人仍要保持微笑；被責怪時，仍要維持平穩的語氣。',
      not: '不是「情緒不好」本身，而是「管理情緒」這件事所花的力氣。'
    },
    'opportunity-cost': {
      term: '機會成本',
      def: '選擇做一件事時，因此放棄的其他可能性的價值。',
      eg: '加班到深夜的那幾個小時，原本可以用來陪家人、運動或休息。',
      not: '不是實際花掉的錢；它是「沒有選的那條路」。'
    },
    'autonomy': {
      term: '自主感',
      def: '覺得自己的行動出於自己的選擇，能決定做什麼、怎麼做。',
      eg: '同樣的工作量，能自己安排先後順序，和每一步都被規定，感受可能很不一樣。',
      not: '不等於「想做什麼就做什麼」；在規範之中仍有選擇的空間，也能帶來自主感。'
    },
    'net-gain': {
      term: '工作非金錢淨收益',
      def: '本文提出的概念：工作帶來的非金錢收穫，減去工作造成的身心消耗。網站中以「收穫 − 消耗」表示。',
      eg: '收穫 7、消耗 4，淨收益是 +3：雖然會累，但整體而言工作是滋養的。',
      not: '不是經過驗證的心理量表，也不包含薪水；收入放在另一條軸上討論。'
    },
    'relative-income': {
      term: '主觀相對收入感受',
      def: '和自己選擇的比較對象相比，覺得自己的收入偏高或偏低的感受。',
      eg: '同一份薪水，和社會整體比覺得不錯；和大學同學比，卻覺得落後。',
      not: '不是客觀的薪資排名或百分位；換一個比較對象，感受就可能改變。'
    },
    'reference-group': {
      term: '參照群體',
      def: '評估自己的收入或處境時，拿來比較的那群人。',
      eg: '同年齡的人、同職業的人、親友，或社群媒體上看到的人。',
      not: '不一定是自己有意識選擇的；有時候，是一場聚會或一則貼文，把我們帶進了某個比較。'
    },
    'social-comparison': {
      term: '社會比較',
      def: '透過和他人比較，來評估自己的能力、處境或意見。心理學家 Festinger（1954）提出這個理論。',
      eg: '看到朋友升遷，開始重新評估自己的職涯進度。',
      not: '不一定是壞事；比較也能帶來學習的榜樣，或讓人看見真實存在的不公平。'
    },
    'relative-deprivation': {
      term: '相對剝奪感',
      def: '和他人比較後，覺得自己處在不利的位置，認為這種不利是不應得的，並因此感到不滿或怨懟。',
      eg: '能力、努力相近的同學，收入是自己的兩倍多，於是覺得「這不公平」。',
      not: '不等於嫉妒、貪心或不知足；只是「知道別人賺得比較多」，還不構成相對剝奪感。'
    },
    'deservingness': {
      term: '應得感',
      def: '認為自己「理應得到」某種結果或報酬的判斷，通常建立在自己的付出、能力或責任上。',
      eg: '「我負責的事和他一樣多，薪水應該差不多才對。」',
      not: '不等於「想要」；想要更多是一種願望，應得感則是關於是否公平的判斷。'
    }
  };
  App.GLOSSARY = GLOSSARY;

  var card, cardTitle, cardBody, current = null;

  function build() {
    card = document.createElement('div');
    card.className = 'term-card';
    card.id = 'termCard';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-labelledby', 'termCardTitle');
    card.hidden = true;
    card.innerHTML =
      '<div class="tc-head"><p class="tc-title" id="termCardTitle" tabindex="-1"></p>' +
      '<button type="button" class="tc-close" aria-label="關閉名詞說明">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<dl class="tc-body"></dl>';
    document.body.appendChild(card);
    cardTitle = card.querySelector('.tc-title');
    cardBody = card.querySelector('.tc-body');
    card.querySelector('.tc-close').addEventListener('click', function () { close(true); });
  }

  function position(btn) {
    // 手機：固定在畫面底部（CSS 處理）；寬螢幕：貼在名詞下方
    if (window.matchMedia('(max-width: 640px)').matches) {
      card.style.left = card.style.top = '';
      return;
    }
    var r = btn.getBoundingClientRect();
    var w = card.offsetWidth, h = card.offsetHeight;
    var left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
    var top = r.bottom + 10;
    if (top + h > window.innerHeight - 12 && r.top - h - 10 > 12) top = r.top - h - 10;
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  }

  function open(btn) {
    var g = GLOSSARY[btn.getAttribute('data-term')];
    if (!g) return;
    if (current && current !== btn) current.setAttribute('aria-expanded', 'false');
    current = btn;
    btn.setAttribute('aria-expanded', 'true');
    cardTitle.textContent = g.term;
    cardBody.innerHTML = '';
    [['定義', g.def], ['例子', g.eg], ['它不是', g.not]].forEach(function (row) {
      var dt = document.createElement('dt'); dt.textContent = row[0];
      var dd = document.createElement('dd'); dd.textContent = row[1];
      cardBody.appendChild(dt); cardBody.appendChild(dd);
    });
    card.hidden = false;
    position(btn);
    cardTitle.focus({ preventScroll: true });
  }

  function close(returnFocus) {
    if (!card || card.hidden) return;
    card.hidden = true;
    if (current) {
      current.setAttribute('aria-expanded', 'false');
      if (returnFocus) current.focus({ preventScroll: true });
    }
    current = null;
  }

  /* 重點短句只在標點後換行：把每個分句包成不可拆開的片段，避免「至／少」「經濟充／足」這類斷詞 */
  function phraseWrap(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3 || !node.data.trim()) return;
      var parts = node.data.match(/[^，、：；。？！」）]*[，、：；。？！」）]*/g).filter(Boolean);
      if (parts.length < 2) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (t) {
        var span = document.createElement('span');
        span.className = 'phrase';
        span.textContent = t;
        frag.appendChild(span);
      });
      el.replaceChild(frag, node);
    });
  }

  function init() {
    Array.prototype.slice.call(document.querySelectorAll('.tk-text, .ch-q, .pull, .part-sub, .ending-key, .more > summary, .fold > summary')).forEach(phraseWrap);
    build();
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.term[data-term]'));
    buttons.forEach(function (b) {
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', 'termCard');
      b.setAttribute('aria-haspopup', 'dialog');
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.term[data-term]');
      if (b) {
        e.preventDefault();
        if (current === b && !card.hidden) close(false); else open(b);
        return;
      }
      if (!card.hidden && !card.contains(e.target)) close(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !card.hidden) close(true);
    });
    window.addEventListener('resize', function () { if (current && !card.hidden) position(current); });
    window.addEventListener('scroll', function () {
      // 寬螢幕上卡片貼著名詞；捲動時直接關閉，避免卡片漂離原文
      if (current && !card.hidden && !window.matchMedia('(max-width: 640px)').matches) close(false);
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
