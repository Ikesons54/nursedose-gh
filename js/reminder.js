/* NurseDose GH - optional daily study reminder.
   Two parts, both work without a server:
   1. "Add to my calendar": a daily calendar event (.ics file) with an alert at the chosen time.
      The phone's own calendar does the reminding, even when the app is closed.
   2. A gentle note inside the app, after the chosen time, on days with no practice yet.
   Off by default. Nothing is sent anywhere. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.reminder = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  var KEY = 'nd_reminder';
  var APP_URL = 'https://ikesons54.github.io/nursedose-gh/';

  function storage() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } }

  // "19:00" style, 24-hour. Anything else falls back to 19:00.
  function cleanTime(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim());
    if (!m) return '19:00';
    var h = Math.min(23, +m[1]), min = Math.min(59, +m[2]);
    return (h < 10 ? '0' : '') + h + ':' + (min < 10 ? '0' : '') + min;
  }
  function get() {
    var s = storage(), v = null;
    try { v = s ? JSON.parse(s.getItem(KEY) || 'null') : null; } catch (e) { v = null; }
    return { on: !!(v && v.on), time: cleanTime(v && v.time), dismissed: (v && v.dismissed) || '' };
  }
  function set(patch) {
    var v = get();
    Object.keys(patch).forEach(function (k) { v[k] = patch[k]; });
    v.time = cleanTime(v.time);
    var s = storage();
    if (s) try { s.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ }
    return v;
  }

  // 19:00 -> "7:00 pm"
  function label(t) {
    var p = cleanTime(t).split(':'), h = +p[0];
    return ((h % 12) || 12) + ':' + p[1] + (h < 12 ? ' am' : ' pm');
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { // UTC, for DTSTAMP
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }
  // The next time the reminder should go off: today if the time is still ahead, otherwise tomorrow.
  function firstStart(time, now) {
    now = now ? new Date(now) : new Date();
    var p = cleanTime(time).split(':');
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +p[0], +p[1], 0);
    if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
    return d;
  }

  // A daily calendar event with an alert. Local ("floating") time, so it follows the phone's time zone.
  function ics(time, now) {
    now = now ? new Date(now) : new Date();
    var d = firstStart(time, now);
    var local = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//FWXplus//NurseDose GH//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:nursedose-daily-' + local + '@fwxplus',
      'DTSTAMP:' + stamp(now),
      'DTSTART:' + local,
      'DURATION:PT15M',
      'RRULE:FREQ=DAILY',
      'SUMMARY:NurseDose GH: 10 minutes of practice',
      'DESCRIPTION:A short practice keeps your study streak going. Open NurseDose GH: ' + APP_URL,
      'URL:' + APP_URL,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for your NurseDose GH practice',
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      ''
    ].join('\r\n');
  }

  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  // Should the in-app note show now? Only when switched on, past the time, nothing practised today,
  // and not already closed today.
  function shouldNudge(state, activeToday, now) {
    now = now ? new Date(now) : new Date();
    if (!state.on || activeToday) return false;
    if (state.dismissed === dayKey(now)) return false;
    var p = cleanTime(state.time).split(':');
    return now.getHours() * 60 + now.getMinutes() >= +p[0] * 60 + +p[1];
  }
  function dismissToday(now) { return set({ dismissed: dayKey(now ? new Date(now) : new Date()) }); }

  // Save the .ics so the phone offers to add it to the calendar.
  function download(time) {
    if (typeof document === 'undefined') return;
    var blob = new Blob([ics(time)], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'NurseDose daily reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.parentNode.removeChild(a); }, 1000);
  }

  return { get: get, set: set, label: label, cleanTime: cleanTime, firstStart: firstStart, ics: ics,
    shouldNudge: shouldNudge, dismissToday: dismissToday, download: download };
}));
