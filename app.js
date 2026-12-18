/**
 * 空間微語 SpaceWhisper - Interactive Prototype
 * Vanilla JS, no build step.
 * Features: onboarding, map view, AR camera view (with graceful fallback),
 * express wizard, reactions, wardrobe & footprints. Data persisted in localStorage.
 */

/* ==================== DATA ==================== */
const POSES = [
  { id: 'crouch', label: '抱頭蹲防', emoji: '🫣', mood: '想把自己縮起來', color: '#B9C7E6' },
  { id: 'lie',    label: '蓋被躺平', emoji: '🫠', mood: '先躺一下再說',   color: '#CFC2DE' },
  { id: 'peek',   label: '牆角探頭', emoji: '👀', mood: '想靠近但有點害羞', color: '#DCEAE3' },
  { id: 'sign',   label: '舉牌求拍拍', emoji: '🪧', mood: '需要一點點鼓勵', color: '#F2E3C9' },
  { id: 'sit',    label: '席地發呆', emoji: '😶‍🌫️', mood: '腦袋放空中',   color: '#D8EAF2' },
  { id: 'swing',  label: '慢慢晃晃', emoji: '🌙', mood: '慢慢晃著也很好', color: '#E6DDEB' },
];

const EFFECTS = [
  { id: 'cloud',   label: '小烏雲',   emoji: '☁️', glow: 'radial-gradient(circle, #D8E3EC 0%, transparent 72%)' },
  { id: 'stars',   label: '小星星',   emoji: '✨', glow: 'radial-gradient(circle, #F6ECD3 0%, transparent 72%)' },
  { id: 'sweat',   label: '冒汗滴',   emoji: '💧', glow: 'radial-gradient(circle, #D8EAF2 0%, transparent 72%)' },
  { id: 'lowbat',  label: '低電量',   emoji: '🪫', glow: 'radial-gradient(circle, #F2E3D2 0%, transparent 72%)' },
  { id: 'question',label: '問號泡泡', emoji: '❔', glow: 'radial-gradient(circle, #E6DDEB 0%, transparent 72%)' },
  { id: 'zzz',     label: '想休息',   emoji: '💤', glow: 'radial-gradient(circle, #DEE6F2 0%, transparent 72%)' },
  { id: 'music',   label: '耳機中',   emoji: '🎧', glow: 'radial-gradient(circle, #DCEAE3 0%, transparent 72%)' },
  { id: 'none',    label: '不加氣場', emoji: '○',  glow: 'radial-gradient(circle, #E6ECE9 0%, transparent 72%)' },
];

const SEMANTIC_TAGS = [
  '#想靜靜', '#求陪伴', '#今天好累', '#需要充電',
  '#有點焦慮', '#放空中', '#想被理解', '#小小開心',
  '#不想說話', '#只想待著', '#今天撐住了', '#想找個角落'
];

const FILLIN_OPTIONS = [
  '需要充個電',
  '有點不知所措',
  '想安靜待一下',
  '今天有點撐不住',
  '其實想有人在附近',
  '腦袋轉不動了'
];

const REACTIONS = [
  { id: 'bubble_tea', label: '珍奶',  emoji: '🧋', msg: '遞了一杯珍珠奶茶' },
  { id: 'coffee',     label: '熱咖啡', emoji: '☕', msg: '遞了一杯熱咖啡' },
  { id: 'blanket',    label: '毛毯',  emoji: '🧣', msg: '輕輕披上了毛毯' },
  { id: 'pat',        label: '拍拍',  emoji: '🫶', msg: '給了一個拍拍' },
  { id: 'flag',       label: '加油',  emoji: '🚩', msg: '插了一面小旗幫你加油' },
  { id: 'flower',     label: '小花',  emoji: '🌼', msg: '放了一朵小花在旁邊' },
];

const HAIRS = [
  { id: 'hair_01', label: '短髮',   emoji: '🙂' },
  { id: 'hair_02', label: '瀏海',   emoji: '😊' },
  { id: 'hair_03', label: '丸子頭', emoji: '😌' },
  { id: 'hair_04', label: '毛帽',   emoji: '🧢' },
  { id: 'hair_05', label: '捲捲',   emoji: '🫠' },
];

const OUTFITS = [
  { id: 'hoodie',  label: '帽T',   color: '#AFCBBB' },
  { id: 'sweater', label: '毛衣',  color: '#E6D3B8' },
  { id: 'tee',     label: 'T恤',   color: '#C9D6EA' },
  { id: 'jacket',  label: '外套',  color: '#D7CFC6' },
  { id: 'dress',   label: '背心裙',color: '#DCC7D8' },
];

const ACCS = [
  { id: 'none',      label: '無',     emoji: '—' },
  { id: 'headphone', label: '耳機',   emoji: '🎧' },
  { id: 'glasses',   label: '眼鏡',   emoji: '👓' },
  { id: 'scarf',     label: '圍巾',   emoji: '🧣' },
  { id: 'bag',       label: '小包',   emoji: '🎒' },
];

const MAP_LOCATIONS = [
  { name: '圖書館角落', x: 195, y: 210 },
  { name: '草地樹下',   x: 330, y: 270 },
  { name: '湖畔長椅',   x: 730, y: 250 },
  { name: '小徑轉角',   x: 500, y: 430 },
  { name: '活動中心旁', x: 455, y: 585 },
  { name: '樹下長椅',   x: 790, y: 560 },
  { name: '草地邊',     x: 260, y: 420 },
];

function makeId() { return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }
function nowISO() { return new Date().toISOString(); }
function minutesAgo(min) { return new Date(Date.now() - min * 60000).toISOString(); }

const DEFAULT_POSTS = [
  {
    id: 'seed1', authorUid: 'u2', nickname: '小雨', poseId: 'crouch', effectId: 'cloud',
    semanticTags: ['#今天好累', '#想靜靜'], fillInText: '需要充個電',
    message: '把分身放在這裡，是因為此刻覺得需要充個電。',
    isHiddenMode: false, locationName: '圖書館角落', mapX: 210, mapY: 235, lat: 22.9984, lng: 120.2222,
    ar: { x: 28, y: 52, dist: 18 }, createdAt: minutesAgo(12),
    reactions: [{ type: 'bubble_tea', by: 'u3' }, { type: 'pat', by: 'u4' }],
    avatar: { body: 'sit', hair: 'hair_02', outfit: 'hoodie', acc: 'headphone' }
  },
  {
    id: 'seed2', authorUid: 'u3', nickname: '阿哲', poseId: 'sit', effectId: 'music',
    semanticTags: ['#放空中', '#不想說話'], fillInText: '想安靜待一下',
    message: '耳機裡循環著同一首歌，先這樣待著就好。',
    isHiddenMode: false, locationName: '草地樹下', mapX: 350, mapY: 295, lat: 22.9980, lng: 120.2232,
    ar: { x: 68, y: 58, dist: 32 }, createdAt: minutesAgo(38),
    reactions: [{ type: 'coffee', by: 'u2' }],
    avatar: { body: 'sit', hair: 'hair_01', outfit: 'tee', acc: 'headphone' }
  },
  {
    id: 'seed3', authorUid: 'u4', nickname: 'Nana', poseId: 'lie', effectId: 'lowbat',
    semanticTags: ['#需要充電', '#今天撐住了'], fillInText: '今天有點撐不住',
    message: '',
    isHiddenMode: false, locationName: '湖畔長椅', mapX: 735, mapY: 235, lat: 22.9978, lng: 120.2250,
    ar: { x: 78, y: 46, dist: 55 }, createdAt: minutesAgo(65),
    reactions: [{ type: 'blanket', by: 'u2' }, { type: 'flower', by: 'u5' }, { type: 'pat', by: 'u6' }],
    avatar: { body: 'sit', hair: 'hair_03', outfit: 'sweater', acc: 'none' }
  },
  {
    id: 'seed4', authorUid: 'u5', nickname: '匿名分身', poseId: 'peek', effectId: 'question',
    semanticTags: ['#求陪伴', '#有點焦慮'], fillInText: '其實想有人在附近',
    message: '不太會開口，但如果有人也在這裡，會安心一點。',
    isHiddenMode: true, locationName: '小徑轉角', mapX: 520, mapY: 450, lat: 22.9971, lng: 120.2238,
    ar: { x: 48, y: 66, dist: 12 }, createdAt: minutesAgo(8),
    reactions: [{ type: 'flower', by: 'u2' }],
    avatar: { body: 'sit', hair: 'hair_04', outfit: 'jacket', acc: 'none' }
  },
  {
    id: 'seed5', authorUid: 'u6', nickname: '阿鹿', poseId: 'sign', effectId: 'stars',
    semanticTags: ['#小小開心', '#今天撐住了'], fillInText: '',
    message: '今天把很難的報告交出去了，想默默舉個牌。',
    isHiddenMode: false, locationName: '活動中心旁', mapX: 470, mapY: 600, lat: 22.9966, lng: 120.2234,
    ar: { x: 18, y: 62, dist: 74 }, createdAt: minutesAgo(120),
    reactions: [{ type: 'flag', by: 'u2' }, { type: 'bubble_tea', by: 'u3' }],
    avatar: { body: 'sit', hair: 'hair_05', outfit: 'dress', acc: 'bag' }
  },
  {
    id: 'seed6', authorUid: 'u7', nickname: 'Momo', poseId: 'sit', effectId: 'zzz',
    semanticTags: ['#想找個角落', '#只想待著'], fillInText: '腦袋轉不動了',
    message: '',
    isHiddenMode: false, locationName: '樹下長椅', mapX: 800, mapY: 545, lat: 22.9968, lng: 120.2252,
    ar: { x: 58, y: 44, dist: 41 }, createdAt: minutesAgo(25),
    reactions: [],
    avatar: { body: 'sit', hair: 'hair_02', outfit: 'hoodie', acc: 'glasses' }
  }
];

const DEFAULT_USER = {
  uid: 'me',
  nickname: '躲在樹下的貓',
  avatar: { body: 'sit', hair: 'hair_03', outfit: 'hoodie', acc: 'headphone' }
};/* ==================== STATE ==================== */
const STORAGE_KEY = 'spacewhisper_v1';
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // merge with defaults gently
      return {
        user: { ...DEFAULT_USER, ...(parsed.user || {}), avatar: { ...DEFAULT_USER.avatar, ...((parsed.user||{}).avatar||{}) } },
        posts: Array.isArray(parsed.posts) && parsed.posts.length ? parsed.posts : structuredClone(DEFAULT_POSTS),
        inbox: Array.isArray(parsed.inbox) ? parsed.inbox : [],
        myPostIds: Array.isArray(parsed.myPostIds) ? parsed.myPostIds : [],
        savedPostIds: Array.isArray(parsed.savedPostIds) ? parsed.savedPostIds : [],
        activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
        followedTags: Array.isArray(parsed.followedTags) ? parsed.followedTags : [],
        customFeedEnabled: !!parsed.customFeedEnabled,
      };
    }
  } catch (e) { /* ignore */ }
  return {
    user: structuredClone(DEFAULT_USER),
    posts: structuredClone(DEFAULT_POSTS),
    inbox: [],
    myPostIds: [],
    savedPostIds: [],
    activityLog: [],
    followedTags: [],
    customFeedEnabled: false,
  };
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

function logActivity(type, text, meta = {}) {
  if (!Array.isArray(state.activityLog)) state.activityLog = [];
  state.activityLog.unshift({
    id: 'a_' + Math.random().toString(36).slice(2,9),
    type, text, meta,
    createdAt: nowISO()
  });
  state.activityLog = state.activityLog.slice(0, 60);
}
function ensureCollections() {
  if (!Array.isArray(state.savedPostIds)) state.savedPostIds = [];
  if (!Array.isArray(state.activityLog)) state.activityLog = [];
  if (!Array.isArray(state.followedTags)) state.followedTags = [];
  if (typeof state.customFeedEnabled !== 'boolean') state.customFeedEnabled = false;
}

/* ==================== DOM HELPERS ==================== */
const $ = (id) => document.getElementById(id);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
function show(el) { el.classList.remove('hidden'); }
function hide(el) { el.classList.add('hidden'); }

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function timeAgo(iso) {
  const d = new Date(iso);
  const diff = Math.max(0, Date.now() - d.getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return '剛剛';
  if (m < 60) return m + ' 分鐘前';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' 小時前';
  const day = Math.floor(h / 24);
  return day + ' 天前';
}

function setSyncStatus(text, cls='') {
  SYNC_STATUS = { text, cls };
  const el = $('sync-status-badge');
  if (!el) return;
  el.textContent = text;
  el.className = 'nearby-count ' + (cls || '');
}

function isPostHiddenByAdmin(post) {
  return !!(post && post.adminHidden);
}
function toggleAdminHidePost(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  post.adminHidden = !post.adminHidden;
  saveState();
  renderAll();
  toast(post.adminHidden ? '已在展示畫面隱藏此微語（本機管理）。' : '已取消隱藏此微語。', 'mint');
}

function toast(msg, tone='') {
  const wrap = $('toast-container');
  const el = document.createElement('div');
  el.className = 'toast' + (tone === 'mint' ? ' toast-mint' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.remove(); }, 2850);
}

function burstAt(x, y, emojiList) {
  const layer = $('burst-layer');
  const count = 7;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'burst-particle';
    p.textContent = emojiList[i % emojiList.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4);
    const dist = 40 + Math.random() * 60;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist - 30 + 'px');
    p.style.animationDelay = (Math.random() * 0.1) + 's';
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1700);
  }
}

function getPose(id) { return POSES.find(p => p.id === id) || POSES[0]; }
function getEffect(id) { return EFFECTS.find(e => e.id === id) || EFFECTS[EFFECTS.length - 1]; }
function getReaction(id) { return REACTIONS.find(r => r.id === id) || REACTIONS[0]; }
function getHair(id) { return HAIRS.find(h => h.id === id) || HAIRS[0]; }
function getOutfit(id) { return OUTFITS.find(o => o.id === id) || OUTFITS[0]; }
function getAcc(id) { return ACCS.find(a => a.id === id) || ACCS[0]; }

