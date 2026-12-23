{
const FZ = window.FZ, A = FZ.A, D2R = Math.PI / 180, R2D = 180 / Math.PI;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- state ---------- */
const S = { lang: 'zh', y: -1043, m: 1, d: 9, min: 4 * 60 + 55, place: 'muye', lat: 35.40, lon: 114.10, az: 180, alt: 42, fov: 110, proj: 'stereo',
  L: { atm: 1, ground: 1, grid: 1, eqg: 0, ecl: 1, eq: 0, mer: 0, xiu: 0, mw: 1, cn: 1, w: 0, lab: 1, refr: 1, zp: 1 },
  eng: 'swe', dtm: 'swe', dto: 0, ci: 'ecl', yr: 1044, scene: 'j2', rate: 0, lastRate: 60, sel: null, track: false, trail: null };

/* ---------- language ---------- */
const L = (zh, en) => S.lang === 'en' ? en : zh;
const EN = () => S.lang === 'en';
const GAN_PY = ['jiǎ', 'yǐ', 'bǐng', 'dīng', 'wù', 'jǐ', 'gēng', 'xīn', 'rén', 'guǐ'], ZHI_PY = ['zǐ', 'chǒu', 'yín', 'mǎo', 'chén', 'sì', 'wǔ', 'wèi', 'shēn', 'yǒu', 'xū', 'hài'];
const XIU_PY = ['Jiǎo', 'Kàng', 'Dī', 'Fáng', 'Xīn', 'Wěi', 'Jī', 'Dǒu', 'Niú', 'Nǚ', 'Xū', 'Wēi', 'Shì', 'Bì', 'Kuí', 'Lóu', 'Wèi', 'Mǎo', 'Bì', 'Zī', 'Shēn', 'Jǐng', 'Guǐ', 'Liǔ', 'Xīng', 'Zhāng', 'Yì', 'Zhěn'];
const CI_PY = { '星紀': 'Xīngjì', '玄枵': 'Xuánxiāo', '娵訾': 'Jūzī', '降婁': 'Jiànglóu', '大梁': 'Dàliáng', '實沈': 'Shíchén', '鶉首': 'Chúnshǒu', '鶉火': 'Chúnhuǒ', '鶉尾': 'Chúnwěi', '壽星': 'Shòuxīng', '大火': 'Dàhuǒ', '析木': 'Xīmù' };
const BN = { sun: ['日', '太陽', 'Sun', 'Rì'], moon: ['月', '月亮', 'Moon', 'Yuè'], mercury: ['辰星', '水星', 'Mercury', 'Chénxīng'], venus: ['太白', '金星', 'Venus', 'Tàibái'],
  mars: ['熒惑', '火星', 'Mars', 'Yínghuò'], jupiter: ['歲星', '木星', 'Jupiter', 'Suìxīng'], saturn: ['鎮星', '土星', 'Saturn', 'Zhènxīng'] };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const gzPy = gz => { const i = FZ.GZ.indexOf(gz); return i < 0 ? gz : GAN_PY[i % 10] + ZHI_PY[i % 12]; };
const gzName = gz => EN() ? gzPy(gz) + ' ' + gz : gz;                    // jiǎzǐ 甲子
const xiuPy = x => XIU_PY[FZ.XIU.indexOf(x)] || x;
const xiuName = x => EN() ? xiuPy(x) + ' ' + x : x;
const ciName = n => EN() ? (CI_PY[n] || n) + ' ' + n : n;
const bodyName = k => EN() ? BN[k][2] : BN[k][0];
const yearStr = y => EN() ? (y <= 0 ? (1 - y) + ' BC' : 'AD ' + y) : (y <= 0 ? '前' + (1 - y) : '公元' + y);
const dateStr = (y, m, d) => EN() ? `${d} ${MON[m - 1]} ${yearStr(y)}` : `${yearStr(y)}年${m}月${d}日`;
const dateDot = (y, m, d) => EN() ? `${d} ${MON[m - 1]} ${yearStr(y)}` : `${yearStr(y)}.${m}.${d}`;
const dayMon = (m, d) => EN() ? `${d} ${MON[m - 1]}` : `${m}.${d}`;
const hm = h => { let mi = Math.round(h * 60); if (mi >= 1440) mi = 1439; return pad(Math.floor(mi / 60)) + ':' + pad(mi % 60); };
function jdStr(jd, lon, withTime = true, withYear = true) { const t = FZ.calFromJD(jd + lon / 360); return (withYear ? dateDot(t.y, t.m, t.d) : dayMon(t.m, t.d)) + (withTime ? ' ' + hm(t.h) : ''); }
const FONTS = { zh: ['"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', '"Noto Serif TC","Songti TC",serif'],
  en: ['"Noto Sans","Segoe UI",Roboto,Arial,"Liberation Sans","Noto Sans TC","PingFang TC",sans-serif', '"Noto Serif",Georgia,"Times New Roman","Liberation Serif","Noto Serif TC","Songti TC",serif'] };
let SANS = FONTS.zh[0], SERIF = FONTS.zh[1];

const PL = {
  fenghao: { n: ['西安（豐鎬）', 'Xi’an (Fēng–Hào)'], lat: 34.27, lon: 108.95 },
  muye: { n: ['牧野（近似）', 'Mùyě (approx.)'], lat: 35.40, lon: 114.10 },
  mengjin: { n: ['孟津', 'Mèngjīn'], lat: 34.83, lon: 112.43 },
  yinxu: { n: ['殷墟（安陽）', 'Yīnxū (Ānyáng)'], lat: 36.12, lon: 114.32 },
  custom: { n: ['自定經緯度', 'Custom'], lat: 34.5, lon: 110 }
};
const plName = k => L(PL[k].n[0], PL[k].n[1]);
// scenes: y = astronomical year
const SCENES = [
  { id: 'j1', t: ['江圖一：出師前日', 'Jiāng’s chart 1: the day before the march'], y: -1044, m: 12, d: 3, h: '05:30', p: 'fenghao', az: 100, alt: 28, fov: 105,
    n: ['《回天》卷首圖1：前1045年12月3日，西安地方時5:30向東。殘月在天駟（房宿）之上，歲星在東方高處。', 'Huítiān, frontispiece 1: 3 December 1045 BC, 5:30 local time at Xi’an, looking east. The waning Moon stands over the Heavenly Team (lodge Fáng) and Jupiter is high in the east.'] },
  { id: 'j2', t: ['江圖二：牧野之晨', 'Jiāng’s chart 2: the morning of Mùyě'], y: -1043, m: 1, d: 9, h: '04:55', p: 'muye', az: 180, alt: 42, fov: 110,
    n: ['《回天》卷首圖2：前1044年1月9日甲子，牧野地方時4:55向南。歲星上中天，高約60°。', 'Huítiān, frontispiece 2: 9 January 1044 BC, a jiǎzǐ day, 4:55 at Mùyě looking south. Jupiter is on the meridian about 60° up.'] },
  { id: 'gc', t: ['斷代工程：前1046.1.20', 'The Project: 20 Jan 1046 BC'], y: -1045, m: 1, d: 20, h: '05:00', p: 'muye', az: 250, alt: 30, fov: 110,
    n: ['工程所定甲子日清晨。歲星已於前一日23:50上中天，此刻偏西，歲在鶉火。', 'Dawn on the Project’s jiǎzǐ day. Jupiter crossed the meridian at 23:50 the night before and is now in the west; it is in Chúnhuǒ.'] },
  { id: 'pk', t: ['班大為：前1046春', 'Pankenier: spring 1046 BC'], y: -1045, m: 3, d: 21, h: '04:30', p: 'muye', az: 250, alt: 30, fov: 110,
    n: ['Pankenier 2013 作「1046 BCE 3月20日」；按儒略曆該日為癸亥，甲子為3月21日（1月20日後六十日）。歲星於3月18日留於鶉火，近星宿一。', 'Pankenier 2013 gives “20 March 1046 BCE”; in the Julian calendar that day is guǐhài and jiǎzǐ is 21 March, sixty days after 20 January. Jupiter stood stationary in Chúnhuǒ on 18 March, near Alphard.'] },
  { id: 'rt', t: ['歲星留逆：前1047冬—前1046春', 'Jupiter retrograde, winter 1047 to spring 1046 BC'], y: -1045, m: 1, d: 19, h: '23:50', p: 'muye', az: 180, alt: 62, fov: 75, trail: 'jupiter', sel: 'jupiter',
    n: ['打開歲星前後各220日的軌跡：前1047年冬歲星留而逆行，前1046年春再留轉順行，整段都在鶉火之內。班大為以歲星逆行解釋孟津觀兵而還；倪德衛駁之，以為逆行年年都有，古人可以預知（Riddle pp.27–30）。按 ▶ 可看它走一遍。', 'Jupiter’s path for 220 days either side: it turned retrograde in the winter of 1047 BC and direct again in spring 1046, inside Chúnhuǒ throughout. Pankenier explains the aborted Mèngjīn campaign by this retrograde motion; Nivison objects that it happens every year and could be foreseen (Riddle, pp.27–30). Press ▶ to watch it move.'] },
  { id: 'n83', t: ['倪德衛1983：前1045.1.15', 'Nivison 1983: 15 Jan 1045 BC'], y: -1044, m: 1, d: 15, h: '02:35', p: 'muye', az: 180, alt: 45, fov: 110,
    n: ['倪德衛早年定「二月甲子」為前1045年1月15日。歲星02:35上中天，在鶉尾；曆日為月末（合四分說）。', 'Nivison’s early date for “2nd month, jiǎzǐ”. Jupiter transits at 02:35, in Chúnwěi; the day falls at the end of the lunar month, as the four-quarter reading needs.'] },
  { id: 'n40', t: ['倪德衛晚年：前1040清明', 'Nivison’s final date: Qīngmíng 1040 BC'], y: -1039, m: 4, d: 18, h: '05:00', p: 'muye', az: 120, alt: 20, fov: 110,
    n: ['倪德衛後定前1040年4月18日（清明）甲子。歲星在玄枵，日出後才上中天。', 'Nivison’s later date, 18 April 1040 BC, jiǎzǐ and Qīngmíng day. Jupiter is in Xuánxiāo and does not transit until after sunrise.'] },
  { id: 'lx', t: ['劉歆甲子之實況', 'The real sky on Liú Xīn’s jiǎzǐ'], y: -1122, m: 12, d: 30, h: '05:00', p: 'muye', az: 200, alt: 30, fov: 110,
    n: ['劉歆「二月五日甲子」換算為前1123年12月30日（《回天》p.137）。實際歲在娵訾，不在鶉火。', 'Liú Xīn’s “2nd month, 5th day, jiǎzǐ” converts to 30 December 1123 BC (Huítiān p.137). Jupiter was really in Jūzī, not Chúnhuǒ.'] },
  { id: 'wx', t: ['前1059五星聚', 'The conjunction of 1059 BC'], y: -1058, m: 5, d: 28, h: '20:00', p: 'fenghao', az: 290, alt: 15, fov: 90,
    n: ['班大為所論前1059年5月末黃昏西天五星密聚（鶉首、近「鳥喙」）。', 'The close gathering of the five planets in the western sky at dusk in late May 1059 BC that Pankenier takes as the sign of the mandate (in Chúnshǒu, by the “beak” of the Bird).'] },
  { id: 'ch', t: ['前1047歲在鶉火', '1047 BC: Jupiter in Chúnhuǒ'], y: -1046, m: 11, d: 16, h: '05:30', p: 'mengjin', az: 230, alt: 35, fov: 110,
    n: ['《回天》以「歲在鶉火」指前1047年孟津之會。按江式次界，歲星自前1047年8月2日入鶉火，11月16日留，至前1046年9月18日方出。', 'Huítiān reads “Jupiter in Chúnhuǒ” as the Mèngjīn assembly of 1047 BC. With Jiāng’s boundaries Jupiter entered Chúnhuǒ on 2 August 1047, stood stationary on 16 November, and left only on 18 September 1046.'] },
  { id: 'x1', t: ['星在天黿（昏）', 'Mercury in Tiānyuán (evening)'], y: -1044, m: 12, d: 22, h: '17:50', p: 'fenghao', az: 235, alt: 12, fov: 90,
    n: ['前1045年12月21日後，辰星入玄枵、距日過18°，黃昏可見（《回天》稱可見5日）。', 'After 21 December 1045 BC Mercury is in Xuánxiāo and more than 18° from the Sun, visible at dusk (for five days, says Huítiān).'] },
  { id: 'x2', t: ['星在天黿（晨）', 'Mercury in Tiānyuán (morning)'], y: -1043, m: 2, d: 12, h: '06:20', p: 'fenghao', az: 125, alt: 12, fov: 90,
    n: ['前1044年2月4日至24日辰星再入玄枵，距日20°–27°，為晨星。', 'From 4 to 24 February 1044 BC Mercury is again in Xuánxiāo, 20°–27° from the Sun, as a morning star.'] }
];
const LAYERS = [['atm', '大氣（天光與消光）', 'Atmosphere (sky light, extinction)'], ['ground', '地面', 'Ground'], ['grid', '地平網格', 'Horizontal grid'], ['eqg', '赤道網格', 'Equatorial grid'], ['ecl', '黃道', 'Ecliptic'], ['eq', '天赤道', 'Equator'], ['mer', '子午線', 'Meridian'], ['zp', '天頂與天極', 'Zenith and celestial pole'], ['xiu', '二十八宿經線', 'Lodge hour circles'], ['mw', '銀河', 'Milky Way'], ['cn', '中國星官', 'Chinese asterisms'], ['w', '西方星座', 'Western constellations'], ['lab', '名稱', 'Labels'], ['refr', '大氣折射', 'Refraction']];
const LBAR = [['cn', '星官', 'Asterisms', 'C'], ['w', '西方星座', 'Constell.', 'W'], ['lab', '名稱', 'Labels', 'V'], ['grid', '地平網', 'Az grid', 'Z'], ['eqg', '赤道網', 'Eq grid', 'E'], ['ecl', '黃道', 'Ecliptic', ','], ['eq', '天赤道', 'Equator', '.'], ['mer', '子午線', 'Meridian', ';'], ['zp', '天頂・天極', 'Zenith, pole', 'N'], ['xiu', '宿經線', 'Lodges', 'X'], ['mw', '銀河', 'Milky Way', 'M'], ['ground', '地面', 'Ground', 'G'], ['atm', '大氣', 'Atmosph.', 'A'], ['refr', '折射', 'Refraction', 'R']];

let ready = false, F = null, BOD = null, X = null, C = null, MAG = {};
const cv = $('sky'), ctx = cv.getContext('2d'), bandCv = $('band'), bctx = bandCv.getContext('2d');
let W = 0, H = 0, DPR = 1, hits = [];

/* ---------- time ---------- */
function obs() { return new A.Observer(S.lat, S.lon, 0); }
function jdUT() { return FZ.jdFromCal(S.y, S.m, S.d, S.min / 60 - S.lon / 15); }
function setFromJD(j) { const t = FZ.calFromJD(j + S.lon / 360); S.y = t.y; S.m = t.m; S.d = t.d; S.min = Math.min(1439.9999, t.h * 60); }
function hhmm(jd, lon) { return hm(FZ.calFromJD(jd + lon / 360).h); }
function dayStartUT() { const j = jdUT(); return Math.floor(j + S.lon / 360 + 0.5) - 0.5 - S.lon / 360; }
function shichen(min) { const h = (min / 60 + 1) % 24, i = Math.floor(h / 2), first = h % 2 < 1; return EN() ? `${ZHI_PY[i]} hour (${first ? '1st' : '2nd'} half)` : FZ.ZHI[i] + (first ? '初' : '正'); }
function twilight(sa, am) {
  if (sa >= 6) return L('白晝', 'day'); if (sa >= -0.833) return am ? L('日出', 'sunrise') : L('日落', 'sunset');
  if (sa >= -6) return am ? L('民用晨光', 'civil dawn') : L('民用昏影', 'civil dusk'); if (sa >= -12) return am ? L('航海晨光', 'nautical dawn') : L('航海昏影', 'nautical dusk');
  if (sa >= -18) return am ? L('天文晨光', 'astronomical dawn') : L('天文昏影', 'astronomical dusk'); return L('夜', 'night');
}

/* ---------- projection ---------- */
const PROJ = {
  stereo: { n: ['球極投影（Stellarium 默認）', 'Stereographic (Stellarium default)'], R: t => 2 * Math.tan(t / 2), Ri: r => 2 * Math.atan(r / 2), max: 2.15, fmax: 220 },
  fish: { n: ['魚眼（等距方位）', 'Fisheye (equidistant)'], R: t => t, Ri: r => r, max: 3.05, fmax: 330 },
  persp: { n: ['透視（針孔）', 'Perspective'], R: t => Math.tan(t), Ri: r => Math.atan(r), max: 1.40, fmax: 140 }
};
const P = () => PROJ[S.proj] || PROJ.stereo;
const clampFov = f => clamp(f, 1, P().fmax);
let B = null, sc = 1, cx = 0, cy = 0;
function basis() {
  const a = S.az * D2R, h = S.alt * D2R;
  const f = [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)], r = [Math.cos(a), -Math.sin(a), 0];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  B = { f, r, u }; sc = (W / 2) / P().R(clampFov(S.fov) * D2R / 2); cx = W / 2; cy = H / 2;
}
function enu(az, alt) { const a = az * D2R, h = alt * D2R; return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)]; }
function projENU(p) {
  const pr = P(), z = p[0] * B.f[0] + p[1] * B.f[1] + p[2] * B.f[2], th = Math.acos(clamp(z, -1, 1));
  if (th > pr.max) return null;
  const x = p[0] * B.r[0] + p[1] * B.r[1] + p[2] * B.r[2], y = p[0] * B.u[0] + p[1] * B.u[1] + p[2] * B.u[2], s = Math.sin(th);
  const k = s < 1e-9 ? 1 : pr.R(th) / s;
  return [cx + sc * k * x, cy - sc * k * y];
}
function projAA(az, alt) { return projENU(enu(az, S.L.refr ? FZ.refract(alt) : alt)); }
// HOR vector (x=N,y=W,z=Z) -> az/alt
function horAA(q) { return { alt: Math.asin(clamp(q[2], -1, 1)) * R2D, az: FZ.wrap(Math.atan2(-q[1], q[0]) * R2D) }; }
function onScreen(p, m = 40) { return p && p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m; }

