# Builds data/lists.json: lists of the earliest rulers (Rongcheng shi, Zhuangzi "Quqie" and later tables),
# stage schemes of high antiquity in the masters' texts, and the Shiji genealogy by generation.
# Traditional Chinese and English. Sources checked against page images (see the reading notes, section 14).
import json, pathlib, unicodedata

# ---------- names ----------
# key: (English, note zh, note en)
K = {
 '容成': ('Róngchéng', '《容成氏》篇題「訟城氏」書於第53簡背，首簡已佚；李零據此推容成為篇首第一帝，與《胠篋》以容成居首相合，《淮南子·本經》後半、《金樓子》亦以容成開頭。古書另有黃帝史官「容成造曆」、老子師「容成公」，陸尚白以為篇題指史官，饒宗頤以為不能據《莊子》定篇題。《六韜·大明》作「庸成」，《丹壺書》列於因提紀之末。',
        'The title “Sòngchéng shì” is written on the back of slip 53 and the first slip is lost; Li Ling inferred that Rongcheng headed the list, as in the Quqie chapter. The Benjing chapter of Huainanzi and the Jinlouzi also start with him. Old books know other Rongchengs too (Huangdi’s calendar-maker, Laozi’s teacher); Lu Shangbai takes the title to mean the court scribe, and Rao Zongyi warns against settling it from Zhuangzi. The Liutao fragment writes Yongcheng; the Danhu shu puts him at the end of its Yinti era.'),
 '大庭': ('Dàtíng', '《胠篋》《古今人表》《遁甲開山圖》《帝王世紀》《金樓子》皆列於容成之後或居首。鄭玄注《月令》與《春秋命曆序》以大庭即炎帝。馬王堆帛書《十大經·順道》有「大庭氏之有天下也」。《容成氏》簡35B首字殘，單育辰讀「盈」為「庭」，以為大庭氏，並把35B＋43移到簡1之前；孫飛燕以為首字已缺，不能遽定，陳劍則把35B放在簡3之後。',
        'Comes right after Rongcheng, or first, in the Quqie, the Gujin renbiao, the Dunjia kaishan tu, the Dìwáng shìjì and the Jinlouzi. Zheng Xuan and the Chunqiu minglixu identify Dating with Yandi. The Mawangdui “Shida jing” has “when Dating held the world”. In the Rongcheng shi the first graph of slip 35B is damaged: Shan Yuchen reads 盈 for 庭, makes it Dating and moves 35B+43 before slip 1; Sun Feiyan thinks the evidence too slight, and Chen Jian places 35B after slip 3.'),
 '伯皇': ('Bóhuáng', '《胠篋》作伯皇，《六韜》《古今人表》以下多作柏皇；周秦漢以為《六韜·大明》佚文是依次拼湊《胠篋》《應帝王》《畫策》《古樂》《封禪》而成的二手材料。',
        'Bohuang in the Quqie, Bohuang 柏皇 from the Liutao onward. Zhou Qinhan argues that the Liutao list was stitched together from the Quqie, Yingdiwang, Huace, Guyue and Fengshan passages.'),
 '中央': ('Zhōngyāng', '《胠篋》第四；《莊子·應帝王》另有「中央之帝為渾沌」。', 'Fourth in the Quqie; the Yingdiwang chapter of Zhuangzi has “the emperor of the Centre is Hundun”.'),
 '栗陸': ('Lìlù', '各表皆有，位置穩定，在中央之後、驪畜之前。', 'In every table, always after Zhongyang and before Lichu.'),
 '驪畜': ('Líchù', '《胠篋》作驪畜，《六韜》《古今人表》以下作驪連，《通鑑外紀》引《六韜》作黎連，《丹壺書》作麗連。', 'Lichu in the Quqie; Lilian 驪連 from the Liutao on, Lilian 黎連 in the Tongjian waiji quotation, Lilian 麗連 in the Danhu shu.'),
 '軒轅': ('Xuānyuán', '在《胠篋》《六韜》《容成氏》《丹壺書》中只是古帝之一，夾在赫胥、神農一類名字之間，並不等於黃帝。《越絕書》風胡子分「軒轅、神農、赫胥之時（以石為兵）」與「黃帝之時（以玉為兵）」兩期。把黃帝號為軒轅，見《史記·五帝本紀》「名曰軒轅」與《古今人表》「黃帝軒轅氏」。《容成氏》全篇沒有黃帝。',
        'In the Quqie, the Liutao, the Rongcheng shi and the Danhu shu Xuanyuan is one ancient ruler among others, next to Hexu or Shennong, and is not Huangdi. Fenghuzi in the Yuejue shu separates “the time of Xuanyuan, Shennong and Hexu, when weapons were of stone” from “the time of Huangdi, when weapons were of jade”. Huangdi is named Xuanyuan in the Shiji and the Gujin renbiao. The Rongcheng shi never mentions Huangdi.'),
 '赫胥': ('Hèxū', '《胠篋》《六韜》的次序是軒轅—赫胥—尊盧；《容成氏》第1簡則是尊盧—赫胥……軒轅，恰好倒過來。《莊子·馬蹄》：「夫赫胥氏之時，民居不知所為，行不知所之。」《金樓子》作赫蘇。',
        'The Quqie and the Liutao run Xuanyuan, Hexu, Zunlu; slip 1 of the Rongcheng shi runs Zunlu, Hexu … Xuanyuan, the reverse. The Mati chapter of Zhuangzi: “In Hexu’s time people stayed home without knowing what to do.” Hesu 赫蘇 in the Jinlouzi.'),
 '尊盧': ('Zūnlú', '《容成氏》第1簡首字殘，李零補「尊」；饒宗頤以為尊盧位列三皇，篇首或只脫一「尊」字，不必再推更多缺文。《金樓子》《丹壺書》作宗盧。',
        'The first graph of slip 1 is damaged and Li Ling restores 尊. Rao Zongyi thinks the slip may have lost only this one character, so no long lost list need be assumed. Zonglu 宗盧 in the Jinlouzi and the Danhu shu.'),
 '祝融': ('Zhùróng', '《胠篋》《六韜》在尊盧之後；《遁甲開山圖》保留，《金樓子》作祝和；《古今人表》此欄與《帝王世紀》引文不列。單育辰曾疑《容成氏》「杭丨」讀為祝融。',
        'After Zunlu in the Quqie and the Liutao; kept by the Dunjia kaishan tu, Zhuhe 祝和 in the Jinlouzi; absent from this row of the Gujin renbiao and from the quoted Dìwáng shìjì. Shan Yuchen once suggested reading the Rongcheng shi’s Hang-丨 as Zhurong.'),
 '伏羲': ('Fúxī', '《胠篋》作伏戲，與神農同在十二氏之末；《六韜》以伏羲、神農為「教化而不誅」的第二期；《古今人表》升為上上聖人「太昊帝宓羲氏」，《遁甲開山圖》《帝王世紀》稱女媧以後十五代「皆襲庖犧之號」。《容成氏》第1簡無伏羲，廖名春讀「壚畢」為伏羲，諸家多以為音韻不通。',
        'Fuxi 伏戲 stands with Shennong at the end of the Quqie’s twelve. The Liutao makes Fuxi and Shennong a second stage, “they taught and did not punish”. The Gujin renbiao promotes him to the top grade as Taihao Mixi, and the Dunjia kaishan tu and the Dìwáng shìjì say the fifteen houses after Nüwa “all took over Paoxi’s title”. Slip 1 of the Rongcheng shi has no Fuxi; Liao Mingchun’s reading of Lubi as Fuxi is phonetically implausible.'),
 '神農': ('Shénnóng', '《胠篋》居十二氏之末；《容成氏》在軒轅之後，與後來「神農（炎帝）在黃帝前」的五帝次序不同；《古今人表》升為上上聖人「炎帝神農氏」。',
        'Last of the Quqie’s twelve. In the Rongcheng shi he follows Xuanyuan, unlike the later Five-Emperors order with Shennong (Yandi) before Huangdi. The Gujin renbiao puts him in the top grade as Yandi Shennong.'),
 '混沌': ('Hùndùn', '不見於《胠篋》，首見於《六韜·大明》佚文；《莊子·應帝王》中央之帝渾沌。《金樓子》《三皇本紀》作渾沌，《丹壺書》作渾敦。廖名春、何琳儀曾讀《容成氏》「杭丨」為混沌。', 'Not in the Quqie; first in the Liutao list; the Emperor of the Centre in the Yingdiwang chapter. Written 渾沌 or 渾敦 later. Liao Mingchun and He Linyi once read the Rongcheng shi’s Hang-丨 as Hundun.'),
 '昊英': ('Hàoyīng', '《商君書·畫策》「昔者昊英之世，以伐木殺獸」；《胠篋》無。', '“In the age of Haoying they felled trees and killed beasts” (Shangjun shu, Huace). Not in the Quqie.'),
 '有巢': ('Yǒucháo', '《韓非子·五蠹》「構木為巢……號之曰有巢氏」；《莊子·盜跖》「有巢氏之民」；《胠篋》無。《丹壺書》另有「大巢二世」。', 'From the Wudu chapter of Hanfeizi and the Daozhi chapter of Zhuangzi; not in the Quqie. The Danhu shu also has a Dachao.'),
 '朱襄': ('Zhūxiāng', '《呂氏春秋·古樂》有朱襄氏、葛天氏；《胠篋》無。', 'Zhuxiang and Getian come from the Guyue chapter of the Lüshi chunqiu; not in the Quqie.'),
 '葛天': ('Gétiān', '《呂氏春秋·古樂》「昔葛天氏之樂，三人操牛尾，投足以歌八闋」。', 'The Guyue chapter’s music of Getian: three men holding ox-tails, stamping and singing eight songs.'),
 '陰康': ('Yīnkāng', '不見於《胠篋》，首見於《六韜·大明》佚文。', 'Not in the Quqie; first in the Liutao list.'),
 '無懷': ('Wúhuái', '《管子·封禪》古者封泰山者有無懷氏，在虙羲之前；《古今人表》作亡懷。各表多以無懷收尾。', 'Wuhuai sacrificed on Mount Tai before Fuxi in the Fengshan chapter of the Guanzi; Wanghuai 亡懷 in the Gujin renbiao. Most lists end with him.'),
 '共工': ('Gònggōng', '《六韜·大明》《古今人表》列入；《胠篋》無。', 'In the Liutao list and the Gujin renbiao, not in the Quqie.'),
 '女媧': ('Nǚwā', '《古今人表》上中之首；《遁甲開山圖》《帝王世紀》都從「女媧氏沒」算起其後十五代。', 'Heads the second grade of the Gujin renbiao; the Dunjia kaishan tu and the Dìwáng shìjì count fifteen houses “after Nüwa died”.'),
 '倉頡': ('Cāngjié', '古有「黃帝史官」與「古之王者」二說，後說多見於讖緯；陳劍指出《容成氏》把倉頡氏列在「有天下」者之中，使後一說有了戰國的來歷。《丹壺書》禪通紀以「倉頡一世」居首；李零疑《三皇本紀》的「卷須氏」是倉頡氏之誤。',
        'Old books make Cangjie either Huangdi’s scribe or an ancient king; the second view is mostly found in apocrypha. Chen Jian notes that the Rongcheng shi already counts Cangjie among those who “held the world”, giving that view a Warring States pedigree. The Danhu shu begins its Chantong era with “Cangjie, one generation”; Li Ling suspects the Juanxu of the Sanhuang benji is a corruption of Cangjie.'),
 '喬結': ('Qiáojié', '只見於《容成氏》。廖名春、許全勝讀「高辛」，黃人二、陳立讀「蟜極」，邱德修讀「高嚳」；陳劍、孫飛燕以為音韻相隔都遠，這類名字在流傳中湮沒，不必強求對應。',
        'Only in the Rongcheng shi. Read as Gaoxin, Jiaoji or Gaoku by various scholars; Chen Jian and Sun Feiyan find all of these phonetically remote and think such names may simply have been lost.'),
 '杭丨': ('Háng-丨', '只見於《容成氏》。李零釋「樟丨」，陳劍改釋首字為「杭」。讀法有混沌（廖名春、何琳儀）、祝融（單育辰）、朱明（葉曉鋒）、皇次或旦神（王寧，《春秋命曆序》）、皇踢或狙神（李銳，《路史》）等，均未定。',
        'Only in the Rongcheng shi. Li Ling read the first graph as 樟, Chen Jian as 杭; the second graph is unread. Proposals: Hundun, Zhurong, Zhuming, Huangci (from the Chunqiu minglixu), names from the Lushi; none is settled.'),
 '壚畢': ('Lúbì', '只見於《容成氏》。李零隸作「壚遲」，張峰指出右旁所從為「畢」。廖名春讀「伏羲」，黃人二以為聲音懸隔不可通。',
        'Only in the Rongcheng shi. Li Ling transcribed it 壚遲; Zhang Feng shows the right side contains 畢. Liao Mingchun’s Fuxi is phonetically impossible according to Huang Ren’er.'),
 '有虞迵': ('Yǒuyú Tóng', '郭永秉據簡32「以讓於又吳迵」與簡5「又吳迵匡天下之政」讀為「有虞迵」，以為堯前一位古帝（有虞部族之長加私名）；傳世古書無徵。簡文說他「匡天下之政十又九年而王天下，三十有七年而歿終」，並說「德速衰矣」。',
        'Guo Yongbing reads 又吳迵 on slips 32 and 5 as Youyu Tong, a ruler before Yao (the chief of the Youyu people, with his personal name). No transmitted text knows him. He “ordered the world’s government for nineteen years, then ruled as king; after thirty-seven years he died”, and he observed that “virtue is declining fast”.'),
 '黃帝': ('Huángdì', '《容成氏》全篇沒有黃帝、少昊、顓頊、帝嚳。裘錫圭指出：簡文講堯以前的部分「並不存在《五帝德》所說的那種五帝系統」，對顧頡剛「五帝世系是戰國以來民族融合、統一形勢的產物」之說有利。',
        'The Rongcheng shi has no Huangdi, Shaohao, Zhuanxu or Di Ku. Qiu Xigui points out that its pre-Yao section “has no Five Emperors system of the Wudi de kind”, which supports Gu Jiegang’s view that the Five Emperors genealogy was a product of Warring States unification.'),
 '炎帝': ('Yándì', '《古今人表》「炎帝神農氏」；鄭玄、《春秋命曆序》又以炎帝即大庭氏。', 'Yandi Shennong in the Gujin renbiao; Zheng Xuan and the Chunqiu minglixu identify Yandi with Dating instead.'),
 '少昊': ('Shàohào', '五帝系統中的人物；只見於《古今人表》一欄。', 'A Five-Emperors figure; here only in the Gujin renbiao.'),
 '顓頊': ('Zhuānxū', '五帝系統中的人物；只見於《古今人表》一欄。', 'A Five-Emperors figure; here only in the Gujin renbiao.'),
 '帝嚳': ('Dì Kù', '五帝系統中的人物；只見於《古今人表》一欄。廖名春讀《容成氏》「喬結」為高辛（帝嚳）。', 'A Five-Emperors figure; only in the Gujin renbiao here. Liao Mingchun read Qiaojie as Gaoxin, i.e. Di Ku.'),
 '堯': ('Yáo', '《六韜》以黃帝、堯、舜為「誅而不怒」的第三期；《容成氏》從堯開始敘事明顯改換筆法，艾蘭以為兩部分是拼合起來的。', 'The third stage of the Liutao, “they punished but without anger”. In the Rongcheng shi the story changes manner at Yao; Sarah Allan suspects two narratives were joined.'),
 '舜': ('Shùn', '', ''),
 '東扈': ('Dōnghù', '《古今人表》上中仁人之末；《丹壺書》有「東戶十七世」，或是同名異寫。', 'Near the end of the second grade of the Gujin renbiao; the Danhu shu has a Donghu 東戶 of seventeen generations, perhaps the same name.'),
 '帝鴻': ('Dìhóng', '《左傳》有帝鴻氏；《古今人表》列於上中之末。', 'Dihong appears in the Zuozhuan; last of this row in the Gujin renbiao.'),
 '五龍': ('Wǔlóng', '《三皇本紀》在人皇之後、燧人之前。', 'In the Sanhuang benji after the Human Sovereign and before Suiren.'),
 '燧人': ('Suìrén', '《韓非子·五蠹》「鑽燧取火……號之曰燧人氏」；《丹壺書》作遂皇。', 'From the Wudu chapter of Hanfeizi; the Danhu shu writes Suihuang 遂皇.'),
 '卷須': ('Juànxū', '只見於《三皇本紀》；李零疑為倉頡氏之誤。', 'Only in the Sanhuang benji; Li Ling suspects a corruption of Cangjie.'),
 '皇次': ('Huángcì', '《丹壺書》因提紀之首；王寧讀《容成氏》「杭丨」為《春秋命曆序》的皇次氏。', 'First of the Danhu shu’s Yinti era; Wang Ning reads the Rongcheng shi’s Hang-丨 as this Huangci of the Chunqiu minglixu.'),
 '大巢': ('Dàcháo', '《丹壺書》因提紀；與禪通紀的有巢分列。', 'In the Danhu shu’s Yinti era, listed apart from the Youchao of the Chantong era.'),
}
for k in ['蜀山〼傀', '皇覃', '啓統', '吉夷', '九渠', '狶韋']:
    K[k] = ({'蜀山〼傀': 'Shǔshān …kuǐ', '皇覃': 'Huángtán', '啓統': 'Qǐtǒng', '吉夷': 'Jíyí', '九渠': 'Jiǔqú', '狶韋': 'Xīwéi'}[k],
            '只見於《丹壺書》因提紀。' + ('單育辰引文第三字不識。' if k == '蜀山〼傀' else ''), 'Only in the Danhu shu’s Yinti era.' + (' One graph of the quotation is unidentified.' if k == '蜀山〼傀' else ''))

