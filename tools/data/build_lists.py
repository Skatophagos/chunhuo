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
line('root', '黃帝', 'Huángdì', [(1, '黃帝'), (2, '玄囂'), (3, '蟜極'), (4, '帝嚳')])
line('yao', '堯', 'Yáo', [(5, '堯')])
line('shun', '舜之先', 'Shùn’s line', [(2, '昌意'), (3, '顓頊'), (4, '窮蟬'), (5, '敬康'), (6, '句望'), (7, '橋牛'), (8, '瞽叟'), (9, '舜')])
line('xia', '夏', 'Xià', [(4, '鯀'), (5, '禹'), (6, '啓'), (7, '太康、中康'), (8, '相'), (9, '少康'), (10, '杼（帝宁）'), (11, '槐（后芬）'), (12, '芒（后荒）'), (13, '泄'), (14, '不降、扃'), (15, '孔甲、廑（胤甲）'), (16, '皋（后昊）'), (17, '發（后敬）'), (18, '桀')])
line('shang', '商', 'Shāng', [(5, '契'), (6, '昭明'), (7, '相土'), (8, '昌若'), (9, '曹圉'), (10, '冥'), (11, '振'), (12, '微'), (13, '報丁'), (14, '報乙'), (15, '報丙'), (16, '主壬'), (17, '主癸'), (18, '湯'),
  (19, '太丁、外丙、中壬'), (20, '太甲'), (21, '沃丁、太庚'), (22, '小甲、雍己、太戊'), (23, '中丁、外壬、河亶甲'), (24, '祖乙'), (25, '祖辛、沃甲'), (26, '祖丁、南庚'), (27, '陽甲、盤庚、小辛、小乙'), (28, '武丁'), (29, '祖庚、祖甲'), (30, '廩辛、庚丁'), (31, '武乙'), (32, '文丁'), (33, '帝乙'), (34, '帝辛（紂）')])
line('zhou', '周', 'Zhōu', [(5, '棄（后稷）'), (6, '不窋'), (7, '鞠'), (8, '公劉'), (9, '慶節'), (10, '皇僕'), (11, '差弗'), (12, '毀隃'), (13, '公非'), (14, '高圉'), (15, '亞圉'), (16, '公叔祖類'), (17, '古公亶父'), (18, '季歷'), (19, '文王'), (20, '武王')])
# Liu Xin's Shijing (Hanshu, Lüli zhi B) quotes a Dixi: "顓頊五世而生鯀，鯀生禹". Read like its own Shun entry
# ("顓頊生窮蟬，五世而生瞽叟": Qiongchan to Gusou are five generations counting both ends), Gun is generation 7.
# A fragment of the Annals quoted by Luo Bi (Lushi, Fahui 3): "黃帝至禹，為世三十" -- Wang Guowei: Luo's paraphrase, not the original wording.
L.append(dict(id='jn', n='《紀年》佚文', n_en='Annals fragment', g=[dict(g=1, t='黃帝'), dict(g=30, t='禹', ghost=1)],
              gap=[dict(a=1, b=30, at=18, t=['「黃帝至禹，', '為世三十」', '（《路史》引；', '王國維：羅泌', '隱括之語，', '非原文）'],
                        t_en=['“From Huángdì', 'to Yǔ, thirty', 'generations”', '(quoted in the', 'Lùshǐ; Wáng', 'Guówéi: Luó Mì’s', 'paraphrase)'])]))
