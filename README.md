# 沿著金色的風旅行｜2027 紐西蘭南島 17 天

2027.4.3–4.19・基督城進、皇后鎮出・全程自駕。

- `config.js`：Supabase 設定。之後更新網站時不要覆蓋這個檔案。
- `SUPABASE_SETUP.sql`：家人同步第一次使用前，到 Supabase → SQL Editor 執行一次（建立 `nzautumn_sync` 資料表）。
- `images/scene-dayXX.webp`：每日插畫。4/15–4/18 先借用前面的圖；新圖放進來後，改 `app.js` 的 `SCENE_FILE` 對應。
- 每次更新程式，請把 `index.html`、`app.js`、`sw.js` 裡的版本號 `nz06` 一起往上加。
- 手寫字型：辰宇落雁體（SIL OFL，見 `fonts/LICENSE-ChenYuluoyan.txt`）。
- 字型分兩份：`ChenYuluoyan-core.woff2` 只含目前標題用到的字（先載入），其他字在 `ChenYuluoyan-Thin-sub.woff2`（用到才載入）。
