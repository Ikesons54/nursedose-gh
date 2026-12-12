/* NurseDose GH - "Which formula do I use?"
   Step 1: what does the question ask you to find?
   Step 2: what does the question give you?
   Result: the formula in full words, why it fits, what to watch out for, and a button that
   opens the right calculator (already set to the right job) and the matching lesson.
   Data only: works in the browser and in Node, so every path can be tested. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.finder = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {

  // open = { route, part (weight: dose|safe, iv: fluids|drip, child: rule), mode (IV job), tab (converter tab) }
  var ASKS = [
    {
      key: 'give', label: 'How much to give (ml, tablets or capsules)', icon: 'pill',
      gives: [
        { key: 'stock', label: 'The ordered dose and the strength on the label', example: 'Give 500 mg. Dose on hand: 250 mg in 5 ml.',
          result: { title: 'Dose formula', formula: 'Desired dose ÷ Dose on hand × Quantity', also: 'Tablets and capsules: Desired dose ÷ Dose on hand',
            why: 'You know what was ordered and what the label holds, so divide one by the other.',
            watch: 'Change the units to match first (g to mg). Quantity is the ml the label strength comes in.',
            open: { route: 'calculator' }, lesson: 'l2' } },
        { key: 'perkg', label: 'A dose per kg and the patient’s weight', example: '15 mg per kg. The child weighs 20 kg.',
          result: { title: 'Weight-based dose', formula: 'Dose = Dose per kg × Weight in kg', also: 'Then Desired dose ÷ Dose on hand × Quantity for the ml',
            why: 'The order depends on body weight, so multiply by the weight first.',
            watch: 'Pounds? Divide by 2.2 to get kg. A dose “per day” is shared between the doses.',
            open: { route: 'weight', part: 'dose' }, lesson: 'l7' } },
        { key: 'percent', label: 'A percentage or “1 in 1000” solution', example: 'Give 100 mg of a 2% solution.',
          result: { title: 'Strength as a percentage', formula: 'A % solution means % grams in 100 ml (2% = 2 g in 100 ml = 20 mg per ml)', also: 'ml = Amount ÷ Strength per ml',
            why: 'The strength is written as a percentage, so turn it into mg per ml first.',
            watch: '1 in 1000 means 1 g in 1000 ml (1 mg per ml).',
            open: { route: 'convert', tab: 'mgml' }, lesson: 'l6' } }
      ]
    },
    {
      key: 'child', label: 'A child’s dose from the adult dose', icon: 'child',
      gives: [
        { key: 'years', label: 'The age in years (1 to 12)', example: 'A 6-year-old. Adult dose 600 mg.',
          result: { title: 'Young’s rule', formula: 'Child dose = Age in years ÷ (Age in years + 12) × Average adult dose',
            why: 'You only know the age, and the child is between 1 and 12.',
            watch: 'Add 12 to the age for the bottom line.',
            open: { route: 'child', part: 'young' }, lesson: 'l9' } },
        { key: 'months', label: 'The age in months (a baby under 1 year)', example: 'A 4-month-old. Adult dose 600 mg.',
          result: { title: 'Fried’s rule', formula: 'Infant’s dose = Age in months ÷ 150 × Average adult dose',
            why: 'A baby under 1 year: use the age in months.',
            watch: 'Divide by 150, not 12.',
            open: { route: 'child', part: 'fried' }, lesson: 'l9' } },
        { key: 'pounds', label: 'The weight in pounds', example: 'A child of 50 pounds. Adult dose 600 mg.',
          result: { title: 'Clark’s rule', formula: 'Child dose = Weight in pounds ÷ 150 × Average adult dose',
            why: 'You know the weight in pounds and the adult dose.',
            watch: '150 pounds stands for an average adult.',
            open: { route: 'child', part: 'clark', weightUnit: 'lb' }, lesson: 'l9' } },
        { key: 'kg', label: 'The weight in kg', example: 'A child of 38 kg. Adult dose 600 mg.',
          result: { title: 'Clark’s rule (kg version)', formula: 'Child dose = Weight in kg ÷ 68 × Average adult dose',
            why: 'You know the weight in kg and the adult dose.',
            watch: 'Kg go with 68. Some tutors change kg to pounds (× 2.2) and divide by 150 instead; the answer is almost the same.',
            open: { route: 'child', part: 'clark', weightUnit: 'kg' }, lesson: 'l9' } },
        { key: 'height', label: 'The weight and the height (or the BSA)', example: '27.2 kg and 91 cm tall. Adult dose 125 mg.',
          result: { title: 'Body surface area (BSA) rule', formula: 'BSA = √(Weight in kg × Height in cm ÷ 3600), then Child dose = BSA ÷ 1.73 × Average adult dose',
            also: 'Order per m²: Dose = Dose per m² × BSA',
            why: 'Weight and height together give the body surface area.',
            watch: 'Pounds and inches use 3131 instead of 3600. Change feet to inches (× 12).',
            open: { route: 'child', part: 'bsa' }, lesson: 'l10' } }
      ]
    },
    {
      key: 'safe', label: 'Whether the ordered dose is safe', icon: 'shield',
      gives: [
        { key: 'range', label: 'A safe range per kg, the weight and the order', example: '75 to 150 mg per kg per day, 30 kg, 2 g every 8 hours.',
          result: { title: 'Safe dose range check', formula: 'Safe range = Weight in kg × Safe dose per kg (low and high), then ÷ doses a day',
            why: 'Compare the order with the range worked out for this patient’s weight.',
            watch: 'Divide a per-day range by the number of doses (24 ÷ hours between doses). Change g to mg before comparing.',
            open: { route: 'weight', part: 'safe' }, lesson: 'l11' } }
      ]
    },
    {
      key: 'rate', label: 'ml per hour (flow rate or pump rate)', icon: 'drip',
      gives: [
        { key: 'voltime', label: 'The volume of fluid and the time', example: '1000 ml over 8 hours.',
          result: { title: 'Flow rate', formula: 'Rate (ml per hour) = Volume (ml) ÷ Time (hours)',
            why: 'You know how much fluid and how long it must run.',
            watch: 'Change minutes to hours first (30 minutes = 0.5 hours).',
            open: { route: 'iv', part: 'fluids', mode: 'rate' }, lesson: 'l4' } },
        { key: 'drug', label: 'A drug dose rate and what is in the bag', example: 'Heparin 200 units per hour. 20,000 units in 500 ml.',
          result: { title: 'Drug drip', formula: 'Rate (ml per hour) = Dose per hour ÷ Concentration per ml',
            also: 'Concentration per ml = Amount of drug ÷ Volume of fluid',
            why: 'A medicine is mixed in the bag, so work out how many ml hold the hourly dose.',
            watch: 'Per kg? × weight. Per minute? × 60. Match mg and mcg first.',
            open: { route: 'iv', part: 'drip' }, lesson: 'l12' } }
      ]
    },
    {
      key: 'drops', label: 'Drops per minute', icon: 'drop',
      gives: [
        { key: 'voltime', label: 'The volume, the time and the drop factor', example: '1000 ml over 8 hours, 20 drops per ml.',
          result: { title: 'Drops per minute', formula: 'Drops per minute = Volume (ml) × Drop factor ÷ Time (minutes)',
            why: 'You know the fluid, the time and the giving set.',
            watch: 'Time must be in minutes (8 hours = 480 minutes). Round to a whole drop.',
            open: { route: 'iv', part: 'fluids', mode: 'drops' }, lesson: 'l5' } },
        { key: 'mlhr', label: 'The ml per hour and the drop factor', example: '125 ml per hour, 15 drops per ml.',
          result: { title: 'Drops per minute from ml per hour', formula: 'Drops per minute = Flow rate (ml per hour) × Drop factor ÷ 60',
            why: 'You already have the hourly rate; divide by 60 for each minute.',
            watch: 'With a microdrip set (60 drops per ml), drops per minute = ml per hour.',
            open: { route: 'iv', part: 'fluids', mode: 'dropsFromRate' }, lesson: 'l5' } }
      ]
    },
    {
      key: 'time', label: 'How long a drip takes, or when it finishes', icon: 'clock',
      gives: [
        { key: 'mlhr', label: 'The volume and the ml per hour', example: '1000 ml at 125 ml per hour.',
          result: { title: 'Infusion time', formula: 'Time (hours) = Volume (ml) ÷ Rate (ml per hour)',
            why: 'Divide the fluid by how much runs each hour.',
            watch: 'Change the decimal hours to hours and minutes (0.5 hours = 30 minutes). Add a start time to get the finish time.',
            open: { route: 'iv', part: 'fluids', mode: 'time' }, lesson: 'l4' } },
        { key: 'drops', label: 'The volume, the drops per minute and the drop factor', example: '1000 ml at 15 drops per minute, 20 drops per ml.',
          result: { title: 'Time from drops per minute', formula: 'Time (minutes) = Volume (ml) × Drop factor ÷ Drops per minute',
            why: 'Find the total drops, then how many minutes they take to fall.',
            watch: 'Divide by 60 at the end to get hours.',
            open: { route: 'iv', part: 'fluids', mode: 'timeFromDrops' }, lesson: 'l5' } }
      ]
    },
    {
      key: 'volume', label: 'How much fluid has gone in', icon: 'beaker',
      gives: [
        { key: 'mlhr', label: 'The ml per hour and the time', example: '100 ml per hour for 6 hours.',
          result: { title: 'Volume given', formula: 'Volume (ml) = Rate (ml per hour) × Time (hours)',
            why: 'Every hour the rate in ml goes in.',
            watch: 'Use hours, not minutes.',
            open: { route: 'iv', part: 'fluids', mode: 'volumeFromRate' }, lesson: 'l4' } },
        { key: 'drops', label: 'The drops per minute, the drop factor and the time', example: '20 drops per minute, 15 drops per ml, 2 hours.',
          result: { title: 'Volume from drops per minute', formula: 'Volume (ml) = Drops per minute × Time (minutes) ÷ Drop factor',
            why: 'Count all the drops, then change drops to ml.',
            watch: 'Time in minutes (2 hours = 120 minutes).',
            open: { route: 'iv', part: 'fluids', mode: 'volumeFromDrops' }, lesson: 'l5' } }
      ]
    },
    {
      key: 'left', label: 'How much drug is left in the body (half-life)', icon: 'clock',
      gives: [
        { key: 'halflife', label: 'The dose, the half-life and the time (or the number of half-lives)', example: '500 mg, half-life 5 hours, after 4 half-lives.',
          result: { title: 'Half-life', formula: 'Number of half-lives = Time ÷ Half-life, then halve the dose that many times',
            also: 'Amount left = Starting amount × (½) to the power of the number of half-lives',
            why: 'Every half-life, half of what is in the body leaves.',
            watch: 'Put the half-life and the time in the same unit (hours or minutes) first.',
            open: { route: 'convert', tab: 'half' }, lesson: 'l14' } }
      ]
    },
    {
      key: 'mix', label: 'A powder that must be mixed with a diluent (reconstitution)', icon: 'beaker',
      gives: [
        { key: 'volume', label: 'The ordered dose, the amount of drug in the vial and the diluent or final volume from the label', example: 'Ordered: 250 mg. The vial holds 500 mg. After mixing the label says 5 ml.',
          result: { title: 'Volume to draw up after mixing', formula: 'Strength after mixing = Amount of drug in the vial ÷ Final volume, then Volume to draw up = Desired dose ÷ Strength after mixing',
            why: 'The powder is spread through all the liquid, so first find how much drug is in each ml, then how many ml hold the ordered dose.',
            watch: 'Use the final volume from the label when it gives one. The powder takes up space, so it can be more than the diluent you add. Take the diluent and its volume from the label or the product information, never from memory.',
            open: { route: 'reconstitute' }, lesson: 'l15' } },
        { key: 'strength', label: 'The amount of drug in the vial and the diluent or final volume from the label', example: 'The vial holds 1 g. After mixing the label says 10 ml.',
          result: { title: 'Strength after mixing', formula: 'Strength after mixing = Amount of drug in the vial ÷ Final volume',
            why: 'You want to know how much drug is in each ml of the mixed liquid.',
            watch: 'Change g to mg first if you want mg per ml (1 g = 1000 mg). Use the final volume from the label when it gives one.',
            open: { route: 'reconstitute' }, lesson: 'l15' } }
      ]
    },
    {
      key: 'dilute', label: 'Make a weaker liquid from a stronger one (dilution)', icon: 'beaker',
      gives: [
        { key: 'stockvolume', label: 'The strength of the strong liquid, the strength wanted and the final volume', example: 'Stock: 50 mg per ml. Make 100 ml of 10 mg per ml.',
          result: { title: 'Volume of stock to use', formula: 'Stock strength × Stock volume = Final strength × Final volume, so Stock volume = Final strength × Final volume ÷ Stock strength',
            also: 'Diluent to add = Final volume − Stock volume',
            why: 'The amount of drug stays the same when you add diluent. Only the liquid around it increases.',
            watch: 'Write both strengths the same way first. A percentage is grams in 100 ml (1% = 10 mg per ml). A ratio 1 in 1000 is 1 mg per ml. Take the diluent from the order or the label, never from memory.',
            open: { route: 'dilute' }, lesson: 'l16' } },
        { key: 'finalstrength', label: 'The strength of the strong liquid, the volume of it used and the final volume', example: '2 ml of 500 mg per ml made up to 10 ml.',
          result: { title: 'Final strength after dilution', formula: 'Final strength = Stock strength × Stock volume ÷ Final volume',
            why: 'The same amount of drug is now spread through more liquid, so each ml holds less.',
            watch: 'The final volume is the whole liquid, not only the diluent added.',
            open: { route: 'dilute' }, lesson: 'l16' } }
      ]
    },
    {
      key: 'convert', label: 'Change one unit to another', icon: 'swap',
      gives: [
        { key: 'mass', label: 'Weights or volumes (g, mg, mcg, kg, pounds, grains, L, ml, spoons, ounces)', example: 'Change 0.5 g to mg.',
          result: { title: 'Unit conversion', formula: '1 g = 1000 mg · 1 mg = 1000 mcg · 1 kg = 2.2 pounds · 1 L = 1000 ml',
            also: '1 grain = 60 mg · 1 teaspoon = 5 ml · 1 tablespoon = 15 ml · 1 ounce = 30 ml',
            why: 'Going to a smaller unit, multiply. Going to a bigger unit, divide.',
            watch: 'Check the answer: a smaller unit gives a bigger number.',
            open: { route: 'convert', tab: 'units' }, lesson: 'l1' } },
        { key: 'time', label: 'Hours and minutes', example: 'Change 6.75 hours to hours and minutes.',
          result: { title: 'Hours and minutes', formula: 'Minutes = Hours × 60 · Hours = Minutes ÷ 60',
            why: 'An hour has 60 minutes.',
            watch: '0.75 hours is 45 minutes, not 75.',
            open: { route: 'convert', tab: 'time' }, lesson: 'l3' } },
        { key: 'temp', label: 'A temperature (°C and °F)', example: 'Change 39 °C to °F.',
          result: { title: 'Temperature', formula: '°F = (°C × 9 ÷ 5) + 32 · °C = (°F − 32) × 5 ÷ 9',
            why: 'The two scales start at different points, so there is a + 32 or − 32 as well as a multiply.',
            watch: 'Going to °C, take away 32 before you multiply.',
            open: { route: 'convert', tab: 'units' }, lesson: 'l14' } },
        { key: 'strength', label: 'mg and ml, using the strength on the label', example: 'How many ml hold 150 mg of 250 mg in 5 ml?',
          result: { title: 'mg and ml', formula: 'ml = Amount (mg) ÷ Strength (mg per ml) · mg = Volume (ml) × Strength (mg per ml)',
            why: 'mg and ml are different kinds of unit; the strength links them.',
            watch: 'Turn “250 mg in 5 ml” into 50 mg per ml first.',
            open: { route: 'convert', tab: 'mgml' }, lesson: 'l6' } }
      ]
    }
  ];

  function ask(key) { return ASKS.filter(function (a) { return a.key === key; })[0] || null; }
  function result(askKey, giveKey) {
    var a = ask(askKey);
    if (!a) return null;
    var g = a.gives.filter(function (x) { return x.key === giveKey; })[0];
    return g ? g.result : null;
  }
  // Free-text search over labels, examples and formulas (for the search box).
  function search(text) {
    var words = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var out = [];
    ASKS.forEach(function (a) {
      a.gives.forEach(function (g) {
        var hay = (a.label + ' ' + g.label + ' ' + g.example + ' ' + g.result.title + ' ' + g.result.formula + ' ' + (g.result.also || '')).toLowerCase();
        var score = words.reduce(function (n, w) { return n + (hay.indexOf(w) !== -1 ? 1 : 0); }, 0);
        if (score) out.push({ ask: a.key, give: g.key, score: score, title: g.result.title, label: g.label });
      });
    });
    return out.sort(function (x, y) { return y.score - x.score; }).slice(0, 5);
  }

  return { ASKS: ASKS, ask: ask, result: result, search: search };
}));