def it(k, t=None, u=None, alt=None, n=None):
    d = dict(k=k)
    if t and t != k: d['t'] = t
    if u: d['u'] = u          # 'lost' inferred, 'rd' uncertain reading
    if alt: d['alt'] = alt    # a possible identification, drawn dashed
    if n: d['n'] = n          # generations (Danhu shu)
    return d
def grp(zh, en): return dict(g=zh, g_en=en)

S = []
S.append(dict(id='rc', n='上博簡《容成氏》', n_en='Róngchéng shì', d='戰國中晚期楚簡', d_en='Chu slips, c. 300 BC',
  c='李零釋文（《上博二》2002，pp.249–251）；單育辰《新出楚簡〈容成氏〉研究》（2016）pp.290–293；陳劍《上博楚簡〈容成氏〉與古史傳說》；孫飛燕（2014）pp.34–39',
  c_en='Li Ling’s edition (Shanghai Museum vol. 2, 2002), pp.249–251; Shan Yuchen (2016), pp.290–293; Chen Jian, “Rongcheng shi and ancient legends”; Sun Feiyan (2014), pp.34–39',
  items=[it('容成', '〔容成〕', 'lost'), grp('簡35B（單育辰移此）', 'slip 35B (moved here by Shan Yuchen)'), it('大庭', '□盈（大庭？）', 'rd'),
         grp('簡1', 'slip 1'), it('尊盧', '〔尊〕盧'), it('赫胥'), it('喬結'), it('倉頡'), it('軒轅'), it('神農'), it('杭丨', u='rd'), it('壚畢', u='rd'),
         grp('……簡32、4、5', '… slips 32, 4, 5'), it('有虞迵'), grp('簡6起', 'from slip 6'), it('堯'), it('舜')]))
