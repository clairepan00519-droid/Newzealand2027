# 沿著金色的風旅行｜2027 紐西蘭南島 15 天

2027.4.4–4.18・星宇 JX183／JX184 進出奧克蘭，南島從基督城到皇后鎮・全程自駕。

- `config.js`：Supabase 設定。之後更新網站時不要覆蓋這個檔案。
- `SUPABASE_SETUP.sql`：家人同步第一次使用前，到 Supabase → SQL Editor 執行一次（建立 `nzautumn_sync` 資料表）。
- `images/gw/dayNN.webp`：每日插畫（`-s` 是縮圖）；`images/gw/` 其他檔案是圖包裡的小圖。換圖時請用新檔名，手機才不會一直顯示舊圖。
- `book.css`：nz08 的繪本版面（封面小路、每日頁、書籤分頁），疊在 `style.css` 之後。
- 每次更新程式，請把 `index.html`、`app.js`、`sw.js` 裡的版本號 `nz24`（`app.js` 最上面的 `V` 也要改） 一起往上加。
- 手寫字型：辰宇落雁體（SIL OFL，見 `fonts/LICENSE-ChenYuluoyan.txt`）。
- 字型分兩份：`ChenYuluoyan-core.woff2` 只含目前標題用到的字（先載入），其他字在 `ChenYuluoyan-Thin-sub.woff2`（用到才載入）。

## nz24（健檢修正＋從北海道搬來的功能）
- 午餐、採買依時間排進「今天的安排」（`dayPlanList`，資料仍屬「食衣住」）；時間表每行可點（`tlTarget`），旅途當天標「現在／下一站」（`tlMark`）。
- 左右滑動換日期（`swipeDay`）、入住／退房時間（`cin`／`cout`）、編輯景點只存改過的欄位。
- 路線圖離線底圖 `basemap.js`；`style.css` 清掉用不到的規則、圖片延後載入。

## nz23（今日路線圖）
- `daymap.js` 畫地圖（Leaflet，開分頁才載入），`routes.js` 是事先算好的每日道路路線（OpenStreetMap 資料，ODbL）。
- 時間讀自時間表；改行程的停靠點要重算 `routes.js`。

## nz22（定案 PDF 第二版）
- 基督城 2、Akaroa 1、Geraldine 1、Twizel 2、Clyde 3、Millbrook 3，共 12 晚；4/10 下午二選一。
- 行程編號從 47 開始，舊筆記照同一個景點搬過來。

## nz21（依定案 PDF 重排）
- 基督城 1、Akaroa 1、Geraldine 1、Twizel 3、Clyde 3、Millbrook 3，共 12 晚。
- 行程編號從 32 開始；舊的筆記、照片會搬到同一個景點（`moveOldTripData`）。
- 新增「補充與避雷」（`DAY_EXTRA`）與住宿候選（`cands`）。

## nz20（景點改成清單）
- 圖固定在左、時間取自當天時間軸（`spotTime`）、清單上可直接導航。

## nz19（更新時不再出現錯誤畫面）
- 首頁和程式版本對不上時自動重新載入一次；service worker 讀首頁時跳過瀏覽器暫存。

## nz18（改版：更好用、更有質感）
- 配色改成深棕、墨綠與秋金；內文加深、字重只用 400／700；圖示統一用 `icons.js` 的線條圖示。
- 白卡、細線分隔、加大間距；每日大圖縮小，車程與住宿在第一屏。
- `pages.js`：每日時間軸（`DAY_TIMELINE`，用日期當索引）、可分享網址、搜尋與篩選、四月平均天氣。
- 網址：`#cover`、`#overview`、`#guide`、`#weather`、`#day-4-10`、`#day-4-10-weather`（另有 `transport`、`map`、`stay`）。
- 編輯模式移到「工具與設定」，每次重新開啟都從只看模式開始。
- 四月平均天氣：NIWA 1991–2020，取自 Figure.NZ。

## nz17（再省雲端流量）

- 開網站時先只問各類資料的更新時間，沒變的直接用手機上留存的那份，有變的才下載。
- 送出修改前也先只問更新時間；雲端被家人改過才下載來合併，不會蓋掉彼此的修改。
- 新上傳的照片加上長期快取標記；「強制更新」不再清掉手機已存的照片，不用重新下載。
- 雲端額度用完、離線或網路斷掉時，照片先存在這支手機，恢復後自動補上傳；每 10 分鐘自動重新連線。
