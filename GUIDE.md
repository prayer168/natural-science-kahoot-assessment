# 自然科 Kahoot 多元評量設計師

> 臺灣國小自然科的題庫設計、評量驗證與 Kahoot 批次匯入技能
> A Codex skill for Taiwan elementary science assessment design, validation, and Kahoot batch import.

目前版本：**v1.4.3**
Current version: **v1.4.3**

## v1.4.3 驗證備援

缺少評量驗證技能時，逐題自檢並分級。缺少查證技能時，直接檢索並開啟可信來源，證據不足時標記尚無法證實。

## v1.4.2 圖片與續作

[操作與復原流程](references/recovery.md)涵蓋封面及一般題圖、局部截圖逾時處理，以及用本機檢查點核對原作品。截圖失敗不重傳，斷線後不直接重送已完成的操作。

## v1.4.1 時間與圖片驗證

- 作答時間依實際選單順序用鍵盤設定。立即比對屬性與側欄，切換頁面後再核對秒數和正解。
- 圖片上傳後讀取原圖勾選狀態，另查題圖是否載入。試玩時核對當題圖像與可讀性，避免誤認背景圖。
- [操作文件](references/kahoot-playwright.md)及[核對函式](references/editor-checks.js)供有瀏覽器工具的代理使用。

## v1.4.0 混合建置與試玩

範例指令：「請用自然科 Kahoot 命題 Skill，依照五年級水溶液教材，沿用實測配置，在我的帳號建立私人 Kahoot，10 題含 2 道圖表題，另加 2 張投影片。完成後單人試玩，回傳連結和報告。」

[操作文件](references/kahoot-playwright.md)含本機檢查與逐頁驗證。需要可操作已登入瀏覽器的代理，單獨執行 Python 只做本機檢查。若只要 Excel，請指定「只製檔」。若只要測試，請提供作品連結並指定「只試玩，不改題」。

## 中文說明

### 技能簡介

本技能協助教師把自然科單元、活動、課本截圖或教學網站內容，轉化為具有鑑別度、能診斷迷思概念且適合 Kahoot 使用的互動評量。完成後可輸出 Kahoot 官方 .xlsx 題庫、教師解析、驗證摘要，以及依單元與活動分類的批次檔案。

在使用者明確授權、且已登入 Kahoot 的瀏覽器環境中，本技能也能逐一建立新的 Kahoot、匯入既有 .xlsx 題庫、命名、確認儲存並整理連結清單。

### 五種工作模式

| 模式 | 適用情境 | 主要成果 |
|---|---|---|
| Excel 與 Playwright 混合建置 | 有完整題目計畫、圖表及投影片 | 私人作品與試玩紀錄 |
| 快速互動選題 | 已知教學單元或活動，希望快速建立互動題目 | 候選題目卡、正式題庫、Kahoot .xlsx |
| 截圖／網站批次題庫 | 從課本目錄、課程架構截圖或教學網站擷取多個單元 | 分類題庫、批次索引、驗證摘要、ZIP |
| 完整評量 | 前測、形成性評量、後測、複習、雙向細目表或結果分析 | 命題藍圖、題目、解析、查證及學習分析 |
| 瀏覽器批次匯入 | 已有多份 .xlsx，需要建立 Kahoot 並取得連結 | 已儲存的 Kahoot 與完整連結清單 |

### v1.3.0 新增功能

- 支援資料夾、ZIP 或多個 .xlsx 題庫的 Kahoot 瀏覽器批次匯入。
- 依「年級、教學單元、活動名稱」解析檔名並建立預定測驗名稱。
- 每個檔案確認成功儲存並取得穩定連結後，才處理下一個檔案。
- 產生包含來源檔案、Kahoot 名稱、處理狀態與連結的 Kahoot_匯入結果.md。
- 加入登入、雙重驗證、CAPTCHA、安全確認、重複建立與不可恢復錯誤的停止規則。

### 快速開始

在 Codex 中呼叫：

~~~text
$natural-science-kahoot-assessment
~~~

建立題庫：

~~~text
快速建立 Kahoot：六年級〈探索天氣變化〉；活動包括氣溫、雲量、風向與降雨觀測。
~~~

