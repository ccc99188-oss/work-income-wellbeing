/* 文字內容與情境規則：要修改網站上的解釋文字，主要改這個檔案 */
(function () {
  'use strict';
  var App = (window.App = window.App || {});

  /* ───── 第一張四象限：工作非金錢淨收益 × 主觀相對收入 ───── */
  var WORK_QUADRANTS = {
    1: {
      name: '雙重富足', short: '喜歡工作・相對收入高',
      meaning: '工作本身具有滋養性，同時獲得較高的相對收入感受。',
      life: '可能在工作中感到投入與成長，經濟上也有餘裕。旁人看來，常像是「做自己喜歡的事又賺得不錯」。',
      strengths: ['工作與金錢同時提供支持', '比較有選擇權與試錯空間', '容易累積能力與信心'],
      risks: ['喜歡工作可能讓人忽略過度投入與休息不足', '高相對收入未必代表收入足夠，也未必公平', '容易害怕失去現況，而不敢改變'],
      questions: ['這份滋養是否可長期持續，還是靠透支換來？', '如果收入變少，我還會覺得這份工作值得嗎？', '我是否仍然會因為和更高的人比較而不滿足？'],
      directions: ['留意工作與生活的界線，維持恢復時間', '把「喜歡」與「必須一直更好」區分開來', '定期確認收入是否真的支持自己想要的生活']
    },
    2: {
      name: '有償消耗', short: '不喜歡工作・相對收入高',
      meaning: '透過承擔工作消耗，取得較高的金錢報酬。',
      life: '可能是收入不錯、但下班後常常需要很長時間恢復；工作像是一種交換。',
      strengths: ['經濟資源與安全感', '能為未來累積選擇權', '可以支持家庭或其他人生目標'],
      risks: ['身心健康、時間與關係的消耗，未必都能用金錢補償', '習慣高收入後，可能更難離開', '長期的消耗可能慢慢改變一個人'],
      questions: ['我用什麼在交換收入？這個交換條件，我仍然同意嗎？', '這是暫時的階段，還是沒有期限的狀態？', '有沒有不用離職、也能降低消耗的方式？'],
      directions: ['重新設計工作內容、爭取自主權', '減少不必要的情緒勞動與無效會議', '設定目標與期限，讓有償消耗成為通往其他選擇的底氣']
    },
    3: {
      name: '雙重耗損', short: '不喜歡工作・相對收入低',
      meaning: '工作本身造成消耗，相對收入感受也偏低。',
      life: '可能同時感到疲憊與經濟壓力，也比較難找到調整的餘裕。',
      strengths: ['清楚感受到需要改變，本身就是重要的訊號', '任何小改善都可能帶來明顯差異'],
      risks: ['身心消耗與經濟壓力可能互相加重', '缺乏餘裕時，更難安排學習或轉換', '容易把處境歸因於自己不夠好'],
      questions: ['目前最迫切需要先處理的是身心、收入，還是生活風險？', '有哪些支持資源（人、制度、社群）是我還沒使用的？', '哪一個小調整，最可能讓下個月好過一點？'],
      directions: ['優先降低風險、增加支持，而非一步到位找到理想工作', '改善工作條件或收入，取得更多選擇權', '尋找能提升工作滋養性的調整或轉換']
    },
    4: {
      name: '精神富足', short: '喜歡工作・相對收入低',
      meaning: '工作本身具有滋養性，但收入相較於參照群體偏低。',
      life: '可能很喜歡自己的工作，但在聚會或看到別人的生活時，偶爾會想起收入上的差距。',
      strengths: ['工作本身提供意義、成長與連結', '比較不需要用金錢補償工作消耗', '可能更容易長期投入'],
      risks: ['收入是否足夠，仍需要被認真看待', '熱愛工作可能被視為「不需要更好報酬」的理由', '社會比較可能削弱原本的滿足感'],
      questions: ['我的收入是否足以支持我想要的生活？', '我在意的差距，是生活需求、地位，還是公平？', '有沒有可能改善報酬，而不犧牲工作本身的意義？'],
      directions: ['區分「相對收入低」與「收入不足」', '在保留滋養性的前提下，爭取合理報酬', '重新檢視參照群體是否適合自己的人生選擇']
    }
  };

  /* ───── 第二張四象限：收入充足感 × 主觀相對收入 ───── */
  var INCOME_QUADRANTS = {
    1: { name: '雙重滿足', short: '收入充足・相對收入高', meaning: '收入足夠，同時感覺自己比其他人賺得多。', question: '如果比較對象改變了，我的滿足感還會一樣嗎？' },
    2: { name: '高收入但不足', short: '收入不充足・相對收入高', meaning: '感覺自己收入較高，但仍不足以滿足生活需求或未來目標。', question: '「不夠」來自生活需求、家庭責任、未來目標，還是比較所形成的期待？' },
    3: { name: '雙重匱乏', short: '收入不充足・相對收入低', meaning: '收入無法滿足自身需求，相對收入感受也偏低。', question: '目前最需要先改善的是實際資源，還是減少生活風險？' },
    4: { name: '足夠但不突出', short: '收入充足・相對收入低', meaning: '收入足以支持理想生活，但與其他人比較，收入並不突出。', question: '如果我的生活已經足夠，別人賺得比我多，是否必然代表我的生活比較差？' }
  };

  var BOUNDARY_TEXT = {
    center: '你目前位在兩條軸線的交會點：收穫與消耗大致相抵，相對收入感受也和比較對象相近。這是一個平衡狀態，不屬於任何一個象限。',
    x0: '你目前位在左右兩側的交界：工作的非金錢收穫與身心消耗大致相抵。',
    y0: '你目前位在上下兩側的交界：相對收入感受和比較對象大致相近。'
  };
  var BOUNDARY_TEXT_INCOME = {
    center: '你目前位在兩條軸線的交會點：收入大致勉強足夠，相對收入感受也和比較對象相近。',
    x0: '你目前位在左右兩側的交界：收入大致勉強足夠，還不算寬裕，也不至於不足。',
    y0: '你目前位在上下兩側的交界：相對收入感受和比較對象大致相近。'
  };

  /* ───── 參照群體 ───── */
  var REFERENCE_GROUPS = [
    { id: 'society', label: '社會整體' },
    { id: 'age', label: '同年齡族群' },
    { id: 'edu', label: '同學歷族群' },
    { id: 'job', label: '同職業與年資者' },
    { id: 'peers', label: '親友與同儕' },
    { id: 'social', label: '社群媒體上的人物' },
    { id: 'custom', label: '自訂比較對象' }
  ];

  /* ───── 虛構示範人物 ───── */
  var PERSONAS = [
    { id: 'p1', name: '高薪但疲憊的人', tag: 'A', values: { workGain: 4, workCost: 9, relativeIncome: 9, incomeSufficiency: 9, perceivedFairness: 7, comparisonConcern: 5 } },
    { id: 'p2', name: '收入普通但喜歡工作的人', tag: 'B', values: { workGain: 9, workCost: 4, relativeIncome: 3, incomeSufficiency: 8, perceivedFairness: 8, comparisonConcern: 2 } },
    { id: 'p3', name: '生活足夠卻感受到相對剝奪的人', tag: 'C', values: { workGain: 8, workCost: 4, relativeIncome: 3, incomeSufficiency: 9, perceivedFairness: 3, comparisonConcern: 9 } },
    { id: 'p4', name: '高收入卻始終覺得不夠的人', tag: 'D', values: { workGain: 6, workCost: 7, relativeIncome: 9, incomeSufficiency: 3, perceivedFairness: 6, comparisonConcern: 8 } },
    { id: 'p5', name: '正在尋找平衡的人', tag: 'E', values: { workGain: 6, workCost: 6, relativeIncome: 5, incomeSufficiency: 6, perceivedFairness: 5, comparisonConcern: 5 } }
  ];

  /* ───── 六個維度 ───── */
  var DIMENSIONS = [
    { key: 'workGain', label: '工作非金錢收穫', q: '我從工作中得到了什麼？', low: '幾乎沒有收穫', high: '非常有收穫', tone: 'nourish', note: '' },
    { key: 'workCost', label: '工作身心消耗', q: '我為工作付出了什麼？', low: '幾乎沒有消耗', high: '極度消耗', tone: 'drain', note: '數值高代表付出的身心成本多，不代表表現比較好。' },
    { key: 'incomeSufficiency', label: '收入充足感', q: '我的收入足以支持想要的生活嗎？', low: '完全不足', high: '充分支持', tone: 'money', note: '' },
    { key: 'relativeIncome', label: '主觀相對收入感受', q: '和別人相比，我覺得自己賺得多還是少？', low: '遠低於比較對象', high: '遠高於比較對象', tone: 'compare', note: '數值高不必然代表比較幸福。5 代表與比較對象相近。' },
    { key: 'perceivedFairness', label: '報酬公平感', q: '我得到的報酬，與付出、責任及貢獻相稱嗎？', low: '非常不相稱', high: '非常相稱', tone: 'money', note: '' },
    { key: 'comparisonConcern', label: '對社會比較的在意程度', q: '別人的收入與成就，對我的滿足感影響多大？', low: '幾乎不在意', high: '非常在意', tone: 'compare', note: '這是一種傾向的描述，沒有好壞之分。' }
  ];

  /* ───── 整合面板情境規則（可同時成立多個） ───── */
  function scenarios(s) {
    var net = s.workGain - s.workCost;
    var out = [];
    var nourishing = net >= 2;
    if (nourishing && s.incomeSufficiency >= 6 && s.relativeIncome <= 4 && s.perceivedFairness >= 6) {
      out.push({ id: 'A', title: '足夠、喜歡、也覺得合理', text: '雖然你的收入可能不如某些比較對象，但你從工作中得到滋養，生活也足夠，並且認為報酬合理。這仍然可能是一種適合你的生活方式。' });
    }
    if (nourishing && s.incomeSufficiency >= 6 && s.perceivedFairness <= 4) {
      out.push({ id: 'B', title: '喜歡，但覺得不公平', text: '你可能喜歡自己的工作與生活，但仍認為自己的貢獻沒有獲得合理回報。這兩種感受可以同時存在。' });
    }
    if (s.relativeIncome >= 6 && s.workCost >= 7 && s.incomeSufficiency >= 6) {
      out.push({ id: 'C', title: '資源充足，消耗也高', text: '金錢提供了資源與安全感，但可以進一步思考，長期累積的身心消耗，是否符合自己想要的生活。' });
    }
    if (nourishing && s.incomeSufficiency <= 4) {
      out.push({ id: 'D', title: '工作有意義，經濟卻不足', text: '工作本身具有價值，但經濟上的不足也值得被認真面對。是否有可能改善報酬，而不犧牲工作本身的意義？' });
    }
    if (s.relativeIncome >= 6 && s.incomeSufficiency <= 4) {
      out.push({ id: 'E', title: '比別人多，卻還是不夠', text: '比別人賺得多，並不代表自己的資源足夠。可以區分生活需求、家庭責任、未來目標與社會比較所形成的期待。' });
    }
    if (s.workCost >= 7 && s.incomeSufficiency <= 4) {
      out.push({ id: 'F', title: '身心與經濟的雙重壓力', text: '目前可能同時面臨身心消耗與經濟壓力。改善工作條件、增加支持資源或降低生活風險，可能比追求理想工作更優先。' });
    }
    if (s.comparisonConcern >= 7 && s.relativeIncome <= 4 && s.incomeSufficiency >= 6) {
      out.push({ id: 'G', title: '足夠，但比較讓人在意', text: '你的生活資源可能已經足夠，但別人的收入對你的感受影響不小。可以思考，在意的是地位、公平，還是比較對象本身是否合適。' });
    }
    return out;
  }

  /* 適合放在圖卡上的一句反思 */
  function cardLine(s) {
    var list = scenarios(s);
    if (list.length) return list[0].text;
    var net = s.workGain - s.workCost;
    if (net === 0) return '收穫與消耗大致相抵。也許可以想想，哪一個小調整會讓工作多一點滋養？';
    return '這張圖不是答案，而是一張地圖：我現在在哪裡，又想往哪裡去？';
  }

  /* 社會比較模擬器的反思文字 */
  function simulatorReflection(s) {
    var lines = [];
    var suff = s.incomeSufficiency, rel = s.relativeIncome, fair = s.perceivedFairness, concern = s.comparisonConcern;
    if (suff >= 6 && rel <= 4) lines.push('你目前認為生活資源已經足夠，但相對收入感受偏低。可以進一步思考，自己在意的是生活需求、社會地位，還是報酬是否公平？');
    if (suff >= 6 && fair <= 4) lines.push('收入充足感不低，但公平感偏低。即使生活沒有匱乏，覺得付出沒有被合理回報，仍然可能帶來不滿。這不一定是不知足。');
    if (rel <= 4 && suff >= 6 && fair >= 6 && concern <= 4) lines.push('相對收入偏低，但生活足夠、也接受目前的差距。這樣的組合，可能讓原本的滿足感維持下來。');
    if (rel >= 6 && suff <= 4) lines.push('你覺得自己比比較對象賺得多，卻仍感到不夠。可以思考「不夠」是來自實際需求，還是隨著比較對象一起升高的期待。');
    if (suff <= 4 && rel <= 4) lines.push('收入充足感與相對收入感受都偏低。此時經濟上的壓力是真實的，值得優先面對，而不只是調整心態。');
    if (concern >= 7) lines.push('你對社會比較的在意程度偏高。可以留意：比較讓你更清楚想要什麼，還是讓你忘了原本已經擁有什麼？');
    if (!lines.length) lines.push('目前的組合沒有特別明顯的張力。可以試著切換比較對象，或調整公平感，觀察自己的感受是否會跟著改變。');
    return lines;
  }

  App.content = {
    WORK_QUADRANTS: WORK_QUADRANTS,
    INCOME_QUADRANTS: INCOME_QUADRANTS,
    BOUNDARY_TEXT: BOUNDARY_TEXT,
    BOUNDARY_TEXT_INCOME: BOUNDARY_TEXT_INCOME,
    REFERENCE_GROUPS: REFERENCE_GROUPS,
    PERSONAS: PERSONAS,
    DIMENSIONS: DIMENSIONS,
    scenarios: scenarios,
    cardLine: cardLine,
    simulatorReflection: simulatorReflection,
    SITE_NAME: '工作、收入與幸福感｜Work, Income & Well-being'
  };
})();