S.append(dict(id='zz', n='《莊子·胠篋》', n_en='Zhuangzi, Quqie', d='戰國晚期（外篇）', d_en='late Warring States (Outer Chapters)',
  c='《莊子·胠篋》', c_en='Zhuangzi, ch. 10',
  items=[it('容成'), it('大庭'), it('伯皇'), it('中央'), it('栗陸'), it('驪畜'), it('軒轅'), it('赫胥'), it('尊盧'), it('祝融'), it('伏羲', '伏戲'), it('神農')]))
S.append(dict(id='lt1', n='《六韜》佚文', n_en='Liutao fragment', d='《太平御覽》卷七六引', d_en='quoted in Taiping yulan 76',
  c='單育辰（2016）p.298 引', c_en='as quoted by Shan Yuchen (2016), p.298',
  items=[grp('「古之王者」', '“kings of old”'), it('伯皇', '柏皇'), it('栗陸'), it('驪畜', '驪連'), it('軒轅'), it('赫胥'), it('尊盧'), it('祝融'),
         grp('「教化而不誅」', '“taught, did not punish”'), it('伏羲'), it('神農'), grp('「誅而不怒」', '“punished without anger”'), it('黃帝'), it('堯'), it('舜')]))
S.append(dict(id='lt2', n='《六韜·大明》', n_en='Liutao, Daming', d='劉恕《通鑑外紀》卷一上引', d_en='quoted in Tongjian waiji 1A',
  c='單育辰（2016）p.298 引', c_en='as quoted by Shan Yuchen (2016), p.298',
  items=[it('伯皇'), it('栗陸'), it('驪畜', '黎連'), it('軒轅'), it('共工'), it('尊盧'), it('祝融'), it('容成', '庸成'), it('混沌'), it('昊英'), it('有巢'), it('朱襄'), it('葛天'), it('陰康'), it('無懷')]))
