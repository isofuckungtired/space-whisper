import type { Landmark, WorldZone } from "@/lib/types";

export const ZONES: WorldZone[] = [
  {
    id: "zone1",
    name: "紅樓中央廣場",
    shortName: "紅樓廣場",
    subtitle: "故事的起點",
    realWorld: "正門 · 紅樓 · 誠正大樓 · 圖書館",
    description:
      "從南大正門踏上紅磚道，紅樓的拱窗與鐘聲是每位南大人的共同記憶。這裡是全島的交通樞紐，也是新生最先遇見南大的地方。",
    color: "#F2785C",
    position: [0, 0],
    size: 10,
    icon: "🏛️",
    colleges: ["education"],
  },
  {
    id: "zone2",
    name: "府城人文小鎮",
    shortName: "人文小鎮",
    subtitle: "文字與巷弄的氣味",
    realWorld: "思誠樓 · 文萃樓 · 文薈樓 · 柏楊文物館",
    description:
      "紅瓦、老樹與書頁的香氣交織成一座人文小鎮。走進巷弄，你會遇見正在讀詩的人、準備華語教學試教的人，以及為地方說故事的人。",
    color: "#D5A23C",
    position: [-13, -1],
    size: 8,
    icon: "🏮",
    colleges: ["humanities", "management"],
  },
  {
    id: "zone3",
    name: "智慧科技園區",
    shortName: "科技園區",
    subtitle: "把想像力編譯成現實",
    realWorld: "格致樓 · 理工實驗室 · 榮譽校區意象",
    description:
      "玻璃帷幕映著南科的日光，實驗室裡終年亮著燈。從 AI、晶片到數位學習，這裡的人相信：只要找出問題，就一定有更好的解法。",
    color: "#4F8DDF",
    position: [13, -1],
    size: 8,
    icon: "⚙️",
    colleges: ["science"],
  },
  {
    id: "zone4",
    name: "生態綠能秘境",
    shortName: "生態秘境",
    subtitle: "和萬物一起呼吸",
    realWorld: "校園綠地 · 七股濕地生態縮影",
    description:
      "風車緩緩轉動，水筆仔在岸邊排成一片綠。這裡收藏了南大與七股濕地的生態縮影，也藏著一座會發電的溫室。",
    color: "#4FA477",
    position: [-7, -13],
    size: 7,
    icon: "🦩",
    colleges: ["ecology"],
  },
  {
    id: "zone5",
    name: "藝術展演特區",
    shortName: "藝術特區",
    subtitle: "讓島嶼開始發光",
    realWorld: "雅音樓 · 美術館 · 藝術特區",
    description:
      "露天舞台的燈亮起時，整座島都成了觀眾席。彩排的樂聲、畫布上的顏料與劇場裡的呼吸聲，在這裡交織成南大最自由的表情。",
    color: "#9B72DE",
    position: [7, -13],
    size: 7,
    icon: "🎭",
    colleges: ["arts"],
  },
  {
    id: "zone6",
    name: "活力生活與宿舍區",
    shortName: "生活聚落",
    subtitle: "下課之後，故事才開始",
    realWorld: "操場 · 中山館 · 學生活動中心 · 五妃街",
    description:
      "球場上的歡呼、社團博覽會的攤位與五妃街的宵夜香氣，組成南大最熱鬧的日常。回到個人小屋，也可以布置一間屬於你的島上房間。",
    color: "#E5914B",
    position: [0, 13],
    size: 8,
    icon: "🏀",
    colleges: [],
  },
  {
    id: "zone7",
    name: "榮譽校區",
    shortName: "榮譽校區",
    subtitle: "跨校區探索新舞台",
    realWorld: "榮譽校區（導覽延伸區）",
    description:
      "透過傳送門來到榮譽校區導覽區，感受南大不同校區的學習氛圍與空間特色。這裡作為探索延伸點，讓你把府城校區與榮譽校區串成一趟完整旅程。",
    color: "#3FA7A0",
    position: [34, 0],
    size: 8,
    icon: "🌀",
    colleges: [],
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((zone) => [zone.id, zone])) as Record<
  WorldZone["id"],
  WorldZone
>;

export const LANDMARKS: Landmark[] = [
  {
    id: "red-building",
    zone: "zone1",
    name: "紅樓",
    english: "The Red Building",
    position: [-3.95, 4.7],
    color: "#B85A45",
    icon: "🏛️",
    description:
      "紅磚拱廊與白色飾帶構成南大最具代表性的天際線。紅樓見證了校園從師範學校到綜合大學的轉變，也是新生拍照打卡的第一站。",
    funFact: "午後陽光斜斜照進拱廊時，紅磚會呈現溫暖的橘紅色，是校園攝影的隱藏時段。",
  },
  {
    id: "boyang-museum",
    zone: "zone2",
    name: "柏楊文物館",
    english: "Bo Yang Museum",
    position: [-15.6, -3.1],
    color: "#C28A2C",
    icon: "📜",
    description:
      "典藏作家柏楊的手稿、文物與史料。館舍隱身在人文小鎮的綠意之中，是理解台灣文學與人權歷史的重要窗口。",
    funFact: "館內不定期推出文學策展，適合搭配人文學院的田野調查課程一起參觀。",
  },
  {
    id: "gedi-building",
    zone: "zone3",
    name: "格致樓",
    english: "Ge Zhi Building",
    position: [15.7, -3.3],
    color: "#3979CA",
    icon: "🔬",
    description:
      "理工學院的教學與實驗基地。走廊上常能遇見趕往專題討論的同學，地下室與實驗室裡則藏著各種正在孵化的作品。",
    funFact: "格致樓的命名取自「格物致知」，鼓勵學生從實驗與觀察中理解世界。",
  },
  {
    id: "wetland",
    zone: "zone4",
    name: "黑面琵鷺觀察點",
    english: "Spoonbill Lookout",
    position: [-9.4, -16.2],
    color: "#338A5E",
    icon: "🦩",
    description:
      "以南大長期投入的七股濕地生態為靈感打造的觀察點。透過望遠鏡，可以看見水鳥、招潮蟹與紅樹林組成的微型生態系。",
    funFact: "黑面琵鷺是全球瀕危鳥類，每年秋冬造訪台南沿海，是南大環生學院重要的研究與保育對象。",
  },
  {
    id: "yayin-hall",
    zone: "zone5",
    name: "雅音樓",
    english: "Yayin Concert Hall",
    position: [10.3, -15.9],
    color: "#8158C7",
    icon: "🎼",
    description:
      "南大音樂與表演藝術的重要舞台。從期末成果發表到跨域劇場製作，雅音樓的燈光總能讓練習多時的成果被好好看見。",
    funFact: "據說在演出前輕輕摸一下舞台左側的木頭，是某些表演者的幸運儀式。",
  },
  {
    id: "zhongshan-hall",
    zone: "zone6",
    name: "中山館與田徑場",
    english: "Zhongshan Hall & Track",
    position: [3.0, 18.4],
    color: "#D47B35",
    icon: "🏅",
    description:
      "南大人的熱血集散地。體育課、系際球賽、社團活動與龍舟隊練習都在此交會，場邊的加油聲是島上最真實的背景音。",
    funFact: "南大龍舟隊是校園特色運動代表之一，每年端午前後總能在水域看見他們練習的身影。",
  },
  {
    id: "library",
    zone: "zone1",
    name: "圖書館",
    english: "NUTN Library",
    position: [3.9, 4.2],
    color: "#4E8C7A",
    icon: "📚",
    description:
      "南大圖書館是校園裡最安靜也最有力量的地方。從期中考衝刺到專題資料蒐集，很多靈感都在這裡慢慢成形。",
    funFact: "找一個靠窗的位置坐下來，你會發現南大的午後其實很適合想像未來。",
  },
  {
    id: "wenhui",
    zone: "zone2",
    name: "文薈樓",
    english: "Wenhui Building",
    position: [-18.2, -0.8],
    color: "#C7923A",
    icon: "🏫",
    description:
      "文薈樓承載人文與語文相關課程的日常。走廊上的討論聲、朗讀聲與課堂報告，是人文小鎮最有溫度的背景音。",
    funFact: "在人文學院附近散步，很容易遇到正在練習教案或分享故事的同學。",
  },
  {
    id: "chengzheng",
    zone: "zone1",
    name: "誠正大樓",
    english: "Chengzheng Building",
    position: [-6.8, -1.8],
    color: "#8B6A55",
    icon: "🏢",
    description:
      "誠正大樓是校園行政與教學活動的重要據點之一。每天都有許多新鮮人從這裡開始認識南大。",
    funFact: "辦事情、找教室、問路，很多南大人的日常都跟誠正大樓有關。",
  },
  {
    id: "main-gate",
    zone: "zone6",
    name: "南大校門",
    english: "NUTN Main Gate",
    position: [0, 10.8],
    color: "#2F7D5C",
    icon: "⛩️",
    description:
      "踏進校門的那一刻，就是探索南大島的開始。從這裡往前走，六大學院與校園風景都在等你。",
    funFact: "很多人第一次認識南大，就是從這個校門前的照片開始。",
  },
  {
    id: "dorm-area",
    zone: "zone6",
    name: "學生宿舍區",
    english: "Dorm Area",
    position: [-5.2, 19.2],
    color: "#D98B52",
    icon: "🛏️",
    description:
      "宿舍區是南大生活感最濃的地方。下課後的聊天、宵夜與社團約定，很多都從這裡出發。",
    funFact: "導覽路線建議：校門 → 宿舍區 → 操場 → 紅樓，感受最日常的南大生活。",
  },
  {
    id: "track-field",
    zone: "zone6",
    name: "操場跑道",
    english: "Track Field",
    position: [-2.8, 14.8],
    color: "#6BAE6A",
    icon: "🏃",
    description:
      "操場跑道是體育課、社團練習與傍晚散步的熱門地點。繞一圈，就能感受到校園的活力。",
    funFact: "傍晚時分的操場最有人氣，是認識南大日常節奏的好地方。",
  },
  {
    id: "sicheng-hall",
    zone: "zone2",
    name: "思誠樓周邊",
    english: "Sicheng Area",
    position: [-11.2, -2.6],
    color: "#C88A3D",
    icon: "🧭",
    description:
      "思誠樓周邊連結人文學院的學習與生活動線，是府城校區散步導覽的必經路段。",
    funFact: "導覽路線建議：紅樓 → 誠正大樓 → 思誠樓 → 文薈樓 → 柏楊文物館。",
  },
  {
    id: "honor-gate",
    zone: "zone7",
    name: "榮譽校區導覽站",
    english: "Rongyu Campus Stop",
    position: [34.0, 2.8],
    color: "#3FA7A0",
    icon: "🌀",
    description:
      "這裡是榮譽校區探索的起點。透過傳送門往返府城校區，串起南大雙校區的導覽旅程。",
    funFact: "想回府城校區？走到傳送門按 E 就能立即返回。",
  },
];

export const LANDMARK_BY_ID = Object.fromEntries(
  LANDMARKS.map((landmark) => [landmark.id, landmark]),
) as Record<string, Landmark>;

export const FAST_TRAVEL_POSITIONS: Record<WorldZone["id"], [number, number]> = {
  zone1: [0, 7.2],
  zone2: [-12.2, 3.2],
  zone3: [12.2, 3.2],
  zone4: [-6.4, -9.4],
  zone5: [6.4, -9.4],
  zone6: [0, 11.3],
  zone7: [34, 4.5],
};

export const NPC_POSITIONS: Record<string, [number, number]> = {
  education: [2.45, 4.65],
  humanities: [-14.8, 2.05],
  management: [-11.2, 2.05],
  science: [14.9, 2.05],
  ecology: [-8.4, -11.3],
  arts: [8.4, -11.3],
};

export interface SceneCollider {
  x: number;
  z: number;
  r: number;
}

/** Circular footprints keep movement lightweight while matching the low-poly buildings. */
export const SCENE_COLLIDERS: SceneCollider[] = [
  { x: -3.8, z: 2.0, r: 2.25 },
  { x: 3.9, z: 1.7, r: 1.95 },
  { x: -15.2, z: -0.6, r: 2.0 },
  { x: -10.8, z: -0.6, r: 1.9 },
  { x: 13.8, z: -1.0, r: 2.3 },
  { x: -7.3, z: -14.0, r: 2.15 },
  { x: -10.0, z: -13.0, r: 0.8 },
  { x: 8.0, z: -14.0, r: 2.1 },
  { x: 4.8, z: -14.2, r: 1.5 },
  { x: -5.0, z: 17.0, r: 1.9 },
  { x: 5.0, z: 17.0, r: 1.9 },
  { x: 6.8, z: 1.2, r: 1.5 },
  { x: -19.2, z: -0.8, r: 1.7 },
  { x: -7.5, z: -1.8, r: 1.6 },
  { x: 0, z: 9.2, r: 0.9 },
];

export function getZoneAt(x: number, z: number): WorldZone["id"] {
  let nearest = ZONES[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const zone of ZONES) {
    const distance = Math.hypot(x - zone.position[0], z - zone.position[1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = zone;
    }
  }
  return nearest.id;
}

export function isBlocked(x: number, z: number, radius = 0.34) {
  return SCENE_COLLIDERS.some(
    (collider) => Math.hypot(x - collider.x, z - collider.z) < collider.r + radius,
  );
}

export const QUICK_CHATS = [
  "我要成為南大人！",
  "請問系館怎麼走？",
  "這裡的夕陽好漂亮 🌅",
  "有人在圖書館嗎？",
  "一起解學院試煉？",
  "新生報到！🙋",
];

export const SEED_WISHES = [
  {
    id: "wish-1",
    name: "小島新生",
    tag: "準大一新生" as const,
    message: "希望明年能真的走進紅樓！想讀數位學習科技，也好想加入龍舟隊。",
    createdAt: "2026-12-09T09:20:00.000Z",
    likes: 24,
  },
  {
    id: "wish-2",
    name: "芒果冰半糖",
    tag: "南大在校生" as const,
    message: "給正在準備備審的學弟妹：把真實的你放進作品裡，比完美更重要。",
    createdAt: "2026-12-10T14:05:00.000Z",
    likes: 41,
  },
  {
    id: "wish-3",
    name: "府城夜風",
    tag: "高中生探險家" as const,
    message: "今天在島上收集到第六枚印章，最喜歡生態秘境。希望未來能研究黑面琵鷺！",
    createdAt: "2026-12-11T17:42:00.000Z",
    likes: 18,
  },
];




export interface Portal {
  id: string;
  name: string;
  emoji: string;
  position: [number, number];
  target: [number, number];
  targetZone: WorldZone["id"];
  description: string;
}

export const PORTALS: Portal[] = [
  {
    id: "to-rongyu",
    name: "前往榮譽校區",
    emoji: "🌀",
    position: [20.5, 6.5],
    target: [34, 4.8],
    targetZone: "zone7",
    description: "傳送到榮譽校區導覽區",
  },
  {
    id: "to-fucheng",
    name: "返回府城校區",
    emoji: "⛩️",
    position: [31.5, 4.8],
    target: [18.8, 6.2],
    targetZone: "zone3",
    description: "傳送回府城校區",
  },
];
export interface Collectible {
  id: string;
  name: string;
  emoji: string;
  position: [number, number];
  zone: WorldZone["id"];
  description: string;
}

export const COLLECTIBLES: Collectible[] = [
  { id: "bell-sticker", name: "紅樓銅鐘貼紙", emoji: "🔔", position: [2.8, -1.2], zone: "zone1", description: "紅樓鐘聲的紀念貼紙，代表南大人的共同記憶。" },
  { id: "library-bookmark", name: "圖書館書籤", emoji: "🔖", position: [-4.5, 5.8], zone: "zone1", description: "在圖書館借到一本好書時順手拿到的書籤。" },
  { id: "confucius-charm", name: "孔廟祈福小籤", emoji: "🎐", position: [-8.2, -8.8], zone: "zone1", description: "來自府城孔廟的祈福小籤，祝你考運順利。" },
  { id: "humanities-postcard", name: "人文小鎮明信片", emoji: "💌", position: [-15.5, -1.5], zone: "zone2", description: "一張寫著『在府城慢慢讀書』的明信片。" },
  { id: "lab-goggles", name: "實驗室護目鏡", emoji: "🥽", position: [15.2, -1.8], zone: "zone3", description: "進實驗室前的必備裝備，安全第一！" },
  { id: "eco-leaf", name: "綠能小葉子", emoji: "🍃", position: [-13.5, 13.2], zone: "zone4", description: "生態秘境裡飄下來的一片幸運葉。" },
  { id: "art-ticket", name: "藝術展票根", emoji: "🎫", position: [13.8, 13.5], zone: "zone5", description: "一場在雅音樓看完展的票根。" },
  { id: "sports-whistle", name: "球場哨子", emoji: "📣", position: [-1.5, -15.5], zone: "zone6", description: "操場邊撿到的哨子，彷彿聽見加油聲。" },
  { id: "gate-photo", name: "校門打卡照", emoji: "📸", position: [1.8, 10.2], zone: "zone6", description: "在南大校門前拍下的第一張打卡照。" },
  { id: "library-card", name: "借書證貼紙", emoji: "💳", position: [7.2, 4.8], zone: "zone1", description: "辦好借書證，代表你正式成為南大探險家。" },
  { id: "wenhui-pen", name: "文薈鋼筆", emoji: "🖋️", position: [-19.5, 2.6], zone: "zone2", description: "一支在文薈樓課堂上靈感爆發時的鋼筆。" },
  { id: "campus-bike", name: "校園單車鈴", emoji: "🚲", position: [18.5, 8.5], zone: "zone3", description: "叮鈴！騎著單車逛南大校園最舒服。" },
];
