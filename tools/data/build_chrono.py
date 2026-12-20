# Builds data/chrono.json: several traditional chronologies chained back from each tradition's own anchor.
# Years are BC (positive). Segment a = first year, b = last year (inclusive). Text in Traditional Chinese and English.
import json, pathlib, unicodedata
T = []
def seg(n, en, a, b, k, q, qe): return dict(n=n, n_en=en, a=a, b=b, k=k, q=q, q_en=qe)
WZ = ['武王', '成王', '康王', '昭王', '穆王', '共王', '懿王', '孝王', '夷王', '厲王', '共和', '宣王', '幽王']
WZE = ['Wu', 'Cheng', 'Kang', 'Zhao', 'Mu', 'Gong', 'Yih', 'Xiao', 'Yi', 'Li', 'Gonghe', 'Xuan', 'You']
def wz(start, years, q, qe):
    out, y = [], start
    for n, e, yrs in zip(WZ, WZE, years):
        out.append(seg(n, e, y, y - yrs + 1, 'zhou', f'{n} {yrs} 年。' + q, f'{e}: {yrs} years. ' + qe)); y -= yrs
    assert y == 770, (start, y)
    return out
KS = '《武王克商之年研究》p.11「古代學者所定克商之年一覽表」'
KSE = 'Wǔwáng kè Shāng zhī nián yánjiū (1997), p.11, table of pre-modern conquest dates'

# 1 劉歆《世經》
segs = [seg('太昊—帝摯', 'Taihao to Di Zhi', 2700, 2304, 'none', '《世經》列太昊、炎帝、黃帝、少昊、顓頊、帝嚳、帝摯，但不給在位年數；此處只表示其在堯之前，長度無意義。',
            'The Shìjīng lists Taihao, Yandi, Huangdi, Shaohao, Zhuanxu, Di Ku and Di Zhi but gives no reign lengths. The bar only shows that they precede Yao; its length means nothing.'),
        seg('堯', 'Yao', 2303, 2234, 'di', '帝堯「即位七十載」。', 'Yao “reigned seventy years”.'),
        seg('舜', 'Shun', 2233, 2184, 'di', '帝舜「即位五十載」。', 'Shun “reigned fifty years”.'),
        seg('夏', 'Xia', 2183, 1752, 'xia', '伯禹夏后氏「繼世十七王，四百三十二歲」。', 'Yu of Xia: “seventeen kings in succession, 432 years”.'),
        seg('殷', 'Yin (Shang)', 1751, 1123, 'shang', '「凡殷世繼嗣三十一王，六百二十九歲」；「自伐桀至武王伐紂，六百二十九歲」。', '“Yin had thirty-one kings in all, 629 years”; “from the attack on Jie to King Wu’s attack on Zhòu, 629 years”.')]
segs += wz(1122, [7, 37, 26, 51, 55, 10, 25, 15, 15, 40, 14, 46, 11], '西周王年據' + KS + '第2欄（劉歆《三統曆》）。', 'Reign lengths from ' + KSE + ', column 2 (Liú Xīn).')
T.append(dict(id='sj', n='劉歆《世經》', n_en='Liú Xīn, Shìjīng', d='西漢末', d_en='end of Western Han', anchor=1122,
  how='錨點：上元至伐紂142109歲、至漢元143025歲，相減得916年；漢元年為前206年，故伐紂在前1122年。由此按「六百二十九歲」「四百三十二歲」「五十載」「七十載」首尾相接上推，不計喪期。',
  how_en='Anchor: 142,109 years from the Grand Origin to the attack on Zhòu and 143,025 to the first year of Han; the difference is 916 years, and Han begins in 206 BC, so the conquest falls in 1122 BC. From there the 629, 432, 50 and 70 years are chained upward end to end, with no mourning intervals.',
  src='《漢書·律曆志下》引《世經》；西周王年見' + KS, src_en='Shìjīng, quoted in Hànshū, Lǜlì zhì B; Western Zhou reigns from ' + KSE, segs=segs))