S.append(dict(id='rb', n='《漢書·古今人表》', n_en='Hanshu, Gujin renbiao', d='東漢', d_en='Eastern Han',
  c='單育辰（2016）p.298 引', c_en='as quoted by Shan Yuchen (2016), p.298',
  items=[grp('上上聖人', 'highest grade'), it('伏羲', '太昊宓羲'), it('神農', '炎帝神農', alt='炎帝'), it('軒轅', '黃帝軒轅', alt='黃帝'), it('少昊'), it('顓頊'), it('帝嚳'),
         grp('上中仁人', 'second grade'), it('女媧'), it('共工'), it('容成'), it('大庭'), it('伯皇', '柏皇'), it('中央'), it('栗陸'), it('驪畜', '驪連'), it('赫胥'), it('尊盧'),
         it('混沌'), it('昊英'), it('有巢'), it('朱襄'), it('葛天'), it('陰康'), it('無懷', '亡懷'), it('東扈'), it('帝鴻')]))
S.append(dict(id='dj', n='《遁甲開山圖》', n_en='Dunjia kaishan tu', d='漢代緯書，《太平御覽》卷七八引', d_en='Han apocryphon, in Taiping yulan 78',
  c='單育辰（2016）pp.298–299 引：「凡十五代皆襲庖犧之號」', c_en='as quoted by Shan Yuchen (2016), pp.298–299: “fifteen houses, all took Paoxi’s title”',
  items=[it('女媧'), grp('「十五代」', '“fifteen houses”'), it('大庭'), it('伯皇', '柏皇'), it('中央'), it('栗陸'), it('驪畜', '驪連'), it('赫胥'), it('尊盧'), it('祝融'), it('混沌'), it('昊英'), it('有巢'), it('葛天'), it('陰康'), it('朱襄'), it('無懷')]))
