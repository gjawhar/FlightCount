// Wingman flight screen by phase (Gihad 22 Dec): Start -> Warm-up -> Flight -> Report. GREEN = LIVE (his convention).
(function () {
  var E = window.EthosDS, seg = window.DASH.segText, F = E.fixtures;
  var PH = ["Start", "Warm-up", "Flight", "Report"];
  function strip(d, w, s, tall) {
    var p = d.p, h = tall ? 34 : 26, f = tall ? "s" : "xs", x = 10, cw = Math.floor((w - 20 - (s.fm === "TUNE" ? 90 : 0)) / 4);
    PH.forEach(function (n, i) {
      var cur = i === s.phase, done = i < s.phase;
      d.round(x + i * cw + 2, 6, cw - 4, h - 4, 6, cur ? p.text : p.tile);
      d.textCenter(x + i * cw + cw / 2, 6 + Math.floor((h - 4 - (tall ? 18 : 15)) / 2), (done ? "\u2713 " : "") + n, cur ? p.bg : done ? p.sub : p.sub, f);
    });
    if (s.fm === "TUNE") { d.round(w - 92, 6, 82, h - 4, Math.floor((h - 4) / 2), p.info); d.textCenter(w - 51, 6 + Math.floor((h - 4 - (tall ? 18 : 15)) / 2), "TUNE", p.infoInk, tall ? "sb" : "xsb"); }
    return h + 8;
  }
  function sw(d, x, y, w, h, label, on, onWord, tall) {
    var p = d.p;
    d.round(x, y, w, h, 10, on ? p.acc : p.tile);
    d.text(x + 18, y + 12, label, on ? p.accInk : p.sub, tall ? "std" : "s");
    d.text(x + 18, y + h - (tall ? 60 : 44), on ? onWord : "OFF", on ? p.accInk : p.sub, tall ? "xxl" : "xl");
  }
  function chip(d, x, y, label, on) { var p = d.p, w = d.measure("xs", label)[0] + 30;
    d.round(x, y, w, 22, 11, on ? p.acc : p.tile); d.text(x + 10, y + 3, label, on ? p.accInk : p.sub, "xs"); return w; }
  function small(d, x, y, w, h, label, value, c, tall) {
    var p = d.p; d.round(x, y, w, h, 8, p.tile);
    d.text(x + 12, y + 8, label, p.sub, "xs"); d.text(x + 12, y + (tall ? 28 : 24), value, c || p.text, tall ? "l" : "std");
  }
  var S = {};
  S.start = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var bh = tall ? 72 : 52, sh = h - top - bh - (tall ? 64 : 44) - gap * 2;
    var hw = Math.floor((w - 24 - gap) / 2);
    sw(d, 12, top, hw, sh, "AIRPLANE POWER", s.pw, "ON", tall);
    sw(d, 12 + hw + gap, top, hw, sh, "IGNITION", s.ig, "LIVE", tall);
    var vy = top + sh + gap, msg = s.pw && s.ig ? "Ready to start" : s.pw ? "Ignition off" : "Power off";
    d.text(14, vy + (tall ? 8 : 4), msg, s.pw && s.ig ? p.acc : p.sub, tall ? "l" : "std");
    if (s.fm === "TUNE") d.textRight(w - 14, vy + (tall ? 14 : 8), "TUNE flight mode", p.sub, tall ? "s" : "xs");
    var by = h - bh - 8, tw = Math.floor((w - 24 - gap) / 2);
    small(d, 12, by, tw, bh, "Rx battery", s.rxv, s.rxLow ? p.warn : null, tall);
    small(d, 12 + tw + gap, by, tw, bh, "Ignition battery", s.igv, null, tall);
  };
  function chtCol(p, v, lim) { return v >= lim ? p.bad : v < 150 ? p.sub : p.text; }
  S.warm = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var x = 12, cw = Math.floor((w - 24 - gap) * 0.55), mh = h - top - 8 - (tall ? 40 : 30);
    d.round(x, top, cw, mh, 10, p.tile);
    d.text(x + 18, top + 10, "ENGINE RPM", p.sub, tall ? "s" : "xs");
    seg(d, x + 18, top + (tall ? 46 : 30), tall ? 140 : 84, s.rpm, p.text);
    d.text(x + 18, top + mh - (tall ? 32 : 24), s.fm === "TUNE" ? "Peak " + s.peak + " RPM, full throttle" : "Idle " + s.idle + " RPM", p.sub, tall ? "std" : "s");
    var rx = x + cw + gap, rw = w - rx - 12, th = Math.floor((mh - gap) / 2);
    [["CYLINDER 1", s.t1], ["CYLINDER 2", s.t2]].forEach(function (t, i) {
      var y = top + i * (th + gap), c = chtCol(p, t[1], s.lim);
      d.round(rx, y, rw, th, 10, p.tile);
      d.text(rx + 16, y + 10, t[0], p.sub, tall ? "s" : "xs");
      d.text(rx + 16, y + (tall ? 36 : 24), t[1] + "\u00b0", c, "xxl");
      var bx = rx + 16, bw = rw - 32, by = y + th - (tall ? 22 : 14), frac = Math.max(0, Math.min(1, (t[1] - 100) / (s.lim - 100)));
      d.rect(bx, by, bw, tall ? 8 : 6, p.bar); d.rect(bx, by, Math.round(bw * frac), tall ? 8 : 6, t[1] < 150 ? p.sub : p.acc);
      d.rect(bx + bw - 2, by - 4, 2, (tall ? 8 : 6) + 8, p.bad);
    });
    var ly = h - (tall ? 34 : 26), cx = 12;
    cx += chip(d, cx, ly, "Power on", s.pw) + 8; cx += chip(d, cx, ly, "Ignition live", s.ig) + 8;
    d.textRight(w - 14, ly + 2, "Running " + s.run + ", Rx " + s.rxv, p.sub, tall ? "s" : "xs");
  };
  S.flight = function (d, w, h, s) {
    var p = d.p, tall = h >= 400, top = strip(d, w, s, tall), gap = 12;
    var c = s.tstate === "red" ? p.bad : s.tstate === "yellow" ? p.warn : p.acc, ink = s.tstate === "red" ? "#ffffff" : s.tstate === "yellow" ? "#1b1f26" : p.accInk;
    var mh = h - top - 8 - (tall ? 86 : 0) - (tall ? gap : 0), mw = tall ? w - 24 : Math.floor((w - 24) * 0.66);
    d.round(12, top, mw, mh, 12, c);
    d.text(30, top + 12, s.tlabel, ink, tall ? "std" : "s");
    var dh = tall ? 190 : 150, digits = s.timer, dw = digits.length * Math.round(dh * 0.66);
    var ex = seg(d, 30, top + (tall ? 52 : 40), dh, digits, ink);
    if (s.unit) d.text(ex + 4, top + (tall ? 52 : 40) + dh - (tall ? 40 : 30), s.unit, ink, tall ? "xl" : "l");
    if (s.sub) d.text(30, top + mh - (tall ? 40 : 30), s.sub, ink, tall ? "std" : "s");
    if (tall) {
      var ty = h - 86 - 8 + 6, tw4 = Math.floor((w - 24 - 3 * 10) / 4);
      [["Cyl 1", s.t1 + "\u00b0", chtCol(p, s.t1, s.lim)], ["Cyl 2", s.t2 + "\u00b0", chtCol(p, s.t2, s.lim)], ["RPM", s.rpm], ["Rx", s.rxv]].forEach(function (t, i) {
        small(d, 12 + i * (tw4 + 10), ty, tw4, 80, t[0], t[1], t[2], true);
      });
    } else {
      var rx = 12 + mw + gap, rw = w - rx - 12, sh = Math.floor((mh - 3 * 8) / 4);
      [["Cyl 1", s.t1 + "\u00b0", chtCol(p, s.t1, s.lim)], ["Cyl 2", s.t2 + "\u00b0", chtCol(p, s.t2, s.lim)], ["RPM", s.rpm], ["Rx", s.rxv]].forEach(function (t, i) {
        var y = top + i * (sh + 8); d.round(rx, y, rw, sh, 8, p.tile);
        d.text(rx + 10, y + Math.floor((sh - 18) / 2), t[0], p.sub, "s"); d.textRight(rx + rw - 10, y + Math.floor((sh - 25) / 2), t[1], t[2] || p.text, "std");
      });
    }
  };
  S.report = function (d, w, h, s) {
    var tall = h >= 400, top = strip(d, w, s, tall), r = d;  // report drawn below the strip by translating
    d.c.save(); d.c.translate(0, top); E.screens.report(d, w, h - top, F.report, cl(F.idle, { tileStatus: { text: "Trigger SF\u2193", kind: "sub" } })); d.c.restore();
  };
  function cl(o, x) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in x) r[k] = x[k]; return r; }
  var base = { fm: "Normal", rxv: "7.9 V", igv: "7.4 V", lim: 375, idle: "1,850", idleRpm: 1850 };
  var ST = {
    off:    cl(base, { phase: 0, pw: false, ig: false }),
    power:  cl(base, { phase: 0, pw: true, ig: false }),
    ready:  cl(base, { phase: 0, pw: true, ig: true }),
    cold:   cl(base, { phase: 1, pw: true, ig: true, rpm: "1,880", t1: 142, t2: 138, run: "0 min 40 s" }),
    warm:   cl(base, { phase: 1, pw: true, ig: true, rpm: "1,910", t1: 214, t2: 222, run: "2 min 10 s" }),
    tune:   cl(base, { phase: 1, pw: true, ig: true, rpm: "6,840", t1: 236, t2: 248, run: "3 min 30 s", fm: "TUNE", peak: "6,910" }),
    green:  cl(base, { phase: 2, pw: true, ig: true, timer: "03:42", tlabel: "TIME LEFT", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    yellow: cl(base, { phase: 2, pw: true, ig: true, timer: "00:52", tlabel: "TIME LEFT", tstate: "yellow", rpm: "4,980", t1: 231, t2: 276, rxv: "7.8 V" }),
    red:    cl(base, { phase: 2, pw: true, ig: true, timer: "00:15", tlabel: "OVER TIME", tstate: "red", rpm: "5,050", t1: 233, t2: 279, rxv: "7.7 V" }),
    fuelG:  cl(base, { phase: 2, pw: true, ig: true, timer: "640", unit: "ml", tlabel: "FUEL LEFT", sub: "Flow 92 ml/min, about 7 min", tstate: "green", rpm: "5,210", t1: 228, t2: 271, rxv: "7.8 V" }),
    fuelY:  cl(base, { phase: 2, pw: true, ig: true, timer: "280", unit: "ml", tlabel: "FUEL LEFT", sub: "Flow 95 ml/min, about 3 min", tstate: "yellow", rpm: "4,980", t1: 231, t2: 276, rxv: "7.8 V" }),
    fuelR:  cl(base, { phase: 2, pw: true, ig: true, timer: "110", unit: "ml", tlabel: "FUEL LOW: LAND", sub: "Flow 90 ml/min, about 1 min", tstate: "red", rpm: "5,050", t1: 233, t2: 279, rxv: "7.7 V" }),
    report: cl(base, { phase: 3 })
  };
  window.FLIGHT = { S: S, ST: ST };
})();
