-- QA: what the firmware sees for the sticks and the first channels, moved from inside Lua too
local function v(cat, m)
  local ok, s = pcall(system.getSource, { category = cat, member = m })
  if not ok or not s then return "nil" end
  local ok2, x = pcall(s.value, s)
  return ok2 and tostring(x) or "err"
end
local function dump(tag)
  print(string.format("QA %s analog0=%s analog1=%s analog2=%s ch1=%s ch2=%s ch3=%s", tag, v(CATEGORY_ANALOG, 0),
    v(CATEGORY_ANALOG, 1), v(CATEGORY_ANALOG, 2), v(CATEGORY_CHANNEL, 0), v(CATEGORY_CHANNEL, 1), v(CATEGORY_CHANNEL, 2)))
end
dump("centred")
print("QA setAnalog", pcall(simulator.setAnalog, 0, 100), pcall(simulator.setAnalog, 2, 100))
pcall(simulator.sleep, 1000)
dump("after Lua setAnalog +100")
pcall(simulator.setAnalog, 0, 0); pcall(simulator.setAnalog, 2, 0)
