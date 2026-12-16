# 空間微語 SpaceWhisper（暫定名）— 面向低語義表達者的 WebAR 多模態空間社交應用

一款專為「腦中有感受與畫面，但難以將其轉化為完整線性文字」的低語義表達者（如高溝通焦慮、社交內向或言語表達受限族群）設計的輕量化 WebAR 社交應用。

系統透過**「空間語境落地（In-Situ Spatial Grounding）」**與**「非語言化身姿態＋語意積木」**，讓實體環境與虛擬分身替使用者分擔 80% 的文字表達負擔，免下載 App、打開手機瀏覽器即可使用。

---

## 核心設計理念

1. **零文字門檻表達（Zero-Text-Barrier Expression）：** 摒棄空白輸入框帶來的心理壓力，改以「Q 版化身動作姿態＋頭頂氣場特效＋情境關鍵字積木」完成思維外化。
2. **環境即語境（Environment as Context）：** 透過 WebAR 將化身錨定在真實物理地點，讓地點本身替使用者交代背景故事。
3. **安全隱匿與低壓力共鳴（Safe-Zone & Non-Verbal Resonance）：** 提供「角落保護色躲貓貓」隱藏模式與「道具式共鳴（遞飲料、摸摸頭）」，消除公開被審視的焦慮與回覆長文的負擔。

---

## 核心功能模組

### 1. 多模態表達工作台（Express Wizard）
* **情緒姿態快選（Non-Verbal Poses）：** 提供抱頭蹲防、放空躺平、牆角探頭、舉牌求拍拍等肢體動作與氣場特效（烏雲、冒汗、低電量）。
* **語意積木與半句填空（Semantic Scaffolding）：** 提供可點擊拼貼的情境標籤（如 `#想靜靜`、`#求陪伴`、`#今天好累`）與半句引導句型（如：「*把分身放在這裡，是因為此刻覺得＿＿＿*」）。
* **選配 AI 語意轉譯：** 依據點選的「地點＋動作＋標籤」自動生成 2 組自然短句供一鍵套用，亦支援完全無文字純視覺發佈。

### 2. 雙視角空間探索模式
* **WebAR 相機實景視角：** 開啟手機鏡頭與陀螺儀，在真實環境中看見附近使用者留下的虛擬化身、情緒泡泡與螢幕邊緣方位光暈指示。
* **場域抽象地圖視角：** 以低飽和度插畫地圖呈現各區域的化身熱點與聚合圖釘（Cluster Pins），內建地理圍籬（Geofencing）自動排除宿舍、廁所、馬路等敏感區域。

### 3. 低壓力非語言互動
* **道具式共鳴（Action Reactions）：** 路過者可一鍵送出「珍珠奶茶／熱咖啡」、「溫暖毛毯」、「拍拍手掌」等互動道具，觸發雙向粒子動畫並通知原發佈者。
* **安全躲貓貓模式（Camouflage Hide）：** 允許使用者將化身縮小並套用環境半透明保護色藏在角落，享受被細心路人發現的小確幸。

---

## 畫面架構與操作流程（UI Flow）

```text
[1. 引導與快速登入頁] ──(授權相機與 GPS 權限)──┐
                                              ▼
┌──(底部切換按鈕)──► [2. 主畫面 A：探索地圖視角] ◄──┐
│                                             │
▼                                             │
[3. 主畫面 B：WebAR 相機視角] ──(點擊環境化身)──► [5. 化身互動詳情卡片]
│                                                (送出共鳴道具 / 摺疊短留言)
├──(點擊底部主按鈕)──► [4. Express 表達工作台 Modal]
│                        ① 選動作與氣場 → ② 選語意積木/填空 → ③ 設公開或躲貓貓
│
└──(點擊個人頭像)────► [6. 個人分身衣櫃與我的足跡]
                         (更換部件造型 / 查看歷史足跡與收到共鳴通知)
```

---

## 美術素材清單（Art & Visual Assets）

為兼顧行動網頁載入速度與情緒辨識度，統一採用向量插畫（`SVG`）與透明圖層序列（`WebP` / `PNG`）：

| 素材類別 | 具體內容規格 | 檔案格式與尺寸 | 建議數量 |
| :--- | :--- | :--- | :--- |
| **Q 版化身部件** | 素體（站姿／坐姿）、中性髮型、日常服裝、配件（眼鏡／耳機／背包）、五官表情 | `SVG` 或 `512×512 px` 透明 `PNG`（統一中心錨點） | 素體 2 款<br>各部件 6–10 款 |
| **情緒動作（Poses）** | 抱頭蹲防、蓋被躺平、牆角探頭、舉牌求拍拍、轉圈圈、席地發呆 | `512×512 px` `WebP` 動圖或 `Sprite Sheet` | 6–8 組核心動作 |
| **氣場狀態特效** | 頭頂小烏雲、閃亮星星、冒汗滴、低電量電池、問號泡泡 | `256×256 px` `Lottie JSON` 或循環 `WebP` | 6–8 種狀態 |
| **非語言共鳴道具** | 珍珠奶茶、熱咖啡、溫暖毛毯、拍拍手掌、加油小旗、小花朵 | `256×256 px` `SVG`＋粒子愛心／星星圖 | 6–8 種道具 |
| **地圖與 UI 元件** | 場域抽象底圖（低飽和色系）、聚合圖釘、AR 準星框、邊緣方位光暈 | 底圖 `2048×2048 px` `WebP`；圖示統一 `SVG` | 1 套 UI Kit |

