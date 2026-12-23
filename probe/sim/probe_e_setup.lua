-- Simulator-only macro for probe P7 (FamProbeE): gives the fresh simulator model a
-- count-down timer, one logical switch and a picture, so the probe has something to read.
-- Never shipped, never run on a radio. Prints "P7 setup ..." lines (getLog).
local function say(...) print("P7 setup " .. table.concat({ ... }, " ")) end
local ok, e = pcall(function()
  local t = model.createTimer()
  pcall(function() t:name("Flight") end)
  pcall(function() t:start(300) end)
  pcall(function() t:direction(-1) end)
  local on = system.getSource({ category = CATEGORY_ALWAYS_ON, member = 0 })
  if on then pcall(function() t:startCondition(on) end) end
  say("timer", tostring(t ~= nil))
end)
if not ok then say("timer ERROR", tostring(e)) end
ok, e = pcall(function()
  local l = model.createLogicSwitch()
  pcall(function() l:name("Probe") end)
  say("logic", tostring(l ~= nil))
end)
if not ok then say("logic ERROR", tostring(e)) end
ok, e = pcall(function()
  model.bitmap("probe.png")
  say("bitmap", tostring(model.bitmap()))
end)
if not ok then say("bitmap ERROR", tostring(e)) end
