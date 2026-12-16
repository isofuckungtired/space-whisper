import * as THREE from 'three';
import { CAMPUSES, COLLEGES, FUCHENG_PLACES, RONGYU_PLACES, NPCS, getAllPlaces, getAllDepts, getDeptById, getCollegeById } from './data.js';

/* ----------------------------- utilities ----------------------------- */
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

function uid() {
  return 'u_' + Math.random().toString(36).slice(2, 10);
}
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}
function showScreen(name) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  $(name).classList.add('active');
}

/* ----------------------------- storage/auth ----------------------------- */
const USERS_KEY = 'nutn_island_users';
const SESSION_KEY = 'nutn_island_session';

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch { return {}; }
}
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}
function setSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}
function currentUser() {
  const sess = getSession();
  if (!sess) return null;
  const users = loadUsers();
  return users[sess.account] || null;
}
function updateCurrentUser(patch) {
  const sess = getSession();
  if (!sess) return null;
  const users = loadUsers();
  const u = users[sess.account];
  if (!u) return null;
  const next = { ...u, ...patch };
  users[sess.account] = next;
  saveUsers(users);
  return next;
}

function normalizeAccount(v) { return String(v || '').trim().toLowerCase(); }

function registerUser({ name, account, password }) {
  const users = loadUsers();
  const key = normalizeAccount(account);
  if (!key) return { ok: false, msg: '請輸入帳號。' };
  if (users[key]) return { ok: false, msg: '這個帳號已經註冊過了。' };
  if (String(password).length < 4) return { ok: false, msg: '密碼至少 4 碼。' };
  const user = {
    id: uid(),
    account: key,
    displayName: name.trim() || '南大新生',
    password: String(password), // demo only (local)
    avatar: defaultAvatar(name.trim() || '南大新生'),
    progress: { visited: {} }, // visited place/dept ids
    createdAt: Date.now()
  };
  users[key] = user;
  saveUsers(users);
  setSession({ account: key });
  return { ok: true, user };
}

function loginUser({ account, password }) {
  const users = loadUsers();
  const key = normalizeAccount(account);
  const user = users[key];
  if (!user || user.password !== String(password)) return { ok: false, msg: '帳號或密碼不正確。' };
  setSession({ account: key });
  return { ok: true, user };
}
function logout() {
  setSession(null);
  location.reload();
}

function defaultAvatar(name) {
  return {
    name: name || '南大新生',
    title: '新生探險家',
    skin: '#EBC59A',
    hair: '#2F2A2A',
    shirt: '#4ECDC4',
    pants: '#3E4A61',
    accessory: 'backpack'
  };
}

/* ----------------------------- auth UI ----------------------------- */
function initAuth() {
  $$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.tab-btn').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
      const tab = btn.dataset.authTab;
      $('login-form').classList.toggle('hidden', tab !== 'login');
      $('register-form').classList.toggle('hidden', tab !== 'register');
      $('login-msg').textContent = '';
      $('register-msg').textContent = '';
    });
  });

  $('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const account = $('login-account').value;
    const password = $('login-password').value;
    const res = loginUser({ account, password });
    const msg = $('login-msg');
    if (!res.ok) { msg.textContent = res.msg; msg.classList.remove('ok'); return; }
    msg.textContent = '';
    afterAuth(res.user);
  });

  $('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('reg-name').value;
    const account = $('reg-account').value;
    const password = $('reg-password').value;
    const password2 = $('reg-password2').value;
    const msg = $('register-msg');
    if (password !== password2) { msg.textContent = '兩次密碼不一致。'; msg.classList.remove('ok'); return; }
    const res = registerUser({ name, account, password });
    if (!res.ok) { msg.textContent = res.msg; msg.classList.remove('ok'); return; }
    msg.textContent = '';
    afterAuth(res.user, { fresh: true });
  });
}

function afterAuth(user, opts = {}) {
  // If new user or missing avatar, go avatar screen first
  if (opts.fresh || !user.avatar) {
    openAvatarScreen(user);
  } else {
    openGame(user);
  }
}

/* ----------------------------- avatar screen ----------------------------- */
let avatarDraft = null;

function openAvatarScreen(user) {
  avatarDraft = { ...defaultAvatar(user.displayName), ...(user.avatar || {}) };
  $('av-name').value = avatarDraft.name || user.displayName || '';
  $('av-title').value = avatarDraft.title || '新生探險家';
  $('avatar-msg').textContent = '';
  syncAvatarOptionsUI();
  drawAvatarPreview();
  showScreen('avatar-screen');
}

function syncAvatarOptionsUI() {
  $$('#opt-skin .swatch').forEach(b => b.classList.toggle('active', b.dataset.value.toLowerCase() === (avatarDraft.skin||'').toLowerCase()));
  $$('#opt-hair .swatch').forEach(b => b.classList.toggle('active', b.dataset.value.toLowerCase() === (avatarDraft.hair||'').toLowerCase()));
  $$('#opt-shirt .swatch').forEach(b => b.classList.toggle('active', b.dataset.value.toLowerCase() === (avatarDraft.shirt||'').toLowerCase()));
  $$('#opt-pants .swatch').forEach(b => b.classList.toggle('active', b.dataset.value.toLowerCase() === (avatarDraft.pants||'').toLowerCase()));
  $$('#opt-acc .choice-btn').forEach(b => b.classList.toggle('active', b.dataset.value === avatarDraft.accessory));
}

function bindAvatarUI() {
  $('av-name').addEventListener('input', (e) => {
    avatarDraft.name = e.target.value.trim().slice(0, 16) || '南大新生';
    drawAvatarPreview();
  });
  $('av-title').addEventListener('change', (e) => { avatarDraft.title = e.target.value; });

  function bindSwatches(containerId, key) {
    $$('#' + containerId + ' .swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        avatarDraft[key] = btn.dataset.value;
        syncAvatarOptionsUI();
        drawAvatarPreview();
      });
    });
  }
  bindSwatches('opt-skin', 'skin');
  bindSwatches('opt-hair', 'hair');
  bindSwatches('opt-shirt', 'shirt');
  bindSwatches('opt-pants', 'pants');

  $$('#opt-acc .choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      avatarDraft.accessory = btn.dataset.value;
      syncAvatarOptionsUI();
      drawAvatarPreview();
    });
  });

  $('avatar-back').addEventListener('click', () => {
    const user = currentUser();
    if (user && user.avatar) { openGame(user); }
    else { showScreen('auth-screen'); }
  });

  $('avatar-save').addEventListener('click', () => {
    const name = $('av-name').value.trim();
    if (!name) { $('avatar-msg').textContent = '請幫角色取個名字。'; return; }
    avatarDraft.name = name;
    avatarDraft.title = $('av-title').value;
    const user = updateCurrentUser({ avatar: avatarDraft, displayName: name });
    if (!user) { $('avatar-msg').textContent = '找不到登入狀態，請重新登入。'; return; }
    openGame(user);
  });
}

