/* NurseDose GH - shared line icons (24 x 24, drawn with the current text colour).
   Used by the bottom tabs, the sidebar and the top bar. */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};
  var PATHS = {
    home: '<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    book: '<path d="M12 6c-1.5-1.2-3.7-2-6.5-2v14c2.8 0 5 .8 6.5 2 1.5-1.2 3.7-2 6.5-2V4c-2.8 0-5 .8-6.5 2zM12 6v14"/>',
    check: '<path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.5 8-6.5s8 2.3 8 6.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  NS.icons = {
    has: function (name) { return Object.prototype.hasOwnProperty.call(PATHS, name); },
    names: function () { return Object.keys(PATHS); },
    svg: function (name, size) {
      var s = size || 24;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (PATHS[name] || '') + '</svg>';
    }
  };
})();
