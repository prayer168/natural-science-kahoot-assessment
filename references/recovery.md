# v1.4.2 圖片檢查與斷線續作

搭配 [原有驗證函式](editor-checks.js)、[媒體與重新連線函式](media-recovery.js) 和 [本機檢查點](../scripts/checkpoint.py)。按當下瀏覽器工具規則逐段採用，不向網頁注入程式。只處理已授權的作品。只試玩時不修改作品。

## 開始前與每次寫入

在任務資料夾為每份測驗使用獨立的 plan.json 和 progress.json。計畫標題須與實際作品一致。批次匯入先為每個檔案按建置文件整理頁面清單。從 Skill 目錄使用 Python 3.9+，範例中路徑改用絕對路徑，「個人」換成已確認的工作區代稱。一次只讓一個工作階段處理同一份檢查點。

~~~text
python scripts/checkpoint.py progress.json plan.json 個人 begin --step create
python scripts/checkpoint.py progress.json plan.json 個人 confirm --step create --work-id <作品UUID>
python scripts/checkpoint.py progress.json plan.json 個人 begin --step image --page 5
python scripts/checkpoint.py progress.json plan.json 個人 confirm --step image --page 5
python scripts/checkpoint.py progress.json plan.json 個人 show
~~~

- 依序在建立、Excel 匯入、每頁編輯、每張圖、正式儲存及逐頁試玩使用 create、import、page、image、save、play。每步動作前 begin，讀到成功證據才 confirm。page、image、play 使用含投影片在內的頁碼。題文與秒數、正解核實後結束 page，再獨立處理 image，完成後重查秒數和正解。不得巢狀開啟步驟。若需先補圖，先做 image 再做 page。
- 初次建立填標題及私人設定後等草稿出現穩定 UUID 才確認 create。對已授權的既有作品，第一次 begin 帶 --work-id，略過 create。只保存作品 UUID、工作區代稱、標題、計畫與素材摘要和進度。不可保存密碼、PIN、驗證碼、Cookie、權杖或帶查詢字串的連結。
- 斷線後先 show。若 pending 不空，先查網站，不再 begin。若已生效，只補 confirm。若明確未生效，保留 pending 並只完成缺漏後 confirm。若僅部分匯入，按實際題幹和頁序比對，禁止整批重送。已驗證的步驟不可重建。若計畫或圖檔改變，先釐清差異，不清空舊紀錄。

## 當題圖片

1. 等待上傳進度結束，檢查原圖模式。先核對目前的頁次和題幹，再用 locateQuestionImage(scope) 同時辨識「圖片。。已經成功做為封面圖片加入你的題目。」及「圖片。。已經順利加入你的題目。」。不要逐一等候不存在的舊標籤。若控制項消失或標籤改名，重讀畫面並縮到當題媒體容器，才用 locateQuestionImage(media, expectedSrc, true)。expectedSrc 來自本次上傳後已確認的題圖。未建立來源對照時只可在唯一且確定的媒體容器內作初步辨識，另比對原稿。排除側欄、答案縮圖、裝飾和上一題。多個候選、來源不符或標籤仍不明時停止自動判定。
2. 依 [題圖驗證](kahoot-playwright.md) 執行 checkOriginalImage、checkRenderedImage，檢查圖例、單位、數字和裁切。遊戲端只在當題 iframe 內核對，來源可比較同一 Kahoot 圖片的完整資產路徑，忽略轉檔查詢參數。不可用檔名片段、第一張圖或相同尺寸認定同圖。若路徑改變，改採當題視覺核對。報告只列來源是否吻合。
3. 用 captureQuestion(tab, inspect, options) 擷取題圖區。inspect 每次重讀題幹、圖片和位置，回傳 identity（作品、頁次、題幹與圖檔識別組合）、loaded、clip、inView。以 getBoundingClientRect 取得 CSS 座標，遊戲內加上 iframe 的畫面偏移，完整圖像需在框架與頁面可見範圍內。若有縮放先換算。轉場未結束、遮擋或畫面改變時重新定位。背景圖或 canvas 以當題實際媒體區作視覺核對。
4. 編輯器截圖逾時只重定位後重試一次。遊戲傳入 timed:true 及讀取剩餘秒數的同步 remaining 回呼（無法判斷回傳 0），剩餘 12 秒以下不截圖，逾時不連續重試，先作答。captured 只是取得位元組，需實際檢視。deferred 記錄原因和次數，改以原圖勾選、當題來源、載入、尺寸及切頁重開確認，於試玩補驗可讀性。沒有足夠證據須標「視覺待驗」，不可宣稱完整通過。截圖失敗絕不觸發重傳。只有網站明確報上傳失敗或確認題圖確實缺失時，依原流程重傳一次。

## 重新連線

1. 遇到工具重設或失聯，立即停止所有寫入。若是使用者接管、取消或工具要求手動驗證，依當下規則暫停，不自動搶回。其他情況按工具文件重新取得瀏覽器、分頁清單和可見畫面，重建全部函式及定位器，禁止沿用失效的分頁 ID、座標或記憶體變數。
2. 讀檢查點，以 recoverKahootTab(browser, {...checkpoint, phase:"edit"}, verify) 比對 creator 路徑。儲存後以 phase:"details" 比對詳情頁（含標題路徑）。verify 必須從畫面重新取得 title、workspace、private、planMatches，逐頁核對已完成的題幹、順序、選項、正解、時間、投影片及圖片。不得直接複製檢查點值當作證據。若工作區不在編輯器顯示，由同一帳號資料庫核對。原分頁消失、找不到 UUID、多個候選或儲存結果未知時，先從資料庫與草稿確認，無法唯一辨識就停止，保留清單。不因斷線另建測驗。
3. 若在單人試玩中，先辨識仍存活的遊戲、作品標題、當題和回饋，不能只靠 /solo 網址。若能確認同一場次，從目前題或計分板繼續。否則由已確認的同一份詳情頁重開單人測試，另存該場檢查點，分開記錄不同場次分數。若已作答但無判分證據，列待驗，不猜測結果。
4. 報告列出截圖次數與替代證據、標籤辨識方式、是否重傳、斷線時的待處理步驟、重新核對結果及實際續作點。
