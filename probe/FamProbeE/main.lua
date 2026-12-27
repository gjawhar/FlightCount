-- FamProbeE: what can a widget read for the Wingman 4.1 flight screen? (build probe P7,
-- probe/FAMPROBE.md). One widget, "FamProbe E", full screen. Every check is pcall'd and
-- writes one line to results.txt in this folder: "P7 <id> YES|NO|ERR <detail>".
--   E1 model name           model.name()
--   E2 model picture        model.bitmap(), then lcd.loadBitmap + lcd.drawBitmap
--   E3 radio battery        system.getSource({category=CATEGORY_SYSTEM, member=MAIN_VOLTAGE})
--   E4 fuel sensor          the source picked in this widget's settings ("Fuel sensor"):
--                           value, unit (ml or ml/min); plus a scan of telemetry members
--   E5 timer                model.getTimer(0..3): value, direction, start, running, and
--                           whether value goes down between two reads 3 s apart; the
--                           timer source picked in settings, read the same way
--   E6 logical switch       the source picked in settings ("Logic switch"): state();
--                           plus getSource({category=CATEGORY_LOGIC_SWITCH, member=0..7})
--   E7 big digits           draws the timer as 7-segment digits with filled rectangles
-- Nothing is written anywhere but results.txt. Settings picks live only until the widget
-- is reloaded (no storage), so the probe never touches stored widget data.
local BASES = { "/scripts/FamProbeE/", "SCRIPTS:/FamProbeE/" }
local S = { base = nil, lines = 0 }

local function save(text)
  if S.lines > 400 then return end
  S.lines = S.lines + 1
  local bases = S.base and { S.base } or BASES
  for i = 1, #bases do
    local ok, f = pcall(io.open, bases[i] .. "results.txt", "a")
    if ok and f then
      f:write(os.time() .. " " .. text .. "\n")
      f:close()
      S.base = bases[i]
      return
    end
  end
end

local function str(v)
  if v == nil then return "nil" end
  local t = type(v)
  if t == "number" then
    if math.type and math.type(v) == "float" then return string.format("%.3f", v) end
    return tostring(v)
  end
  if t == "string" or t == "boolean" then return tostring(v) end
  return t
end

local function clean(s)
  return (tostring(s):gsub("[\r\n]", " "):sub(1, 160))
end

