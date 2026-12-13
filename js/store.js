/* 全域狀態：所有章節的互動工具共用同一份資料，並存於本機瀏覽器 localStorage */
(function () {
  'use strict';
  var App = (window.App = window.App || {});
  var KEY = 'wiw-state-v1';

  var DEFAULTS = {
    workGain: 6,
    workCost: 4,
    relativeIncome: 4,
    incomeSufficiency: 6,
    perceivedFairness: 6,
    comparisonConcern: 5,
    referenceGroup: 'society',
    customReference: '',
    relativeByGroup: { society: 4 },
    myIncome: '',
    otherIncome: '',
    currency: 'TWD',
    currentScenario: null,
    savedPositions: [],
    idealWork: { enabled: false, workGain: 8, workCost: 4, relativeIncome: 6 },
    reflectionNotes: {}
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function sanitize(s) {
    var d = clone(DEFAULTS);
    if (!s || typeof s !== 'object') return d;
    ['workGain', 'workCost', 'relativeIncome', 'incomeSufficiency', 'perceivedFairness', 'comparisonConcern'].forEach(function (k) {
      if (typeof s[k] === 'number' && isFinite(s[k])) d[k] = clamp(Math.round(s[k]), 0, 10);
    });
    ['referenceGroup', 'customReference', 'myIncome', 'otherIncome', 'currency'].forEach(function (k) {
      if (typeof s[k] === 'string') d[k] = s[k];
    });
    if (s.currentScenario === null || typeof s.currentScenario === 'string') d.currentScenario = s.currentScenario;
    if (s.relativeByGroup && typeof s.relativeByGroup === 'object') d.relativeByGroup = s.relativeByGroup;
    if (Array.isArray(s.savedPositions)) d.savedPositions = s.savedPositions.slice(0, 6);
    if (s.idealWork && typeof s.idealWork === 'object') {
      d.idealWork = Object.assign(d.idealWork, s.idealWork);
    }
    if (s.reflectionNotes && typeof s.reflectionNotes === 'object') d.reflectionNotes = s.reflectionNotes;
    return d;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? sanitize(JSON.parse(raw)) : clone(DEFAULTS);
    } catch (e) { return clone(DEFAULTS); }
  }

  var state = load();
  var subs = [];
  var saveTimer = null;

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 私密模式等情況下無法儲存 */ }
    }, 150);
  }

  function emit(meta) { subs.forEach(function (fn) { fn(state, meta || {}); }); }

  App.store = {
    DEFAULTS: DEFAULTS,
    get: function () { return state; },
    /* patch：要更新的欄位；meta：{source, manual} */
    set: function (patch, meta) {
      meta = meta || {};
      var next = Object.assign({}, state, patch);
      // 相對收入感受依目前的參照群體記錄，切換群體時可以觀察感受的差異
      if ('relativeIncome' in patch) {
        next.relativeByGroup = Object.assign({}, state.relativeByGroup);
        next.relativeByGroup[next.referenceGroup] = next.relativeIncome;
      }
      if (meta.manual) next.currentScenario = null;
      state = next;
      save();
      emit(meta);
    },
    setIdeal: function (patch) {
      state = Object.assign({}, state, { idealWork: Object.assign({}, state.idealWork, patch) });
      save();
      emit({ source: 'ideal' });
    },
    setNote: function (id, text) {
      var notes = Object.assign({}, state.reflectionNotes);
      notes[id] = text;
      state = Object.assign({}, state, { reflectionNotes: notes });
      save();
    },
    resetValues: function () {
      var d = clone(DEFAULTS);
      // 恢復初始值：保留筆記與已記錄的位置
      d.reflectionNotes = state.reflectionNotes;
      d.savedPositions = state.savedPositions;
      state = d;
      save();
      emit({ source: 'reset' });
    },
    clearNotes: function () {
      state = Object.assign({}, state, { reflectionNotes: {} });
      save();
      emit({ source: 'notes-cleared' });
    },
    clearAll: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      state = clone(DEFAULTS);
      emit({ source: 'reset-all' });
    },
    subscribe: function (fn) { subs.push(fn); fn(state, { source: 'init' }); }
  };

  /* 衍生值與分類 */
  App.calc = {
    clamp: clamp,
    net: function (s) { return s.workGain - s.workCost; },
    relY: function (s) { return s.relativeIncome - 5; },
    suffX: function (s) { return s.incomeSufficiency - 5; },
    /* 回傳 1–4、'center'、'x0'（X 為零，左右交界）、'y0'（Y 為零，上下交界） */
    quadrant: function (x, y) {
      if (x === 0 && y === 0) return 'center';
      if (x === 0) return 'x0';
      if (y === 0) return 'y0';
      if (x > 0 && y > 0) return 1;
      if (x < 0 && y > 0) return 2;
      if (x < 0 && y < 0) return 3;
      return 4;
    },
    signed: function (n) { return n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'; }
  };
})();
