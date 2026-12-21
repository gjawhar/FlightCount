(function () {
  var E = window.EthosDS, X = window.V4, S = X.S, W = X.W, V = X.V;
  var root = document.getElementById("app");
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function section(id, title, intro) {
    var s = el("section", "sec"); s.id = id; s.appendChild(el("h2", null, title));
    if (intro) intro.split("\n").forEach(function (t) { s.appendChild(el("p", "intro", t)); });
    root.appendChild(s); return s;
  }
  function row(sec) { var r = el("div", "row"); sec.appendChild(r); return r; }
  function shot(r, cap, w, h, fn, theme) {
    var f = el("figure", "cell"); f.appendChild(el("figcaption", null, cap));
    var box = el("div", "screen " + theme); f.appendChild(box); r.appendChild(f);
    E.mount(box, w, h, fn, theme);
  }
  function both(sec, label, w, h, fn) {
    var r = row(sec);
    shot(r, label + ", night", w, h, fn, "dark");
    shot(r, label + ", day", w, h, fn, "light");
  }
  var s1 = section("home", "1. Home: the flight report, with the mini counter",
    "Same screen as 3.1.0 with the assistant on. One change: the tile's bottom line shows the counter's own status instead of \"Flight count >\", because Wingman no longer has the full counter page.");
  both(s1, "Standard 784x294", 784, 294, function (d, w, h) { S.report(d, w, h, X.REP, V.idle); });
  both(s1, "Full screen 800x480", 800, 480, function (d, w, h) { S.report(d, w, h, X.REP, V.idle); });

  var s2 = section("tile", "2. The mini counter, every state",
    "Today and Lifetime stay as in 3.1.0. The line under them follows the counter, in words short enough for the small tile (placeholders for copywriting). Shown in the standard tile (left panel) and the full-screen tile (top band).");
  [["idle", "Ready (trigger and delay)"], ["counting", "Counting"], ["just", "Just counted"], ["counted", "Already counted"], ["noswitch", "No trigger switch"], ["error", "Log unreadable"]]
    .forEach(function (st) {
      var r = row(s2);
      ["dark", "light"].forEach(function (th) {
        shot(r, st[1] + ", standard, " + (th === "dark" ? "night" : "day"), 164, 108, function (d) { E.components.countTile(d, { x: 12, y: 6, w: 140, h: 96 }, V[st[0]], false, false); }, th);
        shot(r, st[1] + ", full screen, " + (th === "dark" ? "night" : "day"), 188, 86, function (d) { E.components.countTile(d, { x: 12, y: 6, w: 164, h: 74 }, V[st[0]], false, true); }, th);
      });
    });

  var s3 = section("first", "3. Before the first flight (new)",
    "3.1.0 shows the counter page until there is a flight to report. Wingman always shows the report layout: dashes in every row, the limits it watches, and the mini counter. New words (\"No report yet\", \"Not flown yet\", \"Learning 0/5\") are placeholders for copywriting.");
  both(s3, "Standard 784x294", 784, 294, function (d, w, h) { S.report(d, w, h, X.NONE, X.V0); });
  both(s3, "Full screen 800x480", 800, 480, function (d, w, h) { S.report(d, w, h, X.NONE, X.V0); });

  var s3b = section("nosensors", "3b. No sensors chosen (new)",
    "A model with no Wingman sensors set shows the report with no rows, the limits and the mini counter. The two lines in the table area are placeholders for copywriting.");
  both(s3b, "Standard 784x294", 784, 294, function (d, w, h) { W.nosensors(d, w, h, X.NOSENS, X.V0); });
  both(s3b, "Full screen 800x480", 800, 480, function (d, w, h) { W.nosensors(d, w, h, X.NOSENS, X.V0); });

  var s4 = section("small", "4. Smaller widget slots (new)",
    "3.1.0 shows only the counter in smaller slots. At 784x132 and 388x132 Wingman shows the latest flight's result first, then the mini counter; a flagged reading is listed with its value and usual range. Smaller cells show Today and Lifetime only.");
  both(s4, "Full width, 784x132", 784, 132, function (d, w, h) { W.wide(d, w, h, X.REP, V.idle); });
  both(s4, "Full width, before the first flight", 784, 132, function (d, w, h) { W.wide(d, w, h, X.NONE, X.V0); });
  both(s4, "Half page, 388x132", 388, 132, function (d, w, h) { W.half(d, w, h, X.REP, V.counting); });
  both(s4, "X18 standard slot, about 472x260 (half layout, taller): flagged readings listed, APPROVED 21 Dec", 472, 260, function (d, w, h) { W.half(d, w, h, X.REP, V.idle); });
  both(s4, "Half page, before the first flight", 388, 132, function (d, w, h) { W.half(d, w, h, X.NONE, X.V0); });
  both(s4, "Smaller cells, about 250x100: Today and Lifetime only", 250, 100, function (d, w, h) { W.small(d, w, h, X.REP, V.idle); });

  var s5 = section("tap", "5. Tapping the mini counter: opens nothing (decided 21 Dec)",
    "Gihad's call: a tap on the mini counter does nothing. The wheel moves through the ten rows only and wraps from the last row to the first. Flight Count is the app for months and bars.");
  both(s5, "Standard 784x294, wheel on the last row", 784, 294, function (d, w, h) { S.report(d, w, h, X.REP, V.idle, { sel: 10 }); });
  both(s5, "Full screen 800x480, wheel on the last row", 800, 480, function (d, w, h) { S.report(d, w, h, X.REP, V.idle, { sel: 10 }); });

  var s6 = section("same", "6. Unchanged from 3.1.0",
    "Row detail pages, the live screen while flying, the end-of-flight pop-up and spoken limits stay exactly as today. They're drawn in the design system: https://claude.ai/artifact/Lh7RThZG7sFRZwfpm6PKa2\nSettings lose the \"Wingman on\" switch. It's an Ethos form, so there's no mockup.");
  var s7c = section("after", "7. After the flight: the live switch shows the report table (decided 21 Dec)",
    "Top row: what you have today. Home is the flight report; flipping the live switch before a flight shows the live screen. Bottom row: the three choices for flipping the same switch after the flight (from the ignition kill until the next engine start). All at full screen 800x480, night, same flight.");
  var rA = row(s7c);
  shot(rA, "TODAY: Home (flight report)", 800, 480, function (d, w, h) { S.report(d, w, h, X.REP, V.idle); }, "dark");
  shot(rA, "TODAY: live switch before a flight (live screen)", 800, 480, function (d, w, h) { S.live(d, w, h, X.F.live); }, "dark");
  var rB = row(s7c);
  shot(rB, "A: range chart (not chosen)", 800, 480, function (d, w, h) { W.range(d, w, h, X.REP); }, "dark");
  shot(rB, "B: report table, DECIDED by Gihad", 800, 480, function (d, w, h) { S.report(d, w, h, X.REP, V.idle); }, "dark");
  shot(rB, "C: detail page (not chosen)", 800, 480, function (d, w, h) { S.detail(d, w, h, X.F.detailT2, { sel: 1 }); }, "dark");
  var s7 = section("after-a", "7a. Option A in both themes and sizes (not chosen, kept for the record)",
    "Before a flight the live switch shows the live 2x2 screen, as today. Once the flight is closed (ignition kill, or telemetry lost) and its report written, the same switch shows this chart until the next engine start. Each row: the darker band is the plane's usual range (last 10 flights); the lighter band either side is still Normal (up to the yellow step, e.g. 15\u00b0F for cylinder temps); the track ends at the red step. The dot is this flight, coloured like the report's status; a dot pinned to the end with an arrow is past the red step. Header and words are placeholders for copywriting.");
  both(s7, "Full screen 800x480", 800, 480, function (d, w, h) { W.range(d, w, h, X.REP); });
  both(s7, "Standard 784x294", 784, 294, function (d, w, h) { W.range(d, w, h, X.REP); });
  var s8 = section("detail", "8. Detail page, redrawn (draft, Gihad 21 Dec)",
    "Left: 3.1.0 today. Right: the redraw. The flight's timeline now runs the full width. The bars below are each flight's real value (number on top, flight number under), the green lines mark the usual range, and the last bar is this flight in its status colour, so you see it sitting above, inside or below the range. Any row opens this page, changed or not; a normal reading has no Next change button.");
  var r8 = row(s8);
  shot(r8, "TODAY 3.1.0, full screen 800x480", 800, 480, function (d, w, h) { S.detail(d, w, h, X.F.detailT2, { sel: 1 }); }, "dark");
  shot(r8, "NEW, full screen 800x480: a changed reading", 800, 480, function (d, w, h) { W.detail2(d, w, h, X.F.detailT2, { sel: 1 }); }, "dark");
  var r8b = row(s8);
  shot(r8b, "NEW, full screen 800x480: a normal reading", 800, 480, function (d, w, h) { W.detail2(d, w, h, X.DET_NORMAL); }, "dark");
  shot(r8b, "NEW, full screen 800x480, day", 800, 480, function (d, w, h) { W.detail2(d, w, h, X.F.detailT2, { sel: 1 }); }, "light");
  var r8c = row(s8);
  shot(r8c, "NEW, standard 784x294", 784, 294, function (d, w, h) { W.detail2(d, w, h, X.F.detailT2, { sel: 1 }); }, "dark");
  shot(r8c, "NEW, standard 784x294: a normal reading", 784, 294, function (d, w, h) { W.detail2(d, w, h, X.DET_NORMAL); }, "dark");
  var s9 = section("compare", "9. Engine, propeller and plane comparison (draft, Gihad 21 Dec)",
    "Settings gain four rows per plane (a new setup starts when the engine, the prop or the optional setup note changes; each flight records its setup): Engine (a fixed list of DA, DLE and GP engines, ending in Other, which opens a text box), propeller diameter and pitch in inches. A Compare planes button in settings opens the comparison screen on demand; it is never on the home screen. The comparison puts this plane beside any other plane on the radio, whatever its engine: for each reading the median of its last 10 flights and the difference between the two medians. The wheel or a tap on the right-hand plane steps through the other planes. Back returns to the report. The comparison screens use REAL data pulled off the radio on 21 Dec: the median of the last 8 complete flights each plane has in its Wingman log (Carf has only 8 so far). Props aren't recorded yet. The settings screens use sample props.\nEngine list (from DA, DLE and GP's current lineups): " + X.ENGINES + ".");
  var r9 = row(s9);
  shot(r9, "Settings, full screen 800x480 (Ethos draws the real form)", 800, 480, function (d, w, h) { W.form(d, w, h, X.FORM, 1); }, "dark");
  shot(r9, "Engine list open", 800, 480, function (d, w, h) { W.form(d, w, h, X.FORM, 1); W.picker(d, w, h); }, "dark");
  var r9b = row(s9);
  shot(r9b, "Engine not on the list: Other + name", 800, 480, function (d, w, h) { W.form(d, w, h, X.FORM_OTHER, 2); }, "dark");
  shot(r9b, "Compare planes, full screen 800x480", 800, 480, function (d, w, h) { W.compare(d, w, h); }, "dark");
  var r9c = row(s9);
  shot(r9c, "Compare planes, standard 784x294", 784, 294, function (d, w, h) { W.compare(d, w, h); }, "dark");
  shot(r9c, "Compare planes, day", 800, 480, function (d, w, h) { W.compare(d, w, h); }, "light");
  var s9b = section("compare-setup", "9b. Same plane, two setups (real data, illustration)",
    "Skywing 88 before and after 18 Dec (carb rebuild and prop 24x9 to 24x10), from its Wingman log on the radio: median of the last 10 flights before (17 Nov to 12 Dec) against the 6 flights since. Shown for illustration: flights from before v4 have no setup recorded, so the real screen can't split them this way.");
  var r9d = row(s9b);
  shot(r9d, "Skywing 24x9 vs 24x10 + new carb, full screen 800x480", 800, 480, function (d, w, h) { W.compare(d, w, h, X.SKY_B, X.SKY_ROWS, X.SKY_A); }, "dark");
  shot(r9d, "Same, standard 784x294", 784, 294, function (d, w, h) { W.compare(d, w, h, X.SKY_B, X.SKY_ROWS, X.SKY_A); }, "dark");
})();
