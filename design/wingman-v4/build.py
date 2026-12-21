# Wingman v4 mockups page: bundle.js + v4.js + range.js + detail2.js + compare.js + page.js, inlined into the page shell
import pathlib
P=pathlib.Path(__file__).parent
b=pathlib.Path('/home/user/ds/project/components/bundle.js').read_text()
v='\n'.join((P/f).read_text() for f in ['v4.js','range.js','detail2.js','compare.js'])
pg=(P/'page.js').read_text()
for s in (b,v,pg): assert '</script' not in s
html=(P/'shell_head.html').read_text()+'<script>'+b+'</script>\n<script>'+v+'</script>\n<script>'+pg+'</script>'+(P/'shell_tail.html').read_text()
(P/'index.html').write_text(html); print(len(html))