function avatarEmojiForPost(post) {
  // A small visual shorthand: pose emoji is primary identity on map/ar
  const pose = getPose(post.poseId);
  return pose.emoji;
}
/* ==================== AVATAR RENDERER ==================== */
function renderAvatarSVG(config, options = {}) {
  const { poseId = 'sit', hair = 'hair_03', outfit = 'hoodie', acc = 'none', scale = 1, hideMode = false } = { ...config, ...options };
  const outfitColor = getOutfit(outfit).color || '#AFCBBB';
  const skin = '#F2DCCB';
  const skinShadow = '#E8CCB8';
  const outline = '#7E8F88';
  const blush = '#F0CFC8';
  const hairColorMap = {
    hair_01: '#6F625B',
    hair_02: '#5F5652',
    hair_03: '#7A655C',
    hair_04: '#8A9AA3',
    hair_05: '#8B6E5F',
  };
  const hairColor = hairColorMap[hair] || '#6F625B';
  const opacity = hideMode ? 0.55 : 1;
  const blurDef = hideMode ? '<filter id="blurMe"><feGaussianBlur stdDeviation="1.2"/></filter>' : '';
  const blurAttr = hideMode ? ' filter="url(#blurMe)"' : '';

  // Pose-specific body/arms/legs
  let bodyGroup = '';
  const headY = 58;
  const head = `
    <g>
      <circle cx="90" cy="${headY}" r="26" fill="${skin}" stroke="${outline}" stroke-width="1.8"/>
      <circle cx="82" cy="${headY+5}" r="3.2" fill="${blush}" opacity="0.7"/>
      <circle cx="98" cy="${headY+5}" r="3.2" fill="${blush}" opacity="0.7"/>
      ${renderFace(poseId, headY)}
      ${renderHair(hair, hairColor, headY, outline)}
      ${renderAcc(acc, headY)}
    </g>
  `;

  if (poseId === 'crouch') {
    const hy = headY + 12;
    bodyGroup = `
      <g>
        <circle cx="90" cy="${hy}" r="26" fill="${skin}" stroke="${outline}" stroke-width="1.8"/>
        <circle cx="82" cy="${hy+5}" r="3.2" fill="${blush}" opacity="0.7"/>
        <circle cx="98" cy="${hy+5}" r="3.2" fill="${blush}" opacity="0.7"/>
        ${renderFace('crouch', hy)}
        ${renderHair(hair, hairColor, hy, outline)}
        ${renderAcc(acc, hy)}
      </g>
      <!-- body hunched -->
      <path d="M68 110 C68 98 76 94 90 94 C104 94 112 98 112 110 L112 128 C112 136 104 142 90 142 C76 142 68 136 68 128 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
      <!-- arms hugging knees -->
      <path d="M68 108 C56 116 54 130 62 138" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M112 108 C124 116 126 130 118 138" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 108 C56 116 54 130 62 138" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M112 108 C124 116 126 130 118 138" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- legs tucked -->
      <path d="M76 138 C70 148 72 154 84 154 L96 154 C108 154 110 148 104 138" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
      <ellipse cx="80" cy="158" rx="12" ry="6" fill="#D8D3CC" stroke="${outline}" stroke-width="1.4"/>
      <ellipse cx="100" cy="158" rx="12" ry="6" fill="#D8D3CC" stroke="${outline}" stroke-width="1.4"/>
    `;
  } else if (poseId === 'lie') {
    bodyGroup = `
      <!-- lying down -->
      <g transform="translate(0,30)">
        <ellipse cx="110" cy="120" rx="46" ry="18" fill="#E7EDF0" stroke="${outline}" stroke-width="1.5"/>
        <path d="M62 118 C62 102 72 94 92 94 L126 94 C140 94 148 104 150 118 L150 130 C148 140 138 144 124 144 L86 144 C72 144 62 136 62 126 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
        <!-- blanket -->
        <path d="M58 126 C58 112 70 104 92 104 L128 104 C144 104 154 114 154 128 C154 140 144 148 128 148 L90 148 C72 148 60 140 58 128 Z" fill="#DCEAE8" stroke="#AFC7C0" stroke-width="1.5" opacity="0.9"/>
        <path d="M88 104 L88 148" stroke="#C9DAD4" stroke-width="1.2" stroke-dasharray="4 3"/>
        <!-- head on pillow -->
        <ellipse cx="58" cy="116" rx="22" ry="14" fill="#F3EEE8" stroke="${outline}" stroke-width="1.4"/>
        <circle cx="58" cy="108" r="20" fill="${skin}" stroke="${outline}" stroke-width="1.8"/>
        <path d="M50 110c2 2 4 2 6 0" fill="none" stroke="${outline}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M60 110c2 2 4 2 6 0" fill="none" stroke="${outline}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="52" cy="114" r="2.8" fill="${blush}" opacity="0.7"/>
        <circle cx="70" cy="114" r="2.8" fill="${blush}" opacity="0.7"/>
        <path d="M58 118c2 1.5 4 1.5 6 0" fill="none" stroke="${outline}" stroke-width="1.4" stroke-linecap="round"/>
        ${renderHairMini(hair, hairColor, 58, 108, outline)}
        ${acc === 'headphone' ? '<path d="M38 108a20 20 0 0 1 40 0" fill="none" stroke="#9AA9A4" stroke-width="3"/><rect x="34" y="102" width="6" height="12" rx="2" fill="#B7C9C2" stroke="#9AA9A4" stroke-width="1"/><rect x="76" y="102" width="6" height="12" rx="2" fill="#B7C9C2" stroke="#9AA9A4" stroke-width="1"/>' : ''}
        <!-- little feet -->
        <ellipse cx="152" cy="136" rx="10" ry="6" fill="#D8D3CC" stroke="${outline}" stroke-width="1.2"/>
      </g>
    `;
  } else if (poseId === 'peek') {
    bodyGroup = `
      <!-- wall / corner -->
      <rect x="118" y="60" width="34" height="110" rx="4" fill="#E6E2DB" stroke="#D4CEC6" stroke-width="1.2"/>
      <rect x="118" y="60" width="10" height="110" rx="2" fill="#DDD8D0" opacity="0.7"/>
      <!-- peeking body -->
      <g transform="translate(-6,6)">
        ${head}
        <path d="M72 84 C72 76 78 72 90 72 C102 72 108 76 108 84 L108 118 C108 126 102 132 90 132 C78 132 72 126 72 118 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
        <!-- one hand on wall -->
        <path d="M108 96 C118 96 124 100 126 108" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M108 96 C118 96 124 100 126 108" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
        <!-- other hand tucked -->
        <path d="M72 100 C64 108 64 118 70 126" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M72 100 C64 108 64 118 70 126" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="82" cy="150" rx="10" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
        <ellipse cx="100" cy="150" rx="10" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
      </g>
    `;
  } else if (poseId === 'sign') {
    bodyGroup = `
      ${head}
      <path d="M70 84 C70 76 77 72 90 72 C103 72 110 76 110 84 L110 122 C110 130 103 136 90 136 C77 136 70 130 70 122 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
      <!-- legs sitting -->
      <path d="M78 132 L72 152" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M102 132 L108 152" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="68" cy="154" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
      <ellipse cx="112" cy="154" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
      <!-- arms holding sign -->
      <path d="M72 96 L52 108" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M108 96 L128 108" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M72 96 L52 108" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M108 96 L128 108" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- sign -->
      <g transform="translate(90,112)">
        <rect x="-34" y="-22" width="68" height="40" rx="6" fill="#FFFDF8" stroke="#DCCFB8" stroke-width="1.6"/>
        <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="700" fill="#A68D6F" font-family="'Noto Sans TC',sans-serif">求拍拍</text>
        <rect x="-2" y="18" width="4" height="26" rx="2" fill="#D7C7AE"/>
      </g>
    `;
  } else if (poseId === 'swing') {
    bodyGroup = `
      <g transform="translate(0,4)">
        ${head}
        <path d="M70 84 C70 76 77 72 90 72 C103 72 110 76 110 84 L110 122 C110 130 103 136 90 136 C77 136 70 130 70 122 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
        <!-- sitting legs swinging -->
        <path d="M78 132 L66 152" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M102 132 L118 148" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="62" cy="154" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
        <ellipse cx="122" cy="150" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3" transform="rotate(-15 122 150)"/>
        <!-- hands resting -->
        <path d="M72 100 C62 108 60 118 66 124" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M108 100 C118 108 120 118 114 124" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M72 100 C62 108 60 118 66 124" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M108 100 C118 108 120 118 114 124" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
        <!-- little motion lines -->
        <path d="M132 146c4 2 8 2 12 0" fill="none" stroke="#C9D8D1" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M134 152c4 2 8 2 12 0" fill="none" stroke="#D6E3DD" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    `;
  } else {
    // sit (default)
    bodyGroup = `
      ${head}
      <path d="M70 84 C70 76 77 72 90 72 C103 72 110 76 110 84 L110 122 C110 130 103 136 90 136 C77 136 70 130 70 122 Z" fill="${outfitColor}" stroke="${outline}" stroke-width="1.8"/>
      <!-- legs sitting -->
      <path d="M78 132 L72 152" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M102 132 L108 152" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="68" cy="154" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
      <ellipse cx="112" cy="154" rx="12" ry="5.5" fill="#D8D3CC" stroke="${outline}" stroke-width="1.3"/>
      <!-- arms resting -->
      <path d="M72 100 C62 108 60 118 66 124" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M108 100 C118 108 120 118 114 124" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M72 100 C62 108 60 118 66 124" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M108 100 C118 108 120 118 114 124" fill="none" stroke="${outfitColor}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  }

  // hide mode overlay cue
  const hideOverlay = hideMode ? `
    <g opacity="0.5">
      <circle cx="145" cy="150" r="10" fill="#EAF1ED" stroke="#C9D8D1" stroke-width="1"/>
      <text x="145" y="153" text-anchor="middle" font-size="9" fill="#8AA79A" font-family="'Noto Sans TC',sans-serif">躲</text>
    </g>
  ` : '';

  return `
  <svg viewBox="0 0 180 180" width="${180*scale}" height="${180*scale}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="opacity:${opacity}">
    <defs>${blurDef}</defs>
    <g${blurAttr}>
      ${bodyGroup}
      ${hideOverlay}
    </g>
  </svg>`;
}

function renderFace(poseId, headY) {
  // eyes & mouth vary slightly by pose
  if (poseId === 'crouch') {
    return `
      <path d="M82 ${headY+1} L88 ${headY+1}" stroke="#6F7F7A" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M92 ${headY+1} L98 ${headY+1}" stroke="#6F7F7A" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M87 ${headY+10} q3 2 6 0" fill="none" stroke="#8A9691" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  if (poseId === 'lie') {
    return `
      <path d="M52 110c2 2 4 2 6 0" fill="none" stroke="#6F7F7A" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M62 110c2 2 4 2 6 0" fill="none" stroke="#6F7F7A" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M58 118c2 1.5 4 1.5 6 0" fill="none" stroke="#8A9691" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  if (poseId === 'peek') {
    return `
      <circle cx="85" cy="${headY+1}" r="2.2" fill="#6F7F7A"/>
      <circle cx="96" cy="${headY+1}" r="2.2" fill="#6F7F7A"/>
      <circle cx="86" cy="${headY}" r="0.7" fill="#fff"/>
      <circle cx="97" cy="${headY}" r="0.7" fill="#fff"/>
      <path d="M88 ${headY+10} q2 1.5 4 0" fill="none" stroke="#8A9691" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  if (poseId === 'sign') {
    return `
      <path d="M82 ${headY+2} c1.5-2 4-2 5.5 0" fill="none" stroke="#6F7F7A" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M92.5 ${headY+2} c1.5-2 4-2 5.5 0" fill="none" stroke="#6F7F7A" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M87 ${headY+10} q3 2.5 6 0" fill="none" stroke="#8A9691" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  // default / sit / swing
  return `
    <circle cx="84" cy="${headY+1}" r="2.1" fill="#6F7F7A"/>
    <circle cx="96" cy="${headY+1}" r="2.1" fill="#6F7F7A"/>
    <path d="M88 ${headY+10} q2 1.8 4 0" fill="none" stroke="#8A9691" stroke-width="1.4" stroke-linecap="round"/>
  `;
}

function renderHair(hairId, color, headY, outline) {
  // simple hair shapes on top of head
  const top = headY - 26;
  if (hairId === 'hair_01') { // short
    return `<path d="M66 ${headY-2} C66 ${top+4} 74 ${top} 90 ${top} C106 ${top} 114 ${top+4} 114 ${headY-2} C110 ${headY-10} 104 ${headY-12} 90 ${headY-12} C76 ${headY-12} 70 ${headY-10} 66 ${headY-2} Z" fill="${color}" stroke="${outline}" stroke-width="1.4"/>`;
  }
  if (hairId === 'hair_02') { // bangs
    return `
      <path d="M64 ${headY} C64 ${top+2} 74 ${top-2} 90 ${top-2} C106 ${top-2} 116 ${top+2} 116 ${headY} C112 ${headY-8} 104 ${headY-10} 90 ${headY-10} C76 ${headY-10} 68 ${headY-8} 64 ${headY} Z" fill="${color}" stroke="${outline}" stroke-width="1.4"/>
      <path d="M72 ${headY-2} L76 ${headY+8} L80 ${headY-2} L84 ${headY+8} L88 ${headY-2} L92 ${headY+8} L96 ${headY-2} L100 ${headY+8} L104 ${headY-2} L108 ${headY+6}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }
  if (hairId === 'hair_03') { // bun
    return `
      <path d="M66 ${headY-2} C66 ${top+4} 74 ${top} 90 ${top} C106 ${top} 114 ${top+4} 114 ${headY-2} C110 ${headY-10} 104 ${headY-12} 90 ${headY-12} C76 ${headY-12} 70 ${headY-10} 66 ${headY-2} Z" fill="${color}" stroke="${outline}" stroke-width="1.4"/>
      <circle cx="90" cy="${top-4}" r="8" fill="${color}" stroke="${outline}" stroke-width="1.4"/>
      <path d="M84 ${top-8} C88 ${top-12} 94 ${top-10} 96 ${top-6}" fill="none" stroke="#D7C9BF" stroke-width="1.4" stroke-linecap="round"/>
    `;
  }
  if (hairId === 'hair_04') { // beanie/cap
    return `
      <path d="M64 ${headY-4} C64 ${top} 74 ${top-4} 90 ${top-4} C106 ${top-4} 116 ${top} 116 ${headY-4} L116 ${headY+2} C110 ${headY-4} 100 ${headY-6} 90 ${headY-6} C80 ${headY-6} 70 ${headY-4} 64 ${headY+2} Z" fill="${color}" stroke="${outline}" stroke-width="1.4"/>
      <rect x="64" y="${headY-6}" width="52" height="7" rx="3" fill="#B9C9C2" stroke="${outline}" stroke-width="1.2"/>
      <circle cx="90" cy="${top-6}" r="4" fill="#D9E6E0" stroke="${outline}" stroke-width="1"/>
    `;
  }
  // hair_05 curls
  return `
    <path d="M64 ${headY+2} C60 ${headY-10} 68 ${top-2} 90 ${top-2} C112 ${top-2} 120 ${headY-10} 116 ${headY+2} C112 ${headY-8} 104 ${headY-10} 90 ${headY-10} C76 ${headY-10} 68 ${headY-8} 64 ${headY+2} Z" fill="${color}" stroke="${outline}" stroke-width="1.4"/>
    <circle cx="66" cy="${headY-2}" r="5" fill="${color}" stroke="${outline}" stroke-width="1"/>
    <circle cx="114" cy="${headY-2}" r="5" fill="${color}" stroke="${outline}" stroke-width="1"/>
    <circle cx="74" cy="${top+2}" r="4.5" fill="${color}" stroke="${outline}" stroke-width="1"/>
    <circle cx="106" cy="${top+2}" r="4.5" fill="${color}" stroke="${outline}" stroke-width="1"/>
  `;
}

function renderHairMini(hairId, color, cx, cy, outline) {
  const top = cy - 20;
  if (hairId === 'hair_04') {
    return `<path d="M${cx-20} ${cy-4} C${cx-20} ${top} ${cx-10} ${top-4} ${cx} ${top-4} C${cx+10} ${top-4} ${cx+20} ${top} ${cx+20} ${cy-4}" fill="${color}" stroke="${outline}" stroke-width="1.2"/>`;
  }
  return `<path d="M${cx-18} ${cy-2} C${cx-18} ${top+4} ${cx-10} ${top} ${cx} ${top} C${cx+10} ${top} ${cx+18} ${top+4} ${cx+18} ${cy-2} C${cx+14} ${cy-8} ${cx+8} ${cy-10} ${cx} ${cy-10} C${cx-8} ${cy-10} ${cx-14} ${cy-8} ${cx-18} ${cy-2} Z" fill="${color}" stroke="${outline}" stroke-width="1.2"/>`;
}

function renderAcc(accId, headY) {
  if (accId === 'headphone') {
    return `
      <path d="M64 ${headY} a26 26 0 0 1 52 0" fill="none" stroke="#9AA9A4" stroke-width="3.2"/>
      <rect x="60" y="${headY-4}" width="7" height="14" rx="3" fill="#B7C9C2" stroke="#93A7A0" stroke-width="1.2"/>
      <rect x="113" y="${headY-4}" width="7" height="14" rx="3" fill="#B7C9C2" stroke="#93A7A0" stroke-width="1.2"/>
    `;
  }
  if (accId === 'glasses') {
    return `
      <circle cx="83" cy="${headY+1}" r="7" fill="none" stroke="#9AA9A4" stroke-width="1.4"/>
      <circle cx="97" cy="${headY+1}" r="7" fill="none" stroke="#9AA9A4" stroke-width="1.4"/>
      <path d="M90 ${headY+1} h0.5" stroke="#9AA9A4" stroke-width="1.4"/>
      <path d="M76 ${headY} L68 ${headY-2}" stroke="#9AA9A4" stroke-width="1.2"/>
      <path d="M104 ${headY} L112 ${headY-2}" stroke="#9AA9A4" stroke-width="1.2"/>
    `;
  }
  if (accId === 'scarf') {
    return `
      <path d="M72 ${headY+24} C78 ${headY+30} 102 ${headY+30} 108 ${headY+24} C106 ${headY+34} 96 ${headY+38} 90 ${headY+38} C84 ${headY+38} 74 ${headY+34} 72 ${headY+24} Z" fill="#E8CFC2" stroke="#D7B8A8" stroke-width="1.2"/>
      <path d="M96 ${headY+32} L100 ${headY+48} L106 ${headY+46} L102 ${headY+30}" fill="#E8CFC2" stroke="#D7B8A8" stroke-width="1.1"/>
    `;
  }
  if (accId === 'bag') {
    return `
      <path d="M112 ${headY+40} C122 ${headY+44} 126 ${headY+56} 122 ${headY+68}" fill="none" stroke="#CDB89F" stroke-width="2"/>
      <rect x="116" y="${headY+56}" width="16" height="18" rx="4" fill="#E6D6BF" stroke="#D2BEA4" stroke-width="1.2"/>
    `;
  }
  return '';
}
/* ==================== NAV & SCREENS ==================== */
const AR_ENABLED = false; // 無 AR 展示版：隱藏 AR 入口
let ADMIN_MODE = new URLSearchParams(location.search).get('admin') === '1';
let SYNC_STATUS = { text: '本機模式', cls: '' };
let currentView = 'map';
let currentPostId = null;

/* ==================== SENSOR / GEO STATE ==================== */
let geoWatchId = null;
let userPos = null; // {lat, lng, accuracy, ts}
let headingDeg = null; // 0-360, compass heading (0 = North)
let headingSource = 'none';
let sensorState = { camera: '未啟用', gps: '未啟用', compass: '未啟用', accuracy: '--' };

// 地理圍欄與精度門檻（可由 geofence-config.js 覆寫）
const _gfCfg = window.SPACEWHISPER_GEOFENCE_CONFIG || {};
const GEOFENCE_BLOCKS = Array.isArray(_gfCfg.blocks) ? _gfCfg.blocks : [];
const SAFE_FALLBACK_LOCATION = { name: '校園公共空間（模擬）', lat: 22.9975, lng: 120.2235 };

// 定位精度門檻（公尺）：GPS 精度太差時禁止發布（避免位置亂飄）
const PUBLISH_ACCURACY_LIMIT_M = Number(_gfCfg.publishAccuracyLimitM) || 80;   // 超過此值：禁止發布
const PUBLISH_ACCURACY_WARN_M = Number(_gfCfg.publishAccuracyWarnM) || 40;    // 超過此值：提醒但可發布

function toRad(d){ return d * Math.PI / 180; }
function toDeg(r){ return r * 180 / Math.PI; }
function haversineMeters(a,b){
  const R=6371000;
  const dLat=toRad(b.lat-a.lat), dLng=toRad(b.lng-a.lng);
  const s1=Math.sin(dLat/2), s2=Math.sin(dLng/2);
  const h=s1*s1 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*s2*s2;
  return 2*R*Math.asin(Math.min(1, Math.sqrt(h)));
}
function bearingDeg(a,b){
  const y=Math.sin(toRad(b.lng-a.lng))*Math.cos(toRad(b.lat));
  const x=Math.cos(toRad(a.lat))*Math.sin(toRad(b.lat)) - Math.sin(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.cos(toRad(b.lng-a.lng));
  return (toDeg(Math.atan2(y,x))+360)%360;
}
function normalizeDeg(d){ return ((d%360)+360)%360; }
function shortestAngleDiff(from,to){ let d=normalizeDeg(to)-normalizeDeg(from); if(d>180)d-=360; if(d<-180)d+=360; return d; }
function fuzzyCoord(v){ return Math.round(v*1000)/1000; } // ~100m-ish display fuzz
function getPrivacySettings(){
  return {
    fuzzyLocation: $('setting-fuzzy-location') ? $('setting-fuzzy-location').checked : true,
    hideDistance: $('setting-hide-distance') ? $('setting-hide-distance').checked : true,
    notify: $('setting-notify') ? $('setting-notify').checked : true,
  };
}

/* ==================== FIREBASE (OPTIONAL SYNC) ==================== */
let fb = { enabled: false, app: null, auth: null, db: null, user: null, unsubPosts: null };

function getFirebaseConfig() {
  const c = window.SPACEWHISPER_FIREBASE_CONFIG || {};
  return (c && c.apiKey && c.projectId) ? c : null;
}

async function initFirebase() {
  const cfg = getFirebaseConfig();
  if (!cfg) {
    console.info('[SpaceWhisper] Firebase config not set, using local mode.');
    setSyncStatus('本機模式', '');
    return;
  }
  if (!window.firebase) {
    console.warn('[SpaceWhisper] Firebase SDK not loaded.');
    setSyncStatus('Firebase SDK 未載入', 'sync-bad');
    return;
  }
  try {
    setSyncStatus('Firebase 連線中…', 'sync-warn');
    fb.app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
    fb.auth = firebase.auth();
    fb.db = firebase.firestore();
    fb.enabled = true;

    // Anonymous auth
    fb.auth.onAuthStateChanged(async (user) => {
      if (user) {
        fb.user = user;
        state.user.uid = user.uid;
        // keep local nickname/avatar but bind uid
        saveState();
        updateSensorUI();
        setSyncStatus('已連線 Firebase', 'sync-ok');
        subscribeCloudPosts();
        await upsertUserProfile();
      }
    });
    const cred = await fb.auth.signInAnonymously();
    fb.user = cred.user;
    console.info('[SpaceWhisper] Firebase anonymous auth ready.');
    toast('已連線雲端同步（匿名登入）。', 'mint');
  } catch (e) {
    console.warn('[SpaceWhisper] Firebase init failed, fallback to local mode.', e);
    fb.enabled = false;
    setSyncStatus('Firebase 連線失敗（已改本機）', 'sync-bad');
  }
}

async function upsertUserProfile() {
  if (!fb.enabled || !fb.user) return;
  try {
    await fb.db.collection('users').doc(fb.user.uid).set({
      nickname: state.user.nickname || '匿名分身',
      avatarConfig: { ...state.user.avatar },
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch (e) { console.warn('upsertUserProfile failed', e); }
}

async function syncPostToCloud(post) {
  if (!fb.enabled || !fb.user) return;
  try {
    const payload = {
      authorUid: fb.user.uid,
      nickname: post.nickname,
      location: { lat: post.lat, lng: post.lng },
      locationName: post.locationName || '',
      mapX: typeof post.mapX === 'number' ? post.mapX : null,
      mapY: typeof post.mapY === 'number' ? post.mapY : null,
      poseId: post.poseId,
      effectId: post.effectId,
      semanticTags: post.semanticTags || [],
      fillInText: post.fillInText || '',
      message: post.message || '',
      isHiddenMode: !!post.isHiddenMode,
      locationSource: post.locationSource || 'unknown',
      approved: true,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      clientCreatedAt: post.createdAt,
      avatar: post.avatar || {},
    };
    await fb.db.collection('posts').doc(post.id).set(payload, { merge: true });
  } catch (e) { console.warn('syncPostToCloud failed', e); }
}

async function syncReactionToCloud(postId, reaction) {
  if (!fb.enabled || !fb.user) return;
  try {
    await fb.db.collection('posts').doc(postId).collection('reactions').add({
      senderUid: fb.user.uid,
      itemType: reaction.type,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (e) { console.warn('syncReactionToCloud failed', e); }
}

async function syncReportToCloud(postId, reason) {
  if (!fb.enabled || !fb.user) return;
  try {
    await fb.db.collection('reports').add({
      postId,
      reporterUid: fb.user.uid,
      reason,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: 'open'
    });
  } catch (e) { console.warn('syncReportToCloud failed', e); }
}

function subscribeCloudPosts() {
  if (!fb.enabled || !fb.db || fb.unsubPosts) return;
  try {
    fb.unsubPosts = fb.db.collection('posts')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot((snap) => {
        const cloudPosts = [];
        snap.forEach(doc => {
          const d = doc.data() || {};
          cloudPosts.push({
            id: doc.id,
            authorUid: d.authorUid || 'cloud',
            nickname: d.nickname || '匿名分身',
            poseId: d.poseId || 'sit',
            effectId: d.effectId || 'none',
            semanticTags: d.semanticTags || [],
            fillInText: d.fillInText || '',
            message: d.message || '',
            isHiddenMode: !!d.isHiddenMode,
            locationName: d.locationName || '附近',
            lat: d.location && typeof d.location.lat === 'number' ? d.location.lat : undefined,
            lng: d.location && typeof d.location.lng === 'number' ? d.location.lng : undefined,
            locationSource: d.locationSource || ((state.posts.find(p=>p.id===doc.id)||{}).locationSource) || 'unknown',
            // Prefer stored map coords (map-pick demo mode). Fallback to local existing, then deterministic.
            mapX: typeof d.mapX === 'number' ? d.mapX : (((state.posts.find(p=>p.id===doc.id)||{}).mapX) ?? (200 + ((doc.id.charCodeAt(0) || 50) * 7 % 650))),
            mapY: typeof d.mapY === 'number' ? d.mapY : (((state.posts.find(p=>p.id===doc.id)||{}).mapY) ?? (150 + ((doc.id.charCodeAt(1) || 30) * 11 % 380))),
            ar: { x: 25 + ((doc.id.charCodeAt(0)||20) % 55), y: 42 + ((doc.id.charCodeAt(1)||10) % 25), dist: 10 + ((doc.id.charCodeAt(2)||10) % 80) },
            createdAt: (d.createdAt && d.createdAt.toDate) ? d.createdAt.toDate().toISOString() : (d.clientCreatedAt || nowISO()),
            reactions: ((state.posts.find(p=>p.id===doc.id)||{}).reactions) || [],
            avatar: d.avatar || { body:'sit', hair:'hair_01', outfit:'hoodie', acc:'none' },
          });
        });
        // Merge: keep local posts that are not in cloud (e.g. local-only) and prefer cloud for synced ones
        const cloudIds = new Set(cloudPosts.map(p=>p.id));
        const localOnly = state.posts.filter(p => !cloudIds.has(p.id) && p.authorUid === state.user.uid && !p._cloudSynced);
        state.posts = [...cloudPosts, ...localOnly].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
        saveState();
        renderAll();
        setSyncStatus('雲端已同步', 'sync-ok');
      }, (err) => {
        console.warn('posts snapshot error', err);
        setSyncStatus('雲端同步異常（顯示本機資料）', 'sync-warn');
      });
  } catch (e) { console.warn('subscribeCloudPosts failed', e); }
}
function updateSensorUI(){
  const set = (id, val, cls) => { const el=$(id); if(!el) return; el.textContent=val; el.className='sensor-val '+(cls||''); };
  set('sensor-camera', sensorState.camera, sensorState.camera.includes('啟用')?'is-ok':(sensorState.camera.includes('拒絕')||sensorState.camera.includes('不可')?'is-bad':'is-warn'));
  set('sensor-gps', sensorState.gps, sensorState.gps.includes('啟用')||sensorState.gps.includes('定位中')||sensorState.gps.includes('已')?'is-ok':(sensorState.gps.includes('拒絕')||sensorState.gps.includes('不可')?'is-bad':'is-warn'));
  set('sensor-compass', sensorState.compass, sensorState.compass.includes('啟用')?'is-ok':(sensorState.compass.includes('不可')||sensorState.compass.includes('拒絕')?'is-bad':'is-warn'));
  set('sensor-accuracy', sensorState.accuracy, '');
  const tip = $('sensor-tip');
  if(tip){
    if(sensorState.compass.includes('拒絕')) tip.textContent='方向感測器被拒絕：AR 仍可用，但分身位置會以模擬方位顯示。請到瀏覽器設定允許「動作與方向」。';
    else if(sensorState.gps.includes('拒絕')) tip.textContent='定位被拒絕：可使用模擬位置瀏覽，但無法精準計算距離。';
    else if(location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') tip.textContent='目前非 HTTPS/localhost，部分手機瀏覽器會封鎖相機/定位/羅盤。請用 HTTPS 開啟。';
    else tip.textContent='提示：在 iOS 上需點按按鈕允許方向感測器；手機轉動時分身會依方位更新。';
  }
}


function enterApp(view = 'map') {
  hide($('screen-onboarding'));
  show($('app-shell'));
  switchView(view);
  renderAll();
}

function switchView(view) {
  if (view === 'ar' && !AR_ENABLED) {
    toast('目前版本為無 AR 展示版，請使用地圖模式。');
    view = 'map';
  }
  currentView = view;
  $$('.view').forEach(v => v.classList.toggle('view-active', v.id === `view-${view}`));
  $$('.nav-btn[data-view]').forEach(btn => btn.classList.toggle('nav-active', btn.dataset.view === view));
  const status = $('status-text');
  if (view === 'map') {
    status.textContent = '地圖探索中（展示模式）';
    stopCamera();
  } else {
    status.textContent = 'AR 實景中';
  }
}

function renderAll() {
  renderTopbarAvatar();
  renderMap();
  renderNearbyList();
  renderTimeline();
  renderStats();
  renderPrefTags();
  renderDemoPanel();
  renderAR();
  renderProfile();
  updateNotifBadge();
  const adminBtn = $('btn-admin-toggle');
  if (adminBtn) adminBtn.textContent = ADMIN_MODE ? '管理模式：開' : '管理模式：關';
}

/* ==================== TOP BAR ==================== */
function renderTopbarAvatar() {
  const el = $('topbar-avatar');
  el.innerHTML = renderAvatarSVG({ ...state.user.avatar, poseId: 'sit' }, { scale: 0.22 });
}

function updateNotifBadge() {
  const count = state.inbox.filter(n => !n.read).length;
  const badge = $('notif-badge');
  badge.textContent = String(count);
  if (count > 0) show(badge); else hide(badge);
  $('inbox-count').textContent = String(state.inbox.length);
}
/* ==================== MAP VIEW ==================== */
function renderMap() {
  const layer = $('map-pins-layer');
  layer.innerHTML = '';

  // cluster by proximity (simple grid clustering)
  const posts = getVisiblePosts();
  const clusters = clusterPosts(posts, 70);

  clusters.forEach(cluster => {
    if (cluster.items.length === 1) {
      layer.appendChild(createPinNode(cluster.items[0], cluster.x, cluster.y));
    } else {
      layer.appendChild(createClusterNode(cluster));
    }
  });

  if (selectedMapSpot) {
    layer.appendChild(createSelectedSpotNode(selectedMapSpot));
  }
}

function getMapScreenPoint(mapX, mapY) {
  const svg = $('map-svg');
  if (!svg || typeof mapX !== 'number' || typeof mapY !== 'number') return null;
  try {
    const pt = svg.createSVGPoint();
    pt.x = mapX; pt.y = mapY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const screen = pt.matrixTransform(ctm);
    return { x: screen.x, y: screen.y };
  } catch (e) { return null; }
}

function pulseMapSpot(mapX, mapY) {
  const layer = $('map-pins-layer');
  if (!layer || typeof mapX !== 'number' || typeof mapY !== 'number') return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${mapX}, ${mapY})`);
  g.innerHTML = `
    <circle r="10" fill="none" stroke="#7FAF9A" stroke-width="3" opacity="0.9">
      <animate attributeName="r" from="10" to="54" dur="0.9s" fill="freeze" />
      <animate attributeName="opacity" from="0.9" to="0" dur="0.9s" fill="freeze" />
    </circle>
    <circle r="6" fill="#BFE3D2" opacity="0.9">
      <animate attributeName="r" from="6" to="28" dur="0.7s" fill="freeze" />
      <animate attributeName="opacity" from="0.9" to="0" dur="0.7s" fill="freeze" />
    </circle>
  `;
  layer.appendChild(g);
  setTimeout(() => g.remove(), 1000);
}

function createSelectedSpotNode(spot) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.classList.add('map-selected-spot');
  g.setAttribute('transform', `translate(${spot.x}, ${spot.y})`);
  g.style.cursor = 'grab';
  g.innerHTML = `
    <g>
      <circle r="34" fill="#7FAF9A" opacity="0.12"/>
      <circle r="22" fill="#7FAF9A" opacity="0.18"/>
      <path d="M0 18 L-14 -4 C-18 -14 -10 -24 0 -26 C10 -24 18 -14 14 -4 Z" fill="#7FAF9A" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cy="-5" r="6" fill="#F4F6F2"/>
      <circle cy="-5" r="2.6" fill="#5E9480"/>
      <g transform="translate(0, 42)">
        <rect x="-58" y="-11" width="116" height="22" rx="11" fill="#FFFFFF" stroke="#BFD8CB" stroke-width="1.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4F7C6A" font-family="'Noto Sans TC',sans-serif">📍 拖曳可微調位置</text>
      </g>
    </g>
  `;

  let dragging = false;
  let moved = false;
  let startPt = null;

  const toSvgPoint = (clientX, clientY) => {
    const svg = $('map-svg');
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: Math.max(20, Math.min(980, p.x)), y: Math.max(20, Math.min(680, p.y)) };
  };

  g.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    dragging = true; moved = false;
    startPt = toSvgPoint(e.clientX, e.clientY);
    g.setPointerCapture && g.setPointerCapture(e.pointerId);
    g.style.cursor = 'grabbing';
  });
  g.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const p = toSvgPoint(e.clientX, e.clientY);
    if (!p) return;
    if (startPt && Math.hypot(p.x-startPt.x, p.y-startPt.y) > 3) moved = true;
    selectedMapSpot = { ...selectedMapSpot, x: p.x, y: p.y, ...mapXYToLatLng(p.x,p.y), label: nearestLocationName(p.x,p.y) };
    g.setAttribute('transform', `translate(${p.x}, ${p.y})`);
  });
  const finish = (e) => {
    if (!dragging) return;
    dragging = false;
    g.style.cursor = 'grab';
    if (moved && selectedMapSpot) {
      // snap to nearest landmark if close
      const near = MAP_LOCATIONS.map(l => ({...l, d: Math.hypot(l.x-selectedMapSpot.x, l.y-selectedMapSpot.y)})).sort((a,b)=>a.d-b.d)[0];
      if (near && near.d < 70) {
        selectedMapSpot = { ...selectedMapSpot, x: near.x, y: near.y, ...mapXYToLatLng(near.x, near.y), label: near.name, snappedTo: near.name };
        toast(`已吸附到地標：${near.name}`, 'mint');
      } else {
        toast(`已更新放置點：${selectedMapSpot.label}`, 'mint');
      }
      renderMap();
      renderPlacementSummary();
      renderDemoPanel();
    } else {
      // click without drag
      // ignore; map click handler won't fire because we stopped propagation on down
    }
  };
  g.addEventListener('pointerup', finish);
  g.addEventListener('pointercancel', finish);
  g.addEventListener('click', (e) => { e.stopPropagation(); }); // prevent map click
  return g;
}

function getVisiblePosts() {
  // Hide posts reported by current user locally; hidden-mode posts still shown but styled as hidden.
  return state.posts
    .filter(p => !p.hiddenByReport)
    .filter(p => ADMIN_MODE ? true : !p.adminHidden)
    .filter(p => {
      if (!state.customFeedEnabled || !state.followedTags || !state.followedTags.length) return true;
      return (p.semanticTags || []).some(t => state.followedTags.includes(t));
    })
    .slice()
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function clusterPosts(posts, threshold) {
  const clusters = [];
  posts.forEach(p => {
    const x = p.mapX ?? 500;
    const y = p.mapY ?? 350;
    const found = clusters.find(c => Math.hypot(c.x - x, c.y - y) < threshold);
    if (found) {
      found.items.push(p);
      // recenter
      found.x = (found.x * (found.items.length - 1) + x) / found.items.length;
      found.y = (found.y * (found.items.length - 1) + y) / found.items.length;
    } else {
      clusters.push({ x, y, items: [p] });
    }
  });
  return clusters;
}

function createPinNode(post, x, y) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.classList.add('map-pin');
  if (post.isHiddenMode) g.classList.add('is-hidden-pin');
  g.setAttribute('transform', `translate(${x}, ${y})`);
  g.style.cursor = 'pointer';

  const pose = getPose(post.poseId);
  const effect = getEffect(post.effectId);
  const isHidden = post.isHiddenMode;
  const label = isHidden ? '躲貓貓中' : (post.semanticTags && post.semanticTags[0] ? post.semanticTags[0].replace('#','') : pose.label);
  const bgOpacity = isHidden ? 0.75 : 1;

  g.innerHTML = `
    <g>
      <ellipse cx="0" cy="28" rx="18" ry="6" fill="#8FA79A" opacity="0.18"/>
      <path d="M0 28 L-18 2 C-24 -10 -16 -26 0 -30 C16 -26 24 -10 18 2 Z" fill="${isHidden ? '#F4F7F5' : '#FFFFFF'}" stroke="${isHidden ? '#C9D8D1' : '#D5E3DC'}" stroke-width="2" ${isHidden ? 'stroke-dasharray="5 3"' : ''} opacity="${bgOpacity}"/>
      <circle cx="0" cy="-4" r="15" fill="${isHidden ? '#F0F4F2' : '#F7FAF8'}" />
      <text x="0" y="2" text-anchor="middle" font-size="20">${pose.emoji}</text>
      ${effect.id !== 'none' ? `<text x="14" y="-16" text-anchor="middle" font-size="12">${effect.emoji}</text>` : ''}
      <g transform="translate(0, 40)">
        <rect x="${-Math.max(22, label.length * 6)}" y="-10" width="${Math.max(44, label.length * 12)}" height="20" rx="10" fill="rgba(255,255,255,0.94)" stroke="#E3EAE6" stroke-width="1"/>
        <text x="0" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#6A7A74" font-family="'Noto Sans TC',sans-serif">${escapeHtml(label)}</text>
      </g>
      ${isHidden ? '<text x="16" y="18" text-anchor="middle" font-size="10">🫥</text>' : ''}
    </g>
  `;
  g.addEventListener('click', (e) => {
    e.stopPropagation();
    openDetail(post.id);
  });
  return g;
}

function createClusterNode(cluster) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.classList.add('map-pin');
  g.setAttribute('transform', `translate(${cluster.x}, ${cluster.y})`);
  g.style.cursor = 'pointer';
  const count = cluster.items.length;
  const emojis = cluster.items.slice(0,3).map(p => getPose(p.poseId).emoji);
  g.innerHTML = `
    <ellipse cx="0" cy="30" rx="24" ry="7" fill="#8FA79A" opacity="0.16"/>
    <circle cx="0" cy="0" r="30" fill="#FFFFFF" stroke="#CFE0D8" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="24" fill="#F3F8F6" />
    <text x="0" y="2" text-anchor="middle" font-size="13" font-weight="800" fill="#5F8F7D" font-family="'Nunito','Noto Sans TC',sans-serif">${count} 則微語</text>
    <text x="0" y="18" text-anchor="middle" font-size="11">${emojis.join(' ')}</text>
    <circle cx="20" cy="-20" r="12" fill="#7FAF9A" stroke="#FFFFFF" stroke-width="2"/>
    <text x="20" y="-16" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF" font-family="'Nunito',sans-serif">${count}</text>
  `;
  g.addEventListener('click', (e) => {
    e.stopPropagation();
    // open the most recent one
    const latest = cluster.items.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))[0];
    openDetail(latest.id);
  });
  return g;
}

function renderPrefTags() {
  const wrap = $('pref-tags');
  const count = $('pref-count');
  const btn = $('btn-custom-feed');
  if (!wrap) return;
  ensureCollections();
  const tags = SEMANTIC_TAGS.slice();
  wrap.innerHTML = tags.map(t => `
    <button class="pref-tag ${state.followedTags.includes(t) ? 'is-followed' : ''}" data-follow-tag="${escapeHtml(t)}" type="button">${escapeHtml(t)}</button>
  `).join('');
  if (count) count.textContent = state.followedTags.length + ' 個';
  if (btn) btn.textContent = state.customFeedEnabled ? '客製首頁：開' : '客製首頁：關';
  wrap.querySelectorAll('[data-follow-tag]').forEach(b => {
    b.addEventListener('click', () => {
      const tag = b.dataset.followTag;
      const idx = state.followedTags.indexOf(tag);
      if (idx >= 0) { state.followedTags.splice(idx,1); toast(`已取消追蹤 ${tag}`); }
      else { state.followedTags.push(tag); logActivity('follow', `追蹤了標籤 ${tag}`, { tag }); toast(`已追蹤 ${tag}`, 'mint'); }
      saveState();
      renderPrefTags();
      renderAll();
    });
  });
}

function renderDemoPanel() {
  const el = $('demo-point-value');
  if (el) {
    el.textContent = selectedMapSpot
      ? `${selectedMapSpot.label}（X:${Math.round(selectedMapSpot.x)}, Y:${Math.round(selectedMapSpot.y)}）`
      : '尚未選擇（將使用預設位置）';
  }
  const banner = $('map-pick-banner');
  if (banner) {
    banner.innerHTML = selectedMapSpot
      ? `<strong>已選放置點：${escapeHtml(selectedMapSpot.label)}</strong><span>發布微語時會放在這個位置。點地圖其他地方可更換。</span>`
      : `<strong>尚未選擇放置點</strong><span>點地圖空白處即可設定化身位置（展示模式）。</span>`;
  }
}

function renderStats() {
  const wrap = $('stats-bars');
  const totalEl = $('stats-total');
  if (!wrap) return;
  const posts = getVisiblePosts();
  if (totalEl) totalEl.textContent = posts.length + ' 則';
  const counts = new Map();
  posts.forEach(p => {
    const tags = (p.semanticTags && p.semanticTags.length ? p.semanticTags : ['未標記']).slice(0,2);
    tags.forEach(t => counts.set(t, (counts.get(t) || 0) + 1));
  });
  const rows = [...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5);
  const max = Math.max(1, ...rows.map(r=>r[1]));
  if (!rows.length) { wrap.innerHTML = '<p class="stats-empty">尚無資料</p>'; return; }
  wrap.innerHTML = rows.map(([label, count]) => `
    <div class="stat-row">
      <span class="stat-label" title="${escapeHtml(label)}">${escapeHtml(label)}</span>
      <div class="stat-track"><div class="stat-fill" style="width:${Math.round((count/max)*100)}%"></div></div>
      <span class="stat-count">${count}</span>
    </div>
  `).join('');
}

function renderTimeline() {
  const list = $('timeline-list');
  const countEl = $('timeline-count');
  if (!list) return;
  const posts = getVisiblePosts().slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0, 8);
  if (countEl) countEl.textContent = posts.length + ' 則';
  list.innerHTML = posts.map(p => {
    const pose = getPose(p.poseId);
    const msg = p.message || (p.fillInText ? `此刻覺得${p.fillInText}` : '留下一個沒有文字的微語');
    return `
      <div class="nearby-card" data-timeline-post-id="${p.id}" role="button" tabindex="0">
        <div class="nearby-avatar"><span>${pose.emoji}</span></div>
        <div class="nearby-body">
          <div class="nearby-top">
            <span class="nearby-name">${escapeHtml(p.nickname || '匿名分身')}</span>
            <span class="nearby-time">${timeAgo(p.createdAt)}</span>
          </div>
          <p class="nearby-msg">${escapeHtml(msg)}</p>
          <div class="timeline-meta">📍 ${escapeHtml(p.locationName || '校園角落')}${p.locationSource === 'map_pick' ? ' · 地圖選點' : ''}</div>
        </div>
      </div>`;
  }).join('') || '<p style="font-size:12px;color:#9AA5A0;padding:8px 0;">目前還沒有微語。</p>';

  list.querySelectorAll('[data-timeline-post-id]').forEach(card => {
    const open = () => {
      const id = card.dataset.timelinePostId;
      const post = state.posts.find(x=>x.id===id);
      if (post && typeof post.mapX === 'number') {
        switchView('map');
        pulseMapSpot(post.mapX, post.mapY);
        const spot = getMapScreenPoint(post.mapX, post.mapY);
        if (spot) burstAt(spot.x, spot.y, ['✨','🫧','💚']);
      }
      openDetail(id);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
  });
}

function resetDemoData() {
  if (!confirm('確定要重置展示資料嗎？這會清除本機微語、草稿與放置點。')) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DRAFT_KEY);
  } catch(e) {}
  selectedMapSpot = null;
  state = loadState();
  seedInboxIfNeeded();
  closeModal('modal-profile');
  closeModal('modal-express');
  closeModal('modal-detail');
  renderAll();
  toast('展示資料已重置。', 'mint');
}

function renderNearbyList() {
  const list = $('nearby-list');
  const posts = getVisiblePosts();
  $('nearby-count').textContent = posts.length + ' 則';
  list.innerHTML = posts.map(p => {
    const pose = getPose(p.poseId);
    const effect = getEffect(p.effectId);
    const tags = (p.semanticTags || []).slice(0,2).map((t,i) => `<span class="mini-tag ${i===1?'tag-warm':''}">${escapeHtml(t)}</span>`).join('');
    const msg = p.message || (p.fillInText ? `把分身放在這裡，是因為此刻覺得${p.fillInText}。` : '這次沒有留下文字，但心情已經在這裡了。');
    return `
      <div class="nearby-card" data-post-id="${p.id}" role="button" tabindex="0">
        <div class="nearby-avatar">
          <span>${pose.emoji}</span>
          ${effect.id !== 'none' ? `<span class="mini-effect">${effect.emoji}</span>` : ''}
        </div>
        <div class="nearby-body">
          <div class="nearby-top">
            <span class="nearby-name">${escapeHtml(p.nickname || '匿名分身')}${p.isHiddenMode ? '<span class="hidden-badge">🫥 躲貓貓</span>' : ''}</span>
            <span class="nearby-time">${timeAgo(p.createdAt)}</span>
          </div>
          <p class="nearby-msg">${escapeHtml(msg)}</p>
          <div class="nearby-tags">${tags}</div>
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('.nearby-card').forEach(card => {
    card.addEventListener('click', () => openDetail(card.dataset.postId));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(card.dataset.postId); } });
  });
}
/* ==================== AR VIEW ==================== */
let cameraStream = null;
let orientationHandler = null;
let currentHeading = 0; // degrees, simulated or real

function renderAR() {
  renderARAvatars();
  renderARNearbyList();
}

function projectPostToAR(post, idx) {
  // If we have user position + post lat/lng + heading, compute real relative position.
  if (userPos && typeof post.lat === 'number' && typeof post.lng === 'number') {
    const dist = haversineMeters(userPos, {lat: post.lat, lng: post.lng});
    const bearing = bearingDeg(userPos, {lat: post.lat, lng: post.lng});
    const heading = headingDeg != null ? headingDeg : 0;
    const rel = shortestAngleDiff(heading, bearing); // -180..180
    // Map relative angle to x (0..100). Keep within FOV-ish (-70..70)
    const fov = 70;
    const clamped = Math.max(-fov, Math.min(fov, rel));
    const x = 50 + (clamped / fov) * 42; // 8%..92%
    // Distance to y: nearer = lower, farther = higher
    const d = Math.max(2, Math.min(200, dist));
    const y = 68 - Math.min(30, (d / 200) * 30) - (post.isHiddenMode ? 2 : 0);
    const visible = Math.abs(rel) <= 90; // front hemisphere
    return { x, y, dist: Math.round(d), visible, rel };
  }
  // fallback mock
  const ar = post.ar || { x: 30 + (idx*13)%60, y: 45 + (idx*9)%25, dist: 20 + idx*10 };
  return { x: ar.x, y: ar.y, dist: ar.dist, visible: true, rel: 0 };
}

function renderARAvatars() {
  const layer = $('ar-avatars-layer');
  const posts = getVisiblePosts();
  const projected = posts.map((p, idx) => ({ post: p, idx, p: projectPostToAR(p, idx) }));
  const visible = projected.filter(o => o.p.visible);
  const hiddenOffscreen = projected.filter(o => !o.p.visible);

  layer.innerHTML = visible.map(({post: p0, idx, p: ar}) => {
    const pose = getPose(p0.poseId);
    const effect = getEffect(p0.effectId);
    const label = (p0.semanticTags && p0.semanticTags[0]) ? p0.semanticTags[0] : pose.label;
    const hiddenClass = p0.isHiddenMode ? ' is-hidden-avatar' : '';
    const delay = (idx * 0.6) % 3;
    const privacy = getPrivacySettings();
    const distLabel = privacy.hideDistance ? '附近' : `${ar.dist}m`;
    return `
      <div class="ar-avatar-bubble" data-post-id="${p0.id}" style="left:${ar.x}%; top:${ar.y}%;">
        <div class="ar-bubble-float" style="animation-delay:${delay}s;">
          <div class="ar-bubble-avatar${hiddenClass}">
            <span>${pose.emoji}</span>
            ${effect.id !== 'none' ? `<span class="ar-bubble-effect">${effect.emoji}</span>` : ''}
          </div>
        </div>
        <div class="ar-bubble-tag">${escapeHtml(label)}</div>
        <div class="ar-bubble-dist">${distLabel} · ${escapeHtml(p0.locationName || '附近')}</div>
      </div>
    `;
  }).join('');

  layer.querySelectorAll('.ar-avatar-bubble').forEach(b => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      openDetail(b.dataset.postId);
    });
  });

  // edge indicators
  const indicators = $('ar-edge-indicators');
  const left = hiddenOffscreen.filter(o => o.p.rel < 0).length;
  const right = hiddenOffscreen.filter(o => o.p.rel > 0).length;
  const nearest = visible.length ? Math.min(...visible.map(o => o.p.dist)) : (posts[0] ? 20 : 0);
  const parts = [];
  if (left > 0) parts.push(`<div class="edge-indicator" style="left:10px; top:50%; transform:translateY(-50%);">◀ 左側 ${left} 則</div>`);
  if (right > 0) parts.push(`<div class="edge-indicator" style="right:10px; top:42%;">右側 ${right} 則 ▶</div>`);
  if (parts.length === 0) parts.push(`<div class="edge-indicator" style="right:10px; top:42%;">${posts.length} 則附近</div>`);
  if (visible.length > 0) parts.push(`<div class="edge-indicator" style="left:10px; bottom:82px;">最近 ${nearest}m</div>`);
  indicators.innerHTML = parts.join('');
}

function renderARNearbyList() {
  const list = $('ar-nearby-list');
  const posts = getVisiblePosts().slice().sort((a,b) => ((a.ar&&a.ar.dist)||99) - ((b.ar&&b.ar.dist)||99));
  list.innerHTML = posts.map(p => {
    const pose = getPose(p.poseId);
    const dist = (p.ar && p.ar.dist) ? p.ar.dist : 20;
    const tag = (p.semanticTags && p.semanticTags[0]) ? p.semanticTags[0] : pose.label;
    return `
      <div class="ar-nearby-item" data-post-id="${p.id}" role="button" tabindex="0">
        <div class="ar-nearby-emoji">${pose.emoji}</div>
        <div class="ar-nearby-meta">
          <p class="ar-nearby-name">${escapeHtml(p.nickname || '匿名分身')}${p.isHiddenMode ? ' <span style="color:#96A59F;font-weight:600">(躲貓貓)</span>' : ''}</p>
          <p class="ar-nearby-sub">${escapeHtml(tag)} · ${escapeHtml(p.locationName || '附近')}</p>
        </div>
        <span class="ar-nearby-dist">${dist}m</span>
      </div>
    `;
  }).join('');

  list.querySelectorAll('.ar-nearby-item').forEach(item => {
    item.addEventListener('click', () => openDetail(item.dataset.postId));
    item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(item.dataset.postId); } });
  });
}

