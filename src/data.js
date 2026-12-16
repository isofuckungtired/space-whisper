// 國立臺南大學 南大島資料（依官方公開資訊整理）
// 學院/系所來源：https://www.nutn.edu.tw/teaching.html
// 校區分布來源：https://oga.nutn.edu.tw/mode02.asp?m=20220505150953029&t=list

export const CAMPUSES = {
  fucheng: {
    id: 'fucheng',
    name: '府城校區',
    short: '府城',
    address: '700301 臺南市中西區樹林街二段33號',
    description: '南大的主校區，位於臺南市中西區。紅樓、圖書館、文薈樓、雅音樓等教學與行政空間在此匯聚，是多數學院與行政單位的所在地。',
    theme: { ground: '#8FD9A8', grass: '#7BCF96', path: '#F4E6C8', water: '#8ED7E8' },
    spawn: { x: 0, z: 17 },
    bounds: { minX: -32, maxX: 32, minZ: -32, maxZ: 32 },
    gates: [
      { id: 'gate-n', name: '正門（樹林街二段）', x: 0, z: 27, dir: 'north', note: '北側主要出入口，鄰近警衛室與公車站。' },
      { id: 'gate-w', name: '西側門（慶中街）', x: -29, z: -2, dir: 'west', note: '西側出入口，可通慶中街方向。' },
      { id: 'gate-s', name: '後門（五妃街）', x: 4, z: -29, dir: 'south', note: '南側出入口，鄰近五妃街與停車場。' }
    ]
  },
  rongyu: {
    id: 'rongyu',
    name: '榮譽校區',
    short: '榮譽',
    address: '701 臺南市東區榮譽街67號',
    description: '位於臺南市東區榮譽街，鄰近鐵路。以 A–F 棟為主要教學研究空間，環境與生態、理工、管理與藝術等系所分布於此。',
    theme: { ground: '#9ADBA7', grass: '#86D19A', path: '#F5E8CC', water: '#8ED7E8' },
    spawn: { x: 0, z: 16 },
    bounds: { minX: -24, maxX: 24, minZ: -24, maxZ: 24 },
    gates: [
      { id: 'gate-r-main', name: '正門（榮譽街）', x: 0, z: 21, dir: 'south', note: '南側主要出入口，臨榮譽街。' },
      { id: 'gate-r-side', name: '側門', x: 20, z: 10, dir: 'east', note: '東南側側門。' }
    ]
  }
};

