-- QA macro for Flight Count (4.0.0 on) on the FrSky WASM simulator (real Ethos firmware).
-- Loads the INSTALLED scripts/FlightCount4 modules the way its main.lua does (app.lua,
-- then each core module given the app table), binds the loaded model, counts one flight
-- through the real counting rule with a stand-in switch, and reads the result back from
-- the card. Prints "QA fc ..." lines (getLog). Every step is pcall'd.
local function say(...) print("QA fc " .. table.concat({ ... }, " ")) end
local function try(name, fn)
  local ok, err = pcall(fn)
  if ok then say(name, "ok", tostring(err or "")) else say(name, "ERROR", tostring(err)) end
  return ok
end
local DIR = "/scripts/FlightCount4/"
local M
try("load", function()
  local app = assert(loadfile(DIR .. "app.lua"))()
  M = { app = app }
  for _, f in ipairs(app.core) do assert(loadfile(DIR .. f))()(M) end
  return string.format("id=%s version=%s modules=%d widget=%s", app.id, app.version, #app.core, tostring(M.widget ~= nil))
end)
if not M or not M.core then return end
local core = M.core
local SW = { on = false }
local function lifetime() local v = core.view(os.time()) return v.lifetime end
try("core", function()
  core.init()
  -- 4.0.1 reads the log one 2 KB step per service call (one per wakeup on the radio)
  local steps = 0
  repeat core.service(); steps = steps + 1 until (core.ready() and not core.S.job) or steps >= 400
  return string.format("key=%s ready=%s lifetime=%s error=%s dir=%s steps=%d", tostring(core.S.key),
    tostring(core.ready()), tostring(lifetime()), tostring(core.error()), tostring(core.S.dir), steps)
end)
try("count", function()
  local before = lifetime()
  local c = core.cfg()
  c.switch, c.delay, c.onePerCycle = { state = function() return SW.on end }, 0, false
  SW.on = false; core.poll(os.time())
  SW.on = true; core.poll(os.time()); core.poll(os.time())
  SW.on = false; core.poll(os.time())
  local after = lifetime()
  local f = io.open(DIR:gsub("FlightCount4/$", "FlightCountData/") .. core.S.key .. ".csv", "r")
  local text = f and f:read(4096) or ""
  if f then f:close() end
  local rows = 0
  for _ in text:gmatch(",f,1,") do rows = rows + 1 end
  if after ~= (before or 0) + 1 then error("lifetime " .. tostring(before) .. " -> " .. tostring(after)) end
  return string.format("lifetime %s -> %s, f rows on card %d", tostring(before), tostring(after), rows)
end)
try("diag", function()
  local f = io.open("/scripts/FlightCountData/diag.csv", "r")
  if not f then return "no diag.csv" end
  local s = f:read(8192) or ""
  f:close()
  local n = 0
  for _ in s:gmatch(",Flight Count %d+%.%d+%.%d+") do n = n + 1 end
  return "rows naming Flight Count <version>: " .. n
end)