async function startCamera() {
  const video = $('ar-video');
  const fallback = $('ar-fallback');
  const msg = $('ar-fallback-msg');
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('not-supported');
    }
    // stop existing
    stopCamera();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    cameraStream = stream;
    video.srcObject = stream;
    await video.play().catch(() => {});
    fallback.classList.add('hidden');
    $('ar-mode-label').textContent = 'AR 實景視角';
    $('ar-hint-text').textContent = '慢慢轉動手機，尋找附近留下的微語分身';
    sensorState.camera = '已啟用';
    updateSensorUI();
    toast('相機已啟用，相片不會上傳。', 'mint');
  } catch (err) {
    // Graceful fallback
    fallback.classList.remove('hidden');
    $('ar-mode-label').textContent = 'AR 模擬實景';
    $('ar-hint-text').textContent = '目前為模擬實景模式，仍可點擊分身互動';
    sensorState.camera = (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) ? '已拒絕權限' : '不可用（模擬）';
    updateSensorUI();
    console.warn('Camera unavailable:', err);
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  const video = $('ar-video');
  if (video) video.srcObject = null;
  const fallback = $('ar-fallback');
  if (fallback) fallback.classList.remove('hidden');
  sensorState.camera = '未啟用';
  updateSensorUI();
}

async function requestLocation() {
  const gpsText = $('ar-gps-text');
  if (!navigator.geolocation) {
    gpsText.textContent = '定位不可用（使用模擬位置）';
    sensorState.gps = '不可用（模擬）';
    sensorState.accuracy = '--';
    updateSensorUI();
    return;
  }
  sensorState.gps = '請求權限中…';
  updateSensorUI();
  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 });
    });
    applyUserPosition(pos);
    startGeoWatch();
  } catch (e) {
    gpsText.textContent = '使用模擬位置';
    sensorState.gps = (e && e.code === 1) ? '已拒絕（模擬）' : '定位失敗（模擬）';
    sensorState.accuracy = '--';
    updateSensorUI();
    console.warn('Geolocation error:', e);
  }
}

