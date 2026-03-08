#!/usr/bin/env node
/**
 * 每日科技新闻自动收集与归档
 * 集成 Tavily Search 和本地归档系统
 */

const path = require('path');
const { fileURLToPath } = require('url');
const fs = require('fs');

// 引入归档模块
const {
  archiveNews,
  getStats,
  CONFIG
} = path.resolve('/root/.openclaw/workspace/archive/index.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tavily搜索配置
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const SEARCH_QUERIES = [
  'AI 大模型 最新进展',
  '人工智能 应用落地',
  'OpenClaw 开源动态',
  'ChatGPT Claude GPT-5 新闻',
  'LLM 机器学习 深度学习'
];

/**
 * 使用Tavily搜索科技新闻
 */
async function searchNews(query, maxResults = 5) {
  // 这里需要实现Tavily API调用
  // 因为 Tavily skill 中的脚本在另一个目录，我们直接实现一个简单版本

  console.log(`🔍 搜索: ${query}`);

  // 临时方案：使用 fetch 或 node-fetch 调用 Tavily API
  // 实际应使用现有的 Tavily skill 脚本
  return [];
}

/**
 * 主流程：收集并归档新闻
 */
async function collectAndArchive() {
  console.log('📰 开始收集科技新闻...');
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  let allNews = [];

  // 搜索各关键词
  for (const query of SEARCH_QUERIES) {
    try {
      const results = await searchNews(query, 3);
      allNews.push(...results);
    } catch (e) {
      console.error(`搜索失败 [${query}]:`, e.message);
    }
  }

  // 去重（按标题）
  const uniqueNews = [];
  const seen = new Set();
  for (const item of allNews) {
    if (!seen.has(item.title)) {
      seen.add(item.title);
      uniqueNews.push(item);
    }
  }

  console.log(`📊 今日收集到 ${uniqueNews.length} 条新闻`);

  if (uniqueNews.length === 0) {
    console.log('⚠️  无新闻数据，归档空记录');
  }

  // 归档
  const savedPath = archiveNews(uniqueNews, { date: today });
  const stats = getStats();

  console.log('\n✅ 归档完成');
  console.log(`📁 存档文件: ${savedPath}`);
  console.log(`📈 统计: 共${stats.totalDays}天, ${stats.totalNews}条新闻`);
  console.log(`🌐 查看汇总: file://${CONFIG.indexFile}`);

  return {
    date: dateStr,
    count: uniqueNews.length,
    path: savedPath,
    stats
  };
}

// 命令行执行
if (require.main === module) {
  collectAndArchive().catch(console.error);
}

module.exports = { collectAndArchive };
