"""Rebuild the portable HTML and local-only print fallback. Python 3.10+, no network."""
import base64, html, json
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'
lib = root / 'vendor/loopes-ui'

def read(p):
    return p.read_text(encoding='utf-8')

def encoded(p):
    return base64.b64encode(p.read_bytes()).decode('ascii')

def components(names, ext):
    return [read(lib / 'core' / name / f'{name}.{ext}') for name in names.split()]

styles = [read(lib/'loopes-vars.css'), *components('button timeline toast badge accordion grid card progress', 'css')]
scripts = [read(lib/'loopes-ui.js'), *components('button toast badge accordion progress', 'js')]
page = read(src/'demo.html')
page = page.replace('/*LIBCSS*/', chr(10).join(styles)).replace('/*LIBJS*/', (chr(10)+';'+chr(10)).join(scripts))
page = page.replace('/*STYLE*/',chr(10).join(read(src/(name+'.css')) for name in 'demo amap journey scroll album river public'.split()))
app = read(src/'print.js') + chr(10) + read(src/'demo.js')
for marker, name in [('map','amap'),('player','player'),('journey','journey'),('album','album'),('schedule','schedule'),('share','share'),('river','river')]:
    code = read(src/(name+'.js'))
    if name == 'river':
        code += chr(10) + read(src/'post.js')
    app = app.replace('/*'+marker.upper()+'*/',code)
page = page.replace('/*APP*/',app).replace('/*BRUSH*/',encoded(src/'brush.woff2'))
page = page.replace('<!--LICENSE-->',html.escape(read(lib/'LICENSE'))).replace('<!--FONT-->',html.escape(read(src/'brush-license.txt')))
for name in ['river','post']:
    page = page.replace('<!--'+name.upper()+'-->',read(src/(name+'.html')))
for name, value in json.loads(read(src/'data.json')).items():
    page = page.replace('/*'+name.upper()+'*/[]',json.dumps(value,ensure_ascii=False).replace('<',chr(92)+'u003c'))
art = {stem:encoded(root/'media'/(stem+'.jpg')) for stem in '0 p1 p2 hill p6 p0 lotus p3 museum p4'.split()}
(root/'media/print.js').write_text('window.suiningPrint='+json.dumps(art)+';'+chr(10),encoding='utf8',newline=chr(10))
(root/'index.html').write_text(chr(10).join(line.rstrip() for line in page.splitlines()).rstrip()+chr(10),encoding='utf8',newline=chr(10))
print('Built index.html and offline print fallback')
