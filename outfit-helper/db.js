'use strict';

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const DB_FILE = path.join(__dirname, 'outfit.db');

// 26°C 穿衣法则默认衣库（温度值参照中国天气网广为流传的版本）
const SEED = [
  // 上衣
  ['短袖T恤', '上衣', 1, '通用', 0, 0, '👕', 'tshirt'],
  ['吊带衫', '上衣', 1, '约会', 0, 0, '🎽', 'tank'],
  ['长袖T恤', '上衣', 2, '通用', 0, 0, '👕', 'longsleeve'],
  ['衬衫', '上衣', 2, '通勤', 0, 0, '👔', 'shirt'],
  ['针织衫', '上衣', 3, '通用', 0, 0, '🧶', 'knit'],
  ['开衫', '上衣', 3, '约会', 0, 0, '🧥', 'knit'],
  ['连帽卫衣', '上衣', 3, '休闲', 0, 0, '🧢', 'hoodie'],
  ['运动T恤', '上衣', 1, '运动', 0, 0, '🎽', 'tshirt'],
  ['高领厚羊毛衫', '上衣', 7, '通用', 0, 0, '🧶', 'knit'],
  // 外套
  ['牛仔衣', '外套', 4, '休闲', 0, 1, '🧥', 'denimjacket'],
  ['西装外套', '外套', 4, '通勤', 0, 0, '🤵', 'blazer'],
  ['小香风外套', '外套', 6, '约会', 0, 0, '🧥', 'blazer'],
  ['抓绒外套', '外套', 4, '运动', 0, 1, '🧥', 'hoodie'],
  ['风衣', '外套', 5, '通勤', 1, 1, '🧥', 'trench'],
  ['皮衣', '外套', 5, '休闲', 0, 1, '🧥', 'leather'],
  ['羊毛大衣', '外套', 6, '通用', 0, 1, '🧥', 'woolcoat'],
  ['呢绒外套', '外套', 6, '通勤', 0, 1, '🧥', 'woolcoat'],
  ['羊绒衫', '外套', 6, '约会', 0, 0, '🧥', 'knit'],
  ['薄羽绒服', '外套', 7, '通用', 1, 1, '🧥', 'down'],
  ['厚大衣', '外套', 8, '通勤', 0, 1, '🧥', 'woolcoat'],
  ['棉服', '外套', 8, '休闲', 0, 1, '🧥', 'down'],
  ['厚羽绒服', '外套', 9, '通用', 1, 1, '🧥', 'down'],
  // 下装
  ['短裤', '下装', 0, '通用', 0, 0, '🩳', 'shorts'],
  ['休闲裤', '下装', 1, '休闲', 0, 0, '👖', 'pants'],
  ['西装裤', '下装', 1, '通勤', 0, 0, '👖', 'pants'],
  ['牛仔裤', '下装', 2, '通用', 0, 0, '👖', 'jeans'],
  ['半身裙', '下装', 1, '约会', 0, 0, '👗', 'skirt'],
  ['运动长裤', '下装', 1, '运动', 0, 0, '👖', 'pants'],
  ['加绒裤', '下装', 3, '通用', 0, 0, '👖', 'pants'],
  ['羽绒裤', '下装', 5, '通用', 0, 0, '👖', 'pants'],
  // 鞋子
  ['凉鞋', '鞋子', 0, '通用', 0, 0, '🩴', 'sandals'],
  ['帆布鞋', '鞋子', 1, '休闲', 0, 0, '👟', 'sneaker'],
  ['板鞋', '鞋子', 1, '通用', 0, 0, '👟', 'sneaker'],
  ['运动鞋', '鞋子', 1, '运动', 0, 0, '👟', 'sneaker'],
  ['皮鞋', '鞋子', 1, '通勤', 0, 0, '👞', 'flats'],
  ['短靴', '鞋子', 2, '约会', 0, 0, '👢', 'boots'],
  ['雨靴', '鞋子', 1, '通用', 1, 0, '🥾', 'rainboot'],
  ['棉靴', '鞋子', 4, '通用', 1, 0, '👢', 'boots'],
  // 配饰
  ['雨伞', '配饰', 0, '通用', 1, 0, '☂️', 'none'],
  ['遮阳帽', '配饰', 0, '通用', 0, 0, '👒', 'none'],
  ['太阳镜', '配饰', 0, '休闲', 0, 0, '🕶️', 'none'],
  ['围巾', '配饰', 2, '通用', 0, 1, '🧣', 'none'],
  ['手套', '配饰', 2, '通用', 0, 0, '🧤', 'none'],
  ['毛线帽', '配饰', 1, '通用', 0, 0, '🧢', 'none'],
];

let db = null;

function initDb() {
  const d = new DatabaseSync(DB_FILE);
  d.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS clothing_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      warmth REAL NOT NULL,
      style TEXT NOT NULL DEFAULT '通用',
      waterproof INTEGER NOT NULL DEFAULT 0,
      windproof INTEGER NOT NULL DEFAULT 0,
      emoji TEXT NOT NULL DEFAULT '',
      garment TEXT NOT NULL DEFAULT 'tshirt'
    );
  `);
  const row = d.prepare('SELECT COUNT(*) AS n FROM clothing_items').get();
  if (!row.n) {
    const ins = d.prepare(
      'INSERT INTO clothing_items (name, category, warmth, style, waterproof, windproof, emoji, garment) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const item of SEED) ins.run(...item);
  } else {
    // 旧版本数据库迁移：补上 garment 列，并更新/补齐种子数据
    try {
      d.exec(`ALTER TABLE clothing_items ADD COLUMN garment TEXT NOT NULL DEFAULT 'tshirt'`);
    } catch { /* 列已存在则忽略 */ }
    const exists = d.prepare('SELECT COUNT(*) AS n FROM clothing_items WHERE name = ?');
    const upd = d.prepare('UPDATE clothing_items SET garment = ? WHERE name = ?');
    const ins = d.prepare(
      'INSERT INTO clothing_items (name, category, warmth, style, waterproof, windproof, emoji, garment) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const item of SEED) {
      if (exists.get(item[0]).n) upd.run(item[7], item[0]);
      else ins.run(...item);
    }
  }
  return d;
}

function getDb() {
  if (!db) db = initDb();
  return db;
}

module.exports = { getDb, DB_FILE };
