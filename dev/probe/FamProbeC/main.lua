-- FamProbeC: answers build's probe P5 (probe/FAMPROBE.md): can a button on a widget's
-- settings page open a screen of the widget (the planned "Compare planes" screen, W-24)?
-- Four ways are tried; each logs a VERDICT to results.txt in this folder and on screen.
-- Every step is pcall'd, so a missing API is a result, never a crash.
local BASES = { "/scripts/FamProbeC/", "SCRIPTS:/FamProbeC/" }
local S = { base = nil, lines = {}, started = false }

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

local function say(id, verdict, detail)
  local line = id .. " " .. verdict .. (detail and (" " .. tostring(detail)) or "")
  S.lines[#S.lines + 1] = line
  if #S.lines > 12 then table.remove(S.lines, 1) end
  save(os.time() .. " " .. line)
end

local function create()
  return { compare = false, flagAt = nil, configured = 0 }
end

local function apis()
  local parts = {}
  local function has(name, t, k) parts[#parts + 1] = name .. "=" .. type(t and t[k]) end
  has("form.openDialog", form, "openDialog")
  has("form.clear", form, "clear")
  has("form.invalidate", form, "invalidate")
  has("system.exit", system, "exit")
  has("lcd.invalidate", lcd, "invalidate")
  return table.concat(parts, " ")
end

local buildPage   -- forward

-- C2: draw a pretend Compare page inside the settings page itself.
local function comparePage(widget)
  form.clear()
  local ln = form.addLine("Compare planes (probe)")
  local rows = { { "Plane", "Cyl1 max", "FT RPM" }, { "SKYWING 88", "352", "6,850" }, { "CARF EXTRA 330", "348", "6,790" } }
  for i = 1, #rows do
    ln = form.addLine(rows[i][1])
    form.addStaticText(ln, nil, rows[i][2] .. "    " .. rows[i][3])
  end
  ln = form.addLine("")
  form.addTextButton(ln, nil, "Back", function()
    local ok, err = pcall(function() form.clear(); buildPage(widget) end)
    say("P5b", ok and "BACK_OK" or "BACK_ERROR", err)
    return true
  end)
end

function buildPage(widget)
  local ln = form.addLine("P5a: flag, then close settings")
  form.addTextButton(ln, nil, "Set flag", function()
    widget.flagAt = os.time()
    say("P5a", "FLAG_SET", "now close settings; the widget should show COMPARE SCREEN")
    return true
  end)

  ln = form.addLine("P5b: page inside settings")
  form.addTextButton(ln, nil, "Open page", function()
    local ok, err = pcall(comparePage, widget)
    say("P5b", ok and "PAGE_BUILT" or "PAGE_ERROR", err or "did a 3-row table and a Back button appear?")
    return true
  end)

  ln = form.addLine("P5c: close settings by code")
  form.addTextButton(ln, nil, "Close", function()
    widget.flagAt = os.time()
    local ok, err = pcall(function() return system.exit() end)
    say("P5c", ok and "EXIT_CALLED" or "EXIT_ERROR", err or "did settings close by themselves?")
    return true
  end)

  ln = form.addLine("P5d: dialog")
  form.addTextButton(ln, nil, "Dialog", function()
    local ok, err = pcall(function()
      return form.openDialog({
        title = "Compare planes (probe)",
        message = "SKYWING 88  Cyl1 352  FT 6,850\nCARF EXTRA 330  Cyl1 348  FT 6,790",
        buttons = { { label = "OK", action = function() return true end } },
        options = TEXT_LEFT,
      })
    end)
    say("P5d", ok and "DIALOG_CALLED" or "DIALOG_ERROR", err or "did a dialog with two rows appear?")
    return true
  end)
end

local function configure(widget)
  widget.configured = (widget.configured or 0) + 1
  say("P5", "INFO", "configure #" .. widget.configured .. " " .. apis())
  local ok, err = pcall(buildPage, widget)
  if not ok then say("P5", "BUILD_ERROR", err) end
end

local function wakeup(widget)
  if not widget then return end
  if not S.started then
    S.started = true
    save("---- FamProbeC run " .. os.time())
    say("P5", "READY", "open this widget's settings and try the four buttons")
  end
  if widget.flagAt and not widget.compare then
    widget.compare = true
    say("P5a", "FLAG_SEEN", "widget saw the flag " .. (os.time() - widget.flagAt) .. " s after it was set")
    pcall(lcd.invalidate)
  end
end

local function event(widget, category, value, x, y)
  if not widget or not widget.compare then return false end
  local back = (value == KEY_RTN_BREAK) or (value == KEY_ENTER_BREAK) or (category == EVT_TOUCH and value == TOUCH_END)
  if back then
    widget.compare, widget.flagAt = false, nil
    say("P5e", "BACK_OK", "category=" .. tostring(category) .. " value=" .. tostring(value))
    pcall(lcd.invalidate)
    return true
  end
  return false
end

local function paint(widget)
  if not widget then return end
  local w, h = lcd.getWindowSize()
  lcd.color(lcd.RGB(255, 255, 255))
  pcall(lcd.font, FONT_S)
  if widget.compare then
    lcd.drawText(4, 4, "COMPARE SCREEN (probe P5a)  -  tap, RTN or ENTER goes back")
    lcd.drawText(4, 30, "SKYWING 88       Cyl1 352   FT 6,850")
    lcd.drawText(4, 54, "CARF EXTRA 330   Cyl1 348   FT 6,790")
    return
  end
  local y = 2
  lcd.drawText(4, y, "FamProbe C (build probe P5)  " .. tostring(w) .. "x" .. tostring(h))
  for i = 1, #S.lines do
    y = y + 20
    lcd.drawText(4, y, string.sub(S.lines[i], 1, 90))
  end
end

local function init()
  system.registerWidget({ key = "fmprbc", name = "FamProbe C", create = create, wakeup = wakeup,
    paint = paint, event = event, configure = configure })
end

return { init = init }
