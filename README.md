# NUTN Island 南大島

國立臺南大學（NUTN）2.5D RPG 校園探索與招生社交平台。免下載、免安裝 App，打開瀏覽器就能踏上紅磚道，探索六大學院、21 個學系與 1 個學位學程，和 AI 學長姐聊聊，完成性向試煉與學院挑戰，把心動的學系收進升學背包。

> 本專案為招生互動 Demo。招生名額、日期、錄取標準與獎助資訊，請以國立臺南大學當年度官方公告為準。

## 亮點功能

- **2.5D 島嶼校園**：以 React Three Fiber 程式化打造低多邊形島嶼，包含紅樓、圖書館、人文小鎮、科技園區、生態秘境、藝術特區與生活聚落。
- **六大學院公會**：教育、人文、管理、理工、環境與生態、藝術，共 21 系 + 智慧製造在職學位學程，收錄摘要、標籤、核心課程、適合特質與未來出路。
- **AI 智慧學長姐**：串接 Gemini API；未設定金鑰時自動使用內建的南大招生知識庫回覆，依興趣推薦學系並可直接前往系館。
- **轉職神殿性向試煉**：5 道情境題，依選項分數推薦 3 個最適合的學系，附契合度、收藏與快速傳送。
- **學院 30 秒試煉**：每學院 3 道情境題，答對 2 題即可解鎖學院徽章。
- **升學背包**：收藏學系、學院徽章、校園集章與探索進度，一鍵匯出個人化升學攻略 `.txt`。
- **紙娃娃角色**：膚色、髮型、髮色、服裝與配件自由搭配，即時同步到 3D 角色與島民名片。
- **紅樓許願牆**：留下心願、按愛心；Demo 以本機儲存，預留 Firestore 正式版。
- **多人氛圍**：島上有模擬線上學生走動與喊話；快速喊話會出現在角色頭頂。
- **完整 HUD**：小地圖、快速傳送、全島地圖、任務手冊、通知、虛擬搖桿、鏡頭縮放與桌機快捷鍵。

## 操作方式

| 操作 | 桌機 | 手機 |
| --- | --- | --- |
| 移動 | `WASD` / 方向鍵 | 左下虛擬搖桿 |
| 衝刺 | `Shift` | — |
| 互動 | 靠近 NPC／地標按 `E`，或點擊角色／提示 | 點擊角色或互動提示 |
| AI 學長姐 | `Q` | 底部選單 |
| 轉職神殿 | `T` | 底部選單 |
| 升學背包 | `B` | 底部選單 |
| 許願牆 | `H` | 底部選單 |
| 我的角色 | `P` | 右上角頭像或底部選單 |
| 全島地圖 | `M` | 底部選單／右側地圖按鈕 |
| 關閉面板 | `Esc` | 點擊背景或關閉按鈕 |
| 鏡頭縮放 | 滑鼠滾輪或右側 +／− | 右側 +／− |

小地圖上的六個分區可直接點擊快速傳送；全島地圖也能查看各區對應的真實校園地標。

## 快速開始

需求：Node.js 20 以上（建議 20 LTS 或 22 LTS）、npm 10 以上。

```bash
npm install
npm run dev
```

開啟 <http://localhost:3000>。

正式建置：

```bash
npm run typecheck
npm run build
npm run start
```

其他指令：

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript 型別檢查
```

## 環境變數

複製 `.env.example` 為 `.env.local`：

```bash
cp .env.example .env.local
```

```dotenv
# AI 智慧學長姐（選填）
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
```

- **未設定 `GEMINI_API_KEY`**：`/api/chat` 會使用 `src/lib/knowledge.ts` 的南大知識庫，依關鍵字推薦學系，完整功能仍可離線展示。
- **設定金鑰後**：伺服器會以 `buildGeminiSystemPrompt()` 提供的六學院／21 系資料作為系統提示，呼叫 Gemini `generateContent`。若 API 逾時或失敗，會自動退回知識庫回覆，不中斷體驗。
- `GEMINI_MODEL` 可替換為帳號可用的 Gemini 模型名稱。

金鑰只會在伺服器端使用（`src/app/api/chat/route.ts`），不會打包到瀏覽器。

## 專案結構

```text
src/
  app/
    api/chat/route.ts        # Gemini 串接與知識庫 fallback
    globals.css              # 設計系統、玻璃 UI、響應式與動畫
    layout.tsx               # Metadata、字型、viewport
    page.tsx                 # 掛載 IslandApp
  components/
    IslandApp.tsx            # HUD 組合、快捷鍵、動態載入 3D 場景
    canvas/
      WorldScene.tsx         # Canvas、光照、正交跟隨相機、場景組裝
      IslandWorld.tsx        # 島嶼地形、建築、植被、水面與裝飾
      Player.tsx             # 玩家移動、碰撞、感應與同步
      ChibiAvatar.tsx        # 程式化 3D 紙娃娃
      NpcZone.tsx            # 六學院 NPC 與地標標記
      RemotePlayers.tsx      # 模擬線上學生
    ui/                      # 各面板與 HUD 元件
  data/
    departments.json         # 六學院／21 系＋1 學程與試煉題庫
    world.ts                 # 分區、地標、NPC、傳送點、碰撞、種子許願
  lib/
    knowledge.ts             # 學系查詢、關鍵字推薦、AI system prompt
    controls.ts              # 鍵盤／搖桿輸入橋接
    types.ts                 # 共用型別
  store/
    useGameStore.ts          # Zustand + persist 遊戲狀態
