// Wingman flight screen by phase (Gihad 22 Dec): Start -> Warm-up -> Flight -> Report. GREEN = LIVE (his convention).
(function () {
  var E = window.EthosDS, seg = window.DASH.segText, F = E.fixtures;
  var PH = ["Start", "Warm-up", "Flight", "Report"];
  // Style options (Gihad 23 Dec: "when do we do stylistic design?"). d.sty: "flat" (approved layout), "inst" (instrument), "bold".
  function st(d) { return d.sty || "flat"; }
  function box(d, x, y, w, h, r, fill, edge, ew) {   // tile in the current style
    var k = st(d);
    if (k === "inst") { d.rect(x, y, w, h, edge || d.p.dim); d.rect(x + (ew || 2), y + (ew || 2), w - 2 * (ew || 2), h - 2 * (ew || 2), fill || d.p.bg); return; }
    var rr = k === "bold" ? Math.round(r * 1.7) : r;
    if (d.p.edge && (!fill || fill === d.p.tile)) { d.round(x, y, w, h, rr, d.p.edge); d.round(x + 1, y + 1, w - 2, h - 2, Math.max(0, rr - 1), d.p.tile); return; }
    d.round(x, y, w, h, rr, fill || d.p.tile);
  }
  function circ(d, x, y, r, c) { d.c.fillStyle = c; d.c.beginPath(); d.c.arc(x, y, r, 0, 6.2832); d.c.fill(); }
  // Timer digit styles (Gihad 23 Dec: "How about the timer font?"). d.tf: block (default), lcd, round, dots, bitmap.
  var SG = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g" };
  var DOT = { "0": ["01110","10001","10011","10101","11001","10001","01110"], "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"], "3": ["11111","00010","00100","00010","00001","10001","01110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"], "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["00110","01000","10000","11110","10001","10001","01110"], "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"], "9": ["01110","10001","10001","01111","00001","00010","01100"] };
  function hexSeg(c, x, y, len, t, horiz) {   // tapered segment (Ethos: 2 filled triangles + a rectangle)
    var h2 = t / 2; c.beginPath();
    if (horiz) { c.moveTo(x, y + h2); c.lineTo(x + h2, y); c.lineTo(x + len - h2, y); c.lineTo(x + len, y + h2); c.lineTo(x + len - h2, y + t); c.lineTo(x + h2, y + t); }
    else { c.moveTo(x + h2, y); c.lineTo(x + t, y + h2); c.lineTo(x + t, y + len - h2); c.lineTo(x + h2, y + len); c.lineTo(x, y + len - h2); c.lineTo(x, y + h2); }
    c.closePath(); c.fill();
  }
  function digits(d, x, y, h, str, col) {
    var k = d.tf || "round", c = d.c;   // Gihad 23 Dec: Rounded
    if (k === "block") return seg(d, x, y, h, str, col);
    if (k === "bitmap") {   // stand-in for PNG digits made from a real typeface (lcd.loadBitmap)
      c.save(); c.fillStyle = col; c.textBaseline = "alphabetic"; c.font = "700 " + Math.round(h * 1.15) + "px Roboto, 'Helvetica Neue', Arial, sans-serif";
      c.fillText(str, x, y + Math.round(h * 0.9)); var ew = c.measureText(str).width; c.restore(); return x + ew + 8;
    }
    var w = Math.round(h * 0.5), gap = Math.round(h * 0.16), half = h / 2;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === ":" || ch === "," || ch === ".") {
        var r = Math.max(3, Math.round(h * (k === "lcd" ? 0.045 : 0.06)));
        if (ch === "." || (ch === "," && k === "round")) { var r3 = Math.max(3, Math.round(h * 0.07)); circ(d, x + r3, y + h - r3, r3, col);
          if (ch === ",") { d.c.save(); d.c.strokeStyle = col; d.c.lineWidth = Math.max(2, r3 * 0.9); d.c.lineCap = "round"; d.c.beginPath();   // tail: a comma, never a decimal point
            d.c.moveTo(x + r3 * 1.6, y + h - r3 * 0.4); d.c.lineTo(x + r3 * 0.5, y + h + r3 * 1.6); d.c.stroke(); d.c.restore(); }
          x += 2 * r3 + Math.round(gap * 0.8); continue; }
        if (ch === ",") { d.rect(x, y + h - 2 * r, 2 * r, 2 * r + 4, col); x += 2 * r + gap; continue; }
        if (k === "lcd") { d.rect(x, y + h * 0.28, 2 * r, 2 * r, col); d.rect(x, y + h * 0.66, 2 * r, 2 * r, col); }
        else { circ(d, x + r, y + h * 0.3, r, col); circ(d, x + r, y + h * 0.7, r, col); }
        x += 2 * r + gap; continue;
      }
      if (k === "dots") {
        var g = DOT[ch], pitch = h / 7, dr = pitch * 0.38, dw = pitch * 5;
        for (var ry = 0; ry < 7; ry++) for (var rx = 0; rx < 5; rx++)
          circ(d, x + rx * pitch + pitch / 2, y + ry * pitch + pitch / 2, dr, g[ry][rx] === "1" ? col : d.p.dotOff || "rgba(0,0,0,0.10)");
        x += dw + gap * 0.6; continue;
      }
      var on = SG[ch] || "";
      if (k === "lcd") {
        var t = Math.max(3, Math.round(h * 0.085)), e = Math.max(1, Math.round(t * 0.25)); c.fillStyle = col;
        if (on.indexOf("a") >= 0) hexSeg(c, x + e, y, w - 2 * e, t, true);
        if (on.indexOf("g") >= 0) hexSeg(c, x + e, y + half - t / 2, w - 2 * e, t, true);
        if (on.indexOf("d") >= 0) hexSeg(c, x + e, y + h - t, w - 2 * e, t, true);
        if (on.indexOf("f") >= 0) hexSeg(c, x, y + e + t / 2, half - 2 * e - t / 2 + t / 2, t, false);
        if (on.indexOf("b") >= 0) hexSeg(c, x + w - t, y + e + t / 2, half - 2 * e, t, false);
        if (on.indexOf("e") >= 0) hexSeg(c, x, y + half + e, half - 2 * e - t / 2, t, false);
        if (on.indexOf("c") >= 0) hexSeg(c, x + w - t, y + half + e, half - 2 * e - t / 2, t, false);
      } else {   // round: capsule segments (rectangle + 2 filled circles)
        var t2 = Math.max(4, Math.round(h * 0.12)), r2 = t2 / 2;
        function cap(x1, y1, x2, y2) { circ(d, x1, y1, r2, col); circ(d, x2, y2, r2, col);
          if (y1 === y2) d.rect(x1, y1 - r2, x2 - x1, t2, col); else d.rect(x1 - r2, y1, t2, y2 - y1, col); }
        if (ch === "1") { cap(x + w / 2, y + r2, x + w / 2, y + h - r2); x += w + gap; continue; }   // centred 1, no wide gap
        var L = x + r2, R = x + w - r2, T = y + r2, M = y + half, B = y + h - r2;
        if (on.indexOf("a") >= 0) cap(L, T, R, T);
        if (on.indexOf("g") >= 0) cap(L, M, R, M);
        if (on.indexOf("d") >= 0) cap(L, B, R, B);
        if (on.indexOf("f") >= 0) cap(L, T, L, M);
        if (on.indexOf("b") >= 0) cap(R, T, R, M);
        if (on.indexOf("e") >= 0) cap(L, M, L, B);
        if (on.indexOf("c") >= 0) cap(R, M, R, B);
      }
      x += w + gap;
    }
    return x;
  }
  function ghost(d, x, y, h, str, c) { seg(d, x, y, h, str.replace(/[0-9]/g, "8"), c); }
  function strip(d, w, s, tall) {
    var p = d.p, h = tall ? 34 : 26, f = tall ? "s" : "xs", x = 10, cw = Math.floor((w - 20) / 4);
    if (st(d) === "inst") {
      PH.forEach(function (n, i) { var cur = i === s.phase, done = i < s.phase, cx = x + i * cw;
        d.textCenter(cx + cw / 2, 6 + Math.floor((h - 4 - (tall ? 18 : 15)) / 2), n.toUpperCase(), cur ? p.amber : p.sub, f);
        d.rect(cx + 4, h + 2, cw - 8, cur ? 3 : 1, cur ? p.amber : p.dim); });
      return h + 10;
    }
    PH.forEach(function (n, i) {
      var cur = i === s.phase, done = i < s.phase;
      d.round(x + i * cw + 2, 6, cw - 4, h - 4, 6, cur ? p.text : p.tile);
      d.textCenter(x + i * cw + cw / 2, 6 + Math.floor((h - 4 - (tall ? 18 : 15)) / 2), n, cur ? p.bg : done ? p.sub : p.sub, f);
    });
    return h + 8;
  }
  function sw(d, x, y, w, h, label, on, onWord, tall) {
    var p = d.p, k = st(d);
    if (k === "inst") {
      box(d, x, y, w, h, 0, p.bg, on ? p.acc : p.dim, on ? 3 : 2);
      d.rect(x, y, tall ? 14 : 10, h, on ? p.acc : p.dim);
      d.text(x + (tall ? 32 : 24), y + 12, label.toUpperCase(), p.amber, tall ? "std" : "s");
      d.text(x + (tall ? 32 : 24), y + h - (tall ? 56 : 40), on ? onWord : "OFF", on ? p.acc : p.sub, tall ? "xxl" : "l");
      return;
    }
    if (k === "bold") {
      box(d, x, y, w, h, 10, on ? p.acc : p.tile);
      d.text(x + 20, y + 12, label, on ? p.accInk : p.sub, tall ? "b" : "sb");
      d.text(x + 20, y + h - (tall ? 56 : 40), on ? onWord : "OFF", on ? p.accInk : p.text, tall ? "xxl" : "lb");
      var th = Math.min(h - (tall ? 48 : 30), tall ? 64 : 44), tw = Math.round(th * 1.9), tx = x + w - tw - 20, ty = y + Math.floor((h - th) / 2);
      d.round(tx, ty, tw, th, Math.floor(th / 2), on ? "rgba(0,0,0,0.25)" : p.bar);
      circ(d, on ? tx + tw - th / 2 : tx + th / 2, ty + th / 2, th / 2 - 5, on ? "#ffffff" : p.sub);
      return;
    }
    box(d, x, y, w, h, 10, on ? p.acc : p.tile);
    d.text(x + 18, y + 12, label, on ? p.accInk : p.sub, tall ? "std" : "s");
    d.text(x + 18, y + h - (tall ? 56 : 40), on ? onWord : "OFF", on ? p.accInk : p.sub, tall ? "xxl" : "l");
  }
  function chip(d, x, y, label, on) { var p = d.p, w = d.measure("xs", label)[0] + 30;
    d.round(x, y, w, 22, 11, on ? p.acc : p.tile); d.text(x + 10, y + 3, label, on ? p.accInk : p.sub, "xs"); return w; }
  function small(d, x, y, w, h, label, value, c, tall) {
    var p = d.p, wn = c === p.warn && st(d) !== "inst";
    if (wn) { box(d, x, y, w, h, 8, p.warn); d.text(x + 12, y + 8, label + " low", "#1b1f26", "xs"); d.text(x + 12, y + (tall ? 28 : 24), value, "#1b1f26", tall ? "l" : "std"); return; }
    box(d, x, y, w, h, 8, null, null);
    d.text(x + 12, y + 8, st(d) === "inst" ? label.toUpperCase() : label, st(d) === "inst" ? p.amber : p.sub, "xs"); d.text(x + 12, y + (tall ? 28 : 24), value, c || p.text, tall ? "l" : "std");
  }
  var S = {};
  function pic(d, x, y, w, h) {   // stand-in for the Ethos model picture (model.bitmap())
    var p = d.p, c = d.c;
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#8ec5ea"); g.addColorStop(1, "#cfe8f7");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = "#3b6b3a"; c.fillRect(x, y + h - Math.round(h * 0.16), w, Math.round(h * 0.16));
    // simple plane silhouette
    var cx = x + w / 2, cy = y + h * 0.45, s2 = Math.min(w, h) / 220;
    c.fillStyle = "#d9542b";
    c.fillRect(cx - 80 * s2, cy - 8 * s2, 160 * s2, 16 * s2);            // fuselage
    c.fillRect(cx + 4 * s2, cy - 80 * s2, 16 * s2, 160 * s2);           // wing
    c.fillRect(cx - 78 * s2, cy - 30 * s2, 9 * s2, 60 * s2);            // tail
    c.fillRect(cx + 78 * s2, cy - 14 * s2, 6 * s2, 28 * s2);             // prop
  }
  S.start = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var nameH = tall ? 40 : 28;
    d.text(14, top, s.name, st(d) === "inst" ? p.amber : p.text, st(d) === "bold" ? (tall ? "lb" : "b") : tall ? "l" : "std");
    top += nameH;
    var bh = tall ? 64 : 0, avail = h - top - 8 - (tall ? bh + gap : 0);
    var pw = Math.floor((w - 24 - gap) * (tall ? 0.46 : 0.40));
    if (st(d) === "bold") { d.c.save(); d.c.beginPath(); d.c.roundRect(12, top, pw, avail, 17); d.c.clip(); }
    pic(d, 12, top, pw, avail); d.text(20, top + avail - 22, "model picture", "#ffffff", "xs");
    if (st(d) === "bold") d.c.restore();
    if (st(d) === "inst") { d.c.strokeStyle = p.dim; d.c.lineWidth = 2; d.c.strokeRect(13, top + 1, pw - 2, avail - 2); }
    var rx = 12 + pw + gap, rw = w - rx - 12, msgH = tall ? 40 : 26, sh = Math.floor((avail - msgH - gap) / 2);
    sw(d, rx, top, rw, sh, "Plane power", s.pw, "ON", tall);
    sw(d, rx, top + sh + gap, rw, sh, "Ignition", s.ig, "LIVE", tall);
    var msg = s.pw && s.ig ? "Ready to start" : s.pw ? "Ignition off" : "Power off";
    d.text(rx + 4, top + 2 * sh + gap + (tall ? 8 : 4), msg, s.pw && s.ig ? p.acc : p.sub, tall ? "l" : "std");
    if (!tall) d.textRight(w - 14, top + 2 * sh + gap + 8, "Plane " + s.rxv + ", Radio " + s.txv, p.sub, "s");
    if (tall) {
      var by = h - bh - 8, tw = Math.floor((w - 24 - gap) / 2);
      small(d, 12, by, tw, bh, "Plane battery", s.rxv, s.rxLow ? p.warn : null, tall);
      small(d, 12 + tw + gap, by, tw, bh, "Radio battery", s.txv, null, tall);
    }
  };
  function chtCol(p, v, lim) { return v >= lim ? p.bad : v < 150 ? p.sub : p.text; }
  S.warm = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var x = 12, cw = Math.floor((w - 24 - gap) * 0.55), mh = h - top - 8 - (tall ? 40 : 30);
    d.round(x, top, cw, mh, 10, p.tile);
    d.text(x + 18, top + 10, "Engine RPM", p.sub, tall ? "s" : "xs");
    digits(d, x + 18, top + (tall ? 46 : 30), tall ? 140 : 84, s.rpm, p.text);
    var rx = x + cw + gap, rw = w - rx - 12, th = Math.floor((mh - gap) / 2);
    [["Cylinder 1", s.t1], ["Cylinder 2", s.t2]].forEach(function (t, i) {
      var y = top + i * (th + gap), c = chtCol(p, t[1], s.lim);
      d.round(rx, y, rw, th, 10, p.tile);
      d.text(rx + 16, y + 10, t[0], p.sub, tall ? "s" : "xs");
      d.text(rx + 16, y + (tall ? 36 : 24), t[1] + "\u00b0", c, "xxl");
      var bx = rx + 16, bw = rw - 32, by = y + th - (tall ? 22 : 14), frac = Math.max(0, Math.min(1, (t[1] - 100) / (s.lim - 100)));
      d.rect(bx, by, bw, tall ? 8 : 6, p.bar); d.rect(bx, by, Math.round(bw * frac), tall ? 8 : 6, t[1] < 150 ? p.sub : p.acc);
      d.rect(bx + bw - 2, by - 4, 2, (tall ? 8 : 6) + 8, p.bad);
    });
    var ly = h - (tall ? 34 : 26), cx = 12;
    cx += chip(d, cx, ly, s.pw ? "Power on" : "Power off", s.pw) + 8; cx += chip(d, cx, ly, s.ig ? "Ignition live" : "Ignition off", s.ig) + 8;
    d.textRight(w - 14, ly + 2, "Running " + s.run + ", plane battery " + s.rxv, p.sub, tall ? "s" : "xs");
  };
  S.flight = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var none = s.tstate === "none", c = none ? p.tile : s.tstate === "red" ? p.bad : s.tstate === "yellow" ? p.warn : p.acc, ink = none ? p.text : s.tstate === "red" ? "#ffffff" : s.tstate === "yellow" ? "#1b1f26" : p.accInk;
    var mh = h - top - 8 - (tall ? 86 : 0) - (tall ? gap : 0), mw = tall ? w - 24 : Math.floor((w - 24) * 0.66);
    var k = st(d), dcol = ink;
    if (k === "inst") { box(d, 12, top, mw, mh, 0, p.bg, c, tall ? 5 : 4); dcol = c; ink = c; }
    else box(d, 12, top, mw, mh, 12, c);
    d.text(30, top + 12, k === "inst" ? s.tlabel.toUpperCase() : s.tlabel, k === "inst" ? p.amber : ink, k === "bold" ? (tall ? "b" : "sb") : tall ? "std" : "s");
    if (s.mode) {   // tuning mode text, set per logical switch in settings
      var mf = tall ? "b" : "sb", mt = k === "inst" ? s.mode.toUpperCase() : s.mode, mm = d.measure(mf, mt), bw = mm[0] + 28, bh2 = mm[1] + 10, bx = 12 + mw - bw - 14;
      if (k === "inst") { d.rect(bx, top + 10, bw, bh2, p.info); d.rect(bx + 2, top + 12, bw - 4, bh2 - 4, p.bg); d.textCenter(bx + bw / 2, top + 15, mt, p.info, mf); }
      else { d.round(bx, top + 10, bw, bh2, Math.floor(bh2 / 2), p.info); d.textCenter(bx + bw / 2, top + 15, mt, p.infoInk, mf); }
    }
    var dh = tall ? 190 : 150, dstr = s.timer, dw = dstr.length * Math.round(dh * 0.66);
    if (k === "inst") ghost(d, 30, top + (tall ? 52 : 40), dh, dstr, p.ghost);
    var ex = digits(d, 30, top + (tall ? 52 : 40), dh, s.timer, s.subGrey ? p.sub : dcol);
    if (s.unit) d.text(ex + 4, top + (tall ? 52 : 40) + dh - (tall ? 40 : 30), s.unit, ink, tall ? "xl" : "l");
    if (s.sub) d.text(30, top + mh - (tall ? 40 : 30), s.sub, s.subGrey ? p.sub : ink, tall ? "std" : "s");
    if (tall) {
      var ty = h - 86 - 8 + 6, tw4 = Math.floor((w - 24 - 3 * 10) / 4);
      [["Cyl 1", s.t1 + "\u00b0", chtCol(p, s.t1, s.lim)], ["Cyl 2", s.t2 + "\u00b0", chtCol(p, s.t2, s.lim)], ["RPM", s.rpm], ["Plane", s.rxv]].forEach(function (t, i) {
        small(d, 12 + i * (tw4 + 10), ty, tw4, 80, t[0], t[1], t[2], true);
      });
    } else {
      var rx = 12 + mw + gap, rw = w - rx - 12, sh = Math.floor((mh - 3 * 8) / 4);
      [["Cyl 1", s.t1 + "\u00b0", chtCol(p, s.t1, s.lim)], ["Cyl 2", s.t2 + "\u00b0", chtCol(p, s.t2, s.lim)], ["RPM", s.rpm], ["Plane", s.rxv]].forEach(function (t, i) {
        var y = top + i * (sh + 8); box(d, rx, y, rw, sh, 8);
        d.text(rx + 10, y + Math.floor((sh - 18) / 2), t[0], p.sub, "s"); d.textRight(rx + rw - 10, y + Math.floor((sh - 25) / 2), t[1], t[2] || p.text, "std");
      });
    }
  };
  S.report = function (d, w, h, s) {
    var tall = h >= 400, top = strip(d, w, s, tall), r = d;  // report drawn below the strip by translating
    d.c.save(); d.c.translate(0, top); E.screens.report(d, w, h - top, F.report, cl(F.idle, { tileStatus: { text: "Trigger SF\u2193", kind: "sub" } })); d.c.restore();
  };
  function cl(o, x) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in x) r[k] = x[k]; return r; }
  var base = { name: "SKYWING 88", fm: "Normal", rxv: "7.9 V", txv: "7.6 V", lim: 375, idle: "1,850", idleRpm: 1850 };
  var ST = {
    off:    cl(base, { phase: 0, pw: false, ig: false }),
    power:  cl(base, { phase: 0, pw: true, ig: false }),
    ready:  cl(base, { phase: 0, pw: true, ig: true }),
    cold:   cl(base, { phase: 1, pw: true, ig: true, rpm: "1,880", t1: 142, t2: 138, run: "0 min 40 s" }),
    warm:   cl(base, { phase: 1, pw: true, ig: true, rpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" }),
    gExpo:  cl(base, { phase: 2, pw: true, ig: true, timer: "03:42", tlabel: "Time left", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V", mode: "Expo tuning" }),
    yTrim:  cl(base, { phase: 2, pw: true, ig: true, timer: "00:52", tlabel: "Land soon", tstate: "yellow", rpm: "4,980", t1: 231, t2: 276, rxv: "7.8 V", mode: "Trim" }),
    fRates: cl(base, { phase: 2, pw: true, ig: true, timer: "640", unit: "ml", tlabel: "Fuel left", sub: "Flow 92 ml/min, about 7 min", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V", mode: "Rates" }),
    green:  cl(base, { phase: 2, pw: true, ig: true, timer: "03:42", tlabel: "Time left", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    yellow: cl(base, { phase: 2, pw: true, ig: true, timer: "00:52", tlabel: "Land soon", tstate: "yellow", rpm: "4,980", t1: 231, t2: 276, rxv: "7.8 V" }),
    red:    cl(base, { phase: 2, pw: true, ig: true, timer: "00:15", tlabel: "Over time", tstate: "red", rpm: "5,050", t1: 233, t2: 279, rxv: "7.7 V" }),
    fuelG:  cl(base, { phase: 2, pw: true, ig: true, timer: "640", unit: "ml", tlabel: "Fuel left", sub: "Flow 92 ml/min, about 7 min", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    fuelY:  cl(base, { phase: 2, pw: true, ig: true, timer: "280", unit: "ml", tlabel: "Fuel low", sub: "Flow 95 ml/min, about 3 min", tstate: "yellow", rpm: "4,980", t1: 231, t2: 276, rxv: "7.8 V" }),
    fuelR:  cl(base, { phase: 2, pw: true, ig: true, timer: "110", unit: "ml", tlabel: "Fuel low: land", sub: "Flow 90 ml/min, about 1 min", tstate: "red", rpm: "5,050", t1: 233, t2: 279, rxv: "7.7 V" }),
    noTimer: cl(base, { phase: 2, pw: true, ig: true, timer: "04:12", tlabel: "Flight time", tstate: "none", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    twoModes: cl(base, { phase: 2, pw: true, ig: true, timer: "03:42", tlabel: "Time left", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V", mode: "Expo tuning +1" }),
    noFuel: cl(base, { phase: 2, pw: true, ig: true, timer: "---", unit: "", tlabel: "Fuel left", sub: "No fuel data", subGrey: true, tstate: "none", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    lowBatt: cl(base, { phase: 0, pw: true, ig: true, rxv: "6.9 V", rxLow: true }),
    report: cl(base, { phase: 3 })
  };
  // Flat day palette (Gihad 23 Dec: flat "bad in day mode"): grey page, white tiles with an edge, deeper green with white words.
  var DAY = { bg: "#e4e7eb", tile: "#ffffff", edge: "#bfc6cf", bar: "#d3d8df", text: "#0f1720", sub: "#4a5361", dim: "#9aa3ad",
    acc: "#15803d", accInk: "#ffffff", warn: "#f2a20c", bad: "#c62828", info: "#1f4f8a", infoInk: "#ffffff", dotOff: "rgba(0,0,0,0.08)" };
  window.FLIGHT = { S: S, ST: ST, DAY: DAY, H: { strip: strip, pic: pic, small: small, box: box, digits: digits, chip: chip, chtCol: chtCol } };
})();