export const COLLEGES = [
  {
    id: 'edu', name: '教育學院', color: '#FF8A65', icon: '📚',
    slogan: '培育教育專業與研究人才',
    description: '教育學院涵蓋教育、特教、幼教、體育與諮商輔導等領域，兼具師資培育與專業研究，是南大深厚的教育傳統核心。',
    campus: 'fucheng',
    departments: [
      { id: 'edu-edu', name: '教育學系', building: '紅樓 A', campus: 'fucheng', tags: ['師資培育', '教育研究', '課程教學'], programs: ['學士班', '教育經營與管理碩士班', '教育數位評量與數據分析碩士班', '課程與教學碩士班', '教學科技碩士班', '教育行政碩士在職專班（夜間班）', '課程與教學教學碩士班（假日班）', '教育經營與管理博士班', '測驗統計博士班', '課程與教學博士班'], feature: '以教育理論、課程教學、教育行政與測驗評量為核心，培養教育實務與研究人才。' },
      { id: 'edu-sped', name: '特殊教育學系', building: '啟明苑 E', campus: 'fucheng', tags: ['特教', '融合教育', '身心障礙'], programs: ['學士班', '碩士班', '博士班'], feature: '專注特殊教育教學、評量與輔導，培育具備融合教育能力的特教專業師資與研究者。' },
      { id: 'edu-ece', name: '幼兒教育學系', building: '誠正大樓 B', campus: 'fucheng', tags: ['幼教', '兒童發展', '教保'], programs: ['學士班', '碩士班', '碩士在職專班'], feature: '聚焦幼兒學習與發展、教保專業與課程設計，培養幼兒教育與研究人才。' },
      { id: 'edu-pe', name: '體育學系', building: '文萃樓 G / 中山館 K', campus: 'fucheng', tags: ['體育', '運動科學', '健康'], programs: ['學士班', '碩士班', '碩士在職專班'], feature: '結合體育教學、運動訓練與運動科學，培養體育師資與運動專業人才。' },
      { id: 'edu-counsel', name: '諮商與輔導學系', building: '紅樓 A', campus: 'fucheng', tags: ['諮商', '心理輔導', '助人專業'], programs: ['學士班', '碩士班', '碩士在職專班'], feature: '培養諮商與輔導專業能力，關注心理健康、助人歷程與學校/社區輔導實務。' }
    ]
  },
  {
    id: 'humanities', name: '人文學院', color: '#7E8CE0', icon: '🖋️',
    slogan: '語文、文化與在地理解',
    description: '人文學院以語文與文化為核心，從臺灣文化、國語文到英語，培養人文素養、溝通能力與文化理解。',
    campus: 'fucheng',
    departments: [
      { id: 'hum-culture', name: '文化與自然資源學系', building: '文薈樓 J', campus: 'fucheng', tags: ['文化', '觀光', '自然資源'], programs: ['學士班', '文化觀光資源碩士班', '臺灣文化碩士班', '臺灣文化與觀光資源碩士班（113學年度起前兩班合併）', '臺灣文化碩士在職專班'], feature: '結合文化研究、觀光資源與自然環境，關注臺灣在地文化與永續發展。' },
      { id: 'hum-chinese', name: '國語文學系', building: '文薈樓 J', campus: 'fucheng', tags: ['國語文', '文學', '教學應用'], programs: ['學士班', '國語文教學與應用碩士班', '中國文學碩士在職專班'], feature: '深耕國語文學、文學研究與語文教學應用，培養語文專業與人文思辨能力。' },
      { id: 'hum-english', name: '英語學系', building: '文薈樓 J', campus: 'fucheng', tags: ['英語', '跨文化', '溝通'], programs: ['學士班'], feature: '培養英語語言能力與跨文化溝通素養，連結國際視野與專業應用。' }
    ]
  },
  {
    id: 'science', name: '理工學院', color: '#4DB6AC', icon: '🔬',
    slogan: '數理、資訊與工程實作',
    description: '理工學院涵蓋數學、資訊、電機、材料與數位學習科技等領域，強調理論與實作並進。',
    campus: 'fucheng',
    departments: [
      { id: 'sci-math', name: '應用數學系', building: '格致樓 C', campus: 'fucheng', tags: ['數學', '數據', '邏輯'], programs: ['學士班', '碩士班'], feature: '以數學理論與應用為基礎，培養邏輯推理、數據分析與問題解決能力。' },
      { id: 'sci-ilt', name: '數位學習科技學系', building: '思誠樓 F / 思源樓 M', campus: 'fucheng', tags: ['數位學習', '教育科技', '互動設計'], programs: ['學士班', '碩士班', '博士班'], feature: '結合教育與科技，發展數位學習、教學設計與互動科技應用。' },
      { id: 'sci-mse', name: '材料科學系', building: '格致樓 C', campus: 'fucheng', tags: ['材料', '奈米', '能源材料'], programs: ['學士班', '碩士班'], feature: '探索材料結構與性質，應用於能源、電子與先進材料開發。' },
      { id: 'sci-csie', name: '資訊工程學系', building: '榮譽校區 B棟 / 府城課程資源', campus: 'rongyu', tags: ['程式', 'AI', '軟體'], programs: ['學士班', '碩士班'], feature: '培養程式設計、演算法與系統開發能力，涵蓋軟體、AI 與資訊應用。' },
      { id: 'sci-ee', name: '電機工程學系', building: '榮譽校區 C棟', campus: 'rongyu', tags: ['電機', '電子', '通訊'], programs: ['學士班', '碩士班', '博士班'], feature: '涵蓋電子、通訊、控制與電力等領域，培養電機工程實務與研究能力。' },
      { id: 'sci-ime', name: '機電系統工程研究所', building: '榮譽校區 C棟', campus: 'rongyu', tags: ['機電整合', '系統工程'], programs: ['碩士班（111學年度停招）'], feature: '以機電整合與系統工程為方向（目前停招，仍為校區空間與學術脈絡的一部分）。', note: '111學年度停招' },
      { id: 'sci-smart', name: '智慧製造在職學位學程', building: '理工學院相關', campus: 'fucheng', tags: ['智慧製造', '在職進修'], programs: ['在職學位學程'], feature: '面向產業在職人士，結合工程與智慧製造應用。' }
    ]
  },
  {
    id: 'env', name: '環境與生態學院', color: '#66BB6A', icon: '🌿',
    slogan: '永續、生態與綠色科技',
    description: '環境與生態學院聚焦生態保育、環境資源、生物科技與綠色能源，回應永續與環境議題。',
    campus: 'rongyu',
    departments: [
      { id: 'env-eco', name: '生態暨環境資源學系', building: '榮譽校區 E棟', campus: 'rongyu', tags: ['生態', '環境資源', '永續'], programs: ['學士班', '碩士班'], feature: '關注生態系統、環境資源與保育，培養環境調查與永續實務能力。' },
      { id: 'env-bio', name: '生物科技學系', building: '榮譽校區 E棟', campus: 'rongyu', tags: ['生技', '生醫', '實驗'], programs: ['學士班', '碩士班'], feature: '結合生物科學與技術應用，培養生技實驗與研發能力。' },
      { id: 'env-energy', name: '綠色能源科技學系', building: '榮譽校區 C棟', campus: 'rongyu', tags: ['綠能', '永續能源', '科技'], programs: ['學士班', '碩士班'], feature: '聚焦再生能源與綠色科技，培養能源應用與永續工程能力。' },
      { id: 'env-edu', name: '環境教育碩士在職學位學程', building: '環境與生態學院相關', campus: 'rongyu', tags: ['環境教育', '在職進修'], programs: ['碩士在職學位學程（110學年度停招）'], feature: '培養環境教育推廣與實務能力（目前停招）。', note: '110學年度停招' }
    ]
  },
  {
    id: 'arts', name: '藝術學院', color: '#F06292', icon: '🎨',
    slogan: '創作、表演與設計',
    description: '藝術學院包含音樂、視覺藝術與設計、戲劇創作與應用，培養創作力與藝術實踐能力。',
    campus: 'fucheng',
    departments: [
      { id: 'art-music', name: '音樂學系', building: '雅音樓 D', campus: 'fucheng', tags: ['音樂', '演奏', '創作'], programs: ['學士班', '碩士班'], feature: '培養音樂演奏、教學與創作能力，包含演奏與音樂專業訓練。' },
      { id: 'art-vad', name: '視覺藝術與設計學系', building: '美術館 H', campus: 'fucheng', tags: ['視覺藝術', '設計', '創作'], programs: ['學士班', '碩士班'], feature: '結合視覺藝術與設計實務，培養創作、設計思考與視覺表達能力。' },
      { id: 'art-drama', name: '戲劇創作與應用學系', building: '榮譽校區 D棟', campus: 'rongyu', tags: ['戲劇', '表演', '應用劇場'], programs: ['學士班', '碩士班'], feature: '以戲劇創作、表演與應用為核心，連結劇場藝術與社會實踐。' }
    ]
  },
  {
    id: 'mgmt', name: '管理學院', color: '#FFB74D', icon: '📈',
    slogan: '管理、行政與組織經營',
    description: '管理學院培養行政管理、經營管理與科技管理能力，連結公共治理與企業實務。',
    campus: 'fucheng',
    departments: [
      { id: 'mgmt-pa', name: '行政管理學系', building: '文薈樓 J', campus: 'fucheng', tags: ['公共行政', '治理', '政策'], programs: ['學士班', '碩士班'], feature: '培養公共行政、組織管理與政策分析能力，關注政府與公共事務治理。' },
      { id: 'mgmt-bm', name: '經營與管理學系', building: '榮譽校區 B棟', campus: 'rongyu', tags: ['經營', '管理', '科技管理'], programs: ['學士班', '科技管理碩士班'], feature: '培養企業經營與管理能力，並結合科技管理與實務應用。' },
      { id: 'mgmt-emba', name: '高階管理碩士在職專班（EMBA）', building: '管理學院相關', campus: 'fucheng', tags: ['EMBA', '高階管理'], programs: ['在職專班'], feature: '面向高階管理人才，強化策略思維、領導與管理實務。' }
    ]
  }
];

