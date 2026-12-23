// Dashboard concepts: ignition, power, timer (+ flight mode). Ideas only. Uses EthosDS palette and draw helpers.
(function () {
  var E = window.EthosDS;
  var ST = {
    safe:  { pw: false, ig: false, timer: "05:00", fm: "Normal", rpm: null, rxv: "7.9 V", igv: "7.4 V" },
    power: { pw: true,  ig: false, timer: "05:00", fm: "Normal", rpm: null, rxv: "7.9 V", igv: "7.4 V" },
    hot:   { pw: true,  ig: true,  timer: "03:42", fm: "Normal", rpm: "2,150", rxv: "7.8 V", igv: "7.3 V" },
    tune:  { pw: true,  ig: true,  timer: "04:58", fm: "TUNE", rpm: "6,840", peak: "6,910", rxv: "7.8 V", igv: "7.3 V" },
    unset: { pw: null,  ig: null,  timer: "05:00", fm: "Normal", rpm: null, rxv: "--", igv: "--" }
  };
  function col(p, on) { return on === null ? p.dim : on ? p.bad : p.acc; }      // ON = live (red), OFF = safe (green)
  function word(on) { return on === null ? "NOT SET" : on ? "ON" : "OFF"; }
  function verdict(p, s) {
    if (s.ig === null || s.pw === null) return { t: "SET SWITCHES", c: p.dim, ink: p.text };
    if (s.ig) return { t: "IGNITION ON", c: p.bad, ink: "#ffffff" };
    if (s.pw) return { t: "POWER ON", c: p.warn, ink: "#1b1f26" };
    return { t: "SAFE", c: p.acc, ink: p.accInk };
  }
  function fmBadge(d, xr, y, s, f) {
    var p = d.p, t = s.fm, m = d.measure(f || "sb", t), w = m[0] + 24, bh = m[1] + 8;
    d.round(xr - w, y, w, bh, Math.floor(bh / 2), s.fm === "TUNE" ? p.info : p.tile);
    d.textCenter(xr - w / 2, y + 4, t, s.fm === "TUNE" ? p.infoInk : p.sub, f || "sb");
    return w;
  }
  function stateBar(d, x, y, w, h, label, on, big) {
    var p = d.p, c = col(p, on);
    d.round(x, y, w, h, 8, p.tile);
    d.round(x, y, 10, h, 4, c);
    d.text(x + 24, y + 10, label, p.sub, "s");
    d.text(x + 24, y + h - (big ? 50 : 38), word(on), on === null ? p.sub : c, big ? "xl" : "l");
  }
  // Giant digits drawn from filled rectangles (Ethos fonts stop at XXL, 49 px). Cheap: 7 rects per digit.
  var SEG = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg" };
  function segText(d, x, y, h, str, c) {
    var w = Math.round(h * 0.5), t = Math.max(3, Math.round(h * 0.11)), gap = Math.round(h * 0.16), half = Math.round(h / 2);
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === ":") { d.rect(x, y + Math.round(h * 0.28), t, t, c); d.rect(x, y + Math.round(h * 0.66), t, t, c); x += t + gap; continue; }
      if (ch === ",") { d.rect(x, y + h - t, t, t + 4, c); x += t + gap; continue; }
      var on = SEG[ch] || "";
      if (on.indexOf("a") >= 0) d.rect(x + t, y, w - 2 * t, t, c);
      if (on.indexOf("g") >= 0) d.rect(x + t, y + half - Math.floor(t / 2), w - 2 * t, t, c);
      if (on.indexOf("d") >= 0) d.rect(x + t, y + h - t, w - 2 * t, t, c);
      if (on.indexOf("f") >= 0) d.rect(x, y + t, t, half - t, c);
      if (on.indexOf("b") >= 0) d.rect(x + w - t, y + t, t, half - t, c);
      if (on.indexOf("e") >= 0) d.rect(x, y + half, t, half - t, c);
      if (on.indexOf("c") >= 0) d.rect(x + w - t, y + half, t, half - t, c);
      x += w + gap;
    }
    return x;
  }
  var C = {};
  // 1. Two lights + timer, half slot
  C.half = function (d, w, h, s) {
    var p = d.p, bh = Math.floor((h - 8 * 4 - 92) / 2);
    stateBar(d, 8, 8, w - 16, bh, "POWER", s.pw);
    stateBar(d, 8, 16 + bh, w - 16, bh, "IGNITION", s.ig);
    var ty = 24 + bh * 2;
    d.round(8, ty, w - 16, h - ty - 8, 8, p.tile);
    d.text(24, ty + 10, "TIMER", p.sub, "s");
    d.textRight(w - 24, ty + 8, s.timer, p.text, "xxl");
    fmBadge(d, w - 24, ty + 60, s, "xs");
  };
  // 2. Status strip, full width short
  C.strip = function (d, w, h, s) {
    var p = d.p, tw = Math.floor((w - 32) / 3);
    stateBar(d, 8, 8, tw, h - 16, "POWER", s.pw);
    stateBar(d, 16 + tw, 8, tw, h - 16, "IGNITION", s.ig);
    var x = 24 + tw * 2; d.round(x, 8, w - x - 8, h - 16, 8, p.tile);
    d.text(x + 16, 18, "TIMER", p.sub, "s");
    d.text(x + 16, h - 58, s.timer, p.text, "xl");
    fmBadge(d, w - 20, 16, s, "xs");
  };
  // 3. One verdict, half slot
  C.verdict = function (d, w, h, s) {
    var p = d.p, v = verdict(p, s);
    d.round(8, 8, w - 16, 120, 10, v.c);
    d.textCenter(w / 2, 40, v.t, v.ink, d.measure("xl", v.t)[0] < w - 40 ? "xl" : "l");
    var cw = Math.floor((w - 24) / 2);
    [["Power", s.pw], ["Ignition", s.ig]].forEach(function (k, i) {
      var x = 8 + i * (cw + 8); d.round(x, 136, cw, 44, 8, p.tile);
      d.square(x + 14, 152, col(p, k[1])); d.text(x + 32, 146, k[0] + " " + word(k[1]).toLowerCase(), p.text, "s", cw - 40);
    });
    d.round(8, 188, w - 16, h - 196, 8, p.tile);
    d.text(24, 198, "Timer 1", p.sub, "xs");
    d.textRight(w - 24, 196, s.timer, p.text, "xxl");
    fmBadge(d, w - 24, h - 40, s, "xs");
  };
  // 4. Cockpit, full screen (or standard): verdict band, timer, switches, telemetry; TUNE swaps the timer for RPM
  C.cockpit = function (d, w, h, s) {
    var p = d.p, v = verdict(p, s), tall = h >= 400, bandH = tall ? 70 : 46;
    d.rect(0, 0, w, bandH, v.c);
    d.text(18, tall ? 16 : 8, v.t, v.ink, tall ? "xl" : "l");
    fmBadge(d, w - 16, tall ? 22 : 10, s, "b");
    var top = bandH + 10, colW = Math.floor((w - 36) * 0.58), rx = 18 + colW + 12, rw = w - rx - 12;
    var mh = h - top - (tall ? 96 : 10);
    d.round(12, top, colW, mh, 10, p.tile);
    if (s.fm === "TUNE") {
      d.text(30, top + 12, "ENGINE RPM", p.sub, "s");
      segText(d, 30, top + (tall ? 52 : 40), tall ? 150 : 90, s.rpm, p.text);
      d.text(30, top + mh - 34, "Peak " + s.peak + "   Timer " + s.timer, p.sub, tall ? "std" : "s");
    } else {
      d.text(30, top + 12, "TIMER 1", p.sub, "s");
      segText(d, 30, top + (tall ? 52 : 40), tall ? 150 : 90, s.timer, p.text);
      if (tall) d.text(30, top + mh - 34, s.rpm ? "Engine running, " + s.rpm + " RPM" : "Engine stopped", p.sub, "std");
      else d.text(30, top + mh - 26, s.rpm ? s.rpm + " RPM" : "Engine stopped", p.sub, "s");
    }
    var bh = Math.floor((mh - 10) / 2);
    stateBar(d, rx, top, rw, bh, "POWER", s.pw);
    stateBar(d, rx, top + bh + 10, rw, bh, "IGNITION", s.ig);
    if (tall) {
      var ty = h - 82, tw3 = Math.floor((w - 24 - 24) / 3);
      [["Rx battery", s.rxv], ["Ignition battery", s.igv], ["RPM", s.rpm || "--"]].forEach(function (t, i) {
        var x = 12 + i * (tw3 + 12); d.round(x, ty, tw3, 70, 8, p.tile);
        d.text(x + 14, ty + 8, t[0], p.sub, "xs"); d.text(x + 14, ty + 28, t[1], p.text, "l");
      });
    }
  };
  window.DASH = { ST: ST, C: C, segText: segText };
})();
