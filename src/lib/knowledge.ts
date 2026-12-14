import departmentsData from "@/data/departments.json";
import type { College, Department } from "@/lib/types";
import { ZONES } from "@/data/world";

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<string, (typeof ZONES)[number]>;

export const COLLEGES = departmentsData.colleges as College[];

export const ALL_DEPARTMENTS: Array<Department & { collegeId: string; collegeName: string }> =
  COLLEGES.flatMap((college) =>
    college.departments.map((department) => ({
      ...department,
      collegeId: college.id,
      collegeName: college.name,
    })),
  );

export const DEPARTMENT_BY_ID = Object.fromEntries(
  ALL_DEPARTMENTS.map((department) => [department.id, department]),
);

const KEYWORD_MAP: Array<{ keywords: string[]; ids: string[] }> = [
  { keywords: ["資工", "程式", "軟體", "ai", "人工智慧", "app", "遊戲開發", "coding"], ids: ["csie", "ilt", "ee"] },
  { keywords: ["數位學習", "edtech", "學習設計", "互動", "ux", "使用者"], ids: ["ilt", "csie", "visual"] },
  { keywords: ["電機", "電子", "晶片", "半導體", "通訊", "embedded"], ids: ["ee", "material", "csie"] },
  { keywords: ["材料", "奈米", "製程"], ids: ["material", "ee", "green-energy"] },
  { keywords: ["數學", "統計", "數據", "資料", "精算", "演算法"], ids: ["math", "csie", "bm"] },
  { keywords: ["教育", "老師", "教師", "教學", "課程"], ids: ["edu", "ece", "cg"] },
  { keywords: ["特教", "特殊教育", "身心障礙", "輔具", "融合"], ids: ["sped", "cg", "edu"] },
  { keywords: ["幼教", "幼兒", "小孩", "教保", "繪本"], ids: ["ece", "sped", "edu"] },
  { keywords: ["體育", "運動", "教練", "球", "龍舟"], ids: ["pe", "ecosci", "cg"] },
  { keywords: ["諮商", "輔導", "心理", "陪伴", "傾聽", "助人"], ids: ["cg", "sped", "edu"] },
  { keywords: ["文學", "寫作", "中文", "華語", "詩", "編輯", "文案"], ids: ["chinese", "cnr", "english"] },
  { keywords: ["英文", "英語", "語言", "翻譯", "外交", "國際"], ids: ["english", "chinese", "bm"] },
  { keywords: ["文化", "歷史", "地方", "觀光", "策展", "文物", "田野"], ids: ["cnr", "chinese", "visual"] },
  { keywords: ["管理", "行銷", "創業", "財務", "商管", "企管", "pm"], ids: ["bm", "pam", "math"] },
  { keywords: ["公共", "政策", "公務", "行政", "政府", "政治"], ids: ["pam", "bm", "cnr"] },
  { keywords: ["生態", "環境", "濕地", "保育", "鳥", "永續", "自然"], ids: ["ecosci", "green-energy", "biotech"] },
  { keywords: ["生物", "生技", "醫療", "基因", "實驗", "細胞"], ids: ["biotech", "ecosci", "material"] },
  { keywords: ["綠能", "太陽能", "能源", "淨零", "碳", "氣候"], ids: ["green-energy", "ecosci", "material"] },
  { keywords: ["音樂", "樂器", "演奏", "琴", "樂團"], ids: ["music", "drama", "visual"] },
  { keywords: ["設計", "畫畫", "藝術", "視覺", "插畫", "攝影", "美感"], ids: ["visual", "music", "ilt"] },
  { keywords: ["戲劇", "表演", "劇場", "演員", "編導", "舞台"], ids: ["drama", "music", "visual"] },
  { keywords: ["備審", "面試", "學習歷程", "書審", "自傳"], ids: ["ilt", "csie", "cnr"] },
  { keywords: ["宿舍", "生活", "社團", "美食", "五妃", "操場"], ids: ["pe", "bm", "ecosci"] },
];

const GENERAL_SUGGESTIONS = ["ilt", "csie", "visual"];

export interface AdvisorAnswer {
  reply: string;
  recommended: string[];
  source: "gemini" | "knowledge-base";
}

export function matchDepartmentIds(message: string): string[] {
  const normalized = message.toLowerCase();
  const scored = new Map<string, number>();

  KEYWORD_MAP.forEach(({ keywords, ids }) => {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      ids.forEach((id, index) => {
        scored.set(id, (scored.get(id) ?? 0) + 3 - index);
      });
    }
  });

  return [...scored.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);
}

function formatDepartmentLine(id: string) {
  const department = DEPARTMENT_BY_ID[id];
  if (!department) return "";
  return `・${department.collegeName}／${department.name}：${department.summary}`;
}

