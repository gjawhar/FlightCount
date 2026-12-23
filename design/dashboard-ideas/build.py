import pathlib
P=pathlib.Path(__file__).parent
b=pathlib.Path('/home/user/ds/project/components/bundle.js').read_text()
v=(P/'dash.js').read_text(); pg=(P/'page.js').read_text()
for s in (b,v,pg): assert '</script' not in s
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ignition, power and timer dashboard: ideas</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#15181d;color:#e8ebf0;font:15px/1.45 Roboto,Helvetica,Arial,sans-serif}
header{padding:28px 32px 8px;max-width:1700px} h1{font-size:26px;margin:0 0 6px} h2{font-size:19px;margin:0 0 6px}
.lede{color:#aab2c0;max-width:900px;margin:0 0 8px}
nav{display:flex;flex-wrap:wrap;gap:8px 18px;padding:10px 32px 0} nav a{color:#7fb8ff;text-decoration:none;font-size:14px}
.sec{padding:26px 32px 6px;border-top:1px solid #262b33;margin-top:18px}
.intro{color:#aab2c0;max-width:900px;margin:0 0 10px}
.row{display:flex;flex-wrap:wrap;gap:22px;margin:12px 0 14px;align-items:flex-start}
.cell{margin:0} .cell figcaption{font-size:13px;color:#8f98a8;margin:0 0 6px}
.screen{outline:6px solid #2c2c2c;display:inline-block} .screen.light{outline-color:#dcdcdc}
footer{padding:20px 32px 40px;color:#8f98a8;font-size:13px}
</style></head><body>
<header><h1>Ignition, power and timer: dashboard ideas</h1>
<p class="lede">Sketches for one widget that replaces the two red/green switch widgets and the timer tile. Drawn at the radio's pixel sizes with the Ethos design system colours, in five states: both off, power on, ignition on with the engine running, TUNE flight mode, and switches not set. These are ideas to react to, not a design yet.</p>
<p class="lede">Colour rule in these sketches: red means live, green means safe. If your current widgets use it the other way round, say so and I'll flip it.</p></header>
<nav><a href="#c1">1 Two lights + timer</a><a href="#c2">2 Status strip</a><a href="#c3">3 One answer first</a><a href="#c4">4 Cockpit</a><a href="#c4b">4b Standard + day</a><a href="#more">More ideas</a></nav>
<main id="app"></main>
<footer>Design ideas, 22 Dec. Nothing is built.</footer>
<script>'''+b+'''</script>
<script>'''+v+'''</script>
<script>'''+pg+'''</script>
</body></html>'''
(P/'index.html').write_text(html); print(len(html))
