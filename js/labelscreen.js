/* NurseDose GH - the Training labels screen. The student picks a kind of container, looks at a made-up label
   and taps a part to see what it means and what to check. The drawing itself is built in js/labels.js. */
(function () {
  var NS = window.NurseDose;
  var form = document.getElementById('lb-form');
  if (!form || !NS || !NS.labels) return;
  var L = NS.labels;

  function $(id) { return document.getElementById(id); }
  var stage = $('lb-stage'), panel = $('lb-panel'), textBox = $('lb-text'), next = $('lb-next');
  var kind = 'vial', index = 0;

  function show(part, built) {
    var p = built.parts.filter(function (x) { return x.id === part; })[0];
    if (!p) return;
    panel.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = p.title;
    var read = document.createElement('p'); read.className = 'lb-read'; read.textContent = 'On this label: ' + p.text;
    var means = document.createElement('p'); means.textContent = p.means;
    var check = document.createElement('p'); var b = document.createElement('strong'); b.textContent = 'Check: ';
    check.appendChild(b); check.appendChild(document.createTextNode(p.check));
    [h, read, means, check].forEach(function (n) { panel.appendChild(n); });
    Array.prototype.forEach.call(stage.querySelectorAll('.lb-part'), function (g) { g.classList.toggle('is-on', g.getAttribute('data-part') === part); });
  }

  function draw() {
    var list = L.samples(kind);
    var built = L.build(kind, list[index % list.length]);
    stage.innerHTML = built.svg;
    textBox.textContent = built.text;
    panel.innerHTML = '';
    var hint = document.createElement('p'); hint.className = 'muted';
    hint.textContent = 'Tap a part of the label to see what it means.';
    panel.appendChild(hint);
    Array.prototype.forEach.call(stage.querySelectorAll('.lb-part'), function (g) {
      var id = g.getAttribute('data-part');
      g.addEventListener('click', function () { show(id, built); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(id, built); } });
    });
  }

  Array.prototype.forEach.call(form.elements.lbkind, function (r) {
    r.addEventListener('change', function () { kind = r.value; index = 0; draw(); });
  });
  next.addEventListener('click', function () { index += 1; draw(); });
  draw();
})();
