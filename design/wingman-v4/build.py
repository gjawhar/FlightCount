import pathlib
b=pathlib.Path('/home/user/ds/project/components/bundle.js').read_text()
v=pathlib.Path('v4.js').read_text(); pg=pathlib.Path('page.js').read_text()
for s in (b,v,pg): assert '</script' not in s
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wingman v4 mockups</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#15181d;color:#e8ebf0;font:15px/1.45 Roboto,Helvetica,Arial,sans-serif}
header{padding:28px 32px 8px;max-width:1700px}
h1{font-size:26px;margin:0 0 6px} h2{font-size:19px;margin:0 0 6px}
.lede{color:#aab2c0;max-width:900px;margin:0}
nav{display:flex;flex-wrap:wrap;gap:8px 18px;padding:10px 32px 0} nav a{color:#7fb8ff;text-decoration:none;font-size:14px}
.sec{padding:26px 32px 6px;border-top:1px solid #262b33;margin-top:18px}
.intro{color:#aab2c0;max-width:900px;margin:0 0 10px}
.row{display:flex;flex-wrap:wrap;gap:24px;margin:12px 0 14px;align-items:flex-start}
.cell{margin:0} .cell figcaption{font-size:13px;color:#8f98a8;margin:0 0 6px}
.screen{outline:6px solid #2c2c2c;display:inline-block} .screen.light{outline-color:#dcdcdc}
footer{padding:20px 32px 40px;color:#8f98a8;font-size:13px}
</style></head><body>
<header><h1>Wingman v4: plane health always on, mini counter built in</h1>
<p class="lede">Mockups for Gihad's direction of 21 December: Wingman is on from install, plane health is the main job and the flight counter is a small piece of it. Everything not shown here stays as 3.1.0. Drawn with the Ethos design system v1 at the radio's pixel sizes. Font widths are estimates; the simulator confirms them before build.</p></header>
<nav><a href="#home">1 Home</a><a href="#tile">2 Mini counter</a><a href="#first">3 Before the first flight</a><a href="#nosensors">3b No sensors</a><a href="#small">4 Smaller slots</a><a href="#tap">5 Tap the counter (decided)</a><a href="#same">6 Unchanged</a></nav>
<main id="app"></main>
<footer>Design gate 1 draft. Mockups are discussed with Gihad before any code changes.</footer>
<script>'''+b+'''</script>
<script>'''+v+'''</script>
<script>'''+pg+'''</script>
</body></html>'''
pathlib.Path('index.html').write_text(html); print(len(html))
