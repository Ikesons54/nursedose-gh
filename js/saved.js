/* NurseDose GH - saved items and mistake history, kept on this phone.
     Saved:    lessons, formulas and questions you star.
     Mistakes: questions you got wrong in Practice or Exam mode. A mistake leaves the list
               once you master it (right twice in Mastery mode).
     Mastered: how many questions you have mastered in each topic.
   create(storage) gives a store that can be tested in Node. In the browser it is
   window.NurseDose.saved, using localStorage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.saved = factory().create(root.localStorage); }
}(typeof self !== 'undefined' ? self : this, function () {

  var SAVED_KEY = 'nd_saved';
  var MISTAKES_KEY = 'nd_mistakes';
  var MASTERED_KEY = 'nd_mastered';
  var MAX_MISTAKES = 60;
  var DIRTY_KEY = 'nd_study_dirty';
  var TYPES = ['lessons', 'formulas', 'questions'];

  /* Join two copies (this phone and the account) without losing anything:
     saved items are joined, a mistake keeps its newest copy, mastered counts keep the higher number. */
  function merge(a, b) {
    a = a || {}; b = b || {};
    var saved = {};
    TYPES.forEach(function (t) {
      var seen = {}, out = [];
      ((a.saved || {})[t] || []).concat(((b.saved || {})[t] || [])).forEach(function (x) {
        if (x && x.id && !seen[x.id]) { seen[x.id] = true; out.push(x); }
      });
      saved[t] = out;
    });
    var byKey = {};
    (a.mistakes || []).concat(b.mistakes || []).forEach(function (m) {
      if (!m || !m.key) return;
      if (!byKey[m.key] || (m.at || 0) > (byKey[m.key].at || 0)) byKey[m.key] = m;
    });
    var mistakes = Object.keys(byKey).map(function (k) { return byKey[k]; })
      .sort(function (x, y) { return (y.at || 0) - (x.at || 0); }).slice(0, MAX_MISTAKES);
    var mastered = {};
    [a.mastered || {}, b.mastered || {}].forEach(function (m) {
      Object.keys(m).forEach(function (k) { var n = Number(m[k]) || 0; if (n > (mastered[k] || 0)) mastered[k] = n; });
    });
    return { saved: saved, mistakes: mistakes, mastered: mastered };
  }

  function create(storage, now) {
    now = now || function () { return Date.now(); };
    var listeners = [];

    function read(key, fallback) {
      try { var v = JSON.parse(storage.getItem(key)); return v && typeof v === 'object' ? v : fallback; } catch (e) { return fallback; }
    }
    function write(key, v, quiet) {
      try {
        storage.setItem(key, JSON.stringify(v));
        if (!quiet) storage.setItem(DIRTY_KEY, '1');
      } catch (e) { /* storage full or blocked */ }
      listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
    }
    function savedAll() {
      var s = read(SAVED_KEY, {});
      TYPES.forEach(function (t) { if (!Array.isArray(s[t])) s[t] = []; });
      return s;
    }

    /* ---------- saved items ---------- */
    // item = { id, title, data? }  (data holds a whole question when it has fresh numbers)
    function has(type, id) { return savedAll()[type].some(function (x) { return x.id === id; }); }
    function toggle(type, item) {
      if (TYPES.indexOf(type) === -1 || !item || !item.id) return false;
      var s = savedAll();
      var i = -1;
      s[type].forEach(function (x, n) { if (x.id === item.id) i = n; });
      if (i >= 0) s[type].splice(i, 1);
      else s[type].unshift({ id: item.id, title: item.title || item.id, data: item.data || null, at: now() });
      write(SAVED_KEY, s);
      return i < 0;
    }
    function list(type) { return savedAll()[type] || []; }
    function count() { var s = savedAll(); return TYPES.reduce(function (n, t) { return n + s[t].length; }, 0); }

    /* ---------- mistakes ---------- */
    function keyOf(q, text) { return q.generated ? 'text:' + text : 'id:' + q.id; }
    // q is the question, text its wording, typed what the student typed, answer the right answer text.
    function addMistake(q, text, typed, answer) {
      if (!q) return;
      var list = read(MISTAKES_KEY, []);
      if (!Array.isArray(list)) list = [];
      var key = keyOf(q, text);
      var found = null;
      list = list.filter(function (m) { if (m.key === key) { found = m; return false; } return true; });
      var m = found || { key: key, q: q, times: 0 };
      m.times++;
      m.typed = String(typed == null ? '' : typed).slice(0, 20);
      m.answer = answer || '';
      m.text = text || '';
      m.category = q.category || 'all';
      m.at = now();
      list.unshift(m);
      write(MISTAKES_KEY, list.slice(0, MAX_MISTAKES));
    }
    function mistakes() { var l = read(MISTAKES_KEY, []); return Array.isArray(l) ? l : []; }
    function removeMistake(key) { write(MISTAKES_KEY, mistakes().filter(function (m) { return m.key !== key; })); }
    function clearMistakes() { write(MISTAKES_KEY, []); }

    /* ---------- mastered ---------- */
    // Called when a question is mastered: it leaves the mistakes list and counts for its topic.
    function markMastered(q, text) {
      if (!q) return;
      var key = keyOf(q, text);
      var l = mistakes();
      var had = l.some(function (m) { return m.key === key; });
      if (had) write(MISTAKES_KEY, l.filter(function (m) { return m.key !== key; }));
      var m = read(MASTERED_KEY, {});
      var cat = q.category || 'all';
      m[cat] = (m[cat] || 0) + 1;
      write(MASTERED_KEY, m);
    }
    function mastered() { return read(MASTERED_KEY, {}); }

    function onChange(fn) { listeners.push(fn); }

    /* ---------- backup to the account (used by cloud.js) ---------- */
    function exportAll() { return { saved: savedAll(), mistakes: mistakes(), mastered: mastered() }; }
    function importAll(d) {
      var m = merge(d, {});           // tidies the shape
      write(SAVED_KEY, m.saved, true);
      write(MISTAKES_KEY, m.mistakes, true);
      write(MASTERED_KEY, m.mastered, true);
    }
    function isDirty() { try { return storage.getItem(DIRTY_KEY) === '1'; } catch (e) { return false; } }
    function markClean() { try { storage.setItem(DIRTY_KEY, '0'); } catch (e) { /* ignore */ } }
    function isEmpty() { return count() === 0 && mistakes().length === 0 && Object.keys(mastered()).length === 0; }

    return {
      TYPES: TYPES, has: has, toggle: toggle, list: list, count: count,
      addMistake: addMistake, mistakes: mistakes, removeMistake: removeMistake, clearMistakes: clearMistakes,
      markMastered: markMastered, mastered: mastered, onChange: onChange,
      exportAll: exportAll, importAll: importAll, isDirty: isDirty, markClean: markClean, isEmpty: isEmpty, merge: merge
    };
  }

  return { create: create, merge: merge };
}));
