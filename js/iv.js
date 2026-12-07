/* NurseDose GH - IV fluid calculations. Works in the browser and in Node.
   Jobs: flow rate (ml/hr), drops per minute (from volume and time, or from ml/hr), time to finish
   (from ml/hr or from drops per minute), and volume given in a time.
   For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.iv = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  function fmt(n, dp) {
    return String(Number(n.toFixed(dp === undefined ? 2 : dp)));
  }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function notNegative(n) { return typeof n === 'number' && isFinite(n) && n >= 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }

  function plural(n, one, many) { return fmt(n) + ' ' + (n === 1 ? one : many); }

  // "8 hours 30 minutes"
  function timeLabel(h, m) {
    var parts = [];
    if (h > 0) parts.push(plural(h, 'hour', 'hours'));
    if (m > 0) parts.push(plural(m, 'minute', 'minutes'));
    return parts.length ? parts.join(' ') : '0 minutes';
  }

  /*
    input = {
      mode: 'rate' | 'drops' | 'time'
      volume: ml
      hours, minutes: the time the fluid should run over   (rate and drops)
      rate: ml per hour                                    (time)
      dropFactor: drops per ml                             (drops)
    }
    returns { ok, label, answer, answerText, steps[], warnings[] } or { ok:false, errors[] }
  */
  /* More IV jobs from the study guide:
       dropsFromRate:   Drops per minute = Flow rate (ml per hour) × Drop factor ÷ 60
       volumeFromRate:  Volume = Flow rate (ml per hour) × Time (hours)
       volumeFromDrops: Volume = Drops per minute × Time (minutes) ÷ Drop factor
       timeFromDrops:   Time (minutes) = Volume × Drop factor ÷ Drops per minute */
  var MORE = ['dropsFromRate', 'volumeFromRate', 'volumeFromDrops', 'timeFromDrops'];
  function calculateMore(input) {
    var i = input || {}, mode = i.mode, errors = [];
    var hours = i.hours || 0, minutes = i.minutes || 0;
    var needsTime = mode === 'volumeFromRate' || mode === 'volumeFromDrops';
    var needsRate = mode === 'dropsFromRate' || mode === 'volumeFromRate';
    var needsDrops = mode === 'volumeFromDrops' || mode === 'timeFromDrops';
    var needsFactor = mode !== 'volumeFromRate';
    if (needsRate && !positive(i.rate)) errors.push('Enter the flow rate in ml per hour as a number above 0.');
    if (needsDrops && !positive(i.dropsPerMin)) errors.push('Enter the drops per minute as a number above 0.');
    if (needsFactor && !positive(i.dropFactor)) errors.push('Choose the drop factor (drops per ml) from the giving set packet.');
    if (mode === 'timeFromDrops' && !positive(i.volume)) errors.push('Enter the volume in ml as a number above 0.');
    if (needsTime) {
      if (!notNegative(hours) || !notNegative(minutes)) errors.push('Enter the time as hours and/or minutes (0 or more).');
      else if (hours * 60 + minutes <= 0) errors.push('Enter how long the fluid runs.');
    }
    if (errors.length) return { ok: false, errors: errors };
    var steps = [], warnings = [];
    var totalMin = hours * 60 + minutes, timeText = timeLabel(hours, minutes);

    if (mode === 'dropsFromRate') {
      var raw = i.rate * i.dropFactor / 60, d = Math.round(raw);
      steps.push(step('Read the question', 'Flow rate: ' + fmt(i.rate) + ' ml per hour. Drop factor: ' + fmt(i.dropFactor) + ' drops per ml.', 'You know the ml per hour and want the drops to count each minute.'));
      steps.push(step('Formula', 'Drops per minute = Flow rate (ml per hour) × Drop factor ÷ 60', 'An hour has 60 minutes, so divide by 60 to go from per hour to per minute.'));
      steps.push(step('Put in the numbers', fmt(i.rate) + ' × ' + fmt(i.dropFactor) + ' ÷ 60 = ' + fmt(i.rate * i.dropFactor) + ' ÷ 60 = ' + fmt(raw), 'Multiply the flow rate by the drop factor, then divide by 60.'));
      if (Math.abs(raw - d) > 1e-9) steps.push(step('Round to a whole drop', fmt(raw) + ' → ' + d, 'You cannot count part of a drop. Round to the nearest whole drop.'));
      steps.push(step('Answer', d + ' drops per minute', 'Count the drops in the drip chamber for one minute and adjust the roller clamp.'));
      if (i.dropFactor === 60) steps.push(step('Check it makes sense', 'With a microdrip set (60 drops per ml), the drops per minute equal the ml per hour: ' + fmt(i.rate) + '.', 'This is a quick check for microdrip sets.'));
      return { ok: true, mode: mode, label: 'Drip rate', answer: d, answerText: d + ' drops per minute', steps: steps, warnings: warnings };
    }
    if (mode === 'volumeFromRate') {
      var v = i.rate * totalMin / 60;
      steps.push(step('Read the question', 'Flow rate: ' + fmt(i.rate) + ' ml per hour. Time: ' + timeText + '.', 'You want the amount of fluid given in that time.'));
      if (minutes) steps.push(step('Change the time to hours', timeText + ' = ' + fmt(totalMin / 60) + ' hours', 'Divide the minutes by 60.'));
      steps.push(step('Formula', 'Volume = Flow rate (ml per hour) × Time (hours)', 'Every hour, the flow rate in ml goes in.'));
      steps.push(step('Put in the numbers', fmt(i.rate) + ' × ' + fmt(totalMin / 60) + ' = ' + fmt(v) + ' ml', 'Multiply the ml per hour by the number of hours.'));
      steps.push(step('Answer', fmt(v) + ' ml', 'This is the volume given in ' + timeText + '.'));
      return { ok: true, mode: mode, label: 'Volume given', answer: Number(v.toFixed(2)), answerText: fmt(v) + ' ml', steps: steps, warnings: warnings };
    }
    if (mode === 'volumeFromDrops') {
      var drops = i.dropsPerMin * totalMin, vol = drops / i.dropFactor;
      steps.push(step('Read the question', 'Drip rate: ' + fmt(i.dropsPerMin) + ' drops per minute. Drop factor: ' + fmt(i.dropFactor) + ' drops per ml. Time: ' + timeText + '.', 'You want the amount of fluid given in that time.'));
      steps.push(step('1. Change the time to minutes', timeText + ' = ' + fmt(totalMin) + ' minutes', '1 hour = 60 minutes.'));
      steps.push(step('2. Total drops', fmt(i.dropsPerMin) + ' drops per minute × ' + fmt(totalMin) + ' minutes = ' + fmt(drops) + ' drops', 'Multiply the drops per minute by the number of minutes.'));
      steps.push(step('3. Change drops to ml', fmt(drops) + ' ÷ ' + fmt(i.dropFactor) + ' = ' + fmt(vol) + ' ml', 'The drop factor is the number of drops in 1 ml, so divide by it.'));
      steps.push(step('Answer', fmt(vol) + ' ml', 'This is the volume given in ' + timeText + '.'));
      return { ok: true, mode: mode, label: 'Volume given', answer: Number(vol.toFixed(2)), answerText: fmt(vol) + ' ml', steps: steps, warnings: warnings };
    }
    // timeFromDrops
    var mins = i.volume * i.dropFactor / i.dropsPerMin, hrs = mins / 60;
    var h = Math.floor(hrs + 1e-9), m = Math.round((hrs - h) * 60);
    if (m === 60) { h++; m = 0; }
    steps.push(step('Read the question', 'Volume: ' + fmt(i.volume) + ' ml. Drop factor: ' + fmt(i.dropFactor) + ' drops per ml. Drip rate: ' + fmt(i.dropsPerMin) + ' drops per minute.', 'You want how long the fluid takes to run in.'));
    steps.push(step('1. Total drops', fmt(i.volume) + ' ml × ' + fmt(i.dropFactor) + ' = ' + fmt(i.volume * i.dropFactor) + ' drops', 'Every ml is ' + fmt(i.dropFactor) + ' drops.'));
    steps.push(step('2. Minutes', fmt(i.volume * i.dropFactor) + ' ÷ ' + fmt(i.dropsPerMin) + ' = ' + fmt(mins) + ' minutes', 'Divide the total drops by the drops that fall each minute.'));
    steps.push(step('3. Hours', fmt(mins) + ' ÷ 60 = ' + fmt(hrs) + ' hours', 'Divide by 60 to change minutes to hours.'));
    steps.push(step('Answer', fmt(hrs) + ' hours (' + timeLabel(h, m) + ')', 'This is how long it takes.'));
    return { ok: true, mode: mode, label: 'Time to finish', answer: Number(hrs.toFixed(2)), answerText: fmt(hrs) + ' hours', extra: timeLabel(h, m), steps: steps, warnings: warnings };
  }

  function calculateIV(input) {
    if (input && MORE.indexOf(input.mode) !== -1) return calculateMore(input);
    var errors = [];
    var mode = input && input.mode;
    var volume = input ? input.volume : NaN;
    var hours = input && input.hours !== undefined ? input.hours : 0;
    var minutes = input && input.minutes !== undefined ? input.minutes : 0;
    var rate = input ? input.rate : NaN;
    var factor = input ? input.dropFactor : NaN;

    if (mode !== 'rate' && mode !== 'drops' && mode !== 'time') {
      return { ok: false, errors: ['Choose what you want to find.'] };
    }
    if (!positive(volume)) errors.push('Enter the volume in ml as a number above 0.');

    if (mode === 'rate' || mode === 'drops') {
      if (!notNegative(hours) || !notNegative(minutes)) errors.push('Enter the time as hours and/or minutes (0 or more).');
      else if (hours * 60 + minutes <= 0) errors.push('Enter the time the fluid should run over.');
    }
    if (mode === 'drops' && !positive(factor)) errors.push('Choose the drop factor (drops per ml) from the giving set packet.');
    if (mode === 'time' && !positive(rate)) errors.push('Enter the flow rate in ml per hour as a number above 0.');
    var startRaw = input && typeof input.start === 'string' ? input.start.trim() : '';
    var startMatch = startRaw ? startRaw.match(/^([01]?\d|2[0-3]):([0-5]\d)$/) : null;
    if (mode === 'time' && startRaw && !startMatch) errors.push('Enter the start time as hours and minutes, for example 08:00.');

    if (errors.length) return { ok: false, errors: errors };

    var steps = [];
    var warnings = [];
    var totalMin = hours * 60 + minutes;
    var totalHours = totalMin / 60;

    var timeText = timeLabel(hours, minutes);

    if (mode === 'rate') {
      var raw = volume / totalHours;
      var answer = Number(raw.toFixed(1));

      steps.push(step('Read the question', 'Volume: ' + fmt(volume) + ' ml. Time: ' + timeText + '.',
        'Volume is how much fluid is in the bag. Time is how long it should take to run in.'));
      if (minutes > 0) {
        steps.push(step('Change the time to hours', timeText + ' = ' + fmt(totalHours) + ' hours',
          'The formula needs time in hours. Divide the minutes by 60 and add them to the hours.'));
      }
      steps.push(step('Formula', 'Volume \u00F7 Time (hours)', 'This tells you how many ml must run in every hour.'));
      steps.push(step('Put in the numbers', fmt(volume) + ' \u00F7 ' + fmt(totalHours),
        'Volume goes on top, time in hours goes underneath.'));
      steps.push(step('Another way: ratio and proportion',
        fmt(volume) + ' ml runs in ' + fmt(totalHours) + ' hours. x ml runs in 1 hour. x = ' + fmt(volume) + ' \u00D7 1 \u00F7 ' + fmt(totalHours) + ' = ' + fmt(answer, 1) + ' ml',
        'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
      steps.push(step('Answer', fmt(answer, 1) + ' ml/hr', 'This is the flow rate to set.'));
      steps.push(step('Check it makes sense',
        fmt(volume) + ' ml \u00F7 ' + fmt(answer, 1) + ' ml/hr = about ' + fmt(volume / answer) + ' hours.',
        'Work backwards. The time you get should match the time ordered.'));
      if (Math.abs(raw - answer) > 1e-9) warnings.push('The answer is rounded to 1 decimal place.');
      return { ok: true, mode: mode, label: 'Flow rate', answer: answer, answerText: fmt(answer, 1) + ' ml/hr', steps: steps, warnings: warnings };
    }

    if (mode === 'drops') {
      var dRaw = volume * factor / totalMin;
      var dAnswer = Math.round(dRaw);

      steps.push(step('Read the question',
        'Volume: ' + fmt(volume) + ' ml. Time: ' + timeText + '. Drop factor: ' + fmt(factor) + ' drops per ml.',
        'The drop factor is printed on the giving set packet. It is how many drops make 1 ml.'));
      if (hours > 0) {
        steps.push(step('Change the time to minutes', timeText + ' = ' + fmt(totalMin) + ' minutes',
          'Drops per minute needs time in minutes. Multiply the hours by 60 and add the minutes.'));
      }
      steps.push(step('Formula', 'Volume \u00D7 Drop factor \u00F7 Time (minutes)',
        'Volume \u00D7 drop factor gives the total number of drops. Dividing by the minutes gives drops in each minute.'));
      steps.push(step('Put in the numbers', fmt(volume) + ' \u00D7 ' + fmt(factor) + ' \u00F7 ' + fmt(totalMin),
        'Use the volume in ml and the time in minutes.'));
      steps.push(step('Another way: ratio and proportion',
        '1 ml is ' + fmt(factor) + ' drops, so ' + fmt(volume) + ' ml is ' + fmt(volume * factor) + ' drops. ' + fmt(volume * factor) + ' drops run in ' + fmt(totalMin) + ' minutes. x drops run in 1 minute. x = ' + fmt(volume * factor) + ' \u00F7 ' + fmt(totalMin) + ' = ' + fmt(dRaw),
        'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
      if (Math.abs(dRaw - dAnswer) > 1e-9) {
        steps.push(step('Round to a whole drop', fmt(dRaw) + ' rounds to ' + dAnswer,
          'You cannot count part of a drop, so round to the nearest whole drop.'));
      }
      steps.push(step('Answer', dAnswer + ' drops per minute', 'This is the drip rate to count.'));
      var perHour = dAnswer * 60 / factor;
      steps.push(step('Check it makes sense',
        dAnswer + ' \u00D7 60 \u00F7 ' + fmt(factor) + ' = ' + fmt(perHour) + ' ml in one hour. Over ' + timeText +
        ' that is about ' + fmt(perHour * totalHours) + ' ml.',
        'Work backwards. The total should be close to the volume ordered.'));
      if (Math.abs(dRaw - dAnswer) > 1e-9) warnings.push('The answer is rounded to a whole drop.');
      if (dAnswer < 1) warnings.push('The answer is less than 1 drop per minute. Re-check the numbers.');
      return { ok: true, mode: mode, label: 'Drip rate', answer: dAnswer, answerText: dAnswer + ' drops per minute', steps: steps, warnings: warnings };
    }

    // mode === 'time'
    var tHours = volume / rate;
    var tMin = Math.round(tHours * 60);
    var h = Math.floor(tMin / 60), m = tMin % 60;
    var tText = timeLabel(h, m);

    steps.push(step('Read the question', 'Volume: ' + fmt(volume) + ' ml. Flow rate: ' + fmt(rate) + ' ml/hr.',
      'Volume is how much fluid is in the bag. Flow rate is how much runs in each hour.'));
    steps.push(step('Formula', 'Volume \u00F7 Rate', 'This tells you how many hours the bag will take.'));
    steps.push(step('Put in the numbers', fmt(volume) + ' \u00F7 ' + fmt(rate) + ' = ' + fmt(tHours) + ' hours',
      'Volume goes on top, rate goes underneath.'));
    steps.push(step('Another way: ratio and proportion',
      fmt(rate) + ' ml runs in 1 hour. ' + fmt(volume) + ' ml runs in x hours. x = ' + fmt(volume) + ' \u00D7 1 \u00F7 ' + fmt(rate) + ' = ' + fmt(tHours) + ' hours',
      'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
    if (Math.abs(tHours - Math.round(tHours)) > 1e-9) {
      steps.push(step('Change to hours and minutes', fmt(tHours) + ' hours = ' + tText,
        'The part after the decimal point is part of an hour. Multiply it by 60 to get minutes.'));
    }
    steps.push(step('Answer', tText, 'This is how long the fluid will take to run in.'));
    var extra = null;
    if (startMatch) {
      var startMin = Number(startMatch[1]) * 60 + Number(startMatch[2]);
      var endTotal = startMin + tMin;
      var days = Math.floor(endTotal / 1440);
      var endMin = endTotal % 1440;
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var startText = pad(Number(startMatch[1])) + ':' + startMatch[2];
      var endText = pad(Math.floor(endMin / 60)) + ':' + pad(endMin % 60);
      var dayText = days === 0 ? '' : (days === 1 ? ' (the next day)' : ' (' + days + ' days later)');
      steps.push(step('Find the finish time', startText + ' + ' + tText + ' = ' + endText + dayText,
        'Add the infusion time to the start time. Use the 24-hour clock, so 14:40 is 2:40 pm. If you pass 24:00, it is the next day.'));
      extra = 'Finishes at ' + endText + dayText;
    }
    steps.push(step('Check it makes sense',
      fmt(rate) + ' ml/hr \u00D7 ' + fmt(tMin / 60) + ' hours = ' + fmt(rate * tMin / 60) + ' ml.',
      'Work backwards. The total should be close to the volume in the bag.'));
    if (Math.abs(tHours * 60 - tMin) > 1e-6) warnings.push('The time is rounded to the nearest minute.');
    var out = { ok: true, mode: mode, label: 'Time to finish', answer: Number(tHours.toFixed(2)), answerText: tText, steps: steps, warnings: warnings };
    if (extra) out.extra = extra;
    return out;
  }

  return { calculateIV: calculateIV, timeLabel: timeLabel };
}));
