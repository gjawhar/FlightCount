-- FamProbeD: how many Lua instructions may one wakeup (and one paint) use on this radio
-- before Ethos stops the script? (build probe P6, probe/FAMPROBE.md)
-- Two widgets: "FamProbe D wakeup" and "FamProbe D paint". Each burns a growing number of
-- VM instructions, one step every 2 s, and writes "start N" before and "ok N" after each
-- step to results.txt. The last "start" without its "ok" is the limit for that callback.
-- Use one widget at a time: when Ethos stops the script, both widgets stop.
local BASES = { "/scripts/FamProbeD/", "SCRIPTS:/FamProbeD/" }
local STEPS = { 5000, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000, 150000, 200000 }
local S = { base = nil }

local function save(text)
  local bases = S.base and { S.base } or BASES
  for i = 1, #bases do
    local ok, f = pcall(io.open, bases[i] .. "results.txt", "a")
    if ok and f then
      f:write(text .. "\n")
      f:close()
      S.base = bases[i]
      return
    end
  end
end

-- 2 VM instructions per turn of the loop (measured under Lua 5.4 with a count hook)
local function burn(n)
  local x = 0
  for i = 1, n // 2 do x = x + i end
  return x
end

local function newState(which)
  return { which = which, step = 0, nextAt = 0, last = "waiting", done = false }
end

-- Runs one step if it is time; returns true when something was burned.
local function tick(w)
  if not w or w.done then return false end
  local now = os.clock and os.clock() or os.time()
  if w.inflight then
    -- the previous call never reached "ok": Ethos stopped that step. Report and stop.
    local prev = STEPS[w.step] or 0     -- the last step that returned
    w.done, w.last = true, "LIMIT between " .. prev .. " and " .. w.inflight
    w.inflight = nil
    save(os.time() .. " P6 " .. w.which .. " " .. w.last)
    return false
  end
  if now < w.nextAt then return false end
  local n = STEPS[w.step + 1]
  if not n then
    w.done, w.last = true, "all steps passed (limit above " .. STEPS[#STEPS] .. ")"
    save(os.time() .. " P6 " .. w.which .. " DONE " .. w.last)
    return false
  end
  w.inflight = n            -- cleared only if the burn returns
  save(os.time() .. " P6 " .. w.which .. " start " .. n)
  burn(n)
  w.inflight, w.step = nil, w.step + 1
  save(os.time() .. " P6 " .. w.which .. " ok " .. n)
  w.last, w.nextAt = "ok " .. n, now + 2
  return true
end

local function show(w, title)
  lcd.color(lcd.RGB(255, 255, 255))
  pcall(lcd.font, FONT_S)
  lcd.drawText(4, 4, title)
  lcd.drawText(4, 28, w and w.last or "?")
  lcd.drawText(4, 52, "results.txt in " .. tostring(S.base))
end

local function init()
  save("---- FamProbeD run " .. os.time())
  system.registerWidget({ key = "fmprbdw", name = "FamProbe D wakeup",
    create = function() return newState("wakeup") end,
    wakeup = function(w) if tick(w) then lcd.invalidate() end end,
    paint = function(w) show(w, "FamProbe D: wakeup limit (P6)") end })
  system.registerWidget({ key = "fmprbdp", name = "FamProbe D paint",
    create = function() return newState("paint") end,
    wakeup = function(w) if w and not w.done then lcd.invalidate() end end,
    paint = function(w) tick(w); show(w, "FamProbe D: paint limit (P6)") end })
end

return { init = init }