-- results shown on screen: id -> {verdict, detail}
local function say(w, id, verdict, detail)
  detail = clean(detail or "")
  local old = w.res[id]
  if old and old[1] == verdict and old[2] == detail then return end
  if not old then w.order[#w.order + 1] = id end
  w.res[id] = { verdict, detail }
  -- the file gets a line when a check first answers or its verdict changes; live values
  -- (battery, fuel, timer) keep updating on screen only
  if not old or old[1] ~= verdict then save("P7 " .. id .. " " .. verdict .. " " .. detail) end
end

local function try(w, id, fn)
  local ok, v, d = pcall(fn)
  if not ok then say(w, id, "ERR", v) return nil end
  if v == nil then return nil end
  say(w, id, v and "YES" or "NO", d)
  return v
end

local function call(obj, name)
  local f = obj and obj[name]
  if type(f) ~= "function" then return nil, "no " .. name end
  local ok, v = pcall(f, obj)
  if not ok then return nil, "error " .. clean(v) end
  return v
end

local function isSource(s) local t = type(s) return t == "userdata" or t == "table" end

local function srcInfo(s)
  if not isSource(s) then return "not a source (" .. type(s) .. ")" end
  local parts = {}
  for _, k in ipairs({ "name", "value", "stringValue", "unit", "decimals", "state", "category", "member" }) do
    local v, e = call(s, k)
    parts[#parts + 1] = k .. "=" .. (e and e or str(v))
  end
  return table.concat(parts, " ")
end

------------------------------------------------------------------------------- checks
local function checkModel(w)
  try(w, "E1-name", function()
    local n = model.name()
    return type(n) == "string" and n ~= "", "name=" .. str(n)
  end)
  try(w, "E2-picture-name", function()
    local b = model.bitmap()
    w.bmpName = b
    return type(b) == "string" and b ~= "", "bitmap=" .. str(b)
  end)
  try(w, "E2-picture-load", function()
    local b = w.bmpName
    if type(b) ~= "string" or b == "" then return false, "no picture name to load" end
    local tried = {}
    local cands = { b, "/bitmaps/models/" .. b, "BITMAPS:/models/" .. b, "/BITMAPS/models/" .. b }
    -- try every path: a bitmap object can come back empty (0x0) for a wrong path
    local good
    for _, p in ipairs(cands) do
      local ok, bmp = pcall(lcd.loadBitmap, p)
      local bw = ok and bmp and call(bmp, "width")
      local bh = ok and bmp and call(bmp, "height")
      tried[#tried + 1] = p .. (ok and (bmp and (" " .. str(bw) .. "x" .. str(bh)) or " nil") or " err")
      if ok and bmp and type(bw) == "number" and bw > 0 and not good then good = p; w.bmp, w.bmpPath = bmp, p end
    end
    return good ~= nil, (good and ("path=" .. good .. " ") or "") .. table.concat(tried, "; ")
  end)
end

local function checkBattery(w)
  try(w, "E3-battery", function()
    if not MAIN_VOLTAGE then return false, "MAIN_VOLTAGE constant missing" end
    local s = system.getSource({ category = CATEGORY_SYSTEM, member = MAIN_VOLTAGE })
    w.batt = s
    if not isSource(s) then return false, "getSource returned " .. type(s) end
    local v = s:value()
    return type(v) == "number" and v > 0, srcInfo(s)
  end)
end

local function unitName(u)
  if u == nil then return "nil" end
  if UNIT_MILLILITER and u == UNIT_MILLILITER then return "ml" end
  if UNIT_MILLILITER_PER_MINUTE and u == UNIT_MILLILITER_PER_MINUTE then return "ml/min" end
  return tostring(u)
end

local function checkFuelPicked(w)
  if not isSource(w.cfg.fuel) then say(w, "E4-fuel-picked", "WAIT", "pick Fuel sensor in settings") return end
  try(w, "E4-fuel-picked", function()
    local s = w.cfg.fuel
    local u = s:unit()
    local un = unitName(u)
    return un == "ml" or un == "ml/min", "unit=" .. un .. " " .. srcInfo(s)
  end)
end

-- 1.6.6 has no system.getSources (26.1+): scan members of the telemetry category instead
local function checkFuelScan(w)
  try(w, "E4-getSources", function()
    if type(system.getSources) ~= "function" then return false, "system.getSources missing (26.1+ only)" end
    local list = system.getSources(CATEGORY_TELEMETRY_SENSOR)
    return type(list) == "table", "count=" .. str(list and #list)
  end)
  try(w, "E4-fuel-scan", function()
    local found, seen = {}, 0
    for m = 0, 31 do
      local ok, s = pcall(system.getSource, { category = CATEGORY_TELEMETRY_SENSOR, member = m })
      if ok and isSource(s) then
        local n = call(s, "name")
        if n and n ~= "" and n ~= "---" then
          seen = seen + 1
          local un = unitName(call(s, "unit"))
          if un == "ml" or un == "ml/min" then found[#found + 1] = n .. "(" .. un .. ")" end
        end
      end
    end
    return #found > 0, "sensors=" .. seen .. " fuel=" .. (#found > 0 and table.concat(found, ",") or "none")
  end)
end

local function timerLine(t)
  local parts = {}
  for _, k in ipairs({ "name", "value", "stringValue", "direction", "start", "running", "persistent" }) do
    local v, e = call(t, k)
    parts[#parts + 1] = k .. "=" .. (e and e or str(v))
  end
  return table.concat(parts, " ")
end

local function checkTimers(w)
  for i = 0, 3 do
    try(w, "E5-timer" .. i, function()
      local t = model.getTimer(i)
      if t == nil then return false, "no timer " .. i end
      w.timers[i] = t
      return true, timerLine(t)
    end)
  end
  try(w, "E5-timer-source", function()
    local s = system.getSource({ category = CATEGORY_TIMER, member = 0 })
    return isSource(s), srcInfo(s)
  end)
end

-- value twice, 3 s apart: which way does each running timer go?
local function watchTimers(w, now)
  for i = 0, 3 do
    local t = w.timers[i]
    if t then
      local v = call(t, "value")
      local last = w.tlast[i]
      if type(v) == "number" and last and now - last.at >= 3 then
        local d = v - last.v
        local dir = d < 0 and "DOWN" or (d > 0 and "UP" or "still")
        if dir ~= "still" and w.tdir[i] ~= dir then
          w.tdir[i] = dir
          say(w, "E5-moves" .. i, "YES", "goes " .. dir .. " " .. str(last.v) .. "->" .. str(v) ..
            " direction()=" .. str((call(t, "direction"))) .. " start()=" .. str((call(t, "start"))))
        end
        w.tlast[i] = { v = v, at = now }
      elseif type(v) == "number" and not last then
        w.tlast[i] = { v = v, at = now }
      end
    end
  end
  if isSource(w.cfg.timer) then
    try(w, "E5-timer-picked", function() return true, srcInfo(w.cfg.timer) end)
  end
end

local function checkLogic(w)
  local seen = {}
  for m = 0, 7 do
    local ok, s = pcall(system.getSource, { category = CATEGORY_LOGIC_SWITCH, member = m })
    if ok and isSource(s) then
      local n, st = call(s, "name"), call(s, "state")
      seen[#seen + 1] = "L" .. (m + 1) .. "=" .. str(n) .. ":" .. str(st)
    end
  end
  try(w, "E6-logic-scan", function() return #seen > 0, table.concat(seen, " ") end)
  if isSource(w.cfg.ls) then
    local st = call(w.cfg.ls, "state")
    if w.lsLast ~= nil and st ~= w.lsLast then
      w.lsFlips = (w.lsFlips or 0) + 1
      if w.lsFlips <= 6 then save("P7 E6-flip " .. str(w.lsLast) .. "->" .. str(st)) end
    end
    w.lsLast = st
    try(w, "E6-logic-picked", function()
      return type(st) == "boolean", srcInfo(w.cfg.ls) .. " flips=" .. (w.lsFlips or 0)
    end)
  else
    say(w, "E6-logic-picked", "WAIT", "pick Logic switch in settings, then flip it")
  end
end

------------------------------------------------------------------------------- drawing
-- 7-segment digit from filled rectangles (risk 3: big digits from rectangles)
local SEG = { [0] = "abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg" }
local function digit(x, y, h, n)
  local wd, t = h // 2, math.max(2, h // 10)
  local s = SEG[n] or ""
  local hh = h // 2
  if s:find("a", 1, true) then lcd.drawFilledRectangle(x, y, wd, t) end
  if s:find("b", 1, true) then lcd.drawFilledRectangle(x + wd - t, y, t, hh) end
  if s:find("c", 1, true) then lcd.drawFilledRectangle(x + wd - t, y + hh, t, hh) end
  if s:find("d", 1, true) then lcd.drawFilledRectangle(x, y + h - t, wd, t) end
  if s:find("e", 1, true) then lcd.drawFilledRectangle(x, y + hh, t, hh) end
  if s:find("f", 1, true) then lcd.drawFilledRectangle(x, y, t, hh) end
  if s:find("g", 1, true) then lcd.drawFilledRectangle(x, y + hh - t // 2, wd, t) end
  return wd
end

local function bigTime(x, y, h, secs)
  secs = math.floor(math.abs(secs or 0))
  local m, s = secs // 60 % 100, secs % 60
  local gap = h // 8
  local ds = { m // 10, m % 10, -1, s // 10, s % 10 }
  for _, d in ipairs(ds) do
    if d < 0 then
      local t = math.max(2, h // 10)
      lcd.drawFilledRectangle(x, y + h // 3, t, t)
      lcd.drawFilledRectangle(x, y + 2 * h // 3, t, t)
      x = x + t + gap
    else
      x = x + digit(x, y, h, d) + gap
    end
  end
end

local function paint(w)
  if not w then return end
  local W, H = lcd.getWindowSize()
  lcd.color(lcd.RGB(255, 255, 255))
  pcall(lcd.font, FONT_S)
  local _, lh = lcd.getTextSize("Ag")
  lh = (lh or 16) + 1
  lcd.drawText(4, 2, "FamProbe E (P7)  results.txt in " .. tostring(S.base))
  local y = 2 + lh
  for _, id in ipairs(w.order) do
    local r = w.res[id]
    if y + lh > H - 4 then break end
    lcd.drawText(4, y, id .. " " .. r[1] .. " " .. r[2]:sub(1, 70))
    y = y + lh
  end
  if w.bmp then pcall(lcd.drawBitmap, W - 164, H - 104, w.bmp, 160, 100) end
  local t = w.timers[0]
  local v = t and call(t, "value")
  if type(v) == "number" and W >= 400 then bigTime(W - 340, H - 210, 96, v) end
end

------------------------------------------------------------------------------- widget
local function create()
  save("---- FamProbeE run " .. tostring(system.getVersion and (system.getVersion() or {}).version))
  local w = { res = {}, order = {}, timers = {}, tlast = {}, tdir = {}, cfg = {}, at = 0, phase = 0 }
  pcall(function()
    local v = system.getVersion()
    say(w, "E0-version", "YES", "ethos=" .. str(v.version) .. " board=" .. str(v.board))
  end)
  return w
end

local function wakeup(w)
  if not w then return end
  local now = os.time()
  if w.phase == 0 then checkModel(w); w.phase = 1
  elseif w.phase == 1 then checkBattery(w); w.phase = 2
  elseif w.phase == 2 then checkFuelScan(w); w.phase = 3
  elseif w.phase == 3 then checkTimers(w); w.phase = 4
  elseif now >= w.at then
    w.at = now + 1
    checkBattery(w); checkFuelPicked(w); watchTimers(w, now); checkLogic(w)
  else
    return
  end
  lcd.invalidate()
end

local function configure(w)
  local line = form.addLine("Fuel sensor")
  form.addSourceField(line, nil, function() return w.cfg.fuel end, function(v) w.cfg.fuel = v end)
  line = form.addLine("Timer")
  form.addSourceField(line, nil, function() return w.cfg.timer end, function(v) w.cfg.timer = v end)
  line = form.addLine("Logic switch")
  form.addSourceField(line, nil, function() return w.cfg.ls end, function(v) w.cfg.ls = v end)
end

local function guard(fn)
  return function(...)
    local ok, e = pcall(fn, ...)
    if not ok then save("P7 LUA-ERROR " .. clean(e)) end
    return ok and e or nil
  end
end

local function init()
  system.registerWidget({ key = "fmprbe", name = "FamProbe E",
    create = guard(create), wakeup = guard(wakeup), paint = guard(paint),
    configure = guard(configure) })
end

return { init = init }