# 2 皇甫謐《帝王世紀》
segs = [seg('伏羲十六世', 'Fuxi line (16 rulers)', 3400, 3184, 'none', '「及女媧氏沒，次有大庭氏……無懷氏，凡十五世，皆襲庖犧之號。」無年數，長度無意義。',
            '“After Nüwa came Dating … Wuhuai, fifteen generations in all, each taking over the title of Paoxi.” No years are given; the bar’s length means nothing.'),
        seg('炎帝神農氏八世', 'Yandi Shennong (8 rulers)', 3183, 2654, 'huang', '炎帝「在位百二十年而崩。至榆罔，凡八世，合五百三十年」。', 'Yandi “reigned 120 years. Down to Yuwang there were eight generations, 530 years in all”.'),
        seg('黃帝', 'Huangdi', 2653, 2554, 'di', '「在位百年而崩，年百一十歲。」', '“Reigned a hundred years and died aged 110.”'),
        seg('少昊', 'Shaohao', 2553, 2454, 'di', '「在位百年而崩。」（此輯本作百年；他書引作八十四年。）', '“Reigned a hundred years.” (So this collection of fragments; other quotations give eighty-four.)'),
        seg('顓頊', 'Zhuanxu', 2453, 2376, 'di', '「在位七十八年，年九十八歲。」', '“Reigned 78 years and died aged 98.”'),
        seg('帝嚳', 'Di Ku', 2375, 2306, 'di', '「在位七十年，年一百五歲而崩。」（陶弘景云六十三年。）此輯本未給帝摯年數，不計。', '“Reigned 70 years and died aged 105.” (Táo Hóngjǐng says 63.) The fragments give no years for Di Zhi, so he is left out.'),
        seg('堯', 'Yao', 2305, 2208, 'di', '「即位九十八年，壽一百一十八歲。」', '“Reigned 98 years and lived to 118.”'),
        seg('（堯喪）', '(mourning)', 2207, 2206, 'gap', '「舜攝政二十八年而堯崩。三年喪畢。舜年八十一……始即真。」', '“Shun had been regent 28 years when Yao died. After the three years of mourning Shun, aged 81, took the throne in his own right.”'),
        seg('舜', 'Shun', 2205, 2186, 'di', '舜八十一即真，「九十五而使禹攝政，攝政五年崩，年百年也」。按八十一歲至百歲計，約二十年。', 'Shun took the throne at 81, “at 95 made Yu regent, and died after five years of the regency, aged 100”: about twenty years, counting from 81 to 100.'),
        seg('（舜喪）', '(mourning)', 2185, 2184, 'gap', '「五年舜崩，禹除舜喪，明年始即真。」', '“Shun died; Yu completed the mourning and took the throne the year after.”'),
        seg('夏十九王', 'Xia (19 kings)', 2183, 1752, 'xia', '「自禹至桀並數有窮，凡十九王，合四百三十二年。」', '“From Yu to Jie, counting the Youqiong usurpers, nineteen kings, 432 years in all.”'),
        seg('殷三十王', 'Yin (30 kings)', 1751, 1123, 'shang', '湯「為天子十三年」；「自湯得位至紂，凡六百二十九年」。', 'Tang “was Son of Heaven for thirteen years”; “from Tang’s accession to Zhòu, 629 years in all”.'),
        seg('西周', 'Western Zhou', 1122, 771, 'zhou', '「自克殷至秦滅周之歲，凡三十七王，八百六十七年。」秦滅周在前256年，算頭算尾得克殷前1122年（即《初學記》卷九所推）。若按書中各王年數累加（武6、成14、康26、昭51、穆55、共20、夷16……），' + KS + '推為前1116年。',
            '“From the defeat of Yin to the year Qin destroyed Zhou: thirty-seven kings, 867 years.” Zhou ended in 256 BC, so counting inclusively the conquest falls in 1122 BC (as the Chūxuéjì, j. 9, reckons). Adding the book’s individual reigns instead (Wu 6, Cheng 14, Kang 26, Zhao 51, Mu 55, Gong 20, Yi 16 …) the 1997 table arrives at 1116 BC.')]