// 府城校區建築/地標（座標依官方平面圖相對位置配置）
export const FUCHENG_PLACES = [
  // gates
  { id: 'f-gate-n', kind: 'gate', name: '正門 / 警衛室', x: 0, z: 27, w: 5.6, d: 2.4, h: 2.4, color: '#E6D2A8', icon: '🚪', desc: '府城校區正門（樹林街二段），校園北側主要出入口。', tags: ['入口', '樹林街'] },
  { id: 'f-gate-w', kind: 'gate', name: '西側門', x: -29, z: -2, w: 2.4, d: 4.8, h: 2.2, color: '#E6D2A8', icon: '🚪', desc: '慶中街側門，可由西側進出校園。', tags: ['入口', '慶中街'] },
  { id: 'f-gate-s', kind: 'gate', name: '後門（五妃街）', x: 4, z: -29, w: 4.8, d: 2.4, h: 2.2, color: '#E6D2A8', icon: '🚪', desc: '五妃街後門，鄰近南側宿舍與停車區。', tags: ['入口', '五妃街'] },

  // buildings
  { id: 'f-a', kind: 'building', name: '紅樓（A）', x: 0, z: 18.4, w: 7.2, d: 4.8, h: 4.4, color: '#D96C5A', icon: '🏛️', desc: '歷史建築紅樓，位於正門正前方。校內重要行政與教育學院系所空間。', tags: ['歷史建築', '行政'], units: ['1F 人事室/主計室/校史陳列室/師資培育中心/總務處', '2F 教育學院/教育學系/諮商與輔導學系'], collegeIds: ['edu'], deptIds: ['edu-edu', 'edu-counsel'] },
  { id: 'f-b', kind: 'building', name: '誠正大樓（B）', x: 0, z: 9.6, w: 10.4, d: 6.4, h: 8.4, color: '#E8A36A', icon: '🏢', desc: '校園核心大樓之一，包含圖書館、教務/學務/行政單位與幼兒教育學系等。', tags: ['圖書館', '行政核心'], units: ['圖書館（1-5樓）', '教務處/學務處/總務相關單位', '4F 幼兒教育學系', '國際會議廳'], collegeIds: ['edu'], deptIds: ['edu-ece'] },
  { id: 'f-d', kind: 'building', name: '雅音樓（D）', x: -10.4, z: 20.4, w: 6.4, d: 5.2, h: 5.2, color: '#F48FB1', icon: '🎵', desc: '位於正門左側（西北側），音樂學系與藝術學院所在地。', tags: ['藝術', '音樂'], units: ['音樂學系', '雅音樓音樂廳', '藝術學院'], collegeIds: ['arts'], deptIds: ['art-music'] },
  { id: 'f-c', kind: 'building', name: '格致樓（C）', x: -10.4, z: 10.4, w: 6.4, d: 5.2, h: 6.4, color: '#4DB6AC', icon: '🔬', desc: '理工學院相關空間，包含應用數學系、材料科學系與理工學院。', tags: ['理工'], units: ['1F 應用數學系', '2F 圖資處', '5F 材料科學系/理工學院'], collegeIds: ['science'], deptIds: ['sci-math', 'sci-mse'] },
  { id: 'f-e', kind: 'building', name: '啟明苑（E）', x: 11, z: 20.4, w: 6, d: 4.8, h: 4.8, color: '#9575CD', icon: '🤝', desc: '位於正門右側，特殊教育學系與特殊教育中心、輔導中心等單位所在。', tags: ['特教', '輔導'], units: ['1F 啟明苑演講廳/輔導中心', '2F 特殊教育中心/特殊教育學系/視障教育與重建中心'], collegeIds: ['edu'], deptIds: ['edu-sped'] },
  { id: 'f-f', kind: 'building', name: '思誠樓（F）', x: 11, z: 12.4, w: 5.6, d: 4.4, h: 4.8, color: '#4FC3F7', icon: '💻', desc: '數位學習科技學系使用空間之一。', tags: ['數位學習'], units: ['數位學習科技學系'], collegeIds: ['science'], deptIds: ['sci-ilt'] },
  { id: 'f-g', kind: 'building', name: '文萃樓（G）', x: 11, z: 4.4, w: 6, d: 4.4, h: 4.8, color: '#81C784', icon: '🏃', desc: '體育學系與高教深耕辦公室等相關空間。', tags: ['體育'], units: ['1F 高教深耕辦公室', '2F 體育學系'], collegeIds: ['edu'], deptIds: ['edu-pe'] },
  { id: 'f-h', kind: 'building', name: '美術館（H）', x: -10.4, z: 1.6, w: 6.8, d: 5.6, h: 4, color: '#F06292', icon: '🖼️', desc: '視覺藝術與設計學系所在地，鄰近操場。', tags: ['藝術', '設計'], units: ['視覺藝術與設計學系'], collegeIds: ['arts'], deptIds: ['art-vad'] },
  { id: 'f-j', kind: 'building', name: '文薈樓（J）', x: -20.4, z: 9.6, w: 8.4, d: 6, h: 8, color: '#7986CB', icon: '📖', desc: '人文與管理相關系所聚集地，靠近慶中街側門。', tags: ['人文', '管理'], units: ['1F 教務處進修推廣組', '4F 人文學院/英語學系/國語文學系', '5F 文化與自然資源學系/行政管理學系'], collegeIds: ['humanities', 'mgmt'], deptIds: ['hum-culture', 'hum-chinese', 'hum-english', 'mgmt-pa'] },
  { id: 'f-k', kind: 'building', name: '中山館（K）', x: 8.4, z: -3.6, w: 9.6, d: 6, h: 4.4, color: '#AED581', icon: '🏀', desc: '體育館與體育室所在，校內大型體育活動空間。', tags: ['體育館', '運動'], units: ['體育場館', '體育室'], collegeIds: ['edu'], deptIds: ['edu-pe'] },
  { id: 'f-l', kind: 'building', name: '學生活動中心（L）', x: 4, z: -11.6, w: 7.6, d: 5.2, h: 5.2, color: '#FFD54F', icon: '🎪', desc: '學生活動與社團空間，連結中山館與南側宿舍區。', tags: ['社團', '學生活動'], units: ['1F 學生會', '2F 課外活動指導組', '2-3F 社團辦公室'], collegeIds: [], deptIds: [] },
  { id: 'f-m', kind: 'building', name: '思源樓（M）', x: 3, z: -19.6, w: 6.4, d: 4.4, h: 4.4, color: '#4FC3F7', icon: '🧭', desc: '數位學習科技學系相關空間，位於活動中心南側。', tags: ['數位學習'], units: ['數位學習科技學系'], collegeIds: ['science'], deptIds: ['sci-ilt'] },

  // landmarks / outdoor
  { id: 'f-playground', kind: 'landmark', name: '操場', x: 15.6, z: 8, w: 9.6, d: 14, h: 0.2, color: '#D96B5A', icon: '🏟️', desc: '位於誠正大樓東側的大型操場。', tags: ['運動場地'], units: ['田徑場/操場'], collegeIds: [], deptIds: [] },
  { id: 'f-courts', kind: 'landmark', name: '球場區（網球/籃球/排球）', x: -21, z: 18.4, w: 9, d: 6.4, h: 0.2, color: '#7CC8F0', icon: '🎾', desc: '網球場位於東北角，籃排球場位於文薈樓東側一帶。', tags: ['運動場地'], units: ['網球場', '籃球場', '排球場'], collegeIds: [], deptIds: [] },
  { id: 'f-dorm-south', kind: 'landmark', name: '南側宿舍區', x: -9, z: -21, w: 14, d: 9, h: 3.6, color: '#B0BEC5', icon: '🏠', desc: '包含靜敬齋、淑慎樓、懷遠齋等宿舍空間（以及五妃街南側宿舍群）。', tags: ['宿舍'], units: ['靜敬齋/淑慎樓', '懷遠齋', '寰宇齋/益友齋/輔仁齋（五妃街南側）'], collegeIds: [], deptIds: [] },
  { id: 'f-art-area', kind: 'landmark', name: '南大柏楊文物館 / 藝術特區', x: -25, z: -23, w: 7, d: 5.2, h: 2.8, color: '#D7CCC8', icon: '🏺', desc: '位於校園西南角（慶中街與南門路口附近）的柏楊文物館與藝術特區。', tags: ['藝文', '文物館'], units: ['南大柏楊文物館(S)', '藝術特區(R)'], collegeIds: [], deptIds: [] },
  { id: 'f-lake', kind: 'landmark', name: '中軸景觀帶', x: 0, z: 14, w: 4.4, d: 3.6, h: 0.2, color: '#8ED7E8', icon: '🌳', desc: '紅樓前方的校園中軸景觀區，連接正門與校園核心。', tags: ['景觀'], units: ['中軸步道'], collegeIds: [], deptIds: [] }
];