S.append(dict(id='dw', n='皇甫謐《帝王世紀》', n_en='Dìwáng shìjì', d='西晉，《初學記》卷九引', d_en='Western Jin, in Chuxue ji 9',
  c='單育辰（2016）p.299 引；稱「十五世」而引文只列十三名', c_en='as quoted by Shan Yuchen (2016), p.299; it says “fifteen generations” but names thirteen',
  items=[it('女媧'), grp('「十五世」', '“fifteen generations”'), it('大庭'), it('伯皇', '柏皇'), it('中央'), it('栗陸'), it('驪畜', '驪連'), it('赫胥'), it('尊盧'), it('混沌'), it('有巢'), it('朱襄'), it('葛天'), it('陰康'), it('無懷')]))
S.append(dict(id='jl', n='蕭繹《金樓子》', n_en='Jinlouzi', d='梁', d_en='Liang dynasty',
  c='單育辰（2016）p.299 引', c_en='as quoted by Shan Yuchen (2016), p.299',
  items=[it('容成'), it('大庭'), it('伯皇', '柏皇'), it('中央'), it('栗陸'), it('驪畜', '驪連'), it('赫胥', '赫蘇'), it('尊盧', '宗盧'), it('祝融', '祝和'), it('混沌', '渾沌'), it('昊英'), it('有巢'), it('朱襄'), it('葛天'), it('陰康'), it('無懷')]))
