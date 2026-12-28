"""Build the GitHub Pages frontend and preserve its offline file entry point."""
from pathlib import Path
import base64
import html
import json
import re

root = Path(__file__).resolve().parent
src, lib, shared = root / 'src', root / 'vendor/loopes-ui', root / 'shared'


def read(path):
    return path.read_text(encoding='utf-8-sig')


def encoded(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def data(name):
    return json.loads(read(shared / (name + '.json')))


def js_data(obj):
    return json.dumps(obj, ensure_ascii=False).replace('<', r'\u003c')


def replace_once(text, marker, value):
    if text.count(marker) != 1:
        raise ValueError(marker)
    return text.replace(marker, value)


styles = [lib / 'loopes-vars.css'] + [lib / f'core/{key}/{key}.css' for key in 'button timeline toast badge accordion grid card progress'.split()]
scripts = [lib / 'loopes-ui.js'] + [lib / f'core/{key}/{key}.js' for key in 'button toast badge accordion progress'.split()]
styles.extend(src / (key + '.css') for key in 'demo amap journey scroll album river district place-media header wide-layout guide public'.split())
css = '\n'.join(map(read, styles)).replace('/*BRUSH*/', encoded(src / 'brush.woff2'))
modules = {'MAP':'amap', 'NAVIGATION':'navigation', 'PLAYER':'player', 'JOURNEY':'journey',
           'ALBUM':'album', 'SCHEDULE':'schedule', 'RIVER':'river post', 'ACCOUNT':'guest',
           'SHARE':'share', 'PLACE_MEDIA_UI':'place-media', 'AI_GUIDE':'guide'}
app = read(src / 'demo.js')
for marker, names in modules.items():
    app = replace_once(app, f'/*{marker}*/', '\n'.join(read(src / (name + '.js')) for name in names.split()))
places = data('data')
art = data('place-media')
routes = data('route-media')
options = data('guide-options')
assert sorted(map(int, art)) == list(range(len(places['places'])))
assert all((root / 'media' / item['photo']).is_file() for item in art.values())
assert sorted(i for ids in options['priorities'].values() for i in ids) == list(range(len(places['places'])))
assert all(r['cover'] in r['stops'] and all(str(i) in art for i in r['stops']) for r in routes)
for key, value in {'places':places['places'], 'sources':places['sources'], 'media':places['media'],
                   'place_media':art, 'route_media':routes, 'map_areas':data('map-areas'), 'guide_options':options}.items():
    token = '[]' if isinstance(value,list) else '{}'
    app = replace_once(app, f'/*{key.upper()}*/' + token, js_data(value))
images = {name: encoded(root / 'media' / f'{name}.jpg') for name in 'p1 p2 hill p6 p0 lotus p3 museum p4'.split()}
app = replace_once(app, '/*CARD_IMAGES*/{}', js_data(images))
app = replace_once(app, '/*GUIDE_COVER*/', encoded(root / 'media/0.jpg'))
js = '\n;\n'.join([*map(read, scripts), app])
page = read(src / 'demo.html')
for name, value in {'LICENSE':html.escape(read(lib / 'LICENSE')), 'FONT':html.escape(read(src / 'brush-license.txt')),
                    'RIVER':read(src / 'river.html'), 'POST':read(src / 'post.html'), 'AI_GUIDE':read(src / 'guide.html')}.items():
    page = replace_once(page, '<!--' + name + '-->', value)
page = replace_once(page, '<style>/*LIBCSS*/\n/*STYLE*/</style>', '<style>' + css + '</style>')
page = replace_once(page, '<script>/*LIBJS*/\n;/*APP*/</script>', '<script>' + js + '</script>')
for asset in set(re.findall(r'media/([a-z0-9]+\.(?:jpg|png|mp4))', page)):
    if not (root / 'media' / asset).is_file():
        raise FileNotFoundError(asset)
(root / 'index.html').write_text('\n'.join(line.rstrip() for line in page.splitlines()) + '\n', encoding='utf-8', newline='\n')
print('Built index.html')
