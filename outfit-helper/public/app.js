'use strict';

const $ = (id) => document.getElementById(id);

const LS = {
  city: 'yi_city',
  style: 'yi_style',
  prefer: 'yi_prefer',
  items: 'yi_items',
  views: 'yi_views',
  cities: 'yi_cities',
  achs: 'yi_achs',
  seen: 'yi_seen',
};

function loadLS(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function saveLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 存不下就算了 */
  }
}

const state = {
  city: loadLS(LS.city, '上海'),
  lat: null,
  lon: null,
  style: loadLS(LS.style, '通用'),
  prefer: loadLS(LS.prefer, 'none'),
  items: loadLS(LS.items, []),
  data: null,
};

const STYLES = ['通用', '休闲', '通勤', '约会', '运动'];
const PREFERS = [
  { id: 'none', label: '不冷不热' },
  { id: 'warm', label: '怕冷 +2°C' },
  { id: 'cool', label: '怕热 −2°C' },
];
const CITIES = ['上海', '北京', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆'];
const CATEGORIES = ['上衣', '下装', '外套', '鞋子', '配饰'];
const CATEGORY_EMOJI = { '上衣': '👕', '下装': '👖', '外套': '🧥', '鞋子': '👟', '配饰': '🧣' };

const ACHS = [
  { id: 'first', name: '初次见面', emoji: '✨', desc: '第一次查看穿搭' },
  { id: 'view5', name: '穿搭常客', emoji: '🔁', desc: '累计查看 5 次' },
  { id: 'view10', name: '穿搭达人', emoji: '👑', desc: '累计查看 10 次' },
  { id: 'city3', name: '城市漫游者', emoji: '🗺️', desc: '查看过 3 个城市' },
  { id: 'wardrobe', name: '衣柜主人', emoji: '🧺', desc: '添加了第一件衣服' },
  { id: 'style', name: '有品位', emoji: '🎨', desc: '设置过风格偏好' },
];

const BG_GRADIENT = {
  clear: ['#ffd96b', '#ff9a62'],
  cloudy: ['#b9c6d8', '#7f95b0'],
  fog: ['#c9cfd6', '#9aa6b2'],
  rain: ['#5b7b9d', '#33455f'],
  snow: ['#dce8f5', '#8fb0d4'],
  thunder: ['#4a4a5a', '#23232f'],
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

let toastTimer = null;
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

// ---------- 成就 ----------
function getUnlocked() {
  const views = loadLS(LS.views, 0);
  const cities = loadLS(LS.cities, []);
  const unlocked = new Set(loadLS(LS.achs, []));
  const defs = [
    { id: 'first', cond: views >= 1 },
    { id: 'view5', cond: views >= 5 },
    { id: 'view10', cond: views >= 10 },
    { id: 'city3', cond: cities.length >= 3 },
    { id: 'wardrobe', cond: state.items.length >= 1 },
    { id: 'style', cond: state.style !== '通用' },
  ];
  const fresh = [];
  for (const d of defs) {
    if (d.cond && !unlocked.has(d.id)) {
      unlocked.add(d.id);
      fresh.push(d.id);
    }
  }
  saveLS(LS.achs, [...unlocked]);
  return { unlocked, fresh };
}

function renderBadges() {
  const { unlocked, fresh } = getUnlocked();
  const seen = new Set(loadLS(LS.seen, []));
  const neverSeen = fresh.filter((id) => !seen.has(id));
  if (neverSeen.length) {
    seen.add(neverSeen[0]);
    saveLS(LS.seen, [...seen]);
    const a = ACHS.find((x) => x.id === neverSeen[0]);
    if (a) setTimeout(() => showToast(`🎉 解锁小惊喜：${a.emoji} ${a.name}（${a.desc}）`), 500);
  }
  $('badgeList').innerHTML = ACHS.map((a) => {
    const on = unlocked.has(a.id);
    return `<div class="badge ${on ? '' : 'locked'}">
      <div class="b-emoji">${on ? a.emoji : '🔒'}</div>
      <div class="b-name">${a.name}</div>
      <div class="b-desc">${a.desc}</div>
    </div>`;
  }).join('');
}

// ---------- 城市 ----------
function renderCityChips() {
  $('cityChips').innerHTML = CITIES.map((c) =>
    `<button class="chip ${c === state.city ? 'active' : ''}" data-city="${esc(c)}">${esc(c)}</button>`
  ).join('');
  $('cityChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.city = b.dataset.city;
    state.lat = state.lon = null;
    saveLS(LS.city, state.city);
    $('cityInput').value = state.city;
    renderCityChips();
    loadData();
  });
}

let cityTimer = null;
function setupCityInput() {
  const input = $('cityInput');
  input.value = state.city;
  input.addEventListener('input', () => {
    clearTimeout(cityTimer);
    const q = input.value.trim();
    if (!q) return;
    cityTimer = setTimeout(async () => {
      try {
        const res = await fetch('/api/geocode?q=' + encodeURIComponent(q));
        const data = await res.json();
        const dl = $('cityList');
        dl.innerHTML = (data.results || [])
          .map((r) => `<option value="${esc(r.admin1 ? r.name + '（' + r.admin1 + '）' : r.name)}">`)
          .join('');
      } catch { /* 忽略提示失败 */ }
    }, 300);
  });
  $('cityBtn').addEventListener('click', () => {
    const q = input.value.trim().replace(/（.*?）/g, '');
    if (q) { state.city = q; state.lat = state.lon = null; loadData(); }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('cityBtn').click();
  });
}

// ---------- 偏好 ----------
function renderStyleChips() {
  $('styleChips').innerHTML = STYLES.map((s) =>
    `<button class="chip ${s === state.style ? 'active' : ''}" data-style="${esc(s)}">${esc(s)}</button>`
  ).join('');
  $('styleChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.style = b.dataset.style;
    saveLS(LS.style, state.style);
    renderStyleChips();
    renderBadges();
    loadData();
  });
}