export function answerWithKnowledgeBase(message: string): AdvisorAnswer {
  const normalized = message.toLowerCase();
  const recommended = matchDepartmentIds(message);

  if (normalized.includes("獎學金") || normalized.includes("學費") || normalized.includes("補助")) {
    return {
      reply:
        "南大設有新生入學獎學金、書卷獎、弱勢助學與多項系所專屬獎助。建議先把「學系」和「獎學金」一起放進升學背包，並在申請前查看當年度招生簡章，因為名額與申請資格每年可能調整。你也可以告訴我你的身分別或成績表現，我再幫你整理關注重點。",
      recommended: ["edu", "bm", "csie"],
      source: "knowledge-base",
    };
  }

  if (normalized.includes("備審") || normalized.includes("面試") || normalized.includes("學習歷程")) {
    return {
      reply:
        "備審不是把所有成果塞進去，而是說清楚「你為什麼在意 → 你做了什麼 → 你學到什麼」。建議用 3 個主軸串連學習歷程，每個主軸放 1 個具體作品或經驗，最後連回想讀的學系。面試時，練習用 60 秒介紹自己，並準備一個「我遇到困難後怎麼解決」的故事。想更精準，我可以依你的目標學系給你準備方向。",
      recommended: recommended.length ? recommended : GENERAL_SUGGESTIONS,
      source: "knowledge-base",
    };
  }

  if (normalized.includes("怎麼去") || normalized.includes("地圖") || normalized.includes("系館") || normalized.includes("傳送")) {
    return {
      reply:
        "打開右側小地圖就能快速傳送到六大分區；靠近系館門口的 NPC 按 E 可以詢問課程與出路。教育學院在紅樓中央廣場、人文與管理學院在府城人文小鎮、理工學院在智慧科技園區、環生學院在生態綠能秘境、藝術學院在藝術展演特區。想找特定學系，也可以直接告訴我系名。",
      recommended: ["ilt", "cnr", "visual"],
      source: "knowledge-base",
    };
  }

  if (normalized.includes("宿舍") || normalized.includes("社團") || normalized.includes("美食") || normalized.includes("生活")) {
    return {
      reply:
        "南大生活圈很有「剛剛好」的節奏：校內有社團博覽會、球類與龍舟等特色運動，走出校門就是五妃街與府城美食。宿舍區在活力生活聚落，島上的個人小屋可以自由布置。建議你安排一天走完紅樓廣場、圖書館、中山館與五妃街，會很快認識南大的日常。",
      recommended: ["pe", "bm", "ecosci"],
      source: "knowledge-base",
    };
  }

  if (recommended.length) {
    const names = recommended
      .map((id) => DEPARTMENT_BY_ID[id])
      .filter(Boolean)
      .map((department) => department.name)
      .join("、");

    return {
      reply: `聽起來你很適合從「${names}」開始探索！\n\n${recommended
        .map(formatDepartmentLine)
        .join("\n\n")}\n\n小提醒：興趣只是起點，建議再比較各系的必修課、專題與實習資源。我可以幫你整理其中一個學系的三年學習地圖，或直接帶你傳送到系館。`,
      recommended,
      source: "knowledge-base",
    };
  }

  return {
    reply:
      "嗨，我是你的南大島 AI 學長姐 🌊\n\n我可以幫你：\n・依興趣推薦 3 個南大科系\n・比較課程、出路與備審準備方向\n・介紹六大學院與校園生活\n・告訴你系館和地標怎麼走\n\n先告訴我一件小事就好：你平常最享受做什麼？例如寫程式、畫畫、和人聊天、做實驗、打球，或觀察自然。",
    recommended: GENERAL_SUGGESTIONS,
    source: "knowledge-base",
  };
}

export function buildGeminiSystemPrompt() {
  const departmentLines = ALL_DEPARTMENTS.map(
    (department) =>
      `- id:${department.id} | ${department.collegeName} / ${department.name} | ${department.degree} | 特色:${department.tags.join("、")} | 出路:${department.careers.join("、")} | ${department.summary}`,
  ).join("\n");

  return `你是「南大島」的 AI 智慧學長姐，服務國立臺南大學（NUTN）的準新生與高中生。
語氣溫暖、真誠、像可靠的學長姐，使用繁體中文，回覆控制在 220 字以內，不要使用簡體字。
你可以依使用者興趣推薦最多 3 個學系，並說明原因。不要捏造不存在的系所、獎學金金額或錄取標準。
若問題涉及最新招生名額、日期或錄取分數，提醒使用者以當年度官方招生簡章為準。
使用者問到地圖或位置時，提到島上的六個分區與快速傳送功能。

南大 6 大學院、21 系、1 個學位學程資料：
${departmentLines}

回覆最後可用「推薦：系名、系名」標示推薦學系。`;
}