S.append(dict(id='sz', n='司馬貞《三皇本紀》', n_en='Sanhuang benji', d='唐', d_en='Tang', c='單育辰（2016）p.299 引；李零注', c_en='as quoted by Shan Yuchen (2016), p.299; Li Ling’s note',
  items=[it('五龍'), it('燧人'), it('大庭'), it('伯皇', '柏皇'), it('中央'), it('卷須', alt='倉頡'), it('栗陸'), it('驪畜', '驪連'), it('赫胥'), it('尊盧'), it('混沌', '渾沌'), it('昊英'), it('有巢'), it('朱襄'), it('葛天'), it('陰康'), it('無懷')]))
S.append(dict(id='ls', n='羅泌《路史》引《丹壺書》', n_en='Danhu shu in the Lushi', d='宋人引', d_en='quoted in the Song',
  c='單育辰（2016）p.299 引；因提紀各數相加為67，原文稱「凡六十有八世」', c_en='as quoted by Shan Yuchen (2016), p.299; the Yinti figures add up to 67, though the text says 68',
  items=[grp('因提紀（68世）', 'Yinti era (68 gen.)'), it('皇次', n=4, alt='杭丨'), it('蜀山〼傀', n=6), it('混沌', '渾敦', n=7), it('東扈', '東戶', n=17), it('皇覃', n=7), it('啓統', n=3), it('吉夷', n=4), it('九渠', n=1), it('狶韋', n=4), it('大巢', n=2, alt='有巢'), it('燧人', '遂皇', n=4), it('容成', '庸成', n=8),
         grp('禪通紀（88世）', 'Chantong era (88 gen.)'), it('倉頡', n=1), it('伯皇', '柏皇', n=20), it('中央', n=4), it('大庭', n=5), it('栗陸', n=5), it('驪畜', '麗連', n=11), it('軒轅', n=3), it('赫胥', n=1), it('葛天', n=4), it('尊盧', '宗盧', n=5), it('祝融', n=2), it('昊英', n=9), it('有巢', n=7), it('朱襄', n=3), it('陰康', n=2), it('無懷', n=6)]))
for s in S:
    for x in s['items']:
        if 'k' in x: assert x['k'] in K, x['k']
        if 'alt' in x: assert x['alt'] in K, x['alt']
ls = [x for x in S[-1]['items'] if 'n' in x]
assert sum(x['n'] for x in ls[:12]) == 67 and sum(x['n'] for x in ls[12:]) == 88