function drawAvatarPreview() {
  const c = $('avatar-canvas');
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0,0,w,h);

  // background
  const g = ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#F3FFFC'); g.addColorStop(1,'#FFF3E2');
  ctx.fillStyle = g;
  roundRect(ctx, 0,0,w,h, 24); ctx.fill();

  // ground shadow
  ctx.fillStyle = 'rgba(80,90,90,0.12)';
  ctx.beginPath(); ctx.ellipse(w/2, 300, 72, 18, 0, 0, Math.PI*2); ctx.fill();

  const skin = avatarDraft.skin || '#EBC59A';
  const hair = avatarDraft.hair || '#2F2A2A';
  const shirt = avatarDraft.shirt || '#4ECDC4';
  const pants = avatarDraft.pants || '#3E4A61';
  const acc = avatarDraft.accessory || 'none';

  // legs
  ctx.fillStyle = pants;
  roundRect(ctx, 132, 235, 22, 58, 8); ctx.fill();
  roundRect(ctx, 166, 235, 22, 58, 8); ctx.fill();
  // shoes
  ctx.fillStyle = '#5A4A42';
  roundRect(ctx, 126, 286, 32, 14, 7); ctx.fill();
  roundRect(ctx, 162, 286, 32, 14, 7); ctx.fill();

  // body
  ctx.fillStyle = shirt;
  roundRect(ctx, 118, 170, 84, 75, 18); ctx.fill();
  // collar detail
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(160,170); ctx.lineTo(150,195); ctx.lineTo(160,205); ctx.lineTo(170,195); ctx.closePath(); ctx.stroke();

  // arms
  ctx.fillStyle = shirt;
  roundRect(ctx, 96, 178, 26, 58, 12); ctx.fill();
  roundRect(ctx, 198, 178, 26, 58, 12); ctx.fill();
  // hands
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(109, 240, 11, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(211, 240, 11, 0, Math.PI*2); ctx.fill();

  // backpack accessory (behind/side look simplified)
  if (acc === 'backpack') {
    ctx.fillStyle = '#FFB74D';
    roundRect(ctx, 188, 182, 28, 50, 10); ctx.fill();
    ctx.fillStyle = '#F57C00';
    roundRect(ctx, 194, 205, 16, 14, 4); ctx.fill();
  }

  // neck
  ctx.fillStyle = skin;
  roundRect(ctx, 150, 150, 20, 24, 8); ctx.fill();

  // head
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(160, 118, 44, 46, 0, 0, Math.PI*2); ctx.fill();

  // hair
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(116, 118);
  ctx.quadraticCurveTo(116, 68, 160, 64);
  ctx.quadraticCurveTo(204, 68, 204, 118);
  ctx.quadraticCurveTo(204, 100, 194, 92);
  ctx.quadraticCurveTo(178, 102, 160, 98);
  ctx.quadraticCurveTo(140, 102, 126, 92);
  ctx.quadraticCurveTo(116, 100, 116, 118);
  ctx.fill();
  // side hair
  ctx.beginPath(); ctx.ellipse(118, 122, 6, 16, -0.1, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(202, 122, 6, 16, 0.1, 0, Math.PI*2); ctx.fill();

  // face
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(146, 124, 4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(174, 124, 4, 0, Math.PI*2); ctx.fill();
  // blush
  ctx.fillStyle = 'rgba(255,130,130,0.35)';
  ctx.beginPath(); ctx.ellipse(138, 136, 7, 5, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(182, 136, 7, 5, 0, 0, Math.PI*2); ctx.fill();
  // smile
  ctx.strokeStyle = '#7A4B4B';
  ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(160, 136, 10, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();

  // cap
  if (acc === 'cap') {
    ctx.fillStyle = '#FF7A59';
    ctx.beginPath();
    ctx.moveTo(116, 100);
    ctx.quadraticCurveTo(118, 62, 160, 58);
    ctx.quadraticCurveTo(202, 62, 204, 100);
    ctx.quadraticCurveTo(160, 92, 116, 100);
    ctx.fill();
    ctx.fillStyle = '#E85D3A';
    roundRect(ctx, 140, 96, 68, 10, 5); ctx.fill();
  }
  // ribbon
  if (acc === 'ribbon') {
    ctx.fillStyle = '#FF7AB5';
    ctx.beginPath(); ctx.ellipse(196, 92, 14, 8, 0.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(214, 102, 14, 8, -0.2, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#FF5F9E';
    ctx.beginPath(); ctx.arc(204, 96, 5, 0, Math.PI*2); ctx.fill();
  }

  // name plate
  $('avatar-preview-name').textContent = avatarDraft.name || '南大新生';
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}

/* ----------------------------- GAME ----------------------------- */
let game = null;

function openGame(user) {
  showScreen('game-screen');
  $('player-chip-name').textContent = user.avatar?.name || user.displayName || '玩家';
  if (!game) {
    game = createGame();
    game.init();
    game.setUser(user);
    game.loadCampus('fucheng');
  } else {
    const keepCampus = game.getState().campusId;
    game.setUser(user);
    game.refreshAvatar();
    if (!keepCampus) game.loadCampus('fucheng');
  }
  // ensure size correct after screen visible
  setTimeout(() => { if (game && game.resize) game.resize(); }, 50);
  game.start();
}

function createGame() {
  const canvas = $('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x87CEEB, 1);
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xB8F0FF, 300, 800);

  // 2.5D isometric-ish orthographic camera
  const viewSize = 90;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const camOffset = new THREE.Vector3(90, 110, 90); // isometric direction
  const camTarget = new THREE.Vector3(0, 0, 0);
  const camLook = new THREE.Vector3(0, 0, 0);
  let camZoom = 1; // smaller = closer

  function updateCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    const h = viewSize * camZoom;
    const w = h * aspect;
    camera.left = -w / 2; camera.right = w / 2;
    camera.top = h / 2; camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    camera.position.copy(camTarget).add(camOffset);
    camera.lookAt(camLook);
  }

  // lights
  const ambient = new THREE.AmbientLight(0xffffff, 1.15);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff9e6, 0.95);
  sun.position.set(20, 30, 10);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xe0f4ff, 0.45);
  fill.position.set(-20, 15, -10);
  scene.add(fill);

  // groups
  const world = new THREE.Group();
  scene.add(world);
  let groundGroup = new THREE.Group();
  let buildingGroup = new THREE.Group();
  let labelGroup = new THREE.Group();
  let decorGroup = new THREE.Group();
  let npcGroup = new THREE.Group();
  world.add(groundGroup, buildingGroup, decorGroup, labelGroup, npcGroup);

  // state
  const state = {
    user: null,
    campusId: 'fucheng',
    places: [],
    placeMap: new Map(),
    selectedId: null,
    selectedDeptId: null,
    selectedNpcId: null,
    nearbyId: null,
    nearbyNpcId: null,
    npcs: [],
    npcMap: new Map(),
    running: false,
    keys: {},
    pointerDown: false,
    lastPointer: null,
    yaw: 0, // reserved
    filter: 'all',
    search: '',
    panelCollapsed: false
  };

  // player
  const player = {
    pos: new THREE.Vector3(0, 0, 8.5),
    vel: new THREE.Vector3(),
    speed: 26,
    radius: 2.25,
    dir: 0, // radians, facing direction on xz
    moving: false,
    mesh: null,
    parts: null
  };

  // raycast
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clickableMeshes = [];

  function setUser(user) {
    state.user = user;
    $('player-chip-name').textContent = user.avatar?.name || user.displayName || '玩家';
    buildPlayerAvatar();
    refreshProgress();
    renderPlaceList();
  }

  function getVisited() {
    return (state.user && state.user.progress && state.user.progress.visited) || {};
  }
  function isVisited(id) { return !!getVisited()[id]; }
  function markVisited(id) {
    if (!state.user) return;
    const visited = { ...getVisited(), [id]: true };
    const user = updateCurrentUser({ progress: { ...(state.user.progress || {}), visited } });
    state.user = user;
    refreshProgress();
    renderPlaceList();
    if (state.selectedId) renderInfoPanel(state.selectedId);
  }
  function refreshProgress() {
    const visited = getVisited();
    // count discoverable items: all departments + major buildings/landmarks
    const total = getDiscoverableIds().length;
    const done = getDiscoverableIds().filter(id => visited[id]).length;
    $('progress-text').textContent = `${done} / ${total}`;
  }
  function getDiscoverableIds() {
    const depts = getAllDepts().map(d => d.id);
    const places = getAllPlaces().filter(p => p.kind !== 'gate').map(p => p.id);
    return [...new Set([...depts, ...places])];
  }

  /* ---------------- world building ---------------- */
  function clearGroup(g) {
    while (g.children.length) {
      const c = g.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material) {
        if (Array.isArray(c.material)) c.material.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
        else { if (c.material.map) c.material.map.dispose(); c.material.dispose(); }
      }
    }
  }

  function loadCampus(campusId) {
    state.campusId = campusId;
    state.selectedId = null;
    state.selectedDeptId = null;
    state.nearbyId = null;
    $('info-panel').classList.add('hidden');
    const campus = CAMPUSES[campusId];
    const places = campusId === 'fucheng' ? FUCHENG_PLACES : RONGYU_PLACES;
    state.places = places.map(p => ({ ...p, campus: campusId }));
    state.placeMap.clear();
    state.places.forEach(p => state.placeMap.set(p.id, p));

    // UI
    $$('.campus-btn').forEach(b => b.classList.toggle('active', b.dataset.campus === campusId));
    $('panel-title').textContent = campus.name + '導覽';
    $('minimap-campus').textContent = campus.name;
    $('place-search').value = '';
    state.search = '';
    state.filter = 'all';
    $$('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));

    // world
    clearGroup(groundGroup); clearGroup(buildingGroup); clearGroup(decorGroup); clearGroup(labelGroup); clearGroup(npcGroup);
    clickableMeshes.length = 0;
    state.npcs = []; state.npcMap.clear(); state.selectedNpcId = null;
    buildGround(campus);
    buildPlaces(state.places, campus);
    buildDecor(campusId);
    buildNPCs(campusId);
    buildPlayerAvatar();

    // spawn
    player.pos.set(campus.spawn.x, 0, campus.spawn.z);
    player.vel.set(0,0,0);
    camTarget.copy(player.pos);
    camLook.copy(player.pos);
    updateCamera();
    renderPlaceList();
    refreshProgress();
    toast(`已抵達${campus.name}`);
  }

  function buildGround(campus) {
    const b = campus.bounds;
    const w = (b.maxX - b.minX) + 10;
    const d = (b.maxZ - b.minZ) + 10;
    const radius = Math.max(w, d) * 0.56;

    // sea (water)
    const seaGeo = new THREE.CircleGeometry(radius + 80, 64);
    const seaMat = new THREE.MeshToonMaterial({ color: 0x6ECBF5 });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.35;
    groundGroup.add(sea);

    // island base (dirt)
    const baseGeo = new THREE.CylinderGeometry(radius, radius + 2, 1.2, 48);
    const baseMat = new THREE.MeshToonMaterial({ color: 0xC8A97E });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.55;
    groundGroup.add(base);

    // island grass
    const groundGeo = new THREE.CylinderGeometry(radius - 0.5, radius, 0.6, 48);
    const groundMat = new THREE.MeshToonMaterial({ color: campus.theme.ground });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = 0.05;
    groundGroup.add(ground);

    // grass top layer
    const topGeo = new THREE.CylinderGeometry(radius - 1.2, radius - 0.5, 0.15, 48);
    const topMat = new THREE.MeshToonMaterial({ color: campus.theme.grass });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = 0.42;
    groundGroup.add(top);

    // soft border
    const borderGeo = new THREE.RingGeometry(radius - 2.5, radius - 0.8, 48);
    const borderMat = new THREE.MeshToonMaterial({ color: 0xDFF7E6 });
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.5;
    groundGroup.add(border);

    // main paths (cross)
    addPath(0, 0, 5.5, d - 8, campus.theme.path);
    addPath(0, 8, w - 10, 5, campus.theme.path);
    if (campus.id === 'fucheng') {
      addPath(-13, 6, 5, 40, campus.theme.path);
      addPath(14, 6, 5, 40, campus.theme.path);
      addPath(0, -14, 40, 4.5, campus.theme.path);
      addPath(-26, 14, 5, 20, campus.theme.path);
      addPath(0, 17, 14, 9, '#F7ECD5');
    } else {
      addPath(-5, 5, 25, 4.5, campus.theme.path);
      addPath(-5, -4, 30, 4.5, campus.theme.path);
      addPath(16, 4, 4.5, 25, campus.theme.path);
      addPath(0, 10, 12, 7, '#F7ECD5');
    }
  }

  function addPath(x, z, w, d, color) {
    const geo = new THREE.BoxGeometry(w, 0.05, d);
    const mat = new THREE.MeshToonMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.48, z);
    groundGroup.add(mesh);
  }

  function buildPlaces(places, campus) {
    places.forEach(place => {
      if (place.kind === 'gate') {
        buildGate(place);
      } else if (place.kind === 'landmark' && (place.id === 'f-playground' || place.id === 'f-courts' || place.id === 'r-rail' || place.id === 'r-yard' || place.id === 'f-lake')) {
        buildLandmark(place);
      } else {
        buildBuilding(place);
      }
      addLabel(place);
    });
  }

  function buildBuilding(place) {
    const h = place.h || 2.5;
    const radius = Math.min(place.w, place.d) * 0.42;
    // main body (rounded cylinder) - "independent block"
    const geo = new THREE.CylinderGeometry(radius, radius + 0.3, h, 20);
    const mat = new THREE.MeshToonMaterial({ color: place.color || '#CCCCCC' });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(place.x, h / 2 + 0.45, place.z);
    mesh.userData.placeId = place.id;
    buildingGroup.add(mesh);
    clickableMeshes.push(mesh);

    // roof (cone, rounded top feel)
    const roofGeo = new THREE.ConeGeometry(radius + 0.5, 1.2, 20);
    const roofMat = new THREE.MeshToonMaterial({ color: shade(place.color || '#CCCCCC', -25) });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(place.x, h + 1.15, place.z);
    roof.userData.placeId = place.id;
    buildingGroup.add(roof);
    clickableMeshes.push(roof);

    // block platform/base (independent block look)
    const baseGeo = new THREE.CylinderGeometry(radius + 1.2, radius + 1.5, 0.4, 24);
    const baseMat = new THREE.MeshToonMaterial({ color: 0xFFF4D6 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.set(place.x, 0.35, place.z);
    buildingGroup.add(base);
    // outer ring
    const ringGeo = new THREE.TorusGeometry(radius + 1.6, 0.15, 8, 24);
    const ringMat = new THREE.MeshToonMaterial({ color: 0xFFD88A });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(place.x, 0.55, place.z);
    buildingGroup.add(ring);
  }

  function buildGate(place) {
    const mat = new THREE.MeshToonMaterial({ color: 0xF2D7A6 });
    const postGeo = new THREE.BoxGeometry(0.5, 1.6, 0.5);
    const left = new THREE.Mesh(postGeo, mat); left.position.set(place.x - place.w/2 + 0.3, 1.1, place.z); buildingGroup.add(left);
    const right = new THREE.Mesh(postGeo, mat); right.position.set(place.x + place.w/2 - 0.3, 1.1, place.z); buildingGroup.add(right);
    const topGeo = new THREE.BoxGeometry(place.w, 0.35, 0.6);
    const top = new THREE.Mesh(topGeo, new THREE.MeshToonMaterial({ color: 0xE7C98A }));
    top.position.set(place.x, 1.9, place.z); top.userData.placeId = place.id; buildingGroup.add(top); clickableMeshes.push(top);
    addSignBoard(place.x, 2.3, place.z, place.name.replace('（','\n（'));
  }

  function buildLandmark(place) {
    const geo = new THREE.BoxGeometry(place.w, place.h || 0.12, place.d);
    const mat = new THREE.MeshToonMaterial({ color: place.color || '#DDD' });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(place.x, (place.h || 0.12) / 2 + 0.28, place.z);
    mesh.userData.placeId = place.id;
    buildingGroup.add(mesh);
    clickableMeshes.push(mesh);

    if (place.id === 'f-playground') {
      // track
      const track = new THREE.Mesh(new THREE.BoxGeometry(place.w - 0.4, 0.05, place.d - 0.4), new THREE.MeshToonMaterial({ color: 0xD96B5A }));
      track.position.set(place.x, 0.36, place.z); buildingGroup.add(track);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(place.w - 1.6, 0.06, place.d - 2.2), new THREE.MeshToonMaterial({ color: 0x7BCF96 }));
      inner.position.set(place.x, 0.37, place.z); buildingGroup.add(inner);
    }
    if (place.id === 'f-courts') {
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 2.6), new THREE.MeshToonMaterial({ color: 0x7CC8F0 }));
      c1.position.set(place.x - 1.0, 0.36, place.z); buildingGroup.add(c1);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 2.6), new THREE.MeshToonMaterial({ color: 0x86D6A6 }));
      c2.position.set(place.x + 1.0, 0.36, place.z); buildingGroup.add(c2);
    }
    if (place.id === 'r-yard') {
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20), new THREE.MeshToonMaterial({ color: 0xA8E0A8 }));
      patch.position.set(place.x, 0.35, place.z); buildingGroup.add(patch);
    }
  }

  function addSignBoard(x, y, z, text) {
    // small floating name marker using sprite
    const sprite = makeTextSprite(text, { fontSize: 28, padding: 10, bg: 'rgba(255,255,255,0.92)', color: '#355' });
    sprite.position.set(x, y, z);
    sprite.scale.set(3.2, 1.2, 1);
    labelGroup.add(sprite);
  }

  function addLabel(place) {
    const text = place.name.length > 10 ? place.name.replace('（', '\n（') : place.name;
    const h = (place.h || 1.2) + 1.1;
    const sprite = makeTextSprite(text, { fontSize: 30, padding: 10, bg: 'rgba(255,255,255,0.94)', color: '#2F4A4A' });
    sprite.position.set(place.x, h, place.z);
    const scale = clamp(place.name.length * 0.8, 12, 21);
    sprite.scale.set(scale, scale * 0.36, 1);
    labelGroup.add(sprite);
  }

  function makeTextSprite(text, opts = {}) {
    const fontSize = opts.fontSize || 32;
    const padding = opts.padding || 10;
    const font = `700 ${fontSize}px "Noto Sans TC", sans-serif`;
    const lines = String(text).split('\n');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = font;
    const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
    canvas.width = Math.ceil(maxW + padding * 2 + 10);
    canvas.height = Math.ceil(lines.length * (fontSize + 6) + padding * 2);
    // bg
    ctx.font = font;
    ctx.fillStyle = opts.bg || 'rgba(255,255,255,0.9)';
    roundRectCanvas(ctx, 0, 0, canvas.width, canvas.height, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,120,120,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // text
    ctx.fillStyle = opts.color || '#333';
    ctx.textBaseline = 'top';
    lines.forEach((line, i) => {
      const tw = ctx.measureText(line).width;
      ctx.fillText(line, (canvas.width - tw) / 2, padding + i * (fontSize + 6));
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.userData.isLabel = true;
    return sprite;
  }
  function roundRectCanvas(ctx,x,y,w,h,r){
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }

  function shade(hex, percent) {
    const c = (hex || '#999999').replace('#','');
    const num = parseInt(c.length===3 ? c.split('').map(ch=>ch+ch).join('') : c, 16);
    const amt = Math.round(2.55 * percent);
    const R = clamp((num >> 16) + amt, 0, 255);
    const G = clamp(((num >> 8) & 0x00FF) + amt, 0, 255);
    const B = clamp((num & 0x0000FF) + amt, 0, 255);
    return '#' + (0x1000000 + R*0x10000 + G*0x100 + B).toString(16).slice(1);
  }

  function buildNPCs(campusId) {
    const list = NPCS[campusId] || [];
    state.npcs = list.map(n => ({...n}));
    state.npcMap.clear();
    list.forEach(npc => {
      state.npcMap.set(npc.id, npc);
      const g = new THREE.Group();
      const color = npc.color || '#4ECDC4';
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.4, 12), new THREE.MeshToonMaterial({ color }));
      body.position.y = 0.7;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), new THREE.MeshToonMaterial({ color: '#F6D7B0' }));
      head.position.y = 1.6;
      g.add(head);
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.25), new THREE.MeshToonMaterial({ color: 0xFFB74D }));
      bag.position.set(0.3, 0.9, 0); g.add(bag);
      g.position.set(npc.x, 0.28, npc.z);
      g.userData.npcId = npc.id;
      npcGroup.add(g);
      clickableMeshes.push(g);
      // also push children for raycast
      g.children.forEach(c => { c.userData.npcId = npc.id; clickableMeshes.push(c); });
      // label
      const sprite = makeTextSprite(npc.name, { fontSize: 24, padding: 8, bg: 'rgba(255,255,255,0.95)', color: '#333' });
      sprite.position.set(npc.x, 2.6, npc.z);
      sprite.scale.set(3, 0.9, 1);
      labelGroup.add(sprite);
    });
  }

  function buildDecor(campusId) {
    // trees
    const rng = seeded(campusId === 'fucheng' ? 11 : 29);
    const b = CAMPUSES[campusId].bounds;
    const count = campusId === 'fucheng' ? 55 : 35;
    for (let i=0;i<count;i++) {
      const x = lerp(b.minX+6, b.maxX-6, rng());
      const z = lerp(b.minZ+6, b.maxZ-6, rng());
      if (isNearAnyPlace(x,z, 11)) continue;
      addTree(x, z, 0.7 + rng()*0.5);
    }
    // some flowers/bushes
    for (let i=0;i<18;i++) {
      const x = lerp(b.minX+7.5, b.maxX-7.5, rng());
      const z = lerp(b.minZ+7.5, b.maxZ-7.5, rng());
      if (isNearAnyPlace(x,z, 9)) continue;
      addBush(x,z);
    }
  }

  function isNearAnyPlace(x,z, margin) {
    return state.places.some(p => Math.abs(x - p.x) < (p.w/2 + margin) && Math.abs(z - p.z) < (p.d/2 + margin));
  }

  function addTree(x,z,scale=1) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12*scale,0.16*scale,0.8*scale, 8), new THREE.MeshToonMaterial({ color: 0x8B5A3C }));
    trunk.position.set(x, 0.68*scale, z);
    decorGroup.add(trunk);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.62*scale, 10, 10), new THREE.MeshToonMaterial({ color: 0x5FB86A }));
    leaves.position.set(x, 1.35*scale, z);
    decorGroup.add(leaves);
    const leaves2 = new THREE.Mesh(new THREE.SphereGeometry(0.42*scale, 10, 10), new THREE.MeshToonMaterial({ color: 0x7FD07D }));
    leaves2.position.set(x + 0.18*scale, 1.65*scale, z - 0.1*scale);
    decorGroup.add(leaves2);
  }
  function addBush(x,z) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshToonMaterial({ color: 0x7ED38A }));
    b.position.set(x, 0.45, z);
    decorGroup.add(b);
  }
  function seeded(n){ let s=n>>>0; return function(){ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

  /* ---------------- player avatar (Q style) ---------------- */
  function buildPlayerAvatar() {
    if (player.mesh) {
      world.remove(player.mesh);
      player.mesh.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) obj.material.dispose(); });
      player.mesh = null;
    }
    const a = (state.user && state.user.avatar) || defaultAvatar('玩家');
    const group = new THREE.Group();
    const skin = new THREE.MeshToonMaterial({ color: a.skin || '#EBC59A' });
    const hair = new THREE.MeshToonMaterial({ color: a.hair || '#2F2A2A' });
    const shirt = new THREE.MeshToonMaterial({ color: a.shirt || '#4ECDC4' });
    const pants = new THREE.MeshToonMaterial({ color: a.pants || '#3E4A61' });
    const shoe = new THREE.MeshToonMaterial({ color: 0x5A4A42 });

    // Q: big head, short body
    const legGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.35, 10);
    const legL = new THREE.Mesh(legGeo, pants); legL.position.set(-0.18, 0.22, 0); group.add(legL);
    const legR = new THREE.Mesh(legGeo, pants); legR.position.set(0.18, 0.22, 0); group.add(legR);
    const footGeo = new THREE.CapsuleGeometry ? null : null;
    const fL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), shoe); fL.position.set(-0.18, 0.06, 0.08); fL.scale.set(1, 0.5, 1.3); group.add(fL);
    const fR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), shoe); fR.position.set(0.18, 0.06, 0.08); fR.scale.set(1, 0.5, 1.3); group.add(fR);
    // body (round)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.25, 8, 16) || new THREE.SphereGeometry(0.45, 14, 14), shirt);
    // fallback if CapsuleGeometry not available
    group.remove(body);
    const body2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), shirt);
    body2.scale.set(0.85, 0.7, 0.65);
    body2.position.set(0, 0.72, 0);
    group.add(body2);
    // arms (spheres)
    const armL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), shirt); armL.position.set(-0.52, 0.72, 0); group.add(armL);
    const armR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), shirt); armR.position.set(0.52, 0.72, 0); group.add(armR);
    const hL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), skin); hL.position.set(-0.58, 0.55, 0); group.add(hL);
    const hR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), skin); hR.position.set(0.58, 0.55, 0); group.add(hR);
    // big head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 20), skin); head.position.set(0, 1.35, 0); group.add(head);
    // hair
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.64, 18, 18), hair); hairTop.position.set(0, 1.55, -0.02); hairTop.scale.set(1, 0.55, 1); group.add(hairTop);
    const hairSideL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), hair); hairSideL.position.set(-0.52, 1.35, 0.05); group.add(hairSideL);
    const hairSideR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), hair); hairSideR.position.set(0.52, 1.35, 0.05); group.add(hairSideR);
    // big eyes
    const eyeGeo = new THREE.SphereGeometry(0.1, 12, 12);
    const eyeMat = new THREE.MeshToonMaterial({ color: 0x222222 });
    const eL = new THREE.Mesh(eyeGeo, eyeMat); eL.position.set(-0.2, 1.4, 0.52); group.add(eL);
    const eR = new THREE.Mesh(eyeGeo, eyeMat); eR.position.set(0.2, 1.4, 0.52); group.add(eR);
    const eyeGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshToonMaterial({ color: 0xffffff })); eyeGlowL.position.set(-0.17, 1.44, 0.6); group.add(eyeGlowL);
    const eyeGlowR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshToonMaterial({ color: 0xffffff })); eyeGlowR.position.set(0.23, 1.44, 0.6); group.add(eyeGlowR);
    // blush
    const blushMat = new THREE.MeshToonMaterial({ color: 0xFFAAAA, transparent: true, opacity: 0.7 });
    const bL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), blushMat); bL.position.set(-0.38, 1.22, 0.45); group.add(bL);
    const bR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), blushMat); bR.position.set(0.38, 1.22, 0.45); group.add(bR);
    // smile
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16, Math.PI), new THREE.MeshToonMaterial({color:0xC07070}));
    smile.position.set(0, 1.18, 0.5);
    smile.rotation.x = Math.PI;
    group.add(smile);

    if (a.accessory === 'cap') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.65, 16, 16, 0, Math.PI*2, 0, Math.PI/2), new THREE.MeshToonMaterial({ color: 0xFF7A59 }));
      cap.position.set(0, 1.55, 0); group.add(cap);
    } else if (a.accessory === 'backpack') {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.25), new THREE.MeshToonMaterial({ color: 0xFFB74D }));
      bag.position.set(0, 0.75, -0.42); group.add(bag);
    } else if (a.accessory === 'ribbon') {
      const rMat = new THREE.MeshToonMaterial({ color: 0xFF7AB5 });
      const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), rMat); r1.position.set(0.5, 1.75, 0); group.add(r1);
      const r2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), rMat); r2.position.set(0.68, 1.65, 0); group.add(r2);
    }

    const tag = makeTextSprite(a.name || '玩家', { fontSize: 26, padding: 8, bg: 'rgba(255,255,255,0.95)', color: '#2C7A73' });
    tag.position.set(0, 2.5, 0);
    tag.scale.set(2.4, 0.85, 1);
    group.add(tag);

    group.position.copy(player.pos);
    group.position.y = 0.28;
    group.userData.isPlayer = true;
    player.mesh = group;
    player.parts = { legL, legR, armL, armR, group };
    world.add(group);
  }

  /* ---------------- movement / interaction ---------------- */
  function getMoveVector() {
    let x = 0, z = 0;
    if (state.keys['KeyW'] || state.keys['ArrowUp']) z -= 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) z += 1;
    if (state.keys['KeyA'] || state.keys['ArrowLeft']) x -= 1;
    if (state.keys['KeyD'] || state.keys['ArrowRight']) x += 1;
    // also support touch buttons
    if (state.keys['touch_up']) z -= 1;
    if (state.keys['touch_down']) z += 1;
    if (state.keys['touch_left']) x -= 1;
    if (state.keys['touch_right']) x += 1;
    const len = Math.hypot(x,z);
    if (len > 0) { x/=len; z/=len; }
    return { x, z, active: len > 0 };
  }

  function updatePlayer(dt) {
    const mv = getMoveVector();
    const speed = state.keys['ShiftLeft'] || state.keys['ShiftRight'] ? player.speed * 0.45 : player.speed;
    player.moving = mv.active;
    if (mv.active) {
      player.pos.x += mv.x * speed * dt;
      player.pos.z += mv.z * speed * dt;
      player.dir = Math.atan2(mv.x, mv.z);
      // walk animation
      const t = performance.now() * 0.01;
      if (player.parts) {
        player.parts.legL.rotation.x = Math.sin(t) * 0.6;
        player.parts.legR.rotation.x = -Math.sin(t) * 0.6;
        player.parts.armL.rotation.x = -Math.sin(t) * 0.5;
        player.parts.armR.rotation.x = Math.sin(t) * 0.5;
      }
    } else {
      if (player.parts) {
        player.parts.legL.rotation.x *= 0.8;
        player.parts.legR.rotation.x *= 0.8;
        player.parts.armL.rotation.x *= 0.8;
        player.parts.armR.rotation.x *= 0.8;
      }
    }

    // bounds
    const b = CAMPUSES[state.campusId].bounds;
    player.pos.x = clamp(player.pos.x, b.minX + 1, b.maxX - 1);
    player.pos.z = clamp(player.pos.z, b.minZ + 1, b.maxZ - 1);

    // collision with buildings (simple AABB push-out)
    for (const p of state.places) {
      if (p.kind === 'gate' || p.id === 'f-playground' || p.id === 'f-courts' || p.id === 'f-lake' || p.id === 'r-yard' || p.id === 'r-rail' || p.id === 'r-zhongxiao') continue;
      const hw = (p.w || 2)/2 + player.radius;
      const hd = (p.d || 2)/2 + player.radius;
      const dx = player.pos.x - p.x;
      const dz = player.pos.z - p.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
        const ox = hw - Math.abs(dx);
        const oz = hd - Math.abs(dz);
        if (ox < oz) player.pos.x += dx >= 0 ? ox : -ox;
        else player.pos.z += dz >= 0 ? oz : -oz;
      }
    }

    if (player.mesh) {
      player.mesh.position.copy(player.pos);
      player.mesh.position.y = 0.28;
      // smooth facing
      const targetRot = player.dir;
      // shortest angle
      let diff = targetRot - player.mesh.rotation.y;
      diff = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      player.mesh.rotation.y += diff * 0.18;
    }

    // camera follow
    camTarget.lerp(player.pos, 0.12);
    camLook.lerp(player.pos, 0.12);
    camera.position.copy(camTarget).add(camOffset);
    camera.lookAt(camLook);

    checkNearby();
  }

  function checkNearby() {
    let best = null;
    let bestDist = 999;
    for (const p of state.places) {
      const d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
      const range = Math.max(p.w||2, p.d||2) * 0.5 + 1.4;
      if (d < range && d < bestDist) { best = p; bestDist = d; }
    }
    const newId = best ? best.id : null;
    if (newId !== state.nearbyId) {
      state.nearbyId = newId;
      if (best) {
        $('hint-text').innerHTML = `靠近<b>${escapeHtml(best.name)}</b> 按E探索`;
      } else {
        $('hint-text').innerHTML = `按E或點擊探索建築`;
      }
    }
  }

  function interactNearby() {
    if (state.nearbyId) selectPlace(state.nearbyId, { openPanel: true });
    else toast('先靠近一個地點再探索');
  }

  function focusPlace(placeId) {
    const p = state.placeMap.get(placeId);
    if (!p) return;
    // move camera/player target toward it (smooth pan)
    camTarget.set(p.x, 0, p.z + 2.5);
    camLook.set(p.x, 0, p.z);
    camera.position.copy(camTarget).add(camOffset);
    camera.lookAt(camLook);
    // also move player near it
    player.pos.set(p.x, 0, p.z + (Math.max(p.d||2, 2)/2 + 1.6));
  }

  /* ---------------- selection/info ---------------- */
  function showNpcInfo(npcId) {
    const npc = state.npcMap.get(npcId);
    if (!npc) return;
    state.selectedNpcId = npcId;
    state.selectedId = null;
    state.selectedDeptId = null;
    $('info-panel').classList.remove('hidden');
    $('info-type').textContent = '互動 NPC';
    $('info-name').textContent = npc.name || '校園人物';
    $('info-meta').textContent = CAMPUSES[state.campusId]?.name || '';
    $('info-desc').innerHTML = `<p>${escapeHtml(npc.dialog || '')}</p><p style="margin-top:8px;color:#5C8E8A;font-weight:700;">小提醒：${escapeHtml(npc.tip || '')}</p>`;
    $('info-tags').innerHTML = '<span class="tag">可互動</span><span class="tag">NPC</span>';
    $('info-extra').innerHTML = '';
    $('btn-visit').textContent = '知道了';
    $('btn-focus').onclick = null;
  }

  function selectPlace(placeId, opts = {}) {
    const p = state.placeMap.get(placeId);
    if (!p) return;
    state.selectedId = placeId;
    state.selectedDeptId = null;
    renderInfoPanel(placeId);
    if (opts.openPanel !== false) $('info-panel').classList.remove('hidden');
    highlightSelected();
  }

  function renderInfoPanel(placeId) {
    const p = state.placeMap.get(placeId);
    if (!p) { $('info-panel').classList.add('hidden'); return; }
    $('info-type').textContent = ({ building:'建築', landmark:'地標', gate:'入口' }[p.kind] || '地點') + '｜' + CAMPUSES[state.campusId].name;
    $('info-name').textContent = p.name;
    const collegeNames = (p.collegeIds||[]).map(id => getCollegeById(id)?.name).filter(Boolean);
    $('info-meta').textContent = collegeNames.length ? collegeNames.join(' / ') : (p.tags||[]).join('・');

    // description
    let html = `<p>${escapeHtml(p.desc || '')}</p>`;
    $('info-desc').innerHTML = html;

    // tags
    $('info-tags').innerHTML = (p.tags||[]).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');

    // extra: units + departments
    let extra = '';
    if (p.units && p.units.length) {
      extra += `<h4>空間/單位配置</h4><ul>${p.units.map(u=>`<li>${escapeHtml(u)}</li>`).join('')}</ul>`;
    }
    const deptIds = p.deptIds || [];
    if (deptIds.length) {
      extra += `<h4>這裡的系所</h4>`;
      deptIds.forEach(id => {
        const d = getDeptById(id);
        if (!d) return;
        extra += `<div class="dept-card" style="margin:10px 0;padding:12px;border:1px solid #EDF1F1;border-radius:12px;background:#FAFCFC;">
          <div style="font-weight:800;color:#2C6F6A;margin-bottom:4px;">${escapeHtml(d.name)}</div>
          <div style="font-size:12px;color:#6A7A79;margin-bottom:6px;">${escapeHtml(d.college?.name || '')}｜${escapeHtml(d.building||'')}</div>
          <div style="font-size:13px;line-height:1.7;color:#445;">${escapeHtml(d.feature||'')}</div>
          <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">${(d.tags||[]).map(t=>`<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
          <details style="margin-top:8px;"><summary style="cursor:pointer;font-size:12px;font-weight:700;color:#557;">學制/班別</summary>
            <ul style="margin:8px 0 0;padding-left:18px;">${(d.programs||[]).map(pr=>`<li>${escapeHtml(pr)}</li>`).join('')}</ul>
          </details>
          ${d.note ? `<div style="margin-top:6px;font-size:12px;color:#D07A3A;font-weight:700;">備註：${escapeHtml(d.note)}</div>` : ''}
        </div>`;
      });
    }
    // if this place is a college anchor? not used but safe
    $('info-extra').innerHTML = extra;

    const visited = isVisited(placeId);
    $('btn-visit').textContent = visited ? '已探索 ✓' : '標記已探索';
    $('btn-visit').disabled = false;
  }

  function highlightSelected() {
    // simple: scale up selected building slightly by adjusting emissive-like effect via material color tweak not needed
    // we'll just keep selection in UI; visual highlight via ring
    buildingGroup.children.forEach(m => {
      if (!m.userData || !m.userData.placeId) return;
      // no-op for now; selection is shown in panel and toast
    });
  }

  /* ---------------- list / filters ---------------- */
  function renderPlaceList() {
    const list = $('place-list');
    const q = (state.search || '').trim().toLowerCase();
    const filter = state.filter;
    const places = state.places;

    // Build entries: places + departments as searchable entries
    const entries = [];
    for (const p of places) {
      const deptNames = (p.deptIds||[]).map(id => getDeptById(id)?.name || '').join(' ');
      const collegeNames = (p.collegeIds||[]).map(id => getCollegeById(id)?.name || '').join(' ');
      entries.push({
        kind: p.kind,
        id: p.id,
        name: p.name,
        sub: (p.tags||[]).slice(0,3).join('・'),
        icon: p.icon || '📍',
        color: p.color || '#ddd',
        searchText: `${p.name} ${deptNames} ${collegeNames} ${(p.tags||[]).join(' ')} ${(p.units||[]).join(' ')}`.toLowerCase(),
        placeId: p.id
      });
    }
    // also add standalone department entries (for discoverability)
    for (const college of COLLEGES) {
      for (const dept of college.departments) {
        if (dept.campus !== state.campusId) continue;
        // avoid duplicate if already represented by building name? keep as dept entry
        entries.push({
          kind: 'dept',
          id: 'dept:' + dept.id,
          name: dept.name,
          sub: `${college.name}｜${dept.building}`,
          icon: college.icon,
          color: college.color,
          searchText: `${dept.name} ${college.name} ${dept.building} ${(dept.tags||[]).join(' ')} ${(dept.programs||[]).join(' ')}`.toLowerCase(),
          placeId: null,
          deptId: dept.id,
          college
        });
      }
    }

    const filtered = entries.filter(e => {
      if (filter !== 'all') {
        if (filter === 'college') return e.kind === 'dept'; // show depts grouped feel; also accept
        if (filter === 'dept') return e.kind === 'dept';
        if (filter === 'building') return e.kind === 'building' || e.kind === 'landmark' || e.kind === 'gate';
      }
      return true;
    }).filter(e => !q || e.searchText.includes(q));

    // de-dup by name+kind for cleaner list when filter=all
    const seen = new Set();
    const finalList = [];
    for (const e of filtered) {
      const k = e.kind + '|' + e.name;
      if (seen.has(k)) continue;
      seen.add(k);
      finalList.push(e);
    }

    if (!finalList.length) {
      list.innerHTML = `<div style="padding:18px 8px;color:#7A8A89;font-size:14px;">找不到符合的地點。</div>`;
      return;
    }

    list.innerHTML = finalList.map(e => {
      const visited = e.kind === 'dept' ? isVisited(e.deptId) : isVisited(e.id);
      return `<div class="place-item ${visited ? 'visited' : ''}" data-entry-id="${escapeHtml(e.id)}" data-place-id="${escapeHtml(e.placeId||'')}" data-dept-id="${escapeHtml(e.deptId||'')}">
        <div class="place-icon" style="background:${escapeHtml(e.color)}22;color:${escapeHtml(e.color)}">${escapeHtml(e.icon)}</div>
        <div style="min-width:0;">
          <div class="place-name">${escapeHtml(e.name)}</div>
          <div class="place-sub">${escapeHtml(e.sub)}</div>
        </div>
        <div class="place-check">${visited ? '✓' : ''}</div>
      </div>`;
    }).join('');

    list.querySelectorAll('.place-item').forEach(el => {
      el.addEventListener('click', () => {
        const placeId = el.getAttribute('data-place-id');
        const deptId = el.getAttribute('data-dept-id');
        if (deptId) {
          selectDept(deptId);
        } else if (placeId) {
          selectPlace(placeId, { openPanel: true });
          focusPlace(placeId);
        }
      });
    });
  }

  function selectDept(deptId) {
    const d = getDeptById(deptId);
    if (!d) return;
    // find a place containing this dept
    const place = state.places.find(p => (p.deptIds||[]).includes(deptId));
    if (place) {
      selectPlace(place.id, { openPanel: true });
      focusPlace(place.id);
    } else {
      // show dept info directly in panel
      showDeptOnly(d);
    }
  }

  function showDeptOnly(d) {
    state.selectedId = null;
    state.selectedDeptId = d.id;
    $('info-panel').classList.remove('hidden');
    $('info-type').textContent = `系所｜${d.college?.name || ''}`;
    $('info-name').textContent = d.name;
    $('info-meta').textContent = `${CAMPUSES[d.campus]?.name || ''}・${d.building || ''}`;
    $('info-desc').innerHTML = `<p>${escapeHtml(d.feature || '')}</p>`;
    $('info-tags').innerHTML = (d.tags||[]).map(t=>`<span class="tag">${escapeHtml(t)}</span>`).join('');
    $('info-extra').innerHTML = `<h4>學制/班別</h4><ul>${(d.programs||[]).map(p=>`<li>${escapeHtml(p)}</li>`).join('')}</ul>${d.note?`<p style="margin-top:8px;font-size:12px;color:#D07A3A;font-weight:700;">備註：${escapeHtml(d.note)}</p>`:''}`;
    const visited = isVisited(d.id);
    $('btn-visit').textContent = visited ? '已探索 ✓' : '標記已探索';
  }

  /* ---------------- minimap ---------------- */
  function drawMinimap() {
    const c = $('minimap');
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = '#EDF8F1';
    ctx.fillRect(0,0,W,H);

    const campus = CAMPUSES[state.campusId];
    const b = campus.bounds;
    const pad = 14;
    const scale = Math.min((W - pad*2) / (b.maxX - b.minX), (H - pad*2) / (b.maxZ - b.minZ));
    const ox = W/2;
    const oy = H/2;
    const tx = (x) => ox + x * scale;
    const ty = (z) => oy + z * scale;

    // ground
    ctx.fillStyle = '#D6F0DD';
    ctx.fillRect(tx(b.minX), ty(b.minZ), (b.maxX-b.minX)*scale, (b.maxZ-b.minZ)*scale);

    // places
    for (const p of state.places) {
      const w = (p.w || 1.5) * scale;
      const h = (p.d || 1.5) * scale;
      ctx.fillStyle = p.kind === 'gate' ? '#E8D6A8' : (p.color || '#bbb');
      ctx.globalAlpha = p.kind === 'landmark' ? 0.55 : 0.85;
      ctx.fillRect(tx(p.x) - w/2, ty(p.z) - h/2, w, h);
      ctx.globalAlpha = 1;
      if (state.selectedId === p.id) {
        ctx.strokeStyle = '#FF7A59';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx(p.x)-w/2-1, ty(p.z)-h/2-1, w+2, h+2);
      }
    }

    // player
    ctx.fillStyle = '#2FA8A0';
    ctx.beginPath();
    ctx.arc(tx(player.pos.x), ty(player.pos.z), 4, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // direction
    ctx.strokeStyle = '#2FA8A0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx(player.pos.x), ty(player.pos.z));
    ctx.lineTo(tx(player.pos.x + Math.sin(player.dir)*10), ty(player.pos.z + Math.cos(player.dir)*10));
    ctx.stroke();
  }

  /* ---------------- events ---------------- */
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    updateCamera();
  }

  function onCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length) {
      const obj = hits[0].object;
      if (obj.userData.npcId) { showNpcInfo(obj.userData.npcId); return; }
      if (obj.userData.placeId) { selectPlace(obj.userData.placeId, { openPanel: true }); return; }
    }
  }

  function bindUI() {
    window.addEventListener('resize', onResize);
    canvas.addEventListener('click', onCanvasClick);

    window.addEventListener('keydown', (e) => {
      state.keys[e.code] = true;
      if (e.code === 'KeyE') {
        // if a place is selected and close, interact; else interact nearby
        if (state.selectedId && state.nearbyId === state.selectedId) {
          $('info-panel').classList.remove('hidden');
        } else {
          interactNearby();
        }
      }
      if (e.key === 'Escape') {
        $('info-panel').classList.add('hidden');
      }
    });
    window.addEventListener('keyup', (e) => { state.keys[e.code] = false; });

    // campus switch
    $$('.campus-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.campus;
        if (id !== state.campusId) loadCampus(id);
      });
    });

    // filters/search
    $$('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        $$('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderPlaceList();
      });
    });
    $('place-search').addEventListener('input', (e) => { state.search = e.target.value; renderPlaceList(); });

    // panel toggle
    $('panel-toggle').addEventListener('click', () => {
      state.panelCollapsed = !state.panelCollapsed;
      $('side-panel').classList.toggle('collapsed', state.panelCollapsed);
      $('panel-toggle').textContent = state.panelCollapsed ? '展開' : '收合';
    });

    // info actions
    $('info-close').addEventListener('click', () => $('info-panel').classList.add('hidden'));
    $('btn-visit').addEventListener('click', () => {
      if (state.selectedNpcId) { $('info-panel').classList.add('hidden'); return; }
      if (state.selectedDeptId && !state.selectedId) {
        markVisited(state.selectedDeptId);
        toast('已收集探索徽章！');
        const d = getDeptById(state.selectedDeptId);
        if (d) showDeptOnly(d);
        return;
      }
      if (!state.selectedId) return;
      markVisited(state.selectedId);
      const place = state.placeMap.get(state.selectedId);
      if (place && place.deptIds) place.deptIds.forEach(id => markVisited(id));
      toast('已收集探索徽章！');
    });
    $('btn-focus').addEventListener('click', () => {
      if (state.selectedNpcId) return;
      if (state.selectedDeptId && !state.selectedId) {
        const d = getDeptById(state.selectedDeptId);
        if (d) {
          if (d.campus !== state.campusId) { loadCampus(d.campus); setTimeout(()=>selectDept(d.id), 120); }
          else selectDept(d.id);
        }
        return;
      }
      if (state.selectedId) focusPlace(state.selectedId);
    });

    // topbar actions
    $('btn-logout').addEventListener('click', () => {
      if (confirm('確定要登出嗎？')) logout();
    });
    $('btn-edit-avatar').addEventListener('click', () => {
      const user = currentUser();
      if (user) openAvatarScreen(user);
    });

    // mobile controls
    const map = { up:'touch_up', down:'touch_down', left:'touch_left', right:'touch_right' };
    $$('#mobile-controls [data-move]').forEach(btn => {
      const key = map[btn.dataset.move];
      const down = (ev) => { ev.preventDefault(); state.keys[key] = true; };
      const up = (ev) => { ev.preventDefault(); state.keys[key] = false; };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });
    $('btn-interact').addEventListener('click', (e) => { e.preventDefault(); interactNearby(); });

    // zoom with wheel
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      camZoom = clamp(camZoom + (e.deltaY > 0 ? 0.08 : -0.08), 0.55, 1.8);
      updateCamera();
    }, { passive: false });

    // drag to pan camera slightly (right-drag or middle drag) - simple: pointer drag moves cam target
    let dragging = false;
    let dragLast = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 2 || e.button === 1) { dragging = true; dragLast = {x:e.clientX,y:e.clientY}; canvas.setPointerCapture(e.pointerId); }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging || !dragLast) return;
      const dx = e.clientX - dragLast.x;
      const dy = e.clientY - dragLast.y;
      dragLast = {x:e.clientX,y:e.clientY};
      // pan in world XZ based on isometric camera
      const panSpeed = 0.02 * camZoom;
      camTarget.x += (-dx - dy) * panSpeed * 0.7;
      camTarget.z += (dx - dy) * panSpeed * 0.7;
      camLook.copy(camTarget);
      updateCamera();
    });
    canvas.addEventListener('pointerup', () => { dragging=false; dragLast=null; });
    canvas.addEventListener('pointerleave', () => { dragging=false; dragLast=null; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---------------- loop ---------------- */
  let lastTime = 0;
  let minimapAccum = 0;
  function frame(t) {
    if (!state.running) return;
    requestAnimationFrame(frame);
    const dt = Math.min((t - lastTime) / 1000, 0.05);
    lastTime = t;
    updatePlayer(dt);
    renderer.render(scene, camera);
    minimapAccum += dt;
    if (minimapAccum > 0.1) { minimapAccum = 0; drawMinimap(); }
  }

  function start() {
    if (state.running) return;
    state.running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() { state.running = false; }

  function init() {
    updateCamera();
    bindUI();
    onResize();
  }

  function getState() { return state; }
  function refreshAvatar() { buildPlayerAvatar(); }
  function resize() { onResize(); }

  return { init, start, stop, setUser, loadCampus, getState, refreshAvatar, resize };
}

/* ----------------------------- boot ----------------------------- */
function boot() {
  initAuth();
  bindAvatarUI();

  // auto-login if session exists
  const user = currentUser();
  if (user) {
    afterAuth(user);
  } else {
    showScreen('auth-screen');
  }
}

boot();
