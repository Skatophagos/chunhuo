# Simplified -> Traditional (Taiwan standard) with domain fixes for early-China astronomy and chronology
import re
from opencc import OpenCC
_cc = OpenCC('s2tw')
FIX = [('鬥', '斗'), ('醜', '丑'), ('鹹', '咸'), ('於省吾', '于省吾'), ('徵商', '征商'), ('徵人方', '征人方'), ('徵殷', '征殷'), ('徵伐', '征伐'),
       ('嶽南', '岳南'), ('捲舌', '卷舌'), ('三臺', '三台'), ('上臺', '上台'), ('中臺', '中台'), ('下臺', '下台'), ('《屍》', '《尸》'), ('《屍子》', '《尸子》'), ('屍子', '尸子'), ('積屍', '積尸'),
       ('星佔', '星占'), ('佔星', '占星'), ('後宮', '后宮'), ('夏後', '夏后'), ('後稷', '后稷'), ('後羿', '后羿'), ('謐雲', '謐云'), ('景雲六', '景云六'),
       ('薑文奎', '姜文奎'), ('薑水', '姜水'), ('薑姓', '姜姓'), ('迴天', '回天'), ('殷週', '殷周'), ('西週', '西周'), ('東週', '東周'), ('聚於房', '聚于房'), ('聚於井', '聚于井'), ('裏', '裡')]
KEEP_LI = ['歷史', '歷代', '歷來', '歷時', '經歷', '歷程', '歷次', '歷經', '歷山', '來歷', '履歷', '歷屆', '歷任', '歷歷', '歷年']
def t2(s):
    if not s: return s
    out = _cc.convert(s)
    for a, b in FIX: out = out.replace(a, b)
    out = out.replace('歷', '曆')
    for k in KEEP_LI: out = out.replace(k.replace('歷', '曆'), k)
    return quotes(out)
def quotes(s):
    # straight quotes pairwise, then curly quotes, to corner brackets (Traditional Chinese typesetting)
    o, op = [], True
    for ch in s:
        if ch == '"': o.append('「' if op else '」'); op = not op
        else: o.append(ch)
    return ''.join(o).replace('“', '「').replace('”', '」').replace('‘', '『').replace('’', '』')
RISKY = '後徵雲髮幹乾裡穀錶併採準製鐘鍾復複衝沖係繫隻臺範蔔捨嚮週註昇禦屍薑據捲瀋術葉遊餘佔摺曆歷鬆麵鬱嶽彆纔衹麯颱閤籤塗壇鬍迴夥劃穫飢於雕雞牀羣爲'
def risky(s): return [c for c in s if c in RISKY]
if __name__ == '__main__':
    for t in ['夏后氏、后稷、后宫', '北斗、斗柄、斗宿、建丑', '于省吾释岁鼎', '历法、历史、三统历、殷历谱、历日', '征商、征人方', '皇甫谧云', '姜文奎、叶慈、岳南', '卷舌、三台、灵台', '积尸、《尸》', '星占', '咸刘商王纣', '只、表、里、系、并、采、准、制、为、着、群、床、线', '八谷']:
        print(t, '→', t2(t))
