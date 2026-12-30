# The Sky of the Zhou Conquest · 武王伐紂天象模擬

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25785863.svg)](https://doi.org/10.5281/zenodo.25785863)

![The sky looking south from Muye before dawn on 9 January 1044 BC, a jiazi day, with Jupiter near the meridian, beside the page title in Chinese and English](chunhuo-card.png)

A planetarium for the years 1136–1010 BC, built to test the dates proposed for King Wu of Zhou's conquest of Shang. It sets the sky of each proposed date beside the ancient statements it is meant to fit: the five of Língzhōu Jiū in the *Guóyǔ* ("Jupiter in Chúnhuǒ, the Moon in the Heavenly Team, the Sun at the Ford of Split Wood…") and the Lì guǐ's "on jiǎzǐ morning, suì dǐng". Beside the sky are the sources each scholar used and the year each arrived at, and the chronologies by which the tradition itself counted back to high antiquity.

**Page:** https://koprophagos.neocities.org/chunhuo

The page is in Traditional Chinese (default) and English. 中文說明見本文件末尾。

## What is in it

- **The planetarium.** The sky at any hour from 1136 to 1010 BC (Julian calendar), seen from Mùyě, Fēng–Hào or Mèngjīn. Time can be run forward or back, bodies tracked and their paths drawn. Twelve preset scenes, among them the two frontispiece charts of Jiāng Xiǎoyuán and Niǔ Wèixīng's *Huítiān* (2014), the Chronology Project's 20 January 1046 BC, Pankenier's spring of 1046, Nivison's two dates, Liú Xīn's jiǎzǐ, the five-planet gathering of 1059 BC and Jupiter's retrograde loop in Chúnhuǒ. The zenith and the celestial pole are marked on the sky. A search box finds a star or asterism by its Western name, Bayer letter or Chinese name (Arcturus, α Boo, 大角, Great Horn), and its card gives the azimuth and altitude at the shown moment, right ascension and declination of date, the distance from the pole and the zenith, the lodge and station, and rise and set times. The card's Link button gives an address that reopens the page at the same moment on the same object, for example `chunhuo#date=1044BC-01-09&time=04:55&place=35.4,114.1&find=Arcturus&lang=en`.
- **The five statements, checked.** For the shown moment each of the *Guóyǔ* statements and the Lì guǐ line is marked as met or not, with the numbers behind it.
- **The ecliptic band**: the twelve Jupiter stations and the twenty-eight lodges, with the Sun, Moon and planets on them, in two reckonings of the station boundaries.
- **A year's jiǎzǐ days.** Pick a year and every jiǎzǐ day of that winter and spring is tested.
- ***Huítiān*'s screen run again**: 9 January 1044 BC is still the only date that passes.
- **Which sources each scholar used**: 80 proposals against 13 kinds of evidence (the *Wǔchéng* and *Shìfú* day-dates, lunar-phase readings, the *Guóyǔ*, the Lì guǐ, the five-planet gathering, the two texts of the *Bamboo Annals*, bronze-inscription calendars, archaeology and others), with page references, and the forty-four dates from 1130 to 1018 BC.
- **High antiquity as the tradition imagined it**: eight chronologies drawn side by side (Liú Xīn's *Shìjīng*, the *Dìwáng shìjì*, both *Bamboo Annals*, Shào Yōng, the Chronology Project, Nivison, Shaughnessy); fourteen reckonings of the Western Zhou reigns; ten lists of the earliest rulers, from the *Róngchéng shì* slips and the *Zhuāngzǐ* chapter "Qūqiè" down to the *Lùshǐ*, with the names joined across lists; nine stage schemes of antiquity in the masters' texts; the *Shǐjì* genealogy laid out by generation, with the other placings of Gǔn and Yǔ (the *Shānhǎi jīng*, the *Lùshǐ*, Liú Xīn's *Shìjīng*, and an *Annals* fragment that counts thirty generations from Huángdì to Yǔ); and the Chu ancestral line in four versions on the same generation axis (the *Dìxì*, the *Chǔ shìjiā*, the Anda slips as reported, and the Tsinghua slips *Chǔ jū*), with the Chu offering slips from Bāoshān, Wàngshān and Xīncài.

## Using it

- **One file, no server**: open `chunhuo.html` in a browser. The star catalogue, ephemeris and tables are inside it (1.7 MB). This is the file to upload to Neocities or to send to someone.
- **As a site**: the repository root is the site, with `index.html` reading `data/` and `lib/`. A browser will not let a page opened by double-click read those files, so serve the folder, for example with `python3 -m http.server`, and go to `http://localhost:8000/`.

The page asks Google Fonts for its typefaces. If that fails it uses the fonts on the reader's machine and works the same.

## Data and method

- **Sun, Moon and planets**: Swiss Ephemeris 2.10.03 (Astrodienst), Moshier solution, tabulated in advance at 0h TT (Moon daily, Mercury every two days, the rest every four) and interpolated in the page with a four-point Lagrange formula, good to 0.003°. Outside 1136–1010 BC the page falls back to Astronomy Engine. ΔT defaults to the Stephenson–Morrison–Hohenkerk (2016) values the Swiss Ephemeris uses, about 7.3 hours in 1044 BC; it can be switched to Espenak–Meeus (2006) or offset.
- **Stars**: the d3-celestial catalogue (from XHIP, to magnitude 6) with Western constellations and Chinese asterism lines (from Stellarium's Chinese sky culture); proper motions from the Swiss Ephemeris star file for the 1,063 stars that match by position; precession and nutation from Astronomy Engine.
- **Lodges and stations**: the usual determinative stars, with ζ And for Kuí and δ Ori for Shēn; station boundaries from the *Hànshū*, "Lǜlì zhì".
- **Limits**: the positions of Mùyě and Fēng–Hào are approximate; star positions agree with the Swiss Ephemeris to 0.01°, but sidereal time is Astronomy Engine's, which in these centuries runs about 0.23° (55 seconds) behind the Swiss Ephemeris's, so azimuths and altitudes can differ by 0.2°; sky brightness is a sketch, not a visibility calculation; a blank in the sources table means only that the source consulted does not mention it. The page's last section, "Method, data and limits", gives the details.
- **How it was made**: built by the author with Claude, Anthropic's AI model. Claude wrote the code and compiled the tables from the works cited on the page; the author set the question, supplied the sources and directed the work. The checks made are listed under Limits and in the notes on the page.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | the page, reading `data/` and `lib/` |
| `chunhuo.html` | the same page with everything inside it |
| `chunhuo-card.png` | the preview image for links |
| `src/` | `index.src.html` (layout and text), `engine.js` (ephemeris, coordinates, calendar), `app.js` (sky drawing and interface) |
| `data/` | `ephem.json`, `sky.json`, `scholars.json`, `chrono.json`, `lists.json` |
| `lib/` | Astronomy Engine 2.1.19 |
| `tools/build.py` | builds `index.html` and `chunhuo.html` from `src/` |
| `tools/data/` | the scripts that build `data/` |

## Rebuilding

After editing `src/`:

```
python3 tools/build.py
```

The data files, from scratch (each script writes into `data/`; run in this order):

```
pip install pyswisseph==2.10.3.2 numpy pandas opencc-python-reimplemented
npm pack d3-celestial@0.7.35 && tar xzf d3-celestial-0.7.35.tgz
python3 tools/data/make_ephem_sky.py --d3 package/data --sefstars <pyswisseph source>/libswe/sefstars.txt
python3 tools/data/build_data.py
python3 tools/data/patch_v3.py
python3 tools/data/build_chrono.py
python3 tools/data/build_lists.py
python3 tools/build.py
```

`make_ephem_sky.py` writes `data/ephem.json` and `tools/data/sky.simp.json` (star names in Simplified characters); `build_data.py` turns that and `scholars.simp.json` into the Traditional Chinese and English `sky.json` and `scholars.json`. Run as above, the scripts reproduce the files in `data/` byte for byte.

## How to cite

Releases of this repository are archived on Zenodo, each with its own DOI. Please cite the release you used. https://doi.org/10.5281/zenodo.25785863 stands for all versions and always leads to the latest one, where the DOI of each version is listed. Version 1.0.0, for example:

> Huang, Patrick. 2026. *The Sky of the Zhou Conquest · 武王伐紂天象模擬*, version 1.0.0. Zenodo. https://doi.org/10.5281/zenodo.25785864

## Licence

MIT, for the code and the compiled tables alike (see `LICENSE`). Parts from others keep their own terms:

- `lib/astronomy-2.1.19.min.js`: Astronomy Engine by Don Cross, MIT.
- Star positions, names, constellation lines and the Milky Way outline come from d3-celestial 0.7.35 by Olaf Frohn (BSD-3-Clause), whose Chinese asterisms derive from Stellarium.
- The planet tables and proper motions were computed with the Swiss Ephemeris (Astrodienst, AGPL or professional licence); only its output is included here.

---

## 中文說明

以公元前1136—前1010年為範圍的天象館，用來檢驗各家為武王克商所定的年代。每個候選日期的星空，與它要對上的古書文句並排：《國語·周語下》伶州鳩所述五事（「歲在鶉火，月在天駟，日在析木之津，辰在斗柄，星在天黿」）與利簋「甲子朝歲鼎」。旁邊列出各家所用的史料與所定年代，以及古人自己往上推算上古史的幾家編年。

**網頁：** https://koprophagos.neocities.org/chunhuo

網頁有繁體中文（預設）與英文兩種介面。

### 內容

- **天象館**：按儒略曆逐時復原前1136—前1010年的天空，可從牧野、豐鎬、孟津觀看；時間可前後流動，可跟蹤天體、畫出軌跡。預設十二個場景，包括江曉原、鈕衛星《回天》（2014）卷首兩圖，斷代工程的前1046年1月20日，班大為的前1046年春，倪德衛前後兩說，劉歆的甲子日，前1059年五星聚，以及歲星在鶉火的留逆。星空上標出天頂與天極。查找框可按西名、拜耳字母或中文星名找星或星官（大角、Arcturus、α Boo、Great Horn 都認），卡片列出它在當下時刻的方位、高度、當日赤經赤緯、距天極與天頂的角度、宿次與升落時刻；卡片上的「連結」給出一個網址，打開即回到同一時刻、同一顆星，例如 `chunhuo#date=1044BC-01-09&time=04:55&place=35.4,114.1&find=大角`。
- **五事逐條核對**：當下時刻是否合乎《國語》各句與利簋，並列出所據數值。
- **黃道帶**：十二次、二十八宿與日月五星；次界有兩種算法可切換。
- **某年的甲子日**：選定一年，逐一檢驗該年冬春所有甲子日。
- **復核《回天》的篩選**：前1044年1月9日依舊是唯一合格的日期。
- **各家用了哪些材料**：80種說法對照13類證據（《武成》《世俘》曆日、月相說、《國語》、利簋、五星聚、古本與今本《竹書紀年》、金文曆譜、考古等），註明頁碼；以及從前1130到前1018年的四十四說。
- **古人心目中的上古史**：八家編年並排（劉歆《世經》、《帝王世紀》、今本與古本《竹書紀年》、邵雍、斷代工程、倪德衛、夏含夷）；十四家西周王年；從上博簡《容成氏》、《莊子·胠篋》到《路史》的十份古帝名單，同名者連線；諸子書中的九種上古分期；《史記》世系按世代排列，附鯀、禹世代的其他說法（《山海經》、《路史》、《世經》，以及《紀年》佚文「黃帝至禹，為世三十」）；楚先祖世系四種（《帝繫》、《楚世家》、安大簡轉述、清華簡《楚居》）排在同一條世代軸上，並列包山、望山、新蔡簡祭祀「楚先」的簡文。

### 用法

- **單檔，不用伺服器**：直接用瀏覽器打開 `chunhuo.html`。星表、星曆表與各表都在檔案內（1.7 MB）。上傳 Neocities 或寄給別人都用這個檔。
- **當網站用**：倉庫根目錄就是網站，`index.html` 會讀取 `data/` 與 `lib/`。直接雙擊打開時瀏覽器不讓網頁讀這些檔，請在資料夾裡執行 `python3 -m http.server`，再開 `http://localhost:8000/`。

字型取自 Google Fonts；連不上時改用讀者電腦上的字型，功能不受影響。

### 數據與方法

- **日月五星**：瑞士星曆表 2.10.03 的 Moshier 解，預先按曆書時0時製表（月亮每日、水星每二日、其餘每四日），頁面內以四點拉格朗日插值，誤差小於0.003°；前1136—前1010年以外改用 Astronomy Engine。ΔT 預設取瑞士星曆表所用的 Stephenson–Morrison–Hohenkerk（2016）值，前1044年約7.3小時，可改 Espenak–Meeus（2006）或另加偏移。
- **恆星**：d3-celestial 星表（取自 XHIP，至6等）、西方星座與中國星官連線（取自 Stellarium「中國」星空文化）；按位置對上的1,063顆星用瑞士星曆表星檔的自行；歲差與章動用 Astronomy Engine。
- **宿與次**：二十八宿距星取通行證認，奎取 ζ And、參取 δ Ori；十二次界據《漢書·律曆志》。
- **局限**：牧野、豐鎬的經緯度為近似值；恆星的赤經赤緯與瑞士星曆表相差不到0.01°，但恆星時用 Astronomy Engine 的公式，在這幾個世紀比瑞士星曆表小約0.23°（合55秒），所以方位、高度可差到0.2°；天光模型只是示意，不是精確的可見性計算；材料對照表的空格只表示所據出處沒有提到。詳見網頁末節「方法、數據與局限」。
- **製作方式**：本頁由作者與 Claude（Anthropic 的 AI 模型）合作完成。程式由 Claude 撰寫，各表由 Claude 依頁面所注出處整理；題目、材料與取捨由作者決定。已做的核對見「局限」及頁面各處的說明。

### 重建

改了 `src/` 之後執行 `python3 tools/build.py`。從頭重建數據的步驟見上文英文部分的 “Rebuilding”；照那樣執行，生成的 `data/` 與倉庫內的檔案逐字節相同。

### 如何引用

本倉庫的各個發行版都存檔於 Zenodo，各有 DOI。請引用所用的那一版。https://doi.org/10.5281/zenodo.25785863 代表全部版本，總是通向最新一版，各版的 DOI 都列在那一頁。以 1.0.0 版為例：

> Huang, Patrick. 2026.《武王伐紂天象模擬》The Sky of the Zhou Conquest，1.0.0 版。Zenodo。https://doi.org/10.5281/zenodo.25785864

### 授權

程式與整理出的數據表都用 MIT 授權（見 `LICENSE`）。第三方部分各依其授權：Astronomy Engine（Don Cross，MIT）；星表、星名、星座連線與銀河輪廓取自 d3-celestial 0.7.35（Olaf Frohn，BSD-3-Clause），其中國星官源自 Stellarium；行星表與恆星自行以瑞士星曆表（Astrodienst，AGPL 或專業授權）計算，這裡只收其計算結果。