function renderPreferChips() {
  $('preferChips').innerHTML = PREFERS.map((p) =>
    `<button class="chip ${p.id === state.prefer ? 'active' : ''}" data-prefer="${p.id}">${esc(p.label)}</button>`
  ).join('');
  $('preferChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.prefer = b.dataset.prefer;
    saveLS(LS.prefer, state.prefer);
    renderPreferChips();
    loadData();
  });
}

// ---------- 个人衣库 ----------
function renderWardrobe() {
  const list = $('wardrobeList');
  if (!state.items.length) {
    list.innerHTML = '<li style="color:var(--muted);justify-content:center">还没有衣服，添加几件试试</li>';
    return;
  }
  list.innerHTML = state.items.map((it) => `
    <li>
      <span>${esc(it.emoji || CATEGORY_EMOJI[it.category] || '🧥')}</span>
      <span class="w-name">${esc(it.name)}${it.waterproof ? ' 💧' : ''}</span>
      <span class="w-cat">${esc(it.category)}</span>
      <span class="w-warm">${it.warmth}°C</span>
      <button class="del" data-del="${it.id}" title="删除">✕</button>
    </li>`).join('');
  list.querySelectorAll('.del').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.items = state.items.filter((i) => String(i.id) !== String(btn.dataset.del));
      saveLS(LS.items, state.items);
      renderWardrobe();
      loadData();
    });
  });
}

function setupWardrobe() {
  const catSel = $('itemCategory');
  catSel.innerHTML = CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('');
  const warmth = $('itemWarmth');
  const warmthVal = $('itemWarmthVal');
  warmth.addEventListener('input', () => { warmthVal.textContent = warmth.value + '°C'; });
  $('addItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('itemName').value.trim();
    if (!name) return;
    state.items.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      name,
      category: catSel.value,
      warmth: Number(warmth.value),
      waterproof: $('itemWater').checked,
      emoji: CATEGORY_EMOJI[catSel.value] || '🧥',
    });
    saveLS(LS.items, state.items);
    $('itemName').value = '';
    $('itemWater').checked = false;
    renderWardrobe();
    renderBadges();
    loadData();
    showToast('已加入我的衣库 🧺');
  });
}

// ---------- 数据加载 ----------
function setStatus(msg) {
  const s = $('statusText');
  if (msg) {
    s.textContent = msg;
    s.hidden = false;
  } else {
    s.hidden = true;
  }
}

