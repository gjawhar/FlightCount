// Detail page v4 draft (Gihad 21 Dec): full-width timeline; trend bars show each flight's real value
// against the usual range, drawn as a green band; the latest bar in its status colour.
(function () {
  var X = window.V4, C = window.EthosDS.components;
  function colourOf(p, c) { return c === "green" ? p.acc : c === "yellow" ? p.warn : c === "red" ? p.bad : p.sub; }
  function fmt(v) { return v >= 1000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : String(v); }
  X.W.detail2 = function (d, w, h, det, o) {
    o = o || {};
    var p = d.p, full = h >= 400, R = 92;                // right gutter for the range labels
    var hf = full ? "std" : "sb";
    d.text(18, full ? 10 : 8, det.label + ", flight " + det.number + ": " + det.value + ", usual " + det.usual, p.text, hf, w - 160);
    if (det.changeIndex > 0) d.textRight(w - 14, full ? 14 : 10, "Change " + det.changeIndex + " of " + det.changeCount, p.sub, "xs");
    // 1. this flight, engine start to ignition off, full width
    var px = 18, py = full ? 48 : 36, pw = w - 36 - R, ph = full ? 150 : 82;
    C.timeline(d, px, py, pw, ph, det.plot, det.colour, det.usual);
    // 2. last flights: each bar is that flight's value; green band = usual range
    var ty = py + ph + (full ? 34 : 26);
    d.text(18, ty, "Last " + det.trend.length + " flights", p.sub, "xs");
    var by = ty + (full ? 40 : 18), bh = full ? 136 : 62, bw = pw, n = det.trend.length;
    var vals = det.trend.map(function (t) { return t.value; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    lo = Math.min(lo, det.range.lo); hi = Math.max(hi, det.range.hi);
    var pad = (hi - lo) * 0.25 || 1; lo -= pad; hi += pad * 0.6;
    var Y = function (v) { return by + bh - (v - lo) / (hi - lo) * bh; };
    var g0 = Y(det.range.hi), g1 = Y(det.range.lo);
    d.rect(px, g0, bw, Math.max(2, g1 - g0), p.tile);
    d.rect(px, by + bh, bw, 1, p.grid);
    var slot = bw / n, barW = Math.min(full ? 34 : 22, Math.floor(slot * 0.6)), last = n - 1;
    det.trend.forEach(function (t, i) {
      var x = Math.round(px + i * slot + (slot - barW) / 2), y = Math.round(Y(t.value));
      var col = i === last ? colourOf(p, det.colour) : p.bar;
      d.rect(x, y, barW, by + bh - y, col);
      if (full || i === last) d.textCenter(x + barW / 2, by - 18, fmt(t.value), i === last ? p.text : p.sub, i === last ? "xsb" : "xs");
      if (full || i === 0 || i === last) d.textCenter(x + barW / 2, by + bh + 4, String(det.number - (last - i)), p.sub, "xs");
    });
    // the usual range edges, in green, drawn over the bars so they read as the "normal" lines
    d.rect(px, Math.round(g0), bw, 2, p.acc); d.rect(px, Math.round(g1) - 1, bw, 2, p.acc);
    d.text(px + bw + 12, g0 - 4, det.usual, p.acc, "xsb");
    d.text(px + bw + 12, g0 + 12, "Usual range", p.sub, "xs");
    // note and buttons
    var yb = h - (full ? 42 : 32);
    if (det.note) d.text(18, yb + 4, det.note, (det.colour === "yellow" || det.colour === "red") ? p.text : p.sub, "s", w - 300);
    var hasNext = det.changeCount > 1 && det.changeIndex > 0, sel = hasNext ? (o.sel || 1) : 2;
    if (hasNext) C.button(d, { x: w - 252, y: yb, w: 120, h: 28 }, "Next change", sel === 1);
    C.button(d, { x: w - 118, y: yb, w: 104, h: 28 }, "Back", sel === 2);
  };
  // a normal reading (no change): same page, no Change n of m, no Next change
  var T2 = X.F.detailT2, c1 = {};
  for (var k in T2) c1[k] = T2[k];
  c1.label = "Cylinder 1 max temp"; c1.value = "220\u00b0"; c1.usual = "218-221"; c1.colour = "green"; c1.changeIndex = 0;
  c1.range = { lo: 218, hi: 221 }; c1.note = "Within the usual range.";
  c1.trend = [219, 218, 220, 221, 219, 220, 218, 221, 220, 219, 220].map(function (x) { return { value: x }; });
  X.DET_NORMAL = c1;
})();