T.append(dict(id='dw', n='皇甫謐《帝王世紀》', n_en='Huángfǔ Mì, Dìwáng shìjì', d='西晉（215—282）', d_en='Western Jin (215–282)', anchor=1122,
  how='錨點：周「八百六十七年」至秦滅周（前256），得克殷前1122年。再按殷629、夏432年上推；舜、堯之間按書中「三年喪畢」「明年即真」各留兩年空檔；帝摯未計。各段因算頭算尾可差一兩年。',
  how_en='Anchor: Zhou’s “867 years” down to Qin’s destruction of Zhou (256 BC) put the conquest in 1122 BC. Yin’s 629 and Xia’s 432 years are chained upward; two-year gaps are left after Yao and after Shun for the mourning the text mentions; Di Zhi is not counted. Inclusive counting can shift a segment by a year or two.',
  src='《帝王世紀》輯本（維基文庫；即 Notion「帝王世紀 全文」頁）', src_en='Dìwáng shìjì, collected fragments (Wikisource; the “帝王世紀 全文” page in Notion)', segs=segs))

# 3 今本《竹書紀年》
segs = [seg('黃帝', 'Huangdi', 2402, 2303, 'di', '今本：黃帝一百年。', 'Current text: Huangdi, 100 years.'),
        seg('（七年）', '(7 years)', 2302, 2296, 'gap', '黃帝陟後，左徹立主七年。', 'After Huangdi’s death Zuo Che kept his cult for seven years.'),
        seg('顓頊', 'Zhuanxu', 2295, 2218, 'di', '七十八年。', '78 years.'), seg('帝嚳', 'Di Ku', 2217, 2155, 'di', '六十三年。', '63 years.'), seg('摯', 'Zhi', 2154, 2146, 'di', '九年。', '9 years.'),
        seg('堯', 'Yao', 2145, 2046, 'di', '一百年（堯元年丙子＝前2145）。', '100 years (Yao 1, bǐngzǐ = 2145 BC).'),
        seg('（堯喪）', '(mourning)', 2045, 2043, 'gap', '三年。', 'Three years.'),
        seg('舜', 'Shun', 2042, 1993, 'di', '五十年；舜十四年（前2029）禹代舜事。', '50 years; in Shun 14 (2029 BC) Yu took over affairs.'),
        seg('（舜喪）', '(mourning)', 1992, 1990, 'gap', '三年。', 'Three years.'),
        seg('夏', 'Xia', 1989, 1559, 'xia', '禹元年前1989；桀三十一年（前1559）湯滅夏。', 'Yu 1 = 1989 BC; in Jie 31 (1559 BC) Tang destroyed Xia.'),
        seg('商', 'Shang', 1558, 1051, 'shang', '湯十八年即位為商元年（前1558）；帝辛五十二年（前1051）周始伐殷。', 'Tang’s 18th year, his accession, is Shang 1 (1558 BC); in Di Xin 52 (1051 BC) Zhou began the attack.')]
segs += wz(1050, [6, 37, 26, 19, 55, 12, 25, 9, 8, 12, 14, 46, 11], '今本西周王年，' + KS + '第1欄。', 'Current-text reigns, ' + KSE + ', column 1.')
T.append(dict(id='jb', n='今本《竹書紀年》', n_en='Bamboo Annals, Current text', d='戰國魏史；今本', d_en='Wei chronicle, Warring States; received text', anchor=1050,
  how='書中自帶干支紀年，年代直接讀出，不必上推（據倪德衛換算的公元年）。', how_en='The text carries its own cyclical year-names, so the dates are read off directly (BC equivalents as converted by Nivison).',
  src='Nivison, The Riddle of the Bamboo Annals (2009), pp.45–48, “present text” column；' + KS, src_en='Nivison, The Riddle of the Bamboo Annals (2009), pp.45–48, “present text” column; ' + KSE, segs=segs))

# 4 古本《竹書紀年》
segs = [seg('夏 471年', 'Xia, 471 years', 1994, 1524, 'xia', '《夏本紀》集解引：「自禹至桀十七世，有王與無王，用歲四百七十一年。」', 'Quoted in the Jíjiě to Shǐjì, Xià běnjì: “From Yu to Jie, seventeen generations, with and without a king, 471 years.”'),
        seg('商 496年', 'Shang, 496 years', 1523, 1028, 'shang', '《殷本紀》集解引：「湯滅夏以至于受，二十九王，用歲四百九十六年。」', 'Quoted in the Jíjiě to Yīn běnjì: “From Tang’s destruction of Xia down to Shou [Zhòu], twenty-nine kings, 496 years.”'),
        seg('西周 257年', 'Western Zhou, 257 years', 1027, 771, 'zhou', '《周本紀》集解引：「自武王滅殷以至幽王，凡二百五十七年。」', 'Quoted in the Jíjiě to Zhōu běnjì: “From King Wu’s destruction of Yin to King You, 257 years in all.”')]
