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
    if (warn) {   // 3.1.0 live-screen rule: green 7.6 V and up, yellow 7.4 to 7.6 ("Low"), red under 7.4 ("Very low")
      var red = warn === "red", word = red ? "Very low" : "Low", pc = red ? "#c62828" : p.warn, pk = red ? "#ffffff" : "#1b1f26";
      var lf = tall ? "b" : "sb", lw = d.measure(lf, word)[0], pw2 = lw + nw + uw + 44, px = x + w - 10 - pw2, py = dy - 8, ph = dh + 16;
      d.round(px, py, pw2, ph, 14, pc);
      d.text(px + 14, dy + dh - d.measure(lf, word)[1], word, pk, lf);
      H.digits(d, px + 26 + lw, dy, dh, num, pk);
      if (unit) d.text(px + 26 + lw + nw + 6, dy + dh - d.measure(uf, unit)[1] + 2, unit, pk, uf);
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
    photo(d, 12, top, pw, avail);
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

  // ---- Start with temps, no Warm-up (Gihad 24 Dec: "If we add temp, can we get rid of the next screen? And stop using stock figures for the airplane icon.")
  var PIC = new Image(); PIC.src = "data:image/jpeg;base64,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";   // the model picture from Gihad's P51 photo (stand-in for the Ethos model bitmap)
  function photo(d, x, y, w, h) {
    var c = d.c, iw = PIC.naturalWidth || 420, ih = PIC.naturalHeight || 354, s = Math.max(w / iw, h / ih), sw2 = w / s, sh2 = h / s;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (PIC.complete && PIC.naturalWidth) c.drawImage(PIC, (iw - sw2) / 2, (ih - sh2) / 2, sw2, sh2, x, y, w, h); else { c.fillStyle = d.p.tile; c.fillRect(x, y, w, h); }
    c.restore();
  }
  function strip3(d, w, s, tall) {
    var p = d.p, h = tall ? 34 : 26, f = tall ? "s" : "xs", x = 10, PH3 = ["Start", "Flight", "Report"], cw = Math.floor((w - 20) / 3);
    PH3.forEach(function (n, i) { var cur = i === (s.p3 || 0);
      d.round(x + i * cw + 2, 6, cw - 4, h - 4, 6, cur ? p.text : p.tile);
      d.textCenter(x + i * cw + cw / 2, 6 + Math.floor((h - 4 - (tall ? 18 : 15)) / 2), n, cur ? p.bg : p.sub, f); });
    return h + 8;
  }
  function temp(d, x, y, w, h, label, v, tall) {
    var p = d.p, c = v == null ? p.sub : v >= 375 ? p.bad : v < 150 ? p.sub : p.text;
    H.box(d, x, y, w, h, 10);
    d.text(x + 12, y + 8, label, p.sub, tall ? "s" : "xs");
    d.text(x + 12, y + (tall ? 30 : 22), v == null ? "--" : v + "\u00b0", c, tall || h >= 90 ? "xxl" : "l");
    var bx = x + 12, bw = w - 24, bh = tall ? 8 : 6, by = y + h - (tall ? 18 : 12), frac = v == null ? 0 : Math.max(0, Math.min(1, (v - 100) / 275));
    d.rect(bx, by, bw, bh, p.bar); d.rect(bx, by, Math.round(bw * frac), bh, v != null && v < 150 ? p.sub : p.acc); d.rect(bx + bw - 2, by - 4, 2, bh + 8, p.bad);
  }
  function start3(d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip3(d, w, s, tall), gap = tall ? 12 : 8;
    d.text(14, top, s.name, p.text, tall ? "l" : "std");
    if (s.mode) {   // tuning mode badge on Start (mock-up only): beside the plane name, same blue badge as Flight
      var nf = tall ? "l" : "std", mf = tall ? "b" : "sb", mm = d.measure(mf, s.mode), bw = mm[0] + 28, bh = mm[1] + 10;
      var bx = 14 + d.measure(nf, s.name)[0] + 16, by = top + Math.floor((d.measure(nf, s.name)[1] - bh) / 2) + 1;
      d.round(bx, by, bw, bh, Math.floor(bh / 2), p.info); d.textCenter(bx + bw / 2, by + 5, s.mode, p.infoInk, mf);
    }
    d.textRight(w - 14, top + (tall ? 8 : 4), (s.txLow ? "Radio battery low " : "Radio battery ") + s.txv, s.txLow ? p.warn : p.sub, tall ? "s" : "xs");
    top += tall ? 40 : 28;
    var avail = h - top - 8;
    if (!tall) {   // Gihad 24 Dec: standard size, narrower buttons, temps between them and the picture
      var pw3 = 236, tw3 = 150, px3 = 12, tx3 = px3 + pw3 + gap, bx3 = tx3 + tw3 + gap, bw3 = w - bx3 - 12;
      photo(d, px3, top, pw3, avail);
      var th3 = Math.floor((avail - gap) / 2);
      temp(d, tx3, top, tw3, th3, "Cyl 1", s.t1, false); temp(d, tx3, top + th3 + gap, tw3, avail - th3 - gap, "Cyl 2", s.t2, false);
      var sh3 = Math.floor((avail - 26 - gap) / 2);
      vsw(d, bx3, top, bw3, sh3, "Plane power", s.pw, "ON", s.volt, s.low, false);
      vsw(d, bx3, top + sh3 + gap, bw3, sh3, "Ignition", s.ig, "LIVE", s.rpm, false, false);
      var msg3 = s.msg || (s.pw && s.ig ? "Ready to start" : s.pw ? "Ignition off" : "Power off");
      d.text(bx3 + 4, top + 2 * sh3 + gap + 2, msg3, s.pw && s.ig ? p.acc : p.sub, msg3.length > 20 ? "s" : "std");
      return;
    }
    var lw = Math.floor((w - 24 - gap) * 0.40);
    var th = tall ? 118 : 72, ph = avail - th - gap;
    photo(d, 12, top, lw, ph);
    var tw = Math.floor((lw - gap) / 2);
    temp(d, 12, top + ph + gap, tw, th, "Cyl 1", s.t1, tall); temp(d, 12 + tw + gap, top + ph + gap, lw - tw - gap, th, "Cyl 2", s.t2, tall);
    var rx = 12 + lw + gap, rw = w - rx - 12, msgH = tall ? 40 : 26, sh = Math.floor((avail - msgH - gap) / 2);
    vsw(d, rx, top, rw, sh, "Plane power", s.pw, "ON", s.volt, s.low, tall);
    vsw(d, rx, top + sh + gap, rw, sh, "Ignition", s.ig, "LIVE", s.rpm, false, tall);
    var msg = s.msg || (s.pw && s.ig ? "Ready to start" : s.pw ? "Ignition off" : "Power off");
    d.text(rx + 4, top + 2 * sh + gap + (tall ? 8 : 4), msg, s.pw && s.ig ? p.acc : p.sub, tall ? "l" : "std");
  }
  var base = { phase: 0, name: "P51 1100mm NO G", txv: "7.6 V" };
  function cl(o, x) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in x) r[k] = x[k]; return r; }
  var ST = {
    off:     cl(base, { pw: false, ig: false }),
    power:   cl(base, { pw: true, ig: false, volt: "7.9 V" }),
    ready:   cl(base, { pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM" }),
    running: cl(base, { pw: true, ig: true, volt: "7.8 V", rpm: "2,340 RPM", msg: "Engine running" }),
    low:     cl(base, { pw: true, ig: true, volt: "7.5 V", low: true, rpm: "0 RPM" }),
    vlow:    cl(base, { pw: true, ig: true, volt: "7.2 V", low: "red", rpm: "0 RPM" }),
    norx:    cl(base, { pw: true, ig: true, volt: "--", rpm: "--" }),
    longest: cl(base, { pw: true, ig: true, volt: "12.6 V", low: true, rpm: "8,888 RPM", msg: "Engine running" }),
    radioLow: cl(base, { pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM", txv: "6.9 V", txLow: true }),
    s3off:   cl(base, { name: "P51 1100mm NO G", pw: false, ig: false }),
    s3ready: cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM", t1: 64, t2: 66 }),
    s3cold:  cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.8 V", rpm: "2,340 RPM", t1: 121, t2: 134, msg: "Engine running, 0 min 40 s" }),
    s3warm:  cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.8 V", rpm: "1,910 RPM", t1: 214, t2: 222, msg: "Engine running, 3 min 10 s" }),
    s3low:   cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.5 V", low: true, rpm: "1,910 RPM", t1: 214, t2: 222, msg: "Engine running, 3 min 10 s" }),
    s3mode1: cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.9 V", rpm: "0 RPM", t1: 64, t2: 66, mode: "Rates tuning" }),
    s3mode2: cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.8 V", rpm: "1,910 RPM", t1: 214, t2: 222, mode: "Rates tuning +1", msg: "Engine running, 3 min 10 s" }),
    s3hot:   cl(base, { name: "P51 1100mm NO G", pw: true, ig: true, volt: "7.2 V", low: "red", rpm: "6,840 RPM", t1: 352, t2: 381, msg: "Engine running, 5 min 02 s" }),
    warm:    cl(base, { phase: 1, volt: "7.8 V", bigRpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" }),
    warmLow: cl(base, { phase: 1, volt: "7.5 V", low: true, bigRpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" })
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
  PIC.onload = build; if (PIC.complete) setTimeout(build, 0);
  var built = false;
  function build() { if (built) return; built = true;
  var a = section("about", "What changes",
    "Your words: \"The voltage should be in the ON button when the airplane is on. The RPM should be in the ignition button when ignition is active.\"\n" +
    "Plane power button: when on, the plane battery voltage sits on the right of the button. Ignition button: when live, the engine RPM, with no \"RPM\" label (the button already says Ignition). Updated after your note \"Larger font... Bold as well\": the values are drawn with the same bold Rounded digits as the timer, about twice the height of ON (Ethos's biggest font is 49 px and has no bold), with V in bold. When a switch is off, its button shows only OFF.\n" +
    "No reading yet (receiver not talking, or no sensor): the value shows as dimmed dashes, \"--\" (the button label says what is missing). Engine not turning: \"0\", which also tells you the sensor is alive. Longest values checked: \"8,888\" RPM and \"Low 12.6 V\".\n" +
    "Low battery, same levels as today's live screen: 7.6 V and up plain; 7.4 to 7.6 V a yellow pill with \"Low\"; under 7.4 V a red pill with \"Very low\". The button stays green because the switch is still on, and the word means colour never stands alone.\n" +
    "The separate Plane battery tile on Start goes: it would repeat the button. The radio battery moves to a small line beside the plane name, which gives the picture and buttons the bottom row. On Warm-up, the Power on chip carries the voltage and the footer drops it; the big RPM there is unchanged. Flight and Report are unchanged.\n" +
    "Planned for the version after 4.1.1. Mock-ups only; nothing is built from this.");
  var s1 = section("night", "Start at night: full screen 800x480",
    "Off, power on, both live (engine not turning), engine running, low battery, and no reading yet.");
  set(s1, [["off", "Both off"], ["power", "Plane on, ignition off"], ["ready", "Both live, ready to start"]], 800, 480, "dark");
  set(s1, [["running", "Engine running"], ["low", "Plane battery low (7.4 to 7.6 V)"], ["norx", "No reading yet"]], 800, 480, "dark");
  set(s1, [["vlow", "Plane battery very low (under 7.4 V)"], ["radioLow", "Radio battery low"], ["longest", "Longest values: 8,888 and Low 12.6 V"]], 800, 480, "dark");
  var s2 = section("day", "Start in day mode: full screen 800x480", "The same states in the day palette.");
  set(s2, [["off", "Both off"], ["power", "Plane on, ignition off"], ["ready", "Both live, ready to start"]], 800, 480, "light");
  set(s2, [["running", "Engine running"], ["low", "Plane battery low (7.4 to 7.6 V)"], ["vlow", "Very low (under 7.4 V)"]], 800, 480, "light");
  var s3 = section("std", "Standard 784x294, night and day", "At this size the digits are about 58 px tall, still more than twice the size of ON.");
  set(s3, [["ready", "Night, ready"], ["running", "Night, engine running"], ["low", "Night, battery low"]], 784, 294, "dark");
  set(s3, [["norx", "Night, no reading yet"], ["power", "Night, ignition off"], ["radioLow", "Night, radio battery low"]], 784, 294, "dark");
  set(s3, [["longest", "Night, longest values"]], 784, 294, "dark");
  set(s3, [["ready", "Day, ready"], ["low", "Day, battery low"], ["vlow", "Day, battery very low"]], 784, 294, "light");
  set(s3, [["vlow", "Night, battery very low"]], 784, 294, "dark");
  var s4 = section("warm", "Warm-up: the chips carry the voltage",
    "The only change on Warm-up: \"Power on, 7.8 V\" in the green chip (yellow \"Power on, low 6.9 V\" when low), and the footer keeps just the running time.");
  set(s4, [["warm", "Night", warm], ["warmLow", "Night, battery low", warm]], 800, 480, "dark");
  set(s4, [["warm", "Day", warm], ["warmLow", "Day, battery low", warm]], 800, 480, "light");
  set(s4, [["warm", "Standard 784x294", warm]], 784, 294, "dark");
  var s6 = section("notemp", "Option: temps on Start, no Warm-up screen",
    "Your question: \"If we add temp, can we get rid of the next screen?\" Yes. The two cylinder temps move under the model picture, with the same bar up to the limit (red tick), grey while cold, red over the limit. The status line carries the running time. The phase strip becomes Start, Flight, Report, and the screen goes Start to Flight when the timer starts (or the flight count switch, with no timer picked).\n" +
    "Standard size (your note): the buttons are narrower and the temps sit in their own column between the picture and the buttons.\n" +
    "Picture: this is the picture from your P51 photo, standing in for each plane's own Ethos model picture (the radio copies on the Mac hold the model files but not the pictures, which live in the radio's bitmaps folder). The drawn plane is gone.");
  function set3(sec, list, w, h, th) { var r = row(sec); list.forEach(function (x) { shot(r, x[1], w, h, start3, x[0], th); }); }
  set3(s6, [["s3off", "Both off"], ["s3ready", "Ready to start"], ["s3cold", "Engine running, still cold"]], 800, 480, "dark");
  set3(s6, [["s3warm", "Warm, ready to fly"], ["s3low", "Battery low (yellow)"], ["s3hot", "Hot cylinder 2, battery very low (red)"]], 800, 480, "dark");
  set3(s6, [["s3ready", "Day, ready"], ["s3cold", "Day, still cold"], ["s3warm", "Day, warm"]], 800, 480, "light");
  set3(s6, [["s3low", "Day, battery low"], ["s3hot", "Day, hot + very low"]], 800, 480, "light");
  set3(s6, [["s3cold", "Standard, night, cold"], ["s3warm", "Standard, night, warm"], ["s3hot", "Standard, night, hot + very low"]], 784, 294, "dark");
  set3(s6, [["s3ready", "Standard, day, ready"], ["s3low", "Standard, day, low"], ["s3hot", "Standard, day, very low"]], 784, 294, "light");
  set3(s6, [["s3low", "Standard, night, low"]], 784, 294, "dark");
  var s8 = section("startmode", "Tuning mode on Start (to show you; not approved to build)",
    "If a tuning mode switch is on, its words show as the same blue badge as on Flight, right beside the plane name, so you see it before takeoff. Two or more on: the first one plus \"+1\". Shown with the longest words allowed (12 characters).");
  set3(s8, [["s3mode1", "One mode on, night"], ["s3mode2", "Two on, night"]], 800, 480, "dark");
  set3(s8, [["s3mode1", "One mode on, day"], ["s3mode2", "Two on, day"]], 800, 480, "light");
  set3(s8, [["s3mode1", "Standard, night, one on"], ["s3mode2", "Standard, night, two on"]], 784, 294, "dark");
  set3(s8, [["s3mode1", "Standard, day, one on"], ["s3mode2", "Standard, day, two on"]], 784, 294, "light");
  var s7 = section("lost", "What goes with the Warm-up screen",
    "Kept on Start: RPM (already in the Ignition button, same big digits), both cylinder temps with the bar to the limit and the red tick, the cold cue (grey temps and bars), the running time (in the status line), plane voltage (in the ON button).\n" +
    "Smaller than before: the temps (XXL 49 px instead of the big Warm-up tiles) and their bars.\n" +
    "Gone: the Warm-up screen itself and its Power on / Ignition live chips (the big buttons say the same). The model name and picture now stay up until takeoff, not only before the engine starts.\n" +
    "Low idle switch: its only job is moving Start to Warm-up, so with no Warm-up it would do nothing. Recommendation: drop that settings row (a saved switch is simply ignored). The 1,000 RPM fallback goes too.");
  var s5 = section("words", "New words for copy",
    "\"Engine running\" (Start message once the RPM is above zero; today it would still say Ready to start). \"Low\" (yellow) and \"Very low\" (red) in the voltage pill. No \"RPM\" label in the Ignition button. \"--\" for no reading. \"Radio battery low 6.9 V\" in yellow. (Copy checked these: F03.) \"Radio battery 7.6 V\" on the name row. \"Power on, 7.8 V\" and \"Power on, low 6.9 V\" on the Warm-up chip.");
  }
})();