# ---------- stage schemes ----------
def st(t, te): return dict(t=t, t_en=te)
SEQ = [
 dict(n='上博簡《容成氏》', n_en='Róngchéng shì', v='退化：授賢 → 爵祿 → 「德速衰」→ 革命', v_en='decline: worthies → ranks and salaries → “virtue declines fast” → conquest',
  steps=[st('諸古帝：皆不授其子而授賢', 'ancient rulers: all passed the realm to the worthy, not to sons'), st('□氏：始爵而行祿', 'a ruler (name lost): began ranks and salaries'), st('有虞迵：「德速衰矣」，不賞不罰', 'Youyu Tong: “virtue is declining fast”; no rewards, no punishments'), st('堯 → 舜 → 禹', 'Yao → Shun → Yu'), st('啓攻益自取', 'Qi attacks Yi and takes the throne'), st('桀／湯', 'Jie / Tang'), st('紂／文王', 'Zhòu / King Wen'), st('武王伐紂', 'King Wu attacks Zhòu')],
  c='據陳劍、李零說明', c_en='after Chen Jian and Li Ling'),
 dict(n='《莊子·胠篋》', n_en='Zhuangzi, Quqie', v='十二氏並存，非前後相承', v_en='twelve houses side by side, not a succession',
  steps=[st('「至德之世」：容成氏……神農氏，「民結繩而用之……民至老死而不相往來」', '“the age of perfect virtue”: Rongcheng … Shennong; “people knotted cords … grew old and died without visiting each other”'), st('今世：「上誠好知而無道，則天下大亂」', 'now: “if rulers love cleverness without the Way, the world falls into chaos”')],
  c='周秦漢以為十二氏是並存的古族，不是王天下的古帝', c_en='Zhou Qinhan reads the twelve as coexisting peoples, not successive kings'),
 dict(n='《莊子·繕性》', n_en='Zhuangzi, Shanxing', v='退化：每一期「德又下衰」', v_en='decline: each stage “virtue sank further”',
  steps=[st('混芒之中：「此之謂至一」', 'in the primal blur: “perfect oneness”'), st('燧人、伏戲：順而不一', 'Suiren, Fuxi: compliant but not one'), st('神農、黃帝：安而不順', 'Shennong, Huangdi: settled but not compliant'), st('唐、虞：去性而從於心', 'Tang (Yao), Yu (Shun): nature abandoned for the mind')], c='', c_en=''),
 dict(n='《莊子·盜跖》', n_en='Zhuangzi, Daozhi', v='神農為「至德之隆」，前後皆不如', v_en='Shennong is the peak; before and after are worse',
  steps=[st('有巢氏之民', 'the people of Youchao'), st('知生之民', 'the people who knew how to live'), st('神農之世：「至德之隆」', 'Shennong: “the height of perfect virtue”'), st('黃帝：不能致德，戰於涿鹿', 'Huangdi: could not keep virtue; the battle of Zhuolu'), st('堯、舜：立群臣', 'Yao, Shun: set up ministers'), st('湯、武：「皆亂人之徒」', 'Tang, Wu: “all men of disorder”')], c='', c_en=''),
 dict(n='《商君書·畫策》', n_en='Shangjun shu, Huace', v='時變：「事不同，皆王者，時異也」', v_en='changing times: “different deeds, all were kings, because the times differed”',
  steps=[st('昊英之世：伐木殺獸', 'Haoying: felled trees, killed beasts'), st('□□之世：不麛不卵', '(name lost): spared fawns and eggs'), st('神農之世：男耕婦織，刑政不用', 'Shennong: men ploughed, women wove, no punishments'), st('黃帝：內行刀鋸，外用甲兵', 'Huangdi: knives at home, armour abroad')], c='今本作「黃帝之世」，于鬯以為衍', c_en='the received text has “Huangdi” in the second slot, which Yu Chang deletes'),
 dict(n='《韓非子·五蠹》', n_en='Hanfeizi, Wudu', v='時變', v_en='changing times',
  steps=[st('上古：有巢氏、燧人氏', 'high antiquity: Youchao, Suiren'), st('中古：鯀、禹決瀆', 'middle antiquity: Gun and Yu drained the floods'), st('近古：桀、紂暴亂，湯、武征伐', 'recent antiquity: Jie and Zhòu, Tang and Wu'), st('當今之世', 'the present age')], c='', c_en=''),
 dict(n='《越絕書》風胡子', n_en='Yuejue shu, Fenghuzi', v='以兵器材質分期', v_en='ages by the material of weapons',
  steps=[st('軒轅、神農、赫胥之時：以石為兵', 'Xuanyuan, Shennong, Hexu: weapons of stone'), st('黃帝之時：以玉為兵', 'Huangdi: weapons of jade')], c='軒轅與黃帝分屬兩期', c_en='Xuanyuan and Huangdi belong to different ages'),
 dict(n='《淮南子·本經》後半', n_en='Huainanzi, Benjing (second part)', v='與《容成氏》全篇結構相近（陳劍）', v_en='close to the overall plan of the Rongcheng shi (Chen Jian)',
  steps=[st('昔容成氏之時：道路雁行列處，託嬰兒於巢上', 'in Rongcheng’s time: people walked in file, left infants in nests'), st('堯', 'Yao'), st('舜', 'Shun'), st('晚世：桀、紂', 'late ages: Jie, Zhòu'), st('湯、武', 'Tang, Wu')], c='', c_en=''),
 dict(n='《春秋命曆序》', n_en='Chunqiu minglixu', v='緯書給出世數與年數，上古極長', v_en='an apocryphon with generations and years: a very long antiquity',
  steps=[st('炎帝（大庭氏）八世，520歲', 'Yandi (Dating): 8 generations, 520 years'), st('黃帝（軒轅）十世，2,520歲', 'Huangdi (Xuanyuan): 10 gen., 2,520 years'), st('少昊（金天、窮桑）八世，500歲', 'Shaohao: 8 gen., 500 years'), st('顓頊（高陽）二十世，350歲', 'Zhuanxu: 20 gen., 350 years'), st('帝嚳（高辛）十世，400歲', 'Di Ku: 10 gen., 400 years')],
  c='《禮記·祭法》孔穎達正義引；單育辰（2016）p.291', c_en='quoted in Kong Yingda’s subcommentary to the Liji, Jifa; Shan Yuchen (2016), p.291'),
]
SPAN = [dict(n='《春秋命曆序》', n_en='Chunqiu minglixu', y=4290, d='炎帝至帝嚳 520＋2,520＋500＋350＋400', d_en='Yandi to Di Ku: 520 + 2,520 + 500 + 350 + 400'),
        dict(n='皇甫謐《帝王世紀》', n_en='Dìwáng shìjì', y=878, d='炎帝神農氏八世（530）至帝嚳末，前3183—前2306', d_en='Yandi’s eight generations (530) to the end of Di Ku, 3183–2306 BC'),
        dict(n='今本《竹書紀年》', n_en='Bamboo Annals, Current text', y=257, d='黃帝元年至帝摯末，前2402—前2146（無炎帝）', d_en='Huangdi 1 to the end of Di Zhi, 2402–2146 BC (no Yandi)'),
        dict(n='劉歆《世經》', n_en='Liú Xīn, Shìjīng', y=None, d='列其名而不給年數', d_en='names only, no years')]
assert 520 + 2520 + 500 + 350 + 400 == 4290 and 3183 - 2306 + 1 == 878 and 2402 - 2146 + 1 == 257

# ---------- genealogy by generation (Shiji) ----------
L = []
def line(id_, n, en, names):   # names: list of (generation, label)
    L.append(dict(id=id_, n=n, n_en=en, g=[dict(g=g, t=t) for g, t in names]))
