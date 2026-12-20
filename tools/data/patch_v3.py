# Run after build_data.py: corrections and additions to scholars.json from later reading (Shaughnessy, Gushi yiguan, 2005).
import json, pathlib
p = pathlib.Path(__file__).resolve().parents[2] / 'data' / 'scholars.json'
d = json.load(open(p))
n = 0
for r in d['rows']:
    if r['who'].startswith('夏含夷'):
        r.update(wc=1, wx=1, jb=3, gb=3, jw=2,
          note='據《逸周書·世俘》三個帶月相的曆日（王國維四分說）定克商於前1045年；以帝辛十祀征人方（前1077）、五星聚（前1059＝帝辛二十八年）互證，得帝辛元年前1086；論今本《紀年》武王卒年因錯簡推遲三年，帝辛四十二至五十二年為晉人整理時偽作；《古本》「二百五十七年」實自定鼎洛邑起算。',
          note_en='Fixes the conquest in 1045 BC from the three phase-dated entries of the Shifu chapter (Wang Guowei’s quarters), cross-checked with Di Xin’s tenth-year Renfang campaign (1077) and the conjunction (1059 = Di Xin 28), giving Di Xin 1 = 1086. Argues that a misplaced slip delays King Wu’s death by three years in the Current-text Annals, that Di Xin’s years 42–52 there were forged by the Jin editors, and that the Ancient text’s “257 years” counts from the founding of Luoyi.',
          src=r['src'] + '；《古史異觀》pp.362–377、378–394', src_en=r['src_en'] + '; Gushi yiguan pp.362–377, 378–394')
        n += 1
assert n == 1, n
json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print('patched', n)
