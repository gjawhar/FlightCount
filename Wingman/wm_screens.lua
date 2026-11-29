-- Wingman screens: the Report, the Detail, the Live view, the home-screen
-- result mark, and the input handling for all of them (wheel, Enter, Return,
-- touch). Layouts follow mockup/wingman_mockup.html at 784 x 294.
-- Per-widget view state lives in the widget table (view, sel, detailKey ...);
-- the data behind every view comes from wm_host and is shared.

local core, draw, wm, H = ...
local scr = {}

local ROW_H, ROW_TOP, ROWS_X = 23, 29, 182
local COL = { label = 188, value = 400, usual = 500, status = 614 }
local BACK = { x = 18, y = 250, w = 120, h = 28 }
local NEXT_BTN = { x = 532, y = 254, w = 120, h = 28 }
local DBACK = { x = 664, y = 254, w = 104, h = 28 }

local function colour(p, name)
  if name == "green" then return p.acc end
  if name == "yellow" then return p.warn end
  if name == "red" then return p.bad end
  return p.sub
end

local function square(x, y, c)
  lcd.color(c)
  lcd.drawFilledRectangle(math.floor(x), math.floor(y), 11, 11)
end

local function button(b, text, p, selected)
  if selected then
    draw.round(b.x, b.y, b.w, b.h, 6, p.acc)
    draw.textCenter(b.x + b.w / 2, b.y + 5, text, p.accInk, "sb")
  else
    lcd.color(p.grid)
    lcd.drawRectangle(b.x, b.y, b.w, b.h)
    draw.textCenter(b.x + b.w / 2, b.y + 5, text, p.text, "s")
  end
end

local function inside(b, x, y) return x >= b.x and x < b.x + b.w and y >= b.y and y < b.y + b.h end

local function clockText(ts)
  ts = math.floor(ts or 0)
  local h = tonumber(os.date("%H", ts))
  local m = os.date("%M", ts)
  local suffix = h >= 12 and "PM" or "AM"
  h = h % 12
  if h == 0 then h = 12 end
  return h .. ":" .. m .. " " .. suffix
end

local function minutes(sec)
  sec = math.floor((sec or 0) + 0.5)
  return string.format("%d:%02d", math.floor(sec / 60), sec % 60)
end

-- ---------------------------------------------------------------- home mark

-- The home screen's Flight report button, right edge at xr: the result mark (square
-- and words) with "Flight report" beside it, in one rounded button. Enter or a tap
-- opens the Report; the button carries a 2 px accent frame while the widget has
-- focus, so it is clear Enter will work (Gihad, 2026-11-23: the bare mark did not
-- read as something you could press). Returns the rect for touch, or nil.
local BTN_H = 30
function scr.drawReportButton(xr, y, p, focused)
  local mk = wm.mark()
  if not mk then return nil end
  local label = "Flight report"
  local mw, mh = draw.measure("sb", mk.text)
  local lw = draw.measure("s", label)
  local w = 12 + 11 + 6 + mw + 14 + lw + 12
  local b = { x = math.floor(xr - w), y = y, w = w, h = BTN_H }
  if focused then
    draw.round(b.x, b.y, b.w, b.h, 6, p.acc)
    draw.round(b.x + 2, b.y + 2, b.w - 4, b.h - 4, 4, p.tile)
  else
    draw.round(b.x, b.y, b.w, b.h, 6, p.tile)
  end
  local ty = b.y + math.floor((BTN_H - mh) / 2)
  local x = b.x + 12
  square(x, ty + 4, colour(p, mk.colour))
  draw.text(x + 17, ty, mk.text, p.text, "sb")
  draw.text(x + 17 + mw + 14, ty, label, focused and p.acc or p.sub, "s")
  return b
end

-- ---------------------------------------------------------------- home: last flight