// 榮譽校區建築（依官方平面圖相對位置配置）
export const RONGYU_PLACES = [
  { id: 'r-gate-main', kind: 'gate', name: '正門（榮譽街）', x: 0, z: 21, w: 5.6, d: 2.4, h: 2.4, color: '#E6D2A8', icon: '🚪', desc: '榮譽校區正門，位於南側榮譽街，設有警衛室。', tags: ['入口', '榮譽街'] },
  { id: 'r-gate-side', kind: 'gate', name: '側門', x: 19.6, z: 10, w: 2.4, d: 4, h: 2.2, color: '#E6D2A8', icon: '🚪', desc: '東南側側門。', tags: ['入口'] },

  { id: 'r-a', kind: 'building', name: 'A棟', x: -8.4, z: 12.4, w: 10.4, d: 5.2, h: 5.6, color: '#66BB6A', icon: '🌿', desc: '位於校區南側，環境與生態學院相關空間。', tags: ['環境生態'], units: ['A101 環境與生態學院'], collegeIds: ['env'], deptIds: [] },
  { id: 'r-e', kind: 'building', name: 'E棟', x: -16, z: 3, w: 5.2, d: 15, h: 5.6, color: '#7CB342', icon: '🧪', desc: '位於西側，鄰近鐵路，包含生態暨環境資源學系、生物科技學系等空間。', tags: ['環境生態', '生技'], units: ['E101 收發室與水電室', 'E107 生態暨環境資源學系', 'E302 生物科技學系'], collegeIds: ['env'], deptIds: ['env-eco', 'env-bio'] },
  { id: 'r-b', kind: 'building', name: 'B棟', x: -3, z: 2.4, w: 13.6, d: 6.4, h: 6, color: '#4DB6AC', icon: '🖥️', desc: '中庭後方大樓，包含經營與管理學系、資訊工程學系等。', tags: ['理工', '管理'], units: ['B101 科技管理研究所', 'B102 經營與管理學系', 'B107 資訊工程學系'], collegeIds: ['science', 'mgmt'], deptIds: ['sci-csie', 'mgmt-bm'] },
  { id: 'r-c', kind: 'building', name: 'C棟', x: -5, z: -8.4, w: 14.4, d: 5.6, h: 6, color: '#26A69A', icon: '⚡', desc: '北側大樓，包含綠色能源科技學系、機電系統工程研究所、電機工程學系等。', tags: ['理工', '綠能', '電機'], units: ['C101 綠色能源科技學系', 'C102 機電系統工程研究所', 'C104 電機工程學系'], collegeIds: ['science', 'env'], deptIds: ['env-energy', 'sci-ime', 'sci-ee'] },
  { id: 'r-f', kind: 'building', name: 'F棟', x: 11.6, z: -8.4, w: 6.4, d: 6.4, h: 5.6, color: '#80CBC4', icon: '🔧', desc: '位於東北角，與 C 棟相連，為理工相關實驗/研究空間。', tags: ['理工', '實驗室'], units: ['理工相關實驗與研究空間'], collegeIds: ['science'], deptIds: [] },
  { id: 'r-d', kind: 'building', name: 'D棟', x: 13.6, z: 4, w: 6.4, d: 8.4, h: 5.6, color: '#F06292', icon: '🎭', desc: '位於東側，戲劇創作與應用學系所在地。', tags: ['藝術', '戲劇'], units: ['D104 戲劇創作與應用學系'], collegeIds: ['arts'], deptIds: ['art-drama'] },
  { id: 'r-zhongxiao', kind: 'landmark', name: '忠孝堂（校區旁）', x: 20, z: 3, w: 4, d: 9, h: 3.2, color: '#D7CCC8', icon: '🏢', desc: '校區東側鄰近忠孝堂/榮民之家區域（校區外部地標）。', tags: ['周邊地標'], units: ['周邊地標'], collegeIds: [], deptIds: [] },
  { id: 'r-rail', kind: 'landmark', name: '鐵路側景觀帶', x: -21, z: 0, w: 2.4, d: 36, h: 0.4, color: '#AAB4B8', icon: '🚆', desc: '校區西側緊鄰鐵路線。', tags: ['周邊'], units: ['鐵路'], collegeIds: [], deptIds: [] },
  { id: 'r-yard', kind: 'landmark', name: '中庭廣場', x: -2, z: 8.4, w: 6.4, d: 4.4, h: 0.2, color: '#C9EBCB', icon: '🌳', desc: 'A棟與B棟之間的中庭廣場空間。', tags: ['景觀'], units: ['中庭廣場'], collegeIds: [], deptIds: [] }
];

