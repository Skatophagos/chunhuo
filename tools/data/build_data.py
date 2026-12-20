# Builds data/scholars.json and data/sky.json (Traditional Chinese and English) from the Simplified sources here.
# Needs: pip install opencc-python-reimplemented
import json, pathlib, re, sys, unicodedata
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from t2 import t2, risky
from scholars_en import EN, YX, SRC, COLS, NAMES
OUT = str(HERE.parents[1] / 'data') + '/'
# ---- scholars ----
s = json.load(open(HERE / 'scholars.simp.json'))
assert len(s['rows']) == len(EN), (len(s['rows']), len(EN))
SC = [('江晓原', 'j2'), ('断代工程（2000', 'gc'), ('Pankenier 2013', 'pk'), ('倪德卫（1983）', 'n83'), ('倪德卫（晚年', 'n40'), ('刘次沅', 'gc'), ('班大为（1981', 'gc')]
rows = []
for i, r in enumerate(s['rows']):
    who_en, work_en, note_en = EN[i]
    src_en = r['src'].strip()
    for a, b in SRC: src_en = src_en.replace(a, b)
    src_en = re.sub(r'\s+', ' ', src_en).replace(' ;', ';').strip()
    o = {k: r[k] for k in ['year', 'wc', 'gy', 'lg', 'hn', 'wx', 'hx', 'js', 'gb', 'jb', 'wn', 'jw', 'kg'] if k in r}
    o.update(who=t2(r['who']), who_en=who_en, work=t2(r['work']), work_en=work_en, yx=t2(r.get('yx', '')), yx_en=YX[r.get('yx', '')], note=t2(r['note']), note_en=note_en, src=t2(r['src'].strip()), src_en=src_en)
    if r['who'] == '刘歆': o['sc'] = 'lx'
    for k, v in SC:
        if k in r['who']: o['sc'] = v
    rows.append(o)
def names_en(w):
    parts = re.split('([、；])', w)
    return ''.join({'、': ', ', '；': '; '}.get(p, NAMES.get(p, p)) for p in parts)
l44 = [dict(year=r['year'], who=t2(r['who']), who_en=names_en(r['who'])) for r in s['list44']]
for r in l44:
    assert not re.search(r'[\u4e00-\u9fff]', r['who_en'].replace('山田統', '')), r
note_zh = t2(s['note'])
note_en = ('Codes follow the pages given under “Source”: ● used as a basis, ○ supporting, ◐ used with emended wording or numbers, ✕ explicitly rejected, blank = not mentioned in that source. '
           'The 57 Huítiān rows summarize its table on pp.20–30. HT = Jiāng & Niǔ, Huítiān (2014); KS = Wǔwáng kè Shāng zhī nián yánjiū (1997).')
cols = [[k, t2(z), COLS[k]] for k, z in s['cols']]
json.dump(dict(note=note_zh, note_en=note_en, cols=cols, rows=rows, list44=l44), open(OUT + 'scholars.json', 'w'), ensure_ascii=False, separators=(',', ':'))
bad = {}
for r in rows:
    for f in ['who', 'work', 'yx', 'note', 'src']:
        for c in risky(r[f]): bad.setdefault(c, []).append(r[f][max(0, r[f].index(c) - 6):r[f].index(c) + 6])
print({c: v[:6] for c, v in bad.items()})
# decomposed combining marks must not appear (precomposed pinyin only)
alltxt = json.dumps([list(v) for v in EN.values()], ensure_ascii=False) + json.dumps(NAMES, ensure_ascii=False)
assert not any(unicodedata.combining(ch) for ch in alltxt), 'combining mark found'
# ---- sky ----
k = json.load(open(HERE / 'sky.simp.json'))
FIXN = [('週一', '周一'), ('週二', '周二'), ('八谷', '八穀')]
def tn(x):
    if not x: return x
    y = t2(x)
    for a, b in FIXN: y = y.replace(a, b)
    return y
alias = {}
cn2 = []
for x in k['cn']:
    y = tn(x); cn2.append(y)
    if x and y != x: alias[x] = y
k['cn'] = cn2
for c in k['cnLines']:
    y = tn(c['n'])
    if y != c['n']: alias[c['n']] = y
    c['n'] = y
k['alias'] = alias
k['note'] = t2(k['note'])
json.dump(k, open(OUT + 'sky.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('aliases', len(alias), 'rows', len(rows))
