(function () {
  var E = window.EthosDS, X = window.FLIGHT, S = X.S, ST = X.ST, root = document.getElementById("app");
  var PAL = {
    inst: {
      dark:  { bg: "#000000", tile: "#000000", dim: "#3a3f47", bar: "#22262c", acc: "#35e06b", warn: "#ffb020", bad: "#ff4136", text: "#ffffff", sub: "#8a8f98", amber: "#ffb020", ghost: "#16191d", info: "#5aa9ff", infoInk: "#000000", accInk: "#000000" },
      light: { bg: "#f4f1e8", tile: "#f4f1e8", dim: "#9aa0a8", bar: "#d9d5ca", acc: "#0a8f38", warn: "#b86e00", bad: "#c8261c", text: "#111111", sub: "#5b616b", amber: "#8a5a00", ghost: "#e2ded2", info: "#1f6fd1", infoInk: "#ffffff", accInk: "#ffffff" } },
    bold: { dark: {}, light: X.DAY }, flat: { dark: {}, light: X.DAY } };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function section(id, title, intro) { var s = el("section", "sec"); s.id = id; s.appendChild(el("h2", null, title));
    intro.split("\n").forEach(function (t) { s.appendChild(el("p", "intro", t)); }); root.appendChild(s); return s; }
  function shot(r, cap, w, h, sty, scr, state, th, tf) {
    var f = el("figure", "cell"); f.appendChild(el("figcaption", null, cap));
    var b = el("div", "screen " + th); f.appendChild(b); r.appendChild(f);
    E.mount(b, w, h, function (d, w, h) {
      var o = PAL[sty][th], k; for (k in o) d.p[k] = o[k];
      if (!d.p.amber) d.p.amber = d.p.sub;
      d.sty = sty; d.tf = tf; d.rect(0, 0, w, h, d.p.bg); S[scr](d, w, h, ST[state]);
    }, th);
  }
  function row(s) { var r = el("div", "row"); s.appendChild(r); return r; }
  var OPT = [
    ["flat", "A. Flat (your pick for night; day mode redone)", "Day mode now: light grey page, white tiles with a thin edge so they stand out, a deeper green with white words, darker grey labels. Night unchanged. Solid tiles in the radio's own dark grey, the whole tile turns green when live, the timer block fills with its colour. Calm, matches today's Wingman report and the rest of the family. Easiest to read in sun because the colour areas are big."],
    ["inst", "B. Instrument panel", "Black like a cockpit gauge. Tiles are outlines; a live switch gets a thick green edge and a green bar down the left, labels in amber. The timer digits themselves take the colour, with faint unlit segments behind them like a real LCD. Most 'serious', but the colour areas are smaller, so green vs off is less obvious at arm's length in sun."],
    ["bold", "C. Bold switches", "Bigger rounded corners, bold labels, and each switch tile carries a drawn toggle that slides right when live, so it reads as a switch even without colour (helps colour-blind pilots). The timer block fills like A. Most playful; the toggles take some width from the words."]];
  var intro = section("about", "Style options: same layout, three looks",
    "What you approved is the layout: what shows, where, and in which phase. These are three looks for it. Each one is drawn on Start (ready), Flight (yellow, with a tuning mode on), the standard 784x294 slot, and the day theme. All three only use what an Ethos widget can draw (rectangles, circles, built-in fonts and the 7-segment digits). Pick one, or mix parts (for example B's digits with A's tiles).");
  OPT.forEach(function (o) {
    var s = section("opt-" + o[0], o[1], o[2]);
    var r = row(s);
    shot(r, "Start, ready", 800, 480, o[0], "start", "ready", "dark");
    shot(r, "Flight, near the end, trim mode on", 800, 480, o[0], "flight", "yTrim", "dark");
    r = row(s);
    shot(r, "Standard 784x294, flight", 784, 294, o[0], "flight", "gExpo", "dark");
    shot(r, "Standard 784x294, start", 784, 294, o[0], "start", "power", "dark");
    r = row(s);
    shot(r, "Day theme, start", 800, 480, o[0], "start", "ready", "light");
    shot(r, "Day theme, flight red", 800, 480, o[0], "flight", "red", "light");
    if (o[0] === "flat") { r = row(s); shot(r, "Day theme, flight yellow", 800, 480, "flat", "flight", "yTrim", "light"); shot(r, "Day theme, start, ignition off", 800, 480, "flat", "start", "power", "light"); }
  });
  var TF = [
    ["block", "1. Block (as drawn so far)", "Square 7-segment bars. Plain and very bold; the 1 sits in a wide gap."],
    ["lcd", "2. LCD", "Thinner bars with pointed ends and small gaps between them, like a watch or a car dash. Lighter look, still easy at arm's length."],
    ["round", "3. Rounded", "Bars with round ends. Softer and more modern, same weight as Block."],
    ["dots", "4. Dot matrix", "Digits made of dots, like a scoreboard or a race timer. Unlit dots show faintly. Most distinctive, a little less crisp in sun."],
    ["bitmap", "5. Real typeface (pictures)", "Digits as small pictures made from a real bold font, loaded once. The nicest looking, but each digit costs radio memory, so it needs a quick radio check before we commit."]];
  var tfs = section("timer-font", "Timer digits: five styles",
    "Ethos's built-in fonts stop at 49 px, so big digits are drawn. Here are five ways to draw them, each shown at night (yellow, Land soon) and in the new day mode (green). The same style would be used for the warm-up RPM.");
  TF.forEach(function (t) {
    tfs.appendChild(el("h3", null, t[1])); tfs.appendChild(el("p", "intro", t[2]));
    var r = row(tfs);
    shot(r, "Night", 800, 480, "flat", "flight", "yTrim", "dark", t[0]);
    shot(r, "Day", 800, 480, "flat", "flight", "green", "light", t[0]);
  });
})();
