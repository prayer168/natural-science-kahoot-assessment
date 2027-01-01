# 自然科 Kahoot 命題 Skill v1.4.3

把國小自然科教材做成 Kahoot 測驗，從題庫審查、Excel 匯入到投影片與圖表題，最後逐頁核對作答時間、正解和圖片。

**[下載完整安裝包 ZIP](https://github.com/prayer168/natural-science-kahoot-assessment/releases/download/v1.4.3/natural-science-kahoot-assessment-1.4.3.zip)**　·　[發布紀錄](https://github.com/prayer168/natural-science-kahoot-assessment/releases/tag/v1.4.3)　·　[工作坊教材與講義](https://prayer168.github.io/science-portal/workshop-20261226/)

v1.4.3 缺少評量驗證技能時，逐題自檢並分級。缺少查證技能時，直接檢索並開啟可信來源，證據不足時標記尚無法證實。

v1.4.2 改善了截圖逾時、圖片標籤定位與瀏覽器斷線續作。截圖失敗時先確認圖片是否已顯示，避免重複上傳。

## 安裝到 Codex

1. 下載上方 ZIP 並全部解壓縮。找到直接含有 `SKILL.md` 的 `natural-science-kahoot-assessment` 資料夾。請保留子資料夾。
2. 將整個資料夾放入下表的技能目錄。若已有同名版本，先把舊版移到技能目錄外備份。若自訂了 `CODEX_HOME`，請用其下的 `skills` 目錄。
3. 重新啟動 Codex，開啟新對話，貼上第一個範例。若找不到技能，檢查是否多包了一層同名資料夾。

| 系統 | 技能目錄 |
|---|---|
| Windows | `%USERPROFILE%\.codex\skills\` |
| macOS、Linux | `~/.codex/skills/` |

也可以直接請 Codex 安裝指定版本。

> 請從 https://github.com/prayer168/natural-science-kahoot-assessment 的 `v1.4.3` 標籤安裝根目錄技能 `natural-science-kahoot-assessment`。先檢查同名版本，保留我的既有修改。安裝後確認 SKILL.md 能被讀取。

## 第一次練習

> 請用 `$natural-science-kahoot-assessment` 檢查內附 `examples/plants/plan142.json`。只做本機驗證，列出 Excel 題數、總題數、投影片數、圖表題秒數和正解，先不要操作教師帳號。

應有 **3 題 Excel、10 道計分題、2 張投影片、2 張圖表**。3 道匯入題已含在 10 題中。

| 圖表題 | 檔案 | 秒數 | 正解 |
|---|---|---:|---|
| 第 4 題，乙比甲多捕到幾隻 | [chart1.png](examples/plants/chart1.png) | 30 | 5 隻 |
| 第 5 題，哪瓶增加最多 | [chart2.png](examples/plants/chart2.png) | 45 | 丙瓶 |

課堂基本版先匯入 [traps.xlsx](examples/plants/traps.xlsx)，再做導入投影片和第 4 題。完整版請依 [完整建題計畫](examples/plants/plan142.json) 排列 12 頁。

### 換成自己的單元

> 請用 `$natural-science-kahoot-assessment` 依我提供的五年級水溶液教材設計 6 題，附答案、解析與迷思概念。先交付 Excel 和教師審題表，不上傳。

### 使用教師帳號建題與試玩

> 請用 `$natural-science-kahoot-assessment` 在我已登入的 Kahoot 教師帳號，依食蟲植物計畫建立私人作品。先查重，再匯入 3 題、補足 10 題和 2 張投影片，核對圖表與作答時間，單人試玩後回報作品網址及未通過項目。

## 本機驗證

在技能目錄使用 Python 3.9 以上執行。可先啟用自己的虛擬環境。

```sh
python -m pip install openpyxl Pillow
python -X utf8 scripts/check_plan.py examples/plants/plan142.json
```

輸出 JSON 應包含 `excel=3`、`questions=10`、`slides=2`、`images=2`。這支指令只讀取計畫檔、試算表及圖片。實際建題還需要具備瀏覽器操作能力的環境。

## 操作文件

- [五種工作模式、批次命題與進階用法](GUIDE.md)
- [Excel 匯入、建題與單人試玩](references/kahoot-playwright.md)
- [已有多份試算表時的批次匯入](references/kahoot-browser-batch-import.md)
- [圖片檢查與中斷續作](references/recovery.md)。若瀏覽器中斷，先確認原作品與檢查點，避免重複建立。

## 課堂使用提醒

請自行在瀏覽器登入教師帳號。不要把密碼、驗證碼、瀏覽器設定檔或可識別學生的資料放進題庫或提交至 GitHub。平台介面與方案可能改變，請先用小份草稿確認功能。Kahoot! 的商標與服務屬其原權利人。本專案為教師工作坊教材。