# Shanhai jing, Hainei jing: 黃帝生駱明，駱明生白馬，白馬是為鯀. Lushi, Houji 13 (Siku ch.22) puts Gaoyang (Zhuanxu) in Huangdi's place.
L.append(dict(id='shj', n='《山海經》', n_en='Shānhǎi jīng', g=[dict(g=2, t='駱明'), dict(g=3, t='白馬（鯀）'), dict(g=4, t='禹')], p=['root', 1]))
L.append(dict(id='lsh', n='《路史》', n_en='Lùshǐ', g=[dict(g=4, t='駱明'), dict(g=5, t='白馬（鯀）'), dict(g=6, t='禹')], p=['shun', 3]))
L.append(dict(id='xsj', n='《世經》', n_en='Shìjīng', g=[dict(g=7, t='鯀'), dict(g=8, t='禹')], p=['shun', 3], pd=1, pl='五世', pl_en='5 gen.'))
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
  src='《史記》五帝、夏、殷、周本紀，世代以黃帝為第1代；《漢書·律曆志下》引劉歆《世經》；夏王括號內的名字、「顓頊產伯鯀」與「黃帝至禹，為世三十」據王國維《古本竹書紀年輯校》（世界書局本）pp.2–5；《山海經·海內經》；《路史·後紀十三》（四庫本卷二十二）正文與羅泌自注；「十七世」「十七君、十四世」又見程平山《竹書紀年考》（2013）pp.1008–1009與《史記集解》引徐廣', src_en='Shǐjì, basic annals of the Five Emperors, Xia, Yin and Zhou (Huángdì is generation 1); Liú Xīn’s Shìjīng in Hànshū, Lǜlì zhì B; the bracketed Xia names, “Zhuānxū begot Gǔn” and “from Huángdì to Yǔ, thirty generations” from Wáng Guówéi’s collection of the Ancient-text Annals (Shijie shuju ed.), pp.2–5; Shānhǎi jīng, Hǎinèi jīng; Lùshǐ, Hòujì 13 (Sìkù ed. ch.22), text and Luó Mì’s note; “seventeen generations” and “seventeen rulers, fourteen generations” also in Chéng Píngshān (2013), pp.1008–1009, and Xú Guǎng in the Jíjiě',
  note='宋殷《隱藏的世系：兄終弟及與夏商周年代學》（《江漢考古》2024.4）據東周九國世系（剔除楚國後的八國）求得「每世平均年數＝64.654×兄終弟及率＋10.962」。周先公每世若真有64.5年，兄終弟及率須達{need}，不可能，可見周先公（以及商先公）世系中的兄終弟及多被略去。',
  note_en='Song Yin (Jianghan kaogu 2024.4), from eight Eastern Zhou royal and ducal lines (nine, less Chu), found years per generation = 64.654 × (share of brother-to-brother successions) + 10.962. For 64.5 years per Zhou ancestral generation the share would have to be {need}, which is impossible: brother successions must have been dropped from the Zhou (and Shang) ancestral lines.')
GEN['note'] = GEN['note'].replace('{need}', f'{need:.2f}'); GEN['note_en'] = GEN['note_en'].replace('{need}', f'{need:.2f}')


# ---------- the Chu ancestors by generation (same axis: Huangdi = 1) ----------
# Columns: zx (Zhuanxu reference), Dixi, Anda slips (as reported), Zhou reference, Chu shijia, Shang reference, Chu ju.
def N(g, t, e, **k): return dict(g=g, t=t, e=e, **k)
CL = [
 dict(id='zx', n='顓頊', n_en='Zhuānxū', ref=1, g=[N(1, '黃帝', 'Huángdì'), N(2, '昌意', 'Chāngyì'), N(3, '顓頊', 'Zhuānxū')]),
 dict(id='cdx', n='《帝繫》', n_en='Dìxì', p=['zx', 3],
      g=[N(4, '老童', 'Lǎotóng'), N(5, '重黎、吳回', 'Chónglí, Wúhuí'), N(6, '陸終', 'Lùzhōng'), N(7, '季連', 'Jìlián'), N(8, '付祖', 'Fùzǔ'), N(9, '穴熊', 'Xuéxióng')],
      tail=dict(a=9, b=13, t='九世至于渠（文義不明）', t_en='“nine generations to Qú” (obscure)')),
 dict(id='cad', n='安大簡＊', n_en='Anda slips*', p=['zx', 3],
      g=[N(4, '老童', 'Lǎotóng'), N(5, '重、黎、吳、回', 'Chóng, Lí, Wú, Huí'), N(6, '季連＝穴熊', 'Jìlián = Xuéxióng'), N(7, '熊鹿（麗）', 'Xióng Lù (Lì)')]),
 dict(id='zhou', n='周', n_en='Zhōu', ref=1, lead=dict(g=16, t='棄（第5代）以下略', t_en='from Qì (gen. 5)'),
      g=[N(17, '古公亶父', 'Gǔgōng Dǎnfǔ'), N(18, '季歷', 'Jìlì'), N(19, '文王', 'King Wén'), N(20, '武王', 'King Wǔ'), N(21, '成王', 'King Chéng')]),
 dict(id='csj', n='《楚世家》', n_en='Chǔ shìjiā', p=['zx', 3],
      g=[N(4, '稱', 'Chēng'), N(5, '卷章（老童）', 'Juǎnzhāng (Lǎotóng)'), N(6, '重黎、吳回', 'Chónglí, Wúhuí'), N(7, '陸終', 'Lùzhōng'), N(8, '季連', 'Jìlián'), N(9, '附沮', 'Fùjǔ'),
         N(10, '穴熊', 'Xuéxióng'), N(18, '杜預：祝融之十二世孫', 'Dù Yù: Zhùróng + 12 gen.', ghost=1), N(19, '鬻熊', 'Yùxióng'), N(20, '熊麗', 'Xióng Lì'), N(21, '熊狂', 'Xióng Kuáng'), N(22, '熊繹', 'Xióng Yì')],
      gap=[dict(a=10, b=19, at=12, t=['其後中微，', '或在中國，或在蠻夷，', '弗能紀其世'], t_en=['“Then they declined,', 'some in the central states,', 'some among the Mán and Yí;', 'their generations cannot', 'be recorded”'])]),
 dict(id='shang', n='商', n_en='Shāng', ref=1, lead=dict(g=26, t='契（第5代）以下略', t_en='from Xiè (gen. 5)'),
      g=[N(27, '盤庚', 'Pángēng'), N(28, '武丁', 'Wǔ Dīng'), N(29, '祖庚、祖甲', 'Zǔ Gēng, Zǔ Jiǎ'), N(30, '廩辛、庚丁', 'Lǐn Xīn, Gēng Dīng'),
         N(31, '武乙', 'Wǔ Yǐ'), N(32, '文丁', 'Wén Dīng'), N(33, '帝乙', 'Dì Yǐ'), N(34, '帝辛', 'Dì Xīn')]),
 dict(id='cj', n='《楚居》', n_en='Chǔ jū',
      g=[N(29, '季連', 'Jìlián'), N(30, '絰伯、遠仲', 'Diébó, Yuǎnzhòng'), N(31, '穴熊（即鬻熊）', 'Xuéxióng (= Yùxióng)', open=1), N(32, '麗季（熊麗）', 'Lìjì (Xióng Lì)'), N(33, '熊狂', 'Xióng Kuáng'), N(34, '熊繹', 'Xióng Yì')],
      gap=[dict(a=30, b=31)]),
]
CEV = [dict(a=['zhou', 19], b=['csj', 19], t='「子事文王」', t_en='“served King Wén”'),
       dict(a=['zhou', 21], b=['csj', 22], t='「當周成王之時」', t_en='“in King Chéng’s time”'),
       dict(a=['shang', 28], b=['cj', 29], t='娶「盤庚之子」之女妣隹', t_en='married Bǐ Zhuī, daughter of “Pángēng’s child”')]