T.append(dict(id='gb', n='古本《竹書紀年》', n_en='Bamboo Annals, Ancient text', d='戰國魏史佚文', d_en='fragments of the Wei chronicle', anchor=1027,
  how='錨點：幽王末年前771年，上推257年得克殷前1027年，再接商496、夏471年。只有三段總數，算頭算尾可差一年。',
  how_en='Anchor: King You’s last year, 771 BC; 257 years back gives a conquest in 1027 BC, then Shang’s 496 and Xia’s 471 years. Only three totals survive; inclusive counting can shift them by a year.',
  src='古本《竹書紀年》佚文（《史記》三家注所引）', src_en='Ancient-text fragments quoted in the Shǐjì commentaries', segs=segs))

# 5 邵雍《皇極經世》
segs = [seg('堯', 'Yao', 2357, 2258, 'di', '《通鑑前編》：「甲辰，陶唐氏帝堯元載……在位一百載。」', 'Tōngjiàn qiánbiān: “Jiǎchén, first year of Yao of Taotang … he reigned a hundred years.”'),
        seg('（堯喪）', '(mourning)', 2257, 2256, 'gap', '舜服堯喪三年。', 'Shun’s three years of mourning for Yao.'),
        seg('舜', 'Shun', 2255, 2206, 'di', '《通鑑前編》：「丙戌，有虞氏帝舜元載。」《紀元表》：「在位五十年。」（均見《五禮通考》卷128）', 'Tōngjiàn qiánbiān: “Bǐngxū, first year of Shun of Youyu.” Jìyuán biǎo: “he reigned fifty years.” (both as quoted in Wǔlǐ tōngkǎo j. 128)'),
        seg('夏—商', 'Xia and Shang', 2205, 1123, 'xs', '「丙子，夏后氏大禹元歲。」夏商之交（湯元年）本頁未據原書核對，故不分開。', '“Bǐngzǐ, first year of Yu the Great of Xia.” The Xia–Shang boundary (Tang’s first year) has not been checked against the original here, so the two are not divided.')]
segs += wz(1122, [7, 37, 26, 51, 55, 12, 25, 15, 16, 37, 14, 46, 11], '西周王年，' + KS + '第3欄。', 'Reigns from ' + KSE + ', column 3.')
T.append(dict(id='hj', n='邵雍《皇極經世》', n_en='Shào Yōng, Huángjí jīngshì', d='北宋；後世通行紀年所本', d_en='Northern Song; basis of the later standard chronology', anchor=1122,
  how='書以干支逐年排列，元年干支直接換算：堯元甲辰＝前2357，舜元丙戌＝前2255，禹元丙子＝前2205，克殷己卯＝前1122。',
  how_en='The book lists every year by its cyclical name, so first years convert directly: Yao 1 jiǎchén = 2357 BC, Shun 1 bǐngxū = 2255 BC, Yu 1 bǐngzǐ = 2205 BC, the conquest jǐmǎo = 1122 BC.',
  src='邵雍《皇極經世》；金履祥《資治通鑑前編》（引見《五禮通考》卷128）；' + KS, src_en='Shào Yōng, Huángjí jīngshì; Jīn Lǚxiáng, Zīzhì tōngjiàn qiánbiān (as quoted in Wǔlǐ tōngkǎo j. 128); ' + KSE, segs=segs))

