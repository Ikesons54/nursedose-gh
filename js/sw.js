<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>NurseDose GH</title>
  <meta name="description" content="A mobile-first nursing education platform for Ghanaian nursing and midwifery students: step-by-step medication calculations, practice and exams. Works offline.">
  <meta name="theme-color" content="#0F5C4D" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0B1F1B" media="(prefers-color-scheme: dark)">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="NurseDose">
  <link rel="manifest" href="manifest.json">
  <link rel="icon" href="icons/icon-192.png">
  <link rel="apple-touch-icon" href="icons/icon-192.png">
  <link rel="stylesheet" href="css/styles.css">
  <script>try{var m=localStorage.getItem('nd_mode');document.documentElement.setAttribute('data-mode',m==='professional'?'professional':'student');if(sessionStorage.getItem('nd_splash'))document.documentElement.className+=' no-splash'}catch(e){document.documentElement.setAttribute('data-mode','student')}</script>
</head>
<body>
  <div id="splash" class="splash" aria-hidden="true">
    <div id="splash-mascot"></div>
    <p class="splash-name">NurseDose GH</p>
    <p class="splash-tag">Calculate. Understand. Practice. Improve.</p>
    <p class="splash-brand">Powered by FWXplus</p>
  </div>
  <div id="onboarding" class="ob" role="dialog" aria-modal="true" aria-labelledby="ob-title" hidden></div>

  <header class="bar">
    <div class="top">
      <button id="menuBtn" class="icon-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
      </button>
      <span class="mark" aria-hidden="true">Rx</span>
      <span class="name">NurseDose GH</span>
      <span class="mode-pill" id="modePill" hidden>Professional</span>
    </div>
  </header>

  <div id="scrim" hidden></div>
  <nav id="drawer" class="drawer" aria-label="Main menu" inert>
    <div class="drawer-head">
      <span class="drawer-title">Menu</span>
      <button id="closeBtn" class="icon-btn" type="button" aria-label="Close menu">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
      </button>
    </div>
    <ul id="menu-list" class="menu-list"></ul>
    <div class="drawer-foot"><button id="modeBtn" class="ghost" type="button"></button></div>
  </nav>

  <main>
    <!-- Calculator (home) -->
    <section id="view-calculator" data-view="calculator">
      <section class="intro">
        <h1 tabindex="-1"><span class="student-only">Understand drug calculations. Don’t cram them.</span><span class="pro-only">Dose and IV calculations, step by step.</span></h1>
        <p><span class="student-only">Step-by-step dose calculations for Ghana nursing students. Works without internet.</span><span class="pro-only">Clear working you can check, for Ghana health professionals. Works without internet.</span></p>
      </section>

      <section class="calc" aria-labelledby="calc-title">
        <h2 id="calc-title">Dose calculator</h2>

        <form id="calc-form" novalidate>
          <fieldset class="seg">
            <legend class="sr">Medicine form</legend>
            <label><input type="radio" name="form" value="liquid" checked><span>Liquid / injection</span></label>
            <label><input type="radio" name="form" value="tablet"><span>Tablet</span></label>
          </fieldset>

          <div class="field">
            <label for="ordered">Ordered dose (what the doctor wrote)</label>
            <div class="pair">
              <input id="ordered" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 500">
              <select id="orderedUnit" aria-label="Ordered dose unit">
                <option value="mg">mg</option>
                <option value="g">g</option>
                <option value="mcg">mcg</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label for="stock">Stock dose (what is on the label)</label>
            <div class="pair">
              <input id="stock" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 1000">
              <select id="stockUnit" aria-label="Stock dose unit">
                <option value="mg">mg</option>
                <option value="g">g</option>
                <option value="mcg">mcg</option>
              </select>
            </div>
          </div>

          <div class="field" id="volumeRow">
            <label for="volume">Stock volume (the label says it is in how many ml?)</label>
            <div class="pair single">
              <input id="volume" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 2">
              <span class="suffix">ml</span>
            </div>
          </div>

          <div class="actions">
            <button type="submit" class="primary">Calculate</button>
            <button type="button" id="clear" class="ghost">Clear</button>
          </div>
        </form>

        <div id="result" aria-live="polite"></div>
      </section>

      <div class="shortcuts">
        <a class="shortcut" href="#weight">
          <strong>Weight-based dose <span class="new">New</span></strong>
          <span>Dose per kg, in ml or tablets</span>
        </a>
        <a class="shortcut" href="#convert">
          <strong>Convert units <span class="new">New</span></strong>
          <span>mg and ml, kg and lb, hours and minutes</span>
        </a>
        <a class="shortcut" href="#iv">
          <strong>IV fluids</strong>
          <span>Flow rate, drops per minute and time</span>
        </a>
        <a class="shortcut student-only" href="#exam">
          <strong>Exam mode</strong>
          <span>Timed test with a score and weak areas</span>
        </a>
        <a class="shortcut student-only" href="#practice-mode">
          <strong>Practice mode</strong>
          <span>Answer questions and get instant feedback</span>
        </a>
        <a class="shortcut student-only" href="#practice">
          <strong>Question bank</strong>
          <span>30 questions with worked answers</span>
        </a>
      </div>
    </section>

    <!-- IV fluids -->
    <section id="view-iv" data-view="iv" hidden>
      <h1 class="view-title" tabindex="-1">IV fluids</h1>
      <p class="muted" id="iv-hint"></p>

      <section class="calc" aria-labelledby="iv-title">
        <h2 id="iv-title">What do you want to find?</h2>
        <form id="iv-form" novalidate>
          <fieldset class="seg seg3">
            <legend class="sr">What to find</legend>
            <label><input type="radio" name="ivmode" value="rate" checked><span>ml per hour</span></label>
            <label><input type="radio" name="ivmode" value="drops"><span>Drops per min</span></label>
            <label><input type="radio" name="ivmode" value="time"><span>How long</span></label>
          </fieldset>

          <div class="field">
            <label for="iv-volume">Volume of fluid</label>
            <div class="pair single">
              <input id="iv-volume" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 1000">
              <span class="suffix">ml</span>
            </div>
          </div>

          <div class="field" id="iv-time-row">
            <span class="field-label" id="iv-time-label">Time to run over</span>
            <div class="time-pair" role="group" aria-labelledby="iv-time-label">
              <div class="pair single"><input id="iv-hours" type="number" inputmode="decimal" step="any" min="0" placeholder="8" aria-label="Hours"><span class="suffix">hours</span></div>
              <div class="pair single"><input id="iv-minutes" type="number" inputmode="decimal" step="any" min="0" placeholder="0" aria-label="Minutes"><span class="suffix">min</span></div>
            </div>
          </div>

          <div class="field" id="iv-rate-row" hidden>
            <label for="iv-rate">Flow rate</label>
            <div class="pair single">
              <input id="iv-rate" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 125">
              <span class="suffix">ml/hr</span>
            </div>
          </div>

          <div class="field" id="iv-start-row" hidden>
            <label for="iv-start">Start time (optional, 24-hour clock)</label>
            <input id="iv-start" class="time-input" type="time">
          </div>

          <div class="field" id="iv-drop-row" hidden>
            <label for="iv-drop">Drop factor (printed on the giving set packet)</label>
            <select id="iv-drop">
              <option value="">Choose…</option>
              <option value="10">10 drops per ml</option>
              <option value="15">15 drops per ml</option>
              <option value="20">20 drops per ml</option>
              <option value="60">60 drops per ml (micro-drip)</option>
            </select>
          </div>

          <div class="actions">
            <button type="submit" class="primary">Calculate</button>
            <button type="button" id="iv-clear" class="ghost">Clear</button>
          </div>
        </form>
        <div id="iv-result" aria-live="polite"></div>
      </section>
      <button id="iv-convert-link" class="ghost install-btn" type="button">Convert hours and minutes</button>
    </section>

    <!-- Weight-based dose -->
    <section id="view-weight" data-view="weight" hidden>
      <h1 class="view-title" tabindex="-1">Weight-based dose</h1>
      <p class="muted">Use this when the order is written per kg of body weight.</p>

      <section class="calc" aria-labelledby="wt-title">
        <h2 id="wt-title">Dose from weight</h2>
        <form id="wt-form" novalidate>
          <div class="field">
            <label for="wt-weight">Patient’s weight</label>
            <div class="pair">
              <input id="wt-weight" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 20">
              <select id="wt-wunit" aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option><option value="g">g</option></select>
            </div>
          </div>

          <fieldset class="seg">
            <legend class="sr">How the order is written</legend>
            <label><input type="radio" name="wtbasis" value="dose" checked><span>Per dose</span></label>
            <label><input type="radio" name="wtbasis" value="day"><span>Per day</span></label>
          </fieldset>

          <div class="field">
            <label for="wt-dose">Ordered dose per kg</label>
            <div class="pair">
              <input id="wt-dose" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 10">
              <select id="wt-dunit" aria-label="Dose unit"><option value="mg">mg</option><option value="mcg">mcg</option><option value="g">g</option></select>
            </div>
            <p class="muted wt-per" id="wt-per">per kg for each dose</p>
          </div>

          <div class="field" id="wt-n-row" hidden>
            <label for="wt-n">Number of doses in 24 hours</label>
            <div class="pair single">
              <input id="wt-n" type="number" inputmode="numeric" step="1" min="1" placeholder="e.g. 3">
              <span class="suffix">doses</span>
            </div>
          </div>

          <details class="opt" id="wt-opt">
            <summary>Change the dose to ml or tablets (optional)</summary>
            <fieldset class="seg">
              <legend class="sr">Medicine form</legend>
              <label><input type="radio" name="wtform" value="liquid" checked><span>Liquid / injection</span></label>
              <label><input type="radio" name="wtform" value="tablet"><span>Tablet</span></label>
            </fieldset>
            <div class="field">
              <label for="wt-stock">Stock dose (what is on the label)</label>
              <div class="pair">
                <input id="wt-stock" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 400">
                <select id="wt-sunit" aria-label="Stock unit"><option value="mg">mg</option><option value="g">g</option><option value="mcg">mcg</option></select>
              </div>
            </div>
            <div class="field" id="wt-vol-row">
              <label for="wt-vol">Stock volume (the label says it is in how many ml?)</label>
              <div class="pair single">
                <input id="wt-vol" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 5">
                <span class="suffix">ml</span>
              </div>
            </div>
          </details>

          <div class="field">
            <label for="wt-max">Maximum single dose in mg (optional)</label>
            <div class="pair single">
              <input id="wt-max" type="number" inputmode="decimal" step="any" min="0" placeholder="from your drug reference">
              <span class="suffix">mg</span>
            </div>
            <p class="muted">The app does not know the maximum for any drug. Type it from your reference and the app will compare.</p>
          </div>

          <div class="actions">
            <button type="submit" class="primary">Calculate</button>
            <button type="button" id="wt-clear" class="ghost">Clear</button>
          </div>
        </form>
        <div id="wt-result" aria-live="polite"></div>
      </section>
    </section>

    <!-- Convert units -->
    <section id="view-convert" data-view="convert" hidden>
      <h1 class="view-title" tabindex="-1">Convert units</h1>
      <form id="cv-tabs" novalidate>
        <fieldset class="seg seg3">
          <legend class="sr">What to convert</legend>
          <label><input type="radio" name="cvtab" value="mgml" checked><span>mg and ml</span></label>
          <label><input type="radio" name="cvtab" value="units"><span>Units</span></label>
          <label><input type="radio" name="cvtab" value="time"><span>Hours and min</span></label>
        </fieldset>
      </form>

      <!-- mg and ml -->
      <section class="calc" id="cv-mgml" aria-labelledby="cv-mgml-title">
        <h2 id="cv-mgml-title">Change mg to ml (or ml to mg)</h2>
        <p class="muted">mg measures weight and ml measures volume. You need the strength of the medicine to go between them.</p>
        <form id="cv-mgml-form" novalidate>
          <fieldset class="seg">
            <legend class="sr">Direction</legend>
            <label><input type="radio" name="cvdir" value="toMl" checked><span>I have mg, find ml</span></label>
            <label><input type="radio" name="cvdir" value="toMg"><span>I have ml, find mg</span></label>
          </fieldset>

          <div class="field" id="cv-amount-row">
            <label for="cv-amount">Dose you have</label>
            <div class="pair">
              <input id="cv-amount" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 150">
              <select id="cv-amount-unit" aria-label="Dose unit"><option value="mg">mg</option><option value="g">g</option><option value="mcg">mcg</option></select>
            </div>
          </div>
          <div class="field" id="cv-volume-row" hidden>
            <label for="cv-volume">Volume you have</label>
            <div class="pair single">
              <input id="cv-volume" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 4">
              <span class="suffix">ml</span>
            </div>
          </div>

          <fieldset class="seg">
            <legend class="sr">How the strength is written</legend>
            <label><input type="radio" name="cvst" value="label" checked><span>mg in ml (label)</span></label>
            <label><input type="radio" name="cvst" value="percent"><span>Percentage (%)</span></label>
          </fieldset>

          <div class="field" id="cv-label-row">
            <label for="cv-s-amount">Strength on the label</label>
            <div class="pair">
              <input id="cv-s-amount" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 250">
              <select id="cv-s-unit" aria-label="Strength unit"><option value="mg">mg</option><option value="g">g</option><option value="mcg">mcg</option></select>
            </div>
            <label class="cv-in" for="cv-s-vol">in how many ml?</label>
            <div class="pair single">
              <input id="cv-s-vol" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 5">
              <span class="suffix">ml</span>
            </div>
          </div>
          <div class="field" id="cv-percent-row" hidden>
            <label for="cv-percent">Percentage strength</label>
            <div class="pair single">
              <input id="cv-percent" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 2">
              <span class="suffix">%</span>
            </div>
          </div>

          <div class="actions">
            <button type="submit" class="primary">Convert</button>
            <button type="button" id="cv-mgml-clear" class="ghost">Clear</button>
          </div>
        </form>
        <div id="cv-mgml-result" aria-live="polite"></div>
      </section>

      <!-- units -->
      <section class="calc" id="cv-units" aria-labelledby="cv-units-title" hidden>
        <h2 id="cv-units-title">Change one unit to another</h2>
        <form id="cv-units-form" novalidate>
          <div class="field">
            <label for="cv-u-value">Amount</label>
            <input id="cv-u-value" class="plain-input" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 1.5">
          </div>
          <div class="field">
            <label for="cv-u-from">From</label>
            <select id="cv-u-from">
              <optgroup label="Weight"><option>kg</option><option selected>g</option><option>mg</option><option>mcg</option><option>lb</option></optgroup>
              <optgroup label="Volume"><option>L</option><option>ml</option></optgroup>
              <optgroup label="Time"><option>hours</option><option>minutes</option></optgroup>
            </select>
          </div>
          <div class="field">
            <label for="cv-u-to">To</label>
            <select id="cv-u-to">
              <optgroup label="Weight"><option>kg</option><option>g</option><option selected>mg</option><option>mcg</option><option>lb</option></optgroup>
              <optgroup label="Volume"><option>L</option><option>ml</option></optgroup>
              <optgroup label="Time"><option>hours</option><option>minutes</option></optgroup>
            </select>
          </div>
          <div class="actions">
            <button type="submit" class="primary">Convert</button>
            <button type="button" id="cv-units-clear" class="ghost">Clear</button>
          </div>
        </form>
        <div id="cv-units-result" aria-live="polite"></div>
      </section>

      <!-- hours and minutes -->
      <section class="calc" id="cv-time" aria-labelledby="cv-time-title" hidden>
        <h2 id="cv-time-title">Hours and minutes</h2>
        <p class="muted">Formulas need time as a decimal number of hours. The part after the decimal point is part of an hour, not minutes.</p>
        <form id="cv-time-form" novalidate>
          <fieldset class="seg">
            <legend class="sr">Direction</legend>
            <label><input type="radio" name="cvtm" value="toHM" checked><span>Decimal → hours and min</span></label>
            <label><input type="radio" name="cvtm" value="toDec"><span>Hours and min → decimal</span></label>
          </fieldset>
          <div class="field" id="cv-dec-row">
            <label for="cv-dec">Time in decimal hours</label>
            <div class="pair single">
              <input id="cv-dec" type="number" inputmode="decimal" step="any" min="0" placeholder="e.g. 6.75">
              <span class="suffix">hours</span>
            </div>
          </div>
          <div class="field" id="cv-hm-row" hidden>
            <span class="field-label" id="cv-hm-label">Time</span>
            <div class="time-pair" role="group" aria-labelledby="cv-hm-label">
              <div class="pair single"><input id="cv-h" type="number" inputmode="decimal" step="any" min="0" placeholder="2" aria-label="Hours"><span class="suffix">hours</span></div>
              <div class="pair single"><input id="cv-m" type="number" inputmode="decimal" step="any" min="0" placeholder="20" aria-label="Minutes"><span class="suffix">min</span></div>
            </div>
          </div>
          <div class="actions">
            <button type="submit" class="primary">Convert</button>
            <button type="button" id="cv-time-clear" class="ghost">Clear</button>
          </div>
        </form>
        <div id="cv-time-result" aria-live="polite"></div>
      </section>
    </section>

    <!-- Practice mode -->
    <section id="view-practice-mode" data-view="practice-mode" hidden>
      <h1 class="view-title" tabindex="-1">Practice mode</h1>
      <div id="pm-setup"></div>
      <div id="pm-quiz" hidden></div>
      <div id="pm-results" hidden></div>
    </section>

    <!-- Exam mode -->
    <section id="view-exam" data-view="exam" hidden>
      <h1 class="view-title" tabindex="-1">Exam mode</h1>
      <div id="ex-setup"></div>
      <div id="ex-quiz" hidden></div>
      <div id="ex-results" hidden></div>
    </section>

    <!-- Question bank -->
    <section id="view-practice" data-view="practice" hidden>
      <h1 class="view-title" tabindex="-1">Question bank</h1>
      <p class="muted">Try each one on paper first, then check your working.</p>
      <div id="chips" class="chips"></div>
      <div id="qlist"></div>
      <p id="qstatus" class="muted" aria-live="polite"></p>
    </section>

    <!-- Formula library -->
    <section id="view-formulas" data-view="formulas" hidden>
      <h1 class="view-title" tabindex="-1">Formula library</h1>
      <p class="muted">Search for a formula, then open it to see a worked example.</p>
      <label class="fl-label" for="fl-search">Search</label>
      <input id="fl-search" class="fl-search" type="search" placeholder="e.g. drip, kg, tablet" autocomplete="off" autocapitalize="none" spellcheck="false">
      <div id="fl-chips" class="chips"></div>
      <div id="fl-list"></div>
      <p id="fl-status" class="muted" aria-live="polite"></p>
    </section>

    <!-- Quick reference -->
    <section id="view-reference" data-view="reference" hidden>
      <h1 class="view-title" tabindex="-1">Quick reference</h1>
      <p><a class="textlink" href="#formulas">See all formulas with examples →</a></p>

      <div class="ref-card">
        <h2>The formulas</h2>
        <dl class="steps">
          <div><dt>Liquids and injections</dt><dd>Ordered ÷ Stock × Volume</dd></div>
          <div><dt>Tablets</dt><dd>Ordered ÷ Stock</dd></div>
        </dl>
      </div>

      <div class="ref-card">
        <h2>Unit conversions</h2>
        <table class="conv">
          <tbody>
            <tr><th scope="row">1 g</th><td>= 1000 mg</td></tr>
            <tr><th scope="row">1 mg</th><td>= 1000 mcg</td></tr>
          </tbody>
        </table>
        <p class="muted">Always make the units match before you divide.</p>
      </div>

      <div class="ref-card">
        <h2>A worked example</h2>
        <p class="ask">Ordered: 500 mg. Stock: 1000 mg in 2 ml. How much do you give?</p>
        <dl class="steps">
          <div><dt>Formula</dt><dd>Ordered ÷ Stock × Volume</dd></div>
          <div><dt>Put in the numbers</dt><dd>500 ÷ 1000 × 2</dd></div>
          <div><dt>Answer</dt><dd class="answer">1 ml</dd></div>
        </dl>
      </div>

      <div class="ref-card">
        <h2>Before you give</h2>
        <ul class="tips">
          <li>Ask: does the answer make sense next to one full tablet or the full stock volume?</li>
          <li>Tablets are usually given whole or as a half.</li>
          <li>Check every dose with your tutor and your hospital’s protocol.</li>
        </ul>
      </div>
    </section>

    <!-- Sources -->
    <section id="view-sources" data-view="sources" hidden>
      <h1 class="view-title" tabindex="-1">Sources</h1>
      <p>Professional content will always show its source and edition. These are Ghana’s national reference documents.</p>
      <p class="muted">The calculators and formulas in this app are standard arithmetic and are not copied from these documents. Guideline-based content, such as doses and protocols, will be added later with the exact source and edition shown, and checked by clinicians first.</p>
      <div id="src-list"></div>
      <p id="src-note" class="muted" aria-live="polite">Loading sources…</p>
    </section>

    <!-- Install the app -->
    <section id="view-install" data-view="install" hidden>
      <h1 class="view-title" tabindex="-1">Install the app</h1>
      <p class="muted">Add NurseDose GH to your home screen so it opens like a normal app.</p>

      <div class="ref-card">
        <h2>iPhone (Safari)</h2>
        <ol class="how">
          <li>Open this page in <strong>Safari</strong>.</li>
          <li>Tap the <strong>Share</strong> button.</li>
          <li>Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
        </ol>
      </div>

      <div class="ref-card">
        <h2>Android (Chrome)</h2>
        <ol class="how">
          <li>Open this page in <strong>Chrome</strong>.</li>
          <li>Tap the <strong>⋮</strong> menu.</li>
          <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
        </ol>
      </div>

      <button id="installBtn" class="primary install-btn" type="button" hidden>Install NurseDose now</button>
      <p class="status-line" id="standalone-note" hidden>You are using the installed app.</p>
      <p class="status-line" id="offline-status">Checking offline support…</p>
      <p class="muted">Open the app once with internet so it can save itself for offline use.</p>
    </section>

    <!-- About and safety -->
    <section id="view-about" data-view="about" hidden>
      <h1 class="view-title" tabindex="-1">About and safety</h1>
      <div id="about-mascot"></div>
      <div class="ref-card">
        <h2>NurseDose GH</h2>
        <p>A mobile-first nursing education platform for Ghanaian nursing and midwifery students. It brings step-by-step calculation tools, practice questions, formula references and exam preparation into one place, and it works offline.</p>
      </div>
      <div class="ref-card philosophy">
        <h2>Calculate. Understand. Practice. Improve.</h2>
        <p>The goal is not just to give answers. It is to help you understand the reasoning behind each calculation and build confidence through structured practice.</p>
      </div>
      <details class="ref-card coming">
        <summary>What is coming</summary>
        <ul class="tips">
          <li><strong>Learning improvements:</strong> a bigger question bank, better mistake review and personal practice tips.</li>
          <li><strong>Exam preparation:</strong> mock exams, a readiness score, progress and study streaks.</li>
          <li><strong>Intelligent learning:</strong> an AI nursing tutor and clearer AI explanations.</li>
          <li><strong>More nursing subjects:</strong> pharmacology, clinical skills and more, with licensed past questions.</li>
          <li><strong>Tutors and schools:</strong> assignments, quizzes and class analytics.</li>
          <li><strong>A nursing community</strong> across Ghana and West Africa.</li>
        </ul>
        <p class="muted">Plans can change.</p>
      </details>
      <div class="ref-card safety">
        <h2>For learning only</h2>
        <p>This app is a study aid. Always check doses with your tutor and your hospital’s protocol before giving any medicine.</p>
        <p>Practice questions marked <strong>Draft</strong> are still waiting for tutor review.</p>
      </div>
      <button id="replayBtn" class="ghost install-btn" type="button">Replay the intro</button>
      <p class="brand">Powered by FWXplus</p>
      <p class="muted">Version 0.13 (Weight-based dose, converters, finish time)</p>
    </section>
  </main>

  <footer>
    <p class="note">For learning only. Always check doses with your tutor and your hospital’s protocol.</p>
    <p class="brand">Powered by FWXplus</p>
  </footer>

  <script src="js/mode.js"></script>
  <script src="js/units.js"></script>
  <script src="js/calculator.js"></script>
  <script src="js/iv.js"></script>
  <script src="js/weight.js"></script>
  <script src="js/convert.js"></script>
  <script src="js/grader.js"></script>
  <script src="js/examlogic.js"></script>
  <script src="js/app.js"></script>
  <script src="js/mascot.js"></script>
  <script src="js/questions.js"></script>
  <script src="js/practice.js"></script>
  <script src="js/ivscreen.js"></script>
  <script src="js/toolscreens.js"></script>
  <script src="js/exam.js"></script>
  <script src="js/formulas.js"></script>
  <script src="js/sources.js"></script>
  <script src="js/menu.js"></script>
  <script src="js/intro.js"></script>
  <script src="js/pwa.js"></script>
</body>
</html>
