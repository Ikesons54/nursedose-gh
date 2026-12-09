/* NurseDose GH - share a worked answer or a score on WhatsApp.
   Text only (light on data). Only the numbers the student typed are shared; never patient details. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.share = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  var APP_URL = 'https://ikesons54.github.io/nursedose-gh/';
  var FOOTER = 'Learning aid only. Check with your tutor.\nNurseDose GH · Learn. Calculate. Practise.\n' + APP_URL;

  // A calculator result ({ ok, label, answerText, extra, steps }) as a WhatsApp message.
  function resultText(r, title) {
    if (!r || !r.ok) return '';
    var lines = ['*NurseDose GH' + (title ? ': ' + title : '') + '*', ''];
    lines.push((r.label || 'Answer') + ': *' + r.answerText + '*' + (r.extra ? ' (' + r.extra + ')' : ''));
    if (r.steps && r.steps.length) {
      lines.push('', 'How we got it:');
      r.steps.forEach(function (s, i) { lines.push((i + 1) + '. ' + s.title + ': ' + s.text); });
    }
    lines.push('', FOOTER);
    return lines.join('\n');
  }

  // A practice or exam score. info: { kind: 'practice'|'exam'|'timed', right, total, topic, level, streak }
  function scoreText(info) {
    var what = info.kind === 'exam' ? 'a NurseDose GH exam' : info.kind === 'timed' ? 'a NurseDose GH timed challenge' : 'NurseDose GH practice';
    var line;
    if (info.kind === 'timed') line = 'I got *' + info.right + ' right* in ' + what;
    else {
      var pct = info.total ? Math.round(info.right / info.total * 100) : 0;
      line = 'I scored *' + info.right + ' of ' + info.total + '* (' + pct + '%) in ' + what;
    }
    var bits = [info.topic, info.level].filter(Boolean);
    if (bits.length) line += ' (' + bits.join(', ') + ')';
    var lines = [line + '.'];
    if (info.streak > 1) lines.push('Study streak: ' + info.streak + ' days in a row.');
    lines.push('', 'Practise drug calculations step by step, even offline:', 'NurseDose GH · Learn. Calculate. Practise.', APP_URL);
    return lines.join('\n');
  }

  function waLink(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  // Buttons: "Share on WhatsApp" (always) and "Share" (the phone's own share sheet, when it has one).
  function bar(getText) {
    var doc = typeof document !== 'undefined' ? document : null;
    if (!doc) return null;
    var box = doc.createElement('div');
    box.className = 'pm-actions share-bar';
    var wa = doc.createElement('button');
    wa.type = 'button';
    wa.className = 'ghost';
    wa.textContent = 'Share on WhatsApp';
    wa.addEventListener('click', function () {
      var url = waLink(getText());
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
    box.appendChild(wa);
    if (typeof navigator !== 'undefined' && navigator.share) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'ghost';
      b.textContent = 'Share';
      b.addEventListener('click', function () {
        navigator.share({ text: getText() }).catch(function () { /* closed by the user */ });
      });
      box.appendChild(b);
    }
    return box;
  }

  return { resultText: resultText, scoreText: scoreText, waLink: waLink, bar: bar, APP_URL: APP_URL };
}));