SLIPS = [
 dict(s='包山簡217', s_en='Bāoshān 217', t='與禱楚先老僮、祝融、鬻熊，各一牂。', t_en='offer to the Chu ancestors Laotong, Zhurong and Yuxiong, a ewe each', p='陳偉2009 p.93'),
 dict(s='包山簡237', s_en='Bāoshān 237', t='與禱楚先老僮、祝融、鬻熊，各兩羖。', t_en='the same three, two rams each', p='p.95'),
 dict(s='望山1號墓簡120—123', s_en='Wàngshān M1, 120–123', t='［楚］先老僮、祝［融］、鬻熊，各一牂。（簡120、121拼合）', t_en='the same three, a ewe each (slips 120 and 121 joined)', p='郭永秉2008 pp.175–176'),
 dict(s='新蔡簡甲三188、197', s_en='Xīncài jia 3.188, 197', t='就禱楚先老童、祝融、鬻熊，各兩牂。', t_en='the same three, two ewes each', p='陳偉2009 p.415'),
 dict(s='新蔡簡乙一22', s_en='Xīncài yi 1.22', t='有祟見於司命、老童、祝融、穴熊。', t_en='a curse is seen from the Siming, Laotong, Zhurong and Xuexiong', p='p.415'),
 dict(s='新蔡簡甲三11、24', s_en='Xīncài jia 3.11, 24', t='昔我先出自□追，宅茲沮、漳，以徙遷處。', t_en='“Of old our forebears came from □zhui and settled by the Ju and Zhang rivers”', p='p.406'),
 dict(s='包山簡246', s_en='Bāoshān 246', t='與禱荊王，自熊麗以就武王。', t_en='offer to the kings of Jing, from Xiong Li down to King Wu', p='p.96'),
]
CHU = dict(lines=CL, ev=CEV, slips=SLIPS,
 note='同一條世代軸（黃帝第1代）上排四種楚先祖世系，周、商兩系只作對照。《帝繫》《楚世家》與安大簡都從顓頊往下數，季連在第6至第8代，約當堯舜之世；《楚居》不提顓頊，卻讓季連娶「盤庚之子」的女兒妣隹，按商王世系當第29代，與祖庚、祖甲同輩（李學勤），前後相差二十多代。《楚世家》在穴熊與文王時的鬻熊之間留空（「弗能紀其世」）；《楚居》說穴熊生麗季（熊麗），安大簡說穴熊生熊鹿（麗），都沒有這段空白，所以《楚居》整理者與李學勤以穴熊、鬻熊為一人，認為是《帝繫》系統把一人分成了相隔多代的兩人。安大簡更把季連、穴熊合為一人，熊麗於是只是顓頊的玄孫。',
 note_en='Four versions of the Chu ancestral line on one generation axis (Huángdì = 1), with the Zhou and Shang lines for reference. The Dìxì, the Chǔ shìjiā and the Anda slips all count down from Zhuānxū and put Jìlián in generations 6 to 8, the age of Yáo and Shùn. The Chǔ jū never mentions Zhuānxū: its Jìlián marries Bǐ Zhuī, daughter of “Pángēng’s child”, which on the Shang king list is generation 29, level with Zǔ Gēng and Zǔ Jiǎ (Lǐ Xuéqín), more than twenty generations later. The Chǔ shìjiā leaves a blank between Xuéxióng and Yùxióng of King Wén’s time (“their generations cannot be recorded”). In the Chǔ jū Xuéxióng fathers Lìjì (Xióng Lì), and in the Anda slips he fathers Xióng Lù (Lì), so there is no blank; the editors of the Chǔ jū and Lǐ Xuéqín therefore take Xuéxióng and Yùxióng to be one man, split by the Dìxì tradition into two who lived generations apart. The Anda slips go further and make Jìlián himself Xuéxióng, so that Xióng Lì is only Zhuānxū’s great-great-grandson.',
 note2='楚人祭祀的「楚先」：包山、望山、新蔡簡都以老童、祝融、鬻熊同祭；新蔡簡又多見老童、祝融、穴熊同祭，另有不列名的「三楚先」。季連不在其中。包山簡祭「荊王」從熊麗數起。新蔡簡甲三11、24的□追，董珊讀為「顓頊」，郭永秉從之，以為顓頊在此是楚的宗主神，不是人化的先祖；《楚居》整理者以為與汌水有關，李學勤讀「均追」，即《楚居》的妣隹。郭永秉（2008，在《楚居》刊布之前）據古音（穴在匣母質部，鬻在余母覺部）與楚簡字形，以為穴熊、鬻熊必是兩人，「三楚先」包括哪一位未定；又以為祝融、鬻熊音近只是巧合，不是一人分化。',
 note2_en='The “Chu ancestors” in Chu offerings: the Bāoshān, Wàngshān and Xīncài slips offer to Lǎotóng, Zhùróng and Yùxióng together; the Xīncài slips also often name Lǎotóng, Zhùróng and Xuéxióng, and speak of “the three Chu ancestors” without names. Jìlián is never among them. The Bāoshān offering to the “kings of Jing” starts from Xióng Lì. For the □zhui of Xīncài jia 3.11+24, Dǒng Shān read “Zhuānxū”, followed by Guō Yǒngbǐng, who sees Zhuānxū there as a patron deity rather than a human ancestor; the Chǔ jū editors connect it with the Chuan river, and Lǐ Xuéqín reads “Jūn Zhuī”, the Bǐ Zhuī of the Chǔ jū. Writing in 2008, before the Chǔ jū was published, Guō held from the sounds (xué and yù are far apart in Old Chinese) and the slip graphs that Xuéxióng and Yùxióng must be two men, left open which of them belongs to the “three ancestors”, and judged the closeness of Zhùróng and Yùxióng in sound a coincidence.',
 src='清華簡《楚居》釋文與注〔四〕〔五〕〔一六〕（《清華大學藏戰國竹簡（壹）》，2010，pp.181–183）；李學勤〈論清華簡《楚居》中的古史傳說〉（《中國史研究》2011.1）；郭永秉《帝系新研》（2008）pp.165–218（《帝繫》引文pp.166–167，杜預注p.167注）；陳偉等《楚地出土戰國簡冊［十四種］》（2009）；《史記·楚世家》。＊安大簡據黃德寬〈安徽大學藏戰國竹簡概述〉（《文物》2017.9）的轉述（轉引自澎湃新聞〈從清華簡安大簡看《楚世家》中早期楚史的建構〉），整理本至第三輯（2025）未收。簡文用通行字。',
 src_en='Chǔ jū transcription and notes 4, 5, 16 (Qīnghuá dàxué cáng Zhànguó zhújiǎn 1, 2010, pp.181–183); Lǐ Xuéqín, Zhōngguó shǐ yánjiū 2011.1; Guō Yǒngbǐng, Dìxì xīnyán (2008), pp.165–218 (Dìxì quoted pp.166–167, Dù Yù p.167 n.); Chén Wěi et al., Chǔdì chūtǔ Zhànguó jiǎncè (2009); Shǐjì, Chǔ shìjiā. *Anda slips as reported from Huáng Dékuān’s survey (Wénwù 2017.9), via a Pengpai article; not in the published volumes up to vol. 3 (2025). Slip texts in standard characters.')
for ln in CL:
    for x in ln['g']: assert 1 <= x['g'] <= 34, x
out = dict(names={k: dict(en=v[0], q=v[1], q_en=v[2]) for k, v in K.items()}, sources=S, seq=SEQ, span=SPAN, gen=GEN, chu=CHU)
txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert not any(unicodedata.combining(ch) for ch in txt), 'combining mark'
open(pathlib.Path(__file__).resolve().parents[2] / 'data' / 'lists.json', 'w').write(txt)
print('ok', len(S), len(K), len(txt), 'need', need, YPG)