/* ---------- compute ---------- */
function compute() {
  F = FZ.frames(jdUT(), obs());
  BOD = FZ.BODIES.map(k => FZ.bodyState(k, F, true));
  X = FZ.xiuAt(F); C = FZ.ciAt(F, S.ci, X);
  for (const k of FZ.BODIES) MAG[k] = FZ.magOf(k, F.time);
}
const BCOL = { sun: '#ffd36b', moon: '#f4efe2', mercury: '#c9c3b8', venus: '#fff6d8', mars: '#ff7b5c', jupiter: '#ffe2a8', saturn: '#e8d39a' };
function starColor(bv) { if (bv < 0) return '#bcd0ff'; if (bv < 0.4) return '#e6edff'; if (bv < 0.8) return '#fff4e0'; if (bv < 1.2) return '#ffe1b8'; return '#ffc79a'; }
function rmag(m) { return Math.max(0.6, (6.4 - m) * 0.62) * Math.sqrt(110 / Math.max(S.fov, 25)) ** 0.5; }

/* ---------- sky brightness model ---------- */
function KF(tab, x) {
  if (x <= tab[0][0]) return tab[0].slice(1);
  for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const a = tab[i - 1], b = tab[i], k = (x - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); }
  return tab[tab.length - 1].slice(1);
}
const SKYZ = [[-90, 2, 3, 8], [-18, 3, 5, 12], [-12, 7, 11, 26], [-6, 20, 34, 72], [-2, 38, 62, 118], [0, 48, 82, 142], [5, 56, 100, 176], [15, 52, 106, 192], [90, 42, 102, 204]];
const SKYH = [[-90, 5, 7, 15], [-18, 8, 11, 22], [-12, 20, 24, 46], [-6, 72, 62, 84], [-2, 168, 112, 92], [0, 206, 142, 100], [5, 192, 182, 178], [15, 166, 196, 226], [90, 160, 196, 232]];
const TWI = [[-20, 0], [-12, 0.12], [-6, 0.55], [-2, 1], [1, 0.9], [5, 0.45], [12, 0.08], [20, 0]];
const DAYA = [[-2, 0], [3, 0.6], [10, 1]];
// naked-eye limiting magnitude at the zenith vs solar altitude (rough, for display only)
const LIM = [[-90, 6.4], [-18, 6.4], [-15, 5.8], [-12, 5.0], [-9, 4.0], [-6, 2.8], [-3, 1.2], [0, -0.5], [3, -2.0], [8, -3.2], [20, -3.8], [90, -4.0]];
const KEXT = 0.28;   // mag per airmass
function airmass(alt) { const h = Math.max(alt, -1); return 1 / (Math.sin(h * D2R) + 0.50572 * Math.pow(h + 6.07995, -1.6364)); }
function skyState() {
  const sun = BOD[0], moon = BOD[1], h = sun.alt, ph = FZ.moonPhase(F);
  const mk = moon.alt > 0 ? Math.pow(ph.frac, 1.5) * Math.pow(Math.sin(moon.alt * D2R), 0.4) : 0;
  const atm = !!S.L.atm;
  let L0 = atm ? KF(LIM, h)[0] : 6.6;
  if (atm) L0 -= 1.5 * mk * clamp((-h - 4) / 10, 0, 1);
  return { h, mk, atm, L0, sunV: enu(sun.az, sun.alt), moonV: enu(moon.az, moon.alt) };
}
function effMag(m, alt, st) { return st.atm ? m + KEXT * (airmass(alt) - 1) : m; }
const skyCv = document.createElement('canvas'), sctx = skyCv.getContext('2d'); let skyImg = null;
function drawAtmos(st) {
  if (!st.atm) { ctx.fillStyle = '#03050b'; ctx.fillRect(0, 0, W, H); return; }
  const sw = Math.max(48, Math.round(W / 7)), sh = Math.max(32, Math.round(H / 7));
  if (skyCv.width !== sw || skyCv.height !== sh || !skyImg) { skyCv.width = sw; skyCv.height = sh; skyImg = sctx.createImageData(sw, sh); }
  const d = skyImg.data, Z = KF(SKYZ, st.h), Hz = KF(SKYH, st.h), tw = KF(TWI, st.h)[0], da = KF(DAYA, st.h)[0];
  const pr = P(), f = B.f, r = B.r, u = B.u, sv = st.sunV, mv = st.moonV, mk = st.mk, night = clamp((-st.h - 6) / 6, 0, 1);
  const gx = W / sw, gy = H / sh;
  let o = 0;
  for (let j = 0; j < sh; j++) {
    const Y = (cy - (j + 0.5) * gy) / sc;
    for (let i = 0; i < sw; i++, o += 4) {
      const Xs = ((i + 0.5) * gx - cx) / sc, rho = Math.sqrt(Xs * Xs + Y * Y), th = pr.Ri(rho);
      if (th > pr.max) { d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = 255; continue; }
      const s = Math.sin(th), c = Math.cos(th), ux = rho > 1e-12 ? Xs / rho : 0, uy = rho > 1e-12 ? Y / rho : 0;
      const vx = c * f[0] + s * (ux * r[0] + uy * u[0]), vy = c * f[1] + s * (ux * r[1] + uy * u[1]), vz = c * f[2] + s * (ux * r[2] + uy * u[2]);
      const sa = vz > 0 ? vz : 0, w = Math.pow(1 - sa, 2.4);
      let R = Z[0] + (Hz[0] - Z[0]) * w, G = Z[1] + (Hz[1] - Z[1]) * w, Bc = Z[2] + (Hz[2] - Z[2]) * w;
      const gam = Math.acos(clamp(vx * sv[0] + vy * sv[1] + vz * sv[2], -1, 1));
      if (tw > 0) { const I = tw * Math.exp(-gam / 0.55) * (0.3 + 0.7 * w); R += 250 * I; G += 120 * I; Bc += 40 * I; }
      if (da > 0) { const I = da * Math.exp(-gam / 0.09) * 0.9; R += 255 * I; G += 248 * I; Bc += 225 * I; }
      if (mk > 0) {
        const gm = Math.acos(clamp(vx * mv[0] + vy * mv[1] + vz * mv[2], -1, 1));
        const I = mk * night * (0.6 - 0.25 * w), J = mk * Math.exp(-gm / 0.08);
        R += 18 * I + 60 * J; G += 26 * I + 60 * J; Bc += 48 * I + 64 * J;
      }
      d[o] = R; d[o + 1] = G; d[o + 2] = Bc; d[o + 3] = 255;
    }
  }
  sctx.putImageData(skyImg, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(skyCv, 0, 0, W, H); ctx.restore();
}

/* ---------- drawing ---------- */
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const bw = bandCv.clientWidth, bh = bandCv.clientHeight; bandCv.width = bw * DPR; bandCv.height = bh * DPR; bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
function polyline(pts, close) {
  let pen = false; ctx.beginPath(); let prev = null;
  for (const p of pts) {
    if (!p || (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > W * 0.6)) { pen = false; prev = p; continue; }
    if (!pen) { ctx.moveTo(p[0], p[1]); pen = true; } else ctx.lineTo(p[0], p[1]);
    prev = p;
  }
  if (close) ctx.closePath();
  ctx.stroke();
}
function eqdPt(ra, de) { const a = ra * D2R, d = de * D2R; const q = FZ.mulR(F.eqd2hor, Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)); const aa = horAA(q); return projAA(aa.az, aa.alt); }
function drawSky() {
  if (!ready) return;
  basis(); hits = [];
  const st = skyState(), sa = st.h, en = EN();
  drawAtmos(st);
  const dimL = st.atm ? clamp((st.L0 - 0.5) / 4.5, 0.35, 1) : 1;      // lines and labels fade in daylight but stay legible
  const eqj2hor = F.eqj2hor;
  // Milky Way
  const mwA = st.atm ? clamp((st.L0 - 4) / 2.2, 0, 1) : 1;
  if (S.L.mw && SKYD.mw && mwA > 0.02) {
    ctx.fillStyle = `rgba(150,170,220,${0.05 * mwA})`;
    for (const level of SKYD.mw) for (const ring of level) {
      ctx.beginPath(); let ok = 0, first = true;
      for (const [ra, de] of ring) {
        const v = radecVec(ra, de); const q = FZ.mulR(eqj2hor, v[0], v[1], v[2]); const aa = horAA(q), e = enu(aa.az, aa.alt);
        const p = e[0] * B.f[0] + e[1] * B.f[1] + e[2] * B.f[2] < -0.55 ? null : projAA(aa.az, aa.alt);   // rings reaching behind the viewer would fill inside-out
        if (!p) { ok = -1e9; break; }
        if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]); ok++;
      }
      if (ok > 2) { ctx.closePath(); ctx.fill(); }
    }
  }
  ctx.lineWidth = 1;
  // horizontal grid
  if (S.L.grid) {
    ctx.strokeStyle = `rgba(150,165,205,${0.26 * (0.6 + 0.4 * dimL)})`;
    for (let alt = 10; alt < 90; alt += 10) { const pts = []; for (let az = 0; az <= 360; az += 2) pts.push(projENU(enu(az, alt))); polyline(pts); }
    for (let az = 0; az < 360; az += 15) { const pts = []; for (let alt = 0; alt <= 80; alt += 2) pts.push(projENU(enu(az, alt))); polyline(pts); }
    ctx.fillStyle = 'rgba(175,185,209,0.8)'; ctx.font = '11px sans-serif';
    for (let alt = 10; alt < 90; alt += 20) { const p = projENU(enu(S.az, alt)); if (onScreen(p, 0)) ctx.fillText(alt + '°', p[0] + 4, p[1] - 3); }
  }
  // equatorial grid
  if (S.L.eqg) {
    ctx.strokeStyle = 'rgba(111,143,216,0.34)';
    for (let de = -80; de <= 80; de += 10) { if (!de) continue; const pts = []; for (let ra = 0; ra <= 360; ra += 3) pts.push(eqdPt(ra, de)); polyline(pts); }
    for (let ra = 0; ra < 360; ra += 15) { const pts = []; for (let de = -88; de <= 88; de += 4) pts.push(eqdPt(ra, de)); polyline(pts); }
    ctx.fillStyle = 'rgba(150,175,235,0.85)'; ctx.font = '11px sans-serif';
    for (let ra = 0; ra < 360; ra += 15) { const p = eqdPt(ra, 0); if (onScreen(p, 0)) ctx.fillText((ra / 15) + 'h', p[0] + 3, p[1] - 3); }
    for (let de = -60; de <= 80; de += 20) { const p = eqdPt(F.lst, de); if (onScreen(p, 0)) ctx.fillText(de + '°', p[0] + 3, p[1] + 12); }
  }
  // equator
  if (S.L.eq) {
    ctx.strokeStyle = 'rgba(111,143,216,0.65)'; ctx.setLineDash([2, 4]);
    const pts = []; for (let ra = 0; ra <= 360; ra += 2) pts.push(eqdPt(ra, 0));
    polyline(pts); ctx.setLineDash([]);
  }
  // meridian
  if (S.L.mer) {
    ctx.strokeStyle = 'rgba(220,202,160,0.55)';
    const pts = []; for (let a = 0; a <= 90; a += 1) pts.push(projENU(enu(180, a))); for (let a = 90; a >= 0; a -= 1) pts.push(projENU(enu(0, a)));
    polyline(pts);
    const p = projENU(enu(180, 30)); if (onScreen(p, 0) && S.L.lab) { ctx.fillStyle = 'rgba(220,202,160,0.85)'; ctx.font = '12px ' + SANS; ctx.fillText(L('子午線', 'meridian'), p[0] + 5, p[1]); }
  }
  // xiu hour circles
  if (S.L.xiu) {
    ctx.strokeStyle = 'rgba(236,90,51,0.3)';
    for (const s of X) { const pts = []; for (let de = -70; de <= 70; de += 3) pts.push(eqdPt(s.ra, de)); polyline(pts); }
  }
  // ecliptic
  if (S.L.ecl) {
    ctx.strokeStyle = 'rgba(236,90,51,0.8)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.2;
    const pts = []; for (let l = 0; l <= 360; l += 1.5) pts.push(eclPt(l, 0));
    polyline(pts); ctx.setLineDash([]); ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(236,90,51,0.9)'; ctx.fillStyle = 'rgba(255,138,99,0.95)'; ctx.font = '13px ' + SERIF;
    for (const c of C) {
      const p1 = eclPt(c.l0, -1.6), p2 = eclPt(c.l0, 1.6);
      if (p1 && p2 && onScreen(p1, 0)) { ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
      const mid = FZ.wrap(c.l0 + FZ.wrap(c.l1 - c.l0) / 2), pm = eclPt(mid, -3.2);
      if (S.L.lab && onScreen(pm, 0)) { const t = en ? CI_PY[c.n] : c.n; ctx.fillText(t, pm[0] - ctx.measureText(t).width / 2, pm[1]); }
    }
  }
  // star positions
  const sv = FZ.starVectorsEQJ(F.time), n = SKYD.hip.length;
  const SP = new Array(n);
  for (let i = 0; i < n; i++) {
    const q = FZ.mulR(eqj2hor, sv[3 * i], sv[3 * i + 1], sv[3 * i + 2]); const aa = horAA(q);
    SP[i] = { aa, p: projAA(aa.az, aa.alt) };
  }
  const drawLines = (set, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    for (const c of set) for (const seg of c.l) {
      ctx.beginPath(); let prev = null;
      for (const i of seg) { const p = SP[i].p; if (p && prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < W * 0.5) { ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); } prev = p; }
      ctx.stroke();
    }
  };
  if (S.L.w) drawLines(SKYD.wLines, `rgba(120,150,225,${0.6 * dimL})`);
  if (S.L.cn) drawLines(SKYD.cnLines, `rgba(225,206,165,${0.55 * dimL})`);
  // stars: naked-eye visibility with sky brightness and extinction
  const fovLim = S.fov > 140 ? 5.0 : S.fov > 90 ? 5.6 : 6.4, Lm = Math.min(st.L0, fovLim);
  for (let i = 0; i < n; i++) {
    const m = SKYD.mag[i]; if (m > Lm) continue;
    const aa = SP[i].aa; if (S.L.ground && aa.alt < -0.6) continue;
    const p = SP[i].p; if (!onScreen(p, 6)) continue;
    const me = effMag(m, aa.alt, st), vis = Lm - me; if (vis <= 0) continue;
    const r = rmag(me), col = starColor(SKYD.bv[i]);
    ctx.globalAlpha = Math.min(1, 0.25 + vis / 1.5);
    if (me < 1.3) { const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3.2); g.addColorStop(0, col); g.addColorStop(0.35, col + '55'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r * 3.2, 0, 6.2832); ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.2832); ctx.fill();
    if (me < 4.6) hits.push({ x: p[0], y: p[1], kind: 'star', i });
  }
  ctx.globalAlpha = 1;
  // asterism labels
  if (S.L.lab) {
    ctx.font = '12px ' + SANS;
    if (S.L.cn) {
      ctx.fillStyle = `rgba(225,206,165,${0.9 * dimL})`;
      for (const c of SKYD.cnLines) {
        if (!c.p || (c.r > 1 && S.fov > 120) || (c.r > 2 && S.fov > 70)) continue;
        const v = radecVec(c.p[0], c.p[1]); const q = FZ.mulR(eqj2hor, v[0], v[1], v[2]); const aa = horAA(q);
        if (S.L.ground && aa.alt < 0) continue; const p = projAA(aa.az, aa.alt);
        if (onScreen(p, 0)) ctx.fillText(en ? (c.en || c.n) : c.n, p[0], p[1]);
      }
    }
    if (S.L.w) {
      ctx.fillStyle = `rgba(150,175,235,${0.9 * dimL})`; ctx.font = 'italic 12px serif';
      for (const c of SKYD.wLines) {
        if (!c.p) continue; const v = radecVec(c.p[0], c.p[1]); const q = FZ.mulR(eqj2hor, v[0], v[1], v[2]); const aa = horAA(q);
        if (S.L.ground && aa.alt < 0) continue; const p = projAA(aa.az, aa.alt);
        if (onScreen(p, 0)) ctx.fillText(c.id, p[0], p[1]);
      }
    }
  }
  // 28 xiu determinatives
  ctx.font = '600 14px ' + SERIF;
  for (const s of X) {
    const p = SP[s.i].p; if (!onScreen(p, 0) || (S.L.ground && SP[s.i].aa.alt < -0.6)) continue;
    ctx.strokeStyle = `rgba(236,90,51,${0.95 * (0.5 + 0.5 * dimL)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], rmag(SKYD.mag[s.i]) + 3, 0, 6.2832); ctx.stroke();
    if (S.L.lab) { ctx.fillStyle = '#ff8a63'; ctx.fillText(en ? xiuPy(s.x) + ' ' + s.x : s.x, p[0] + 6, p[1] + 14); }
    hits.push({ x: p[0], y: p[1], kind: 'star', i: s.i, xiu: s.x });
  }
  // planet trail (fixed to the stars: ecliptic positions drawn in tonight's frame)
  const T = trail();
  if (T) {
    ctx.strokeStyle = BCOL[T.k] + 'aa'; ctx.lineWidth = 1.6;
    polyline(T.pts.map(q => eclPt(q[1], q[2]))); ctx.lineWidth = 1;
    const every = T.k === 'moon' ? Math.round(1 / T.step) : Math.round(30 / T.step), ic = Math.round(T.span / T.step), used = [];
    const free = (p, w) => !used.some(u => Math.abs(u[0] - p[0]) < (w + u[2]) / 2 + 6 && Math.abs(u[1] - p[1]) < 16);
    ctx.fillStyle = '#fff2d0'; ctx.font = '700 12px ' + SANS;
    for (const q of T.sta) { const p = eclPt(q[1], q[2]); if (onScreen(p, 0)) { const t = L('留 ', 'stat. ') + shortDate(q[0]), w = ctx.measureText(t).width; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 6.2832); ctx.fill(); ctx.fillText(t, p[0] + 6, p[1] - 6); used.push([p[0] + 6 + w / 2, p[1] - 6, w]); } }
    ctx.font = '12px ' + SANS; ctx.fillStyle = BCOL[T.k];
    T.pts.forEach((q, i) => {
      if ((i - ic) % every) return; const p = eclPt(q[1], q[2]); if (!onScreen(p, 0)) return;
      ctx.beginPath(); ctx.arc(p[0], p[1], 2, 0, 6.2832); ctx.fill();
      const g = FZ.ganzhiOfLocalDay(q[0], S.lon), t = T.k === 'moon' ? (en ? gzPy(g) : g) : shortDate(q[0]), w = ctx.measureText(t).width, lp = [p[0] + 4 + w / 2, p[1] + 13, w];
      if (!free(lp, w)) return; used.push(lp); ctx.fillText(t, p[0] + 4, p[1] + 13);
    });
  }
  // bodies
  const placed = [];
  const place = (x, y, w) => { let yy = y; for (let k = 0; k < 8; k++) { if (!placed.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + 2 && Math.abs(q[1] - yy) < 15)) break; yy += 16; } placed.push([x, yy, w]); return yy; };
  for (const b of BOD) {
    const p = projAA(b.az, b.alt); if (!onScreen(p, 10)) continue;
    const me = effMag(MAG[b.k], b.alt, st), vis = b.k === 'sun' || b.k === 'moon' || me < st.L0 + 0.3;
    if (b.k === 'moon') drawMoon(p, b);
    else if (b.k === 'sun') {
      const R = Math.max(7, 0.27 * D2R * 2 * sc);
      if (st.atm) { const g = ctx.createRadialGradient(p[0], p[1], R, p[0], p[1], R * 6); g.addColorStop(0, 'rgba(255,240,200,0.7)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], R * 6, 0, 6.2832); ctx.fill(); }
      ctx.fillStyle = BCOL.sun; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, 6.2832); ctx.fill();
    } else if (vis) { const r = Math.max(2.5, rmag(me) + 0.6); ctx.fillStyle = BCOL[b.k]; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.2832); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke(); }
    else { ctx.strokeStyle = BCOL[b.k] + '99'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); }
    if (S.L.lab) { ctx.font = '700 14px ' + SERIF; ctx.fillStyle = b.k === 'jupiter' ? '#ffd27a' : '#f2ead8'; ctx.globalAlpha = vis ? 1 : 0.6; const t = bodyName(b.k), w = ctx.measureText(t).width, ly = place(p[0] + 9 + w / 2, p[1] - 8, w); ctx.fillText(t, p[0] + 9, ly); ctx.globalAlpha = 1; }
    hits.push({ x: p[0], y: p[1], kind: 'body', k: b.k });
  }
  // ground
  if (S.L.ground) {
    const gc = mix('#060509', '#2c271d', clamp((sa + 8) / 14, 0, 1));
    ctx.fillStyle = gc; ctx.strokeStyle = gc; ctx.lineWidth = 1.5;
    for (let az = 0; az < 360; az += 4) for (let alt = -90; alt < 0; alt += 10) {
      const a = projENU(enu(az, alt)), b = projENU(enu(az + 4, alt)), c = projENU(enu(az + 4, alt + 10)), d = projENU(enu(az, alt + 10));
      if (!a || !b || !c || !d) continue;
      if (!onScreen(a, W) && !onScreen(c, W)) continue;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,202,160,0.7)'; ctx.lineWidth = 1.4;
    const hz = []; for (let az = 0; az <= 360; az += 1) hz.push(projENU(enu(az, 0))); polyline(hz); ctx.lineWidth = 1;
  }
  // cardinal points
  ctx.font = '700 16px ' + SERIF; ctx.fillStyle = '#ec5a33';
  DIR8.forEach((t, i) => { const p = projENU(enu(i * 45, -2.5)), s = L(t[0], t[1]); if (onScreen(p, 0)) ctx.fillText(s, p[0] - ctx.measureText(s).width / 2, p[1] + 12); });
  // zenith and celestial pole: the horizontal grid converges on the first, the stars turn about the second
  if (S.L.zp) {
    const inL = 18, inR = W - 18, inT = W < 520 ? 126 : 18, inB = H - 68;      // keep edge arrows clear of the overlays
    const mark = (q, col, t, pole) => {
      if (!q) return;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.6; ctx.font = '600 13px ' + SANS;
      const w = ctx.measureText(t).width;
      if (q[0] >= 8 && q[0] <= W - 8 && q[1] >= 8 && q[1] <= H - 8) {
        ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, 6.2832); ctx.stroke();
        ctx.beginPath();
        if (pole) { ctx.arc(q[0], q[1], 1.8, 0, 6.2832); ctx.fill(); }
        else { ctx.moveTo(q[0] - 12, q[1]); ctx.lineTo(q[0] + 12, q[1]); ctx.moveTo(q[0], q[1] - 12); ctx.lineTo(q[0], q[1] + 12); ctx.stroke(); }
        if (S.L.lab) ctx.fillText(t, q[0] + 14 + w > W - 6 ? q[0] - 14 - w : q[0] + 14, q[1] < 24 ? q[1] + 20 : q[1] - 9);
      } else {   // off the canvas: an arrow at the edge, on the line from the centre toward the point
        const dx = q[0] - cx, dy = q[1] - cy;
        const k = Math.min(dx > 0 ? (inR - cx) / dx : dx < 0 ? (inL - cx) / dx : 1e9, dy > 0 ? (inB - cy) / dy : dy < 0 ? (inT - cy) / dy : 1e9);
        const ex = cx + dx * k, ey = cy + dy * k, a = Math.atan2(dy, dx), ca = Math.cos(a), sa_ = Math.sin(a);
        ctx.beginPath(); ctx.moveTo(ex + 9 * ca, ey + 9 * sa_); ctx.lineTo(ex + 8 * Math.cos(a + 2.4), ey + 8 * Math.sin(a + 2.4)); ctx.lineTo(ex + 8 * Math.cos(a - 2.4), ey + 8 * Math.sin(a - 2.4)); ctx.closePath(); ctx.fill();
        if (S.L.lab) ctx.fillText(t, clamp(ex - ca * (w / 2 + 16) - w / 2, 6, W - w - 6), clamp(ey - sa_ * 20 + 5, 14, H - 8));
      }
    };
    const north = S.lat >= 0, pe = enu(north ? 0 : 180, S.L.refr ? FZ.refract(Math.abs(S.lat)) : Math.abs(S.lat));
    const front = e => e[0] * B.f[0] + e[1] * B.f[1] + e[2] * B.f[2] > 0.17;      // within about 80° of the view centre
    const ze = enu(0, 90);
    if (front(pe)) mark(projENU(pe), '#9db8ff', north ? L('北天極', 'N celestial pole') : L('南天極', 'S celestial pole'), true);
    if (front(ze)) mark(projENU(ze), '#6fe0c6', L('天頂', 'zenith'), false);
  }
  // selection marker (Stellarium-style corner brackets)
  const sel = selAA();
  if (sel) {
    const p = projAA(sel.az, sel.alt);
    if (onScreen(p, 0)) {
      const R = S.sel.kind === 'body' && (S.sel.k === 'moon' || S.sel.k === 'sun') ? Math.max(12, 0.3 * D2R * 2 * sc + 6) : 12, q = 6;
      ctx.strokeStyle = S.track ? '#ffd27a' : '#ff8a63'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(p[0] + sx * R, p[1] + sy * (R - q)); ctx.lineTo(p[0] + sx * R, p[1] + sy * R); ctx.lineTo(p[0] + sx * (R - q), p[1] + sy * R); }
      ctx.stroke(); ctx.lineWidth = 1;
    }
  }
  // HUD
  const gz = FZ.ganzhiOfLocalDay(F.jdUT, S.lon), mi = S.min, showSec = S.rate && Math.abs(S.rate) <= 600;
  const greg = jdUT() >= FZ.GREG0;
  $('hudDate').textContent = `${dateStr(S.y, S.m, S.d)} ${pad(Math.floor(mi / 60))}:${pad(Math.floor(mi % 60))}` + (showSec ? ':' + pad(Math.floor((mi * 60) % 60)) : '');
  $('hudSub').textContent = [L(gz + '日', gzName(gz)), shichen(mi), twilight(sa, mi < 720), plName(S.place), L('日高 ', 'Sun ') + sa.toFixed(1) + '°'].join(' · ') + (greg ? L(' · 格里曆', ' · Gregorian') : '');
  $('hudView').textContent = L(`朝 ${dirName(S.az)} · 仰角 ${S.alt.toFixed(0)}° · 視野 ${S.fov < 10 ? S.fov.toFixed(1) : S.fov.toFixed(0)}°`, `looking ${dirName(S.az)} · alt ${S.alt.toFixed(0)}° · FOV ${S.fov < 10 ? S.fov.toFixed(1) : S.fov.toFixed(0)}°`)
    + (S.eng === 'ae' ? L(' · 星曆：Astronomy Engine', ' · ephemeris: Astronomy Engine') : BOD[1].src === 'ae' ? L(' · 表外年份，改用 Astronomy Engine', ' · outside the table: Astronomy Engine') : '');
}
const DIR8 = [['北', 'N'], ['東北', 'NE'], ['東', 'E'], ['東南', 'SE'], ['南', 'S'], ['西南', 'SW'], ['西', 'W'], ['西北', 'NW']];
function dirName(az) { const d = DIR8[Math.round(FZ.wrap(az) / 45) % 8]; return L(d[0], d[1]) + ' ' + FZ.wrap(az).toFixed(0) + '°'; }
function radecVec(ra, de) { const a = ra * D2R, d = de * D2R; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; }
function eclPt(l, b) { const v = FZ.rot(F.ect2hor, FZ.sph2vec(b, l, 1, F.time)); const aa = horAA([v.x, v.y, v.z]); return projAA(aa.az, aa.alt); }
function mix(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
function shortDate(jd) { const t = FZ.calFromJD(jd + S.lon / 360); return dayMon(t.m, t.d); }
function drawMoon(p, b) {
  const R = Math.max(7, 0.26 * D2R * 2 * sc);
  const ph = FZ.moonPhase(F), sun = BOD[0];
  const ps = projAA(sun.az, sun.alt);
  let ang;
  if (ps) ang = Math.atan2(ps[1] - p[1], ps[0] - p[0]);
  else { const m = enu(b.az, b.alt), s = enu(sun.az, sun.alt); const t = [m[0] + 0.08 * (s[0] - m[0]), m[1] + 0.08 * (s[1] - m[1]), m[2] + 0.08 * (s[2] - m[2])]; const q = projENU(t); ang = q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : 0; }
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
  ctx.fillStyle = S.L.atm && BOD[0].alt > -6 ? 'rgba(42,42,51,0.25)' : '#2a2a33'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fill();
  const k = ph.frac;
  ctx.fillStyle = BCOL.moon; ctx.beginPath();
  ctx.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);                 // lit limb toward the sun (+x)
  ctx.ellipse(0, 0, Math.abs(1 - 2 * k) * R, R, 0, Math.PI / 2, -Math.PI / 2, k < 0.5);
  ctx.fill(); ctx.restore();
}

/* ---------- planet trails ---------- */
const TSPAN = { moon: [15, 0.25], mercury: [70, 1], venus: [160, 2], mars: [200, 2], jupiter: [220, 2], saturn: [220, 3] };
let TR = null;
function trail() {
  if (!S.trail || !TSPAN[S.trail]) return null;
  const j = jdUT(), [span, step] = TSPAN[S.trail];
  if (TR && TR.k === S.trail && Math.abs(j - TR.c) < span / 3 && TR.eng === S.eng) return TR;
  const pts = []; for (let t = j - span; t <= j + span + 1e-9; t += step) { const e = FZ.ecliptic(S.trail, t); pts.push([t, e.lam, e.bet]); }
  const sta = [];
  if (S.trail !== 'moon') for (let i = 1; i < pts.length - 1; i++) { const a = FZ.adiff(pts[i][1], pts[i - 1][1]), b = FZ.adiff(pts[i + 1][1], pts[i][1]); if (a * b < 0) sta.push(pts[i]); }
  TR = { k: S.trail, c: j, pts, sta, eng: S.eng, span, step }; return TR;
}

/* ---------- ecliptic band ---------- */
function drawBand() {
  if (!ready) return;
  const w = bandCv.clientWidth, h = bandCv.clientHeight, x0 = 8, x1 = w - 8, en = EN();
  const X_ = l => x0 + (x1 - x0) * (1 - FZ.wrap(l) / 360);
  bctx.clearRect(0, 0, w, h);
  bctx.fillStyle = '#0b1120'; bctx.fillRect(0, 0, w, h);
  bctx.font = (en ? '600 12px ' : '600 13px ') + SERIF; bctx.textAlign = 'center';
  C.forEach((c, i) => {
    const a = c.l0, len = FZ.wrap(c.l1 - c.l0);
    for (const [s, e] of splitWrap(a, len)) {
      const xa = X_(e), xb = X_(s);
      bctx.fillStyle = i % 2 ? '#1a2440' : '#222d4f'; if (c.n === '鶉火') bctx.fillStyle = 'rgba(236,90,51,0.38)';
      if (c.n === '析木' || c.n === '玄枵') bctx.fillStyle = 'rgba(220,202,160,0.22)';
      bctx.fillRect(xa, 6, xb - xa, 30);
    }
    const mid = FZ.wrap(a + len / 2); bctx.fillStyle = '#ece5d6'; bctx.fillText(en ? CI_PY[c.n] : c.n, X_(mid), 26);
  });
  bctx.font = (en ? '500 11px ' : '600 12px ') + SERIF;
  X.forEach((s, k) => {
    const l = S.ci === 'eq' ? FZ.hourCircleLam(s.ra, F.eps) : s.lam;
    const x = X_(l), up = en && k % 2; bctx.strokeStyle = 'rgba(236,90,51,0.7)'; bctx.beginPath(); bctx.moveTo(x, 40); bctx.lineTo(x, en ? 46 : 58); bctx.stroke();
    bctx.fillStyle = '#ff8a63'; if (en) bctx.fillText(xiuPy(s.x), x, up ? 70 : 58); else bctx.fillText(s.x, x - 7, 54);
  });
  const yb = b => 135 - b * 9;
  bctx.strokeStyle = 'rgba(155,165,189,0.25)'; bctx.beginPath(); bctx.moveTo(x0, yb(0)); bctx.lineTo(x1, yb(0)); bctx.stroke();
  bctx.fillStyle = '#9ba5bd'; bctx.font = '11px sans-serif'; bctx.textAlign = 'left'; bctx.fillText(L('黃緯0°', 'β 0°'), x0 + 2, yb(0) - 3); bctx.fillText('−5°', x0 + 2, yb(-5) + 4);
  const fang = X[3];
  bctx.fillStyle = '#dccaa0'; bctx.beginPath(); bctx.arc(X_(fang.lam), yb(fang.bet), 3.5, 0, 6.2832); bctx.fill();
  bctx.textAlign = 'center'; bctx.fillText(L('天駟', 'Tiānsì'), X_(fang.lam), yb(fang.bet) + 16);
  const T = trail();
  if (T) {
    bctx.strokeStyle = BCOL[T.k] + 'aa'; bctx.lineWidth = 1.5; bctx.beginPath(); let prev = null;
    for (const q of T.pts) { const x = X_(q[1]), y = yb(q[2]); if (prev === null || Math.abs(x - prev) > w / 2) bctx.moveTo(x, y); else bctx.lineTo(x, y); prev = x; }
    bctx.stroke(); bctx.lineWidth = 1; bctx.fillStyle = '#fff2d0'; bctx.font = '11px sans-serif';
    T.sta.forEach((q, i) => { const x = X_(q[1]), y = yb(q[2]); bctx.beginPath(); bctx.arc(x, y, 3, 0, 6.2832); bctx.fill(); bctx.fillText(L('留', 'stat. ') + shortDate(q[0]), x, y + 15 + (i % 2) * 12); });
  }
  bctx.font = '700 13px ' + SERIF;
  for (const b of BOD) {
    const x = X_(b.lam), y = yb(b.bet);
    bctx.fillStyle = BCOL[b.k]; bctx.beginPath(); bctx.arc(x, y, b.k === 'sun' || b.k === 'moon' ? 6 : 4, 0, 6.2832); bctx.fill();
    bctx.fillStyle = b.k === 'jupiter' ? '#ffd27a' : '#ece5d6'; bctx.fillText(bodyName(b.k), x, y - 9);
  }
  bctx.fillStyle = '#9ba5bd'; bctx.font = '11px sans-serif';
  for (let l = 0; l < 360; l += 30) { const x = X_(l); bctx.fillRect(x, h - 22, 1, 6); bctx.fillText(l + '°', x, h - 6); }
}
function splitWrap(a, len) { const e = a + len; return e <= 360 ? [[a, e]] : [[a, 360], [0, e - 360]]; }

/* ---------- checks ---------- */
let chkTimer = null;
function scheduleChecks() { clearTimeout(chkTimer); chkTimer = setTimeout(runChecks, 80); }
function tag(ok, t) { return `<span class="tag${ok ? ' ok' : ''}">${t || (ok ? L('合', 'fits') : L('不合', 'no'))}</span>`; }
function xiuDu(x) { return L(`${x.x}宿 ${x.du.toFixed(1)} 度`, `${xiuName(x.x)} ${x.du.toFixed(1)} dù`); }
function runChecks() {
  if (!ready) return;
  const o = obs(), j = F.jdUT, lon = S.lon;
  const jup = BOD[5], moon = FZ.ecliptic('moon', j, F.time), sun = BOD[0], mer = BOD[2];
  const out = [];
  const gz = FZ.ganzhiOfLocalDay(j, lon);
  const ld = FZ.lunarDay(j, lon);
  const nm2 = ld ? FZ.newMoonNear(ld.nm - 1, -1) : null;
  const nmS = x => x ? jdStr(x, lon, false) + ' ' + gzName(FZ.ganzhiOfLocalDay(x, lon)) : '';
  const lit = (FZ.moonPhase(F).frac * 100).toFixed(0);
  out.push([L('日干支', 'Day'), L(`${gz}日 · 曆日第${ld ? ld.day : '?'}日（月光${lit}%）<small>此前兩朔：${nmS(nm2)}、${nmS(ld && ld.nm)}</small>`, `${gzName(gz)} · lunar day ${ld ? ld.day : '?'} (Moon ${lit}% lit)<small>Two preceding new moons: ${nmS(nm2)}; ${nmS(ld && ld.nm)}</small>`),
    gz === '甲子' ? tag(true, L('甲子', 'jiǎzǐ')) : tag(false, L('非甲子', 'not jiǎzǐ'))]);
  const jc = FZ.ciOf(jup.lam, C), jx = FZ.xiuOf(jup.ra, jup.lam, X, S.ci);
  out.push([L('歲在鶉火', 'Jupiter in Chúnhuǒ'), L(`歲星黃經 ${jup.lam.toFixed(2)}°，在${jc}（${xiuDu(jx)}）`, `Jupiter at λ ${jup.lam.toFixed(2)}°, in ${ciName(jc)} (${xiuDu(jx)})`), tag(jc === '鶉火')]);
  const dayStart = Math.floor(j + lon / 360 + 0.5) - 0.5 - lon / 360;
  const tr = FZ.transitAfter('jupiter', dayStart - 0.5, o);
  let sd = '—', sdok = false;
  if (tr) {
    const Ft = FZ.frames(tr, o), jb = FZ.bodyState('jupiter', Ft), sb = FZ.bodyState('sun', Ft);
    const afterMid = tr >= dayStart; sdok = afterMid && sb.alt < -6 && jb.alt > 20;
    sd = L(`本地${afterMid ? '' : '前夜 '}${hhmm(tr, lon)} 上中天，高 ${jb.alt.toFixed(1)}°，日高 ${sb.alt.toFixed(0)}°`, `transit ${afterMid ? '' : 'the night before, '}${hhmm(tr, lon)} local, alt ${jb.alt.toFixed(1)}°, Sun ${sb.alt.toFixed(0)}°`);
  }
  out.push([L('歲鼎', 'Suì dǐng'), sd + L('<small>利簋「甲子朝歲鼎」：午夜後、天亮前中天</small>', '<small>Lì guǐ: Jupiter culminating after midnight, before dawn</small>'), tag(sdok)]);
  const nd = FZ.sunCross(dayStart, o, -12, true);
  let ey = '—', eyok = false;
  if (nd) { const Fn = FZ.frames(nd, o), jb = FZ.bodyState('jupiter', Fn), ha = FZ.hourAngle('jupiter', nd, o); eyok = jb.alt >= 10 && ha < 0;
    ey = L(`航海晨光 ${hhmm(nd, lon)}：歲星方位 ${jb.az.toFixed(0)}°、高 ${jb.alt.toFixed(0)}°，${ha < 0 ? '尚在東半天' : '已過子午線'}`, `nautical dawn ${hhmm(nd, lon)}: Jupiter az ${jb.az.toFixed(0)}°, alt ${jb.alt.toFixed(0)}°, ${ha < 0 ? 'still east of the meridian' : 'past the meridian'}`); }
  out.push([L('東面迎歲', 'Facing east'), ey, tag(eyok)]);
  const fang = X[3], dl = FZ.adiff(moon.lam, fang.lam);
  const mb = BOD[1], fq = FZ.mulR(F.eqj2hor, ...starV(fang.i)), fa = horAA(fq);
  const sep = Math.acos(clamp(dotv(enu(mb.az, mb.alt), enu(fa.az, fa.alt)), -1, 1)) * R2D, sg = dl >= 0 ? '+' : '';
  out.push([L('月在天駟', 'Moon in Tiānsì'), L(`月距房宿一黃經 ${sg}${dl.toFixed(2)}°，月黃緯 ${moon.bet.toFixed(2)}°；此刻視距 ${sep.toFixed(1)}°（月高 ${mb.alt.toFixed(0)}°）`, `Moon ${sg}${dl.toFixed(2)}° from π Sco in longitude, β ${moon.bet.toFixed(2)}°; apparent separation now ${sep.toFixed(1)}° (Moon alt ${mb.alt.toFixed(0)}°)`), tag(Math.abs(dl) < 2 && moon.bet < -4.5)]);
  const sc_ = FZ.ciOf(sun.lam, C);
  out.push([L('日在析木', 'Sun in Xīmù'), L(`日黃經 ${sun.lam.toFixed(2)}°，在${sc_}`, `Sun at λ ${sun.lam.toFixed(2)}°, in ${ciName(sc_)}`), tag(sc_ === '析木')]);
  const nmPrev = ld ? ld.nm : null, nmNext = FZ.newMoonNear(j, 1);
  const pick = nmNext && (!nmPrev || nmNext - j < j - nmPrev) ? nmNext : nmPrev;
  let ch = '—', chok = false;
  if (pick) { const Fp = FZ.frames(pick, o), sb = FZ.bodyState('sun', Fp), xq = FZ.xiuOf(sb.ra, sb.lam, FZ.xiuAt(Fp), S.ci); chok = xq.x === '斗';
    ch = L(`最近之朔 ${jdStr(pick, lon)}，日月會於${xiuDu(xq)}`, `nearest new moon ${jdStr(pick, lon)}; Sun and Moon meet at ${xiuDu(xq)}`); }
  out.push([L('辰在斗柄', 'Conjunction in Dǒu'), ch, tag(chok)]);
  const mc = FZ.ciOf(mer.lam, C), el = FZ.adiff(mer.lam, sun.lam);
  out.push([L('星在天黿', 'Mercury in Tiānyuán'), L(`辰星在${mc}，距日 ${el >= 0 ? '東' : '西'} ${Math.abs(el).toFixed(1)}°（${el >= 0 ? '昏' : '晨'}）`, `Mercury in ${ciName(mc)}, ${Math.abs(el).toFixed(1)}° ${el >= 0 ? 'east' : 'west'} of the Sun (${el >= 0 ? 'evening' : 'morning'})`), tag(mc === '玄枵' && Math.abs(el) >= 17)]);
  $('chk').innerHTML = out.map(([a, b, c]) => `<div><b>${a}</b><span>${b}</span>${c}</div>`).join('');
  $('gzNow').textContent = gzName(gz);
}
function starV(i) { const v = FZ.starVectorsEQJ(F.time); return [v[3 * i], v[3 * i + 1], v[3 * i + 2]]; }
function dotv(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

/* ---------- selection and info card ---------- */
function selAA() {
  const s = S.sel; if (!s || !F) return null;
  if (s.kind === 'body') { const b = BOD.find(x => x.k === s.k); return b ? { az: b.az, alt: b.alt } : null; }
  if (s.kind === 'star') return horAA(FZ.mulR(F.eqj2hor, ...starV(s.i)));
  if (s.kind === 'ast') { const v = radecVec(s.ra, s.de); return horAA(FZ.mulR(F.eqj2hor, v[0], v[1], v[2])); }
  return null;
}
function selName(s) {
  if (s.kind === 'body') return L(`${BN[s.k][0]}（${BN[s.k][1]}）`, `${BN[s.k][2]} (${BN[s.k][3]} ${BN[s.k][0]})`);
  if (s.kind === 'star') { const cn = SKYD.cn[s.i], tr = EN() && cn && CN_EN.get(cn), a = [cn, SKYD.pn[s.i], SKYD.w[s.i]], o = EN() ? [a[1], a[2], tr ? `${cn} (${tr})` : cn] : a; return o.filter(Boolean).join(' · ') || ('HIP ' + SKYD.hip[s.i]); }
  return L(s.n + (s.w ? '（星座）' : '（星官）'), s.w ? s.n + ' (constellation)' : `${s.en || s.n} (${s.n}, asterism)`);
}
function select(s, center) {
  S.sel = s; S.track = false; $('cLink').hidden = true;
  if (center && s) { const aa = selAA(); if (aa) { S.az = aa.az; S.alt = clamp(aa.alt, -20, 90); } }
  update(false); refreshCard(true);
}
function centerSel() { const aa = selAA(); if (aa) { S.az = aa.az; S.alt = clamp(aa.alt, -20, 90); update(false); } }
const RTS = new Map();
function fmtT(t, d0) { if (t === null || t === undefined) return '—'; return (t < d0 ? L('前日 ', 'prev. day ') : t >= d0 + 1 ? L('次日 ', 'next day ') : '') + hhmm(t, S.lon); }
function rtsBody(k, d0) {
  const key = [k, Math.round(d0 * 10), S.lat, S.lon, S.eng, S.dtm, S.dto].join('|');
  if (RTS.has(key)) return RTS.get(key);
  const o = obs(), r = FZ.riseTransitSet(k, d0, o);
  r.talt = r.transit !== null ? FZ.bodyState(k, FZ.frames(r.transit, o), k === 'moon').alt : null;
  if (RTS.size > 200) RTS.clear(); RTS.set(key, r); return r;
}
function rtsFixed(ra, dec, d0) {
  const SID = 360.98564736629, lst0 = FZ.frames(d0, obs()).lst;
  const tTr = d0 + FZ.wrap(ra - lst0) / SID, phi = S.lat * D2R, d = dec * D2R, h0 = -0.567 * D2R;
  const cH = (Math.sin(h0) - Math.sin(phi) * Math.sin(d)) / (Math.cos(phi) * Math.cos(d)), talt = 90 - Math.abs(S.lat - dec);
  if (cH < -1) return { transit: tTr, talt, circ: true };
  if (cH > 1) return { transit: tTr, talt, never: true };
  const Hd = Math.acos(cH) * R2D / SID;
  return { rise: tTr - Hd, transit: tTr, set: tTr + Hd, talt };
}
let lastCard = 0;
function refreshCard(force) {
  const card = $('card');
  if (!S.sel) { card.style.display = 'none'; return; }
  const now = performance.now(); if (!force && S.rate && now - lastCard < 300) return; lastCard = now;
  const s = S.sel, aa = selAA(); if (!aa) { card.style.display = 'none'; return; }
  const d0 = dayStartUT(), fast = Math.abs(S.rate) >= 21600, st = skyState();
  const lines = [`<b>${esc(selName(s))}</b>`];
  let ra, dec, lam, bet, mag = null;
  if (s.kind === 'body') {
    const b = BOD.find(x => x.k === s.k); ra = b.ra; dec = b.dec; lam = b.lam; bet = b.bet; mag = MAG[s.k];
  } else if (s.kind === 'star') {
    const rd = FZ.xyzToRaDec(FZ.starEQD(s.i, F)); ra = rd.ra; dec = rd.dec; const ec = FZ.raDecToLam(ra, dec, F.eps); lam = ec.lam; bet = ec.bet; mag = SKYD.mag[s.i];
    const xi = X.find(x => x.i === s.i); if (xi) lines.push(`<span class="zhu">${L(xi.x + '宿距星', 'determinative star of ' + xiuName(xi.x))}</span> · HIP ${SKYD.hip[s.i]}`); else lines.push(`HIP ${SKYD.hip[s.i]}`);
  } else {
    const v = radecVec(s.ra, s.de), q = FZ.mulR(F.eqj2eqd, v[0], v[1], v[2]), rd = FZ.xyzToRaDec(q); ra = rd.ra; dec = rd.dec; const ec = FZ.raDecToLam(ra, dec, F.eps); lam = ec.lam; bet = ec.bet;
    lines.push(L('中心位置', 'centre of the figure'));
  }
  if (mag !== null) {
    const me = effMag(mag, aa.alt, st);
    const why = aa.alt < 0 ? L('在地平下', 'below the horizon') : s.kind === 'body' && (s.k === 'sun' || s.k === 'moon') ? '' : me < st.L0 + (s.kind === 'body' ? 0.3 : 0) ? L('肉眼可見', 'visible to the naked eye') : L('天光太亮，肉眼不見', 'lost in the bright sky');
    lines.push(L('星等 ', 'mag ') + mag.toFixed(1) + (st.atm && aa.alt > 0 && s.k !== 'sun' ? L(`（消光後 ${me.toFixed(1)}）`, ` (${me.toFixed(1)} after extinction)`) : '') + (why ? ' · ' + why : ''));
  }
  lines.push(L(`方位 ${aa.az.toFixed(1)}° · 高度 ${aa.alt.toFixed(1)}°`, `az ${aa.az.toFixed(1)}° · alt ${aa.alt.toFixed(1)}°`));
  lines.push(L(`赤經 ${(ra / 15).toFixed(3)}h · 赤緯 ${dec.toFixed(2)}°（當日）`, `RA ${(ra / 15).toFixed(3)}h · Dec ${dec.toFixed(2)}° (of date)`));
  const pd = S.lat >= 0 ? 90 - dec : 90 + dec;
  lines.push(L(`距${S.lat >= 0 ? '北' : '南'}天極 ${pd.toFixed(1)}° · 距天頂 ${(90 - aa.alt).toFixed(1)}°`, `${pd.toFixed(1)}° from the ${S.lat >= 0 ? 'north' : 'south'} celestial pole · ${(90 - aa.alt).toFixed(1)}° from the zenith`));
  lines.push(L(`黃經 ${lam.toFixed(2)}° · 黃緯 ${bet.toFixed(2)}°`, `λ ${lam.toFixed(2)}° · β ${bet.toFixed(2)}°`));
  const xe = FZ.xiuOf(ra, lam, X, 'eq'), xl = FZ.xiuOf(ra, lam, X, 'ecl'), cn_ = FZ.ciOf(lam, C);
  lines.push(L(`在${cn_}之次 · 赤道 ${xiuDu(xe)} · 黃道 ${xiuDu(xl)}`, `station ${ciName(cn_)} · equatorial ${xiuDu(xe)} · ecliptic ${xiuDu(xl)}`));
  if (s.kind === 'body' && s.k !== 'sun') {
    const el = FZ.adiff(lam, BOD[0].lam), ae = Math.abs(el);
    if (s.k === 'moon') { const ld = FZ.lunarDay(F.jdUT, S.lon), lit = (FZ.moonPhase(F).frac * 100).toFixed(0); lines.push(L(`月光 ${lit}% · 曆日第${ld ? ld.day : '?'}日 · 距日 ${ae.toFixed(0)}°`, `${lit}% lit · lunar day ${ld ? ld.day : '?'} · ${ae.toFixed(0)}° from the Sun`)); }
    else lines.push(L(`距日 ${el >= 0 ? '東' : '西'} ${ae.toFixed(1)}°（${ae > 150 ? '近衝，徹夜可見' : el >= 0 ? '黃昏在西天' : '黎明在東天'}）`, `${ae.toFixed(1)}° ${el >= 0 ? 'east' : 'west'} of the Sun (${ae > 150 ? 'near opposition, up all night' : el >= 0 ? 'in the west at dusk' : 'in the east at dawn'})`));
  }
  if (fast) lines.push(`<span class="mute">${L('快速播放中，暫不算升落', 'rise and set paused during fast playback')}</span>`);
  else {
    const r = s.kind === 'body' ? rtsBody(s.k, d0) : rtsFixed(ra, dec, d0), ta = r.talt !== null && r.talt !== undefined ? L(`（高 ${r.talt.toFixed(0)}°）`, ` (alt ${r.talt.toFixed(0)}°)`) : '';
    if (r.circ) lines.push(L('恆顯不落 · 上中天 ', 'circumpolar · transit ') + fmtT(r.transit, d0) + ta);
    else if (r.never) lines.push(L('此地終年不見', 'never rises here'));
    else lines.push(L(`升 ${fmtT(r.rise, d0)} · 中天 ${fmtT(r.transit, d0)}${ta} · 落 ${fmtT(r.set, d0)}`, `rise ${fmtT(r.rise, d0)} · transit ${fmtT(r.transit, d0)}${ta} · set ${fmtT(r.set, d0)}`));
  }
  $('cardInfo').innerHTML = lines.join('<br>');
  $('cTrack').textContent = S.track ? L('停止跟蹤', 'Stop tracking') : L('跟蹤', 'Track');
  $('cTrack').classList.toggle('on', S.track);
  $('cTrail').style.display = s.kind === 'body' && s.k !== 'sun' ? '' : 'none';
  $('cTrail').textContent = S.trail && S.trail === s.k ? L('關軌跡', 'Hide path') : L('軌跡', 'Path');
  $('cShare').textContent = L('連結', 'Link'); if (!$('cLink').hidden) $('cLink').value = shareLink();
  card.style.display = 'block';
}

/* ---------- search ---------- */
let FIND = [], FINDMAP = new Map(), FINDN = new Map();
const CN_EN = new Map();          // Chinese asterism name -> its English translation
const GREEK = { alpha: 'α', alf: 'α', beta: 'β', bet: 'β', gamma: 'γ', gam: 'γ', delta: 'δ', del: 'δ', epsilon: 'ε', eps: 'ε', zeta: 'ζ', zet: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', iot: 'ι', kappa: 'κ', kap: 'κ', lambda: 'λ', lam: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', omi: 'ο', pi: 'π', rho: 'ρ', sigma: 'σ', sig: 'σ', tau: 'τ', upsilon: 'υ', ups: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', ome: 'ω' };
// compare names without case, tone marks, spaces or punctuation; "alpha Boo" counts as "α Boo"
const normName = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^([a-z]+)(?=[\s\d.-])/, (m, g) => GREEK[g] || m).replace(/[\s'’.·・,，、()（）-]/g, '');
function buildFind() {
  const add = (t, it, show = true) => { if (!t) return; if (!FINDMAP.has(t)) { FINDMAP.set(t, it); if (show) FIND.push(t); } const n = normName(t); if (n && !FINDN.has(n)) FINDN.set(n, t); };
  for (const k of FZ.BODIES) { const it = { kind: 'body', k }; BN[k].forEach(t => add(t, it)); }
  FZ.XIU.forEach((x, n) => { const i = SKYD.idxByHip.get(FZ.XIU_HIP[n]); if (i !== undefined) { const it = { kind: 'star', i }; add(x + '宿距星', it); add(XIU_PY[n] + ' (lodge star)', it); } });
  for (let i = 0; i < SKYD.hip.length; i++) { const it = { kind: 'star', i }; for (const nm of [SKYD.cn[i], SKYD.pn[i], SKYD.w[i]]) add(nm, it); }
  for (const c of SKYD.cnLines) if (c.p && c.n) {
    if (c.en) CN_EN.set(c.n, c.en);
    const one = c.l.length === 1 && c.l[0].length === 1;          // an asterism of a single star (大角, 天狼) is that star
    const it = one ? { kind: 'star', i: c.l[0][0] } : { kind: 'ast', ra: c.p[0], de: c.p[1], n: c.n, en: c.en }; add(c.n, it); add(c.en, it);
  }
  for (const c of SKYD.wLines) if (c.p) add(c.n || c.id, { kind: 'ast', ra: c.p[0], de: c.p[1], n: c.n || c.id, w: 1 });
  for (const [simp, trad] of Object.entries(SKYD.alias || {})) if (FINDMAP.has(trad)) add(simp, FINDMAP.get(trad), false);   // accept Simplified input too
  for (const [a, k] of [['岁星', 'jupiter'], ['镇星', 'saturn'], ['荧惑', 'mars'], ['太阳', 'sun']]) add(a, { kind: 'body', k }, false);
  // formal names the catalogue lists under a traditional one (Antares is 大火 there), and loose English renderings
  for (const [pn, names] of [['Antares', ['心宿二']], ['Altair', ['河鼓二']], ['Vega', ['織女一', '织女一', '織女星']], ['Polaris', ['勾陳一', '勾陈一', '北極星', '北极星', 'Pole Star', 'North Star']], ['Sirius', ['天狼星']], ['Canopus', ['老人星']], ['Arcturus', ['大角星', 'Big Horn', 'Dàjiǎo']], ['Kochab', ['帝星', '北極二', 'Dìxīng']], ['Thuban', ['右樞', '右枢', 'Yòushū']]]) {
    const i = SKYD.pn.indexOf(pn); if (i >= 0) names.forEach((t, n) => add(t, { kind: 'star', i }, n === 0 && !/^[A-Za-z]/.test(t)));
  }
  $('findl').innerHTML = FIND.map(t => `<option value="${esc(t)}"></option>`).join('');
}
function findKey(v) {
  if (FINDMAP.has(v)) return v;
  const n = normName(v); if (!n) return null;
  if (FINDN.has(n)) return FINDN.get(n);
  const ks = [...FINDN.keys()], hit = ks.find(x => x.startsWith(n)) || (n.length > 2 ? ks.find(x => x.includes(n)) : null);
  return hit ? FINDN.get(hit) : null;
}
function doFind(q) {
  const v = (typeof q === 'string' ? q : $('find').value).trim(); if (!v) return false;
  const key = findKey(v);
  if (!key) { if (typeof q !== 'string') { $('find').setCustomValidity(L('沒找到這個名字', 'No object of that name')); $('find').reportValidity(); setTimeout(() => $('find').setCustomValidity(''), 1500); } return false; }
  select(Object.assign({}, FINDMAP.get(key)), true); $('find').blur(); return true;
}

/* ---------- link to a moment: #date=1044BC-01-09&time=04:55&place=35.4,114.1&find=Arcturus&lang=en ---------- */
function stateHash() {
  const q = [`date=${S.y <= 0 ? (1 - S.y) + 'BC' : 'AD' + S.y}-${pad(S.m)}-${pad(S.d)}`, `time=${pad(Math.floor(S.min / 60))}:${pad(Math.floor(S.min % 60))}`, `place=${+S.lat.toFixed(2)},${+S.lon.toFixed(2)}`];
  const s = S.sel, nm = s && (s.kind === 'body' ? BN[s.k][2] : s.kind === 'star' ? (SKYD.pn[s.i] || SKYD.cn[s.i] || SKYD.w[s.i]) : s.n);
  if (nm) q.push('find=' + encodeURIComponent(nm)); else q.push(`look=${S.az.toFixed(0)},${S.alt.toFixed(0)},${S.fov.toFixed(0)}`);
  if (EN()) q.push('lang=en');
  return '#' + q.join('&');
}
function applyHash() {
  let h; try { h = new URLSearchParams(location.hash.replace(/^#/, '')); } catch (e) { return false; }
  let used = false;
  const d = /^(?:AD)?(\d{1,4})(BC)?-(\d{1,2})-(\d{1,2})$/i.exec(h.get('date') || ''), t = /^(\d{1,2}):(\d{2})$/.exec(h.get('time') || '');
  const pl = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(h.get('place') || ''), lk = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?))?$/.exec(h.get('look') || '');
  if (d && +d[1] >= 1 && +d[3] >= 1 && +d[3] <= 12 && +d[4] >= 1 && +d[4] <= 31) { S.y = d[2] ? 1 - +d[1] : +d[1]; S.m = +d[3]; S.d = +d[4]; S.scene = null; used = true; }
  if (t && +t[1] < 24 && +t[2] < 60) { S.min = +t[1] * 60 + +t[2]; S.scene = null; used = true; }
  if (pl && Math.abs(+pl[1]) <= 89 && Math.abs(+pl[2]) <= 180) {
    S.lat = +pl[1]; S.lon = +pl[2]; const k = Object.keys(PL).find(k => k !== 'custom' && Math.abs(PL[k].lat - S.lat) < 0.006 && Math.abs(PL[k].lon - S.lon) < 0.006);
    S.place = k || 'custom'; if (!k) { PL.custom.lat = S.lat; PL.custom.lon = S.lon; } S.scene = null; used = true;
  }
  if (lk) { S.az = FZ.wrap(+lk[1]); S.alt = clamp(+lk[2], -20, 90); if (lk[3]) S.fov = clampFov(+lk[3]); used = true; }
  const f = h.get('find');
  if (used || f) { if (S.rate) setRate(0); S.track = false; S.trail = null; if (!f) S.sel = null; sceneNote(); syncInputs(); update(); refreshCard(true); }
  if (f) used = doFind(f) || used;
  return used;
}
function shareLink() {
  const here = /^https?:$/.test(location.protocol) && /(^|\.)neocities\.org$|^localhost$|\.github\.io$/.test(location.hostname);
  const base = here ? location.origin + location.pathname : (document.querySelector('link[rel=canonical]')?.href || 'https://koprophagos.neocities.org/chunhuo');
  return base + stateHash();
}

/* ---------- time flow ---------- */
const RL = [1, 10, 60, 600, 3600, 21600, 86400, 604800];
function rateTxt(r) {
  if (!r) return L('暫停', 'paused'); const a = Math.abs(r), sg = r < 0 ? L('倒 ', '◀ ') : '';
  return sg + (a === 1 ? L('實時', 'real time') : a < 60 ? a + L(' 秒/秒', ' s/s') : a < 3600 ? a / 60 + L(' 分/秒', ' min/s') : a < 86400 ? a / 3600 + L(' 時/秒', ' h/s') : a / 86400 + L(' 日/秒', ' d/s'));
}
let raf = 0, lastT = 0, lastChk = 0;
function showRate() { $('rate').textContent = rateTxt(S.rate); $('bplay').textContent = S.rate ? '❚❚' : '▶'; $('bplay').setAttribute('aria-label', S.rate ? L('暫停', 'Pause') : L('播放', 'Play')); }
function setRate(r) {
  S.rate = r; if (r) S.lastRate = r; S.scene = null; showRate();
  if (r && !raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
  if (!r) { syncInputs(); update(); refreshCard(true); }
}
function faster() { const r = S.rate; if (r < 0) { const i = RL.indexOf(-r); setRate(i > 0 ? -RL[i - 1] : 0); } else if (!r) setRate(60); else setRate(RL[Math.min(RL.length - 1, RL.indexOf(r) + 1)]); }
function slower() { const r = S.rate; if (r > 0) { const i = RL.indexOf(r); setRate(i > 0 ? RL[i - 1] : 0); } else if (!r) setRate(-60); else setRate(-RL[Math.min(RL.length - 1, RL.indexOf(-r) + 1)]); }
function togglePlay() { setRate(S.rate ? 0 : (S.lastRate || 60)); }
function tick(t) {
  raf = 0; if (!S.rate) return;
  const dt = Math.min(0.25, (t - lastT) / 1000); lastT = t;
  setFromJD(jdUT() + S.rate * dt / 86400);
  const doChk = t - lastChk > 700; if (doChk) lastChk = t;
  syncTime(); update(doChk);
  raf = requestAnimationFrame(tick);
}

/* ---------- year table ---------- */
function yearTable() {
  const Y = Math.round(+$('yy').value);
  if (!(Y <= 1135 && Y >= 1011)) { $('ynote').textContent = L('請填前1135至前1011之間的年份。', 'Enter a year between 1135 and 1011 BC.'); return; }
  S.yr = Y; $('ynote').textContent = L('計算中…', 'Computing…');
  setTimeout(() => {
    const ya = 1 - Y, muye = PL.muye, o = new A.Observer(muye.lat, muye.lon, 0), lon = muye.lon;
    const j0 = FZ.jdFromJulian(ya - 1, 11, 15), j1 = FZ.jdFromJulian(ya, 4, 30);
    const rows = [];
    for (let jd = j0; jd <= j1; jd++) {
      if (FZ.GZ[((Math.floor(jd + 0.5) + 49) % 60 + 60) % 60] !== '甲子') continue;
      const mid = jd - lon / 360;
      const ld = FZ.lunarDay(mid + 0.5, lon);
      const tr = FZ.transitAfter('jupiter', mid - 0.5, o);
      const Ft = FZ.frames(tr, o), jb = FZ.bodyState('jupiter', Ft), sb = FZ.bodyState('sun', Ft);
      const ok = tr >= mid && sb.alt < -6 && jb.alt > 20;
      const Fm = FZ.frames(mid + 0.25, o), Xm = FZ.xiuAt(Fm), Cm = FZ.ciAt(Fm, S.ci, Xm);
      const jl = FZ.bodyState('jupiter', Fm).lam;
      const js = FZ.lunarDay(mid - 4 + 0.5, lon);
      const M = js ? js.day : null;
      const monthLen = js ? Math.round(((FZ.newMoonNear(js.nm + 1, 1)) - js.nm)) : 30;
      const dd = M !== null && (M <= 2 || M >= monthLen - 1), sf = M !== null && M >= 23, wh = M !== null && M >= 16;
      const n1 = ld ? FZ.newMoonNear(ld.nm - 1, -1) : null;
      const t = FZ.julianFromJD(jd);
      rows.push({ jd, y: t.y, m: t.m, d: t.d, ld: ld ? ld.day : '?', prev: tr < mid, trT: hhmm(tr, lon), alt: jb.alt, ok, ci: FZ.ciOf(jl, Cm), M, dd, sf, wh, trJ: tr, nms: [n1, ld && ld.nm].filter(Boolean) });
    }
    YROWS = rows; renderYear();
  }, 10);
}
let YROWS = [];
function renderYear() {
  const lon = PL.muye.lon, yes = `<span class="yes">${L('合', '✓')}</span>`, rows = YROWS;
  $('ytab').tHead.innerHTML = '<tr>' + (EN() ? ['Jiǎzǐ day', 'Lunar day', 'Jupiter transit (Mùyě)', 'Alt.', 'Suì dǐng', 'Station', 'Day of jìsǐbà', 'Fixed points', 'Four quarters', 'After full moon', 'Two preceding new moons']
    : ['甲子日', '曆日', '歲星上中天（牧野）', '高度', '歲鼎', '歲在', '既死霸日', '定點', '四分', '望後說', '此前兩朔']).map(t => `<th>${t}</th>`).join('') + '</tr>';
  $('ytab').tBodies[0].innerHTML = rows.map((r, i) => `<tr data-i="${i}"><td>${dateDot(r.y, r.m, r.d)}</td><td class="c">${L(r.ld + '日', 'day ' + r.ld)}</td><td>${(r.prev ? L('前夜 ', 'prev. night ') : '') + r.trT}</td><td class="c">${r.alt.toFixed(0)}°</td><td class="c">${r.ok ? yes : '—'}</td><td class="c">${EN() ? CI_PY[r.ci] : r.ci}</td><td class="c">${r.M === null ? '?' : L(r.M + '日', 'day ' + r.M)}</td><td class="c">${r.dd ? yes : '—'}</td><td class="c">${r.sf ? yes : '—'}</td><td class="c">${r.wh ? yes : '—'}</td><td>${r.nms.map(x => jdStr(x, lon, false, false) + ' ' + gzName(FZ.ganzhiOfLocalDay(x, lon))).join(L('，', '; '))}</td></tr>`).join('');
  if (!rows.length) return;
  const good = rows.filter(r => r.ok), list = good.map(r => dateDot(r.y, r.m, r.d)).join(L('、', ', '));
  $('ynote').textContent = L(`前${S.yr}年這一季共有${rows.length}個甲子日，其中${good.length}個合「歲鼎」` + (good.length ? `（${list}）` : '') + '。', `${rows.length} jiǎzǐ days in the ${S.yr} BC season; ${good.length} fit “suì dǐng”` + (good.length ? ` (${list})` : '') + '.');
}

/* ---------- scholars matrix ---------- */
let SCH = null; const FIL = {};
const SHORT = { wc: ['武成', 'Wǔchéng'], gy: ['國語', 'Guóyǔ'], lg: ['利簋', 'Lì guǐ'], hn: ['淮南等', 'Huáinán etc.'], wx: ['五星聚', 'Conjunction'], hx: ['彗星', 'Comet'], js: ['交食', 'Eclipses'], gb: ['古本', 'Ancient text'], jb: ['今本', 'Current text'], wn: ['王年', 'Reigns'], jw: ['金文', 'Bronzes'], kg: ['考古', 'Archaeology'] };
const SYM = { 1: '<b class="s1">●</b>', 2: '<b class="s2">○</b>', 3: '<b class="s3">◐</b>', '-1': '<b class="sx">✕</b>' };
const F2 = (r, k) => EN() ? (r[k + '_en'] ?? r[k]) : r[k];
function renderMatrix() {
  const cols = SCH.cols.filter(c => c[0] !== 'yx');
  const cnt = k => SCH.rows.filter(r => r[k] > 0).length;
  $('fil').innerHTML = cols.map(([k, z, e]) => `<button data-k="${k}" class="${FIL[k] === 'u' ? 'u' : FIL[k] === 'x' ? 'x' : ''}">${esc(L(z, e))}${FIL[k] === 'u' ? L('：用', ': used') : FIL[k] === 'x' ? L('：不信', ': rejected') : ''} <i>${FIL[k] === 'x' ? SCH.rows.filter(r => r[k] < 0).length : cnt(k)}</i></button>`).join('') + `<button data-k="__clear">${L('清除篩選', 'Clear filters')}</button>`;
  $('mx').tHead.innerHTML = '<tr>' + (EN() ? ['Year BC', 'Scholar', 'Work', 'Phase terms'] : ['年', '學者', '論著', '月相說']).map(t => `<th>${t}</th>`).join('') + cols.map(([k, z, e]) => `<th class="v" title="${esc(L(z, e))}">${L(SHORT[k][0], SHORT[k][1])}</th>`).join('') + `<th>${L('要點（改寫）', 'Summary')}</th><th>${L('出處', 'Source')}</th></tr>`;
  const rows = SCH.rows.map((r, i) => [r, i]).filter(([r]) => cols.every(([k]) => !FIL[k] || (FIL[k] === 'u' ? r[k] > 0 : r[k] < 0))).sort((a, b) => (b[0].year || 0) - (a[0].year || 0));
  $('mx').tBodies[0].innerHTML = rows.map(([r, i]) => `<tr data-i="${i}"><td class="y">${r.year ? L('前' + r.year, r.year) : '—'}</td><td class="w">${esc(F2(r, 'who'))}</td><td class="k">${esc(F2(r, 'work'))}</td><td>${esc(F2(r, 'yx') || '')}</td>${cols.map(([k]) => `<td class="s">${SYM[r[k]] || ''}</td>`).join('')}<td class="n">${esc(F2(r, 'note'))}</td><td class="src">${esc(F2(r, 'src'))}</td></tr>`).join('');
  const all = rows.length === SCH.rows.length, ys = rows.map(([r]) => r.year).filter(Boolean);
  $('mxsum').textContent = (all ? L(`全表 ${rows.length} 條`, `All ${rows.length} rows`) : L(`符合篩選的 ${rows.length} 條（共 ${SCH.rows.length} 條）`, `${rows.length} of ${SCH.rows.length} rows match`)) + (ys.length ? L(`，前${Math.max(...ys)}—前${Math.min(...ys)}`, `, ${Math.max(...ys)}–${Math.min(...ys)} BC`) : '');
  document.querySelectorAll('.mxn').forEach(el => { el.textContent = SCH.rows.length; });
  $('mxnote').textContent = L(`顯示 ${rows.length} / ${SCH.rows.length} 條。`, `Showing ${rows.length} of ${SCH.rows.length}. `) + F2(SCH, 'note');
}

/* ---------- 44 chart ---------- */
function render44() {
  const L44 = SCH.list44, minY = 1135, maxY = 1013, X_ = y => (minY - y) / (minY - maxY) * 100;
  $('t44').innerHTML = L44.map(r => { const n = r.who.split('、').length; return `<div class="c${[1046, 1044, 1027].includes(r.year) ? ' hl' : ''}" style="left:${X_(r.year)}%" data-y="${r.year}" title="${esc(L('前' + r.year + '：', r.year + ' BC: ') + F2(r, 'who'))}">${'<i></i>'.repeat(n)}</div>`; }).join('');
  $('ax').innerHTML = [1130, 1110, 1090, 1070, 1050, 1030].map(y => `<span style="left:${X_(y)}%">${L('前' + y, y + ' BC')}</span>`).join('');
}

/* ---------- traditional chronologies ---------- */
let CHR = null;
const yr = y => L('前' + y, y + ' BC');
const span = (a, b) => L(`前${a}—前${b}，${a - b + 1}年`, `${a}–${b} BC, ${a - b + 1} years`);
function renderChrono() {
  if (!CHR) return;
  const A0 = 3450, A1 = 740, X_ = y => (A0 - y) / (A0 - A1) * 100;
  let html = '';
  CHR.traditions.forEach((t, ti) => {
    // group consecutive segments of the same dynasty so that short reigns stay clickable
    const groups = [];
    for (const s of t.segs) { const g = groups[groups.length - 1]; if (g && g.k === s.k && ['xia', 'shang', 'zhou'].includes(s.k)) { g.b = s.b; g.items.push(s); } else groups.push({ k: s.k, a: s.a, b: s.b, items: [s] }); }
    t._g = groups;
    html += `<div class="lgrow"><div class="nm" data-t="${ti}">${esc(F2(t, 'n'))}<small>${esc(F2(t, 'd'))}</small></div><div class="trk">` + groups.map((g, gi) => {
      const one = g.items.length === 1, nm = one ? F2(g.items[0], 'n') : L({ xia: '夏', shang: '商', zhou: '西周' }[g.k], { xia: 'Xia', shang: 'Shang', zhou: 'Western Zhou' }[g.k]);
      return `<button class="seg k-${g.k}" style="left:${X_(g.a)}%;width:${X_(g.b - 1) - X_(g.a)}%" data-t="${ti}" data-g="${gi}" title="${esc(nm + ' ' + span(g.a, g.b))}">${esc(nm)}${g.k === 'none' ? '' : ' ' + g.a}</button>`;
    }).join('') + '</div></div>';
  });
  let ax = ''; for (let y = 3400; y >= 800; y -= 200) ax += `<i style="left:${X_(y)}%"></i><span style="left:${X_(y)}%">${yr(y)}</span>`;
  $('lgt').innerHTML = html + `<div class="lgax">${ax}</div>`;
  if (!$('lgd').dataset.set) $('lgd').innerHTML = `<span class="note">${L('點上面任一段，或點左側書名看該家的推算方式。', 'Click a segment, or a title on the left for how that source was reckoned.')}</span>`;
  // Rongcheng shi
  const rc = CHR.rongcheng; $('rcnote').textContent = F2(rc, 'note');
  $('rc').innerHTML = rc.seq.map((s, i) => `<li><button data-i="${i}">${esc(F2(s, 'n'))}</button></li>`).join('');
  if (!$('rcd').dataset.set) $('rcd').innerHTML = `<span class="note">${L('點一位看簡文。', 'Click a name for the wording on the slips.')}</span>`;
  // Western Zhou reigns
  const B0 = 1136, B1 = 766, Xw = y => (B0 - y) / (B0 - B1) * 100, K = EN() ? CHR.wzKings_en : CHR.wzKings;
  let wh = '';
  CHR.wz.rows.forEach((r, ri) => {
    const segs = [];
    if (!r.r) segs.push({ a: r.y, b: 771, k: 'zhou', lab: L(`積年 ${r.t}`, `${r.t} years in all`), d: L(`只給積年：克殷前${r.y}年至幽王末年，共${r.t}年。`, `Only a total: ${r.t} years from the conquest in ${r.y} BC to King You’s last year.`) });
    else {
      let y = r.y, i = 0; const n = r.r.length;
      for (; i < n && r.r[i] !== null; i++) { segs.push({ a: y, b: y - r.r[i] + 1, k: 'zhou', alt: i % 2, lab: K[i] + ' ' + r.r[i], d: `${K[i]}${L('：', ': ')}${span(y, y - r.r[i] + 1)}` }); y -= r.r[i]; }
      if (i < n) {
        let e = 771, j = n - 1; const tail = [];
        for (; j > i && r.r[j] !== null; j--) { tail.unshift({ a: e + r.r[j] - 1, b: e, k: 'zhou', alt: j % 2, lab: K[j] + ' ' + r.r[j], d: `${K[j]}${L('：', ': ')}${span(e + r.r[j] - 1, e)}` }); e += r.r[j]; }
        const mid = []; for (let q = i; q <= j; q++) mid.push(K[q] + (r.r[q] === null ? L('（缺）', ' (not given)') : ' ' + r.r[q]));
        segs.push({ a: y, b: e, k: 'unk', lab: L('未詳', 'not given'), d: L(`前${y}—前${e} 之間，該家未逐一給出：`, `Between ${y} and ${e} BC the source does not give every reign: `) + mid.join(L('、', ', ')) });
        segs.push(...tail);
      }
    }
    r._s = segs;
    wh += `<div class="lgrow"><div class="nm">${esc(F2(r, 'n'))}<small>${L('克殷 前' + r.y, 'conquest ' + r.y + ' BC')}</small></div><div class="trk">` + segs.map((s, si) => `<button class="seg k-${s.k}${s.alt ? ' alt' : ''}" style="left:${Xw(s.a)}%;width:${Xw(s.b - 1) - Xw(s.a)}%" data-r="${ri}" data-s="${si}" title="${esc(s.d)}">${esc(s.lab)}</button>`).join('') + '</div></div>';
  });
  let ax2 = ''; for (let y = 1120; y >= 780; y -= 20) ax2 += `<i style="left:${Xw(y)}%"></i>` + (y % 40 === 0 ? `<span style="left:${Xw(y)}%">${yr(y)}</span>` : '');
  $('wzt').innerHTML = wh + `<div class="lgax">${ax2}</div>`;
  if (!$('wzd').dataset.set) $('wzd').innerHTML = `<span class="note">${F2(CHR.wz, 'src')}</span>`;
}
/* ---------- lists of the earliest rulers ---------- */
let LST = null, NLsel = null;
const CORE = new Set(['容成', '大庭', '伯皇', '中央', '栗陸', '驪畜', '軒轅', '赫胥', '尊盧', '祝融', '伏羲', '神農']);
const LATE = new Set(['混沌', '昊英', '有巢', '朱襄', '葛天', '陰康', '無懷', '共工', '女媧', '東扈', '帝鴻']);
const RCO = new Set(['喬結', '杭丨', '壚畢', '有虞迵']);
const FIVE = new Set(['黃帝', '炎帝', '少昊', '顓頊', '帝嚳', '堯', '舜']);
const nmCls = k => CORE.has(k) ? 'c-core' : LATE.has(k) ? 'c-late' : RCO.has(k) ? 'c-rc' : FIVE.has(k) ? 'c-five' : 'c-other';
const nmLab = (k, t) => { const z = t || k; if (!EN()) return z; const e = LST.names[k] ? LST.names[k].en : ''; return e ? `${e} ${z}` : z; };
function renderLists() {
  if (!LST) return;
  const S2 = LST.sources, CW = EN() ? 150 : 114, HH = 86, RH = 20, GH = 15;
  const pos = [];   // [col, y, item]
  let maxY = 0, html = '';
  S2.forEach((s, ci) => {
    const x = ci * CW;
    html += `<div class="hd" style="left:${x}px;width:${CW - 4}px"><b>${esc(F2(s, 'n'))}</b><small>${esc(F2(s, 'd'))}</small></div>`;
    let y = HH;
    for (const it of s.items) {
      if (it.g) { html += `<div class="gl" style="left:${x}px;top:${y}px;width:${CW - 6}px">${esc(F2(it, 'g'))}</div>`; y += GH; continue; }
      const cls = `nm2 ${nmCls(it.k)}${it.u ? ' u-' + it.u : ''}`;
      html += `<button class="${cls}" data-k="${esc(it.k)}"${it.alt ? ` data-alt="${esc(it.alt)}"` : ''} style="left:${x + 2}px;top:${y}px;width:${CW - 10}px" title="${esc(nmLab(it.k, it.t))}">${esc(nmLab(it.k, it.t))}${it.n ? `<sup>${it.n}</sup>` : ''}</button>`;
      pos.push([ci, y + RH / 2 - 1, it]); y += RH;
    }
    maxY = Math.max(maxY, y);
  });
  const W = S2.length * CW, H = maxY + 6;
  // join each name to its next occurrence to the right; dashed lines for proposed identifications
  const byK = new Map();
  for (const p of pos) { const k = p[2].k; if (!byK.has(k)) byK.set(k, []); byK.get(k).push(p); }
  let paths = '';
  const curve = (a, b, k, alt) => { const x1 = a[0] * CW + CW - 8, x2 = b[0] * CW + 2, mx = (x1 + x2) / 2; paths += `<path data-k="${esc(k)}"${alt ? ' class="alt"' : ''} d="M${x1},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${x2},${b[1]}"/>`; };
  for (const [k, arr] of byK) { arr.sort((a, b) => a[0] - b[0]); for (let i = 1; i < arr.length; i++) if (arr[i][0] !== arr[i - 1][0]) curve(arr[i - 1], arr[i], k); }
  for (const p of pos) if (p[2].alt && byK.has(p[2].alt)) {
    const cand = byK.get(p[2].alt).filter(q => q[0] !== p[0]); if (!cand.length) continue;
    const q = cand.reduce((m, c) => Math.abs(c[0] - p[0]) < Math.abs(m[0] - p[0]) ? c : m);
    q[0] < p[0] ? curve(q, p, p[2].alt, 1) : curve(p, q, p[2].alt, 1);
  }
  $('nl').style.width = W + 'px'; $('nl').style.height = H + 'px';
  $('nl').innerHTML = `<svg width="${W}" height="${H}">${paths}</svg>` + html;
  if (NLsel) nlShow(NLsel); else $('nld').innerHTML = `<span class="note">${L('點任一名字看它在各書中的位置、寫法與諸家讀法。', 'Click a name to see its place, spelling and readings in every list.')}</span>`;
}
function nlShow(k) {
  NLsel = k;
  document.querySelectorAll('#nl .nm2').forEach(b => b.classList.toggle('hl', b.dataset.k === k || b.dataset.alt === k));
  document.querySelectorAll('#nl path').forEach(p => p.classList.toggle('hl', p.dataset.k === k));
  const nm = LST.names[k] || {}, occ = [];
  for (const s of LST.sources) {
    let i = 0;
    for (const it of s.items) {
      if (it.g) continue; i++;
      if (it.k === k || it.alt === k) occ.push(`${F2(s, 'n')} ${L('第', 'no. ')}${i}${L('', '')}${it.t ? L(`（作「${it.t}」）`, ` (as ${it.t})`) : ''}${it.alt === k ? L('（可能）', ' (possible)') : ''}${it.n ? L(`，${it.n}世`, `, ${it.n} gen.`) : ''}`);
    }
  }
  $('nld').innerHTML = `<b>${esc(EN() && nm.en ? nm.en + ' ' + k : k)}</b> <span class="note">${L(`見於 ${occ.length} 份名單`, `in ${occ.length} list${occ.length === 1 ? '' : 's'}`)}</span>` +
    `<div class="note" style="margin-top:4px">${esc(occ.join(L('；', '; ')))}</div>` + (F2(nm, 'q') ? `<p style="margin:8px 0 0">${esc(F2(nm, 'q'))}</p>` : '');
}
function renderSeq() {
  if (!LST) return;
  $('sq').innerHTML = LST.seq.map(s => `<div><span class="tt">${esc(F2(s, 'n'))}</span><span class="vv">${esc(F2(s, 'v'))}</span><ol>${s.steps.map(x => `<li><span>${esc(F2(x, 't'))}</span></li>`).join('')}</ol>${F2(s, 'c') ? `<div class="cc">${esc(F2(s, 'c'))}</div>` : ''}</div>`).join('');
  const mx = Math.max(...LST.span.map(r => r.y || 0));
  $('spn').innerHTML = `<div class="note">${L('從炎帝（或黃帝）到帝嚳末年，各家給了多少年：', 'Years from Yandi (or Huangdi) to the end of Di Ku, by source:')}</div>` +
    LST.span.map(r => `<div class="r"><span>${esc(F2(r, 'n'))}</span><span>${r.y ? `<span class="bar"><i style="width:${(r.y / mx * 100).toFixed(1)}%"></i></span>` : ''}<small>${r.y ? r.y.toLocaleString('en') + L(' 年 · ', ' years · ') : ''}${esc(F2(r, 'd'))}</small></span></div>`).join('');
}
const GEN_EN = { '黃帝': 'Huángdì', '帝嚳': 'Dì Kù', '顓頊': 'Zhuānxū', '堯': 'Yáo', '舜': 'Shùn', '鯀': 'Gǔn', '禹': 'Yǔ', '啓': 'Qǐ', '桀': 'Jié', '契': 'Xiè', '湯': 'Tāng', '武丁': 'Wǔ Dīng', '帝辛（紂）': 'Dì Xīn (Zhòu)', '棄（后稷）': 'Qì (Hòu Jì)', '古公亶父': 'Gǔgōng Dǎnfǔ', '文王': 'King Wén', '武王': 'King Wǔ' };
// text measured with the fonts the charts use, so that each column is only as wide as its own names
let MCTX = null;
function textW(t, font) { MCTX = MCTX || document.createElement('canvas').getContext('2d'); MCTX.font = font; return MCTX.measureText(t).width; }
function wrapW(t, maxW, font) {
  let toks = /\s/.test(t) ? t.match(/\S+\s*/g) : t.match(/[（「]?[^，；。、）」（「]+[，；。、）」]*/g); if (!toks || toks.join('') !== t) toks = [t];
  const out = []; let cur = '';
  for (const k of toks) { if (cur && textW((cur + k).trimEnd(), font) > maxW) { out.push(cur.trimEnd()); cur = k; } else cur += k; }
  if (cur.trim()) out.push(cur.trimEnd()); return out;
}
// on a desktop a chart a little wider than its box is scaled down to fit (to 80% at most); narrower screens scroll
function putChart(id, W, H, inner, label) {
  const avail = $(id).parentElement.clientWidth - 20, k = avail > 0 && avail < W && window.innerWidth >= 900 ? Math.max(0.8, avail / W) : 1;
  $(id).innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${Math.floor(W * k)}" height="${Math.round(H * k)}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
}
function renderGen() {
  if (!LST) return;
  const G = LST.gen, order = ['jn', 'root', 'yao', 'shun', 'xia', 'shj', 'lsh', 'xsj', 'shang', 'zhou'], X0 = EN() ? 50 : 54, Y0 = 44, RH = 19, GAPW = 22;
  const fN = '13px ' + SERIF, fH = '600 14px ' + SERIF, fG = '11.5px ' + SANS, fE = '12px ' + SANS;
  const lab = t => EN() && GEN_EN[t] ? `${GEN_EN[t]} ${t}` : t, byId = {}; G.lines.forEach(l => { byId[l.id] = l; });
  const xs = {}; let xe = X0;
  for (const id of order) {
    const ln = byId[id]; let w = 8 + textW(F2(ln, 'n'), fH);
    for (const g of ln.g) w = Math.max(w, 11 + textW(lab(g.t), fN));
    for (const gp of ln.gap || []) for (const t of (EN() ? gp.t_en : gp.t) || []) w = Math.max(w, 12 + textW(t, fG));
    if (ln.pl) w = Math.max(w, 11 + textW(F2(ln, 'pl'), fG));
    xs[id] = xe; xe += Math.max(id === 'yao' || id === 'shun' ? 80 : 58, Math.ceil(w) + GAPW);
  }
  const px = id => xs[id] + 8, py = g => Y0 + (g - 1) * RH, H = Y0 + 34 * RH + 10;
  const tw = t => textW(lab(t), fN) + 10, nameAt = (id, g) => byId[id].g.find(x => x.g === g).t;
  let W = xe, s = '', top = '';
  for (const ln of G.lines) {
    s += `<text class="hd" x="${px(ln.id)}" y="22">${esc(F2(ln, 'n'))}</text>`;
    const gs = ln.g, x0 = px(ln.id) - 4;
    for (let i = 1; i < gs.length; i++) {
      const gp = (ln.gap || []).find(q => q.a === gs[i - 1].g && q.b === gs[i].g);
      s += `<path class="${gp ? 'gp' : 'ln'}" d="M${x0},${py(gs[i - 1].g)} V${py(gs[i].g)}"/>`;
      if (gp && gp.t) (EN() ? gp.t_en : gp.t).forEach((t, k) => { s += `<text class="gpt" x="${x0 + 8}" y="${py(gp.at) + k * 15}">${esc(t)}</text>`; });
    }
    for (const x of gs) s += `<circle cx="${x0}" cy="${py(x.g)}" r="${x.ghost ? 3 : 2.6}" ${x.ghost ? 'fill="var(--bg)" stroke="#9ba5bd" stroke-width="1.2" stroke-dasharray="2 2"' : 'fill="#9ba5bd"'}/><text x="${px(ln.id) + 3}" y="${py(x.g) + 4.5}">${esc(lab(x.t))}</text>`;
  }
  for (const [a, ga, b, gb] of [['root', 1, 'shun', 2], ['root', 4, 'yao', 5], ['root', 4, 'shang', 5], ['root', 4, 'zhou', 5], ['shun', 3, 'xia', 4]])
    s += `<path class="ln" d="M${px(a) - 4},${py(ga)} V${py(gb) - RH / 2} H${px(b) - 4} V${py(gb)}"/>`;
  for (const ln of G.lines.filter(l => l.p)) {   // a line hung from a node of another line (the Shijing's Gun, five generations below Zhuanxu)
    const [pa, pg] = ln.p, g0 = ln.g[0].g, yb = py(pg) + RH / 2;
    s += `<path class="ln" d="M${px(pa) - 4},${py(pg)} V${yb} H${px(ln.id) - 4}"/><path class="${ln.pd ? 'gp' : 'ln'}" d="M${px(ln.id) - 4},${yb} V${py(g0)}"/>`;
    if (ln.pl) s += `<text class="gpt" x="${px(ln.id) + 3}" y="${(yb + py(g0)) / 2 + 4}">${esc(F2(ln, 'pl'))}</text>`;
  }
  let ky = py(12.6) + 4;                              // the two abdications are keyed below the Yao and Shun columns
  const kx = px('root') - 4, kw = xs.xia - kx - 38;
  G.ev.forEach((e, i) => {
    const x1 = px(e.a[0]) - 4 + tw(nameAt(e.a[0], e.a[1])), y1 = py(e.a[1]), y2 = py(e.b[1]), t = F2(e, 't');
    let d;
    if (i === 3) {   // King Wu: come round the right of the Zhou column so as not to cross the Shang names
      const x2 = px('zhou') - 4 + tw(nameAt('zhou', 20)), xr = x2 + 54;
      d = `M${x1},${y1} C${xr},${y1} ${xr},${y2} ${x2 + 4},${y2}`; W = Math.max(W, 0.75 * xr + 0.125 * (x1 + x2 + 4) + 12);
    } else { const x2 = px(e.b[0]) - 8, bend = Math.min(30, (x2 - x1) * 0.6); d = `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`; }
    top += `<path class="evp" d="${d}" marker-end="url(#ah)"/>`;
    if (i < 2) {
      const n = i ? '②' : '①', lines = wrapW(t, kw, fE);
      top += `<text class="ev" x="${(i ? px(e.a[0]) + tw(nameAt(e.a[0], e.a[1])) : x1) + 4}" y="${y1 + (i ? 16 : -8)}">${n}</text><text class="ev" x="${kx}" y="${ky}">${n}</text>`;
      lines.forEach((ln, k) => { top += `<text class="ev" x="${kx + 22}" y="${ky + k * 15}">${esc(ln)}</text>`; });
      ky += lines.length * 15 + 10;
    } else {
      top += `<text class="ev" x="${x1 + 2}" y="${y1 + 17}">${esc(t)}</text>`; W = Math.max(W, x1 + 2 + textW(t, fE) + 8);      // named under the tail of its arrow
    }
  });
  W = Math.ceil(W);
  let ax = '';
  for (let g = 1; g <= 34; g++) if (g === 1 || g % 5 === 0) ax += `<text class="ax" x="4" y="${py(g) + 4}">${L('第' + g + '代', 'gen. ' + g)}</text><line x1="${X0 - 4}" x2="${W}" y1="${py(g)}" y2="${py(g)}" stroke="#1c2540"/>`;
  putChart('gen', W, H, ax + s + top + `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ec5a33"/></marker></defs>`, L('帝系世代圖', 'Generation chart'));
  $('gennote').textContent = L('依《史記》五帝、夏、殷、周本紀排出世代（黃帝為第1代）。禹與棄（后稷）、契同在第5代，舜卻在第9代：堯把天下傳給比自己低四代的舜，舜又傳給比自己高四代的禹。《世經》引《帝繫》「顓頊五世而生鯀」，照它舜條「顓頊生窮蟬，五世而生瞽叟」的數法（首尾都算），鯀在第7代，禹在第8代，只比舜高一代；若「五世」不算顓頊本身，禹便與舜同在第9代。鯀的位置還有兩說：《山海經·海內經》「黃帝生駱明，駱明生白馬，白馬是為鯀」，鯀只是黃帝之孫（第3代）；《路史》把這條的黃帝換成高陽，鯀在第5代，羅泌又自注說《漢書·律曆志》、《帝系》、《三統曆》都以鯀為「高陽五世孫」，譏《世本》「高陽生鯀」為「失其世」，照這個讀法，《世經》的禹便與舜同輩。夏王括號內是古本《竹書紀年》的名字；古本說夏「自禹至桀十七世」，徐廣說是十七君、十四世，正合此圖禹第5代到桀第18代的十四代。古本也有「顓頊產伯鯀」（《山海經》注引），與《史記》同；但《路史》引《紀年》「黃帝至禹，為世三十」（王國維以為羅泌隱括之語，非原文），首尾都算則禹在第30代（最左一欄），比《史記》晚二十五代，與《春秋命曆序》黃帝、少昊、顓頊、帝嚳各傳十世、八世、二十世、十世的長譜屬於同一類想像。到伐紂時，商王傳到第34代，周王只到第20代。', 'Generations from the Shǐjì basic annals (Huángdì = 1). Yǔ, Qì (Hòu Jì) and Xiè are all in generation 5, Shùn in generation 9: Yáo hands the realm to a man four generations below him, and Shùn passes it to one four generations above. The Shìjīng quotes a Dìxì: “Zhuānxū, five generations on, begot Gǔn.” Counted as in its own entry for Shùn (“Zhuānxū begot Qióngchán; five generations on, Gǔsǒu”, both ends included), Gǔn is in generation 7 and Yǔ in 8, only one above Shùn; if Zhuānxū himself is not counted, Yǔ and Shùn share generation 9. Two more placings of Gǔn: the Shānhǎi jīng (Hǎinèi jīng) has “Huángdì begot Luòmíng, Luòmíng begot Báimǎ, and Báimǎ is Gǔn”, making him Huángdì’s grandson (generation 3); the Lùshǐ copies this with Gāoyáng in Huángdì’s place, putting him in generation 5, while Luó Mì’s own note says the Hànshū treatise, the Dìxì and the Sāntǒng calendar all make Gǔn “Gāoyáng’s fifth-generation descendant” and faults the Shìběn’s “Gāoyáng begot Gǔn” for losing generations; read that way, the Shìjīng’s Yǔ is Shùn’s generation. Names in brackets are those of the Ancient-text Annals, which give the Xia “seventeen generations from Yǔ to Jié”; Xú Guǎng explains: seventeen rulers, fourteen generations, exactly the fourteen from Yǔ (5) to Jié (18) here. The Ancient-text Annals also say “Zhuānxū begot Gǔn” (quoted in a Shānhǎi jīng commentary), as the Shǐjì does; yet the Lùshǐ quotes them for “from Huángdì to Yǔ, thirty generations” (Wáng Guówéi: Luó Mì’s paraphrase, not the original words), which puts Yǔ in generation 30 if both ends are counted (leftmost column), twenty-five generations after the Shǐjì, in the same spirit as the long reigns of the Chūnqiū mìnglì xù (Huángdì ten generations, Shǎohào eight, Zhuānxū twenty, Dì Kù ten). At the conquest the Shang kings have reached generation 34, the Zhou only 20.');
  $('gend').innerHTML = `<table class="ypg"><thead><tr><th>${L('夏商總年', 'Xia + Shang')}</th><th>${L('商一系（禹之第5代→紂之第34代，29代）', 'Shang line (gen. 5 → 34, 29 gen.)')}</th><th>${L('周一系（棄第5代→武王第20代，15代）', 'Zhou line (gen. 5 → 20, 15 gen.)')}</th></tr></thead><tbody>` +
    G.ypg.map(r => `<tr><td>${esc(F2(r, 'n'))}: ${r.y}${L('年', ' yrs')}</td><td>${r.shang} ${L('年／代', 'yrs/gen.')}</td><td><b class="yes">${r.zhou}</b> ${L('年／代', 'yrs/gen.')}</td></tr>`).join('') + `</tbody></table><p style="margin:8px 0 0">${esc(F2(G, 'note'))}</p><p class="note" style="margin:6px 0 0">${esc(F2(G, 'src'))}</p>`;
}