# 6 夏商周斷代工程
P = [('夏', 'Xia', 2070, 1601, 'xia', '夏 2070—1600（暫以前2070年為夏始年）。', 'Xia 2070–1600 (2070 BC provisionally taken as its first year).'),
     ('商前期', 'Early Shang', 1600, 1301, 'shang', '商前期 1600—1300。', 'Early Shang 1600–1300.'),
     ('盤庚—小乙', 'Pan Geng to Xiao Yi', 1300, 1251, 'shang', '盤庚（遷殷後）、小辛、小乙 1300—1251，50年。', 'Pan Geng (after the move to Yin), Xiao Xin, Xiao Yi: 1300–1251, 50 years.'),
     ('武丁', 'Wu Ding', 1250, 1192, 'shang', '1250—1192，59年。', '1250–1192, 59 years.'), ('祖庚—康丁', 'Zu Geng to Kang Ding', 1191, 1148, 'shang', '1191—1148，44年。', '1191–1148, 44 years.'),
     ('武乙', 'Wu Yi', 1147, 1113, 'shang', '35年。', '35 years.'), ('文丁', 'Wen Ding', 1112, 1102, 'shang', '11年。', '11 years.'), ('帝乙', 'Di Yi', 1101, 1076, 'shang', '26年。', '26 years.'),
     ('帝辛', 'Di Xin', 1075, 1047, 'shang', '帝辛 1075—1046，30年。', 'Di Xin 1075–1046, 30 years.'),
     ('武王', 'Wu', 1046, 1043, 'zhou', '1046—1043，4年。', '1046–1043, 4 years.'), ('成王', 'Cheng', 1042, 1021, 'zhou', '22年。', '22 years.'), ('康王', 'Kang', 1020, 996, 'zhou', '25年。', '25 years.'),
     ('昭王', 'Zhao', 995, 977, 'zhou', '19年。', '19 years.'), ('穆王', 'Mu', 976, 923, 'zhou', '976—922，55年（共王當年改元）。', '976–922, 55 years (King Gong began his count in the same year).'),
     ('共王', 'Gong', 922, 900, 'zhou', '23年。', '23 years.'), ('懿王', 'Yih', 899, 892, 'zhou', '8年。', '8 years.'), ('孝王', 'Xiao', 891, 886, 'zhou', '6年。', '6 years.'), ('夷王', 'Yi', 885, 878, 'zhou', '8年。', '8 years.'),
     ('厲王', 'Li', 877, 842, 'zhou', '877—841，37年（共和當年改元）。', '877–841, 37 years (the Gonghe regency began its count in the same year).'), ('共和', 'Gonghe', 841, 828, 'zhou', '14年。', '14 years.'),
     ('宣王', 'Xuan', 827, 782, 'zhou', '46年。', '46 years.'), ('幽王', 'You', 781, 771, 'zhou', '11年。', '11 years.')]
T.append(dict(id='gc', n='夏商周斷代工程（2000）', n_en='Xia–Shang–Zhou Chronology Project (2000)', d='今人', d_en='modern', anchor=1046, how='表中年代直接取用。', how_en='Dates taken straight from its table.',
  src='《夏商周斷代工程1996—2000年階段成果報告·簡本》pp.86–88 表二十二', src_en='Brief Report of the Project (2000), pp.86–88, table 22', segs=[seg(*x) for x in P]))