line('root', '黃帝', 'Huangdi', [(1, '黃帝'), (2, '玄囂'), (3, '蟜極'), (4, '帝嚳')])
line('yao', '堯', 'Yao', [(5, '堯')])
line('shun', '舜之先', 'Shun’s line', [(2, '昌意'), (3, '顓頊'), (4, '窮蟬'), (5, '敬康'), (6, '句望'), (7, '橋牛'), (8, '瞽叟'), (9, '舜')])
line('xia', '夏', 'Xia', [(4, '鯀'), (5, '禹'), (6, '啓'), (7, '太康、中康'), (8, '相'), (9, '少康'), (10, '杼'), (11, '槐'), (12, '芒'), (13, '泄'), (14, '不降、扃'), (15, '孔甲、廑'), (16, '皋'), (17, '發'), (18, '桀')])
line('shang', '商', 'Shang', [(5, '契'), (6, '昭明'), (7, '相土'), (8, '昌若'), (9, '曹圉'), (10, '冥'), (11, '振'), (12, '微'), (13, '報丁'), (14, '報乙'), (15, '報丙'), (16, '主壬'), (17, '主癸'), (18, '湯'),
  (19, '太丁、外丙、中壬'), (20, '太甲'), (21, '沃丁、太庚'), (22, '小甲、雍己、太戊'), (23, '中丁、外壬、河亶甲'), (24, '祖乙'), (25, '祖辛、沃甲'), (26, '祖丁、南庚'), (27, '陽甲、盤庚、小辛、小乙'), (28, '武丁'), (29, '祖庚、祖甲'), (30, '廩辛、庚丁'), (31, '武乙'), (32, '文丁'), (33, '帝乙'), (34, '帝辛（紂）')])
line('zhou', '周', 'Zhou', [(5, '棄（后稷）'), (6, '不窋'), (7, '鞠'), (8, '公劉'), (9, '慶節'), (10, '皇僕'), (11, '差弗'), (12, '毀隃'), (13, '公非'), (14, '高圉'), (15, '亞圉'), (16, '公叔祖類'), (17, '古公亶父'), (18, '季歷'), (19, '文王'), (20, '武王')])
EV = [dict(a=['yao', 5], b=['shun', 9], t='堯禪舜；舜娶堯二女', t_en='Yao abdicates to Shun, who marries Yao’s two daughters'),
      dict(a=['shun', 9], b=['xia', 5], t='舜禪禹', t_en='Shun abdicates to Yu'),
      dict(a=['xia', 18], b=['shang', 18], t='湯伐桀', t_en='Tang overthrows Jie'),
      dict(a=['shang', 34], b=['zhou', 20], t='武王伐紂', t_en='King Wu overthrows Zhòu')]
# years per generation over Xia + Shang, measured on the Shang line (Yu’s generation 5 to Zhòu’s 34) and the Zhou line (Qi 5 to King Wu 20)
YPG = []
for nm, nme, yrs in [('古本《竹書紀年》（夏471＋商496）', 'Ancient-text Annals (Xia 471 + Shang 496)', 967), ('劉歆《世經》（夏432＋殷629）', 'Liú Xīn (Xia 432 + Yin 629)', 1061)]:
    YPG.append(dict(n=nm, n_en=nme, y=yrs, shang=round(yrs / 29, 1), zhou=round(yrs / 15, 1), xia=None))
REG = dict(a=64.654, b=10.962)
need = round((YPG[0]['zhou'] - REG['b']) / REG['a'], 2)
GEN = dict(lines=L, ev=EV, ypg=YPG, reg=REG, need=need,
  src='《史記》五帝、夏、殷、周本紀；世代以黃帝為第1代', src_en='Shiji, basic annals of the Five Emperors, Xia, Yin and Zhou; Huangdi is generation 1',
  note='宋殷《隱藏的世系：兄終弟及與夏商周年代學》（《江漢考古》2024.4）據東周九國世系（剔除楚國後的八國）求得「每世平均年數＝64.654×兄終弟及率＋10.962」。周先公每世若真有64.5年，兄終弟及率須達{need}，不可能，可見周先公（以及商先公）世系中的兄終弟及多被略去。',
  note_en='Song Yin (Jianghan kaogu 2024.4), from eight Eastern Zhou royal and ducal lines (nine, less Chu), found years per generation = 64.654 × (share of brother-to-brother successions) + 10.962. For 64.5 years per Zhou ancestral generation the share would have to be {need}, which is impossible: brother successions must have been dropped from the Zhou (and Shang) ancestral lines.')
GEN['note'] = GEN['note'].replace('{need}', f'{need:.2f}'); GEN['note_en'] = GEN['note_en'].replace('{need}', f'{need:.2f}')

out = dict(names={k: dict(en=v[0], q=v[1], q_en=v[2]) for k, v in K.items()}, sources=S, seq=SEQ, span=SPAN, gen=GEN)
txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert not any(unicodedata.combining(ch) for ch in txt), 'combining mark'
open(pathlib.Path(__file__).resolve().parents[2] / 'data' / 'lists.json', 'w').write(txt)
print('ok', len(S), len(K), len(txt), 'need', need, YPG)