function renderChu() {
  if (!LST || !LST.chu) return;
  const C = LST.chu, order = C.lines.map(l => l.id), X0 = EN() ? 50 : 54, Y0 = 44, RH = 19, GAPW = 22;
  const fN = '13px ' + SERIF, fH = '600 14px ' + SERIF, fG = '11.5px ' + SANS, fE = '12px ' + SANS;
  const lab = x => EN() ? x.e : x.t, nw = x => textW(lab(x), x.ghost ? fG : fN), byId = {}; C.lines.forEach(l => { byId[l.id] = l; });
  const node = (id, g) => byId[id].g.find(x => x.g === g);
  const xs = {}, side = {}, evl = C.ev.map(() => []); let xe = X0;
  for (const id of order) {
    const ln = byId[id]; let w = 8 + textW(F2(ln, 'n'), fH);
    for (const g of ln.g) w = Math.max(w, 11 + nw(g));
    const ww = Math.max(w - 12, 100), sd = side[id] = { tail: ln.tail ? wrapW(F2(ln.tail, 't'), ww, fG) : [], lead: ln.lead ? wrapW(F2(ln.lead, 't'), ww, fG) : [] };
    for (const t of [...sd.tail, ...sd.lead, ...(ln.gap || []).flatMap(q => (EN() ? q.t_en : q.t) || [])]) w = Math.max(w, 12 + textW(t, fG));
    C.ev.forEach((e, i) => {
      if (e.b[0] !== id) return;
      evl[i] = wrapW(F2(e, 't'), id === order[order.length - 1] ? 176 : 200, fE);
      w = Math.max(w, 11 + nw(node(...e.b)) + 8 + Math.max(...evl[i].map(t => textW(t, fE))));
    });
    xs[id] = xe; xe += Math.max(58, Math.ceil(w) + GAPW);
  }
  const px = id => xs[id] + 8, py = g => Y0 + (g - 1) * RH, W = Math.ceil(xe), H = Y0 + 34 * RH + 10;
  let s = '';
  for (let g = 1; g <= 34; g++) if (g === 1 || g % 5 === 0) s += `<text class="ax" x="4" y="${py(g) + 4}">${L('第' + g + '代', 'gen. ' + g)}</text><line x1="${X0 - 4}" x2="${W}" y1="${py(g)}" y2="${py(g)}" stroke="#1c2540"/>`;
  for (const ln of C.lines) {
    const x0 = px(ln.id) - 4, real = ln.g.filter(x => !x.ghost), sd = side[ln.id];
    s += `<text class="hd${ln.ref ? ' rf' : ''}" x="${px(ln.id)}" y="22">${esc(F2(ln, 'n'))}</text>`;
    for (let i = 1; i < real.length; i++) {
      const a = real[i - 1].g, b = real[i].g, gp = (ln.gap || []).some(q => q.a === a && q.b === b);
      s += `<path class="${gp ? 'gp' : 'ln'}" d="M${x0},${py(a)} V${py(b)}"/>`;
    }
    for (const q of (ln.gap || [])) if (q.t) (EN() ? q.t_en : q.t).forEach((t, k) => { s += `<text class="gpt" x="${x0 + 8}" y="${py(q.at) + k * 15}">${esc(t)}</text>`; });
    if (ln.tail) { s += `<path class="gp" d="M${x0},${py(ln.tail.a)} V${py(ln.tail.b)}"/>`; sd.tail.forEach((t, k) => { s += `<text class="gpt" x="${x0 + 8}" y="${py((ln.tail.a + ln.tail.b) / 2) + 4 + (k - (sd.tail.length - 1) / 2) * 15}">${esc(t)}</text>`; }); }
    if (ln.lead) { const n = sd.lead.length; s += `<path class="gp" d="M${x0},${py(ln.lead.g) - RH / 2 - (n - 1) * 15} V${py(ln.g[0].g)}"/>`; sd.lead.forEach((t, k) => { s += `<text class="gpt" x="${x0 + 8}" y="${py(ln.lead.g) + 4 - (n - 1 - k) * 15}">${esc(t)}</text>`; }); }
    if (ln.p) { const [pa, pg] = ln.p, yb = py(pg) + RH / 2; s += `<path class="ln" d="M${px(pa) - 4},${py(pg)} V${yb} H${x0} V${py(ln.g[0].g)}"/>`; }
    for (const x of ln.g) {
      const hollow = x.ghost || x.open;
      s += `<circle cx="${x0}" cy="${py(x.g)}" r="${hollow ? 3 : 2.6}" ${hollow ? `fill="var(--bg)" stroke="#9ba5bd" stroke-width="1.2"${x.ghost ? ' stroke-dasharray="2 2"' : ''}` : 'fill="#9ba5bd"'}/>`;
      s += `<text${x.ghost ? ' class="gpt"' : ''} x="${px(ln.id) + 3}" y="${py(x.g) + 4.5}">${esc(lab(x))}<title>${esc(x.t + ' ' + x.e)}</title></text>`;
    }
  }
  C.ev.forEach((e, i) => {
    const xa = px(e.a[0]) + 3 + nw(node(...e.a)) + 5, ya = py(e.a[1]), xb = px(e.b[0]) - 8, yb = py(e.b[1]), lx = px(e.b[0]) + 3 + nw(node(...e.b)) + 8, n = evl[i].length;
    s += `<path class="evp" d="M${xa},${ya} ${ya === yb ? '' : `H${xb - 22} `}L${xb},${yb}" marker-end="url(#ah2)"/>`;
    evl[i].forEach((t, k) => { s += `<text class="ev" x="${lx}" y="${yb + 4.5 - (n - 1 - k) * 15}">${esc(t)}</text>`; });
  });
  putChart('chu', W, H, s + `<defs><marker id="ah2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ec5a33"/></marker></defs>`, L('楚先祖世代圖', 'Chu ancestors by generation'));
  $('chunote').textContent = F2(C, 'note');
  $('chud').innerHTML = `<p style="margin:0 0 8px">${esc(F2(C, 'note2'))}</p><div class="scroll"><table class="ypg chs"><thead><tr><th>${L('出處', 'Source')}</th><th>${L('簡文', 'Text')}</th><th>${L('頁', 'Page')}</th></tr></thead><tbody>` +
    C.slips.map(r => `<tr><td>${esc(F2(r, 's'))}</td><td>${EN() ? esc(r.t_en) + ' <span class="q note">' + esc(r.t) + '</span>' : '<span class="q">' + esc(r.t) + '</span>'}</td><td class="note">${esc(r.p)}</td></tr>`).join('') +
    `</tbody></table></div><p class="note" style="margin:8px 0 0">${esc(F2(C, 'src'))}</p>`;
}