從截圖或網站批次建立：

~~~text
請從這些課本目錄截圖擷取教學單元與活動名稱，讓我複選後，每個活動各產生一份 Kahoot 題庫。
~~~

批次匯入已登入的 Kahoot：

~~~text
請將這個資料夾內的 Kahoot .xlsx 題庫依序匯入我已登入的 Kahoot，確認每份都儲存成功，最後整理連結清單。
~~~

### 題型與輸出

支援是非題、單選題、多選題、概念辨識、迷思概念診斷、圖表／資料判讀、實驗步驟、觀察與推論、生活情境、科學推理及探究設計題。

可依環境與使用者需求輸出：

- Kahoot 官方 .xlsx 試算表題庫
- 題目總表、答案表、教師解析與補救教學建議
- 評量驗證及科學查證摘要
- PDF、Word、HTML、Markdown 或 CSV
- 批次索引、批次驗證摘要與 ZIP
- Kahoot 瀏覽器匯入結果及連結清單

### Kahoot 批次匯入 Agent

接受的輸入：

- 包含多個 .xlsx 題庫的資料夾
- 含 .xlsx 題庫的 ZIP 壓縮檔
- 多個個別 .xlsx 檔案
- 使用者已登入 Kahoot 的瀏覽器分頁或視窗

建議檔名格式：

~~~text
三年級_水的變化_水的三態.xlsx
四年級_天氣變化_雲和霧.xlsx
五年級_植物世界_植物的繁殖.xlsx
六年級_天氣變化_颱風與防災.xlsx
~~~

預設流程：

~~~text
盤點並驗證題庫 → 建立私人 Kahoot → 匯入單一 .xlsx
→ 移除確認為空白的預設題 → 命名並確認儲存 → 擷取穩定連結 → 處理下一個檔案
~~~

安全限制：

1. 只能使用使用者已授權的 Kahoot 帳號，不索取密碼。
2. 尚未登入、遇到雙重驗證、驗證碼、CAPTCHA 或安全確認時，暫停並等待使用者完成。
3. 優先使用 Kahoot 官方 Creator 介面，不假設存在公開 API，也不繞過安全機制。
4. 依畫面可見文字尋找按鈕，不依賴固定座標。
5. 每個檔案確認成功儲存後才處理下一個。
6. 發生無法安全恢復的錯誤時停止批次，不猜測、不覆蓋資料。

完整瀏覽器流程請參閱 [references/kahoot-browser-batch-import.md](references/kahoot-browser-batch-import.md)。

### 評量品質與 Kahoot 格式

- 每題必須有明確且可辯護的答案；多選題列出全部正確選項。
- 題目優先評量解釋、應用、資料判讀與科學推理，不只測量記憶。
- 誘答來自合理的錯誤概念，避免用文字長度、語氣或排列位置暗示答案。
- 圖表與實驗題只使用題目已提供或可靠來源支持的資訊，不虛構數據。
- 完成題目後先做評量品質檢核，再逐題查核科學內容；A 級問題未修正前不標記為完成。
- .xlsx 產生檔不等於已寫入 Kahoot 帳號；線上建立測驗必須有明確授權與已登入瀏覽器。
- Kahoot 的欄位、字數、時間限制與題型可能更新，產檔前應查閱當次官方說明。

### 安裝

在 Codex 中貼上：

~~~text
請安裝這個技能：
https://github.com/prayer168/natural-science-kahoot-assessment
~~~

或使用 Git：

~~~bash
git clone https://github.com/prayer168/natural-science-kahoot-assessment.git "$HOME/.codex/skills/natural-science-kahoot-assessment"
~~~

Windows PowerShell：

~~~powershell
git clone https://github.com/prayer168/natural-science-kahoot-assessment.git "$env:USERPROFILE\.codex\skills\natural-science-kahoot-assessment"
~~~

### 隱私

本技能不包含 API 金鑰或個人資料。若提供學生作答資料，請先移除姓名、學號、電子郵件及其他可識別學生身分的欄位。

## English Documentation

### Overview