function applyUserPosition(pos) {
  const c = pos.coords;
  userPos = { lat: c.latitude, lng: c.longitude, accuracy: c.accuracy || 0, ts: Date.now() };
  const acc = Math.round(userPos.accuracy);
  $('ar-gps-text').textContent = acc ? `已定位（±${acc}m）` : '已定位附近區域';
  sensorState.gps = '已啟用';
  sensorState.accuracy = acc ? `±${acc}m` : '未知';
  updateSensorUI();
  renderAR();
}

function startGeoWatch() {
  if (geoWatchId != null || !navigator.geolocation) return;
  geoWatchId = navigator.geolocation.watchPosition((pos) => {
    applyUserPosition(pos);
  }, (err) => {
    console.warn('watchPosition error', err);
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
}

function stopGeoWatch() {
  if (geoWatchId != null && navigator.geolocation) {
    navigator.geolocation.clearWatch(geoWatchId);
    geoWatchId = null;
  }
}

async function requestOrientationPermission() {
  // iOS 13+ requires user gesture to call requestPermission
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      sensorState.compass = '請求權限中…';
      updateSensorUI();
      const res = await DeviceOrientationEvent.requestPermission();
      if (res === 'granted') {
        attachOrientation();
      } else {
        sensorState.compass = '已拒絕';
        updateSensorUI();
      }
    } else if (typeof DeviceOrientationEvent !== 'undefined') {
      attachOrientation();
    } else {
      sensorState.compass = '裝置不支援';
      updateSensorUI();
    }
  } catch (e) {
    console.warn('Orientation permission error', e);
    sensorState.compass = '啟用失敗';
    updateSensorUI();
  }
}