function showSeg(ti, gi) {
  const t = CHR.traditions[ti], d = $('lgd'); d.dataset.set = 1;
  let h = `<b>${esc(F2(t, 'n'))}</b> <span class="note">${esc(F2(t, 'd'))}</span>`;
  if (gi !== null) {
    const g = t._g[gi];
    h += g.items.map(s => `<div style="margin-top:8px"><b style="font-size:16px">${esc(F2(s, 'n'))}</b>${s.k === 'none' ? '' : ' <span class="note">' + span(s.a, s.b) + '</span>'}<div class="qq">${esc(F2(s, 'q'))}</div></div>`).join('');
  }
  h += `<p style="margin:10px 0 4px">${esc(F2(t, 'how'))}</p><span class="note">${L('出處：', 'Source: ')}${esc(F2(t, 'src'))}</span>`;
  d.innerHTML = h;
  document.querySelectorAll('#lgt .seg').forEach(b => b.classList.toggle('sel', gi !== null && +b.dataset.t === ti && +b.dataset.g === gi));
}

/* ---------- UI wiring ---------- */
function syncTime() {
  $('iera').value = S.y <= 0 ? 'bc' : 'ad'; $('iy').value = S.y <= 0 ? 1 - S.y : S.y; $('im').value = S.m; $('id').value = S.d;
  $('it').value = pad(Math.floor(S.min / 60)) + ':' + pad(Math.floor(S.min % 60));
}
function syncInputs() {
  syncTime();
  $('ip').value = S.place; $('ila').value = S.lat; $('ilo').value = S.lon;
  $('ieng').value = S.eng; $('idt').value = S.dtm; $('ido').value = S.dto; $('ici').value = S.ci; $('iproj').value = S.proj;
  document.querySelectorAll('#layers input').forEach(e => e.checked = !!S.L[e.dataset.k]);
  document.querySelectorAll('#lbar button[data-k]').forEach(b => b.classList.toggle('on', !!S.L[b.dataset.k]));
  document.querySelectorAll('#scenes button').forEach(b => b.classList.toggle('on', b.dataset.id === S.scene));
}
function update(checks = true) {
  if (!ready) return;
  FZ.setEngine(S.eng); FZ.setDeltaT(S.dtm, S.dto);
  compute();
  if (S.track && S.sel) { const aa = selAA(); if (aa) { S.az = aa.az; S.alt = clamp(aa.alt, -20, 90); } }
  drawSky(); drawBand(); if (checks) scheduleChecks(); refreshCard();
}
function readInputs() {
  const y = Math.round(+$('iy').value), m = Math.round(+$('im').value), d = Math.round(+$('id').value), bc = $('iera').value === 'bc';
  if (y >= 1 && y <= 4000) S.y = bc ? 1 - y : y; if (m >= 1 && m <= 12) S.m = m; if (d >= 1 && d <= 31) S.d = d;
  const t = ($('it').value || '00:00').split(':'); S.min = (+t[0]) * 60 + (+t[1] || 0);
  S.scene = null; update(); syncInputs();
}
function sceneNote() { const sc = SCENES.find(s => s.id === S.scene); $('sceneNote').textContent = sc ? L(sc.n[0], sc.n[1]) : ''; }
function applyScene(sc) {
  if (S.rate) setRate(0);
  Object.assign(S, { y: sc.y, m: sc.m, d: sc.d, place: sc.p, lat: PL[sc.p].lat, lon: PL[sc.p].lon, az: sc.az, alt: sc.alt, fov: sc.fov, scene: sc.id,
    trail: sc.trail || null, sel: sc.sel ? { kind: 'body', k: sc.sel } : null, track: false });
  const t = sc.h.split(':'); S.min = (+t[0]) * 60 + (+t[1]);
  sceneNote(); syncInputs(); update(); refreshCard(true);
}
function step(mins) { setFromJD(jdUT() + mins / 1440); S.scene = null; syncInputs(); update(); }
function toggleLayer(k) { S.L[k] = S.L[k] ? 0 : 1; syncInputs(); update(false); }
function cycleProj() { const ks = Object.keys(PROJ); S.proj = ks[(ks.indexOf(S.proj) + 1) % ks.length]; S.fov = clampFov(S.fov); syncInputs(); update(false); flashView(L(PROJ[S.proj].n[0], PROJ[S.proj].n[1])); }
function flashView(t) { const el = $('flash'); el.textContent = t; el.classList.add('on'); clearTimeout(flashView.tm); flashView.tm = setTimeout(() => el.classList.remove('on'), 1400); }
let stageActive = false;
function isFull() { return $('stage').classList.contains('full'); }
function setFull(on) {
  const st = $('stage'); st.classList.toggle('full', on); document.body.classList.toggle('noscroll', on);
  $('bfull').textContent = on ? L('退出', 'Exit') : L('全屏', 'Full screen');
  if (on) { stageActive = true; try { st.focus({ preventScroll: true }); const p = st.requestFullscreen && st.requestFullscreen(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
  else if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { } }
  requestAnimationFrame(() => { resize(); update(false); });
}
function toggleHelp(force) { const h = $('help'); const on = force !== undefined ? force : h.hidden; h.hidden = !on; }
const opts = list => list.map(([v, z, e]) => `<option value="${v}">${esc(L(z, e))}</option>`).join('');
// everything whose text depends on the language
function buildUI() {
  $('scenes').innerHTML = SCENES.map(s => `<button data-id="${s.id}">${esc(L(s.t[0], s.t[1]))}</button>`).join('');
  $('dirs').innerHTML = [['北', 'N', 0], ['東', 'E', 90], ['南', 'S', 180], ['西', 'W', 270], ['天頂', 'Zenith', -1], ['＋', '＋', 'in'], ['－', '－', 'out']].map(([z, e, v]) => `<button data-v="${v}" aria-label="${L(z, e)}">${L(z, e)}</button>`).join('');
  $('steps').innerHTML = [['−1日', '−1 d', -1440], ['−1時', '−1 h', -60], ['−10分', '−10 m', -10], ['＋10分', '+10 m', 10], ['＋1時', '+1 h', 60], ['＋1日', '+1 d', 1440]].map(([z, e, v]) => `<button data-v="${v}">${L(z, e)}</button>`).join('');
  $('lbar').innerHTML = LBAR.map(([k, z, e, key]) => `<button data-k="${k}">${L(z, e)}<kbd>${key}</kbd></button>`).join('') + `<button data-p="1">${L('投影', 'Projection')}<kbd>P</kbd></button>`;
  $('layers').innerHTML = LAYERS.map(([k, z, e]) => `<label><input type="checkbox" data-k="${k}" id="ly_${k}">${L(z, e)}</label>`).join('');
  $('ip').innerHTML = Object.keys(PL).map(k => `<option value="${k}">${esc(plName(k))}</option>`).join('');
  $('iproj').innerHTML = Object.entries(PROJ).map(([k, v]) => `<option value="${k}">${esc(L(v.n[0], v.n[1]))}</option>`).join('');
  $('ieng').innerHTML = opts([['swe', '瑞士星曆表（Moshier，預算表）', 'Swiss Ephemeris (Moshier, tabulated)'], ['ae', 'Astronomy Engine 2.1.19', 'Astronomy Engine 2.1.19']]);
  $('idt').innerHTML = opts([['swe', 'Stephenson 等 2016（瑞士星曆表）', 'Stephenson et al. 2016 (Swiss Ephemeris)'], ['em', 'Espenak–Meeus 2006', 'Espenak–Meeus 2006']]);
  $('ici').innerHTML = opts([['ecl', '距星黃經＋古度（江曉原式）', 'Determinative longitude + dù (Jiāng’s)'], ['eq', '赤道入宿度（時圈交黃道）', 'Equatorial lodge degrees (hour circles)']]);
  $('iera').innerHTML = opts([['bc', '公元前', 'BC'], ['ad', '公元', 'AD']]);
  $('find').placeholder = L('查找星名：大角、歲星、Arcturus、α Boo…', 'Find: Arcturus, α Boo, Great Horn, 大角 …');
  $('bfull').textContent = isFull() ? L('退出', 'Exit') : L('全屏', 'Full screen');
  $('blang').textContent = EN() ? '繁體' : 'EN';
  $('load').textContent = L('正在載入星表與星曆表…', 'Loading the star catalogue and ephemeris…');
  document.querySelectorAll('#langsw button').forEach(b => b.classList.toggle('on', b.dataset.l === S.lang));
  showRate();
}
function setLang(l, init) {
  S.lang = l === 'en' ? 'en' : 'zh';
  document.documentElement.dataset.lang = S.lang; document.documentElement.lang = EN() ? 'en' : 'zh-Hant';
  [SANS, SERIF] = FONTS[S.lang]; document.title = L('武王伐紂天象模擬', 'The Sky of the Zhou Conquest');
  try { localStorage.setItem('fz-lang', S.lang); } catch (e) { }
  buildUI(); renderFinds();
  if (!ready || init) return;
  delete $('lgd').dataset.set; delete $('rcd').dataset.set; delete $('wzd').dataset.set;
  syncInputs(); sceneNote(); renderMatrix(); render44(); renderChrono(); renderLists(); renderSeq(); renderGen(); renderChu(); renderYear(); $('w44').textContent = ''; update(); refreshCard(true);
}

function wire() {
  $('langsw').onclick = e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.l); };
  $('scenes').onclick = e => { const b = e.target.closest('button'); if (b) applyScene(SCENES.find(s => s.id === b.dataset.id)); };
  $('dirs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; S.track = false; if (v === 'in') S.fov = clampFov(S.fov / 1.3); else if (v === 'out') S.fov = clampFov(S.fov * 1.3); else if (v === '-1') { S.alt = 89; } else { S.az = +v; S.alt = Math.min(S.alt, 40); } update(false); };
  $('steps').onclick = e => { const b = e.target.closest('button'); if (b) step(+b.dataset.v); };
  $('tbar').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t;
    if (t === 'slow') slower(); else if (t === 'fast') faster(); else if (t === 'play') togglePlay(); else if (t === 'full') setFull(!isFull()); else if (t === 'help') toggleHelp(); else if (t === 'lang') setLang(EN() ? 'zh' : 'en');
  };
  $('lbar').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) cycleProj(); else toggleLayer(b.dataset.k); };
  $('card').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'center') centerSel(); else if (a === 'track') { S.track = !S.track; update(false); refreshCard(true); }
    else if (a === 'trail') { S.trail = S.trail === S.sel.k ? null : S.sel.k; TR = null; update(false); refreshCard(true); }
    else if (a === 'close') { S.sel = null; S.track = false; update(false); refreshCard(true); }
    else if (a === 'link') {
      const box = $('cLink'), u = shareLink(); box.value = u; box.hidden = false; box.focus(); box.select();
      try { navigator.clipboard.writeText(u).then(() => flashView(L('連結已複製', 'Link copied')), () => { }); } catch (err) { }
    }
  };
  $('find').addEventListener('change', doFind);
  $('find').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doFind(); } });
  $('help').onclick = e => { if (e.target.closest('button')) toggleHelp(false); };
  $('ip').onchange = () => { S.place = $('ip').value; if (S.place !== 'custom') { S.lat = PL[S.place].lat; S.lon = PL[S.place].lon; } syncInputs(); update(); };
  for (const id of ['ila', 'ilo']) $(id).onchange = () => { const la = +$('ila').value, lo = +$('ilo').value; if (Math.abs(la) <= 89 && Math.abs(lo) <= 180) { S.lat = la; S.lon = lo; S.place = 'custom'; PL.custom.lat = la; PL.custom.lon = lo; } syncInputs(); update(); };
  for (const id of ['iera', 'iy', 'im', 'id', 'it']) $(id).onchange = readInputs;
  $('layers').onchange = e => { const k = e.target.dataset.k; if (k) { S.L[k] = e.target.checked ? 1 : 0; syncInputs(); update(false); } };
  $('iproj').onchange = () => { S.proj = $('iproj').value; S.fov = clampFov(S.fov); update(false); };
  $('ieng').onchange = () => { S.eng = $('ieng').value; TR = null; update(); };
  $('idt').onchange = () => { S.dtm = $('idt').value; update(); };
  $('ido').onchange = () => { const v = +$('ido').value; S.dto = Math.abs(v) <= 6 ? v : 0; update(); };
  $('ici').onchange = () => { S.ci = $('ici').value; update(); yearTable(); };
  $('ygo').onclick = yearTable; $('yy').onchange = yearTable;
  $('ytab').onclick = e => {
    const tr = e.target.closest('tr[data-i]'); if (!tr) return; const r = YROWS[+tr.dataset.i];
    document.querySelectorAll('#ytab tr').forEach(x => x.classList.toggle('sel', x === tr));
    if (S.rate) setRate(0);
    Object.assign(S, { place: 'muye', lat: PL.muye.lat, lon: PL.muye.lon, az: 180, alt: 42, fov: 110, scene: null, sel: { kind: 'body', k: 'jupiter' }, track: false });
    const tr0 = r.ok ? r.trJ : FZ.jdFromJulian(r.y, r.m, r.d, 5 - PL.muye.lon / 15);
    setFromJD(tr0); sceneNote(); syncInputs(); update(); refreshCard(true); $('sim').scrollIntoView({ behavior: 'smooth' });
  };
  $('fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (k === '__clear') { for (const x in FIL) delete FIL[x]; } else { FIL[k] = !FIL[k] ? 'u' : FIL[k] === 'u' ? 'x' : null; $('mxfold').open = true; } renderMatrix(); };
  $('mx').onclick = e => { const tr = e.target.closest('tr[data-i]'); if (!tr) return; const r = SCH.rows[+tr.dataset.i]; if (!r.year) return; $('yy').value = r.year; yearTable(); const sc = r.sc && SCENES.find(s => s.id === r.sc); if (sc) applyScene(sc); $('year').scrollIntoView({ behavior: 'smooth' }); };
  $('t44').onclick = e => { const c = e.target.closest('.c'); if (!c) return; const y = +c.dataset.y; const r = SCH.list44.find(x => x.year === y); $('w44').textContent = L(`前${y}：`, `${y} BC: `) + F2(r, 'who'); $('yy').value = y; yearTable(); };
  $('lgt').onclick = e => { const b = e.target.closest('.seg'); if (b) return showSeg(+b.dataset.t, +b.dataset.g); const n = e.target.closest('.nm'); if (n) showSeg(+n.dataset.t, null); };
  $('nl').onclick = e => { const b = e.target.closest('.nm2'); if (b) nlShow(b.dataset.k); };
  $('rc').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = CHR.rongcheng.seq[+b.dataset.i]; $('rcd').dataset.set = 1; $('rcd').innerHTML = `<b>${esc(F2(s, 'n'))}</b><div class="qq">${esc(s.q)}</div>` + (EN() ? `<div>${esc(s.q_en)}</div>` : ''); document.querySelectorAll('#rc button').forEach(x => x.classList.toggle('sel', x === b)); };
  $('wzt').onclick = e => { const b = e.target.closest('.seg'); if (!b) return; const r = CHR.wz.rows[+b.dataset.r], s = r._s[+b.dataset.s]; $('wzd').dataset.set = 1; $('wzd').innerHTML = `<b>${esc(F2(r, 'n'))}</b> <span class="note">${L('克殷 前' + r.y + '，積年 ' + r.t, 'conquest ' + r.y + ' BC, ' + r.t + ' years in all')}</span><div style="margin-top:6px">${esc(s.d)}</div>` + (r.note ? `<p class="note" style="margin:6px 0 0">${esc(F2(r, 'note'))}</p>` : ''); document.querySelectorAll('#wzt .seg').forEach(x => x.classList.toggle('sel', x === b)); };
  // pointer interaction
  let drag = null; const pts = new Map();
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); drag = { x: e.offsetX, y: e.offsetY, moved: false, d: pinchDist() }; cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => {
    if (!drag || !pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2) { const d = pinchDist(); if (drag.d) { S.fov = clampFov(S.fov * drag.d / d); drag.d = d; drag.moved = true; update(false); } return; }
    const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) { drag.moved = true; S.track = false; }
    const k = S.fov / W; S.az = FZ.wrap(S.az - dx * k); S.alt = clamp(S.alt + dy * k, -20, 90); drag.x = e.offsetX; drag.y = e.offsetY; update(false);
  });
  const end = e => {
    if (drag && !drag.moved) {
      let best = null, bd = 16; for (const h of hits) { const d = Math.hypot(h.x - e.offsetX, h.y - e.offsetY); if (d < bd) { bd = d; best = h; } }
      select(best ? (best.kind === 'body' ? { kind: 'body', k: best.k } : { kind: 'star', i: best.i }) : null, false);
    }
    pts.delete(e.pointerId); if (!pts.size) { drag = null; cv.style.cursor = 'grab'; }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  function pinchDist() { const v = [...pts.values()]; return v.length === 2 ? Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) : 0; }
  cv.addEventListener('wheel', e => { e.preventDefault(); S.fov = clampFov(S.fov * Math.exp(e.deltaY * 0.001)); update(false); }, { passive: false });
  const ro = new ResizeObserver(() => { resize(); if (ready) { drawSky(); drawBand(); } }); ro.observe(cv); ro.observe(bandCv);
  let fitT = 0, fitW = window.innerWidth;
  const refit = () => { clearTimeout(fitT); fitT = setTimeout(() => { if (ready) { renderGen(); renderChu(); } }, 160); };
  window.addEventListener('resize', () => { if (window.innerWidth !== fitW) { fitW = window.innerWidth; refit(); } });
  try { document.fonts.ready.then(refit); document.fonts.addEventListener('loadingdone', refit); } catch (e) { }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-go]'); if (!a) return;
    const el = $(a.dataset.go); if (!el) return; e.preventDefault();
    const d = el.closest('details'); if (d) d.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // keyboard (Stellarium-like), active in full screen or after clicking the sky
  document.addEventListener('pointerdown', e => { stageActive = !!(e.target.closest && e.target.closest('#stage')); }, true);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && isFull()) setFull(false); });
  window.addEventListener('keydown', e => {
    if (!ready || (!isFull() && !stageActive)) return;
    const tg = e.target; if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, lk = k.length === 1 ? k.toLowerCase() : k; let used = true;
    const LK = { e: 'eqg', z: 'grid', c: 'cn', w: 'w', v: 'lab', g: 'ground', a: 'atm', m: 'mw', ',': 'ecl', '.': 'eq', ';': 'mer', x: 'xiu', r: 'refr', n: 'zp' };
    if (LK[lk]) toggleLayer(LK[lk]);
    else switch (lk) {
      case 'ArrowLeft': S.track = false; S.az = FZ.wrap(S.az - S.fov / 12); update(false); break;
      case 'ArrowRight': S.track = false; S.az = FZ.wrap(S.az + S.fov / 12); update(false); break;
      case 'ArrowUp': S.track = false; S.alt = clamp(S.alt + S.fov / 12, -20, 90); update(false); break;
      case 'ArrowDown': S.track = false; S.alt = clamp(S.alt - S.fov / 12, -20, 90); update(false); break;
      case 'PageUp': S.fov = clampFov(S.fov / 1.25); update(false); break;
      case 'PageDown': S.fov = clampFov(S.fov * 1.25); update(false); break;
      case 'j': slower(); break; case 'k': togglePlay(); break; case 'l': faster(); break;
      case '=': case '+': step(1440); break; case '-': step(-1440); break;
      case ']': step(7 * 1440); break; case '[': step(-7 * 1440); break;
      case ' ': centerSel(); break;
      case 't': if (S.sel) { S.track = !S.track; update(false); refreshCard(true); } break;
      case 'p': cycleProj(); break;
      case 'f': setFull(!isFull()); break;
      case 'h': case '?': toggleHelp(); break;
      case 'Escape': if (!$('help').hidden) toggleHelp(false); else if (isFull()) setFull(false); else if (S.sel) select(null); break;
      default: used = false;
    }
    if (used) e.preventDefault();
  });
}

