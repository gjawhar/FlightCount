// After-flight comparison on the live switch (W-23 draft): this flight against the plane's usual range.
(function () {
  var X = window.V4;
  function num(s) { var m = String(s).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }
  function rng(s) { var m = String(s).replace(/,/g, "").match(/(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)/); return m ? [parseFloat(m[1]), parseFloat(m[2])] : null; }
  function colourOf(p, c) { return c === "green" ? p.acc : c === "yellow" ? p.warn : c === "red" ? p.bad : p.sub; }
  function shortL(l) { return l.replace(/^Cylinder (\d) max temp$/, "Cyl $1 max temp").replace(/^Cylinder spread$/, "Cyl spread")
    .replace(/^Ground run-up RPM$/, "Run-up RPM").replace(/^Full-throttle RPM$/, "Full-thr RPM"); }
  // [yellow step, red step] per reading (3.1.0 thresholds)
  var STEP = { t1max: [15, 25], t2max: [15, 25], spread: [10, 20], runup: [125, 250], ftRpm: [125, 250], sag: [0.05, 0.10], vfr24: [10, 20], vfr9: [10, 20], rssi24: [6, 10], rssi9: [6, 10] };
  X.W.range = function (d, w, h, rep) {
    var p = d.p, full = h >= 400;
    var f = full ? "std" : "s", fb = full ? "b" : "sb", headH = full ? 62 : 34;
    var labelW = full ? 250 : 150, valW = full ? 110 : 80, wordW = full ? 150 : 120;
    var x0 = 14, cx = x0 + labelW, cw = w - cx - valW - wordW - 34, vx = cx + cw + 24, wx = vx + valW;
    // header: what this is, result, when
    d.text(x0, full ? 8 : 5, "Flight " + rep.number + " against usual", p.text, full ? "lb" : "sb");
    var res = rep.rows.filter(function (r) { return r.colour === "red" || r.colour === "yellow"; });
    var rc = rep.rows.some(function (r) { return r.colour === "red"; }) ? p.bad : res.length ? p.warn : p.acc;
    var rw = d.measure(fb, rep.result)[0];
    d.square(w - 14 - rw - 17, full ? 15 : 9, rc); d.textRight(w - 14, full ? 8 : 4, rep.result, p.text, fb);
    if (full) d.text(x0, 34, rep.landed + "  \u00b7  " + rep.dur, p.sub, "s");
    var n = rep.rows.length, rowH = Math.floor((h - headH - 6) / n), y0 = headH;
    d.rect(12, y0 - 3, w - 24, 1, p.grid);
    rep.rows.forEach(function (r, i) {
      var y = y0 + i * rowH, mid = y + Math.floor(rowH / 2), fh = full ? 25 : 18, ty = mid - Math.floor(fh / 2);
      var grey = r.colour === "grey";
      var lb = full && d.measure(f, r.label)[0] <= labelW - 8 ? r.label : shortL(r.label); d.text(x0, ty, lb, p.text, f, labelW - 8);
      // scale: usual range (darker band) plus the "still normal" margin either side, as wide as the
      // yellow step (lighter band); the track runs out to the red step. Past the red step the dot is
      // pinned to the end with an arrow.
      var u = rng(r.usual), v = num(r.value), bh = full ? 14 : 10, st = STEP[r.key];
      d.rect(cx, mid, cw, 1, p.grid);
      if (u && st) {
        var lo = u[0] - st[1], hi = u[1] + st[1], sx = function (q) { return cx + cw * (q - lo) / (hi - lo); };
        var m0 = sx(u[0] - st[0]), m1 = sx(u[1] + st[0]), b0 = sx(u[0]), b1 = sx(u[1]);
        d.round(m0, mid - bh / 2, m1 - m0, bh, 3, p.tile);
        d.rect(b0, mid - bh / 2, Math.max(2, b1 - b0), bh, p.bar);
        if (v != null) {
          var dx = sx(v), r2 = full ? 7 : 5, col = colourOf(p, r.colour), clamp = dx < cx + r2 || dx > cx + cw - r2;
          dx = Math.round(Math.max(cx + r2, Math.min(cx + cw - r2, dx)));
          d.round(dx - r2, mid - r2, r2 * 2, r2 * 2, r2, col);
          if (clamp) d.text(dx > cx + cw / 2 ? dx + r2 + 2 : dx - r2 - 14, ty, dx > cx + cw / 2 ? "\u25b6" : "\u25c0", col, "xs");
        }
      }
      d.text(vx, ty, r.value, grey ? p.sub : p.text, f, valW - 8);
      d.text(wx, ty, r.word, grey ? p.sub : (r.colour === "green" ? p.sub : p.text), grey || r.colour === "green" ? f : fb, wordW);
    });
  };
})();