function attachOrientation() {
  if (orientationHandler) return;
  orientationHandler = (e) => {
    let heading = null;
    // iOS Safari: webkitCompassHeading (degrees from North)
    if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading;
      headingSource = 'webkit';
    } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
      // alpha: 0..360 (device-dependent). Use as approximate heading.
      heading = (360 - e.alpha) % 360;
      headingSource = 'alpha';
    }
    if (heading == null) return;
    headingDeg = normalizeDeg(heading);
    sensorState.compass = '已啟用';
    updateSensorUI();
    // subtle parallax for fallback mode
    const layer = $('ar-avatars-layer');
    if (layer && !userPos) {
      const shift = ((headingDeg % 60) - 30) * 0.3;
      layer.style.transform = `translateX(${shift}px)`;
    } else if (layer) {
      layer.style.transform = '';
    }
    // throttle render by small movement
    if (!attachOrientation._last || Math.abs(shortestAngleDiff(attachOrientation._last, headingDeg)) > 3) {
      attachOrientation._last = headingDeg;
      renderARAvatars();
    }
  };
  window.addEventListener('deviceorientation', orientationHandler, true);
  // also support absolute orientation where available
  window.addEventListener('deviceorientationabsolute', orientationHandler, true);
  sensorState.compass = '等待感測器…';
  updateSensorUI();
}

function detachOrientation(){
  if (!orientationHandler) return;
  window.removeEventListener('deviceorientation', orientationHandler, true);
  window.removeEventListener('deviceorientationabsolute', orientationHandler, true);
  orientationHandler = null;
}
/* ==================== EXPRESS WIZARD ==================== */
const DRAFT_KEY = 'spacewhisper_draft_v1';
let wiz = {
  step: 1,
  poseId: 'crouch',
  effectId: 'cloud',
  tags: [],
  fillIn: '',
  customFill: '',
  aiText: '',
  visibility: 'public',
  quickMode: false,
  editingPostId: null,
};

function saveDraft() {
  try {
    const data = { ...wiz, savedAt: nowISO() };
    // don't persist editingPostId as draft? keep it so edit draft survives refresh
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  } catch (e) {}
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch(e) {}
}

function openExpress(prefillPost = null) {
  const draft = loadDraft();
  const base = {
    step: 1,
    poseId: 'crouch',
    effectId: 'cloud',
    tags: [],
    fillIn: '',
    customFill: '',
    aiText: '',
    visibility: 'public',
    quickMode: false,
    editingPostId: null,
  };

  if (prefillPost) {
    wiz = {
      ...base,
      poseId: prefillPost.poseId || 'crouch',
      effectId: prefillPost.effectId || 'none',
      tags: [...(prefillPost.semanticTags || [])],
      fillIn: (prefillPost.fillInText && FILLIN_OPTIONS.includes(prefillPost.fillInText)) ? prefillPost.fillInText : '',
      customFill: (prefillPost.fillInText && !FILLIN_OPTIONS.includes(prefillPost.fillInText)) ? prefillPost.fillInText : '',
      aiText: prefillPost.message || '',
      visibility: prefillPost.isHiddenMode ? 'hidden' : 'public',
      editingPostId: prefillPost.id,
    };
    toast('正在編輯這則微語。', 'mint');
  } else if (draft && (draft.poseId || (draft.tags && draft.tags.length) || draft.customFill || draft.fillIn || draft.aiText)) {
    wiz = { ...base, ...draft, tags: Array.isArray(draft.tags) ? draft.tags : [] };
    toast('已恢復上次草稿。', 'mint');
  } else {
    wiz = { ...base };
  }

  $('custom-fill').value = wiz.customFill || '';
  $('fill-count').textContent = String(($('custom-fill').value || '').length);
  $('ai-suggestions').innerHTML = wiz.aiText
    ? `<button class="ai-suggestion selected" data-ai="${escapeHtml(wiz.aiText)}"><span class="ai-suggestion-radio"></span><span class="ai-suggestion-text">${escapeHtml(wiz.aiText)}</span></button><button class="ai-skip" id="btn-ai-skip" type="button">這次不留文字，也沒關係</button>`
    : '<p class="ai-placeholder">點擊「生成建議」，看看哪一句比較像此刻的你。</p>';
  // reset visibility radios
  $$('input[name="visibility"]').forEach(r => { r.checked = (r.value === wiz.visibility); });
  renderWizard();
  show($('modal-express'));
  document.body.style.overflow = 'hidden';
}

function openEditPost(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  if (post.authorUid !== state.user.uid && !(state.myPostIds||[]).includes(post.id)) {
    toast('只能編輯自己的微語。');
    return;
  }
  openExpress(post);
}

function closeModal(id) {
  hide($(id));
  // release body scroll if no other modal open
  const anyOpen = ['modal-express','modal-detail','modal-profile'].some(mid => !$(mid).classList.contains('hidden'));
  if (!anyOpen) document.body.style.overflow = '';
  // when closing detail, clear currentPostId
  if (id === 'modal-detail') currentPostId = null;
}

function renderWizard() {
  renderWizardStepper();
  renderPoseGrid();
  renderEffectGrid();
  renderTagPool();
  renderFillinChips();
  renderWizardPreview();
  renderPlacementSummary();
  syncWizardStep();
  syncQuickModeUI();
  saveDraft();
}

function renderWizardStepper() {
  $$('.stepper-step').forEach(btn => {
    const s = Number(btn.dataset.step);
    btn.classList.toggle('stepper-active', s === wiz.step);
    btn.classList.toggle('stepper-done', s < wiz.step);
  });
  $('wiz-step-indicator').textContent = `${wiz.step} / 3`;
  $('wiz-back').disabled = wiz.step === 1;
  $('wiz-next').textContent = wiz.step === 3 ? '留在這裡' : '下一步';
}

function syncWizardStep() {
  $$('.wiz-step').forEach(el => {
    el.classList.toggle('wiz-step-active', Number(el.dataset.step) === wiz.step);
  });
  // scroll modal body to top
  const body = document.querySelector('#modal-express .modal-body');
  if (body) body.scrollTop = 0;
}

function syncQuickModeUI() {
  const toggle = $('quick-mode-toggle');
  if (toggle) toggle.checked = !!wiz.quickMode;
  const quickBtn = $('wiz-quick-publish');
  if (quickBtn) quickBtn.textContent = wiz.editingPostId ? '儲存變更' : '快速發布';
  const nextBtn = $('wiz-next');
  if (nextBtn && wiz.step === 3) nextBtn.textContent = wiz.editingPostId ? '儲存變更' : '留在這裡';
}

