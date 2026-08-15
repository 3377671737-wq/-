'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { exec } = require('node:child_process');

const { getDb } = require('./db');
const { describeWeather, recommend } = require('./recommend');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');
const VALID_STYLES = ['通用', '休闲', '通勤', '约会', '运动'];
const VALID_PREFERS = ['none', 'warm', 'cool'];

const STATIC = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/garments.js': ['garments.js', 'text/javascript; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/favicon.ico': ['favicon.ico', 'image/x-icon'],
};

function sendJson(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(obj));
}

async function jfetch(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error(`天气服务返回异常（${res.status}）`);
  return res.json();
}

async function geocodeCity(q) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search?count=6&language=zh&format=json&name=' +
    encodeURIComponent(q);
  const data = await jfetch(url);
  return (data.results || []).map((r) => ({
    name: r.name,
    admin1: r.admin1 || '',
    country: r.country || '',
    lat: r.latitude,
    lon: r.longitude,
  }));
}

async function fetchWeather(lat, lon) {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=' +
    lat +
    '&longitude=' +
    lon +
    '&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=1';
  const data = await jfetch(url);
  const d = data.daily;
  if (!d || !d.time || !d.time.length) throw new Error('天气数据为空');
  return {
    date: d.time[0],
    tempMax: d.temperature_2m_max[0],
    tempMin: d.temperature_2m_min[0],
    weatherCode: d.weather_code[0],
    precipProb: d.precipitation_probability_max ? d.precipitation_probability_max[0] : null,
    windMax: d.wind_speed_10m_max ? d.wind_speed_10m_max[0] : null,
  };
}

function serveStatic(req, res, pathname) {
  if (pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  const entry = STATIC[pathname];
  if (!entry) {
    sendJson(res, 404, { error: '页面不存在' });
    return;
  }
  const file = path.join(PUBLIC_DIR, entry[0]);
  fs.readFile(file, (err, buf) => {
    if (err) {
      sendJson(res, 404, { error: '文件不存在' });
      return;
    }
    res.writeHead(200, { 'Content-Type': entry[1] });
    res.end(buf);
  });
}

async function handleOutfit(u, res) {
  const q = u.searchParams;
  let city = q.get('city') || '上海';
  const lat = Number.parseFloat(q.get('lat'));
  const lon = Number.parseFloat(q.get('lon'));
  let coords;
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    coords = { lat, lon };
  } else {
    const list = await geocodeCity(city);
    if (!list.length) {
      sendJson(res, 404, { error: `找不到城市「${city}」，换个写法试试，比如“上海”` });
      return;
    }
    city = list[0].name;
    coords = { lat: list[0].lat, lon: list[0].lon };
  }

  const w = await fetchWeather(coords.lat, coords.lon);
  const weather = describeWeather(w.weatherCode, w.windMax, w.precipProb);
  const avgTemp = Math.round(((w.tempMax + w.tempMin) / 2) * 10) / 10;

  let userItems = [];
  try {
    const parsed = JSON.parse(q.get('items') || '[]');
    if (Array.isArray(parsed)) userItems = parsed.slice(0, 500);
  } catch {
    userItems = [];
  }

  const style = VALID_STYLES.includes(q.get('style')) ? q.get('style') : '通用';
  const prefer = VALID_PREFERS.includes(q.get('prefer')) ? q.get('prefer') : 'none';
  const db = getDb();
  const rec = recommend(db, { avgTemp, weather, style, prefer, userItems });

  sendJson(res, 200, {
    city,
    lat: coords.lat,
    lon: coords.lon,
    date: w.date,
    tempMax: w.tempMax,
    tempMin: w.tempMin,
    avgTemp,
    weather: {
      code: w.weatherCode,
      text: weather.text,
      emoji: weather.emoji,
      group: weather.group,
      rain: weather.rain,
      snow: weather.snow,
      wind: weather.wind,
      precipProb: w.precipProb,
      windKmh: w.windMax,
    },
    recommend: rec,
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (req.method === 'GET' && u.pathname === '/api/geocode') {
      const list = await geocodeCity(u.searchParams.get('q') || '');
      sendJson(res, 200, { results: list });
    } else if (req.method === 'GET' && u.pathname === '/api/outfit') {
      await handleOutfit(u, res);
    } else if (req.method === 'GET' && u.pathname === '/api/health') {
      sendJson(res, 200, { ok: true });
    } else if (req.method === 'GET') {
      serveStatic(req, res, u.pathname);
    } else {
      sendJson(res, 405, { error: '不支持的方法' });
    }
  } catch (err) {
    sendJson(res, 502, { error: err.message || '服务暂时不可用，请稍后再试' });
  }
});

function getLanIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return '127.0.0.1';
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用。可能程序已经在运行，或请修改 PORT 后重试。`);
  } else {
    console.error('服务启动失败：', err.message);
  }
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  const lan = getLanIP();
  console.log('衣酱 · 今日穿搭助手已启动');
  console.log(`本机打开：http://localhost:${PORT}`);
  if (lan && lan !== '127.0.0.1') {
    console.log(`同一 Wi-Fi 下手机打开：http://${lan}:${PORT}`);
  }
  console.log('关闭方法：按 Ctrl+C');
  if (process.platform === 'win32' && !process.argv.includes('--no-open')) {
    exec(`start "" "http://localhost:${PORT}"`, { shell: 'cmd.exe' }, () => {});
  }
});
