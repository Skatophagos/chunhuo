#!/usr/bin/env python3
"""Rebuild data/ephem.json and tools/data/sky.simp.json from public sources.

  pip install pyswisseph==2.10.3.2 numpy pandas
  npm pack d3-celestial@0.7.35 && tar xzf d3-celestial-0.7.35.tgz      # gives package/data/
  python3 tools/data/make_ephem_sky.py --d3 package/data --sefstars sefstars.txt

sefstars.txt is the Swiss Ephemeris star file (in the pyswisseph source, libswe/sefstars.txt).

ephem.json: geocentric apparent ecliptic longitude and latitude of date at 0h TT for the Sun,
Moon and five planets, 1136-1010 BC, from the Swiss Ephemeris in Moshier mode (no data files),
packed as 16-bit integers (base64) for 4-point Lagrange interpolation in the page; plus Delta T
per year from the Swiss default model.

sky.simp.json: stars to magnitude 6 plus the fainter stars that constellation lines need
(d3-celestial 0.7.35, from XHIP), proper motions from sefstars.txt matched by position,
Chinese and Western constellation lines, and the Milky Way outline. Chinese names are in
Simplified characters here; build_data.py converts them to Traditional for the page.
"""
import argparse, base64, json, math, pathlib
import numpy as np, pandas as pd
import swisseph as swe

ROOT = pathlib.Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser()
ap.add_argument('--d3', required=True, help='d3-celestial package/data folder')
ap.add_argument('--sefstars', required=True, help='Swiss Ephemeris sefstars.txt')
ap.add_argument('--ephem', default=str(ROOT / 'data' / 'ephem.json'))
ap.add_argument('--sky', default=str(ROOT / 'tools' / 'data' / 'sky.simp.json'))
a = ap.parse_args()
D = pathlib.Path(a.d3)

SUN, MOON, MERC, VEN, MARS, JUP, SAT = 0, 1, 2, 3, 4, 5, 6
FLAGS = swe.FLG_MOSEPH | swe.FLG_SPEED
def jd(y, m, d, h=0.0): return swe.julday(y, m, d, h, swe.JUL_CAL)   # Julian calendar, astronomical year
def calc_tt(jd_tt, ipl): return swe.calc(jd_tt, ipl, FLAGS)[0]

# ---------- ephemeris tables ----------
J0 = jd(-1135, 1, 1); J1 = jd(-1009, 1, 1); ND = int(J1 - J0)
def b64(x): return base64.b64encode(x.tobytes()).decode()
def table(ipl, step, bscale, with_dist=False):
    n = ND // step + 4
    lam = np.zeros(n, dtype='<u2'); bet = np.zeros(n, dtype='<i2'); dist = np.zeros(n, dtype='<u2')
    for i in range(n):
        x = calc_tt(J0 + (i - 1) * step, ipl)   # sample i <-> J0+(i-1)*step (one pad sample before the start)
        lam[i] = int(round(x[0] / 360 * 65536)) % 65536
        bet[i] = int(round(x[1] * bscale))
        if with_dist: dist[i] = int(round(x[2] * 149597870.7 - 350000))
    d = dict(step=step, n=n, bscale=bscale, lam=b64(lam), beta=b64(bet))
    if with_dist: d['dist'] = b64(dist)
    return d
eph = dict(note='Swiss Ephemeris 2.10.03 (Moshier mode, compiled from the PyPI pyswisseph-2.10.3.2 source), geocentric apparent ecliptic longitude/latitude of date at 0h TT; sample i at JD_TT = j0 + (i-1)*step',
           j0=J0, days=ND,
           bodies=dict(sun=table(SUN, 4, 3000), moon=table(MOON, 1, 6000, True), mercury=table(MERC, 2, 3500), venus=table(VEN, 4, 3500),
                       mars=table(MARS, 4, 3500), jupiter=table(JUP, 4, 3500), saturn=table(SAT, 4, 3500)))
eph['deltaT'] = dict(y0=-1140, values=[round(swe.deltat(jd(y, 7, 1)) * 86400, 1) for y in range(-1140, -1004)])
s = json.dumps(eph, separators=(',', ':')); open(a.ephem, 'w').write(s)
print('ephem.json', len(s), 'bytes')

# ---------- proper motions from sefstars.txt ----------
recs = []
for line in open(a.sefstars, encoding='latin-1'):
    if line.startswith('#') or not line.strip(): continue
    f = [x.strip() for x in line.split(',')]
    if len(f) < 14: continue
    try:
        ra = (float(f[3]) + float(f[4]) / 60 + float(f[5]) / 3600) * 15
        sd = -1 if f[6].startswith('-') else 1
        dec = sd * (abs(float(f[6])) + float(f[7]) / 60 + float(f[8]) / 3600)
        recs.append(dict(nom=f[1], ra=ra, dec=dec, pmra=float(f[9]), pmde=float(f[10])))
    except ValueError:
        pass