function quickPublish() {
  // quick publish uses current selections; jump to publish directly
  if (!wiz.poseId) wiz.poseId = 'sit';
  publishPost();
}

function renderPoseGrid() {
  const grid = $('pose-grid');
  grid.innerHTML = POSES.map(p => `
    <button class="option-card ${wiz.poseId === p.id ? 'selected' : ''}" data-pose="${p.id}" aria-pressed="${wiz.poseId === p.id}">
      <span class="option-icon">${p.emoji}</span>
      <span class="option-label">${p.label}</span>
    </button>
  `).join('');
  grid.querySelectorAll('[data-pose]').forEach(btn => {
    btn.addEventListener('click', () => {
      wiz.poseId = btn.dataset.pose;
      renderPoseGrid();
      renderWizardPreview();
      renderPlacementSummary();
    });
  });
}

function renderEffectGrid() {
  const grid = $('effect-grid');
  grid.innerHTML = EFFECTS.map(e => `
    <button class="option-card ${wiz.effectId === e.id ? 'selected' : ''}" data-effect="${e.id}" aria-pressed="${wiz.effectId === e.id}">
      <span class="option-icon">${e.id === 'none' ? '<span style="font-size:22px;color:#B7C5BE;">∅</span>' : e.emoji}</span>
      <span class="option-label">${e.label}</span>
    </button>
  `).join('');
  grid.querySelectorAll('[data-effect]').forEach(btn => {
    btn.addEventListener('click', () => {
      wiz.effectId = btn.dataset.effect;
      renderEffectGrid();
      renderWizardPreview();
      renderPlacementSummary();
    });
  });
}

function renderWizardPreview() {
  const pose = getPose(wiz.poseId);
  const effect = getEffect(wiz.effectId);
  $('wiz-preview-glow').style.background = effect.glow;
  $('wiz-preview-effect').textContent = effect.id === 'none' ? '' : effect.emoji;
  $('wiz-avatar-figure').innerHTML = renderAvatarSVG({
    ...state.user.avatar,
    poseId: wiz.poseId
  }, { scale: 1 });
  $('wiz-preview-caption').textContent = `${pose.label}${effect.id !== 'none' ? ' · ' + effect.label : ''}`;
}

function renderTagPool() {
  const pool = $('tag-pool');
  pool.innerHTML = SEMANTIC_TAGS.map(tag => {
    const sel = wiz.tags.includes(tag);
    return `<button class="tag-chip ${sel ? 'selected' : ''}" data-tag="${escapeHtml(tag)}" aria-pressed="${sel}">${escapeHtml(tag)}</button>`;
  }).join('');
  pool.querySelectorAll('[data-tag]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      if (wiz.tags.includes(tag)) wiz.tags = wiz.tags.filter(t => t !== tag);
      else if (wiz.tags.length < 4) wiz.tags.push(tag);
      else { toast('最多選 4 個關鍵字就很夠了。'); return; }
      renderTagPool();
      renderPlacementSummary();
      saveDraft();
    });
  });
}

function renderFillinChips() {
  const wrap = $('fillin-chips');
  wrap.innerHTML = FILLIN_OPTIONS.map(opt => {
    const sel = wiz.fillIn === opt;
    return `<button class="fillin-chip ${sel ? 'selected' : ''}" data-fill="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
  }).join('');
  wrap.querySelectorAll('[data-fill]').forEach(btn => {
    btn.addEventListener('click', () => {
      wiz.fillIn = (wiz.fillIn === btn.dataset.fill) ? '' : btn.dataset.fill;
      // clear custom if chip chosen
      if (wiz.fillIn) { wiz.customFill = ''; $('custom-fill').value = ''; $('fill-count').textContent = '0'; }
      renderFillinChips();
      renderPlacementSummary();
      saveDraft();
    });
  });
}

function getFinalFillIn() {
  const custom = ($('custom-fill').value || '').trim();
  return custom || wiz.fillIn || '';
}

function generateAISuggestions() {
  const pose = getPose(wiz.poseId);
  const effect = getEffect(wiz.effectId);
  const tags = wiz.tags.length ? wiz.tags : ['#想靜靜'];
  const fill = getFinalFillIn();
  const loc = '這個地方';

  // Build gentle, short suggestions based on selections (local mock "AI")
  const t1 = tags[0] ? tags[0].replace('#','') : '想靜靜';
  const t2 = tags[1] ? tags[1].replace('#','') : (tags[0] ? '先待一下' : '放空一下');
  const fillPart = fill ? `，${fill}` : '';

  const suggestions = [
    `我在${loc}${pose.label.replace('中','')}，${t1}${fillPart}。`,
    `此刻有點${t1}，想先把自己留在這裡，不用多說什麼。`,
    `${t2}的一天${fill ? '，' + fill : ''}。如果你路過，知道我在就好。`
  ];

  // Deduplicate a bit and keep 2-3
  const unique = Array.from(new Set(suggestions)).slice(0, 3);
  const container = $('ai-suggestions');
  container.innerHTML = unique.map((s, i) => `
    <button class="ai-suggestion ${wiz.aiText === s ? 'selected' : ''}" data-ai="${escapeHtml(s)}">
      <span class="ai-suggestion-radio"></span>
      <span class="ai-suggestion-text">${escapeHtml(s)}</span>
    </button>
  `).join('') + `
    <button class="ai-skip" id="btn-ai-skip" type="button">這次不留文字，也沒關係</button>
  `;

  container.querySelectorAll('[data-ai]').forEach(btn => {
    btn.addEventListener('click', () => {
      wiz.aiText = btn.dataset.ai;
      // re-render selection state
      container.querySelectorAll('.ai-suggestion').forEach(b => b.classList.toggle('selected', b.dataset.ai === wiz.aiText));
      renderPlacementSummary();
      saveDraft();
    });
  });
  const skip = $('btn-ai-skip');
  if (skip) skip.addEventListener('click', () => {
    wiz.aiText = '';
    container.querySelectorAll('.ai-suggestion').forEach(b => b.classList.remove('selected'));
    renderPlacementSummary();
    saveDraft();
    toast('已選擇不留文字。');
  });
}
function renderPlacementSummary() {
  const pose = getPose(wiz.poseId);
  const effect = getEffect(wiz.effectId);
  const fill = getFinalFillIn();
  const msg = wiz.aiText || (fill ? `把分身放在這裡，是因為此刻覺得${fill}。` : '（這次先不留文字，也很好。）');

  $('placement-avatar').innerHTML = `
    <div style="position:relative;width:140px;height:150px;display:flex;align-items:flex-end;justify-content:center;">
      <div style="position:absolute;top:0;left:50%;transform:translateX(-50%);font-size:28px;z-index:3;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.06));">${effect.id !== 'none' ? effect.emoji : ''}</div>
      ${renderAvatarSVG({ ...state.user.avatar, poseId: wiz.poseId }, { scale: 0.78, hideMode: wiz.visibility === 'hidden' })}
    </div>
  `;
  $('placement-pose').textContent = `${pose.label}${effect.id !== 'none' ? ' · ' + effect.label : ''}`;
  $('placement-tags').innerHTML = wiz.tags.map(t => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('');
  $('placement-text').textContent = msg;
  $('placement-loc-text').textContent = selectedMapSpot ? `${selectedMapSpot.label}（地圖放置點）` : (pickLocationName() + ' · 附近');
}

function pickLocationName() {
  // pick a friendly name; in a real app this would be reverse geocoded
  const names = ['圖書館附近', '草地旁', '湖畔邊', '小徑轉角', '樹下長椅旁', '活動中心附近'];
  // deterministic-ish by time so it feels stable within a session
  return names[Math.floor((Date.now() / 600000) % names.length)];
}

function mapXYToLatLng(x, y) {
  // demo mapping: map viewBox 1000x700 -> campus-like lat/lng range
  const lat = 22.9995 - (y / 700) * 0.006;   // top ~22.9995, bottom ~22.9935
  const lng = 120.2200 + (x / 1000) * 0.010; // left ~120.2200, right ~120.2300
  return { lat, lng };
}

function nearestLocationName(x, y) {
  let best = null, bestD = Infinity;
  MAP_LOCATIONS.forEach(l => {
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < bestD) { bestD = d; best = l; }
  });
  return best ? best.name : '校園角落';
}

function setSelectedMapSpot(x, y) {
  x = Math.max(20, Math.min(980, x));
  y = Math.max(20, Math.min(680, y));
  const { lat, lng } = mapXYToLatLng(x, y);
  selectedMapSpot = { x, y, lat, lng, label: nearestLocationName(x, y), pickedAt: nowISO() };
  renderMap();
  renderPlacementSummary();
  renderDemoPanel();
  toast(`已選擇放置點：${selectedMapSpot.label}`, 'mint');
}

function checkGeofence(lat, lng) {
  for (const z of GEOFENCE_BLOCKS) {
    const d = haversineMeters({lat,lng}, {lat:z.lat, lng:z.lng});
    if (d <= z.radius) return { blocked: true, zone: z, distance: Math.round(d) };
  }
  return { blocked: false };
}

function publishPost() {
  const pose = getPose(wiz.poseId);
  const effect = getEffect(wiz.effectId);
  const fill = getFinalFillIn();
  const msg = wiz.aiText || (fill ? `把分身放在這裡，是因為此刻覺得${fill}。` : '');
  const loc = pickLocationName();

  // Determine coordinates: prefer user-picked map spot (demo mode), else real GPS, else fallback.
  let lat, lng, locationSource, forcedMapX, forcedMapY;
  const privacy = getPrivacySettings();
  if (selectedMapSpot) {
    lat = selectedMapSpot.lat;
    lng = selectedMapSpot.lng;
    locationSource = 'map_pick';
    forcedMapX = selectedMapSpot.x;
    forcedMapY = selectedMapSpot.y;
    $('geofence-status').textContent = `目前狀態：使用地圖點選放置點（${selectedMapSpot.label}），不檢查定位精度/圍欄。`;
  } else if (userPos) {
    lat = userPos.lat;
    lng = userPos.lng;
    locationSource = 'gps';
    const acc = Math.round(userPos.accuracy || 0);

    // Accuracy threshold gate
    if (acc && acc > PUBLISH_ACCURACY_LIMIT_M) {
      toast(`定位精度不足（±${acc}m，需 ≤ ${PUBLISH_ACCURACY_LIMIT_M}m）。請到空曠處或稍等 GPS 穩定後再試。`);
      $('geofence-status').textContent = `目前狀態：定位精度不足（±${acc}m），已阻擋發布。`;
      return;
    }

    const gf = checkGeofence(lat, lng);
    if (gf.blocked) {
      toast(`這裡是敏感區域（${gf.zone.label}），請移到附近公共空間再留下微語。`, '');
      $('geofence-status').textContent = `目前狀態：偵測到敏感區域「${gf.zone.label}」，已阻擋發布。`;
      return;
    }

    if (acc && acc > PUBLISH_ACCURACY_WARN_M) {
      toast(`定位精度一般（±${acc}m），已允許發布但位置可能略有偏移。`);
    }
    const gfNote = GEOFENCE_BLOCKS.length === 0 ? '（尚未設定真實圍欄座標）' : '';
    $('geofence-status').textContent = `目前狀態：位置可用（±${acc || '?'}m），已通過地理圍欄檢查${gfNote}。`;
  } else {
    // simulated fallback location with small jitter
    lat = SAFE_FALLBACK_LOCATION.lat + (Math.random() - 0.5) * 0.002;
    lng = SAFE_FALLBACK_LOCATION.lng + (Math.random() - 0.5) * 0.002;
    locationSource = 'simulated';
    $('geofence-status').textContent = '目前狀態：使用模擬位置（未取得 GPS，未套用真實圍欄）。';
  }

  // Fuzzy for storage/display when enabled (keep real for own local distance calc)
  const storeLat = privacy.fuzzyLocation ? fuzzyCoord(lat) : lat;
  const storeLng = privacy.fuzzyLocation ? fuzzyCoord(lng) : lng;

  // Place near center-ish on map with slight randomness, unless map spot picked
  const base = MAP_LOCATIONS[Math.floor(Math.random() * MAP_LOCATIONS.length)];
  const jitter = () => (Math.random() - 0.5) * 40;
  const finalMapX = forcedMapX != null ? forcedMapX : Math.max(80, Math.min(920, base.x + jitter()));
  const finalMapY = forcedMapY != null ? forcedMapY : Math.max(100, Math.min(620, base.y + jitter()));
  const existing = wiz.editingPostId ? state.posts.find(p => p.id === wiz.editingPostId) : null;
  const post = {
    id: existing ? existing.id : makeId(),
    authorUid: state.user.uid,
    nickname: state.user.nickname || '匿名分身',
    poseId: wiz.poseId,
    effectId: wiz.effectId,
    semanticTags: [...wiz.tags],
    fillInText: fill,
    message: msg,
    isHiddenMode: wiz.visibility === 'hidden',
    locationName: selectedMapSpot ? selectedMapSpot.label : (existing ? (existing.locationName || loc) : loc),
    lat: existing && typeof existing.lat === 'number' ? existing.lat : storeLat,
    lng: existing && typeof existing.lng === 'number' ? existing.lng : storeLng,
    locationSource: existing ? (existing.locationSource || locationSource) : locationSource,
    mapX: existing && !selectedMapSpot ? existing.mapX : finalMapX,
    mapY: existing && !selectedMapSpot ? existing.mapY : finalMapY,
    ar: existing ? existing.ar : { x: 30 + Math.random() * 40, y: 40 + Math.random() * 25, dist: 5 + Math.round(Math.random() * 20) },
    createdAt: existing ? existing.createdAt : nowISO(),
    updatedAt: nowISO(),
    reactions: existing ? (existing.reactions || []) : [],
    reports: existing ? (existing.reports || []) : [],
    avatar: { ...state.user.avatar }
  };

  if (existing) {
    state.posts = state.posts.map(p => p.id === existing.id ? post : p);
  } else {
    state.posts.unshift(post);
    state.myPostIds.unshift(post.id);
  }
  saveState();
  logActivity(existing ? 'edit' : 'publish', existing ? '編輯了一則微語' : '發布了一則微語', { postId: post.id });
  syncPostToCloud(post).catch(console.warn);
  clearDraft();

  closeModal('modal-express');
  renderAll();

  toast(existing ? '已更新這則微語。' : (wiz.visibility === 'hidden' ? '已悄悄把分身藏在這裡。' : '你的微語已留在這個地方。'), 'mint');
  // 發布成功特效：優先顯示在地圖上的實際放置位置
  if (post.mapX != null && post.mapY != null) {
    switchView('map');
  }
  requestAnimationFrame(() => {
    const spot = getMapScreenPoint(post.mapX, post.mapY);
    if (spot) {
      burstAt(spot.x, spot.y, ['✨', '🍃', '💚', '🫧']);
      pulseMapSpot(post.mapX, post.mapY);
    } else {
      burstAt(window.innerWidth / 2, window.innerHeight / 2, ['✨', '🍃', '💚', '🫧']);
    }
  });
}

function wireWizard() {
  $('btn-open-express').addEventListener('click', () => openExpress(null));

  $('wiz-back').addEventListener('click', () => {
    if (wiz.step > 1) { wiz.step--; renderWizardStepper(); syncWizardStep(); renderPlacementSummary(); saveDraft(); }
  });
  $('wiz-next').addEventListener('click', () => {
    if (wiz.quickMode && wiz.step === 1) { quickPublish(); return; }
    if (wiz.step < 3) {
      wiz.step++;
      renderWizardStepper();
      syncWizardStep();
      renderPlacementSummary();
      saveDraft();
    } else {
      publishPost();
    }
  });

  const quickBtn = $('wiz-quick-publish');
  if (quickBtn) quickBtn.addEventListener('click', () => quickPublish());

  const quickToggle = $('quick-mode-toggle');
  if (quickToggle) quickToggle.addEventListener('change', (e) => {
    wiz.quickMode = !!e.target.checked;
    saveDraft();
    syncQuickModeUI();
    toast(wiz.quickMode ? '快速模式：選好姿態/氣場後可直接發布。' : '已關閉快速模式。');
  });

  const clearDraftBtn = $('btn-clear-draft');
  if (clearDraftBtn) clearDraftBtn.addEventListener('click', () => {
    clearDraft();
    openExpress(null);
    toast('已清除草稿。');
  });

  // stepper clickable (backwards or to done steps)
  $$('.stepper-step').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.step);
      if (target <= wiz.step) {
        wiz.step = target;
        renderWizardStepper();
        syncWizardStep();
        renderPlacementSummary();
        saveDraft();
      }
    });
  });

  // custom fill input
  $('custom-fill').addEventListener('input', (e) => {
    const v = e.target.value.slice(0, 24);
    if (e.target.value !== v) e.target.value = v;
    wiz.customFill = v;
    $('fill-count').textContent = String(v.length);
    if (v.trim()) { wiz.fillIn = ''; renderFillinChips(); }
    renderPlacementSummary();
    saveDraft();
  });

  // AI generate
  $('btn-generate').addEventListener('click', () => {
    generateAISuggestions();
  });

  // visibility radios
  $$('input[name="visibility"]').forEach(r => {
    r.addEventListener('change', () => {
      wiz.visibility = r.value;
      renderPlacementSummary();
      saveDraft();
    });
  });
}
/* ==================== DETAIL / REACTIONS ==================== */
function openDetail(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  currentPostId = postId;
  renderDetail(post);
  renderDetailAdminActions(post);
  show($('modal-detail'));
  document.body.style.overflow = 'hidden';
}

function renderDetailAdminActions(post) {
  const host = $('detail-reply') || $('modal-detail');
  if (!host) return;
  let box = $('detail-admin-actions');
  if (!box) {
    box = document.createElement('div');
    box.id = 'detail-admin-actions';
    box.style.marginTop = '10px';
    host.appendChild(box);
  }
  const saved = (state.savedPostIds || []).includes(post.id);
  const adminHtml = ADMIN_MODE ? `<button class="admin-hide-btn" id="btn-admin-hide-post" type="button">${post.adminHidden ? '取消隱藏此微語（管理）' : '隱藏此微語（管理）'}</button>` : '';
  box.style.display = 'block';
  box.innerHTML = `
    <div class="social-action-row">
      <button class="social-btn ${saved ? 'is-active' : ''}" id="btn-save-post" type="button">${saved ? '🔖 已珍藏' : '🔖 珍藏'}</button>
      <button class="social-btn" id="btn-copy-link" type="button">🔗 複製此微語連結</button>
      ${adminHtml}
    </div>
  `;
  const saveBtn = $('btn-save-post');
  if (saveBtn) saveBtn.onclick = () => toggleSavePost(post.id);
  const copyBtn = $('btn-copy-link');
  if (copyBtn) copyBtn.onclick = () => copyPostLink(post.id);
  const adminBtn = $('btn-admin-hide-post');
  if (adminBtn) adminBtn.onclick = () => { toggleAdminHidePost(post.id); closeModal('modal-detail'); };
}

function toggleSavePost(postId) {
  ensureCollections();
  const idx = state.savedPostIds.indexOf(postId);
  if (idx >= 0) {
    state.savedPostIds.splice(idx, 1);
    logActivity('unsave', '取消珍藏一則微語', { postId });
    toast('已取消珍藏。');
  } else {
    state.savedPostIds.unshift(postId);
    logActivity('save', '珍藏了一則微語', { postId });
    toast('已加入珍藏。', 'mint');
  }
  saveState();
  const post = state.posts.find(p=>p.id===postId);
  if (post) renderDetailAdminActions(post);
  renderProfile();
}

async function copyPostLink(postId) {
  const url = new URL(location.href);
  url.searchParams.set('post', postId);
  try {
    await navigator.clipboard.writeText(url.toString());
    logActivity('copy', '複製了一則微語連結', { postId });
    saveState();
    toast('連結已複製。', 'mint');
  } catch (e) {
    toast('此瀏覽器不支援自動複製，請手動複製網址。');
  }
}

function renderDetail(post) {
  const pose = getPose(post.poseId);
  const effect = getEffect(post.effectId);

  $('detail-name').textContent = post.nickname || '匿名分身';
  $('detail-time').textContent = timeAgo(post.createdAt);
  $('detail-pose-line').textContent = `${pose.label}${effect.id !== 'none' ? ' · ' + effect.label : ''}${post.isHiddenMode ? ' · 躲貓貓中' : ''}`;

  const glow = $('detail-glow');
  glow.style.background = effect.glow;
  $('detail-avatar').innerHTML = renderAvatarSVG({ ...(post.avatar || state.user.avatar), poseId: post.poseId }, { scale: 0.72, hideMode: post.isHiddenMode });
  $('detail-effect-badge').textContent = effect.id !== 'none' ? effect.emoji : '';

  $('detail-tags').innerHTML = (post.semanticTags || []).map(t => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('');

  const fill = post.fillInText || '';
  const msg = post.message || (fill ? `把分身放在這裡，是因為此刻覺得${fill}。` : '這次沒有留下文字，但心情已經在這裡了。');
  $('detail-text').textContent = msg;
  $('detail-location').querySelector('span').textContent = (post.locationName || '附近') + (post.isHiddenMode ? '（躲貓貓模式）' : '');

  // reactions
  renderReactionGrid(post);

  // reply
  $('reply-input').value = '';
  renderReplyThread(post);
}

function renderReplyThread(post) {
  const host = $('reply-thread');
  if (!host) return;
  const replies = (post.replies || []).slice();
  host.innerHTML = `
    <div class="reply-thread-title">💬 安心回覆串（${replies.length}）</div>
    ${replies.length ? replies.map(r => `
      <div class="reply-item">
        <span class="reply-icon">${r.by === state.user.uid ? '🙂' : '🌿'}</span>
        <div>
          <div class="reply-text">${escapeHtml(r.text)}</div>
          <div class="reply-meta">${r.by === state.user.uid ? '我' : '匿名分身'} · ${timeAgo(r.at)}</div>
        </div>
      </div>
    `).join('') : '<p class="reply-empty">還沒有人回覆，留下第一句溫柔的話吧。</p>'}
  `;
}

function renderReactionGrid(post) {
  const grid = $('reaction-grid');
  // count reactions by type
  const counts = {};
  (post.reactions || []).forEach(r => { counts[r.type] = (counts[r.type] || 0) + 1; });
  const mySent = new Set((post.reactions || []).filter(r => r.by === state.user.uid).map(r => r.type));

  grid.innerHTML = REACTIONS.map(r => {
    const count = counts[r.id] || 0;
    const sent = mySent.has(r.id);
    return `
      <button class="reaction-btn ${sent ? 'sent' : ''}" data-reaction="${r.id}" aria-pressed="${sent}">
        <span class="reaction-emoji">${r.emoji}</span>
        <span class="reaction-label">${r.label}${count ? ' ' + count : ''}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-reaction]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      sendReaction(post.id, btn.dataset.reaction, e);
    });
  });
}