function colorTip(avg) {
  if (avg >= 28) return '🎨 配色建议：今天适合浅色系，清爽又防晒';
  if (avg >= 20) return '🎨 配色建议：明亮色系，元气满满';
  if (avg >= 10) return '🎨 配色建议：大地色系，温柔耐看';
  return '🎨 配色建议：深色系更显暖，叠穿更有层次';
}

async function loadData() {
  setStatus(null);
  $('weatherText').textContent = '加载中…';
  const q = new URLSearchParams({
    city: state.city,
    style: state.style,
    prefer: state.prefer,
    items: JSON.stringify(state.items),
  });
  if (state.lat != null && state.lon != null) {
    q.set('lat', state.lat);
    q.set('lon', state.lon);
  }
  try {
    const res = await fetch('/api/outfit?' + q.toString());
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '加载失败');
    state.data = data;
    state.city = data.city;
    saveLS(LS.city, data.city);
    render(data);
    const views = loadLS(LS.views, 0) + 1;
    saveLS(LS.views, views);
    const cities = loadLS(LS.cities, []);
    if (!cities.includes(data.city)) {
      cities.push(data.city);
      saveLS(LS.cities, cities.slice(-10));
    }
    renderBadges();
  } catch (err) {
    setStatus('😢 ' + (err.message || '加载失败，稍后再试'));
    $('weatherText').textContent = '加载失败';
  }
}

function render(data) {
  const w = data.weather;
  const r = data.recommend;
  $('cityName').textContent = data.city;
  $('weatherEmoji').textContent = w.emoji;
  $('weatherText').textContent = w.text + (w.wind ? ' · 大风' : '');
  $('dateText').textContent = data.date;
  $('tempMax').textContent = Math.round(data.tempMax);
  $('tempMin').textContent = Math.round(data.tempMin);
  const meta = [];
  if (w.precipProb != null) meta.push(`降水概率 ${w.precipProb}%`);
  if (w.wind) meta.push(`最大风 ${Math.round(w.windKmh)} km/h`);
  $('metaText').textContent = meta.join(' · ');

  $('formulaText').textContent = r.formulaText;
  $('adjustments').innerHTML = r.adjustments.length
    ? r.adjustments.map((a) => `<span class="adj-chip">${esc(a)}</span>`).join('')
    : '<span class="adj-chip none">今天无需加减</span>';

  // 穿搭小人换装
  const topItem = r.combo.find((c) => c.category === '上衣');
  const outerItem = r.combo.find((c) => c.category === '外套');
  const bottomItem = r.combo.find((c) => c.category === '下装');
  const shoesItem = r.combo.find((c) => c.category === '鞋子');
  $('mTop').textContent = (outerItem || topItem)?.emoji || '👕';
  $('mBottom').textContent = bottomItem?.emoji || '👖';
  $('mShoes').textContent = shoesItem?.emoji || '👟';
  $('mInner').textContent = topItem && outerItem ? '里层：' + topItem.name : '';
  $('mRain').hidden = !w.rain;
  $('colorTip').textContent = colorTip(data.avgTemp);
  $('totalText').textContent = `合计 ≈ ${r.total}°C · 需要 ${r.need}°C`;

  // 具体造型（右边插画 + 单品清单）
  const look = STYLE_LOOKS[state.style] || STYLE_LOOKS['通用'];
  const band = bandFor(data.avgTemp);
  const palette = look.palettes[band];
  $('styleTag').textContent = look.label;
  $('lookTip').textContent = look.tips;
  $('flatlay').innerHTML = r.combo.map((it) => {
    const g = GARMENTS[it.garment] || GARMENTS.tshirt;
    const svg = g({ main: paletteColorFor(it.category, palette) });
    return svg ? `<div class="fl-item">${svg}</div>` : '';
  }).join('');
  $('palette').innerHTML = Object.entries(palette)
    .map(([k, v]) => `<span class="dot" style="background:${v}" title="${k}"></span>`)
    .join('');
  $('lookItems').innerHTML = r.combo.map((it, i) =>
    `<div class="lk-item"><span class="lk-num">${i + 1}</span><span>${esc(it.name)}</span><small>${it.warmth}°C</small></div>`
  ).join('');

  $('outfitList').innerHTML = r.combo.map((it) => `
    <div class="outfit-item">
      <div class="o-emoji">${esc(it.emoji)}</div>
      <div class="o-info">
        <div class="o-name">${esc(it.name)}${it.source === '我的衣库' ? '<span class="src-mine">我的</span>' : ''}</div>
        <div class="o-cat">${esc(it.category)}</div>
      </div>
      <div class="o-warmth">${it.warmth}°C</div>
    </div>`).join('');
  $('noteText').textContent = r.note;

  $('extras').innerHTML = r.extras.length
    ? r.extras.map((e) => `<div class="tip"><span>${esc(e.emoji)}</span> ${esc(e.reason)}：${esc(e.name)}</div>`).join('')
    : '';

  $('greetingText').textContent = r.greeting;
  $('praiseText').textContent = '💬 ' + r.praise;
  $('triviaText').textContent = '冷知识：' + r.joke;

  document.body.className = 'weather-' + w.group;
}

