#!/usr/bin/env node
/**
 * 白小白每日工作总结归档系统
 * 自动整理每日工作要点、任务完成情况、关键决策
 */

const fs = require('fs');
const path = require('path');

// 配置
const CONFIG = {
  archiveDir: path.resolve(__dirname, '../daily-summary'), // 归档目录
  indexFile: path.resolve(__dirname, '../daily-summary/index.html'), // 汇总页面
  historyFile: path.resolve(__dirname, '../daily-summary/history.json'), // 历史索引
  maxEntries: 50 // 每天最多记录条数
};

/**
 * 确保目录存在
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * 保存单日总结
 * @param {Date} date - 日期
 * @param {Object} summary - 总结对象
 */
function saveDailySummary(date, summary) {
  const dateStr = date.toISOString().split('T')[0];
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');

  // 目录结构
  const yearDir = path.join(CONFIG.archiveDir, year.toString());
  ensureDir(yearDir);
  const monthDir = path.join(yearDir, month);
  ensureDir(monthDir);

  const filePath = path.join(monthDir, `${dateStr}.md`);

  // 生成Markdown
  const content = generateMarkdown(date, summary);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✅ 已保存: ${filePath}`);

  // 更新索引
  updateHistoryIndex(dateStr, summary);

  return filePath;
}

/**
 * 生成Markdown总结
 */
function generateMarkdown(date, summary) {
  const dateStr = date.toISOString().split('T')[0];
  const formattedDate = `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日`;
  const weekday = ['日','一','二','三','四','五','六'][date.getDay()];

  let content = `# 工作日报 · ${formattedDate} (星期${weekday})\n\n`;
  content += `**生成时间**: ${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;

  // 任务完成情况
  if (summary.completed && summary.completed.length > 0) {
    content += `## ✅ 完成任务\n\n`;
    summary.completed.forEach((task, i) => {
      content += `${i+1}. ${task}\n\n`;
    });
  }

  // 进行中任务
  if (summary.inProgress && summary.inProgress.length > 0) {
    content += `## 🔄 进行中\n\n`;
    summary.inProgress.forEach((task, i) => {
      content += `${i+1}. ${task}\n\n`;
    });
  }

  // 关键决策/问题
  if (summary.decisions && summary.decisions.length > 0) {
    content += `## 📋 关键决策与问题\n\n`;
    summary.decisions.forEach((item, i) => {
      content += `${i+1}. ${item}\n\n`;
    });
  }

  // 明日计划
  if (summary.tomorrowPlan && summary.tomorrowPlan.length > 0) {
    content += `## 📅 明日计划\n\n`;
    summary.tomorrowPlan.forEach((plan, i) => {
      content += `${i+1}. ${plan}\n\n`;
    });
  }

  // 统计摘要
  content += `## 📊 统计摘要\n\n`;
  content += `- 完成任务: ${summary.completed?.length || 0} 项\n`;
  content += `- 进行中: ${summary.inProgress?.length || 0} 项\n`;
  content += `- 关键决策: ${summary.decisions?.length || 0} 条\n`;
  content += `- 明日计划: ${summary.tomorrowPlan?.length || 0} 项\n\n`;

  content += `---\n*本报告由 OpenClaw 自动生成*\n`;

  return content;
}

/**
 * 更新历史索引
 */
function updateHistoryIndex(dateStr, summary) {
  ensureDir(CONFIG.archiveDir);

  let history = [];
  if (fs.existsSync(CONFIG.historyFile)) {
    try {
      history = JSON.parse(fs.readFileSync(CONFIG.historyFile, 'utf8'));
    } catch (e) {
      history = [];
    }
  }

  const record = {
    date: dateStr,
    completed: summary.completed?.length || 0,
    inProgress: summary.inProgress?.length || 0,
    decisions: summary.decisions?.length || 0,
    createdAt: new Date().toISOString()
  };

  // 去重
  history = history.filter(h => h.date !== dateStr);
  history.unshift(record);

  fs.writeFileSync(CONFIG.historyFile, JSON.stringify(history, null, 2), 'utf8');
  generateHtmlIndex(history);
}

/**
 * 生成HTML汇总页面
 */
function generateHtmlIndex(history) {
  const today = new Date().toISOString().split('T')[0];
  const weekDays = ['日','一','二','三','四','五','六'];

  let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>工作日报归档</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 40px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); }
    h1 { color: #1a1a1a; margin-bottom: 10px; }
    .stats { display: flex; gap: 30px; margin: 20px 0; }
    .stat { text-align: center; padding: 20px; background: #f9f9f9; border-radius: 8px; min-width: 100px; }
    .stat-num { font-size: 2rem; font-weight: bold; color: #007AFF; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #007AFF; color: white; }
    tr:hover { background: #f0f8ff; }
    .badge { padding: 4px 10px; border-radius: 12px; font-size: 0.85rem; }
    .today { background: #34C759; color: white; }
    .normal { background: #E5E5EA; color: #333; }
    a { color: #007AFF; }
  </style>
</head>
<body>
  <div class="container">
    <h1>📋 工作日报归档</h1>
    <p class="subtitle">每日工作总结与进展追踪 · OpenClaw</p>
    <div class="stats">
      <div class="stat"><div class="stat-num">${history.length}</div><div>归档天数</div></div>
      <div class="stat"><div class="stat-num">${history.reduce((s,h)=>s+h.completed,0)}</div><div>完成任务</div></div>
      <div class="stat"><div class="stat-num">${history.reduce((s,h)=>s+h.inProgress,0)}</div><div>进行中</div></div>
    </div>
    <table>
      <thead><tr><th>日期</th><th>星期</th><th>完成</th><th>进行中</th><th>决策</th><th>查看</th></tr></thead>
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
      <td>${r.completed}</td>
      <td>${r.inProgress}</td>
      <td>${r.decisions}</td>
      <td><a href="${rel}" target="_blank">打开</a></td>
    </tr>`;
  });

  html += `</tbody></table></div></body></html>`;
  fs.writeFileSync(CONFIG.indexFile, html, 'utf8');
}

/**
 * 主函数：保存总结
 */
function archiveSummary(summary, options = {}) {
  const date = options.date || new Date();
  return saveDailySummary(date, summary);
}

/**
 * 获取统计
 */
function getStats() {
  if (!fs.existsSync(CONFIG.historyFile)) return { totalDays: 0, totalCompleted: 0, totalInProgress: 0 };
  const h = JSON.parse(fs.readFileSync(CONFIG.historyFile, 'utf8'));
  return {
    totalDays: h.length,
    totalCompleted: h.reduce((s,r)=>s+r.completed,0),
    totalInProgress: h.reduce((s,r)=>s+r.inProgress,0)
  };
}

module.exports = { archiveSummary, saveDailySummary, getStats, CONFIG };
