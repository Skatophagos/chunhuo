#!/usr/bin/env python3
"""Build the page from src/.

  python3 tools/build.py

index.html    the page as served from this folder (needs data/ and lib/ beside it)
chunhuo.html  one self-contained file for Neocities: the five data files and Astronomy Engine
              are written into the page, so it runs with nothing beside it
"""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
src = (ROOT / 'src' / 'index.src.html').read_text(encoding='utf8')
eng = (ROOT / 'src' / 'engine.js').read_text(encoding='utf8')
app = (ROOT / 'src' / 'app.js').read_text(encoding='utf8')
assert src.count('/*ENGINE*/') == 1 and src.count('/*APP*/') == 1
page = src.replace('/*ENGINE*/', eng).replace('/*APP*/', app)
(ROOT / 'index.html').write_text(page, encoding='utf8')

LIB = '<script src="lib/astronomy-2.1.19.min.js"></script>'
assert page.count(LIB) == 1
lib = (ROOT / 'lib' / 'astronomy-2.1.19.min.js').read_text(encoding='utf8')
assert not re.search(r'</script|<!--', lib, re.I)
blocks = []
for name in ['ephem', 'sky', 'scholars', 'chrono', 'lists']:
    txt = (ROOT / 'data' / f'{name}.json').read_text(encoding='utf8')
    # "<" only occurs inside JSON strings, where \u003c reads the same; this keeps </script> and <!-- out of the block
    blocks.append(f'<script type="application/json" id="fz:data/{name}.json">{txt.replace("<", chr(92) + "u003c")}</script>')
single = page.replace(LIB, '\n'.join(blocks) + '\n<script>' + lib + '</script>')
head = single[:single.index('</head>')]
assert len(head.encode()) < 1_000_000 and 'og:image' in head   # the sharing tags must sit in the first 1 MB
(ROOT / 'chunhuo.html').write_text(single, encoding='utf8')
print('index.html', len(page.encode()), 'bytes; chunhuo.html', len(single.encode()), 'bytes')
