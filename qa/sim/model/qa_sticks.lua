-- QA: the sticks and first channels as the firmware sees them, sticks moved from Lua.
-- Leaves all four sticks at +100 so the host can read the channel outputs next.
local function v(cat, m)
  local ok, s = pcall(system.getSource, { category = cat, member = m })
  if not ok or not s then return "nil" end
  local ok2, x = pcall(s.value, s)
  return ok2 and tostring(x) or "err"
end
local function dump(tag)
  print(string.format("QA %s analog0=%s analog1=%s analog2=%s analog3=%s ch1=%s ch2=%s ch3=%s ch4=%s", tag,
    v(CATEGORY_ANALOG, 0), v(CATEGORY_ANALOG, 1), v(CATEGORY_ANALOG, 2), v(CATEGORY_ANALOG, 3),
    v(CATEGORY_CHANNEL, 0), v(CATEGORY_CHANNEL, 1), v(CATEGORY_CHANNEL, 2), v(CATEGORY_CHANNEL, 3)))
end
dump("centred")
for i = 0, 3 do simulator.setAnalog(i, 100) end
simulator.sleep(1)          -- seconds
dump("sticks +100")