# 7 倪德衛
P = [('堯', 'Yao', 2026, 1969, 'di', '倪德衛自推堯元年前2026（58年）。', 'Nivison’s own Yao 1 = 2026 BC (58 years).'),
     ('舜', 'Shun', 1968, 1917, 'di', '舜元年前1968；舜十四年即前1953年五星聚，禹代舜事。', 'Shun 1 = 1968 BC; Shun 14 = the five-planet conjunction of 1953 BC, when Yu took over.'),
     ('（舜喪）', '(mourning)', 1916, 1915, 'gap', '兩年。', 'Two years.'),
     ('夏', 'Xia', 1914, 1555, 'xia', '禹 de jure 元年前1914（實際始於前1953）；發（第十六王）1561—1555，桀為後增。', 'Yu’s de jure first year 1914 BC (de facto from 1953); Fa, the 16th king, 1561–1555; Jie’s reign is an invention.'),
     ('商', 'Shang', 1554, 1041, 'shang', '商元年前1554；帝辛元年前1086。', 'Shang 1 = 1554 BC; Di Xin 1 = 1086 BC.'),
     ('武王', 'Wu', 1040, 1038, 'zhou', '克商前1040年（4月18日甲子），武王卒於前1038。', 'Conquest in 1040 BC (18 April, jiǎzǐ); King Wu died in 1038.'),
     ('成王', 'Cheng', 1037, 1006, 'zhou', '1037/35—1006（2＋30）。', '1037/35–1006 (2 + 30).'), ('康王', 'Kang', 1005, 978, 'zhou', '1005/03—978。', '1005/03–978.'), ('昭王', 'Zhao', 977, 957, 'zhou', '977/75—957。', '977/75–957.'),
     ('穆王', 'Mu', 956, 918, 'zhou', '956/54—918。', '956/54–918.'), ('共王', 'Gong', 917, 900, 'zhou', '917/15—900。', '917/15–900.'), ('懿王', 'Yih', 899, 873, 'zhou', '899/97—873。', '899/97–873.'),
     ('孝王', 'Xiao', 872, 868, 'zhou', '872—868。', '872–868.'), ('夷王', 'Yi', 867, 860, 'zhou', '867/65—860。', '867/65–860.'), ('厲王', 'Li', 859, 842, 'zhou', '859/57—828（含共和841—828）。', '859/57–828 (including Gonghe, 841–828).'),
     ('共和', 'Gonghe', 841, 828, 'zhou', '841—828。', '841–828.'), ('宣王', 'Xuan', 827, 784, 'zhou', '827/25—784。', '827/25–784.'), ('幽王', 'You', 783, 771, 'zhou', '783/81—771。', '783/81–771.')]
T.append(dict(id='nv', n='倪德衛（2009）', n_en='D. S. Nivison (2009)', d='今人；以今本《紀年》為基礎校正', d_en='modern; a correction of the Current-text Annals', anchor=1040,
  how='直接取其表中「正確年代」欄（有兩元者取前一年）。', how_en='Taken from his “proposed correct dates” column (the earlier year where a reign has two first years).',
  src='Nivison, Riddle (2009), pp.45–48；堯元年見序 p.6', src_en='Nivison, Riddle (2009), pp.45–48; Yao 1 from the preface, p.6', segs=[seg(*x) for x in P]))

XS = [seg('祖庚—帝乙', 'Zu Geng to Di Yi', 1194, 1087, 'shang', '武丁卒年約在前1198—前1189之間，夏含夷傾向前1195年或稍後（賓組月食與土方、𢀛方戰役曆表）。', 'Wu Ding died between about 1198 and 1189 BC; Shaughnessy prefers 1195 or a little later (from the Bin-group eclipses and the calendar of the Tufang and Gongfang campaigns).'),
      seg('帝辛', 'Di Xin', 1086, 1046, 'shang', '帝辛十祀征人方＝前1077（閏九月、十二月甲午接正月丁酉）；五星聚（前1059）＝帝辛二十八年；連克商之年共在位四十二年。今本《紀年》帝辛四十二至五十二年為晉人整理時偽作。', 'Di Xin’s tenth year campaign against Renfang = 1077 BC; the conjunction of 1059 BC = his 28th year; 42 years including the conquest. Years 42–52 of Di Xin in the Current-text Annals were forged by the Jin editors.')]
XS += wz(1045, [3, 37, 28, 21, 39, 18, 27, 7, 8, 16, 14, 46, 11], '夏含夷《西周朝代的絕對年代》。', 'Shaughnessy, “Absolute dates of the Western Zhou”.')
XS[2]['q'] = '武王三年：克商（前1045，《世俘》三曆日合此年）後二年崩。'; XS[2]['q_en'] = 'Wu, 3 years: the conquest (1045 BC, the year that fits the three Shifu dates) and death two years later.'
XS[3]['q'] = '成王三十七年，含周公攝政七年（前1042—前1036；《召誥》曆日定前1036為攝政七年）。'; XS[3]['q_en'] = 'Cheng, 37 years including the Duke of Zhou’s seven-year regency (1042–1036 BC; the Shaogao dates fix 1036 as its seventh year).'
T.append(dict(id='xh', n='夏含夷（2005）', n_en='E. L. Shaughnessy (2005)', d='今人；《世俘》曆日、征人方卜辭、五星聚互證', d_en='modern; Shifu dates, Renfang campaign and conjunction checked against each other', anchor=1045,
  how='克商前1045年由《逸周書·世俘》三個帶月相的曆日（王國維四分說）定出，再與帝辛十祀征人方（前1077）、五星聚（前1059）互證；西周諸王年取其《西周朝代的絕對年代》（諸王另有二元，取前一年）。',
  how_en='The conquest year 1045 BC comes from the three dated entries of the Shifu chapter (Wang Guowei’s four-quarter phases) and is cross-checked with Di Xin’s tenth-year campaign (1077) and the conjunction (1059). Western Zhou reigns from his “Absolute dates of the Western Zhou” (earlier first year where two are given).',
  src='夏含夷《古史異觀》（上海古籍，2005）pp.40起、131起、362起、378起', src_en='Shaughnessy, Gushi yiguan (Shanghai guji, 2005), pp.40ff, 131ff, 362ff, 378ff', segs=XS))

