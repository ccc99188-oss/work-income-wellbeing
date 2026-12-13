# 喜歡的工作、足夠的收入，就能讓人滿足嗎？

**Work, Income & Well-being**：一個結合生活哲學、工作心理學與互動式資料視覺化的繁體中文單頁網站。

## 技術選擇

純靜態網站（HTML + CSS + 原生 JavaScript + SVG + Canvas），**不需要安裝 Node.js、不需要建置步驟**。

規格建議使用 React / TypeScript / Vite；因為製作環境沒有 Node.js，並且考量「低複雜度、容易維護、容易部署」，改用等效的零依賴做法：

- 全域狀態：`js/store.js`（一份資料，所有章節共用，自動存到 localStorage）
- 四象限：SVG（`js/quadrant.js`），支援滑鼠拖曳、手機觸控、鍵盤方向鍵
- 圖卡：Canvas 輸出 1080 × 1350 PNG（`js/card.js`）
- 圖示：內嵌 Lucide 風格 SVG，不需要外部套件
- 字型：Google Fonts 的 Noto Sans TC／Noto Serif TC，並備援系統字體

## 檔案結構

```
index.html            內容與版面（所有章節文字都在這裡）
css/style.css         樣式與色彩變數
js/store.js           全域狀態、本機儲存、象限判斷
js/content.js         象限說明、虛構案例、情境分析規則、反思文字
js/quadrant.js        四象限 SVG 元件
js/card.js            個人結果圖卡
js/main.js            把狀態接到各個互動元件
js/glossary.js        名詞小卡的內容與開關
og-image.png          1200 × 630 社群分享封面
favicon.svg
apple-touch-icon.png  iPhone／iPad 加入主畫面用的圖示（180 × 180）
tools/make_og_image.py  重新產生 og-image.png（需要 Python + Pillow）
```

## 本機預覽

最簡單：直接用瀏覽器開啟 `index.html`（雙擊即可）。

建議用本機伺服器（剪貼簿與裝置分享功能在 http(s) 下比較完整）：

```powershell
python -m http.server 8767 --directory .
```

然後開啟 <http://localhost:8767>。

## 建置

不需要建置。整個資料夾就是可部署的成品。

## 部署

正式網址：<https://chunyenlin.com/work-income-wellbeing/>（GitHub repository `ccc99188-oss/work-income-wellbeing`，Pages 從 `main` 分支根目錄發布；`chunyenlin.com` 的自訂網域設定在 `ccc99188-oss.github.io` 那個 repository，專案網站會自動掛在其下的子路徑）。更新網站只要 commit 並 push 到 `main`。

### GitHub Pages（建議）

1. 把這個資料夾推到一個 GitHub repository（例如 `work-income-wellbeing`）。
2. Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main`／`/(root)`。
3. 網址會是 `https://<帳號>.github.io/<repository>/`。

### 其他靜態主機

Netlify、Cloudflare Pages、Vercel 等都可以：上傳整個資料夾，不需要設定建置指令。

### 部署後一定要改的地方

`index.html` 的 `og:url`、`og:image`、`twitter:image` 目前設為正式網址
`https://chunyenlin.com/work-income-wellbeing/`。如果搬到別的網址，請一併修改，Facebook／LINE 的預覽圖才會正確。
網站中的「複製連結」與分享按鈕，在正式網址上會自動使用目前網址；在本機預覽時會使用 `og:url`。

改完後，可用 [Facebook 分享偵錯工具](https://developers.facebook.com/tools/debug/) 重新抓取預覽。

## 修改內容

| 想修改的內容 | 位置 |
| --- | --- |
| 章節文字、延伸閱讀、結語、參考文獻 | `index.html` |
| 四象限的名稱、說明、優勢、風險、問題 | `js/content.js` 的 `WORK_QUADRANTS`、`INCOME_QUADRANTS` |
| 虛構示範人物與數值 | `js/content.js` 的 `PERSONAS` |
| 整合面板的情境分析規則（A–F） | `js/content.js` 的 `scenarios()` |
| 社會比較模擬器的說明文字 | `js/main.js` 的 `renderSimulator()`、`relWord()` |
| 比較對象選項 | `js/content.js` 的 `REFERENCE_GROUPS` |
| 滑桿名稱與兩端說明 | `js/main.js` 的 `SLIDERS` |
| 思考筆記的 8 個問題 | `js/main.js` 的 `NOTE_Q` |
| 移動路徑與說明 | `js/main.js` 的 `PATHS` |
| 初始數值 | `js/store.js` 的 `DEFAULTS` |
| 顏色 | `css/style.css` 最上方的 `:root` |
| 搜尋引擎的文章資訊（作者、日期、關鍵字） | `index.html` 開頭的 `application/ld+json` 區塊（改版時可更新 `dateModified`） |
| 名詞小卡（定義／例子／它不是） | `js/glossary.js` 的 `GLOSSARY`；文中要標記的名詞寫成 `<button type="button" class="term" data-term="代號">名詞</button>` |
| 四篇的篇名、每章「這一章想回答」與「本章帶走的一句話」 | `index.html` 的 `class="part"`、`class="ch-q"`、`class="takeaway"`；側邊目錄的篇名在 `class="toc-part"` |
| 分享封面 | 修改 `tools/make_og_image.py` 後執行 `python tools/make_og_image.py` |

修改 CSS 或 JS 後，請把 `index.html` 裡 `style.css?v=…` 與各個 `.js?v=…` 的版本號（目前是 `20261213o`）一起改成新的值，讓回訪的讀者拿到新版、不會用到瀏覽器快取的舊檔。

修改 `DEFAULTS` 的欄位結構後，可把 `js/store.js` 的 `KEY`（`wiw-state-v1`）改成新版本號，避免舊的本機資料干擾。

## 計算規則

- 工作非金錢淨收益：X = 收穫 − 消耗（−10 至 +10）
- 相對收入感受：Y = 相對收入 − 5（−5 至 +5）
- 收入充足感：X = 充足感 − 5（−5 至 +5）
- X 或 Y 為 0 時顯示「交界」或「平衡點」，不歸入任何象限。
- 拖曳工作四象限的圓點時：優先維持「消耗」不變、調整「收穫」；收穫超出 0–10 時再調整消耗。
- 相對收入感受依「比較對象」分別記住；切換比較對象會換成該群體的數值。
- 六個維度不加總為單一分數。

## 隱私

- 沒有後端、沒有登入、沒有追蹤程式。
- 滑桿數值、比較對象、已記錄位置與思考筆記只存在使用者瀏覽器的 localStorage。
- 「清除筆記」與「清除所有本機紀錄」都需要再次確認。
- 結果圖卡只包含四個數值與象限位置（可選擇隱藏數值），不包含薪資或筆記。
- 唯一的外部資源是 Google Fonts 字型。

## 無障礙

語意化標籤、跳到主要內容連結、每個滑桿有名稱與 `aria-valuetext`、四象限以文字名稱區分（不只靠顏色）、SVG 有 `title`／`desc`、讀數區使用 `aria-live`、圓點可用鍵盤方向鍵移動、支援 `prefers-reduced-motion`。

## 聲明

本文所提出的工作非金錢淨收益、工作與收入四象限，以及整合式自我探索工具，屬於個人思考架構，並非經過驗證的心理量表，不提供心理診斷、幸福程度排名或標準化職涯建議。
