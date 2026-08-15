'use strict';

// 26°C 穿衣法则：26 − 当天温度 = 需要的衣服温度值
// 温度值表参照中国天气网广为流传的「26℃万能穿衣法则」

const WMO = {
  0: { text: '晴', emoji: '☀️', rain: false, snow: false },
  1: { text: '晴间多云', emoji: '🌤️', rain: false, snow: false },
  2: { text: '多云', emoji: '⛅', rain: false, snow: false },
  3: { text: '阴', emoji: '☁️', rain: false, snow: false },
  45: { text: '雾', emoji: '🌫️', rain: false, snow: false },
  48: { text: '雾凇', emoji: '🌫️', rain: false, snow: false },
  51: { text: '毛毛雨', emoji: '🌦️', rain: true, snow: false },
  53: { text: '毛毛雨', emoji: '🌦️', rain: true, snow: false },
  55: { text: '毛毛雨', emoji: '🌦️', rain: true, snow: false },
  56: { text: '冻雨', emoji: '🌧️', rain: true, snow: false },
  57: { text: '冻雨', emoji: '🌧️', rain: true, snow: false },
  61: { text: '小雨', emoji: '🌧️', rain: true, snow: false },
  63: { text: '中雨', emoji: '🌧️', rain: true, snow: false },
  65: { text: '大雨', emoji: '🌧️', rain: true, snow: false },
  66: { text: '冻雨', emoji: '🌧️', rain: true, snow: false },
  67: { text: '冻雨', emoji: '🌧️', rain: true, snow: false },
  71: { text: '小雪', emoji: '❄️', rain: false, snow: true },
  73: { text: '中雪', emoji: '❄️', rain: false, snow: true },
  75: { text: '大雪', emoji: '❄️', rain: false, snow: true },
  77: { text: '雪粒', emoji: '❄️', rain: false, snow: true },
  80: { text: '阵雨', emoji: '🌧️', rain: true, snow: false },
  81: { text: '阵雨', emoji: '🌧️', rain: true, snow: false },
  82: { text: '强阵雨', emoji: '⛈️', rain: true, snow: false },
  85: { text: '阵雪', emoji: '❄️', rain: false, snow: true },
  86: { text: '阵雪', emoji: '❄️', rain: false, snow: true },
  95: { text: '雷阵雨', emoji: '⛈️', rain: true, snow: false },
  96: { text: '雷阵雨伴冰雹', emoji: '⛈️', rain: true, snow: false },
  99: { text: '强雷暴', emoji: '⛈️', rain: true, snow: false },
};

const GROUPS = {
  clear: [0, 1, 2],
  cloudy: [3],
  fog: [45, 48],
  rain: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
  snow: [71, 73, 75, 77, 85, 86],
  thunder: [95, 96, 99],
};

const GREETING = {
  clear: ['太阳当空照，今天主打一个清凉～', '阳光正好，出门自带滤镜！', '天晴气爽，衣品上线～'],
  cloudy: ['云朵当班，温度刚刚好，轻松出门～', '阴天也挡不住你的好状态！', '今天不晒不闷，是舒服的一天～'],
  fog: ['雾气蒙蒙，慢慢走，稳稳美～', '雾天出行，注意脚下，保持优雅～'],
  rain: ['雨神驾到，伞和防滑鞋已就位！', '下雨天，也要穿出氛围感～', '今天有雨，穿搭里藏着温柔～'],
  snow: ['雪花飘起来啦，暖乎乎地出门吧！', '雪天限定穿搭，今天做最暖的崽！', '下雪啦，把自己裹成小暖炉～'],
  thunder: ['雷雨来串门，宅家或带伞，都听你的～', '打雷下雨，穿搭也要稳稳的！'],
};

const PRAISE = [
  '今天这套，气质直接拉满！',
  '这一身出门，回头率我不敢想。',
  '你穿这一身，就是今天最亮的那颗星。',
  '稳了，这套穿搭直接封神。',
  '今天的你，连衣角都好看。',
  '这搭配，懂穿搭的人都得点赞。',
  '清爽又好看，今天的状态满分。',
  '这一身，走路都带风～',
];

const JOKES = [
  '为什么手机要穿外套？因为它容易“关机”……',
  '冷知识：你今天的穿搭，比天气预报还准。',
  '为什么衣服会生气？因为你总是“穿”新厌旧……',
  '为什么裤子总爱开玩笑？因为它有“裤”点幽默。',
  '问：什么衣服最会说话？答：会“衣”言“衣”语的外套。',
  '为什么毛衣怕冷？因为它是“织”出来的……',
  '为什么帽子最谦虚？因为它总爱低头。',
  '为什么牛仔裤最坚强？因为它总能“裤”住心情。',
  '为什么围巾最温柔？因为它总想“围”住你。',
  '为什么鞋子最贴心？因为它陪你走过每一步。',
  '为什么风衣最潇洒？因为风都追不上它。',
  '今天穿好看点，因为好看的人运气都不会太差。',
];

