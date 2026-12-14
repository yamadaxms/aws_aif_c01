/* AIF LAB — dependency-free, local-first study app. */
(() => {
  'use strict';
  const BANK = window.AIF_QUESTIONS || [];
  const byId = new Map(BANK.map(q => [q.id, q]));
  const KEY = 'aif-lab-v1';
  const DOMAINS = [
    { id: 1, name: 'AI・機械学習の基礎', short: 'AI・ML基礎', weight: 20, color: '#6689a8', tint: '#edf3f9' },
    { id: 2, name: '生成AIの基礎', short: '生成AI基礎', weight: 24, color: '#8e81ac', tint: '#f2eff8' },
    { id: 3, name: '基盤モデルの活用', short: '基盤モデル応用', weight: 28, color: '#c6915d', tint: '#fcf3e9' },
    { id: 4, name: '責任あるAI', short: '責任あるAI', weight: 14, color: '#6d9a81', tint: '#eff6f0' },
    { id: 5, name: 'セキュリティ・ガバナンス', short: 'セキュリティ等', weight: 14, color: '#74979d', tint: '#edf5f5' }
  ];
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>',
    repeat: '<path d="M20 7H7a4 4 0 0 0-4 4m17-4-4-4m4 4-4 4M4 17h13a4 4 0 0 0 4-4M4 17l4 4m-4-4 4-4"/>',
    chart: '<path d="M4 3v17h17M8 16v-5m5 5V7m5 9V4"/>',
    book: '<path d="M12 5v16m0-16C8 2 3 3 2 4v15c4-2 7-1 10 2 3-3 6-4 10-2V4c-4-2-7-1-10 1Z"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m-6 0 6-6"/>',
    flag: '<path d="M5 21V3m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
    bookmark: '<path d="M6 3h12v19l-6-4-6 4Z"/>',
    flame: '<path d="M12 2c1 6 7 8 7 13a7 7 0 0 1-14 0c0-3 2-6 4-7 0 4 1 5 2 5 2-3 2-6 1-11Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bulb: '<path d="M9 18h6m-6 3h6M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/>',
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>',
    shield: '<path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6Z"/><path d="m8 12 3 3 5-6"/>',
    brain: '<path d="M12 4v16m0-14C9 0 4 3 5 7c-5 1-4 8 0 9-1 5 5 7 7 3m0-13c3-6 8-3 7 1 5 1 4 8 0 9 1 5-5 7-7 3M5 7c0 2 1 3 3 3m11-3c0 2-1 3-3 3M5 16c0-2 1-3 3-3m11 3c0-2-1-3-3-3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="3" fill="currentColor" stroke="none"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const domain = id => DOMAINS.find(d => d.id === id) || DOMAINS[0];
  const style = d => `--color:${d.color};--tint:${d.tint}`;
  const $ = sel => document.querySelector(sel);
  const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const fresh = () => ({ version: 1, answers: {}, bookmarks: [], sessions: [], activity: {}, active: null });
  let storageOK = true;
  let data = fresh();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.version === 1) {
      data.answers = Object.fromEntries(Object.entries(raw.answers || {}).filter(([id, a]) => byId.has(id) && a && Number.isFinite(a.attempts) && Number.isFinite(a.correct)));
      data.bookmarks = Array.isArray(raw.bookmarks) ? [...new Set(raw.bookmarks.filter(id => byId.has(id)))] : [];
      data.activity = raw.activity && typeof raw.activity === 'object' ? raw.activity : {};
      data.sessions = Array.isArray(raw.sessions) ? raw.sessions.filter(s => Array.isArray(s.answers) && s.answers.every(a => byId.has(a.id)) && s.answers.length).slice(0, 50) : [];
      const a = raw.active;
      if (a && Array.isArray(a.ids) && a.ids.length && a.ids.every(id => byId.has(id)) && Number.isInteger(a.index) && a.index >= 0 && a.index < a.ids.length && Array.isArray(a.answers) && a.answers.length >= a.index && a.answers.length <= a.index + 1) data.active = a;
    }
    const probe = `${KEY}-test`; localStorage.setItem(probe, '1'); localStorage.removeItem(probe);
  } catch { storageOK = false; }
  let currentRoute = 'home';
  let reviewFilter = 'wrong';
  let noteSearch = '';
  let setup = { domain: 0, count: 10, unseen: true };
  let modalReturnFocus = null;
  let toastTimer;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { if (storageOK) toast('保存領域が利用できません。この画面内では学習を続けられます。'); storageOK = false; } };
  const percentage = (a, b) => b ? Math.round(a / b * 100) : 0;
  const attempted = () => Object.keys(data.answers).length;
  const wrongIds = () => Object.keys(data.answers).filter(id => !data.answers[id].lastCorrect);
  const totals = () => Object.values(data.answers).reduce((s, a) => ({ attempts: s.attempts + a.attempts, correct: s.correct + a.correct }), { attempts: 0, correct: 0 });
  const streak = () => {
    const date = new Date(); let count = 0;
    if (!data.activity[dayKey(date)]?.answered) date.setDate(date.getDate() - 1);
    while (data.activity[dayKey(date)]?.answered) { count++; date.setDate(date.getDate() - 1); }
    return count;
  };
  function toast(message) {
    clearTimeout(toastTimer); const el = $('#toast'); el.textContent = message; el.classList.add('visible');
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2800);
  }
  function footer() {
    return `<footer class="page-footer"><span>AIF LAB · 添付のキーワード虎の巻から作成したオリジナル100問</span><span>非公式学習サイト · <a href="https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html" target="_blank" rel="noopener noreferrer">AWS公式試験ガイド ↗</a></span></footer>`;
  }
  function nav() {
    const items = [['home', 'home', '学習する'], ['review', 'repeat', '復習する'], ['stats', 'chart', '学習記録'], ['notes', 'book', '虎の巻']];
    const html = items.map(([id, img, label]) => `<a class="nav-link ${currentRoute === id ? 'active' : ''}" href="#${id}" ${currentRoute === id ? 'aria-current="page"' : ''}>${icon(img)}<span>${label}</span></a>`).join('');
    $('#desktop-nav').innerHTML = html; $('#mobile-nav').innerHTML = html;
  }
  function statsRow(type = 'home') {
    const t = totals();
    const values = type === 'home' ? [
      ['layers', '学習した問題', attempted(), `/ ${BANK.length} 問`],
      ['flame', '継続日数', streak(), '日'],
      ['target', 'これまでの正答率', t.attempts ? percentage(t.correct, t.attempts) : '—', '%']
    ] : [
      ['layers', '累計の回答数', t.attempts, '回'],
      ['target', '累計の正答率', t.attempts ? percentage(t.correct, t.attempts) : '—', '%'],
      ['flame', '学習した日数', Object.values(data.activity).filter(a => a.answered).length, '日']
    ];
    return `<div class="stats-row">${values.map(([img, label, value, unit]) => `<div class="stat"><span class="stat-icon">${icon(img)}</span><div><div class="stat-label">${label}</div><div class="stat-value">${value}<small>${unit}</small></div></div></div>`).join('')}</div>`;
  }
  function home() {
    const date = new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });
    const today = data.activity[dayKey()]?.answered || 0;
    return `<div class="page-intro"><div><span class="eyebrow">YOUR LEARNING JOURNEY</span><p class="greeting">今日も、一歩ずつ進もう。</p></div><span class="date-label">${esc(date)}</span></div>
      ${!storageOK ? '<p class="storage-note">ブラウザの保存領域を利用できないため、履歴はこの画面を閉じると失われます。</p>' : ''}
      ${data.active ? `<div class="resume-banner">${icon('clock')}<p>前回の学習から続けましょう。<small>${esc(data.active.label)} · ${data.active.answers.length} / ${data.active.ids.length} 問回答済み</small></p><a href="#quiz" class="btn small secondary">再開する ${icon('arrow')}</a></div>` : ''}
      <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><span class="pill">${icon('spark')} AWS CERTIFIED AI PRACTITIONER</span><h1 id="hero-title">小さな一問が、<br>合格への一歩に。</h1><p class="hero-description">「なぜ正解か」がわかる4択クイズ。<br>キーワードをつなげて、使える知識へ。</p><div class="hero-actions"><button class="btn primary" data-action="quick">今日の10問をはじめる ${icon('arrow')}</button><button class="btn ghost" data-action="setup">${icon('settings')} 学習設定</button></div></div><div class="hero-art" aria-hidden="true"><div class="art-grid"></div><div class="orbit"></div><div class="brain-tile">${icon('brain')}</div><span class="art-label label-a">${icon('layers')} foundation models</span><span class="art-label label-b">${icon('spark')} generative AI</span><span class="art-label label-c">${icon('shield')} responsible AI</span><span class="art-spark">✳</span></div></section>
      ${statsRow()}
      <div class="home-lower"><section aria-labelledby="domain-heading"><div class="section-heading"><h2 id="domain-heading">分野から学ぶ</h2><span class="tiny">5 DOMAINS · ${BANK.length} QUESTIONS</span></div><div class="domain-list">${DOMAINS.map(d => {
        const questions = BANK.filter(q => q.domain === d.id); const done = questions.filter(q => data.answers[q.id]).length;
        return `<button class="domain-card" style="${style(d)}" data-action="domain" data-domain="${d.id}" aria-label="${d.name}を学習する"><span class="domain-number">0${d.id}</span><span class="domain-body"><span class="domain-name">${d.name}</span><span class="domain-detail"><span>${questions.length}問</span><span>学習済み ${done} / ${questions.length}</span></span><span class="domain-track"><span style="width:${percentage(done, questions.length)}%"></span></span></span><span class="domain-side"><span>出題比率 ${d.weight}%</span>${icon('chevron')}</span></button>`;
      }).join('')}</div></section><aside class="home-aside"><div class="section-heading"><h2>学びのヒント</h2><span class="tiny">STUDY NOTE</span></div><div class="note-card"><div class="note-heading">${icon('bulb')} 迷ったときの、見分け方。</div><h3>RAG？ それとも<br>ファインチューニング？</h3><p>問題文の「何を変えたいか」に注目。<br>新しい事実を参照するのか、<br>モデルの振る舞いを変えるのか。</p><div class="note-keyword">最新の情報 → RAG<br>回答の振る舞い → Fine-tuning</div><a class="note-link" href="#notes">虎の巻でもっと見る ${icon('arrow')}</a></div><div class="mini-info">${icon('checkCircle')}<span>${today ? `今日はすでに${today}問に取り組みました。` : 'まずは1日10問、約5〜10分から。'}<br>回答と履歴は、このブラウザに自動保存。</span></div></aside></div>${footer()}`;
  }
  function bookmarkButton(id) {
    const marked = data.bookmarks.includes(id);
    return `<button class="icon-button ${marked ? 'saved' : ''}" data-action="bookmark" data-id="${esc(id)}" aria-pressed="${marked}" aria-label="${marked ? 'あとで見るから外す' : 'あとで見るに保存'}">${icon('bookmark')}</button>`;
  }
  function quiz() {
    const s = data.active; if (!s) return home();
    const q = byId.get(s.ids[s.index]); const d = domain(q.domain); const answer = s.answers[s.index];
    const selected = answer ? answer.selected : s.selected;
    return `<div class="quiz-shell"><div class="quiz-top"><a class="back-button" href="#home">${icon('back')} 中断して戻る</a><span class="quiz-counter"><strong>${String(s.index + 1).padStart(2, '0')}</strong> / ${String(s.ids.length).padStart(2, '0')}</span></div><div class="progress-track" role="progressbar" aria-label="学習の進み具合" aria-valuemin="0" aria-valuemax="${s.ids.length}" aria-valuenow="${s.answers.length}"><div class="progress-fill" style="width:${percentage(s.answers.length, s.ids.length)}%"></div></div>
      <article class="question-card" aria-labelledby="question-title"><div class="question-meta"><div><span class="domain-badge" style="${style(d)}">分野 ${q.domain} · ${d.short}</span><p class="question-topic">${esc(q.topic)}</p></div>${bookmarkButton(q.id)}</div><p class="question-label">QUESTION ${String(s.index + 1).padStart(2, '0')}</p><h1 class="question-text" id="question-title">${esc(q.question)}</h1><p class="question-instruction">最も適切なものを1つ選んでください。</p><div class="options" role="group" aria-label="4つの選択肢">${q.options.map((text, i) => {
        const state = answer ? (i === q.correct ? 'correct' : i === selected ? 'incorrect' : '') : i === selected ? 'selected' : '';
        return `<button class="option ${state}" data-action="select" data-index="${i}" ${answer ? 'disabled' : `aria-pressed="${i === selected}"`}><span class="option-letter">${'ABCD'[i]}</span><span class="option-content">${esc(text)}</span>${answer && i === q.correct ? '<span class="answer-tag">正答</span>' : answer && i === selected ? '<span class="answer-tag">選択</span>' : ''}</button>`;
      }).join('')}</div></article>
      ${answer ? `<section class="answer-panel" aria-labelledby="answer-status"><div class="answer-status ${answer.correct ? '' : 'wrong'}" id="answer-status" tabindex="-1">${icon(answer.correct ? 'checkCircle' : 'xCircle')}<span>${answer.correct ? '正解！ その調子です。' : 'あと一歩。ポイントを確認しよう。'}</span><small>${s.answers.filter(a => a.correct).length} / ${s.answers.length} 正解</small></div><div class="answer-body"><h2 class="answer-heading">正答</h2><div class="correct-answer">${'ABCD'[q.correct]}. ${esc(q.options[q.correct])}</div><h2 class="answer-heading">解説</h2><p>${esc(q.explanation)}</p><div class="points-box"><h2 class="points-title">${icon('bulb')} 正解を導くポイント</h2><ul>${q.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div><details class="choice-details"><summary>4つの選択肢の見分け方</summary>${q.choiceNotes.map((n, i) => `<div class="choice-detail"><strong>${'ABCD'[i]}.</strong><span>${esc(n)}</span></div>`).join('')}</details><div class="source-note">学習資料：${esc(q.source)} · ${esc(q.id.toUpperCase())}</div></div></section>` : ''}
      </div><div class="quiz-dock"><div class="quiz-dock-inner"><span class="dock-note">${answer ? '解説を読んで、理解を定着。' : '選んだら「回答する」をタップ。'}<span class="keyboard-help"><br><span class="key-label">1–4</span>選択 <span class="key-label">Enter</span>決定</span></span><button class="btn primary" data-action="${answer ? 'next' : 'submit'}" ${!answer && !Number.isInteger(selected) ? 'disabled' : ''}>${answer ? (s.index === s.ids.length - 1 ? '学習結果を見る' : '次の問題へ') : '回答する'} ${icon(answer ? 'arrow' : 'check')}</button></div></div>`;
  }
  function review() {
    const wrong = wrongIds(); const ids = reviewFilter === 'wrong' ? wrong : data.bookmarks;
    return `<span class="eyebrow">REVIEW & REMEMBER</span><h1 class="page-title">理解を、もう一度。</h1><p class="page-subtitle">苦手をひとつずつ減らして、確かな知識に。</p><div class="tabs" role="tablist" aria-label="復習の種類"><button class="tab ${reviewFilter === 'wrong' ? 'active' : ''}" role="tab" aria-selected="${reviewFilter === 'wrong'}" data-action="review-tab" data-filter="wrong">要復習<span class="count">${wrong.length}</span></button><button class="tab ${reviewFilter === 'saved' ? 'active' : ''}" role="tab" aria-selected="${reviewFilter === 'saved'}" data-action="review-tab" data-filter="saved">あとで見る<span class="count">${data.bookmarks.length}</span></button></div>${ids.length ? `<div class="review-toolbar"><p>${reviewFilter === 'wrong' ? '直近の回答が不正解の問題です。<br>正解すると、要復習から外れます。' : '気になった問題を、いつでも解き直せます。'} </p><button class="btn small primary" data-action="review-all">まとめて復習 ${icon('arrow')}</button></div><div class="review-list">${ids.map(id => {
      const q = byId.get(id); const d = domain(q.domain);
      return `<article class="review-item"><div class="review-item-body"><span class="domain-badge" style="${style(d)}">${d.short}</span><h3>${esc(q.question)}</h3><small>${esc(q.topic)}</small></div>${bookmarkButton(id)}<button class="btn small secondary" data-action="review-one" data-id="${id}">この問題を解く ${icon('arrow')}</button></article>`;
    }).join('')}</div>` : `<div class="empty-state"><div class="empty-icon">${icon(reviewFilter === 'wrong' ? 'checkCircle' : 'bookmark')}</div><h2>${reviewFilter === 'wrong' ? 'いま、要復習の問題はありません。' : '気になる問題を、ここに。'}</h2><p>${reviewFilter === 'wrong' ? '間違えた問題が自動で集まります。<br>まずはクイズに取り組んでみましょう。' : '問題のしおりマークをタップすると、<br>ここからまとめて復習できます。'}</p><a class="btn primary" href="#home">学習する ${icon('arrow')}</a></div>`}${footer()}`;
  }
  function stats() {
    return `<span class="eyebrow">YOUR PROGRESS</span><h1 class="page-title">積み重ねが、力になる。</h1><p class="page-subtitle">昨日より、少しわかる。その変化を記録しよう。</p>${statsRow('stats')}<div class="analytics-grid"><section class="panel"><h2>分野ごとの理解度</h2>${DOMAINS.map(d => {
      const pool = BANK.filter(q => q.domain === d.id); const answered = pool.filter(q => data.answers[q.id]); const correct = answered.filter(q => data.answers[q.id].lastCorrect).length;
      return `<div class="analytics-domain" style="${style(d)}"><div class="analytics-domain-top"><strong>${d.short}</strong><span>${answered.length ? percentage(correct, answered.length) + '%' : '未学習'}</span></div><div class="domain-track"><span style="width:${percentage(correct, pool.length)}%"></span></div><small>学習済み ${answered.length} / ${pool.length}問 · 直近で正解 ${correct}問</small></div>`;
    }).join('')}<p class="session-note">割合は回答済み問題の直近の正答率、バーは全問題に対する直近で正解した問題数を表します。</p></section><section class="panel"><h2>最近の学習</h2>${data.sessions.length ? data.sessions.slice(0, 8).map(s => `<a class="history-item" href="#result/${esc(s.id)}"><div><p>${esc(s.label)}</p><small>${esc(new Date(s.completedAt).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' }))} · ${s.answers.length}問 · ${s.answers.filter(a => a.correct).length}問正解</small></div><span class="history-percent">${percentage(s.answers.filter(a => a.correct).length, s.answers.length)}<small>%</small></span></a>`).join('') : '<p class="text-muted" style="font-size:12px">学習を最後まで終えると、ここに結果が並びます。</p>'}<p class="session-note">完了した学習を最大50回分保存します。中断中の回答も累計と分野別の記録には反映されます。</p></section></div><div class="reset-row"><p>記録は端末・ブラウザごとに保存されます。正答率は本試験のスコアや合否を示すものではありません。</p><button class="btn ghost small" data-action="reset">学習記録をリセット</button></div>${footer()}`;
  }
  const NOTES = [
    ['CUSTOMIZATION', '変えたいのは「知識」？「振る舞い」？', [['RAG', '社内規程など、更新される外部の事実を検索して参照。'], ['Fine-tuning', '学習によって文体やタスク固有の振る舞いに適応。'], ['プロンプト', 'まずは指示・例・回答形式を工夫。重みの更新は不要。']]],
    ['AWS SERVICES', 'Bedrock と SageMaker AI', [['Bedrock', '複数の基盤モデルをAPIで利用。サーバー管理を省く。'], ['SageMaker AI', '独自MLモデルの学習・実験・デプロイを管理。']]],
    ['RAG & AGENTS', '調べて答える？ 操作を実行する？', [['Knowledge Bases', '文書検索と回答への情報追加で、RAGを簡略化。'], ['Agents', 'ツールを呼び、外部APIの操作や複数段階の処理を実行。']]],
    ['EVALUATION', '見逃しと誤検知を区別する', [['Recall', '実際の陽性をどれだけ拾えたか。見逃しを減らしたい。'], ['Precision', '陽性と判定したもののうち正しい割合。誤警報を減らしたい。'], ['F1', 'PrecisionとRecallの調和平均。両方を重視。']]],
    ['INFERENCE', '生成パラメータの3つの軸', [['Temperature', '生成のランダム性。低くしても完全一致を保証しない。'], ['Top-k', '次トークンの候補を、確率上位の「個数」で制限。'], ['Top-p', '候補の「累積確率」で制限。nucleus sampling。']]],
    ['LOGGING', '「誰が」「どう動く」「何を送った」', [['CloudTrail', '誰が・いつ・どのAWS APIを呼んだかを監査。'], ['CloudWatch', '遅延やエラーなどのメトリクスとログを監視。'], ['呼び出しログ', 'Bedrockへの入力と出力本文。明示的な有効化が必要。']]],
    ['GROUNDING', 'RAGの品質を分けて考える', [['検索の関連性', '質問に合った文書を取得できているか。'], ['忠実度', '生成した回答が取得した出典から逸脱していないか。'], ['完全性', '期限や手順など、必要事項が漏れなく含まれるか。']]],
    ['AGENTCORE', '実行・接続・記憶を区別する', [['Runtime', 'エージェントをホストし、セッションを分離して実行。'], ['Gateway', '既存APIなどをエージェントのツールとして接続。'], ['Memory', '会話やユーザーの情報を記憶し、再利用。']]],
    ['RESPONSIBLE AI', '精度が高いだけで、公平とは限らない', [['公平性', '年齢や属性など、集団ごとの評価差や不利益を確認。'], ['説明可能性', 'なぜその判断をしたか、寄与した特徴量を説明。'], ['透明性', 'AIの利用目的・プロセス・制約を利用者に開示。']]],
    ['SECURITY', '内容の安全性と、アクセス権限', [['Guardrails', '有害な内容や禁止話題、個人情報などの入出力を制御。'], ['IAM', 'AWSリソースへの権限を、必要最小限に制御。'], ['Macie', 'S3にある個人情報などの機微データを発見・分類。']]],
    ['AI SERVICES', '入力からサービスを選ぶ', [['Transcribe', '音声 → 文字起こし。'], ['Polly', 'テキスト → 読み上げ音声。'], ['Textract', 'スキャン文書 → 文字・フォーム・表を抽出。']]],
    ['ML BASICS', '過学習と学習不足', [['過学習', '訓練では良いのに未知データでは悪い。正則化や早期終了。'], ['学習不足', '訓練でも評価でも悪い。モデルの表現力や学習を見直す。'], ['汎化', '未知のデータに対しても適切に予測できる能力。']]],
    ['PROMPTING', '例をいくつ渡すか', [['Zero-shot', 'プロンプトにお手本なし。訓練データがゼロではない。'], ['One-shot', 'お手本が1例。'], ['Few-shot', 'お手本が複数例。モデルの重みは通常変えない。']]],
    ['SECURITY RISKS', '悪意はどこから入ってくるか', [['Prompt injection', '入力によって、もとの指示を無視させようとする。'], ['間接的な注入', '検索文書やWebページに悪意ある指示が混ざる。'], ['Data poisoning', '学習データに悪意ある情報を混入する。']]],
    ['MODEL ADAPTATION', '追加学習にも、目的の違いがある', [['教師あり調整', '指示と期待する回答のペアで、タスクに適応。'], ['継続的事前学習', 'ラベルなしの大量の専門文書で、事前学習を続ける。'], ['蒸留', '大きなモデルの能力を、小さなモデルに移す。']]],
    ['EXAM STRATEGY', '1語だけで、答えを決めない', [['何を', '対象は文書・音声・画像・モデル・権限のどれか。'], ['どうしたい', '検索・生成・学習・操作・監査のどれが目的か。'], ['制約は', '最新性・コスト・速度・説明可能性を確認する。']]]
  ];
  function notesCards() {
    const term = noteSearch.toLocaleLowerCase().trim();
    const cards = NOTES.filter(n => JSON.stringify(n).toLocaleLowerCase().includes(term));
    return cards.length ? cards.map(([tag, title, comparisons]) => `<article class="keyword-card"><span class="eyebrow">${tag}</span><h3>${esc(title)}</h3>${comparisons.map(([key, text]) => `<div class="keyword-comparison"><strong>${esc(key)}</strong><span>${esc(text)}</span></div>`).join('')}</article>`).join('') : '<p class="no-results" role="status">一致するキーワードがありません。</p>';
  }
  function notes() {
    return `<span class="eyebrow">THE FIELD NOTES</span><h1 class="page-title">迷ったら、虎の巻。</h1><p class="page-subtitle">キーワードを丸暗記する前に、選択肢の違いをつかもう。</p><div class="guide-banner">${icon('bulb')}<span><strong>「何を」「どうしたい」「制約は何か」の順に読む。</strong><br>ひとつの単語で判断せず、問題文の条件を組み合わせるのがコツです。</span></div><div class="search-field">${icon('search')}<input id="note-search" type="search" placeholder="キーワードで探す（例：RAG、監査、Recall）" aria-label="虎の巻を検索" value="${esc(noteSearch)}"></div><div class="notes-grid" id="notes-grid">${notesCards()}</div><section class="panel" style="margin-top:24px"><h2>この学習サイトについて</h2><p class="session-note">添付資料「AIF-C01_2026_キーワード虎の巻_統合版」（2026年10月15日版）をもとに、100問を独自作成しました。元の模擬試験の設問を転載したものではありません。学習用にすべて単一選択の4択としています。</p><p class="session-note">5分野の問題数は、AWS公式試験ガイドの出題比率（20%・24%・28%・14%・14%）に合わせています。「今日の10問」は分野を混ぜた練習で、本試験の模擬スコアではありません。本試験には複数回答の問題もあり、合否はスケールドスコアで判定されます。</p><p class="session-note">サービスの仕様や試験範囲は更新されます。添付資料はv1.1を参照していますが、確認時点では公式変更履歴にv1.2（2026年10月29日公開）もあります。<a class="inline-link" href="https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-revisions.html" target="_blank" rel="noopener noreferrer">公式の変更履歴</a>と<a class="inline-link" href="https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html" target="_blank" rel="noopener noreferrer">試験ガイド</a>をあわせて確認してください。</p><p class="session-note"><a class="inline-link" href="./AIF-C01/AIF-C01_2026_キーワード虎の巻_統合版.md" target="_blank" rel="noopener noreferrer">元のキーワード虎の巻を開く ↗</a></p></section>${footer()}`;
  }
  function result(id) {
    const s = data.sessions.find(s => s.id === id); if (!s) return '<div class="empty-state"><h2>学習結果が見つかりません。</h2><p>最近50回分の結果を保存しています。</p><a class="btn primary" href="#stats">学習記録へ</a></div>';
    const correct = s.answers.filter(a => a.correct).length; const wrong = s.answers.length - correct;
    const time = Math.max(1, Math.round((s.completedAt - s.startedAt) / 60000));
    return `<div class="result-shell"><section class="result-hero"><div class="result-icon">${icon('award')}</div><span class="eyebrow">SESSION COMPLETE</span><h1>${correct === s.answers.length ? '全問正解。すばらしい積み重ね。' : '今日の一歩、おつかれさま。'}</h1><div class="result-score">${correct}<small>/ ${s.answers.length} 問正解</small></div><p>${wrong ? '間違えた問題は、理解を深めるチャンスです。' : '学んだポイントを、次の問題でも活かしましょう。'}</p><div class="result-meta"><span>正答率 ${percentage(correct, s.answers.length)}%</span><span>約 ${time} 分</span><span>${esc(s.label)}</span></div></section><div class="result-actions">${wrong ? `<button class="btn primary" data-action="retry-session" data-id="${esc(s.id)}">間違えた${wrong}問を復習 ${icon('repeat')}</button>` : '<button class="btn primary" data-action="quick">次の10問へ '+icon('arrow')+'</button>'}<a class="btn secondary" href="#home">学習ホームへ</a></div><div class="section-heading"><h2>今回の問題</h2><span class="tiny">RESULTS</span></div><div>${s.answers.map(a => { const q = byId.get(a.id); return `<div class="result-question ${a.correct ? '' : 'wrong'}">${icon(a.correct ? 'checkCircle' : 'xCircle')}<p>${esc(q.question)}<small>正答：${esc(q.options[q.correct])}</small></p>${bookmarkButton(q.id)}<button class="icon-button" data-action="review-one" data-id="${esc(q.id)}" aria-label="この問題を解き直す">${icon('repeat')}</button></div>`; }).join('')}</div><p class="session-note">この正答率は学習用の指標です。本試験のスケールドスコアや合否とは異なります。</p></div>`;
  }
  function render(scroll = true) {
    const hash = location.hash.slice(1) || 'home';
    currentRoute = hash.split('/')[0];
    if (currentRoute === 'quiz' && !data.active) { location.hash = 'home'; return; }
    if (!['home', 'quiz', 'review', 'stats', 'notes', 'result'].includes(currentRoute)) { location.hash = 'home'; return; }
    document.body.classList.toggle('quiz-mode', currentRoute === 'quiz');
    nav();
    $('#main').innerHTML = currentRoute === 'quiz' ? quiz() : currentRoute === 'review' ? review() : currentRoute === 'stats' ? stats() : currentRoute === 'notes' ? notes() : currentRoute === 'result' ? result(hash.split('/')[1]) : home();
    document.title = `${{home:'一問ずつ、合格に近づく。',quiz:'学習する',review:'復習する',stats:'学習記録',notes:'虎の巻',result:'学習結果'}[currentRoute]} — AIF LAB`;
    if (scroll) { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  }
  function shuffle(list) {
    const arr = [...list]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr;
  }
  function chooseQuestions(pool, count, unseen) {
    if (!unseen) return shuffle(pool).slice(0, count).map(q => q.id);
    const freshPool = shuffle(pool.filter(q => !data.answers[q.id]));
    const seenPool = shuffle(pool.filter(q => data.answers[q.id]));
    return [...freshPool, ...seenPool].slice(0, count).map(q => q.id);
  }
  function start(ids, label) {
    if (!ids.length) { toast('対象の問題がありません。'); return; }
    data.active = { ids, index: 0, selected: null, answers: [], label, startedAt: Date.now() };
    save(); closeModal();
    if (location.hash === '#quiz') render(); else location.hash = 'quiz';
  }
  function requestStart(ids, label) {
    if (data.active) {
      openModal(`<div class="modal-head"><h2>新しい学習をはじめますか？</h2><button class="icon-button" data-action="close-modal" aria-label="閉じる">${icon('x')}</button></div><p class="modal-description">中断中の「${esc(data.active.label)}」は終了します。回答済みの学習記録は残ります。</p><div class="modal-actions"><button class="btn secondary" data-action="resume">前回を再開</button><button class="btn primary" id="replace-session">新しくはじめる</button></div>`);
      $('#replace-session').addEventListener('click', () => start(ids, label), { once: true });
    } else start(ids, label);
  }
  function quick() { requestStart(chooseQuestions(BANK, 10, true), '全分野ミックス'); }
  function openModal(html) {
    if (!$('#dialog-root').firstChild) modalReturnFocus = document.activeElement;
    $('#dialog-root').innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="学習設定">${html}</section></div>`;
    document.body.classList.add('modal-open');
    const el = $('.modal button, .modal select, .modal input'); el?.focus();
  }
  function closeModal() {
    $('#dialog-root').innerHTML = ''; document.body.classList.remove('modal-open');
    if (modalReturnFocus?.isConnected) modalReturnFocus.focus({ preventScroll: true }); modalReturnFocus = null;
  }
  function setupModal(d = 0) {
    setup.domain = d;
    openModal(`<div class="modal-head"><h2>自分のペースで学ぼう。</h2><button class="icon-button" data-action="close-modal" aria-label="閉じる">${icon('x')}</button></div><p class="modal-description">分野と問題数を選んで、学習をはじめましょう。</p><label class="field-label" for="setup-domain">学習する分野</label><select class="form-select" id="setup-domain"><option value="0">全分野ミックス · 100問</option>${DOMAINS.map(d => `<option value="${d.id}" ${setup.domain === d.id ? 'selected' : ''}>${d.name} · ${BANK.filter(q => q.domain === d.id).length}問</option>`).join('')}</select><span class="field-label">1回の問題数</span><div class="count-options" role="group" aria-label="問題数">${[10, 20, 100].map(n => `<button class="count-option ${setup.count === n ? 'active' : ''}" data-action="count" data-count="${n}" aria-pressed="${setup.count === n}">${n === 100 ? 'すべて' : n + '問'}</button>`).join('')}</div><label class="checkbox-label"><input type="checkbox" id="setup-unseen" ${setup.unseen ? 'checked' : ''}>まだ解いていない問題を優先する</label><p class="session-note" id="setup-summary"></p><button class="btn primary full" data-action="start-setup">学習をはじめる ${icon('arrow')}</button>`);
    updateSetupSummary();
  }
  function updateSetupSummary() {
    const pool = setup.domain ? BANK.filter(q => q.domain === setup.domain) : BANK;
    const count = Math.min(setup.count, pool.length);
    $('#setup-summary').textContent = `${count}問をランダムに出題します。回答後は自分のペースで解説を確認できます。`;
  }
  function select(index) {
    const s = data.active; if (!s || s.answers[s.index] || ![0,1,2,3].includes(index)) return;
    s.selected = index; save(); render(false);
    $(`.option[data-index="${index}"]`)?.focus({ preventScroll: true });
  }
  function submit() {
    const s = data.active; if (!s || s.answers[s.index] || !Number.isInteger(s.selected)) return;
    const q = byId.get(s.ids[s.index]); const correct = s.selected === q.correct; const at = Date.now();
    s.answers.push({ id: q.id, selected: s.selected, correct, at });
    const old = data.answers[q.id] || { attempts: 0, correct: 0 };
    data.answers[q.id] = { attempts: old.attempts + 1, correct: old.correct + Number(correct), lastCorrect: correct, lastAt: at };
    const day = dayKey(); const activity = data.activity[day] || { answered: 0, correct: 0 };
    data.activity[day] = { answered: activity.answered + 1, correct: activity.correct + Number(correct) };
    save(); render(false);
    requestAnimationFrame(() => { $('#answer-status')?.focus({ preventScroll: true }); $('.answer-panel')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); });
  }
  function next() {
    const s = data.active; if (!s || !s.answers[s.index]) return;
    if (s.index === s.ids.length - 1) {
      const id = `s${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
      data.sessions.unshift({ id, label: s.label, startedAt: s.startedAt, completedAt: Date.now(), answers: s.answers });
      data.sessions = data.sessions.slice(0, 50); data.active = null; save(); location.hash = `result/${id}`;
    } else { s.index++; s.selected = null; save(); render(); }
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.skip-link')) { event.preventDefault(); $('#main').focus(); return; }
    const btn = event.target.closest('[data-action]'); if (!btn || btn.disabled) return;
    const action = btn.dataset.action;
    if (action === 'quick') quick();
    else if (action === 'setup') setupModal(0);
    else if (action === 'domain') setupModal(Number(btn.dataset.domain));
    else if (action === 'close-modal') closeModal();
    else if (action === 'resume') { closeModal(); location.hash = 'quiz'; }
    else if (action === 'count') { setup.count = Number(btn.dataset.count); $('.count-options').querySelectorAll('button').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', String(b === btn)); }); updateSetupSummary(); }
    else if (action === 'start-setup') { const pool = setup.domain ? BANK.filter(q => q.domain === setup.domain) : BANK; const ids = chooseQuestions(pool, setup.count, setup.unseen); requestStart(ids, setup.domain ? domain(setup.domain).short : '全分野ミックス'); }
    else if (action === 'select') select(Number(btn.dataset.index));
    else if (action === 'submit') submit();
    else if (action === 'next') next();
    else if (action === 'bookmark') {
      const id = btn.dataset.id; const marked = data.bookmarks.includes(id);
      data.bookmarks = marked ? data.bookmarks.filter(x => x !== id) : [...data.bookmarks, id]; save();
      if (currentRoute === 'review') render(false);
      else document.querySelectorAll(`[data-action="bookmark"][data-id="${id}"]`).forEach(b => { b.classList.toggle('saved', !marked); b.setAttribute('aria-pressed', String(!marked)); b.setAttribute('aria-label', !marked ? 'あとで見るから外す' : 'あとで見るに保存'); });
      toast(marked ? 'あとで見るから外しました' : 'あとで見るに保存しました');
    }
    else if (action === 'review-tab') { reviewFilter = btn.dataset.filter; render(false); $(`.tab[data-filter="${reviewFilter}"]`)?.focus({preventScroll:true}); }
    else if (action === 'review-all') requestStart(shuffle(reviewFilter === 'wrong' ? wrongIds() : data.bookmarks), reviewFilter === 'wrong' ? '苦手を復習' : 'あとで見る');
    else if (action === 'review-one') requestStart([btn.dataset.id], '1問復習');
    else if (action === 'retry-session') { const s = data.sessions.find(s => s.id === btn.dataset.id); if (s) requestStart(shuffle(s.answers.filter(a => !a.correct).map(a => a.id)), '間違えた問題を復習'); }
    else if (action === 'reset') openModal(`<div class="modal-head"><h2>学習記録をリセット</h2><button class="icon-button" data-action="close-modal" aria-label="閉じる">${icon('x')}</button></div><p class="modal-description">このブラウザの回答履歴・あとで見る・中断中の学習をすべて削除します。この操作は取り消せません。</p><div class="modal-actions"><button class="btn secondary" data-action="close-modal">キャンセル</button><button class="btn danger" data-action="confirm-reset">削除する</button></div>`);
    else if (action === 'confirm-reset') { data = fresh(); save(); closeModal(); render(); toast('学習記録をリセットしました'); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'setup-domain') { setup.domain = Number(e.target.value); updateSetupSummary(); }
    if (e.target.id === 'setup-unseen') setup.unseen = e.target.checked;
  });
  document.addEventListener('input', e => { if (e.target.id === 'note-search') { noteSearch = e.target.value; $('#notes-grid').innerHTML = notesCards(); } });
  document.addEventListener('keydown', e => {
    if ($('.modal')) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      if (e.key === 'Tab') { const elements = [...$('.modal').querySelectorAll('button,select,input,a[href]')].filter(el => !el.disabled); const first = elements[0]; const last = elements.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
      return;
    }
    if (currentRoute !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey || ['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) return;
    if (/^[1-4]$/.test(e.key)) { e.preventDefault(); select(Number(e.key) - 1); }
    if (e.key === 'Enter' && (e.target.closest('.option') || !['BUTTON', 'A', 'SUMMARY'].includes(e.target.tagName))) { e.preventDefault(); const s = data.active; if (s?.answers[s.index]) next(); else submit(); }
  });
  $('#dialog-root').addEventListener('click', e => { if (e.target.classList.contains('modal-backdrop')) closeModal(); });
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  if (!BANK.length) { $('#main').innerHTML = '<div class="empty-state"><h1>問題データを読み込めませんでした。</h1><p>questions.jsがindex.htmlと同じ場所にあることを確認してください。</p></div>'; return; }
  render();
})();