// ---------- 穿搭卡 ----------
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCard() {
  const data = state.data;
  if (!data) return;
  const w = data.weather;
  const r = data.recommend;
  const canvas = $('cardCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const g = BG_GRADIENT[w.group] || BG_GRADIENT.cloudy;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, g[0]);
  grad.addColorStop(1, g[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '700 44px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('今日穿搭', W / 2, 88);
  ctx.font = '28px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`${data.city} · ${data.date}`, W / 2, 132);

  ctx.font = '120px sans-serif';
  ctx.fillText(w.emoji, W / 2, 280);

  ctx.font = '700 34px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`${w.text}`, W / 2, 340);
  ctx.font = '32px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`最高 ${Math.round(data.tempMax)}°C · 最低 ${Math.round(data.tempMin)}°C`, W / 2, 388);
  ctx.font = '26px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(r.formulaText, W / 2, 428);

  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 458);
  ctx.lineTo(W - 80, 458);
  ctx.stroke();

  let y = 510;
  for (const it of r.combo) {
    ctx.textAlign = 'left';
    ctx.font = '44px sans-serif';
    ctx.fillText(it.emoji, 100, y);
    ctx.textAlign = 'left';
    ctx.font = '600 30px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillText(`${it.name}${it.source === '我的衣库' ? '（我的）' : ''}`, 176, y);
    ctx.textAlign = 'right';
    ctx.font = '700 30px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(`${it.warmth}°C`, W - 100, y);
    y += 62;
  }
  ctx.textAlign = 'center';
  ctx.font = '600 28px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`合计 ≈ ${r.total}°C`, W / 2, y + 8);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'italic 26px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`“${r.praise}”`, W / 2, y + 66);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '22px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('👗 衣酱 · 26°C 穿衣法则', W / 2, H - 46);

  $('cardModal').hidden = false;
}

function setupShare() {
  $('shareBtn').addEventListener('click', () => {
    if (!state.data) { showToast('先等搭配加载出来哦'); return; }
    drawCard();
  });
  $('closeModal').addEventListener('click', () => { $('cardModal').hidden = true; });
  $('cardModal').addEventListener('click', (e) => {
    if (e.target === $('cardModal')) $('cardModal').hidden = true;
  });
  $('downloadBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `今日穿搭-${state.data.city}-${state.data.date}.png`;
    a.href = $('cardCanvas').toDataURL('image/png');
    a.click();
    showToast('卡片已保存 💾');
  });
}

// ---------- 初始化 ----------
function openDrawer() {
  $('drawerOverlay').hidden = false;
  $('drawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  $('drawer').classList.remove('open');
  $('drawerOverlay').hidden = true;
  document.body.style.overflow = '';
}

function init() {
  $('openSettings').addEventListener('click', openDrawer);
  $('drawerClose').addEventListener('click', closeDrawer);
  $('drawerOverlay').addEventListener('click', closeDrawer);
  // 点天气卡片上的城市名，直接打开设置换城市
  $('cityName').addEventListener('click', () => {
    openDrawer();
    setTimeout(() => $('cityInput').focus(), 300);
  });
  renderCityChips();
  setupCityInput();
  renderStyleChips();
  renderPreferChips();
  renderWardrobe();
  setupWardrobe();
  setupShare();
  renderBadges();
  loadData();
}

document.addEventListener('DOMContentLoaded', init);