function dayOfYear(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

function pickByDay(list, salt) {
  const i = Math.abs((dayOfYear() + salt) % list.length);
  return list[i];
}

function describeWeather(code, windKmh, precipProb) {
  const w = WMO[code] || { text: '天气未知', emoji: '🌡️', rain: false, snow: false };
  let group = 'cloudy';
  for (const [g, codes] of Object.entries(GROUPS)) {
    if (codes.includes(code)) group = g;
  }
  return {
    text: w.text,
    emoji: w.emoji,
    rain: w.rain,
    snow: w.snow,
    wind: (windKmh || 0) >= 20,
    windKmh: windKmh || 0,
    precipProb: precipProb,
    group,
  };
}

function defaultGarment(category) {
  return { '上衣': 'tshirt', '下装': 'jeans', '外套': 'denimjacket', '鞋子': 'sneaker', '配饰': 'none' }[category] || 'tshirt';
}

function buildPool(db, userItems) {
  const rows = db.prepare('SELECT * FROM clothing_items').all();
  const pool = rows.map((r) => ({
    id: `d${r.id}`,
    name: r.name,
    category: r.category,
    warmth: r.warmth,
    style: r.style,
    waterproof: !!r.waterproof,
    windproof: !!r.windproof,
    emoji: r.emoji,
    garment: r.garment || defaultGarment(r.category),
    fromUser: false,
  }));
  for (const u of userItems || []) {
    if (!u || !u.name || !u.category) continue;
    const w = Number(u.warmth);
    if (!Number.isFinite(w)) continue;
    pool.push({
      id: `u${u.id || Math.random()}`,
      name: String(u.name).slice(0, 30),
      category: String(u.category),
      warmth: w,
      style: '通用',
      waterproof: !!u.waterproof,
      windproof: !!u.windproof,
      emoji: u.emoji || '🧥',
      garment: u.garment || defaultGarment(u.category),
      fromUser: true,
    });
  }
  return pool;
}

function chooseBest(pool, category, target, style, used) {
  let best = null;
  let bestScore = Infinity;
  for (const it of pool) {
    if (it.category !== category || used.has(it.id)) continue;
    const gap = Math.abs(it.warmth - target);
    const styleScore = style && style !== '通用'
      ? (it.style === style ? 0 : it.style === '通用' ? 1 : 2)
      : (it.style === '通用' ? 0 : 1);
    // 个人衣库在误差允许范围内优先；超出 1.5°C 则不强行使用
    const score = (gap > 1.5 ? 1000 : 0) + gap * 10 + styleScore * 12 + (it.fromUser ? -12 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = it;
    }
  }
  return best;
}

function pickTopOuter(pool, rest, style, used) {
  const tops = pool.filter((i) => i.category === '上衣' && !used.has(i.id));
  const outers = pool.filter((i) => i.category === '外套' && !used.has(i.id));
  let best = null;
  let bestScore = Infinity;
  for (const top of tops) {
    for (const outer of [null, ...outers]) {
      const sum = top.warmth + (outer ? outer.warmth : 0);
      const gap = Math.abs(sum - rest);
      let score = gap * 5;
      // 明显不够暖的组合尽量避开（极寒天气实在凑不够时才无奈选用）
      if (sum < rest && gap > 1.5) score += 30;
      // 需要一定保暖量时，里层别穿太薄，避免"短袖+厚外套"式搭配
      if (rest >= 5 && top.warmth < 2) score += 8;
      // 天气没那么冷时，不要一上来就上最厚的外套
      if (outer && outer.warmth >= 8 && rest < 13) score += 10;
      const styleScore = style && style !== '通用'
        ? (top.style === style ? 0 : top.style === '通用' ? 1 : 2)
          + (outer ? (outer.style === style ? 0 : outer.style === '通用' ? 1 : 2) : 0)
        : (top.style === '通用' ? 0 : 1) + (outer ? (outer.style === '通用' ? 0 : 1) : 0);
      score += styleScore * 2;
      score += outer ? 1 : 0; // 差不多合适时，优先少穿一件
      if (top.fromUser) score -= 6;
      if (outer && outer.fromUser) score -= 6;
      if (score < bestScore) {
        bestScore = score;
        best = { top, outer };
      }
    }
  }
  return best;
}

function recommend(db, { avgTemp, weather, style = '通用', prefer = 'none', userItems = [] }) {
  const rain = weather.rain;
  const wind = weather.wind;
  const snow = weather.snow;

  let need = 26 - avgTemp;
  const adjustments = [];
  if (rain && wind) {
    need += 2;
    adjustments.push('下雨+大风 +2°C');
  } else if (rain) {
    need += 2;
    adjustments.push('下雨 +2°C');
  } else if (wind) {
    need += 2;
    adjustments.push('大风 +2°C');
  }
  if (prefer === 'warm') {
    need += 2;
    adjustments.push('怕冷 +2°C');
  }
  if (prefer === 'cool') {
    need -= 2;
    adjustments.push('怕热 −2°C');
  }
  const rawNeed = Math.round(need * 10) / 10;
  const effectiveNeed = Math.max(0, rawNeed);

  const pool = buildPool(db, userItems);
  const used = new Set();
  const combo = [];
  const extras = [];

  // 下装
  const bottomTarget = effectiveNeed <= 1 ? 0 : effectiveNeed <= 5 ? 1 : effectiveNeed <= 9 ? 2 : effectiveNeed <= 14 ? 3 : 5;
  const bottom = chooseBest(pool, '下装', bottomTarget, style, used);
  if (bottom) {
    used.add(bottom.id);
    combo.push(bottom);
  }

  // 鞋子
  const shoeTarget = snow || avgTemp <= 0 ? 4 : rain && avgTemp >= 15 ? 1 : rain ? 4 : avgTemp >= 26 ? 0 : avgTemp >= 15 ? 1 : avgTemp >= 5 ? 1.5 : 2;
  const shoes = chooseBest(pool, '鞋子', shoeTarget, style, used);
  if (shoes) {
    used.add(shoes.id);
    combo.push(shoes);
  }

  // 上衣 + 外套（下装和鞋子的保暖度已计入总额）
  const rest = Math.max(
    0,
    effectiveNeed - (bottom ? bottom.warmth : 0) - (shoes ? shoes.warmth : 0)
  );
  if (rest <= 1.5) {
    const top = chooseBest(pool, '上衣', Math.max(rest, 0.5), style, used);
    if (top) {
      used.add(top.id);
      combo.push(top);
    }
  } else {
    const sel = pickTopOuter(pool, rest, style, used);
    if (sel) {
      used.add(sel.top.id);
      combo.push(sel.top);
      if (sel.outer) {
        used.add(sel.outer.id);
        combo.push(sel.outer);
      }
    }
  }

  const order = { '上衣': 0, '下装': 1, '外套': 2, '鞋子': 3 };
  combo.sort((a, b) => order[a.category] - order[b.category]);
  const total = Math.round(combo.reduce((s, i) => s + i.warmth, 0) * 10) / 10;

  // 小贴士
  if (rain) extras.push({ name: '雨伞', emoji: '☂️', reason: '今天有雨，出门带上' });
  if (wind) extras.push({ name: '防风外套', emoji: '🧥', reason: '风比较大，注意防风' });
  if (snow || avgTemp <= 2) extras.push({ name: '围巾 / 手套', emoji: '🧣', reason: '保暖加分' });
  if (avgTemp >= 30) extras.push({ name: '防晒', emoji: '🕶️', reason: '紫外线强，注意防晒' });

  let note = '';
  if (effectiveNeed >= 18) {
    note = '已经是冬季顶配，再冷就靠“多穿一件保暖内衣”大法！';
  } else if (effectiveNeed <= 1) {
    note = '今天不需要保暖层，怎么凉快怎么穿～';
  } else if (total < effectiveNeed - 1.5) {
    note = '这套稍微偏薄，怕冷的话记得加一件～';
  } else if (Math.abs(total - effectiveNeed) <= 1.5) {
    note = '这身加起来刚好够暖，完美～';
  } else {
    note = '这套稍微保暖一点，怕热的朋友可以减一件。';
  }

  return {
    rawNeed,
    need: effectiveNeed,
    adjustments,
    formulaText: `26°C − ${avgTemp}°C = ${rawNeed}°C`,
    combo: combo.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      warmth: c.warmth,
      emoji: c.emoji,
      garment: c.garment,
      source: c.fromUser ? '我的衣库' : '默认衣库',
    })),
    total,
    extras,
    note,
    greeting: GREETING[weather.group][dayOfYear() % GREETING[weather.group].length],
    praise: pickByDay(PRAISE, 7),
    joke: pickByDay(JOKES, 13),
  };
}

module.exports = { describeWeather, recommend };
