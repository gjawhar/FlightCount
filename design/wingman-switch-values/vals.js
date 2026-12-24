// Next version after 4.1.1 (Gihad 24 Dec): "The voltage should be in the ON button when the airplane is on.
// The RPM should be in the ignition button when ignition is active." Start reworked; Warm-up chips carry the same values.
(function () {
  var E = window.EthosDS, X = window.FLIGHT, H = X.H, root = document.getElementById("app");
  E.metrics = "canvas";   // right-aligned values: measure the drawn font so edges line up
  function vsw(d, x, y, w, h, label, on, onWord, val, warn, tall) {
    var p = d.p, ink = on ? p.accInk : p.sub;
    H.box(d, x, y, w, h, 10, on ? p.acc : p.tile);
    d.text(x + 18, y + 12, label, ink, tall ? "std" : "s");
    var wy = y + h - (tall ? 56 : 40);
    d.text(x + 18, wy, on ? onWord : "OFF", ink, tall ? "xxl" : "l");
    if (!on || val == null) return;
    // Gihad 24 Dec: "Larger font. Make the RPM label occupy less space or none at all. Bold as well."
    // Ethos fonts stop at XXL 49 px (no XXL bold), so the value is drawn with the Rounded digits; unit in L bold, RPM has none.
    var num = val.replace(/ ?(V|RPM)$/, ""), unit = / V$/.test(val) ? "V" : "", dim = num === "--";
    var dh = tall ? Math.min(96, h - 52) : Math.min(58, h - 34), dy = y + h - dh - (tall ? 16 : 10);
    var uf = tall ? "lb" : "b", uw = unit ? d.measure(uf, unit)[0] + 6 : 0;
    var nw = numW(d, num, dh), right = x + w - 18;
    if (warn) {
      var lf = tall ? "b" : "sb", lw = d.measure(lf, "Low")[0], pw2 = lw + nw + uw + 44, px = x + w - 10 - pw2, py = dy - 8, ph = dh + 16;
      d.round(px, py, pw2, ph, 14, p.warn);
      d.text(px + 14, dy + dh - d.measure(lf, "Low")[1], "Low", "#1b1f26", lf);
      H.digits(d, px + 26 + lw, dy, dh, num, "#1b1f26");
      if (unit) d.text(px + 26 + lw + nw + 6, dy + dh - d.measure(uf, unit)[1] + 2, unit, "#1b1f26", uf);
      return;
    }
    var col = dim ? (p.edge ? "#5fae80" : "#25a157") : ink;   // opaque dim, so overlapping shapes stay even
    H.digits(d, right - uw - nw, dy, dh, num, col);
    if (unit) d.text(right - uw + 6, dy + dh - d.measure(uf, unit)[1] + 2, unit, col, uf);
  }
  function numW(d, str, h) {   // width of Rounded digits, matching flight.js digits()
    var w = Math.round(h * 0.5), gap = Math.round(h * 0.16), r3 = Math.max(3, Math.round(h * 0.07)), t = 0;
    for (var i = 0; i < str.length; i++) t += (str[i] === "." || str[i] === ",") ? 2 * r3 + Math.round(gap * 0.8) : w + gap;
    return t - gap;
  }
  function start(d, w, h, s) {
    var p = d.p, tall = h >= 400, top = H.strip(d, w, s, tall), gap = 12;
    d.text(14, top, s.name, p.text, tall ? "l" : "std");
    d.textRight(w - 14, top + (tall ? 8 : 4), (s.txLow ? "Radio battery low " : "Radio battery ") + s.txv, s.txLow ? p.warn : p.sub, tall ? "s" : "xs");
    top += tall ? 40 : 28;
    var avail = h - top - 8, pw = Math.floor((w - 24 - gap) * (tall ? 0.42 : 0.36));
    H.pic(d, 12, top, pw, avail);
    var rx = 12 + pw + gap, rw = w - rx - 12, msgH = tall ? 40 : 26, sh = Math.floor((avail - msgH - gap) / 2);
    vsw(d, rx, top, rw, sh, "Plane power", s.pw, "ON", s.volt, s.low, tall);
    vsw(d, rx, top + sh + gap, rw, sh, "Ignition", s.ig, "LIVE", s.rpm, false, tall);
    var msg = s.msg || (s.pw && s.ig ? "Ready to start" : s.pw ? "Ignition off" : "Power off");
    d.text(rx + 4, top + 2 * sh + gap + (tall ? 8 : 4), msg, s.pw && s.ig ? p.acc : p.sub, tall ? "l" : "std");
  }
  function warm(d, w, h, s) {   // only the bottom row changes: the chips carry the values, footer drops "plane 7.9 V"
    var p = d.p, tall = h >= 400, top = H.strip(d, w, s, tall), gap = 12;
    var x = 12, cw = Math.floor((w - 24 - gap) * 0.55), mh = h - top - 8 - (tall ? 40 : 30);
    H.box(d, x, top, cw, mh, 10);
    d.text(x + 18, top + 10, "Engine RPM", p.sub, tall ? "s" : "xs");
    H.digits(d, x + 18, top + (tall ? 46 : 30), tall ? 140 : 84, s.bigRpm, p.text);
    var rx = x + cw + gap, rw = w - rx - 12, th = Math.floor((mh - gap) / 2);
    [["Cylinder 1", s.t1], ["Cylinder 2", s.t2]].forEach(function (t, i) {
      var y = top + i * (th + gap), c = H.chtCol(p, t[1], 375);
      H.box(d, rx, y, rw, th, 10);
      d.text(rx + 16, y + 10, t[0], p.sub, tall ? "s" : "xs");
      d.text(rx + 16, y + (tall ? 36 : 24), t[1] + "\u00b0", c, "xxl");
      var bx = rx + 16, bw = rw - 32, by = y + th - (tall ? 22 : 14), frac = Math.max(0, Math.min(1, (t[1] - 100) / 275));
      d.rect(bx, by, bw, tall ? 8 : 6, p.bar); d.rect(bx, by, Math.round(bw * frac), tall ? 8 : 6, t[1] < 150 ? p.sub : p.acc);
      d.rect(bx + bw - 2, by - 4, 2, (tall ? 8 : 6) + 8, p.bad);
    });
    var ly = h - (tall ? 34 : 26), cx = 12;
    var c1 = "Power on, " + s.volt, wc = d.measure("xs", c1)[0] + 30;
    d.round(cx, ly, wc, 22, 11, s.low ? p.warn : p.acc); d.text(cx + 10, ly + 3, s.low ? "Power on, low " + s.volt : c1, s.low ? "#1b1f26" : p.accInk, "xs");
    if (s.low) wc = d.measure("xs", "Power on, low " + s.volt)[0] + 30, d.round(cx, ly, wc, 22, 11, p.warn), d.text(cx + 10, ly + 3, "Power on, low " + s.volt, "#1b1f26", "xs");
    cx += wc + 8; H.chip(d, cx, ly, "Ignition live", true);
    d.textRight(w - 14, ly + 2, "Running " + s.run, p.sub, tall ? "s" : "xs");
  }
  var base = { phase: 0, name: "SKYWING 88", txv: "7.6 V" };
  function cl(o, x) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in x) r[k] = x[k]; return r; }
  var ST = {
    off:     cl(base, { pw: false, ig: false }),
    power:   cl(base, { pw: true, ig: false, volt: "7.9 V" }),
    ready:   cl(base, { pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM" }),
    running: cl(base, { pw: true, ig: true, volt: "7.8 V", rpm: "2,340 RPM", msg: "Engine running" }),
    low:     cl(base, { pw: true, ig: true, volt: "6.9 V", low: true, rpm: "0 RPM" }),
    norx:    cl(base, { pw: true, ig: true, volt: "--", rpm: "--" }),
    longest: cl(base, { pw: true, ig: true, volt: "12.6 V", low: true, rpm: "8,888 RPM", msg: "Engine running" }),
    radioLow: cl(base, { pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM", txv: "6.9 V", txLow: true }),
    warm:    cl(base, { phase: 1, volt: "7.8 V", bigRpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" }),
    warmLow: cl(base, { phase: 1, volt: "6.9 V", low: true, bigRpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" })
  };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function section(id, title, intro) { var s = el("section", "sec"); s.id = id; s.appendChild(el("h2", null, title));
    intro.split("\n").forEach(function (t) { s.appendChild(el("p", "intro", t)); }); root.appendChild(s); return s; }
  function row(s) { var r = el("div", "row"); s.appendChild(r); return r; }
  function shot(r, cap, w, h, fn, state, th) {
    var f = el("figure", "cell"); f.appendChild(el("figcaption", null, cap));
    var b = el("div", "screen " + th); f.appendChild(b); r.appendChild(f);
    E.mount(b, w, h, function (d, w, h) {
      if (th === "light") { for (var k in X.DAY) d.p[k] = X.DAY[k]; d.rect(0, 0, w, h, d.p.bg); }
      fn(d, w, h, ST[state]);
    }, th);
  }
  function set(sec, list, w, h, th) { var r = row(sec); list.forEach(function (x) { shot(r, x[1], w, h, x[2] || start, x[0], th); }); }
  var a = section("about", "What changes",
    "Your words: \"The voltage should be in the ON button when the airplane is on. The RPM should be in the ignition button when ignition is active.\"\n" +
    "Plane power button: when on, the plane battery voltage sits on the right of the button. Ignition button: when live, the engine RPM, with no \"RPM\" label (the button already says Ignition). Updated after your note \"Larger font... Bold as well\": the values are drawn with the same bold Rounded digits as the timer, about twice the height of ON (Ethos's biggest font is 49 px and has no bold), with V in bold. When a switch is off, its button shows only OFF.\n" +
    "No reading yet (receiver not talking, or no sensor): the value shows as dimmed dashes, \"--\" (the button label says what is missing). Engine not turning: \"0\", which also tells you the sensor is alive. Longest values checked: \"8,888\" RPM and \"Low 12.6 V\".\n" +
    "Low battery: the button stays green, because the switch is still on, and the voltage gets a yellow pill with the word \"Low\", so colour never stands alone.\n" +
    "The separate Plane battery tile on Start goes: it would repeat the button. The radio battery moves to a small line beside the plane name, which gives the picture and buttons the bottom row. On Warm-up, the Power on chip carries the voltage and the footer drops it; the big RPM there is unchanged. Flight and Report are unchanged.\n" +
    "Planned for the version after 4.1.1. Mock-ups only; nothing is built from this.");
  var s1 = section("night", "Start at night: full screen 800x480",
    "Off, power on, both live (engine not turning), engine running, low battery, and no reading yet.");
  set(s1, [["off", "Both off"], ["power", "Plane on, ignition off"], ["ready", "Both live, ready to start"]], 800, 480, "dark");
  set(s1, [["running", "Engine running"], ["low", "Plane battery low"], ["norx", "No reading yet"]], 800, 480, "dark");
  set(s1, [["radioLow", "Radio battery low"], ["longest", "Longest values: 8,888 and Low 12.6 V"]], 800, 480, "dark");
  var s2 = section("day", "Start in day mode: full screen 800x480", "The same states in the day palette.");
  set(s2, [["off", "Both off"], ["power", "Plane on, ignition off"], ["ready", "Both live, ready to start"]], 800, 480, "light");
  set(s2, [["running", "Engine running"], ["low", "Plane battery low"], ["norx", "No reading yet"]], 800, 480, "light");
  var s3 = section("std", "Standard 784x294, night and day", "At this size the digits are about 58 px tall, still more than twice the size of ON.");
  set(s3, [["ready", "Night, ready"], ["running", "Night, engine running"], ["low", "Night, battery low"]], 784, 294, "dark");
  set(s3, [["norx", "Night, no reading yet"], ["power", "Night, ignition off"], ["radioLow", "Night, radio battery low"]], 784, 294, "dark");
  set(s3, [["longest", "Night, longest values"]], 784, 294, "dark");
  set(s3, [["ready", "Day, ready"], ["running", "Day, engine running"], ["low", "Day, battery low"]], 784, 294, "light");
  var s4 = section("warm", "Warm-up: the chips carry the voltage",
    "The only change on Warm-up: \"Power on, 7.8 V\" in the green chip (yellow \"Power on, low 6.9 V\" when low), and the footer keeps just the running time.");
  set(s4, [["warm", "Night", warm], ["warmLow", "Night, battery low", warm]], 800, 480, "dark");
  set(s4, [["warm", "Day", warm], ["warmLow", "Day, battery low", warm]], 800, 480, "light");
  set(s4, [["warm", "Standard 784x294", warm]], 784, 294, "dark");
  var s5 = section("words", "New words for copy",
    "\"Engine running\" (Start message once the RPM is above zero; today it would still say Ready to start). \"Low\" in the voltage pill. No \"RPM\" label in the Ignition button. \"--\" for no reading. \"Radio battery low 6.9 V\" in yellow. (Copy checked these: F03.) \"Radio battery 7.6 V\" on the name row. \"Power on, 7.8 V\" and \"Power on, low 6.9 V\" on the Warm-up chip.");
})();
