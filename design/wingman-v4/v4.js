// Wingman v4 mockups: plane health always on, mini counter built in. Uses EthosDS (design system v1).
(function () {
  var E = window.EthosDS, S = E.screens, C = E.components, F = E.fixtures;
  function cl(o, over) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in over || {}) r[k] = over[k]; return r; }
  function colourOf(p, c) { return c === "green" ? p.acc : c === "yellow" ? p.warn : c === "red" ? p.bad : p.sub; }
  // mini counter: the count tile's bottom line shows the counter's own status (3.1.0: "Flight count >")
  function mini(v) { var s = v.status; return cl(v, { tileStatus: { text: s.short || s.text, kind: s.kind === "idle" ? "sub" : s.kind } }); }
  // tile words: short enough for the 116 px line of the standard tile (placeholders for copywriting)
  function tw(v, text, kind) { return cl(v, { tileStatus: { text: text, kind: kind } }); }
  var V = {
    idle: tw(F.idle, "Trigger SF\u2193", "sub"), counting: tw(F.counting, "Counting 3 s", "counting"),
    just: tw(F.just, "Flight logged", "just"), counted: tw(F.counted, "Counted", "sub"),
    noswitch: tw(F.noswitch, "No trigger", "warn"), error: tw(cl(F.error, { today: "--", lifetime: "--" }), "Can't read log", "bad")
  };
  var REP = F.report;
  var NONE = cl(REP, { number: null, result: "No flights yet", landed: "Not flown yet", dur: "Learning 0/5",
    rows: REP.rows.map(function (r) { return { key: r.key, label: r.label, value: "--", usual: "--", word: "--", colour: "grey" }; }) });
  var V0 = tw(cl(F.day1, { today: 0, lifetime: 0, before: 0 }), "Trigger SF\u2193", "sub");
  function flagged(rep) { return rep.rows.filter(function (r) { return r.colour === "red" || r.colour === "yellow"; })
    .sort(function (a, b) { return (b.colour === "red") - (a.colour === "red"); }); }
  function sq(p, rep) { var f = flagged(rep); return f.length ? colourOf(p, f[0].colour) : rep.result === "All clear" ? p.acc : null; }
  function shortL(l) { return l.replace(/^Cylinder (\d) max temp$/, "Cyl $1 max temp").replace(/^Cylinder spread$/, "Cyl spread")
    .replace(/^Ground run-up RPM$/, "Run-up RPM").replace(/^Full-throttle RPM$/, "Full-thr RPM"); }
  function miniCounts(d, x, y, w, v, f) { // Today | Lifetime pair, right-aligned block
    var p = d.p, half = Math.floor(w / 2);
    d.label(x, y, "Today"); d.label(x + half, y, "Lifetime");
    d.number(x, y + 16, v.ready ? v.today : null, [f, "b"], half - 8, v.today > 0 ? p.acc : p.text);
    d.number(x + half, y + 16, v.ready ? v.lifetime : null, [f, "b"], w - half, p.text);
  }
  var W = {};
  // Small slots: latest result + mini counter (3.1.0 shows only the counter here)
  W.wide = function (d, w, h, rep, v) {
    var p = d.p, s = sq(p, rep);
    d.round(8, 8, 300, h - 16, 8, p.tile);
    d.text(20, 16, "Flight " + (rep.number == null ? "--" : rep.number), p.sub, "xs");
    if (s) { d.square(20, 46, s); d.text(37, 40, rep.result, p.text, "b", 260); } else d.text(20, 40, rep.result, p.sub, "b", 276);
    d.text(20, 76, rep.landed, p.text, "s", 276); d.text(20, 96, rep.dur, p.sub, "s", 276);
    var fl = flagged(rep), x = 324, y = 12;
    if (!fl.length) d.text(x, y + 4, rep.number == null ? "Readings show after a flight" : "Every reading in its usual range", p.sub, "s", 260);
    fl.slice(0, 3).forEach(function (r, i) {
      var yy = y + i * 36; d.square(x, yy + 7, colourOf(p, r.colour));
      d.text(x + 17, yy, shortL(r.label), p.text, "sb", 150); d.text(x + 172, yy, r.word, p.text, "sb", 100);
      d.text(x + 17, yy + 18, r.value + ", usual " + r.usual, p.sub, "xs", 250);
    });
    d.rect(w - 184, 10, 1, h - 20, p.grid);
    miniCounts(d, w - 170, 12, 160, v, "lb");
    var st = v.tileStatus; d.text(w - 170, h - 30, st.text, st.kind === "counting" || st.kind === "warn" ? p.warn : st.kind === "just" ? p.acc : st.kind === "bad" ? p.bad : p.sub, "xs", 160);
    if (v.status.kind === "counting") C.bar(d, w - 170, h - 10, 160, 4, v.status.progress, p.warn, p.tile);
  };
  W.half = function (d, w, h, rep, v) {
    var p = d.p, s = sq(p, rep), fl = flagged(rep), sp = Math.max(238, w - 150);
    d.text(10, 4, "Flight " + (rep.number == null ? "--" : rep.number), p.sub, "xs");
    if (s) { d.square(10, 30, s); d.text(27, 24, rep.result, p.text, "b", 200); } else d.text(10, 24, rep.result, p.sub, "b", 210);
    var room = h >= 200 ? Math.floor((h - 30 - 60) / 36) : 0;   // taller half slots (X18 480x272): list the flagged readings
    if (room > 0) {
      if (!fl.length) d.text(10, 60, rep.number == null ? "Readings show after a flight" : rep.landed, p.sub, "s", 220);
      fl.slice(0, room).forEach(function (r, i) {
        var yy = 60 + i * 36; d.square(10, yy + 7, colourOf(p, r.colour));
        d.text(27, yy, shortL(r.label), p.text, "sb", sp - 130); d.text(sp - 96, yy, r.word, p.text, "sb", 84);
        d.text(27, yy + 18, r.value + ", usual " + r.usual, p.sub, "xs", sp - 40);
      });
    } else if (fl.length) d.text(10, 56, shortL(fl[0].label) + ": " + fl[0].word, p.text, "s", 220);
    else d.text(10, 56, rep.landed, p.sub, "s", 220);
    d.rect(sp, 8, 1, h - 16, p.grid);
    miniCounts(d, sp + 12, 6, 130, v, "lb");
    var st = v.tileStatus; d.text(10, h - 26, st.text, st.kind === "counting" || st.kind === "warn" ? p.warn : st.kind === "just" ? p.acc : st.kind === "bad" ? p.bad : p.sub, "s", w - 20);
    if (v.status.kind === "counting") C.bar(d, 6, h - 6, w - 12, 4, v.status.progress, p.warn, p.tile);
  };
  // smaller cells: Today / Lifetime only (W-21)
  W.small = function (d, w, h, rep, v) {
    var p = d.p;
    miniCounts(d, 10, 8, w - 20, v, "xl");
    if (v.status.kind === "counting") C.bar(d, 6, h - 6, w - 12, 4, v.status.progress, p.warn, p.tile);
  };
  // no sensors chosen (W-22): the report frame with no rows
  W.nosensors = function (d, w, h, rep, v) {
    var L = S.report(d, w, h, rep, v), p = d.p;
    d.text(L.tableX, L.top + 6, "No sensors chosen", p.text, L.band ? "l" : "std");
    d.text(L.tableX, L.top + (L.band ? 44 : 36), "Pick them in the widget's settings", p.sub, L.band ? "std" : "s", w - L.tableX - 12);
  };
  // Option B for a tap on the mini counter: a small counts page (numbers, no bars)
  W.counts = function (d, w, h, v) {
    var p = d.p;
    d.text(18, 6, v.name, p.text, "lb", 290);
    d.textRight(w - 14, 10, v.last, p.sub, "s");
    var tw = Math.floor((w - 18 * 2 - 12 * 3) / 4), y = 52, th = h >= 400 ? 200 : 150;
    [["Today", v.today, true], [v.monthLabel, v.month], [v.yearLabel, v.year], ["Lifetime", v.lifetime]].forEach(function (t, i) {
      C.tile(d, 18 + i * (tw + 12), y, tw, th, t[0], t[1], { sizes: ["xxl", "xl", "lb"], color: t[2] && t[1] > 0 ? p.acc : p.text, bold: true });
    });
    C.statusLine(d, 18, y + th + 18, w - 36, "s", v.status);
    C.button(d, { x: w - 14 - 150, y: h - 40, w: 150, h: 28 }, "Flight report", false);
  };
  var NOSENS = cl(NONE, { rows: [] });
  window.V4 = { NOSENS: NOSENS, V: V, REP: REP, NONE: NONE, V0: V0, W: W, S: S, F: F };
})();