```

## 資料與互動設計

- **學院與學系**：依南大官方學院架構整理，理工學院含智慧製造在職學位學程。課程、出路與特質為招生探索用的摘要，正式選系仍請對照課程地圖與當年度簡章。
- **探索進度**：角色、收藏、徽章、集章、走訪分區與對話紀錄以 `localStorage` 保存（Zustand persist，key：`nutn-island-save-v1`）。重新整理不會遺失；「是否已進入島嶼」不保存，因此每次造訪都會看到入島通行證。
- **許願牆**：Demo 使用 `localStorage`（key：`nutn-island-wishes-v1`），並混合種子留言。
- **AI 推薦**：知識庫以關鍵字加權推薦最多 3 個學系；Gemini 回覆中的系名也會轉成可點擊的學系標籤。

## 正式版延伸：Firebase 多人連線

目前線上學生、島民在線數與許願牆皆為本機／模擬資料，方便免設定展示。正式接入建議：

1. 建立 Firebase 專案，啟用 **Authentication**（匿名或 Google 登入）與 **Firestore**。
2. 將 `.env.example` 的 `NEXT_PUBLIC_FIREBASE_*` 填入 `.env.local`，並新增 `src/lib/firebase.ts` 初始化 SDK。
3. 以 Firestore 文件儲存玩家位置、紙娃娃設定與喊話，使用 `onSnapshot` 即時同步；建議以 5–10 Hz 節流位置更新。
4. 許願牆改存 `wishes` collection，加入檢舉、審核與速率限制。
5. 若需要更即時的移動同步，可改用 Firebase Realtime Database 或在既有 Firestore 上加入 Presence 機制。
6. `RemotePlayers.tsx` 可改為讀取線上玩家資料，並保留目前模擬學生作為離峰時段的氛圍角色。

目前所有 Firebase 相關欄位僅為預留，不安裝 SDK 也能完整執行 Demo。

## 效能與相容性

- 3D 幾何全部以程式產生，不依賴外部模型檔，首次載入快。
- 使用正交相機、有限陰影範圍與響應式 zoom；手機顯示虛擬搖桿與較大字級。
- 支援 `prefers-reduced-motion`，降低動畫。
- 需要瀏覽器支援 WebGL。若裝置不支援，Canvas 會顯示載入層；建議使用最新版 Chrome、Edge、Safari 或 Firefox。

## 常見問題

**Q：沒有 Gemini 金鑰也能玩嗎？**
可以。AI 學長姐會改用內建南大知識庫，其餘探索、試煉、背包與許願牆功能不受影響。

**Q：為什麼重新整理後又要重新入島？**
「已入島」狀態刻意不持久化，讓每次展示都從通行證開始；角色、收藏與進度仍會保留。

**Q：地圖上的位置和真實校園一致嗎？**
南大島是將校園空間轉譯成遊戲分區的 2.5D 意象，並非精準 GIS 地圖；每個分區與地標都有對應的真實校園說明。

**Q：可以直接部署嗎？**
可以部署到支援 Next.js 16 的平台（例如 Vercel）。記得在平台設定 `GEMINI_API_KEY`（選填）；Firebase 正式版上線前無需其他環境變數。

## 授權與聲明

本專案為非官方招生互動概念 Demo，校名、學院與地標資訊僅供探索參考。Lucide 圖示依其授權使用；3D 場景與 UI 為本專案原創程式化設計。