-- With the assistant on, the home page's right half shows the last Wingman flight
-- instead of the flights-per-month bars (Gihad, 2026-11-28: "the bar graphs don't add
-- that much value"). The same rows as the Report, shorter wording, no selection.
-- Two caches: the strings are made in wakeup (scr.preparePanel, once per report and
-- day); the layout is measured in the first paint that needs it (once per strings and
-- slot size). A warm paint only draws cached strings: no format, fit or measure.

local function shortLabel(l)
  l = string.gsub(l, "^Cylinder (%d) max temp$", "Cyl %1 max temp")
  l = string.gsub(l, "^Cylinder max temp$", "Cyl max temp")
  l = string.gsub(l, "^Cylinder spread$", "Cyl spread")
  l = string.gsub(l, "^Ground run%-up RPM$", "Run-up RPM")
  l = string.gsub(l, "^Full%-throttle RPM$", "Full-thr RPM")
  return l
end

local function shortWord(w)
  w = string.gsub(w, "^Learning (%d+) of (%d+)$", "Learning %1/%2")
  return w
end

local prep, layout = nil, nil

-- Wakeup: the panel's strings for the current report. Returns them, or nil (no flight).
function scr.preparePanel()
  local rep = wm.report()
  if not rep then prep = nil return nil end
  local today = os.date("%Y-%m-%d", os.time())
  if prep and prep.rep == rep and prep.today == today then return prep end
  local ts = rep.ts and math.floor(rep.ts) or nil
  local when = ""
  if ts then
    local d = os.date("%Y-%m-%d", ts)
    if d == today then when = "Today "
    else when = tonumber(string.sub(d, 6, 7)) .. "/" .. tonumber(string.sub(d, 9, 10)) .. " " end
    when = when .. clockText(ts)
  end
  if rep.dur and rep.dur > 0 then when = when .. " - " .. minutes(rep.dur) end
  if not rep.complete then when = when .. " - incomplete" end
  local rows = {}
  for i, r in ipairs(rep.rows) do
    rows[i] = { label = shortLabel(r.label), value = r.value, usual = r.usual, word = shortWord(r.word), colour = r.colour }
  end
  prep = { rep = rep, today = today, title = "LAST FLIGHT" .. (rep.number and (" " .. tostring(rep.number)) or ""),
           when = when, rows = rows }
  return prep
end

-- Paint: column positions and row pitch for these strings in a w x h slot.
local function buildLayout(pr, w, h)
  local L = { prep = pr, w = w, h = h, rows = {} }
  local _, xsH = draw.measure("xs", "0")
  local _, sH = draw.measure("s", "0")
  L.headH = xsH
  L.top = xsH * 2 + 7
  local n = #pr.rows
  local avail = h - L.top
  -- the Report's font when every row fits, else the small one
  L.font = (n == 0 or n * (sH + 1) <= avail) and "s" or "xs"
  local fh = (L.font == "s") and sH or xsH
  L.rowH = (n > 0) and math.max(fh + 1, math.min(fh + 6, math.floor(avail / n))) or fh + 6
  L.sqOff = math.floor((fh - 11) / 2)
  local lw, vw, uw = 0, draw.measure("xs", "Flight"), draw.measure("xs", "Usual")
  for _, r in ipairs(pr.rows) do
    lw = math.max(lw, draw.measure(L.font, r.label))
    vw = math.max(vw, draw.measure(L.font, r.value))
    uw = math.max(uw, draw.measure("xs", r.usual))         -- the usual range is the quieter column
  end
  lw = math.min(lw, math.floor(w * 0.34))
  L.colValue = lw + 10
  L.colUsual = L.colValue + vw + 12
  L.colStatus = L.colUsual + uw + 12
  local wordW = math.max(10, w - L.colStatus - 17)
  -- rows come out at the font's own height; the usual range (smaller font) sits on the same baseline
  L.usualOff = math.max(0, fh - xsH - 1)
  for i, r in ipairs(pr.rows) do
    -- draw.fit returns the string itself when it fits (one cached measure); cut only on a squeeze
    L.rows[i] = { y = L.top + (i - 1) * L.rowH, label = draw.fit(r.label, lw, L.font), word = draw.fit(r.word, wordW, L.font) }
  end
  return L
end

-- Draws the panel in x, y, w, h; returns its rect (a tap opens the Report), or nil
-- when there is no Wingman flight to show (the caller then draws the bars).
-- lite: a frame of a page slide (main.lua): the status squares only, no text.
function scr.drawLastFlight(x, y, w, h, p, lite)
  local pr = prep
  if not pr or pr.rep ~= wm.report() then return nil end   -- not prepared yet: the bars, for one frame
  local L = layout
  if not L or L.prep ~= pr or L.w ~= w or L.h ~= h then
    if lite then return { x = x, y = y, w = w, h = h } end   -- a slide frame never measures
    L = buildLayout(pr, w, h)
    layout = L
  end
  local rows = pr.rows
  for i, r in ipairs(rows) do square(x + L.colStatus, y + L.rows[i].y + L.sqOff, colour(p, r.colour)) end
  if lite then return { x = x, y = y, w = w, h = h } end
  draw.text(x, y, pr.title, p.sub, "xs")
  draw.textRight(x + w, y, pr.when, p.sub, "xs")
  local hy = y + L.headH + 3
  draw.text(x + L.colValue, hy, "Flight", p.sub)
  draw.text(x + L.colUsual, hy, "Usual", p.sub)
  draw.text(x + L.colStatus, hy, "Status", p.sub)
  for i, r in ipairs(rows) do draw.text(x + L.colUsual, y + L.rows[i].y + L.usualOff, r.usual, p.sub) end
  draw.rect(x, y + L.top - 4, w, 1, p.grid)
  -- the rows' font once, then column by column
  draw.font(L.font)
  for i in ipairs(rows) do draw.text(x, y + L.rows[i].y, L.rows[i].label, p.text) end
  for i, r in ipairs(rows) do
    local col = (r.colour == "yellow" and p.warn) or (r.colour == "red" and p.bad) or (r.colour == "grey" and p.sub) or p.text
    draw.text(x + L.colValue, y + L.rows[i].y, r.value, col)
  end
  for i, r in ipairs(rows) do draw.text(x + L.colStatus + 17, y + L.rows[i].y, L.rows[i].word, r.colour == "grey" and p.sub or p.text) end
  return { x = x, y = y, w = w, h = h }
end

-- ---------------------------------------------------------------- report

local function paintReport(widget, w, h, p)
  local rep = wm.report()
  if not rep then
    draw.text(18, 10, wm.reportState() == "loading" and "Loading..." or "No Wingman flight on this model yet", p.sub, "s")
    button(BACK, "Back", p, true)
    widget.rows = {}
    return
  end
  widget.rows = rep.rows
  local n = #rep.rows
  if not widget.sel or widget.sel < 1 or widget.sel > n + 1 then widget.sel = 1 end
  -- left panel
  draw.text(18, 10, "Flight", p.sub, "xs")
  draw.number(18, 24, rep.number, { "xl", "lb" }, 140, p.text, true)
  local resColour = p.text
  if rep.result == "All clear" then resColour = p.acc end
  local sq = nil
  for _, r in ipairs(rep.rows) do
    if r.colour == "red" then sq = p.bad break end
    if r.colour == "yellow" then sq = p.warn end
  end
  if rep.result == "All clear" then sq = p.acc end
  if sq then square(18, 70, sq) draw.text(35, 66, rep.result, p.text, "sb")
  else draw.text(18, 66, rep.result, p.sub, "sb") end
  local ts = rep.ts and math.floor(rep.ts) or nil
  local when = ts and (os.date("%Y-%m-%d", ts) == os.date("%Y-%m-%d") and "today " or "") .. clockText(ts) or ""
  draw.text(18, 98, when .. " - " .. minutes(rep.dur), p.sub, "xs", 140)
  draw.text(18, 134, "Limits", p.sub, "xs")
  local tl = string.format("%d degrees", math.floor(rep.tempLimit + 0.5))
  local vl = string.format("%.1f volts", rep.voltLimit)
  draw.text(18, 150, tl .. (rep.limitTemp and " reached" or ""), rep.limitTemp and p.bad or p.text, "s", 140)
  draw.text(18, 170, vl .. (rep.limitVolt and " reached" or ""), rep.limitVolt and p.bad or p.text, "s", 140)
  button(BACK, "Back", p, widget.sel == n + 1)
  draw.rect(172, 10, 1, h - 20, p.grid)
  -- table
  draw.text(COL.label, 8, "Metric", p.sub, "xs")
  draw.text(COL.value, 8, "This flight", p.sub, "xs")
  draw.text(COL.usual, 8, "Usual", p.sub, "xs")
  draw.text(COL.status, 8, "Status", p.sub, "xs")
  for i, r in ipairs(rep.rows) do
    local y = ROW_TOP + (i - 1) * ROW_H
    if widget.sel == i then draw.round(ROWS_X, y - 2, w - ROWS_X - 8, ROW_H - 1, 4, p.tile) end
    local flagged = r.colour == "yellow" or r.colour == "red"
    local f = flagged and "sb" or "s"
    draw.text(COL.label, y, r.label, p.text, f, COL.value - COL.label - 8)
    draw.text(COL.value, y, r.value, r.colour == "grey" and p.sub or p.text, f)
    draw.text(COL.usual, y, r.usual, p.sub, "s")
    square(COL.status, y + 4, colour(p, r.colour))
    draw.text(COL.status + 17, y, r.word, r.colour == "grey" and p.sub or p.text, f, w - COL.status - 30)
  end
  draw.text(COL.label, h - 26, "Wheel: rows - Enter or tap: detail - Return: home", p.sub, "xs", w - COL.label - 10)
end

-- ---------------------------------------------------------------- detail

local function trendNote(d)
  local tr = d.trend or {}
  if #tr < 4 or not d.range then return nil end
  local prev = {}
  for i = #tr - 3, #tr - 1 do prev[#prev + 1] = tr[i].value end
  local inside = 0
  for _, v in ipairs(prev) do if v >= d.range.lo and v <= d.range.hi then inside = inside + 1 end end
  if inside == 3 then return "First flight outside the usual range." end
  local up = d.raw and d.raw > d.range.hi
  local steady = true
  for i = 2, #prev do
    if up and prev[i] < prev[i - 1] then steady = false end
    if not up and prev[i] > prev[i - 1] then steady = false end
  end
  if steady then return "Moving this way for 3 flights." end
  return "In and out over the last 3 flights."
end

local function paintDetail(widget, w, h, p)
  local d = widget.detailKey and wm.detail(widget.detailKey)
  if not d then
    draw.text(18, 10, widget.detailKey and "Loading..." or "Nothing to show", p.sub, "s")
    button(DBACK, "Back", p, true)
    return
  end
  local flagged = d.colour == "yellow" or d.colour == "red"
  local head = d.label .. ", flight " .. tostring(d.number) .. ": " .. d.value
  if d.range then head = head .. ", usual " .. d.usual end
  draw.text(18, 8, head, p.text, "sb", 600)
  if d.changeIndex > 0 and d.changeCount > 0 then
    draw.textRight(w - 14, 10, "Change " .. d.changeIndex .. " of " .. d.changeCount, p.sub, "xs")
  end
  -- timeline: everything was worked out in wakeup (scr.preparePlot); this only draws
  local px, py, pw, ph = 18, 40, 500, 114     -- plot area; baseline at py + ph
  local plot = d.plot
  if plot then
    if plot.band then
      local yTop = py + ph - plot.band[2] * ph
      local yBot = py + ph - plot.band[1] * ph
      draw.rect(px, yTop, pw, math.max(2, yBot - yTop), p.tile)
      draw.text(px + pw + 12, yTop - 2, d.usual, p.sub, "xs")
      draw.text(px + pw + 12, yTop + 14, "Usual range", p.sub, "xs")
    end
    if plot.limitF then
      local ly = py + ph - plot.limitF * ph
      draw.dotted(px, ly, px + pw, ly, p.grid)
      draw.text(px + pw + 12, ly - 7, "Limit", p.sub, "xs")
    end
    if plot.takeoffF then
      local cx = px + plot.takeoffF * pw
      draw.dotted(cx, py, cx, py + ph, p.grid)
      draw.textCenter(cx, py + ph + 6, "Takeoff", p.sub, "xs")
    end
    draw.rect(px, py + ph, pw, 1, p.grid)
    local fx, fy, out = plot.fx, plot.fy, plot.out
    local warn, ink = colour(p, d.colour), p.text
    local lx, ly = math.floor(px + fx[1] * pw), math.floor(py + ph - fy[1] * ph)
    local hotNow = nil
    for i = 2, plot.n do
      local x, y = math.floor(px + fx[i] * pw), math.floor(py + ph - fy[i] * ph)
      local hot = flagged and out[i]
      if hot ~= hotNow then lcd.color(hot and warn or ink) hotNow = hot end
      lcd.drawLine(lx, ly, x, y)
      if hot then lcd.drawLine(lx, ly + 1, x, y + 1) end
      lx, ly = x, y
    end
    draw.text(px, py + ph + 6, "Engine start", p.sub, "xs")
    draw.textRight(px + pw, py + ph + 6, "Ignition off", p.sub, "xs")
  else
    draw.rect(px, py + ph, pw, 1, p.grid)
    draw.text(px, py + 40, "No timeline kept for this flight", p.sub, "s")
  end
  -- trend strip
  local tr = d.trend or {}
  if #tr > 0 then
    local lo, hi = tr[1].value, tr[1].value
    for _, t in ipairs(tr) do if t.value < lo then lo = t.value end if t.value > hi then hi = t.value end end
    if d.range then lo = math.min(lo, d.range.lo) hi = math.max(hi, d.range.hi) end
    if hi - lo < 1 then hi = lo + 1 end
    local bx, by, bh = 18, 200, 56
    for i, t in ipairs(tr) do
      local x = bx + (i - 1) * 14
      local hgt = math.max(3, math.floor((t.value - lo) / (hi - lo) * (bh - 6)) + 4)
      local last = (i == #tr)
      local c = last and (flagged and colour(p, d.colour) or p.text) or p.bar
      if t.flagged and not last then
        lcd.color(p.bar)
        lcd.drawRectangle(x, by + bh - hgt, 9, hgt)
      else
        draw.rect(x, by + bh - hgt, 9, hgt, c)
      end
    end
    draw.text(232, 212, d.label .. ", last " .. #tr .. " flights", p.sub, "xs")
    local note = flagged and trendNote(d) or nil
    if note then draw.text(232, 232, note, p.text, "s", 280) end
  end
  local hasNext = d.changeCount > 1 and d.changeIndex > 0
  if not widget.detailSel then widget.detailSel = hasNext and 1 or 2 end
  if not hasNext then widget.detailSel = 2 end
  if hasNext then button(NEXT_BTN, "Next change", p, widget.detailSel == 1) end
  button(DBACK, "Back", p, widget.detailSel == 2)
end

-- ---------------------------------------------------------------- live

local function liveTile(x, y, w, h, label, value, sub, p, valueColour)
  draw.round(x, y, w, h, 8, p.tile)
  draw.label(x + 16, y + 12, label, p)
  if value == nil then
    draw.text(x + 16, y + 38, "--", p.sub, "xxl")
  else
    draw.number(x + 16, y + 38, value, { "xxl", "xl" }, w - 32, valueColour or p.text, true)
  end
  if sub then draw.text(x + 16, y + 100, sub, p.sub, "s", w - 32) end
end

local function paintLive(widget, w, h, p)
  local lv = wm.live() or {}
  local cyl = wm.cylinders()
  local has = wm.has()
  local tC = wm.tempIsCelsius()
  local deg = tC and "°C" or "°"
  local tl = string.format("Alarm limit %d%s", math.floor(wm.tempLimit() + 0.5), deg)
  local function tval(v) return v and string.format("%d%s", math.floor(v + 0.5), deg) or nil end
  local tw = 369
  liveTile(18, 12, tw, 130, cyl == 1 and "Cylinder" or "Cylinder 1", has.t1 and tval(lv.t1) or nil, tl, p)
  if cyl == 2 then liveTile(397, 12, tw, 130, "Cylinder 2", has.t2 and tval(lv.t2) or nil, tl, p) end
  -- RPM tile with the usual full-throttle value beside it
  draw.round(18, 152, tw, 130, 8, p.tile)
  draw.label(34, 164, "RPM", p)
  local rpm = has.rpm and lv.rpm or nil
  if rpm == nil then draw.text(34, 190, "--", p.sub, "xxl")
  else draw.number(34, 190, wm.fmtValue("ftRpm", rpm), { "xxl", "xl" }, 170, p.text, true) end
  -- A ground screen: only the run-up baseline belongs here (Gihad, 2026-11-17).
  local runRng, runWord = wm.usual("runup")
  draw.text(214, 196, "Usual run-up", p.sub, "s")
  if runRng then
    draw.text(214, 218, wm.fmtRange("runup", runRng), p.text, "std")
  elseif runWord and string.sub(runWord, 1, 8) == "Learning" then
    draw.text(214, 218, runWord, p.sub, "std")
  else
    draw.text(214, 218, "Learning", p.sub, "std")
  end
  local v = has.volt and lv.volt or nil
  local vc = p.text
  if v then
    if v >= 7.6 then vc = p.acc elseif v >= 7.4 then vc = p.warn else vc = p.bad end
  end
  liveTile(397, 152, tw, 130, "Voltage", v and string.format("%.1f V", v) or nil,
    string.format("Alarm limit %.1f V", wm.voltLimit()), p, vc)
end

-- ---------------------------------------------------------------- the detail's plot, prepared in wakeup

-- Metrics whose usual range is in the same unit as the timeline, so the band and the
-- out-of-range colouring make sense. Sag is a difference (the plot shows volts),
-- the RPM metrics are full-throttle figures (the plot shows every RPM, idle included).
local BANDABLE = { t1max = true, t2max = true, spread = true, vfr24 = true, vfr9 = true, rssi24 = true, rssi9 = true }
local PLOT_SEGMENTS = 150

-- Turns d.points into at most PLOT_SEGMENTS + 1 normalised points (0..1 in both
-- axes) plus the band, limit and takeoff positions, so a paint is one plain
-- drawLine loop well inside the 1.6 radio's budget. Called from wm.buildDetail.
function scr.preparePlot(d)
  local pts = d.points or {}
  d.pointCount = #pts
  d.points = nil                      -- the plot is all the Detail keeps
  if #pts < 2 then d.plot = nil return end
  local rng = BANDABLE[d.key] and d.range or nil
  local lo, hi = pts[1].v, pts[1].v
  for i = 2, #pts do
    local v = pts[i].v
    if v < lo then lo = v end
    if v > hi then hi = v end
  end
  if rng then lo = math.min(lo, rng.lo) hi = math.max(hi, rng.hi) end
  if hi - lo < 1 then hi = lo + 1 end
  local pad = (hi - lo) * 0.1
  lo, hi = lo - pad, hi + pad
  local t0, t1 = pts[1].t, pts[#pts].t
  if t1 - t0 < 1 then t1 = t0 + 1 end
  local span, vspan = t1 - t0, hi - lo
  local step = math.max(1, math.ceil((#pts - 1) / PLOT_SEGMENTS))
  local plot = { n = 0, fx = {}, fy = {}, out = {} }
  local function add(pt)
    local n = plot.n + 1
    plot.n = n
    plot.fx[n] = (pt.t - t0) / span
    plot.fy[n] = (pt.v - lo) / vspan
    plot.out[n] = rng and (pt.v > rng.hi or pt.v < rng.lo) or false
  end
  local last = nil
  for i = 1, #pts, step do add(pts[i]) last = i end
  if last ~= #pts then add(pts[#pts]) end
  if rng then plot.band = { (rng.lo - lo) / vspan, (rng.hi - lo) / vspan } end
  if d.limit and d.limit > lo and d.limit < hi then plot.limitF = (d.limit - lo) / vspan end
  if d.counted then
    local f = (d.counted - t0) / span
    if f > 0 and f < 1 then plot.takeoffF = f end
  end
  d.plot = plot
end
wm.preparePlot = scr.preparePlot

-- ---------------------------------------------------------------- entry

function scr.view(widget)
  if widget.full == false then return "home" end   -- smaller slots never leave the counter
  if wm.liveOn() then
    if not widget.liveDismissed then return "live" end
  else
    widget.liveDismissed = false
  end
  return widget.view or "home"
end

-- Called from main's paint for the non-home views.
function scr.paint(widget, w, h, view)
  draw.begin()
  local p = draw.palette()
  draw.rect(0, 0, w, h, p.bg)
  if view == "live" then paintLive(widget, w, h, p)
  elseif view == "detail" then paintDetail(widget, w, h, p)
  else paintReport(widget, w, h, p) end
  if core.cfg().border then
    lcd.color(p.grid)
    lcd.drawRectangle(0, 0, w, h)
  end
end

local function openDetail(widget, key)
  widget.detailKey = key
  widget.detailSel = nil
  widget.view = "detail"
end

local function nextChange(widget)
  local d = widget.detailKey and wm.detail(widget.detailKey)
  if not d or d.changeCount < 2 then return end
  local i = d.changeIndex % d.changeCount + 1
  openDetail(widget, d.changes[i])
end

-- Returns true when the event was used.
function scr.event(widget, category, value, x, y)
  if widget.full == false then return false end
  local view = scr.view(widget)
  local isTouch = category == EVT_TOUCH and value == TOUCH_END
  local isKey = category == EVT_KEY
  local enter = isKey and value == KEY_ENTER_BREAK
  local back = isKey and (value == KEY_EXIT_BREAK or value == KEY_RTN_BREAK)
  local right = isKey and value == KEY_ROTARY_RIGHT
  local left = isKey and value == KEY_ROTARY_LEFT
  if view == "live" then
    if enter or back or isTouch then widget.liveDismissed = true return true end
    return false
  end
  if view == "home" then
    if not wm.cfg().on or not wm.report() then return false end
    local b = widget.reportBtn
    local hit = isTouch and b and x and y and x >= b.x - 4 and x < b.x + b.w + 4 and y >= b.y - 4 and y < b.y + b.h + 4
    local lf = widget.lastFlightRect                -- the last-flight panel opens the Report too
    if isTouch and not hit and lf and x and y and inside(lf, x, y) then hit = true end
    if enter or (isTouch and hit) then
      widget.view, widget.sel = "report", 1
      return true
    end
    return false
  end
  if view == "report" then
    local n = widget.rows and #widget.rows or 0
    if back then widget.view = "home" return true end
    if right then widget.sel = (widget.sel or 1) % (n + 1) + 1 return true end
    if left then widget.sel = ((widget.sel or 1) - 2) % (n + 1) + 1 return true end
    if enter then
      if (widget.sel or 1) > n then widget.view = "home" else openDetail(widget, widget.rows[widget.sel].key) end
      return true
    end
    if isTouch then
      if inside(BACK, x, y) then widget.view = "home" return true end
      for i = 1, n do
        local ry = ROW_TOP + (i - 1) * ROW_H - 2
        if x >= ROWS_X and y >= ry and y < ry + ROW_H then widget.sel = i openDetail(widget, widget.rows[i].key) return true end
      end
      return true
    end
    return false
  end
  if view == "detail" then
    if back then widget.view = "report" return true end
    if right or left then
      local d = widget.detailKey and wm.detail(widget.detailKey)
      local hasNext = d and d.changeCount > 1 and d.changeIndex > 0
      if hasNext then widget.detailSel = (widget.detailSel == 1) and 2 or 1 end
      return true
    end
    if enter then
      if widget.detailSel == 1 then nextChange(widget) else widget.view = "report" end
      return true
    end
    if isTouch then
      if inside(DBACK, x, y) then widget.view = "report" return true end
      if inside(NEXT_BTN, x, y) then nextChange(widget) return true end
      return true
    end
  end
  return false
end

return scr