/* ---------- findings (static numbers from the Swiss-Ephemeris re-run; see method) ---------- */
const FINDS = [
  ['04:55', '前1044年1月9日甲子，牧野所見歲星上中天的地方時，高59.8°；與《回天》「4:55、約60°」相同。', 'Local time of Jupiter’s transit at Mùyě on 9 January 1044 BC (jiǎzǐ), 59.8° high. Huítiān has “4:55, about 60°”.'],
  ['23:50', '斷代工程的前1046年1月20日：歲星在前一日夜23:50已中天（《回天》作23:45），甲子朝不在中天，但歲在鶉火。', 'On the Project’s 20 January 1046 BC Jupiter had already transited at 23:50 the night before (Huítiān: 23:45). It was not on the meridian on jiǎzǐ morning, though it was in Chúnhuǒ.'],
  [['16 次', '16 events'], '逐刻掃描前1119—前1000年，在《回天》第二方案三條件下得到16次「月在天駟、日在析木」，該書列13日，其中6日與之重合，另7日在月過房宿一之時日黃經為222.1°–250.6°，略出其自定的223°–249°。', 'An hour-by-hour scan of 1119–1000 BC under the three conditions of Huítiān’s second scheme finds 16 cases of “Moon in the Heavenly Team, Sun in Xīmù”. The book lists 13 dates. Six coincide; for the other seven the Sun was at 222.1°–250.6° when the Moon passed π Sco, just outside the book’s own 223°–249°.'],
  [['仍為一組', 'Still one'], '對這16次逐一自動補做其後三步：出師之晨歲星在東半天、此後20–60日內甲子日「歲鼎」、《武成》兩朔干支（辛卯或壬辰；庚申或辛酉）。只有前1045年12月3日→前1044年1月9日全部通過。', 'Each of the 16 was then put through the remaining three steps: Jupiter in the eastern sky on the morning of the march, a jiǎzǐ day with suì dǐng 20–60 days later, and the two Wǔchéng new moons (xīnmǎo or rénchén; gēngshēn or xīnyǒu). Only 3 December 1045 → 9 January 1044 BC passes them all.'],
  [['8.2→9.18', '2 Aug → 18 Sep'], '按江式次界，歲星自前1047年8月2日入鶉火，前1046年3月18日留，至前1046年9月18日方出：孟津之會（前1047）與工程、班大為之年（前1046）都在「歲在鶉火」之內。', 'With Jiāng’s boundaries Jupiter entered Chúnhuǒ on 2 August 1047 BC, stood stationary on 18 March 1046, and left on 18 September 1046. Both the Mèngjīn assembly (1047) and the Project’s and Pankenier’s year (1046) fall inside “Jupiter in Chúnhuǒ”.'],
  [['1月20日後60日', '60 days after 20 Jan'], '班大為2013年書作「1046 BCE 3月20日」，並稱1月20日恰早一周甲；按儒略曆甲子為3月21日。', 'Pankenier’s 2013 book gives “20 March 1046 BCE” and says 20 January is exactly one sixty-day cycle earlier; in the Julian calendar the jiǎzǐ day is 21 March.']
];
function renderFinds() {
  $('finds').innerHTML = FINDS.map(([k, z, e]) => `<div class="find"><div class="k">${Array.isArray(k) ? L(k[0], k[1]) : k}</div><p>${L(z, e)}</p></div>`).join('');
  const BODYN = { m: ['月', 'Moon'], s: ['日', 'Sun'], me: ['水星', 'Mercury'], j: ['木星', 'Jupiter'] };
  const C2 = [['swe', 'm', 0.005], ['swe', 's', 0.012], ['swe', 'me', 0.017], ['swe', 'j', 0.014], ['ae', 'm', 0.604], ['ae', 's', 0.007], ['ae', 'me', 0.057], ['ae', 'j', 0.095]];
  $('cmp').innerHTML = C2.map(([e, b, mx]) => `<div class="r"><span>${e === 'swe' ? L('瑞士星曆表', 'Swiss Ephemeris') : 'Astronomy Engine'} · ${L(BODYN[b][0], BODYN[b][1])}</span><span class="bar"><i class="${e === 'ae' ? 'b' : ''}" style="width:${Math.max(0.8, mx / 0.65 * 100)}%"></i></span><span>${L('最大 ', 'max ')}${mx.toFixed(3)}°</span></div>`).join('');
}