RC = dict(n='上博簡《容成氏》', n_en='Róngchéng shì (Shanghai Museum bamboo slips)',
  note='《容成氏》只排先後、不給總年數，所以不畫在時間軸上。它的古帝次序與《帝王世紀》不同：軒轅在神農之前，又多出喬結、倉頡、壚畢等氏；堯之前還有「有虞迵」。釋文據單育辰編聯（Notion「單育辰：《容成氏》新編聯及釋文」頁）。',
  note_en='The Róngchéng shì gives an order of rulers but no totals, so it is not drawn on the time axis. Its sequence differs from the Dìwáng shìjì: Xuanyuan stands before Shennong, there are extra names such as Qiaojie, Cangjie and Lubi, and a “Youyu Tong” rules before Yao. Text after Shàn Yùchén’s arrangement (the Notion page “單育辰：《容成氏》新編聯及釋文”).',
  seq=[dict(n='容成氏、大庭氏……', n_en='Rongcheng, Dating …', q='「[昔容成氏、大]庭氏之有天下……」（第35B、43簡；首簡已佚）', q_en='“[Of old, when Rongcheng and Da]ting held the world …” (slips 35B, 43; the first slip is lost)'),
       dict(n='尊盧氏、赫胥氏、喬結氏、倉頡氏、軒轅氏、神農氏、杭丨氏、壚畢氏', n_en='Zunlu, Hexu, Qiaojie, Cangjie, Xuanyuan, Shennong, two more', q='「之有天下也，皆不授其子而授賢。」（第1簡）', q_en='“When they held the world, none passed it to his son; all passed it to the worthy.” (slip 1)'),
       dict(n='（缺簡）', n_en='(lost slips)', q='中間有脫簡。', q_en='Slips are missing here.'),
       dict(n='有虞迵', n_en='Youyu Tong', q='「有虞迵匡天下之政十又九年而王天下，三十有七年而歿終。」（第5簡）全篇少見的年數。', q_en='“Youyu Tong set the government of the world in order for nineteen years and then ruled it as king; after thirty-seven years he died.” (slip 5) One of the few figures in the text.'),
       dict(n='堯', n_en='Yao', q='「方百里之中，率天下之人就奉而立之，以為天子。」', q_en='“Within a hundred lǐ, he led the people of the world, who came and set him up as Son of Heaven.”'),
       dict(n='舜', n_en='Shun', q='「舜聽政三年……乃立禹以為司空。」', q_en='“Shun had heard government for three years … then made Yu Minister of Works.”'),
       dict(n='禹', n_en='Yu', q='「禹聽政三年……」讓皋陶不受，「禹於是乎讓益，啟於是乎攻益自取」。', q_en='“Yu had heard government for three years …” Gaoyao declined the succession; “Yu then yielded to Yi, and Qi attacked Yi and took it for himself.”'),
       dict(n='啟……十六世……桀', n_en='Qi … 16 generations … Jie', q='「啟王天下十又六年〈世〉而桀作。」（第35簡；「年」讀為「世」）', q_en='“Sixteen generations after Qi ruled the world, Jie arose.” (slip 35; “years” is read as “generations”)'),
       dict(n='湯……三十一世……紂', n_en='Tang … 31 generations … Zhòu', q='「湯王天下三十又一世而紂作。」（第42簡）', q_en='“Thirty-one generations after Tang ruled the world, Zhòu arose.” (slip 42)'),
       dict(n='文王', n_en='King Wen', q='紂出文王於夏臺；文王行九邦，七邦來服。', q_en='Zhòu released King Wen from Xiatai; Wen toured the nine states and seven submitted.'),
       dict(n='武王', n_en='King Wu', q='「戊午之日，涉於孟津……以小會諸侯之師於牧之野。」（第51—52簡）', q_en='“On the day wùwǔ he crossed at Mèngjīn … and with a small force met the lords’ armies in the wilds of Mù.” (slips 51–52)')])

