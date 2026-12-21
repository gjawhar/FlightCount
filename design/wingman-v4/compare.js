// Engine + propeller settings and the on-demand plane comparison (Gihad 21 Dec). Sample data.
(function () {
  var X = window.V4, C = window.EthosDS.components;
  // Ethos settings form, approximated: label left, field right (Ethos draws the real one)
  X.W.form = function (d, w, h, rows, focus) {
    var p = d.p, rh = h >= 400 ? 52 : 40, f = h >= 400 ? "std" : "s";
    rows.forEach(function (r, i) {
      var y = 8 + i * rh;
      if (r.section) { d.text(18, y + rh - 26, r.section, p.sub, "xs"); return; }
      d.text(18, y + (rh - 25) / 2, r.label, r.dim ? p.sub : p.text, f, w / 2);
      var fw = r.w || 220, fx = w - 18 - fw;
      d.round(fx, y + 6, fw, rh - 12, 6, p.tile);
      if (focus === i) d.round(fx - 1, y + 5, fw + 2, rh - 10, 6, p.acc), d.round(fx + 1, y + 7, fw - 2, rh - 14, 5, p.tile);
      d.text(fx + 12, y + (rh - 25) / 2, r.value, r.dim ? p.sub : p.text, f, fw - 40);
      if (r.list) d.textRight(fx + fw - 10, y + (rh - 25) / 2, "\u25be", p.sub, f);
      if (r.button) { d.round(fx, y + 6, fw, rh - 12, 6, p.acc); d.text(fx + 12, y + (rh - 25) / 2, r.value, p.accInk, f); }
    });
  };
  X.FORM = [
    { section: "PLANE" },
    { label: "Engine", value: "GP-76", list: true },
    { label: "Propeller diameter", value: "26 in", w: 140 },
    { label: "Propeller pitch", value: "10 in", w: 140 },
    { label: "Setup note (optional)", value: "New carb", w: 220 },
    { section: "COMPARE" },
    { label: "Compare this plane with another", value: "Compare planes", button: true }
  ];
  X.FORM_OTHER = [
    { section: "PLANE" },
    { label: "Engine", value: "Other", list: true },
    { label: "Engine name", value: "Valach VM 120", w: 220 },
    { label: "Propeller diameter", value: "27 in", w: 140 },
    { label: "Propeller pitch", value: "10 in", w: 140 }
  ];
  X.ENGINES = "DA-35, DA-50, DA-60, DA-70, DA-85, DA-100L, DA-120, DA-150L, DA-170, DA-200L, DA-215, DLE-20, DLE-35RA, DLE-40, DLE-55RA, DLE-60, DLE-65, DLE-111, DLE-120, DLE-130, DLE-170, DLE-222, GP-38, GP-61, GP-76, GP-123, Other";
  // Engine picker list (an Ethos choice field opens a list like this)
  X.W.picker = function (d, w, h) {
    var p = d.p, list = ["DLE-222", "GP-38", "GP-61", "GP-76", "GP-123", "Other"], rh = h >= 400 ? 50 : 38;
    d.round(w / 2 - 170, 14, 340, h - 28, 8, p.tile);
    list.forEach(function (n, i) {
      var y = 24 + i * rh;
      if (n === "GP-76") d.round(w / 2 - 160, y, 320, rh - 6, 6, p.acc);
      d.text(w / 2 - 144, y + (rh - 6 - 25) / 2, n, n === "GP-76" ? p.accInk : p.text, "std");
    });
  };
  // Comparison screen: usual ranges of two planes side by side
  var A = { name: "CARF EXTRA 330", engine: "GP-76", prop: "prop not set", flights: 8 };
  var B = { name: "SKYWING 88", engine: "GP-76", prop: "prop not set", flights: 8 };
  // [full label, short label, this median, this spread, other median, other spread, difference (other - this)]
  // REAL data, radio pulled 21 Dec: median of each plane's last 8 complete flights in M3_wm.csv / M1_wm.csv
  var ROWS = [
    ["Cylinder 1 max temp", "Cyl 1 max temp", "280\u00b0", "", "232\u00b0", "", "-48\u00b0"],
    ["Cylinder 2 max temp", "Cyl 2 max temp", "306\u00b0", "", "287\u00b0", "", "-19\u00b0"],
    ["Cylinder spread", "Cyl spread", "24\u00b0", "", "56\u00b0", "", "+32\u00b0"],
    ["Ground run-up RPM", "Run-up RPM", "7,139", "", "6,575", "", "-564"],
    ["Full-throttle RPM", "Full-thr RPM", "7,400", "", "6,795", "", "-605"],
    ["Voltage sag", "Voltage sag", "0.26 V", "", "0.18 V", "", "-0.08 V"],
    ["VFR 2.4G low", "VFR 2.4G low", "82%", "", "81%", "", "-1%"],
    ["VFR 900M low", "VFR 900M low", "83%", "", "79%", "", "-4%"],
    ["RSSI 2.4G low", "RSSI 2.4G low", "41 dB", "", "39 dB", "", "-2 dB"],
    ["RSSI 900M low", "RSSI 900M low", "46 dB", "", "39 dB", "", "-7 dB"]
  ];
  X.W.compare = function (d, w, h, other, rowsIn, left) {
    var p = d.p, full = h >= 400, B2 = other || B, A2 = left || A, RR = rowsIn || ROWS;
    var f = full ? "l" : "s", fs = full ? "std" : "s", fsub = full ? "s" : "xs";
    var cL = 18, c1 = full ? 260 : 200, c2 = full ? 470 : 420, c3 = full ? 668 : 650, colW = 200;
    d.text(cL, full ? 12 : 8, "Median of the last", p.sub, "xs");
    d.text(cL, full ? 28 : 22, "10 flights", p.sub, "xs");
    [[A2, c1, false], [B2, c2, true]].forEach(function (t) {
      var m = t[0], x = t[1];
      if (t[2]) { d.round(x - 10, 4, c3 - x - 4, full ? 70 : 52, 6, p.tile); d.textRight(c3 - 20, full ? 10 : 6, "\u25c0 \u25b6", p.sub, "xs"); }
      d.text(x, full ? 8 : 4, m.name, p.text, full ? "b" : "sb", t[2] ? colW - 34 : colW - 8);
      d.text(x, full ? 36 : 24, m.engine + " \u00b7 " + m.prop, p.sub, fsub, colW - 10);
      if (full) d.text(x, 54, m.when || ("last " + m.flights + " flights"), p.sub, "xs");
    });
    d.text(c3, full ? 8 : 4, "Difference", p.text, full ? "b" : "sb");
    d.text(c3, full ? 36 : 24, "right vs left", p.sub, fsub);
    var top = full ? 92 : 64, rh = Math.floor((h - top - 6) / RR.length);
    d.rect(12, top - 6, w - 24, 1, p.grid);
    RR.forEach(function (r, i) {
      var y = top + i * rh + Math.floor((rh - (full ? 27 : 18)) / 2), ys = y + (full ? 6 : 1);
      d.text(cL, y + (full ? 1 : 0), full ? r[0] : r[1], p.text, fs, c1 - cL - 10);
      [[c1, r[2], r[3]], [c2, r[4], r[5]]].forEach(function (c) {
        var learn = /^Learning/.test(c[1]);
        d.text(c[0], y, c[1], learn ? p.sub : p.text, learn ? fs : f);

      });
      d.text(c3, y, r[6], r[6] === "--" ? p.sub : p.text, full ? "b" : "sb");
    });
  };
  // REAL: Skywing before vs after 18 Dec (carb rebuild + 24x9 -> 24x10), from M1_wm.csv
  X.SKY_A = { name: "SKYWING 88", engine: "GP-76", prop: "24x9", when: "10 flights, 17 Nov to 12 Dec" };
  X.SKY_B = { name: "SKYWING 88", engine: "GP-76", prop: "24x10", when: "New carb \u00b7 6 flights, 18 Dec" };
  X.SKY_ROWS = [
    ["Cylinder 1 max temp", "Cyl 1 max temp", "228\u00b0", "", "230\u00b0", "", "+2\u00b0"],
    ["Cylinder 2 max temp", "Cyl 2 max temp", "283\u00b0", "", "287\u00b0", "", "+4\u00b0"],
    ["Cylinder spread", "Cyl spread", "56\u00b0", "", "56\u00b0", "", "0\u00b0"],
    ["Ground run-up RPM", "Run-up RPM", "6,514", "", "6,567", "", "+53"],
    ["Full-throttle RPM", "Full-thr RPM", "6,955", "", "6,755", "", "-200"],
    ["Voltage sag", "Voltage sag", "0.08 V", "", "0.18 V", "", "+0.10 V"],
    ["VFR 2.4G low", "VFR 2.4G low", "80%", "", "81%", "", "+1%"],
    ["VFR 900M low", "VFR 900M low", "82%", "", "79%", "", "-3%"],
    ["RSSI 2.4G low", "RSSI 2.4G low", "39 dB", "", "39 dB", "", "0 dB"],
    ["RSSI 900M low", "RSSI 900M low", "39 dB", "", "39 dB", "", "0 dB"]
  ];
  X.W.compareEmpty = function (d, w, h) {
    X.W.compare(d, w, h, { name: "AJ SLICK 103", engine: "No engine set", prop: "-", flights: 0 });
  };
})();
