(function () {
  var E = window.EthosDS, X = window.FLIGHT, S = X.S, ST = X.ST, root = document.getElementById("app");
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function section(id, title, intro) { var s = el("section", "sec"); s.id = id; s.appendChild(el("h2", null, title));
    intro.split("\n").forEach(function (t) { s.appendChild(el("p", "intro", t)); }); root.appendChild(s); return s; }
  function row(s) { var r = el("div", "row"); s.appendChild(r); return r; }
  function shot(r, cap, w, h, fn, th) { var f = el("figure", "cell"); f.appendChild(el("figcaption", null, cap));
    var b = el("div", "screen " + th); f.appendChild(b); r.appendChild(f); E.mount(b, w, h, fn, th); }
  function set(s, list, w, h, th) { var r = row(s); list.forEach(function (x) { shot(r, x[1], w, h, function (d, w, h) { if (th === "light") { for (var k in X.DAY) d.p[k] = X.DAY[k]; d.rect(0, 0, w, h, d.p.bg); } S[x[2]](d, w, h, ST[x[0]]); }, th || "dark"); }); }

  var s1 = section("start", "1. Start: is it safe, is it live",
    "The plane's name and picture (from the Ethos model settings) so you know the right model is loaded, shown only in this phase. Both switches big, green means live, as on your planes. When both are green, \"Ready to start\". Along the bottom: the plane battery (one battery feeds receiver and ignition) and the radio battery.");
  set(s1, [["off", "Both off", "start"], ["power", "Airplane on, ignition off", "start"], ["ready", "Both live: ready to start", "start"]], 800, 480);
  set(s1, [["off", "Standard 784x294, both off", "start"], ["ready", "Standard, ready", "start"]], 784, 294);

  var s2 = section("warm", "2. Warm-up: RPM and cylinder temps",
    "Moves here on its own once the engine is running. Big live RPM, both cylinder temps with a bar up to the limit (the red tick), and the switch chips still visible at the bottom. The temps stay grey while cold.");
  set(s2, [["cold", "Just started, still cold", "warm"], ["warm", "Warm, ready to fly", "warm"]], 800, 480);
  set(s2, [["warm", "Standard 784x294", "warm"]], 784, 294);

  var s3 = section("flight", "3. In flight: the timer, green, yellow, red",
    "Moves here at takeoff, which Wingman already detects. The whole timer block changes colour: green \"Time left\", yellow \"Land soon\" near the end, red \"Over time\" when the time is up (it then counts the minutes over). You set the yellow and red points. Temps, RPM and the plane battery stay small along the bottom.");
  set(s3, [["green", "Plenty of time", "flight"], ["yellow", "Near the end", "flight"], ["red", "Time up, counting over", "flight"]], 800, 480);
  set(s3, [["green", "Standard 784x294", "flight"], ["yellow", "Standard, near the end", "flight"]], 784, 294);
  set(s3, [["green", "Day theme", "flight"], ["ready", "Day theme, start", "start"]], 800, 480, "light");

  var s3m = section("modes", "3c. Tuning modes in flight (trim, expo, rates)",
    "When one of your tuning logical switches is on, its text shows as a blue badge in the corner of the timer block: there all flight, readable, but not huge. In settings, each mode is a pair: the logical switch and the text to show (for example \"Expo tuning\", \"Trim\", \"Rates\"). The tuning itself is its own project; this screen only shows which mode is on.");
  set(s3m, [["gExpo", "Expo tuning on", "flight"], ["yTrim", "Trim mode, near the end", "flight"], ["fRates", "Rates, with fuel instead of timer", "flight"]], 800, 480);
  set(s3m, [["gExpo", "Standard 784x294", "flight"]], 784, 294);

  var s3f = section("fuel", "3b. In flight with fuel flow instead of the timer",
    "Your choice per plane in settings: the big block shows the timer or the fuel left from a fuel flow sensor. Same green, yellow and red, at levels you set. Settings rows (Ethos form): \"Flight screen shows: Timer / Fuel\", \"Yellow at\" and \"Red at\" (minutes left for the timer, ml left for fuel). The line under the number gives the flow rate and roughly how long the fuel lasts at that rate.");
  set(s3f, [["fuelG", "Fuel, plenty", "flight"], ["fuelY", "Fuel, yellow level", "flight"], ["fuelR", "Fuel, red level", "flight"]], 800, 480);
  set(s3f, [["fuelG", "Standard 784x294", "flight"], ["fuelR", "Standard, red", "flight"]], 784, 294);

  var s5 = section("states", "3d. Other states (agreed 23 Dec)",
    "No timer or fuel chosen: the block shows the flight time, no colours. Two tuning modes on: the first one's text plus \"+1\" (up to 3 modes in settings). Fuel sensor silent: grey dashes and \"No fuel data\". Plane battery below your voltage warning: its tile turns yellow.");
  set(s5, [["noTimer", "No timer or fuel set", "flight"], ["twoModes", "Two tuning modes on", "flight"], ["noFuel", "Fuel sensor silent", "flight"]], 800, 480);
  set(s5, [["lowBatt", "Plane battery low", "start"], ["noFuel", "Day theme, fuel sensor silent", "flight"]], 800, 480);
  set(s5, [["lowBatt", "Day theme, battery low", "start"], ["noTimer", "Day theme, no timer", "flight"]], 800, 480, "light");

  var s4 = section("report", "4. Landed: the flight report",
    "After the ignition kill the screen becomes today's Wingman report (unchanged), with the phase strip on top so you can see where you are.");
  set(s4, [["report", "Report after landing", "report"]], 800, 480);

  section("rules", "How it moves on its own (agreed 23 Dec)",
    "Start: until the engine starts with the ignition live.\nWarm-up: engine running on the ground, until the flight counter's trigger turns on.\nFlight: from the trigger until the flight report is written.\nReport: until the ignition goes live again, then back to Start for the next flight.\nTap the phase strip to look at another phase; it goes back to the live phase after 10 seconds.\nThis replaces today's Live screen and the live switch.\nDefault colour points: timer yellow at 1:00 left, red at 0:00; fuel yellow at 30% of the tank, red at 15%. All set per plane.\nTimer digits: Rounded. Style: Flat, night and the new day mode.");
})();