function sendReaction(postId, reactionId, evt) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  const r = getReaction(reactionId);
  post.reactions = post.reactions || [];
  // toggle off if already sent by me
  const existingIdx = post.reactions.findIndex(x => x.type === reactionId && x.by === state.user.uid);
  if (existingIdx >= 0) {
    post.reactions.splice(existingIdx, 1);
    logActivity('reaction', '取消了一個共鳴', { postId, reactionId });
    saveState();
    renderDetail(post);
    renderMap();
    renderNearbyList();
    renderAR();
    toast(`收回了${r.label}。`);
    return;
  }
  post.reactions.push({ type: reactionId, by: state.user.uid, at: nowISO() });
  logActivity('reaction', '送出了一個共鳴', { postId, reactionId });

  // Add to inbox if it's someone else's post (or also if it's own for demo visibility)
  if (post.authorUid !== state.user.uid) {
    // In a real app this would go to post owner; in demo we just show feedback
  } else {
    // if it's the user's own post (demo/testing), still add a note to inbox? no.
  }
  // For demo: also create an inbox entry for the post owner conceptually by adding to our own inbox
  // when someone "sends" to a seeded post. We'll simulate: add inbox note for "me" when reacting to others? No.
  // Better: when user publishes posts, seed some reactions later? Simpler: just give feedback.
  // We'll add a "sent" record in inbox as "你送出了..." for traceability.
  state.inbox.unshift({
    id: makeId(),
    type: 'sent_reaction',
    postId: post.id,
    reactionId,
    toName: post.nickname || '匿名分身',
    message: `你對${post.nickname || '一位分身'}${r.msg}。`,
    createdAt: nowISO(),
    read: true
  });

  saveState();
  syncReactionToCloud(postId, r).catch(console.warn);
  renderDetail(post);
  renderMap();
  renderNearbyList();
  renderAR();
  updateNotifBadge();

  // burst animation near button
  const rect = evt.currentTarget.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  burstAt(x, y, [r.emoji, '✨', '💛']);
  toast(`${r.msg}，不用說話也沒關係。`, 'mint');
}

function sendReply() {
  const post = state.posts.find(p => p.id === currentPostId);
  if (!post) return;
  const input = $('reply-input');
  const text = (input.value || '').trim();
  if (!text) { toast('先寫一句短短的話，或直接送一個小道具也可以。'); return; }

  post.replies = post.replies || [];
  post.replies.push({ by: state.user.uid, text, at: nowISO() });
  logActivity('reply', '留下了一句安心回覆', { postId: post.id });

  state.inbox.unshift({
    id: makeId(),
    type: 'sent_reply',
    postId: post.id,
    toName: post.nickname || '匿名分身',
    message: `你留了一句話給${post.nickname || '一位分身'}：「${text}」`,
    createdAt: nowISO(),
    read: true
  });

  saveState();
  input.value = '';
  renderReplyThread(post);
  updateNotifBadge();
  toast('已輕輕留下一句話。', 'mint');

  const rect = $('btn-send-reply').getBoundingClientRect();
  burstAt(rect.left + rect.width/2, rect.top, ['💬', '✨', '🍃']);
}

/* ==================== PROFILE / WARDROBE ==================== */
let currentPTab = 'wardrobe';
// 展示用：使用者在地圖上點選的化身放置點（無真實定位時使用）
let selectedMapSpot = null; // { x, y, lat, lng, label, pickedAt }

function openProfile(tab = 'wardrobe') {
  currentPTab = tab;
  renderProfile();
  show($('modal-profile'));
  document.body.style.overflow = 'hidden';
}

function renderProfile() {
  // tabs
  $$('.profile-tab').forEach(btn => {
    btn.classList.toggle('profile-tab-active', btn.dataset.ptab === currentPTab);
  });
  $$('.ptab-panel').forEach(p => {
    p.classList.toggle('ptab-active', p.dataset.ptab === currentPTab);
  });

  renderWardrobe();
  renderFootprints();
  renderSaved();
  renderActivity();
  renderWeekly();
  renderInbox();
}

function renderSaved() {
  const list = $('saved-list');
  const empty = $('saved-empty');
  if (!list) return;
  ensureCollections();
  const posts = state.savedPostIds.map(id => state.posts.find(p=>p.id===id)).filter(Boolean);
  if (empty) empty.classList.toggle('hidden', posts.length > 0);
  list.innerHTML = posts.map(p => {
    const emoji = getPose(p.poseId).emoji;
    const msg = p.message || (p.fillInText ? `此刻覺得${p.fillInText}` : '留下一個沒有文字的微語');
    return `
      <div class="saved-card" data-saved-post-id="${p.id}">
        <span class="saved-emoji">${emoji}</span>
        <div class="saved-main">
          <div class="saved-name">${escapeHtml(p.nickname || '匿名分身')} · ${escapeHtml(p.locationName || '校園角落')}</div>
          <div class="saved-msg">${escapeHtml(msg)}</div>
          <div class="saved-time">${timeAgo(p.createdAt)}</div>
        </div>
        <button class="social-btn" data-unsave-id="${p.id}" type="button">取消珍藏</button>
      </div>`;
  }).join('') || '';
  list.querySelectorAll('[data-saved-post-id]').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-unsave-id]')) return;
      openDetail(card.dataset.savedPostId);
    });
  });
  list.querySelectorAll('[data-unsave-id]').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggleSavePost(btn.dataset.unsaveId); renderSaved(); });
  });
}

function renderActivity() {
  const list = $('activity-list');
  const empty = $('activity-empty');
  if (!list) return;
  ensureCollections();
  const items = state.activityLog.slice(0, 40);
  if (empty) empty.classList.toggle('hidden', items.length > 0);
  const iconMap = { publish:'✍️', edit:'🪄', delete:'🗑️', save:'🔖', unsave:'📤', reaction:'💚', copy:'🔗', report:'🚩', reply:'💬', follow:'#️⃣', feed:'🏠' };
  list.innerHTML = items.map(a => `
    <div class="activity-item">
      <div class="activity-icon">${iconMap[a.type] || '•'}</div>
      <div class="activity-main">
        <div class="activity-text">${escapeHtml(a.text || a.type)}</div>
        <div class="activity-time">${timeAgo(a.createdAt)}</div>
      </div>
    </div>
  `).join('') || '';
}

function renderWeekly() {
  const card = $('weekly-card');
  if (!card) return;
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const recent = state.posts.filter(p => {
    const t = new Date(p.createdAt).getTime();
    return !isNaN(t) && (now - t) <= weekMs;
  });
  const mine = recent.filter(p => p.authorUid === state.user.uid || (state.myPostIds||[]).includes(p.id));
  const tagCounts = new Map();
  recent.forEach(p => (p.semanticTags||[]).forEach(t => tagCounts.set(t, (tagCounts.get(t)||0)+1)));
  const top = [...tagCounts.entries()].sort((a,b)=>b[1]-a[1])[0];
  const reactions = recent.reduce((sum,p)=>sum + (p.reactions||[]).length, 0);
  const saves = (state.savedPostIds||[]).length;
  card.innerHTML = `
    <div class="weekly-kicker">THIS WEEK · 近 7 天</div>
    <h3 class="weekly-title">你的校園心情小結</h3>
    <div class="weekly-grid">
      <div class="weekly-stat"><div class="weekly-stat-num">${mine.length}</div><div class="weekly-stat-label">我留下的微語</div></div>
      <div class="weekly-stat"><div class="weekly-stat-num">${recent.length}</div><div class="weekly-stat-label">Their moments</div></div>
      <div class="weekly-stat"><div class="weekly-stat-num">${reactions}</div><div class="weekly-stat-label">收到的共鳴</div></div>
    </div>
    <div class="weekly-top-tag">${top ? `本週最常出現的標籤：${escapeHtml(top[0])}（${top[1]} 次）` : '本週還沒有標籤資料，沒關係。'}</div>
    <div class="weekly-top-tag">珍藏的微語：${saves} 則 · 這只是一張回顧卡，不為心情打分數。</div>
  `;
}

