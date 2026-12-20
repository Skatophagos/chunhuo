/* 伐紂天象引擎 — engine.js
   Positions: Swiss Ephemeris (Moshier) tables precomputed for 1136–1010 BC (data/ephem.json),
   falling back to Astronomy Engine 2.1.19 outside that range or when chosen.
   Frames, precession, sidereal time and horizon: Astronomy Engine. */
(function (G) {
  'use strict';
  const A = G.Astronomy || (typeof require !== 'undefined' ? require(G.__AE_PATH || './astronomy.js') : null);
  const D2R = Math.PI / 180, R2D = 180 / Math.PI, GU = 360 / 365.25;
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const GZ = Array.from({ length: 60 }, (_, i) => GAN[i % 10] + ZHI[i % 12]);
  const XIU = '角亢氐房心尾箕斗牛女虛危室壁奎婁胃昴畢觜參井鬼柳星張翼軫'.split('');
  // determinative stars (HIP), in XIU order; 奎 = ζ And, 参 = δ Ori (ancient determinatives)
  const XIU_HIP = [65474, 69427, 72622, 78265, 80112, 82514, 88635, 92041, 100345, 102618, 106278, 109074, 113963,
    1067, 3693, 8903, 12719, 17499, 20889, 26207, 25930, 30343, 41822, 42313, 46390, 48356, 53740, 59803];
  // 十二次 (《汉书·律历志》三统历): start = 宿, 度 ("初X宿N度")
  const CI = [['星紀', 7, 12], ['玄枵', 9, 8], ['娵訾', 11, 16], ['降婁', 14, 5], ['大梁', 16, 7], ['實沈', 18, 12],
    ['鶉首', 21, 16], ['鶉火', 23, 9], ['鶉尾', 25, 18], ['壽星', 27, 12], ['大火', 2, 5], ['析木', 5, 10]];
  const BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const AEBODY = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn' };
  const CNAME = { sun: '日', moon: '月', mercury: '辰星', venus: '太白', mars: '熒惑', jupiter: '歲星', saturn: '鎮星' };

  const wrap = x => ((x % 360) + 360) % 360;
  const adiff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;

  /* ---------- calendar (proleptic Julian; astronomical year: 1 BC = 0) ---------- */
  function jdFromJulian(y, m, d, h = 0) {
    if (m <= 2) { y -= 1; m += 12; }
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d - 1524.5 + h / 24;
  }
  function julianFromJD(jd) {
    const Z = Math.floor(jd + 0.5), F = jd + 0.5 - Z, B = Z + 1524;
    const C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E) + F;
    const m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
    return { y, m, d: Math.floor(day), h: (day - Math.floor(day)) * 24 };
  }
  const bc = y => (y <= 0 ? '前' + (1 - y) : '' + y);       // astronomical year -> 前N / N
  // civil calendar as Stellarium shows it: Julian before 1582-10-15, Gregorian from then on
  const GREG0 = 2299160.5;
  function jdFromGreg(y, m, d, h = 0) {
    if (m <= 2) { y -= 1; m += 12; }
    const a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5 + h / 24;
  }
  function jdFromCal(y, m, d, h = 0) { const g = jdFromGreg(y, m, d, h); return g >= GREG0 ? g : jdFromJulian(y, m, d, h); }
  function calFromJD(jd) {
    if (jd + 0.5 < GREG0 + 0.5) return Object.assign(julianFromJD(jd), { greg: false });
    const Z = Math.floor(jd + 0.5), F = jd + 0.5 - Z, al = Math.floor((Z - 1867216.25) / 36524.25), A_ = Z + 1 + al - Math.floor(al / 4), B = A_ + 1524;
    const C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E) + F, m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
    return { y, m, d: Math.floor(day), h: (day - Math.floor(day)) * 24, greg: true };
  }
  function ganzhiOfLocalDay(jdUT, lon) { return GZ[((Math.floor(jdUT + lon / 360 + 0.5) + 49) % 60 + 60) % 60]; }
  function localStr(jdUT, lon, withTime = true) {
    const t = calFromJD(jdUT + lon / 360);
    let s = bc(t.y) + '.' + t.m + '.' + t.d;
    if (withTime) { let mi = Math.round(t.h * 60); if (mi === 1440) mi = 1439; s += ' ' + String(Math.floor(mi / 60)).padStart(2, '0') + ':' + String(mi % 60).padStart(2, '0'); }
    return s;
  }

  /* ---------- ΔT ---------- */
  let EPH = null, deltaModel = 'swe', deltaOffsetH = 0;
  function deltaT_EM(year) { const u = (year - 1820) / 100; return -20 + 32 * u * u; }      // Espenak–Meeus 2006 (y < -500)
  function deltaTsec(utDays) {
    const year = 2000 + (utDays - 14) / 365.24217;
    let s;
    if (deltaModel === 'swe' && EPH && EPH.deltaT) {
      const v = EPH.deltaT.values, x = year - EPH.deltaT.y0 - 0.5, i = Math.floor(x);
      if (i >= 0 && i < v.length - 1) s = v[i] + (v[i + 1] - v[i]) * (x - i);
    }
    if (s === undefined) s = (year < -500) ? deltaT_EM(year) : A.DeltaT_EspenakMeeus(utDays);
    return s + deltaOffsetH * 3600;
  }
  function setDeltaT(model, offsetH) { deltaModel = model; deltaOffsetH = +offsetH || 0; A.SetDeltaTFunction(deltaTsec); }

  /* ---------- ephemeris tables ---------- */
  function b64(s, Ctor) {
    let bytes;
    if (typeof atob === 'function') { const bin = atob(s); bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); }
    else bytes = new Uint8Array(Buffer.from(s, 'base64'));
    return new Ctor(bytes.buffer, bytes.byteOffset, bytes.byteLength / Ctor.BYTES_PER_ELEMENT);
  }
  let TAB = null;
  function initEphem(e) {
    EPH = e; TAB = {};
    for (const k of BODIES) {
      const b = e.bodies[k];
      TAB[k] = { step: b.step, n: b.n, bs: b.bscale, lam: b64(b.lam, Uint16Array), bet: b64(b.beta, Int16Array), dist: b.dist ? b64(b.dist, Uint16Array) : null };
    }
  }
  let engine = 'swe';
  function setEngine(name) { engine = name; }
  function tableRange() { return EPH ? [EPH.j0, EPH.j0 + EPH.days] : [0, 0]; }
  function fromTable(k, jdTT) {
    const T = TAB && TAB[k]; if (!T) return null;
    const t = (jdTT - EPH.j0) / T.step + 1, i = Math.floor(t);
    if (i < 1 || i > T.n - 3) return null;
    const f = t - i, xs = [-1, 0, 1, 2], L = [];
    for (let a = 0; a < 4; a++) { let p = 1; for (let b = 0; b < 4; b++) if (b !== a) p *= (f - xs[b]) / (xs[a] - xs[b]); L.push(p); }
    const l0 = T.lam[i] * 360 / 65536; let lam = 0, bet = 0, dist = 0;
    for (let a = 0; a < 4; a++) {
      let l = T.lam[i - 1 + a] * 360 / 65536; l = l0 + adiff(l, l0);
      lam += L[a] * l; bet += L[a] * T.bet[i - 1 + a] / T.bs;
      if (T.dist) dist += L[a] * (T.dist[i - 1 + a] + 350000);
    }
    return { lam: wrap(lam), bet, distKm: T.dist ? dist : null, src: 'swe' };
  }
  function makeTime(jdUT) { return A.MakeTime(jdUT - 2451545); }
  // geocentric apparent ecliptic (true equinox of date) coordinates
  function ecliptic(k, jdUT, time) {
    time = time || makeTime(jdUT);
    if (engine === 'swe') { const r = fromTable(k, time.tt + 2451545); if (r) return r; }
    const v = k === 'moon' ? A.GeoMoon(time) : A.GeoVector(A.Body[AEBODY[k]], time, true);
    const e = A.Ecliptic(v);
    return { lam: e.elon, bet: e.elat, distKm: k === 'moon' ? v.Length() * 149597870.7 : null, src: 'ae' };
  }

  /* ---------- frames ---------- */
  function sph2vec(latDeg, lonDeg, r, time) { return A.VectorFromSphere(new A.Spherical(latDeg, lonDeg, r), time); }
  function vec2radec(v) { const s = A.SphereFromVector(v); return { ra: wrap(s.lon), dec: s.lat }; }
  function hor(v) { const s = A.SphereFromVector(v); return { alt: s.lat, az: wrap(-s.lon) }; } // HOR: x=N, y=W, z=Zenith
  function refract(alt) {                       // Sæmundsson, degrees
    if (alt < -1.5) return alt;
    const h = Math.max(alt, -1.5);
    return alt + (1.02 / Math.tan((h + 10.3 / (h + 5.11)) * D2R)) / 60;
  }
  function frames(jdUT, obs) {
    const time = makeTime(jdUT);
    const ect2eqd = A.Rotation_ECT_EQD(time), eqd2ect = A.Rotation_EQD_ECT(time);
    const eqj2eqd = A.Rotation_EQJ_EQD(time), eqd2hor = A.Rotation_EQD_HOR(time, obs);
    const eqj2hor = A.CombineRotation(eqj2eqd, eqd2hor), ect2hor = A.CombineRotation(ect2eqd, eqd2hor);
    const pole = A.RotateVector(ect2eqd, sph2vec(90, 0, 1, time));          // ecliptic pole in EQD
    const eps = Math.acos(Math.max(-1, Math.min(1, pole.z))) * R2D;
    const gast = A.SiderealTime(time);
    return { time, jdUT, obs, ect2eqd, eqd2ect, eqj2eqd, eqd2hor, eqj2hor, ect2hor, eps, lst: wrap(gast * 15 + obs.longitude) };
  }
  function rot(R, v) { return A.RotateVector(R, v); }

  /* ---------- stars ---------- */
  let SKY = null, starCache = null;
  function initSky(s) { SKY = s; SKY.idxByHip = new Map(s.hip.map((h, i) => [h, i])); starCache = null; }
  // unit vectors of stars in EQJ (J2000 axes) at epoch, with linear proper motion
  function starVectorsEQJ(time) {
    const yrs = time.tt / 365.25;
    if (starCache && Math.abs(starCache.yrs - yrs) < 0.5) return starCache.v;
    const n = SKY.hip.length, out = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) {
      const cd = Math.cos(SKY.dec[i] * D2R) || 1e-9;
      const ra = (SKY.ra[i] + SKY.pmra[i] / 3.6e6 * yrs / cd) * D2R, de = (SKY.dec[i] + SKY.pmde[i] / 3.6e6 * yrs) * D2R;
      out[3 * i] = Math.cos(de) * Math.cos(ra); out[3 * i + 1] = Math.cos(de) * Math.sin(ra); out[3 * i + 2] = Math.sin(de);
    }
    starCache = { yrs, v: out }; return out;
  }
  function mulR(R, x, y, z) { const r = R.rot; return [r[0][0] * x + r[1][0] * y + r[2][0] * z, r[0][1] * x + r[1][1] * y + r[2][1] * z, r[0][2] * x + r[1][2] * y + r[2][2] * z]; }
  function starEQD(i, F) { const v = starVectorsEQJ(F.time); const q = mulR(F.eqj2eqd, v[3 * i], v[3 * i + 1], v[3 * i + 2]); return q; }
  function xyzToRaDec(q) { return { ra: wrap(Math.atan2(q[1], q[0]) * R2D), dec: Math.asin(Math.max(-1, Math.min(1, q[2]))) * R2D }; }
  function raDecToLam(ra, dec, eps) {
    const a = ra * D2R, d = dec * D2R, e = eps * D2R;
    return { lam: wrap(Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)) * R2D),
      bet: Math.asin(Math.sin(d) * Math.cos(e) - Math.cos(d) * Math.sin(e) * Math.sin(a)) * R2D };
  }
  function lamToRa(lam, eps) { const l = lam * D2R, e = eps * D2R; return wrap(Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) * R2D); }

  /* ---------- 宿 and 次 at an epoch ---------- */
  function xiuAt(F) {
    return XIU.map((x, k) => {
      const i = SKY.idxByHip.get(XIU_HIP[k]); const rd = xyzToRaDec(starEQD(i, F)); const ec = raDecToLam(rd.ra, rd.dec, F.eps);
      return { x, i, ra: rd.ra, dec: rd.dec, lam: ec.lam, bet: ec.bet };
    });
  }
  // mode 'ecl': 距星黄经 + 古度 (the reckoning that reproduces 江晓原、钮卫星's station ranges); 'eq': 赤道入宿度 hour circles
  function ciAt(F, mode, X) {
    X = X || xiuAt(F);
    const starts = CI.map(([n, k, d]) => {
      const lam = mode === 'eq' ? raDecToLam(wrap(X[k].ra + (d - 1) * GU), 0, F.eps).lam : wrap(X[k].lam + (d - 1) * GU);
      // for 'eq' the start is where the hour circle RA = X.ra + (d-1)° meets the ecliptic
      return { n, lam: mode === 'eq' ? hourCircleLam(wrap(X[k].ra + (d - 1) * GU), F.eps) : lam };
    });
    return starts.map((s, i) => ({ n: s.n, l0: s.lam, l1: starts[(i + 1) % 12].lam }));
  }
  function hourCircleLam(ra, eps) { const a = ra * D2R, e = eps * D2R; return wrap(Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(e)) * R2D); }
  function ciOf(lam, C) { for (const c of C) if (wrap(lam - c.l0) < wrap(c.l1 - c.l0)) return c.n; return '?'; }
  // 宿 and 入宿度 (古度): equatorial by RA, or ecliptic by λ
  function xiuOf(ra, lam, X, mode) {
    let best = null;
    for (const s of X) { const d = mode === 'eq' ? wrap(ra - s.ra) : wrap(lam - s.lam); if (!best || d < best.d) best = { x: s.x, d }; }
    return { x: best.x, du: best.d / GU };
  }

  /* ---------- bodies ---------- */
  function bodyState(k, F, topo = true) {
    const e = ecliptic(k, F.jdUT, F.time);
    const distAU = e.distKm ? e.distKm / 149597870.7 : 1;
    let v = rot(F.ect2eqd, sph2vec(e.bet, e.lam, distAU, F.time));
    if (k === 'moon' && topo) {
      const o = A.ObserverVector(F.time, F.obs, true);
      v = new A.Vector(v.x - o.x, v.y - o.y, v.z - o.z, F.time);
    }
    const rd = vec2radec(v), h = hor(rot(F.eqd2hor, v));
    return { k, name: CNAME[k], lam: e.lam, bet: e.bet, distKm: e.distKm, ra: rd.ra, dec: rd.dec, alt: h.alt, az: h.az, src: e.src };
  }
  function moonPhase(F) {
    const s = ecliptic('sun', F.jdUT, F.time), m = ecliptic('moon', F.jdUT, F.time);
    const el = wrap(m.lam - s.lam);
    const cosE = Math.cos(m.bet * D2R) * Math.cos((m.lam - s.lam) * D2R);
    return { elong: el, frac: (1 - cosE) / 2 };
  }
  function elongSM(jdUT) { const t = makeTime(jdUT); return adiff(ecliptic('moon', jdUT, t).lam, ecliptic('sun', jdUT, t).lam); }
  function newMoonNear(jdUT, dir) {      // dir = -1: last new moon at or before; +1: next after
    let j = jdUT, e0 = elongSM(j);
    for (let n = 0; n < 80; n++) {
      const j1 = j + dir * 0.5, e1 = elongSM(j1);
      const lo = dir < 0 ? j1 : j, hi = dir < 0 ? j : j1, elo = dir < 0 ? e1 : e0, ehi = dir < 0 ? e0 : e1;
      if (elo < 0 && ehi >= 0 && ehi - elo < 90) {
        let a = lo, b = hi; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (elongSM(m) < 0) a = m; else b = m; }
        return (a + b) / 2;
      }
      j = j1; e0 = e1;
    }
    return null;
  }
  function fullMoonNear(jdUT, dir) {
    let j = jdUT; const f = x => wrap(elongSM(x) + 360) ; let e0 = f(j);
    for (let n = 0; n < 80; n++) {
      const j1 = j + dir * 0.5, e1 = f(j1);
      const lo = dir < 0 ? j1 : j, hi = dir < 0 ? j : j1, elo = dir < 0 ? e1 : e0, ehi = dir < 0 ? e0 : e1;
      if (elo < 180 && ehi >= 180 && ehi - elo < 90) {
        let a = lo, b = hi; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (f(m) < 180) a = m; else b = m; }
        return (a + b) / 2;
      }
      j = j1; e0 = e1;
    }
    return null;
  }
  // lunar day number (初一 = local date of the astronomical new moon)
  function lunarDay(jdUT, lon) {
    const endOfDay = Math.floor(jdUT + lon / 360 + 0.5) + 0.5 - lon / 360 - 1e-6;   // a new moon later the same local day still makes it 初一
    const nm = newMoonNear(endOfDay, -1); if (nm === null) return null;
    const dayOf = j => Math.floor(j + lon / 360 + 0.5);
    return { day: dayOf(jdUT) - dayOf(nm) + 1, nm };
  }
  function hourAngle(k, jdUT, obs) {
    const F = frames(jdUT, obs); const b = bodyState(k, F, false);
    return adiff(F.lst, b.ra);
  }
  // upper transit of body k after jdFrom (within 26 h)
  function transitAfter(k, jdFrom, obs) {
    let j = jdFrom, h0 = hourAngle(k, j, obs);
    for (let n = 0; n < 54; n++) {
      const j1 = j + 0.5 / 24, h1 = hourAngle(k, j1, obs);
      if (h0 < 0 && h1 >= 0 && h1 - h0 < 90) {
        let a = j, b = j1; for (let q = 0; q < 26; q++) { const m = (a + b) / 2; if (hourAngle(k, m, obs) < 0) a = m; else b = m; }
        return (a + b) / 2;
      }
      j = j1; h0 = h1;
    }
    return null;
  }
  // visual magnitude (Astronomy Engine's photometric models; fine for visibility, not used for positions)
  function magOf(k, time) {
    if (k === 'sun') return -26.7;
    try { return A.Illumination(A.Body[AEBODY[k]], time).mag; } catch (e) { return k === 'moon' ? -10 : 1; }
  }
  // geometric altitude of body k; standard altitudes for rising: sun −0.833°, moon +0.125° (geocentric), others −0.567°
  const H0 = { sun: -0.833, moon: 0.125 };
  function altOf(k, jdUT, obs) { return bodyState(k, frames(jdUT, obs), false).alt; }
  function crossAfter(k, jdFrom, obs, rising, hours = 24) {
    const target = H0[k] ?? -0.567;
    let j = jdFrom, a0 = altOf(k, j, obs);
    for (let n = 0; n < hours * 4; n++) {
      const j1 = j + 0.25 / 24, a1 = altOf(k, j1, obs);
      if ((rising && a0 < target && a1 >= target) || (!rising && a0 > target && a1 <= target)) {
        let a = j, b = j1; for (let q = 0; q < 22; q++) { const m = (a + b) / 2; if ((altOf(k, m, obs) < target) === rising) a = m; else b = m; }
        return (a + b) / 2;
      }
      j = j1; a0 = a1;
    }
    return null;
  }
  // rise, upper transit and set of body k within the local civil day that starts at dayStartUT
  function riseTransitSet(k, dayStartUT, obs) {
    const tr = transitAfter(k, dayStartUT - 1e-6, obs);
    return { rise: crossAfter(k, dayStartUT, obs, true), transit: tr !== null && tr < dayStartUT + 1 ? tr : null, set: crossAfter(k, dayStartUT, obs, false) };
  }
  function sunAlt(jdUT, obs) { const F = frames(jdUT, obs); return bodyState('sun', F).alt; }
  function sunCross(jdFrom, obs, target, rising, hours = 26) {
    let j = jdFrom, a0 = sunAlt(j, obs);
    for (let n = 0; n < hours * 4; n++) {
      const j1 = j + 0.25 / 24, a1 = sunAlt(j1, obs);
      if ((rising && a0 < target && a1 >= target) || (!rising && a0 > target && a1 <= target)) {
        let a = j, b = j1; for (let q = 0; q < 24; q++) { const m = (a + b) / 2; const am = sunAlt(m, obs); if ((am < target) === rising) a = m; else b = m; }
        return (a + b) / 2;
      }
      j = j1; a0 = a1;
    }
    return null;
  }

  G.FZ = { A, GZ, GAN, ZHI, XIU, XIU_HIP, CI, BODIES, CNAME, wrap, adiff, jdFromJulian, julianFromJD, jdFromCal, calFromJD, GREG0, bc, ganzhiOfLocalDay, localStr,
    magOf, altOf, crossAfter, riseTransitSet,
    setDeltaT, deltaTsec, initEphem, setEngine, tableRange, ecliptic, frames, rot, sph2vec, hor, refract, initSky, starVectorsEQJ, mulR,
    starEQD, xyzToRaDec, raDecToLam, lamToRa, hourCircleLam, xiuAt, ciAt, ciOf, xiuOf, bodyState, moonPhase, elongSM, newMoonNear, fullMoonNear,
    lunarDay, hourAngle, transitAfter, sunAlt, sunCross, makeTime, GU, D2R, R2D,
    get SKY() { return SKY; }, get engine() { return engine; } };
})(typeof window !== 'undefined' ? window : globalThis);
