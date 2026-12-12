/* NurseDose GH - practice and exam scores, saved on the device (and backed up when signed in).
   Only scores are kept. No patient data. Works in the browser and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.results = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  var KEY = 'nd_results';
  var MAX = 100;
  var KINDS = ['exam', 'practice'];
  var CATEGORIES = ['all', 'tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'];
  var memory = [];
  var listeners = [];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return Array.isArray(v) ? v : memory;
    } catch (e) { return memory; }
  }
  function write(list) {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked: kept in memory */ }
  }
  function emit() { listeners.slice().forEach(function (cb) { cb(); }); }

  function newId() {
    try { if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* fall through */ }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function seconds(v) {
    if (typeof v !== 'number' || !isFinite(v)) return null;
    return Math.max(0, Math.min(86400, Math.round(v)));
  }
  function cleanMistakes(m) {
    var out = {};
    if (!m || typeof m !== 'object') return out;
    Object.keys(m).slice(0, 20).forEach(function (k) {
      var n = Number(m[k]);
      if (/^[a-z0-9-]{1,30}$/.test(k) && isFinite(n) && n > 0 && n <= 100) out[k] = Math.round(n);
    });
    return out;
  }
  // { tablets: [right, total], ... } for mixed sets. Kept on the phone only.
  function cleanTopics(t) {
    var out = {};
    if (!t || typeof t !== 'object') return out;
    Object.keys(t).forEach(function (k) {
      var v = t[k];
      if (CATEGORIES.indexOf(k) < 1 || !Array.isArray(v)) return;
      var r = Math.round(Number(v[0])), n = Math.round(Number(v[1]));
      if (n >= 1 && n <= 100 && r >= 0 && r <= n) out[k] = [r, n];
    });
    return out;
  }
  function sortNewest(list) {
    return list.slice().sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
  }

  // Save one finished practice round or exam. Returns the saved record, or null if the numbers are not valid.
  function add(rec) {
    if (!rec || KINDS.indexOf(rec.kind) === -1 || CATEGORIES.indexOf(rec.category) === -1) return null;
    var total = Math.round(Number(rec.total)), correct = Math.round(Number(rec.correct));
    if (!(total >= 1 && total <= 100) || !(correct >= 0 && correct <= total)) return null;
    var item = {
      id: newId(), kind: rec.kind, category: rec.category, total: total, correct: correct,
      usedSeconds: seconds(rec.usedSeconds), allowedSeconds: seconds(rec.allowedSeconds),
      mistakes: cleanMistakes(rec.mistakes), topics: cleanTopics(rec.topics), at: new Date().toISOString(), synced: false
    };
    write([item].concat(read()).slice(0, MAX));
    emit();
    return item;
  }

  function all() { return read().slice(); }
  function unsynced() { return read().filter(function (r) { return !r.synced; }); }
  function markSynced(ids) {
    write(read().map(function (r) { if (ids.indexOf(r.id) !== -1) r.synced = true; return r; }));
    emit();
  }
  function clear() { write([]); emit(); }

  // Rows as the database stores them.
  function toRow(r, userId) {
    return { id: r.id, user_id: userId, kind: r.kind, category: r.category, total: r.total, correct: r.correct,
      used_seconds: r.usedSeconds, allowed_seconds: r.allowedSeconds, mistakes: r.mistakes, topics: r.topics || {}, created_at: r.at };
  }
  // Add results that came from the database, skipping ones already here.
  function mergeRemote(rows) {
    var have = {};
    var list = read();
    list.forEach(function (r) { have[r.id] = true; });
    var added = 0;
    (rows || []).forEach(function (x) {
      if (!x || have[x.id] || KINDS.indexOf(x.kind) === -1 || CATEGORIES.indexOf(x.category) === -1) return;
      list.push({ id: x.id, kind: x.kind, category: x.category, total: x.total, correct: x.correct,
        usedSeconds: x.used_seconds === undefined ? null : x.used_seconds, allowedSeconds: x.allowed_seconds === undefined ? null : x.allowed_seconds,
        mistakes: cleanMistakes(x.mistakes), topics: cleanTopics(x.topics), at: x.created_at, synced: true });
      have[x.id] = true;
      added++;
    });
    if (added) { write(sortNewest(list).slice(0, MAX)); emit(); }
    return added;
  }

  function percent(r) { return Math.round(r.correct / r.total * 100); }
  function avg(list) {
    if (!list.length) return 0;
    return Math.round(list.reduce(function (s, r) { return s + percent(r); }, 0) / list.length);
  }

  function summary() {
    var list = read();
    var exams = list.filter(function (r) { return r.kind === 'exam'; });
    var practice = list.filter(function (r) { return r.kind === 'practice'; });
    var byCategory = {};
    var mistakes = {};
    list.forEach(function (r) {
      var c = byCategory[r.category] || (byCategory[r.category] = { right: 0, total: 0 });
      c.right += r.correct; c.total += r.total;
      Object.keys(r.mistakes || {}).forEach(function (k) { mistakes[k] = (mistakes[k] || 0) + r.mistakes[k]; });
    });
    return {
      count: list.length,
      exams: { count: exams.length, average: avg(exams), best: exams.reduce(function (m, r) { return Math.max(m, percent(r)); }, 0) },
      practice: { count: practice.length, average: avg(practice) },
      byCategory: byCategory,
      mistakes: Object.keys(mistakes).map(function (k) { return { reason: k, count: mistakes[k] }; })
        .sort(function (a, b) { return b.count - a.count; }),
      recent: list.slice(0, 10)
    };
  }

  /* ---------- study streak ---------- */
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  // Days in a row with at least one practice round or exam, counting back from today
  // (or from yesterday, so the streak is not lost before you study today).
  function streak(now, extraDays) {
    now = now ? new Date(now) : new Date();
    var days = {};
    read().forEach(function (r) { var d = new Date(r.at); if (!isNaN(d)) days[dayKey(d)] = true; });
    (extraDays || []).forEach(function (iso) { var d = new Date(iso); if (!isNaN(d)) days[dayKey(d)] = true; });
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var activeToday = !!days[dayKey(today)];
    var d = new Date(today);
    if (!activeToday) d.setDate(d.getDate() - 1);
    var current = 0;
    while (days[dayKey(d)]) { current++; d.setDate(d.getDate() - 1); }
    // best run ever
    var keys = Object.keys(days).map(function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }).sort(function (a, b) { return a - b; });
    var best = 0, run = 0, prev = null;
    keys.forEach(function (t) {
      run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = t;
    });
    return { current: current, best: best, activeToday: activeToday, days: keys.length };
  }

  /* ---------- exam readiness ---------- */
  // For each reviewed topic: your accuracy over the last 3 sets that included it, in the last 30 days.
  // Topics you have not tried count as 0. Readiness is the average over TOPICS.
  // A topic whose questions are all still Draft (recon, added in build 0.33) is saved and shown like any
  // other, but joins readiness once a tutor approves it.
  var DRAFT_TOPICS = ['recon'];
  var TOPICS = CATEGORIES.slice(1).filter(function (t) { return DRAFT_TOPICS.indexOf(t) === -1; });
  function readiness(now) {
    now = now ? new Date(now).getTime() : Date.now();
    var since = now - 30 * 86400000;
    var per = {};
    TOPICS.forEach(function (t) { per[t] = []; });
    read().forEach(function (r) {         // newest first
      var t = new Date(r.at).getTime();
      if (!(t >= since)) return;
      if (r.category !== 'all') { if (per[r.category]) per[r.category].push([r.correct, r.total]); return; }
      Object.keys(r.topics || {}).forEach(function (k) { if (per[k]) per[k].push(r.topics[k]); });
    });
    var topics = {}, sum = 0, tried = 0;
    TOPICS.forEach(function (k) {
      var last = per[k].slice(0, 3);
      if (!last.length) { topics[k] = null; return; }
      var right = 0, total = 0;
      last.forEach(function (x) { right += x[0]; total += x[1]; });
      topics[k] = Math.round(right / total * 100);
      sum += topics[k];
      tried++;
    });
    return { percent: Math.round(sum / TOPICS.length), topics: topics, tried: tried };
  }

  function onChange(cb) { listeners.push(cb); }

  return { add: add, all: all, unsynced: unsynced, markSynced: markSynced, clear: clear, toRow: toRow,
    mergeRemote: mergeRemote, summary: summary, onChange: onChange, streak: streak, readiness: readiness, TOPICS: TOPICS, percent: percent, CATEGORIES: CATEGORIES };
}));
