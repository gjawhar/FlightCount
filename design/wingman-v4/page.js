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
    "3.1.0 shows the counter page until there is a flight to report. Wingman always shows the report layout: dashes in every row, the limits it watches, and the mini counter. New words (\"No flights yet\", \"Not flown yet\", \"Learning 0/5\") are placeholders for copywriting.");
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
  both(s4, "Half page, before the first flight", 388, 132, function (d, w, h) { W.half(d, w, h, X.NONE, X.V0); });
  both(s4, "Smaller cells, about 250x100: Today and Lifetime only", 250, 100, function (d, w, h) { W.small(d, w, h, X.REP, V.idle); });

  var s5 = section("tap", "5. Tapping the mini counter: your call",
    "Option A (recommended): the tile opens nothing. The wheel moves through the ten rows only, and Flight Count is the app for months and bars.\nOption B: the tile opens a small counts page with numbers and no bars. Return or \"Flight report\" goes back.");
  both(s5, "Option A, standard 784x294: wheel on the last row, the next turn wraps to row 1", 784, 294, function (d, w, h) { S.report(d, w, h, X.REP, V.idle, { sel: 10 }); });
  both(s5, "Option A, full screen 800x480", 800, 480, function (d, w, h) { S.report(d, w, h, X.REP, V.idle, { sel: 10 }); });
  both(s5, "Option B, standard 784x294", 784, 294, function (d, w, h) { W.counts(d, w, h, V.idle); });

  var s6 = section("same", "6. Unchanged from 3.1.0",
    "Row detail pages, the live screen while flying, the end-of-flight pop-up and spoken limits stay exactly as today. They're drawn in the design system: https://claude.ai/artifact/Lh7RThZG7sFRZwfpm6PKa2\nSettings lose the \"Wingman on\" switch. It's an Ethos form, so there's no mockup.");
})();
