(function () {
  var E = window.EthosDS, D = window.DASH, ST = D.ST, C = D.C, root = document.getElementById("app");
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function section(id, title, intro) { var s = el("section", "sec"); s.id = id; s.appendChild(el("h2", null, title));
    intro.split("\n").forEach(function (t) { s.appendChild(el("p", "intro", t)); }); root.appendChild(s); return s; }
  function row(s) { var r = el("div", "row"); s.appendChild(r); return r; }
  function shot(r, cap, w, h, fn, th) { var f = el("figure", "cell"); f.appendChild(el("figcaption", null, cap));
    var b = el("div", "screen " + th); f.appendChild(b); r.appendChild(f); E.mount(b, w, h, fn, th); }
  var states = [["safe", "Safe: both off"], ["power", "Power on"], ["hot", "Ignition on, engine running"], ["tune", "TUNE flight mode"], ["unset", "Switches not set"]];
  function strip(s, w, h, draw, which, th) { var r = row(s); (which || states).forEach(function (st) { shot(r, st[1], w, h, function (d, w, h) { draw(d, w, h, ST[st[0]]); }, th || "dark"); }); }

  var s1 = section("c1", "1. Two lights and a timer (half screen)",
    "Drops into one half of the 2-slot layout in your photo, beside the plane picture. Replaces the two separate widgets: Power and Ignition stacked as wide bars, the timer underneath, the flight mode as a small badge. A bar is red when that circuit is live and green when it's off.");
  strip(s1, 388, 294, C.half);

  var s2 = section("c2", "2. Status strip (full width, top or bottom half)",
    "Three equal tiles across the screen in a thin slot, so the other half stays free for the picture, telemetry or Wingman.");
  strip(s2, 784, 132, C.strip, states.slice(0, 3));

  var s3 = section("c3", "3. One answer first (half screen)",
    "The big block answers one question: is this plane safe to walk up to? SAFE (green), POWER ON (amber) or IGNITION ON (red). The two small chips show each switch, and the timer is underneath. You can read it from across the pits.");
  strip(s3, 388, 294, C.verdict);

  var s4 = section("c4", "4. Cockpit (whole screen)",
    "A full page that becomes the plane's home. The colour band across the top is the same answer as idea 3. Big timer on the left, the two switches on the right, and along the bottom the batteries and RPM from telemetry. In TUNE mode the big number switches to live RPM, with the peak, for setting the needles; the timer drops to a small line. Ethos fonts stop at 49 px, so the giant digits are drawn from plain rectangles, like a 7-segment display: cheap to paint and readable at arm's length.");
  strip(s4, 800, 480, C.cockpit, states.slice(0, 4));
  var s4b = section("c4b", "4b. Cockpit in the standard slot, and in day theme", "Same idea at 784x294 (no telemetry row) and in the radio's light theme.");
  strip(s4b, 784, 294, C.cockpit, [states[0], states[2], states[3]]);
  strip(s4b, 800, 480, C.cockpit, [states[1], states[3]], "light");

  var s5 = section("more", "More ideas to pick from",
    "Spoken and haptic: say \"Ignition on\" / \"Ignition off\" when the switch moves, and vibrate if ignition goes on while throttle isn't at idle.\nMismatch warning: if the remote switch reports back over telemetry (for example ignition battery voltage at the engine, or an RPM reading), show IGNITION ? in amber when the switch says off but the engine still reads live.\nStart checklist: a short pre-start list on the full page (fuel, choke, throttle cut) that ticks off from the switches themselves.\nOne widget per plane: settings pick which switch is Power, which is Ignition, which timer and which flight mode name means TUNE, so the same widget works on every plane.\nWingman link: the Wingman widget already has a kill switch and live screen. The dashboard could become Wingman's \"before the flight\" face and hand over to the report after landing. Or it stays a small app of its own.");
})();