---

## 技術棧與系統架構（Tech Stack）

### 前端（Frontend）
* **核心框架：** `React` 或 `Vue 3` + `Vite` + `Tailwind CSS`（輕量原型亦可使用原生 `HTML5 / CSS3 / Vanilla JS` 零建置部署）。
* **WebAR 空間感測：**
  * `MediaDevices.getUserMedia()`：呼叫手機後置相機實景串流。
  * `Geolocation API` + `DeviceOrientationEvent`：結合 GPS 經緯度與手機羅盤方位角（`alpha` / `beta`），透過球面三角函數即時計算化身在螢幕上的投影座標 `(x, y)` 與距離縮放比例。
  * *(選配進階 3D)*：`Three.js` + `MindAR.js`（若需平面追蹤或圖像標記辨識）。

### 後端與資料庫（Backend & Database）
* **雲端服務：** Firebase（Authentication、Firestore、Cloud Functions、FCM 推播）或 Supabase。
* **核心資料模型（Firestore Schema）：**
  ```json
  // users/{uid}
  {
    "nickname": "躲在樹下的貓",
    "avatarConfig": { "body": "sit_01", "hair": "hair_03", "outfit": "hoodie_02", "acc": "headphone" },
    "createdAt": "Timestamp"
  }

  // posts/{postId}
  {
    "authorUid": "uid_123",
    "location": { "lat": 22.9845, "lng": 120.2075, "heightOffset": 0.5 },
    "poseId": "pose_crouch",
    "effectId": "effect_low_battery",
    "semanticTags": ["#今天好累", "#想靜靜"],
    "fillInText": "把分身藏在這裡，是因為此刻覺得需要充個電",
    "isHiddenMode": true,
    "approved": true,
    "createdAt": "Timestamp"
  }

  // posts/{postId}/reactions/{reactionId}
  {
    "senderUid": "uid_456",
    "itemType": "bubble_tea",
    "createdAt": "Timestamp"
  }
  ```

### 選配 AI 服務
* **輕量級語意轉譯：** 串接 `Gemini Flash API`，將使用者點選的 `[地點 + 動作 + 標籤]` 轉譯為自然短句選項，並同步執行不當內容安全過濾。

---

## 開發與部署注意事項（Deployment Checklist）

1. **強制 HTTPS 連線：** 行動瀏覽器（Chrome / Safari）嚴格限制僅能在 `https://` 環境下存取相機、GPS 與陀螺儀。建議部署於 **Vercel**、**Netlify** 或 **GitHub Pages** 以取得免費 SSL 憑證。
2. **iOS Safari 感測器權限規範：** iOS 13+ 規定 `DeviceOrientationEvent.requestPermission()` 必須由**使用者真實點擊按鈕事件（Click Handler）**觸發，不可在頁面載入時自動執行。
3. **戶外省電與熱管理：** 當使用者切換至「探索地圖視角」或開啟「表達工作台 Modal」時，務必呼叫 `mediaStream.getTracks().forEach(track => track.stop())` 釋放相機資源，避免手機過熱耗電。
4. **隱私與內容安全：** 相機影像僅在本地端渲染，絕不上傳雲端；所有發佈內容皆需經過地理圍籬檢核與關鍵字過濾。

---

## 建議目錄結構

```text
space-whisper-web/
├── public/
│   └── assets/
│       ├── avatars/          # 化身部件 SVG / PNG
│       ├── poses/            # 情緒動作序列幀 WebP
│       ├── effects/          # 氣場特效 Lottie / WebP
│       ├── reactions/        # 共鳴道具圖示
│       └── map/              # 場域抽象底圖
├── src/
│   ├── components/
│   │   ├── ARCameraView.jsx      # WebAR 相機與陀螺儀座標投影
│   │   ├── ExploreMapView.jsx    # 抽象地圖與聚合圖釘
│   │   ├── ExpressWizard.jsx     # 低語義三步驟表達工作台
│   │   ├── AvatarRenderer.jsx    # 組合式化身圖層渲染器
│   │   └── ReactionSheet.jsx     # 化身詳情與非語言道具回饋
│   ├── hooks/
│   │   ├── useDeviceOrientation.js # 跨平台羅盤與俯仰角封裝（含 iOS 權限請求）
│   │   └── useGeolocation.js       # GPS 定位與地理圍籬檢核
│   ├── services/
│   │   ├── firebase.js           # Auth 與 Firestore 讀寫封裝
│   │   └── semanticHelper.js     # 語意積木與選配 AI 短句生成
│   └── App.jsx
├── package.json
└── README.md
```