/* ---------- boot ---------- */
let SKYD = null;
async function fetchJSON(url, onp) {
  const emb = document.getElementById('fz:' + url);   // the single-file build carries the data in the page
  if (emb) { const t = emb.textContent; onp(t.length); return JSON.parse(t); }
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(); const chunks = []; let n = 0;
  for (; ;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); n += value.length; onp(n); }
  const all = new Uint8Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
  return JSON.parse(new TextDecoder().decode(all));
}
async function boot(saved) {
  let lang = saved && saved.lang; if (!lang) { try { lang = localStorage.getItem('fz-lang'); } catch (e) { } }
  const hashLang = () => { try { const l = new URLSearchParams(location.hash.replace(/^#/, '')).get('lang'); return l === 'en' || l === 'zh' ? l : null; } catch (e) { return null; } };
  lang = hashLang() || lang;
  S.lang = lang === 'en' ? 'en' : 'zh';
  wire(); setLang(S.lang, true);
  const prog = { e: 0, s: 0, c: 0, h: 0 }; const show = () => { $('load').textContent = L('正在載入星表與星曆表… ', 'Loading the star catalogue and ephemeris… ') + ((prog.e + prog.s + prog.c + prog.h) / 1048576).toFixed(2) + ' MB / 1.4 MB'; };
  try {
    const [eph, sky, sch, chr, lst] = await Promise.all([
      fetchJSON('data/ephem.json', n => { prog.e = n; show(); }), fetchJSON('data/sky.json', n => { prog.s = n; show(); }), fetchJSON('data/scholars.json', n => { prog.c = n; show(); }), fetchJSON('data/chrono.json', n => { prog.h = n; show(); }), fetchJSON('data/lists.json', () => { })]);
    FZ.initEphem(eph); FZ.initSky(sky); SKYD = sky; SCH = sch; CHR = chr; LST = lst;
  } catch (err) { $('load').textContent = L('數據載入失敗：', 'Could not load the data: ') + err.message; return; }
  $('load').style.display = 'none'; ready = true;
  resize(); buildFind();
  try { window.claude?.hot?.snapshot?.(() => S); } catch (e) { }
  if (saved && saved.y) { Object.assign(S, saved, { rate: 0, lang: S.lang }); S.L = Object.assign({ atm: 1, eqg: 0, mer: 0, zp: 1 }, saved.L || {}); if (S.sel && S.sel.kind === 'ast') S.sel = null; sceneNote(); syncInputs(); update(); refreshCard(true); } else applyScene(SCENES[1]);
  applyHash();
  window.addEventListener('hashchange', () => { const l = hashLang(); if (l && l !== S.lang) setLang(l); applyHash(); });
  showRate(); renderMatrix(); render44(); renderChrono(); renderLists(); renderSeq(); renderGen(); renderChu(); $('yy').value = S.yr || 1044; yearTable();
}
window.__FZDBG = { t: n => { const a = performance.now(); for (let i = 0; i < n; i++) update(false); return (performance.now() - a) / n; }, S, setLang };
if (window.claude?.hot?.ready) window.claude.hot.ready(d => boot(d)); else boot(window.claude?.hot?.data ?? {});
}