export function getAllPlaces() {
  return [
    ...FUCHENG_PLACES.map(p => ({ ...p, campus: 'fucheng' })),
    ...RONGYU_PLACES.map(p => ({ ...p, campus: 'rongyu' }))
  ];
}

export function getDeptById(id) {
  for (const c of COLLEGES) {
    const d = c.departments.find(x => x.id === id);
    if (d) return { ...d, college: c };
  }
  return null;
}

export function getCollegeById(id) {
  return COLLEGES.find(c => c.id === id) || null;
}

export function getAllDepts() {
  return COLLEGES.flatMap(c => c.departments.map(d => ({ ...d, collegeId: c.id, collegeName: c.name, collegeColor: c.color })));
}

export const NPCS = {
  fucheng: [
    { id: 'npc-f1', name: '校園嚮導 小南', x: 0, z: 22, color: '#FF7A59', dialog: '歡迎來到府城校區！我是小南，可以幫你認識南大。', tip: '靠近建築按 E 查看系所與空間介紹，記得收集探索徽章！' },
    { id: 'npc-f2', name: '圖書館助理', x: -4, z: 10, color: '#4ECDC4', dialog: '誠正大樓有圖書館喔，學習、借書、討論都很方便。', tip: '府城校區聚集了教育、人文、藝術等多個學院。' },
    { id: 'npc-f3', name: '體育場小幫手', x: 8, z: -4, color: '#FFC857', dialog: '這附近有中山館和操場，運動休息的好地方。', tip: '體育學系的空間分布在文萃樓與中山館周邊。' }
  ],
  rongyu: [
    { id: 'npc-r1', name: '榮譽導覽員', x: 0, z: 20, color: '#7E8CE0', dialog: '這裡是榮譽校區！理工、環境、生態與戲劇相關系所多在這裡。', tip: 'A、B、C、D、E、F 棟各有不同學院與系所。' },
    { id: 'npc-r2', name: '實驗室學長', x: -6, z: 0, color: '#66BB6A', dialog: 'E 棟有生態與生物科技相關空間，動手做研究很有趣。', tip: '環境與生態學院主要在榮譽校區。' },
    { id: 'npc-r3', name: '資工小夥伴', x: -2, z: 4, color: '#4DB6AC', dialog: 'B 棟有經營管理與資訊工程系的空間喔。', tip: '資訊工程學系在榮譽校區 B 棟。' }
  ]
};