sef = pd.DataFrame(recs).drop_duplicates('nom')
def vec(ra, dec):
    ra = np.radians(np.asarray(ra, float)); dec = np.radians(np.asarray(dec, float))
    return np.c_[np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)]
VS = vec(sef.ra.values, sef.dec.values)

# ---------- stars ----------
def stars(fn):
    return pd.DataFrame([dict(hip=int(f['id']), ra=f['geometry']['coordinates'][0] % 360, dec=f['geometry']['coordinates'][1],
                              mag=float(f['properties']['mag']), bv=float(f['properties']['bv'] or 0)) for f in json.load(open(D / fn))['features']])
names = json.load(open(D / 'starnames.json')); cnn = json.load(open(D / 'starnames.cn.json'))
st = stars('stars.6.json'); s8 = stars('stars.8.json')
st['cn'] = st.hip.map(lambda h: cnn.get(str(h), {}).get('name', ''))
V8 = vec(s8.ra, s8.dec)
def match_vertex(ra, dec):
    d = V8 @ vec([ra % 360], [dec])[0]; return int(s8.hip.iloc[int(d.argmax())])
def load_lines(fn):
    return [(f['id'], [[match_vertex(ra, dec) for ra, dec in line] for line in f['geometry']['coordinates']]) for f in json.load(open(D / fn))['features']]
cn_lines = load_lines('constellations.lines.cn.json'); w_lines = load_lines('constellations.lines.json')
need = set(h for _, segs in cn_lines + w_lines for seg in segs for h in seg)
extra = sorted(need - set(st.hip))
ex = s8[s8.hip.isin(extra)].copy()
ex['cn'] = ex.hip.map(lambda h: cnn.get(str(h), {}).get('name', ''))
ALL = pd.concat([st[st.mag <= 6.0], ex], ignore_index=True).sort_values('mag').reset_index(drop=True)
dots = vec(ALL.ra, ALL.dec) @ VS.T; jj = dots.argmax(1)
sep = np.degrees(np.arccos(np.clip(dots[np.arange(len(ALL)), jj], -1, 1))) * 3600
m = sep < 20   # within 20 arcsec; unmatched stars get zero proper motion
ALL['pmra'] = np.where(m, sef.pmra.values[jj], 0.0); ALL['pmde'] = np.where(m, sef.pmde.values[jj], 0.0)
idx = {h: i for i, h in enumerate(ALL.hip)}
def wname(h):
    nm = names.get(str(h), {}); lab = nm.get('bayer') or nm.get('flam') or ''
    return ((lab + ' ' + nm.get('c', '')).strip() if lab else ''), nm.get('name', '')
wn = [wname(h) for h in ALL.hip]
sky = dict(note='J2000 positions & mags: d3-celestial 0.7.35 stars.6/stars.8 (from XHIP); proper motions (mas/yr, pmRA includes cos dec) from Swiss Ephemeris sefstars.txt matched by position (<20"); stars not matched get zero proper motion. Chinese names: d3-celestial starnames.cn (Stellarium chinese sky culture).',
           hip=ALL.hip.tolist(), ra=[round(x, 4) for x in ALL.ra], dec=[round(x, 4) for x in ALL.dec], mag=[round(x, 2) for x in ALL.mag], bv=[round(x, 2) for x in ALL.bv],
           pmra=[round(x, 1) for x in ALL.pmra], pmde=[round(x, 1) for x in ALL.pmde], cn=ALL.cn.fillna('').tolist(), w=[x for x, _ in wn], pn=[y for _, y in wn])
def pack_lines(lines, fn):
    meta = {f['id']: f['properties'] for f in json.load(open(D / fn))['features']}; out = []
    for cid, segs in lines:
        p = meta.get(cid, {}); disp = p.get('display', [None, None, None])
        out.append(dict(id=cid, n=p.get('name', ''), en=p.get('en', ''), r=p.get('rank', 3), l=[[idx[h] for h in seg] for seg in segs],
                        p=[round(disp[0] % 360, 2), round(disp[1], 2)] if disp[0] is not None else None))
    return out
sky['cnLines'] = pack_lines(cn_lines, 'constellations.cn.json'); sky['wLines'] = pack_lines(w_lines, 'constellations.json')
mwo = []   # Milky Way: the three brightness levels, every third vertex
for f in json.load(open(D / 'mw.json'))['features'][:3]:
    polys = []
    for poly in f['geometry']['coordinates']:
        for ring in poly:
            r = [[round(x % 360, 1), round(y, 1)] for x, y in ring[::3]]
            if len(r) > 4: polys.append(r)
    mwo.append(polys)
sky['mw'] = mwo
s = json.dumps(sky, ensure_ascii=False, separators=(',', ':')); open(a.sky, 'w').write(s)
print('sky.simp.json', len(s.encode()), 'bytes,', len(ALL), 'stars')
