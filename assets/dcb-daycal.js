/* Date picker for artist websites (Dec 28). The baker's closed weekdays can't be picked, dates inside the notice time say why, and any later month can be opened.
   It draws plain markup whose classes all start with the design's own prefix (sa, cp, bg, nb). Each design styles its own in assets/<design>/cal.css. */
window.DCBDayCal = function (o) {
  var p = o.prefix, el = o.el, lead = o.lead || 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var at = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  var min = iso(at(lead)), today = iso(at(0));
  /* A weekday counts as closed when every one of the next 8 of them is in the baker's closed list. */
  var closed = [0, 1, 2, 3, 4, 5, 6].map(function (w) {
    var hit = 0, seen = 0;
    for (var i = 0; i < 63 && seen < 8; i++) { var d = at(i); if (d.getDay() === w) { seen++; if ((o.closed || []).indexOf(iso(d)) > -1) hit++; } }
    return hit === seen;
  });
  var full = o.full || [], value = '', month = min.slice(0, 7), why = '';
  var day = function (v) { return new Date(v + 'T12:00'); };
  var ok = function (v) { return !!v && v >= min && !closed[day(v).getDay()]; };
  var soon_ = window.DCBSoon ? window.DCBSoon(lead) : { text: 'Orders need at least ' + lead + ' days\u2019 notice (no rush orders under ' + lead + ' days through this form).' };
  var soonText = soon_.text, soonHtml = soon_.html || soon_.text;
  var tip = !closed[6] && (closed[0] || closed[1]) ? 'Sunday or Monday event? Pick up Saturday \u2014 our cakes stay fresh in the fridge!' : '';
  function draw() {
    var y = +month.slice(0, 4), m = +month.slice(5, 7), first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate(), h = '';
    for (var i = 0; i < first.getDay(); i++) h += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var v = month + '-' + String(d).padStart(2, '0'), off = closed[day(v).getDay()], soon = v < min, f = full.indexOf(v) > -1;
      var lab = day(v).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (off ? ', closed' : soon ? ', too soon to order' : f ? ', booked, ask for the waitlist' : '');
      h += '<button type="button" class="' + p + '-cal-day' + (off || v < today ? ' ' + p + '-cal-off' : soon ? ' ' + p + '-cal-soon' : f ? ' ' + p + '-cal-full' : '') + '" data-cal-day="' + v + '" aria-pressed="' + (v === value) + '" aria-label="' + lab + '"' + (off || v < today ? ' disabled' : '') + '>' + d + '</button>';
    }
    el.innerHTML = '<div class="' + p + '-cal"><div class="' + p + '-cal-head"><button type="button" data-cal-move="-1" aria-label="Previous Month"' + (month <= today.slice(0, 7) ? ' disabled' : '') + '>\u2039</button><b>' + first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</b><button type="button" data-cal-move="1" aria-label="Next Month">\u203a</button></div>' +
      '<div class="' + p + '-cal-grid">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (x) { return '<i aria-hidden="true">' + x + '</i>'; }).join('') + h + '</div>' +
      (why ? '<p class="' + p + '-cal-msg" role="alert">' + why + '</p>' : value ? '<p class="' + p + '-cal-picked">' + day(value).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (full.indexOf(value) > -1 ? ' (Booked: Ask for the Waitlist)' : '') + '</p>' : '') +
      (o.noTip || !tip ? '' : '<p class="' + p + '-cal-tip">' + tip + '</p>') + '</div>';
  }
  el.addEventListener('click', function (e) {
    var mv = e.target.closest('[data-cal-move]'), pick = e.target.closest('[data-cal-day]');
    if (!mv && !pick) return;
    e.preventDefault(); e.stopPropagation();
    if (mv) { var d = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1 + +mv.dataset.calMove, 1, 12); month = iso(d).slice(0, 7); why = ''; }
    else { var v = pick.dataset.calDay; if (v < min) why = soonHtml; else { why = ''; value = v; o.onPick(v); } }
    draw();
  });
  draw();
  return { ok: ok, tip: tip, soonText: soonText, set: function (v) { value = ok(v) ? v : ''; if (value) month = value.slice(0, 7); why = ''; draw(); } };
};
