# 沿著金色的風旅行｜2027 紐西蘭南島 15 天

2027.4.4–4.18・星宇 JX183／JX184 進出奧克蘭，南島從基督城到皇后鎮・全程自駕。

- `config.js`：Supabase 設定。之後更新網站時不要覆蓋這個檔案。
- `SUPABASE_SETUP.sql`：家人同步第一次使用前，到 Supabase → SQL Editor 執行一次（建立 `nzautumn_sync` 資料表）。
- `images/gw/dayNN.webp`：每日插畫（`-s` 是縮圖）；`images/gw/` 其他檔案是圖包裡的小圖。換圖時請用新檔名，手機才不會一直顯示舊圖。
- `book.css`：nz08 的繪本版面（封面小路、每日頁、書籤分頁），疊在 `style.css` 之後。
- 每次更新程式，請把 `index.html`、`app.js`、`sw.js` 裡的版本號 `nz16` 一起往上加。
- 手寫字型：辰宇落雁體（SIL OFL，見 `fonts/LICENSE-ChenYuluoyan.txt`）。
- 字型分兩份：`ChenYuluoyan-core.woff2` 只含目前標題用到的字（先載入），其他字在 `ChenYuluoyan-Thin-sub.woff2`（用到才載入）。
