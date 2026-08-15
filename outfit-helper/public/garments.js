'use strict';

// 衣服插画库：手绘风的扁平插画，每件衣服都能换配色
function shade(hex, pct) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (pct < 0) {
    r = Math.round(r * (1 + pct));
    g = Math.round(g * (1 + pct));
    b = Math.round(b * (1 + pct));
  } else {
    r = Math.round(r + (255 - r) * pct);
    g = Math.round(g + (255 - g) * pct);
    b = Math.round(b + (255 - b) * pct);
  }
  return `rgb(${r},${g},${b})`;
}

function garm(c) {
  return { main: c.main, dark: c.dark || shade(c.main, -0.25), light: c.light || shade(c.main, 0.35) };
}

const GARMENTS = {
  tshirt: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M38 18 L22 26 L18 40 L30 46 L30 90 L90 90 L90 46 L102 40 L98 26 L82 18 L70 28 L50 28 Z" fill="${s.main}"/>
      <path d="M38 18 L22 26 L18 40 L30 46 L30 54 L18 44 L20 28 L38 20 Z" fill="${s.dark}" opacity="0.35"/>
      <path d="M82 18 L98 26 L102 40 L90 46 L90 54 L102 44 L100 28 L82 20 Z" fill="${s.dark}" opacity="0.35"/>
      <path d="M46 20 Q60 36 74 20" fill="none" stroke="${s.dark}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  },
  longsleeve: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 18 L16 34 L10 42 Q20 48 26 42 L32 90 L88 90 L94 42 Q100 48 110 42 L104 34 L80 18 L68 28 L52 28 Z" fill="${s.main}"/>
      <path d="M10 42 Q20 48 26 42 M94 42 Q100 48 110 42" fill="none" stroke="${s.dark}" stroke-width="3" opacity="0.5"/>
      <path d="M46 20 Q60 36 74 20" fill="none" stroke="${s.dark}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  },
  shirt: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M38 16 L22 24 L18 38 L30 44 L30 90 L90 90 L90 44 L102 38 L98 24 L82 16 L70 26 L50 26 Z" fill="${s.main}"/>
      <path d="M46 16 L58 30 L46 26 L34 30 Z" fill="${s.light}"/>
      <path d="M74 16 L62 30 L74 26 L86 30 Z" fill="${s.light}"/>
      <line x1="60" y1="38" x2="60" y2="84" stroke="${s.dark}" stroke-width="3" stroke-dasharray="4 5"/>
      <path d="M38 16 L22 24 L18 38 L30 44 L30 50 L18 42 L20 26 L38 18 Z" fill="${s.dark}" opacity="0.25"/>
      <path d="M82 16 L98 24 L102 38 L90 44 L90 50 L102 42 L100 26 L82 18 Z" fill="${s.dark}" opacity="0.25"/>
    </svg>`;
  },
  knit: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 18 L18 32 L14 44 L28 50 L30 76 L90 76 L92 50 L106 44 L102 32 L80 18 L68 28 L52 28 Z" fill="${s.main}"/>
      <path d="M30 76 L90 76 L90 86 L30 86 Z" fill="${s.dark}" opacity="0.5"/>
      <path d="M30 66 L90 66" stroke="${s.dark}" opacity="0.35" stroke-width="2" stroke-dasharray="3 4"/>
      <path d="M46 20 Q60 34 74 20" fill="none" stroke="${s.dark}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  },
  hoodie: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M42 14 Q60 4 78 14 L100 30 L92 46 L90 90 L30 90 L28 46 L20 30 Z" fill="${s.main}"/>
      <path d="M46 12 Q60 28 74 12 L74 30 L46 30 Z" fill="${s.dark}"/>
      <rect x="44" y="42" width="32" height="20" rx="6" fill="${s.light}"/>
      <path d="M30 76 L90 76 L90 86 L30 86 Z" fill="${s.dark}" opacity="0.35"/>
      <path d="M22 32 L30 44" stroke="${s.dark}" stroke-width="3" stroke-linecap="round"/>
      <path d="M98 32 L90 44" stroke="${s.dark}" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  },
  tank: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M46 20 L36 88 L84 88 L74 20 Q60 30 46 20 Z" fill="${s.main}"/>
      <path d="M42 18 L52 25 M78 18 L68 25" stroke="${s.dark}" stroke-width="4" stroke-linecap="round"/>
      <path d="M38 26 L36 88" stroke="${s.dark}" opacity="0.2" stroke-width="3"/>
      <path d="M82 26 L84 88" stroke="${s.dark}" opacity="0.2" stroke-width="3"/>
    </svg>`;
  },
  jeans: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="32" y="10" width="56" height="14" rx="3" fill="${s.main}" stroke="${s.dark}" stroke-width="2"/>
      <path d="M38 20 L34 88 L50 88 L52 44 L68 44 L70 88 L86 88 L82 20 Z" fill="${s.main}"/>
      <path d="M38 28 L36 62 M82 28 L84 62" stroke="${s.light}" stroke-width="4" opacity="0.8"/>
      <rect x="42" y="14" width="14" height="10" rx="2" fill="${s.dark}" opacity="0.45"/>
      <rect x="64" y="14" width="14" height="10" rx="2" fill="${s.dark}" opacity="0.45"/>
      <circle cx="46" cy="38" r="1.5" fill="${s.dark}"/>
      <circle cx="74" cy="38" r="1.5" fill="${s.dark}"/>
    </svg>`;
  },
  shorts: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="32" y="14" width="56" height="12" rx="3" fill="${s.main}" stroke="${s.dark}" stroke-width="2"/>
      <path d="M38 22 L34 56 L52 56 L52 40 L68 40 L68 56 L86 56 L82 22 Z" fill="${s.main}"/>
      <path d="M38 22 L34 56" stroke="${s.light}" stroke-width="4" opacity="0.75"/>
      <path d="M82 22 L86 56" stroke="${s.light}" stroke-width="4" opacity="0.75"/>
    </svg>`;
  },
  pants: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="32" y="10" width="56" height="12" rx="3" fill="${s.main}" stroke="${s.dark}" stroke-width="2"/>
      <path d="M38 18 L34 90 L50 90 L52 48 L68 48 L70 90 L86 90 L82 18 Z" fill="${s.main}"/>
      <path d="M38 26 L36 84 M82 26 L84 84" stroke="${s.dark}" stroke-width="3" opacity="0.35"/>
    </svg>`;
  },
  skirt: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="12" width="40" height="10" rx="3" fill="${s.main}" stroke="${s.dark}" stroke-width="2"/>
      <path d="M42 20 L30 90 L90 90 L78 20 Z" fill="${s.main}"/>
      <path d="M42 20 L30 90 M78 20 L90 90" stroke="${s.light}" stroke-width="3" opacity="0.75"/>
      <path d="M36 44 L84 44" stroke="${s.dark}" opacity="0.25" stroke-width="2"/>
    </svg>`;
  },
  denimjacket: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M34 16 L18 26 L14 42 L28 48 L28 90 L58 90 L58 50 L62 50 L62 90 L92 90 L92 48 L106 42 L102 26 L86 16 L72 28 L48 28 Z" fill="${s.main}"/>
      <path d="M34 16 L18 26 L14 42 L28 48 L28 56 L16 46 L18 28 L36 20 Z" fill="${s.dark}" opacity="0.4"/>
      <path d="M86 16 L102 26 L106 42 L92 48 L92 56 L104 46 L102 28 L84 20 Z" fill="${s.dark}" opacity="0.4"/>
      <rect x="43" y="48" width="15" height="12" rx="2" fill="${s.light}"/>
      <rect x="62" y="48" width="15" height="12" rx="2" fill="${s.light}"/>
      <line x1="60" y1="52" x2="60" y2="90" stroke="${s.dark}" stroke-width="3"/>
    </svg>`;
  },
  blazer: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 18 L24 26 L18 44 L30 52 L28 92 L92 92 L90 52 L102 44 L96 26 L80 18 L68 30 L52 30 Z" fill="${s.main}"/>
      <path d="M40 18 L30 34 L42 30 L52 30 L50 44 L40 52 L28 44 L24 28 Z" fill="${s.light}"/>
      <path d="M80 18 L90 34 L78 30 L68 30 L70 44 L80 52 L92 44 L96 28 Z" fill="${s.light}"/>
      <path d="M30 52 L28 92" stroke="${s.dark}" stroke-width="3"/>
      <path d="M90 52 L92 92" stroke="${s.dark}" stroke-width="3"/>
      <circle cx="60" cy="58" r="2" fill="${s.dark}"/>
    </svg>`;
  },
  trench: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M38 10 L22 20 L16 40 L30 48 L28 94 L92 94 L90 48 L104 40 L98 20 L82 10 L70 24 L50 24 Z" fill="${s.main}"/>
      <path d="M38 10 L28 26 L40 22 L50 22 L48 38 L38 46 L26 38 L20 22 Z" fill="${s.light}"/>
      <path d="M82 10 L92 26 L80 22 L70 22 L72 38 L82 46 L94 38 L100 22 Z" fill="${s.light}"/>
      <rect x="26" y="52" width="68" height="8" rx="2" fill="${s.dark}" opacity="0.55"/>
      <rect x="56" y="54" width="8" height="6" rx="2" fill="${s.dark}"/>
    </svg>`;
  },
  leather: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M42 20 L20 28 L16 46 L30 52 L30 90 L90 90 L90 52 L104 46 L100 28 L78 20 L66 32 L54 32 Z" fill="${s.main}"/>
      <path d="M42 20 L34 40 L52 36 L52 56 L36 62 L22 52 L18 34 Z" fill="${s.dark}" opacity="0.55"/>
      <path d="M44 36 L52 36 L50 58" fill="none" stroke="${s.light}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M30 40 L26 88 M90 40 L94 88" stroke="${s.light}" stroke-width="3" opacity="0.5"/>
    </svg>`;
  },
  woolcoat: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 12 L24 22 L18 42 L30 50 L28 94 L92 94 L90 50 L102 42 L96 22 L80 12 L68 26 L52 26 Z" fill="${s.main}"/>
      <path d="M40 12 L30 30 L42 26 L52 26 L50 44 L40 50 L28 44 L22 26 Z" fill="${s.light}"/>
      <path d="M80 12 L90 30 L78 26 L68 26 L70 44 L80 50 L92 44 L98 26 Z" fill="${s.light}"/>
      <circle cx="60" cy="42" r="2.5" fill="${s.dark}"/>
      <circle cx="60" cy="56" r="2.5" fill="${s.dark}"/>
      <circle cx="60" cy="70" r="2.5" fill="${s.dark}"/>
    </svg>`;
  },
  down: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M42 14 L22 24 L16 42 L30 50 L28 94 L92 94 L90 50 L104 42 L98 24 L78 14 L66 28 L54 28 Z" fill="${s.main}"/>
      <path d="M42 14 L22 24 L16 42 L30 50 L28 94 L48 94 L50 50 L48 28 L54 28 Z" fill="${s.dark}" opacity="0.35"/>
      <path d="M24 40 Q30 46 30 54 M24 56 Q30 62 30 70 M24 72 Q30 78 30 86" stroke="${s.dark}" opacity="0.45" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M96 40 Q90 46 90 54 M96 56 Q90 62 90 70 M96 72 Q90 78 90 86" stroke="${s.dark}" opacity="0.45" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
  },
  sneaker: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 62 Q16 48 30 46 L44 44 L50 30 L58 30 L58 46 L98 48 Q108 50 108 60 L108 66 L16 66 Z" fill="${s.main}"/>
      <rect x="16" y="64" width="92" height="10" rx="5" fill="${s.light}"/>
      <path d="M16 62 L108 62" stroke="${s.dark}" stroke-width="3" opacity="0.5"/>
      <path d="M40 46 L56 62 M56 46 L64 62" stroke="${s.light}" stroke-width="2.5" opacity="0.9"/>
    </svg>`;
  },
  boots: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M38 30 L34 84 L86 84 L88 30 L80 26 L78 50 L70 50 L70 30 L60 28 L58 50 L50 50 L50 30 Z" fill="${s.main}"/>
      <rect x="34" y="82" width="52" height="8" rx="3" fill="${s.dark}"/>
      <path d="M38 40 L82 40" stroke="${s.dark}" stroke-width="3" opacity="0.4"/>
    </svg>`;
  },
  flats: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 62 Q14 50 34 50 L86 52 Q104 54 106 62 L106 68 L14 68 Z" fill="${s.main}"/>
      <path d="M14 66 L106 66" stroke="${s.dark}" stroke-width="4" opacity="0.55"/>
      <path d="M34 50 Q30 44 36 42 L42 44 Z" fill="${s.light}"/>
    </svg>`;
  },
  sandals: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="66" rx="46" ry="12" fill="${s.main}" stroke="${s.dark}" stroke-width="2"/>
      <path d="M34 64 Q60 40 86 64" fill="none" stroke="${s.dark}" stroke-width="5" stroke-linecap="round"/>
      <path d="M42 66 Q60 52 78 66" fill="none" stroke="${s.dark}" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  },
  rainboot: (c) => {
    const s = garm(c);
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M38 26 L34 82 L86 82 L88 26 L80 22 L78 48 L70 48 L70 26 L60 24 L58 48 L50 48 L50 26 Z" fill="${s.main}"/>
      <rect x="34" y="80" width="52" height="10" rx="4" fill="${s.dark}"/>
      <path d="M40 34 L82 34" stroke="${s.light}" stroke-width="4" opacity="0.6"/>
    </svg>`;
  },
  none: () => '',
};

// 从博主穿搭内容里整理出的风格公式与配色（按天气冷暖分档）
const STYLE_LOOKS = {
  '通用': {
    label: '简约日常',
    tips: '基础款 + 干净配色，怎么穿都不出错',
    palettes: {
      hot: { top: '#fdfcf9', bottom: '#9fb8d4', outer: '#e9e3d8', shoe: '#f2f2f2' },
      mild: { top: '#f6f1e7', bottom: '#8fa6c0', outer: '#c7bdab', shoe: '#d9d2c5' },
      cold: { top: '#e9e1d2', bottom: '#6e83a0', outer: '#978a77', shoe: '#6e6a64' },
    },
  },
  '休闲': {
    label: '韩系松弛',
    tips: '上短下长 + 同色系延伸，轻松拉长比例',
    palettes: {
      hot: { top: '#f4f1ea', bottom: '#a9c1d9', outer: '#d9cfc0', shoe: '#e8e4dd' },
      mild: { top: '#efe5d2', bottom: '#7e93a8', outer: '#b5a48e', shoe: '#c9c2b4' },
      cold: { top: '#d8cab4', bottom: '#5e7188', outer: '#8a7a66', shoe: '#5b5b5b' },
    },
  },
  '通勤': {
    label: '极简通勤',
    tips: '同色系不同材质叠穿，简约却像精心打扮过',
    palettes: {
      hot: { top: '#ffffff', bottom: '#e6ded2', outer: '#c9bfae', shoe: '#b8b0a4' },
      mild: { top: '#f5efe4', bottom: '#b7a68f', outer: '#a79a86', shoe: '#8e8578' },
      cold: { top: '#efe7da', bottom: '#9a8b76', outer: '#7c6f5e', shoe: '#6b6459' },
    },
  },
  '约会': {
    label: '温柔约会',
    tips: '低饱和温柔色 + 小面积同色呼应，气质满分',
    palettes: {
      hot: { top: '#ffe9ec', bottom: '#f6d6da', outer: '#f0c4c9', shoe: '#e8b7bc' },
      mild: { top: '#fbe4e2', bottom: '#d9a9ad', outer: '#c89094', shoe: '#b57b80' },
      cold: { top: '#f2d9da', bottom: '#b98e93', outer: '#9e7075', shoe: '#7d5a5e' },
    },
  },
  '运动': {
    label: '活力运动',
    tips: '黑白灰打底，亮色小点缀，活力又利落',
    palettes: {
      hot: { top: '#f2f2f2', bottom: '#3b4252', outer: '#d9d9d9', shoe: '#e64a3c' },
      mild: { top: '#e8e8e8', bottom: '#4a5265', outer: '#c8cdd4', shoe: '#f0a33c' },
      cold: { top: '#dadde4', bottom: '#2f3644', outer: '#6c7688', shoe: '#e64a3c' },
    },
  },
};

function paletteColorFor(category, palette) {
  return { '上衣': palette.top, '下装': palette.bottom, '外套': palette.outer, '鞋子': palette.shoe, '配饰': palette.top }[category] || palette.top;
}

function bandFor(avgTemp) {
  return avgTemp >= 24 ? 'hot' : avgTemp >= 10 ? 'mild' : 'cold';
}