WZT = dict(src=KS, src_en=KSE, rows=[
  dict(n='今本《紀年》', n_en='Annals, Current text', y=1050, r=[6, 37, 26, 19, 55, 12, 25, 9, 8, 12, 14, 46, 11], t=280),
  dict(n='劉歆《三統曆》', n_en='Liú Xīn', y=1122, r=[7, 37, 26, 51, 55, 10, 25, 15, 15, 40, 14, 46, 11], t=352),
  dict(n='邵雍《皇極經世》', n_en='Shào Yōng', y=1122, r=[7, 37, 26, 51, 55, 12, 25, 15, 16, 37, 14, 46, 11], t=352),
  dict(n='皇甫謐《帝王世紀》', n_en='Huángfǔ Mì', y=1116, r=[6, 14, 26, 51, 55, 20, None, None, 16, None, 14, 46, 11], t=346),
  dict(n='孔穎達（《毛詩·文王》疏）', n_en='Kǒng Yǐngdá', y=1130, r=None, t=360),
  dict(n='《易緯·乾鑿度》', n_en='Yìwěi Qiánzáodù', y=1070, r=None, t=300),
  dict(n='《南齊書·祥瑞志》', n_en='Nán Qí shū', y=1035, r=None, t=265),
  dict(n='一行《大衍曆議》', n_en='Yīxíng', y=1111, r=[6, 37] + [None] * 11, t=341),
  dict(n='古本《紀年》', n_en='Annals, Ancient text', y=1027, r=None, t=257),
  dict(n='姚文田', n_en='Yáo Wéntián', y=1066, r=[7, 37, 26, 19, 55, 12, 25, 9, 8, 26, 14, 46, 11], t=295, note='原表克殷1066、積年295，算頭算尾當止於前772年，差一年；原注「按殷正則為前1067年」。', note_en='The table gives 1066 and 295 years, which ends in 772 BC, a year off; its note adds “1067 BC by the Yin calendar”.'),
  dict(n='林春溥', n_en='Lín Chūnpǔ', y=1047, r=[2, None, None, None, 55, None, None, None, None, 37, 14, 46, 11], t=277),
  dict(n='朱右曾（張汝舟推算）', n_en='Zhū Yòuzēng', y=1057, r=None, t=287),
  dict(n='夏含夷（2005）', n_en='E. L. Shaughnessy (2005)', y=1045, r=[3, 37, 28, 21, 39, 18, 27, 7, 8, 16, 14, 46, 11], t=275, note='據《古史異觀》所收《西周朝代的絕對年代》；成王含周公攝政七年；共和、宣、幽三王依通行年數。', note_en='From “Absolute dates of the Western Zhou” in Gushi yiguan; Cheng includes the regency; Gonghe, Xuan and You as usually given.'),
  dict(n='夏商周斷代工程（2000）', n_en='Chronology Project (2000)', y=1046, r=[4, 22, 25, 19, 54, 23, 8, 6, 8, 36, 14, 46, 11], t=276, note='穆王、厲王當年改元，原表各計55、37年；此處為不重疊計數。', note_en='Mu and Li overlap their successors by a year (55 and 37 in the table); counted here without overlap.')])
for r in WZT['rows']:
    if r['r'] and None not in r['r']: assert sum(r['r']) == r['t'], r['n']
for t in T:
    for s in t['segs']: assert s['a'] >= s['b'], (t['n'], s)
out = dict(traditions=T, rongcheng=RC, wz=WZT, wzKings=WZ, wzKings_en=WZE)
txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert not any(unicodedata.combining(ch) for ch in txt), 'combining mark'
open(pathlib.Path(__file__).resolve().parents[2] / 'data' / 'chrono.json', 'w').write(txt)
print('ok', len(T), len(txt))