function renderWardrobe() {
  // preview
  $('wardrobe-avatar-figure').innerHTML = renderAvatarSVG({ ...state.user.avatar, poseId: 'sit' }, { scale: 1 });
  $('nickname-input').value = state.user.nickname || '';

  // hair options
  const hairGrid = $('hair-grid');
  hairGrid.innerHTML = HAIRS.map(h => `
    <button class="option-card ${state.user.avatar.hair === h.id ? 'selected' : ''}" data-hair="${h.id}">
      <span class="option-icon">${h.emoji}</span>
      <span class="option-label">${h.label}</span>
    </button>
  `).join('');
  hairGrid.querySelectorAll('[data-hair]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.user.avatar.hair = btn.dataset.hair;
      renderWardrobe();
      renderTopbarAvatar();
    });
  });

  // outfits
  const outfitGrid = $('outfit-grid');
  outfitGrid.innerHTML = OUTFITS.map(o => `
    <button class="option-card ${state.user.avatar.outfit === o.id ? 'selected' : ''}" data-outfit="${o.id}">
      <span class="option-icon">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M7 7l5-3 5 3 2 4-3 1v7a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-7l-3-1 2-4z" fill="${o.color}" stroke="#8A9691" stroke-width="1.2"/>
        </svg>
      </span>
      <span class="option-label">${o.label}</span>
    </button>
  `).join('');
  outfitGrid.querySelectorAll('[data-outfit]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.user.avatar.outfit = btn.dataset.outfit;
      renderWardrobe();
      renderTopbarAvatar();
    });
  });

  // accessories
  const accGrid = $('acc-grid');
  accGrid.innerHTML = ACCS.map(a => `
    <button class="option-card ${state.user.avatar.acc === a.id ? 'selected' : ''}" data-acc="${a.id}">
      <span class="option-icon">${a.emoji === '—' ? '<span style="font-size:20px;color:#AAB5B0;">—</span>' : a.emoji}</span>
      <span class="option-label">${a.label}</span>
    </button>
  `).join('');
  accGrid.querySelectorAll('[data-acc]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.user.avatar.acc = btn.dataset.acc;
      renderWardrobe();
      renderTopbarAvatar();
    });
  });
}

function saveAvatar() {
  const name = ($('nickname-input').value || '').trim().slice(0, 16);
  state.user.nickname = name || '匿名分身';
  saveState();
  renderTopbarAvatar();
  renderNearbyList();
  renderAR();
  renderMap();
  const msg = $('avatar-save-msg');
  msg.textContent = '已儲存你的分身。';
  toast('分身已更新。', 'mint');
  setTimeout(() => { msg.textContent = ''; }, 2200);
}

function renderFootprints() {
  const list = $('footprints-list');
  const empty = $('footprints-empty');
  const mine = state.posts.filter(p => p.authorUid === state.user.uid || (state.myPostIds || []).includes(p.id)).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (mine.length === 0) {
    list.innerHTML = '';
    show(empty);
    return;
  }
  hide(empty);
  list.innerHTML = mine.map(p => {
    const pose = getPose(p.poseId);
    const effect = getEffect(p.effectId);
    const msg = p.message || (p.fillInText ? `把分身放在這裡，是因為此刻覺得${p.fillInText}。` : '（沒有留下文字）');
    const tags = (p.semanticTags || []).map(t => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('');
    const reactionSummary = summarizeReactions(p.reactions || []);
    return `
      <div class="footprint-card" data-post-id="${p.id}">
        <div class="footprint-avatar">${pose.emoji}</div>
        <div class="footprint-body">
          <div class="footprint-top">
            <span class="footprint-title">${escapeHtml(pose.label)}${effect.id !== 'none' ? ' · ' + effect.emoji : ''}${p.isHiddenMode ? ' <span style="color:#96A59F;font-size:12px;">(躲貓貓)</span>' : ''}</span>
            <span class="footprint-time">${timeAgo(p.createdAt)}</span>
          </div>
          <p class="footprint-loc">📍 ${escapeHtml(p.locationName || '附近')}</p>
          <p class="footprint-msg">${escapeHtml(msg)}</p>
          ${tags ? `<div class="footprint-tags">${tags}</div>` : ''}
          ${reactionSummary ? `<div class="footprint-reactions">${reactionSummary}</div>` : '<p style="font-size:12px;color:#9AA5A0;">還沒有收到共鳴，這也沒關係。</p>'}
          <div class="footprint-actions">
            <button class="btn-small btn-small-ghost" data-edit-post="${p.id}" type="button">編輯</button>
            <button class="btn-small btn-small-danger" data-delete-post="${p.id}" type="button">刪除</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-edit-post]').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); openEditPost(btn.dataset.editPost); });
  });
  list.querySelectorAll('[data-delete-post]').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); deleteMyPost(btn.dataset.deletePost); });
  });
}

function deleteMyPost(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  if (post.authorUid !== state.user.uid && !(state.myPostIds||[]).includes(postId)) {
    toast('只能刪除自己的微語。'); return;
  }
  if (!confirm('確定要刪除這則微語嗎？此動作無法復原。')) return;
  state.posts = state.posts.filter(p => p.id !== postId);
  state.myPostIds = (state.myPostIds||[]).filter(id => id !== postId);
  state.savedPostIds = (state.savedPostIds||[]).filter(id => id !== postId);
  state.inbox = (state.inbox||[]).filter(n => n.postId !== postId);
  logActivity('delete', '刪除了一則微語', { postId });
  saveState();
  deletePostFromCloud(postId).catch(console.warn);
  renderAll();
  toast('微語已刪除。', 'mint');
}

async function deletePostFromCloud(postId) {
  if (!fb.enabled || !fb.user) return;
  try {
    await fb.db.collection('posts').doc(postId).delete();
  } catch (e) { console.warn('deletePostFromCloud failed', e); }
}

function summarizeReactions(reactions) {
  if (!reactions || reactions.length === 0) return '';
  const counts = {};
  reactions.forEach(r => { counts[r.type] = (counts[r.type] || 0) + 1; });
  return Object.entries(counts).map(([type, count]) => {
    const r = getReaction(type);
    return `<span class="reaction-pill">${r.emoji} ${escapeHtml(r.label)} ${count}</span>`;
  }).join('');
}

function renderInbox() {
  const list = $('inbox-list');
  const empty = $('inbox-empty');
  const items = state.inbox.slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (items.length === 0) {
    list.innerHTML = `
      <div class="inbox-card">
        <div class="inbox-icon">🫧</div>
        <div class="inbox-body">
          <p class="inbox-title">歡迎來到空間微語。當有人對你的微語送出小道具，會在這裡溫柔地通知你。</p>
          <p class="inbox-meta">系統小提醒</p>
        </div>
      </div>
    `;
    hide(empty);
    $('inbox-count').textContent = '0';
    return;
  }
  hide(empty);
  list.innerHTML = items.map(n => {
    const icon = n.type === 'sent_reply' ? '💬' : (n.reactionId ? getReaction(n.reactionId).emoji : '💌');
    return `
      <div class="inbox-card">
        <div class="inbox-icon">${icon}</div>
        <div class="inbox-body">
          <p class="inbox-title">${escapeHtml(n.message)}</p>
          <p class="inbox-meta">${timeAgo(n.createdAt)}</p>
        </div>
      </div>
    `;
  }).join('');
}

/* ==================== REPORT / PRIVACY ACTIONS ==================== */
function reportCurrentPost() {
  const post = state.posts.find(p => p.id === currentPostId);
  if (!post) return;
  const reason = prompt('請簡短描述檢舉原因（例如：不當內容、騷擾、垃圾訊息）：', '不當內容');
  if (reason === null) return;
  const trimmed = (reason || '').trim().slice(0, 120) || '不當內容';
  post.reports = post.reports || [];
  post.reports.push({ by: state.user.uid, reason: trimmed, at: nowISO() });
  logActivity('report', '回報了一則微語', { postId: post.id });
  post.hiddenByReport = true; // hide locally for demo safety
  state.inbox.unshift({ id: makeId(), type:'report', message:`你已檢舉一則微語（原因：${trimmed}）。我們已在本機隱藏該內容。`, createdAt: nowISO(), read:false });
  saveState();
  syncReportToCloud(post.id, trimmed).catch(console.warn);
  closeModal('modal-detail');
  renderAll();
  toast('已收到檢舉，該內容已在本機隱藏。', 'mint');
}

function exportMyData() {
  const data = {
    exportedAt: nowISO(),
    user: state.user,
    myPosts: state.posts.filter(p => p.authorUid === state.user.uid),
    inbox: state.inbox,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'spacewhisper-my-data.json'; a.click();
  URL.revokeObjectURL(url);
  toast('已匯出你的資料。', 'mint');
}

function clearMyData() {
  if (!confirm('確定要清除本機資料嗎？這會移除本機的分身、足跡與設定。')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  renderAll();
  closeModal('modal-profile');
  toast('已清除本機資料。', 'mint');
}

/* ==================== WIRING & INIT ==================== */
function wireUI() {
  // Onboarding
  $('btn-start-ar').addEventListener('click', async () => {
    // 無 AR 展示版：改為進入地圖模式
    enterApp('map');
    toast('目前版本為無 AR 展示版，已帶你進入地圖模式。', 'mint');
  });
  $('btn-start-map').addEventListener('click', async () => {
    enterApp('map');
    if (!AR_ENABLED) {
      // 展示模式不強制要求定位
      $('demo-point-value') && renderDemoPanel();
      return;
    }
    await requestLocation();
  });

  // Nav
  $$('.nav-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const view = btn.dataset.view;
      switchView(view);
      if (view === 'ar') {
        // try to start camera if not running (gentle, may be blocked if no gesture context sometimes; but click is gesture)
        if (!cameraStream) {
          await requestOrientationPermission();
          await startCamera();
          await requestLocation();
        }
      }
    });
  });

  // Express wizard
  wireWizard();

  // Detail modal close
  $('detail-backdrop').addEventListener('click', () => closeModal('modal-detail'));
  $('express-backdrop').addEventListener('click', () => closeModal('modal-express'));
  $('profile-backdrop').addEventListener('click', () => closeModal('modal-profile'));
  $$('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  // reply
  $('btn-send-reply').addEventListener('click', sendReply);
  $('reply-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); sendReply(); }
  });

  // profile
  $('btn-profile').addEventListener('click', () => openProfile('wardrobe'));
  $('btn-notif').addEventListener('click', () => {
    // mark all read
    state.inbox.forEach(n => n.read = true);
    saveState();
    updateNotifBadge();
    openProfile('inbox');
  });

  $$('.profile-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPTab = btn.dataset.ptab;
      renderProfile();
    });
  });

  $('btn-save-avatar').addEventListener('click', saveAvatar);
  $('nickname-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveAvatar(); }
  });

  // retry camera
  $('btn-retry-camera').addEventListener('click', async () => {
    await requestOrientationPermission();
    await startCamera();
  });

  // sensor buttons
  const reqBtn = $('btn-request-sensors');
  if (reqBtn) reqBtn.addEventListener('click', async () => {
    await requestOrientationPermission();
    await startCamera();
    await requestLocation();
    toast('已嘗試啟用感測器。', 'mint');
  });
  const recalBtn = $('btn-recalibrate');
  if (recalBtn) recalBtn.addEventListener('click', async () => {
    await requestOrientationPermission();
    toast('請將手機緩慢畫 8 字以校正羅盤（若裝置支援）。');
  });

  // report
  const reportBtn = $('btn-report');
  if (reportBtn) reportBtn.addEventListener('click', () => reportCurrentPost());

  // privacy
  const exportBtn = $('btn-export-data');
  if (exportBtn) exportBtn.addEventListener('click', exportMyData);
  const clearBtn = $('btn-clear-data');
  if (clearBtn) clearBtn.addEventListener('click', clearMyData);

  // Global escape to close modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('modal-detail').classList.contains('hidden')) closeModal('modal-detail');
      else if (!$('modal-express').classList.contains('hidden')) closeModal('modal-express');
      else if (!$('modal-profile').classList.contains('hidden')) closeModal('modal-profile');
    }
  });

  // 展示用：地圖點選放置點（無真實定位）
  const mapSvg = $('map-svg');
  if (mapSvg) {
    mapSvg.addEventListener('click', (e) => {
      // if clicked on a pin, pin handler stops propagation
      const pt = mapSvg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const ctm = mapSvg.getScreenCTM();
      if (!ctm) return;
      const loc = pt.matrixTransform(ctm.inverse());
      setSelectedMapSpot(loc.x, loc.y);
    });
  }
  const clearSpotBtn = $('btn-clear-spot');
  if (clearSpotBtn) clearSpotBtn.addEventListener('click', () => {
    selectedMapSpot = null;
    renderMap();
    renderPlacementSummary();
    renderDemoPanel();
    toast('已清除放置點。');
  });
}

function seedInboxIfNeeded() {
  // If user has no inbox and hasn't interacted, add a gentle welcome reaction on one of their (future) posts? 
  // Instead, simulate a received resonance for demo purposes once.
  if (state.inbox.length === 0 && !state._seededInbox) {
    state.inbox.push({
      id: makeId(),
      type: 'received_reaction',
      postId: 'seed4',
      reactionId: 'flower',
      toName: state.user.nickname,
      message: '有人路過你的附近，悄悄放了一朵小花給一則微語。也許下一則，就是你的。',
      createdAt: minutesAgo(3),
      read: false
    });
    state._seededInbox = true;
    saveState();
  }
}

function init() {
  ensureCollections();
  wireUI();
  seedInboxIfNeeded();
  // No-AR demo mode UI adjustments
  const nav = document.querySelector('.bottom-nav');
  if (nav) nav.classList.toggle('no-ar', !AR_ENABLED);
  if (!AR_ENABLED) {
    const camBtn = $('btn-request-sensors');
    // keep sensors card hidden in AR section; no-op in map mode
  }
  const demoReset = $('btn-demo-reset');
  if (demoReset) demoReset.addEventListener('click', resetDemoData);
  const demoPick = $('btn-demo-pick-hint');
  if (demoPick) demoPick.addEventListener('click', () => {
    switchView('map');
    const map = $('map-canvas-wrap');
    if (map) map.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('請直接點擊地圖空白處，設定化身放置點。', 'mint');
  });
  const customFeedBtn = $('btn-custom-feed');
  if (customFeedBtn) customFeedBtn.addEventListener('click', () => {
    ensureCollections();
    if (!state.followedTags.length) { toast('先追蹤至少一個標籤，再開啟客製首頁。'); return; }
    state.customFeedEnabled = !state.customFeedEnabled;
    saveState();
    logActivity('feed', state.customFeedEnabled ? '開啟客製首頁' : '關閉客製首頁');
    saveState();
    renderAll();
    toast(state.customFeedEnabled ? '已切換到客製首頁（只顯示追蹤標籤）。' : '已關閉客製首頁。', 'mint');
  });
  const adminBtn = $('btn-admin-toggle');
  if (adminBtn) adminBtn.addEventListener('click', () => {
    ADMIN_MODE = !ADMIN_MODE;
    const url = new URL(location.href);
    if (ADMIN_MODE) url.searchParams.set('admin','1'); else url.searchParams.delete('admin');
    history.replaceState({}, '', url);
    renderAll();
    toast(ADMIN_MODE ? '管理模式已開啟（可隱藏不當微語）。' : '管理模式已關閉。', 'mint');
  });
  renderAll();
  updateSensorUI();
  initFirebase().catch(console.warn);
  // deep link: ?post=xxx 直接開啟微語
  const deepPost = new URLSearchParams(location.search).get('post');
  if (deepPost && state.posts.some(p=>p.id===deepPost)) {
    setTimeout(() => { enterApp('map'); openDetail(deepPost); }, 300);
  }
  // show onboarding by default; app shell hidden (as in HTML)
}

document.addEventListener('DOMContentLoaded', init);
