/**
 * 地理圍欄與定位精度設定（請填入真實校園座標）
 *
 * 座標格式：WGS84 (lat, lng)
 * radius 單位：公尺
 *
 * 建議加入：宿舍區、廁所/盥洗區、馬路車道、機房/管制區等敏感或不適合放置微語的區域。
 * 可用 Google Maps 對地點按右鍵取得座標。
 */
window.SPACEWHISPER_GEOFENCE_CONFIG = {
  // 定位精度門檻（公尺）
  publishAccuracyLimitM: 80,  // 超過此值：禁止發布（精度不足）
  publishAccuracyWarnM: 40,   // 超過此值：提醒但允許發布

  // 敏感區域圍欄（真實座標請自行填入）
  blocks: [
    // { lat: 22.984100, lng: 120.207300, radius: 80, label: '宿舍區' },
    // { lat: 22.983500, lng: 120.206000, radius: 30, label: '廁所/盥洗區' },
    // { lat: 22.984800, lng: 120.205500, radius: 25, label: '馬路/車道' },
  ]
};