Natural Science Kahoot Assessment Designer helps Taiwan elementary-school teachers turn science units, activities, textbook screenshots, and teaching websites into interactive assessments. It emphasizes formative assessment, misconception diagnosis, evidence-based reasoning, and age-appropriate language.

The skill can produce Kahoot-compatible .xlsx question banks, teacher answer keys, explanations, validation summaries, and batch indexes. With explicit authorization and a browser already signed in to Kahoot, it can also create new Kahoot quizzes from existing spreadsheets and return a saved-link list.

### Five modes

| Mode | Use it when | Main deliverables |
|---|---|---|
| Hybrid build | Combine a spreadsheet, images and slides | Private quiz and playtest report |
| Quick interactive selection | You know the unit or activity and want questions quickly | Candidate cards, finalized questions, Kahoot .xlsx |
| Screenshot / website batch bank | You need to extract many units or activities | Classified banks, batch index, validation summary, ZIP |
| Full assessment | You need pre-, formative, post-, review, blueprint, or result analysis | Blueprint, questions, explanations, verification, learning analysis |
| Browser batch import | You already have multiple .xlsx files and need online Kahoot quizzes | Saved Kahoot quizzes and a complete link list |

### Quick start

Activate the skill:

~~~text
$natural-science-kahoot-assessment
~~~

Create a question bank:

~~~text
Create a Kahoot for Grade 6, “Exploring Weather Changes,” including temperature, cloud cover, wind direction, and rainfall observations.
~~~

Batch import existing spreadsheets:

~~~text
Import every Kahoot .xlsx file in this folder into my already-signed-in Kahoot account. Confirm that each quiz is saved, then provide the link list.
~~~

### Supported inputs and outputs

Inputs may be a folder of .xlsx files, a ZIP archive, multiple spreadsheets, screenshots, teaching-web-page URLs, or a written unit description. Outputs may include Kahoot .xlsx, answer keys, teacher explanations, misconception and remediation notes, PDF, Word, HTML, Markdown, CSV, batch indexes, validation summaries, ZIP archives, and browser-import link reports.

### Kahoot Batch Import Agent

The agent accepts files such as:

~~~text
Grade3_WaterChanges_StatesOfWater.xlsx
Grade4_WeatherChanges_CloudsAndFog.xlsx
Grade5_PlantWorld_PlantReproduction.xlsx
Grade6_WeatherChanges_TyphoonsAndDisasterPrevention.xlsx
~~~

For each file it inventories and validates the workbook, creates a private Kahoot, imports the workbook, removes only a confirmed blank default question, names and saves the quiz, captures a stable URL, and then moves to the next file.

Security and authorization rules:

- Use only the user's authorized Kahoot account; never request a password in chat.
- Pause for sign-in, two-factor authentication, verification codes, CAPTCHA, account selection, or security confirmation.
- Prefer the official Kahoot Creator interface. Do not assume a public API or bypass security controls.
- Find controls by visible text and current page state rather than fixed coordinates.
- Confirm a successful save and stable URL before processing the next workbook.
- Stop and report when an error cannot be safely recovered; do not guess, overwrite, or create duplicates.

See [references/kahoot-browser-batch-import.md](references/kahoot-browser-batch-import.md) for the detailed browser workflow.

### Assessment quality and format notes

Each question should have one defensible answer, or all correct choices explicitly listed for a multiple-select item. Distractors should represent plausible misconceptions. Questions should favor explanation, application, data interpretation, and scientific reasoning over rote recall.

The .xlsx export is a spreadsheet import artifact; it does not by itself write to a Kahoot account. Online quiz creation requires explicit user authorization and a browser session that the user has already signed in to. Kahoot's supported columns, character limits, time limits, and question types may change, so the current official template and documentation take precedence.

### Installation

In Codex:

~~~text
Install this skill:
https://github.com/prayer168/natural-science-kahoot-assessment
~~~

With Git:

~~~bash
git clone https://github.com/prayer168/natural-science-kahoot-assessment.git "$HOME/.codex/skills/natural-science-kahoot-assessment"
~~~

### Privacy

This skill contains no API keys or personal data. Before sharing student response data, remove names, student IDs, email addresses, and other directly identifying fields.
