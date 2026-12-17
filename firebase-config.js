/**
 * Firebase 設定（SpaceWhisper）
 *
 * 綁定步驟（Firebase Console）：
 * 1. 進入專案：https://console.firebase.google.com/project/project-2976169341571069992/overview
 * 2. 左上齒輪「專案設定」>「一般」> 往下到「你的應用程式」
 *    - 若沒有 Web 應用程式，點「</> 網頁」新增一個（名稱可填 SpaceWhisper）
 *    - 會看到 firebaseConfig，將值填到下方
 * 3. 左側「Build / 建構」> Authentication >「登入方式」> 啟用「匿名」
 * 4. 左側「Build / 建構」> Firestore Database > 建立資料庫（可先選測試/正式，建議正式+規則）
 * 5. 將 firestore.rules 內容貼到 Firestore 規則頁面並發布
 * 6. 重新部署網站（或本機重新整理）
 *
 * 注意：apiKey 等設定是前端公開設定（正常），真正安全靠 Firestore Rules 控制。
 */
window.SPACEWHISPER_FIREBASE_CONFIG = {
  // apiKey: "PASTE_HERE",
  // authDomain: "project-2976169341571069992.firebaseapp.com",
  // projectId: "project-2976169341571069992",
  // storageBucket: "project-2976169341571069992.firebasestorage.app",
  // messagingSenderId: "PASTE_HERE",
  // appId: "PASTE_HERE"
};
