/* NurseDose GH - discipline selector (interface only in build 0.29).
   Only Nursing is available. The others are shown honestly as coming later.
   Nothing is saved yet: choosing a discipline arrives in V2 (see docs/ROADMAP.md). */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};
  var DISCIPLINES = [
    { id: 'nursing', label: 'Nursing', ready: true },
    { id: 'pharmacy', label: 'Pharmacy', ready: false, when: 'Coming in version 2' },
    { id: 'midwifery', label: 'Midwifery', ready: false, when: 'Coming in version 4' },
    { id: 'laboratory', label: 'Laboratory', ready: false, when: 'Coming in version 4' }
  ];
  var btn = document.getElementById('disciplineBtn');
  var panel = document.getElementById('disciplineMenu');
  NS.discipline = {
    list: function () { return DISCIPLINES.slice(); },
    active: function () { return 'nursing'; }
  };
  if (!btn || !panel || !NS.shell) return;

  btn.innerHTML = '<span class="pill-label">Nursing</span>' + NS.icons.svg('chevron', 16);
  btn.setAttribute('aria-label', 'Discipline: Nursing');

  var head = document.createElement('p');
  head.className = 'pop-head';
  head.textContent = 'Discipline';
  panel.appendChild(head);
  DISCIPLINES.forEach(function (d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pop-item';
    if (d.ready) b.setAttribute('aria-current', 'true'); else b.disabled = true;
    var name = document.createElement('span');
    name.textContent = d.label;
    b.appendChild(name);
    var note = document.createElement('span');
    note.className = 'pop-note';
    note.textContent = d.ready ? 'Selected' : (d.when || 'Coming later');
    b.appendChild(note);
    panel.appendChild(b);
  });
  NS.shell.attachPopover(btn, panel);
})();
