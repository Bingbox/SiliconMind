#!/usr/bin/env node
/**
 * 科技新闻归档系统
 * 功能：收集、存储、索引每日科技新闻
 */

const fs = require('fs');
const path = require('path');

// 配置
const CONFIG = {
  archiveDir: path.resolve(__dirname, '../archive'),
  indexFile: path.resolve(__dirname, '../archive/index.html'),
  historyFile: path.resolve(__dirname, '../archive/history.json'),
  keepDays: 30,
  maxNewsPerDay: 15
};

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function saveDailyArchive(date, newsItems) {
  const dateStr = date.toISOString().split('T')[0];
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const yearDir = path.join(CONFIG.archiveDir, year.toString());
  ensureDir(yearDir);
  const monthDir = path.join(yearDir, month);
  ensureDir(monthDir);
  const filePath = path.join(monthDir, `${dateStr}.md`);
  const content = generateMarkdown(date, newsItems);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✅ 已保存: ${filePath}`);
  updateHistoryIndex(dateStr, newsItems.length);
  return filePath;
}

function generateMarkdown(date, newsItems) {
  const formattedDate = `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日`;
  const weekday = ['日','一','二','三','四','五','六'][date.getDay()];
  let content = `# 科技新闻早报 · ${formattedDate} (星期${weekday})\n\n`;
  content += `**收集时间**: ${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;
  if (newsItems.length === 0) {
    content += `⚠️ 今日无新闻数据\n\n`;
  } else {
    content += `## 📰 今日要闻 (共${newsItems.length}条)\n\n`;
    newsItems.forEach((item, i) => {
      content += `### ${i+1}. ${item.title}\n\n`;
      content += `**摘要**: ${item.summary || '暂无摘要'}\n\n`;
      if (item.source) content += `**来源**: ${item.source}\n\n`;
      if (item.url) content += `**链接**: [原文地址](${item.url})\n\n`;
      if (item.publishedAt) content += `**发布时间**: ${item.publishedAt}\n\n`;
      content += `---\n\n`;
    });
  }
  content += `\n*本报告由 OpenClaw 自动生成*\n`;
  return content;
}

function updateHistoryIndex(dateStr, newsCount) {
  ensureDir(CONFIG.archiveDir);
  let history = [];
  if (fs.existsSync(CONFIG.historyFile)) {
    try { history = JSON.parse(fs.readFileSync(CONFIG.historyFile, 'utf8')); } catch (e) { history = []; }
  }
  const record = { date: dateStr, newsCount, createdAt: new Date().toISOString() };
  history = history.filter(h => h.date !== dateStr);
  history.unshift(record);
  fs.writeFileSync(CONFIG.historyFile, JSON.stringify(history, null, 2), 'utf8');
  generateHtmlIndex(history);
}

function generateHtmlIndex(history) {
  const today = getTodayString();
  const weekDays = ['日','一','二','三','四','五','六'];
  let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>科技新闻归档</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 40px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); }
    h1 { color: #1a1a1a; margin-bottom: 10px; }
    .stats { display: flex; gap: 40px; margin: 20px 0; }
    .stat { text-align: center; }
    .stat-num { font-size: 2rem; font-weight: bold; color: #007AFF; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #007AFF; color: white; }
    tr:hover { background: #f9f9f9; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.85rem; }
    .today { background: #34C759; color: white; }
    .history { background: #E5E5EA; color: #333; }
    a { color: #007AFF; }
  </style>
</head>
<body>
  <div class="container">
    <h1>📰 科技新闻归档</h1>
    <p class="subtitle">每日科技资讯系统化存档 · OpenClaw</p>
    <div class="stats">
      <div class="stat"><div class="stat-num">${history.length}</div><div>归档天数</div></div>
      <div class="stat"><div class="stat-num">${history.reduce((s,h)=>s+h.newsCount,0)}</div><div>新闻总数</div></div>
    </div>
    <table>
      <thead><tr><th>日期</th><th>星期</th><th>数量</th><th>文件</th><th>查看</th></tr></thead>
      <tbody>`;
  history.forEach(r => {
    const d = new Date(r.date);
    const w = weekDays[d.getDay()];
    const isToday = r.date === today;
    const year = d.getFullYear(), month = String(d.getMonth()+1).padStart(2,'0');
    const rel = `./${year}/${month}/${r.date}.md`;
    html += `<tr>
      <td>${r.date}</td>
      <td>星期${w}</td>
      <td><span class="badge ${isToday?'today':'history'}">${r.newsCount}条</span></td>
      <td><code>${rel}</code></td>
      <td><a href="${rel}" target="_blank">打开</a></td>
    </tr>`;
  });
  html += `</tbody></table></div></body></html>`;
  fs.writeFileSync(CONFIG.indexFile, html, 'utf8');
}

function archiveNews(newsItems, options = {}) {
  const date = options.date || new Date();
  return saveDailyArchive(date, newsItems.slice(0, CONFIG.maxNewsPerDay));
}

function getStats() {
  if (!fs.existsSync(CONFIG.historyFile)) return { totalDays: 0, totalNews: 0 };
  const h = JSON.parse(fs.readFileSync(CONFIG.historyFile, 'utf8'));
  return { totalDays: h.length, totalNews: h.reduce((s,r)=>s+r.newsCount,0) };
}

module.exports = { archiveNews, getStats, CONFIG, pushToNotion: async () => console.log('Notion integration pending') };
