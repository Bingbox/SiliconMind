#!/usr/bin/env node
/**
 * 每日科技新闻收集归档完整脚本 (简化版 - 使用模拟数据)
 * 用于定时任务，保证每天都能生成归档文件
 */

const { archiveNews, getStats, CONFIG } = require('./index.cjs');

// 模拟新闻数据（实际应从RSS或API获取）
const mockNews = [
  {
    title: '【模拟】今日科技新闻占位 - 请配置RSS或Tavily',
    summary: '此条目表示今日归档任务已执行，但未获取到真实新闻数据。请检查网络或配置数据源。',
    source: 'System',
    url: '',
    publishedAt: new Date().toISOString()
  }
];

async function main() {
  console.log('📰 开始每日归档任务...\n');
  
  // 注意：真实环境需要实现 fetchFromRSS() 或 fetchFromTavily()
  // const news = await fetchRealNews();
  const news = mockNews;
  
  console.log(`📊 本日新闻数: ${news.length}`);
  
  // 归档
  const saved = archiveNews(news);
  const stats = getStats();
  
  console.log('\n✅ 归档完成');
  console.log(`📁 文件: ${saved}`);
  console.log(`📈 统计: ${stats.totalDays}天, ${stats.totalNews}条`);
  console.log(`🌐 汇总: file://${CONFIG.indexFile}`);
  
  // 输出简略结果用于日志
  console.log(`\n📌 [RESULT] date=${new Date().toISOString().split('T')[0]} count=${news.length}`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌ 任务失败:', err);
    process.exit(1);
  });
}

module.exports = { main };
