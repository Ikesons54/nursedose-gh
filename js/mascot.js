/* NurseDose GH - "Dosi", the app mascot. An original character drawn as SVG (no image files needed).
   Moods: 'wave' (waves hello), 'calm' (just floats and blinks).
   Tap Dosi (every mascot except the opening splash; pass { tap: false } to turn it off) and Dosi reacts: a hop, a spin or a squish, and says a short study tip.
   The tips never give a dose, a range or a diluent. Five quick taps make Dosi dizzy. */
(function () {
  window.NurseDose = window.NurseDose || {};
  var count = 0;

  function svg(mood) {
    var id = 'dosi-body-' + (count++);
    return '' +
'<svg class="mascot-svg" viewBox="0 0 160 184" role="img" aria-label="Dosi, the NurseDose mascot">' +
'<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
'<stop offset="0" stop-color="#21B7A5"/><stop offset="1" stop-color="#087F83"/></linearGradient></defs>' +
'<ellipse class="m-shadow" cx="80" cy="176" rx="40" ry="6" fill="#000" opacity=".16"/>' +
'<g class="m-float">' +
  '<path d="M80 30 Q80 16 88 10" stroke="#102A43" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '<g class="m-spark"><path d="M90 0 L93 7 L100 10 L93 13 L90 20 L87 13 L80 10 L87 7 Z" fill="#F2B632"/></g>' +
  '<ellipse cx="58" cy="166" rx="17" ry="8" fill="#102A43"/><ellipse cx="102" cy="166" rx="17" ry="8" fill="#102A43"/>' +
  '<path d="M80 30 C124 30 142 64 142 102 C142 142 120 166 80 166 C40 166 18 142 18 102 C18 64 36 30 80 30 Z" fill="url(#' + id + ')"/>' +
  '<ellipse cx="60" cy="62" rx="17" ry="9" fill="#fff" opacity=".2" transform="rotate(-25 60 62)"/>' +
  '<ellipse cx="20" cy="114" rx="9" ry="15" fill="#0A8F86" transform="rotate(18 20 114)"/>' +
  '<g class="m-arm"><ellipse cx="142" cy="108" rx="9" ry="15" fill="#0A8F86" transform="rotate(-18 142 108)"/></g>' +
  '<g class="m-eye"><ellipse cx="60" cy="90" rx="13" ry="17" fill="#fff"/><circle cx="62" cy="92" r="8" fill="#14212E"/><circle cx="65" cy="88" r="3" fill="#fff"/></g>' +
  '<g class="m-eye"><ellipse cx="100" cy="90" rx="13" ry="17" fill="#fff"/><circle cx="102" cy="92" r="8" fill="#14212E"/><circle cx="105" cy="88" r="3" fill="#fff"/></g>' +
  '<ellipse cx="42" cy="114" rx="8" ry="5" fill="#F2B632" opacity=".6"/><ellipse cx="118" cy="114" rx="8" ry="5" fill="#F2B632" opacity=".6"/>' +
  '<path d="M68 116 Q80 130 92 116" stroke="#14212E" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '<rect x="74" y="136" width="12" height="4" rx="2" fill="#F2B632"/><rect x="78" y="132" width="4" height="12" rx="2" fill="#F2B632"/>' +
'</g></svg>';
  }

  var TIPS = [
    'Hi, I’m Dosi! Ready to practise?',
    'Write the formula in words first.',
    'Check your units before you calculate.',
    'Slow and steady wins the exam.',
    'Does your answer look sensible? Check it backwards.',
    'Never guess a dose. Check your guideline or ask your tutor.',
    'One small practice set a day adds up.',
    'Tap me again!'
  ];
  var MOVES = ['hop', 'spin', 'squish'];

  // Pure and testable: each tap returns { move, text }. Five taps within 3 seconds make Dosi dizzy.
  function reactor() {
    var n = 0, times = [];
    return function tap(now) {
      times.push(now);
      while (times.length && now - times[0] > 3000) times.shift();
      if (times.length >= 5) { times = []; return { move: 'dizzy', text: 'Whoa, I’m dizzy! Give me a second.' }; }
      var r = { move: MOVES[n % MOVES.length], text: TIPS[n % TIPS.length] };
      n++;
      return r;
    };
  }

  function makeTappable(container) {
    var react = reactor(), bubble = null, hideTimer = null;
    container.classList.add('tappable');
    container.setAttribute('role', 'button');
    container.setAttribute('tabindex', '0');
    container.setAttribute('aria-label', 'Dosi. Tap for a study tip.');
    function act() {
      var r = react(Date.now());
      var cls = 'react-' + r.move;
      container.classList.remove('react-hop', 'react-spin', 'react-squish', 'react-dizzy');
      void container.offsetWidth;                       // restart the animation
      container.classList.add(cls);
      if (!bubble) {
        bubble = document.createElement('div');
        bubble.className = 'mascot-bubble';
        bubble.setAttribute('role', 'status');
        container.appendChild(bubble);
      }
      bubble.textContent = r.text;
      bubble.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { bubble.hidden = true; }, 3200);
    }
    container.addEventListener('click', act);
    container.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
    });
    container.addEventListener('animationend', function (e) {
      if (/^m-react/.test(e.animationName)) container.classList.remove('react-hop', 'react-spin', 'react-squish', 'react-dizzy');
    });
  }

  // Put the mascot inside a container. The markup is fixed text written above, never user input.
  function mount(container, mood, sizeClass, options) {
    if (!container) return;
    container.className = (container.className ? container.className + ' ' : '') + 'mascot ' + (mood === 'wave' ? 'wave ' : '') + (sizeClass || '');
    container.innerHTML = svg(mood);
    if (!(options && options.tap === false) && sizeClass !== 'mascot-xl') makeTappable(container);   // tappable everywhere except the opening splash
  }

  window.NurseDose.mascot = { svg: svg, mount: mount, reactor: reactor };
})();
