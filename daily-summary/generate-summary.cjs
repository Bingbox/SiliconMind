#!/usr/bin/env node
/**
 * 每日工作总结生成脚本
 * 自动从memory文件、系统日志等提取当日工作内容
 */

const { archiveSummary, getStats, CONFIG } = require('./index.cjs');
const { collectWorkSummary } = require('./work-extractor.cjs');

async function main() {
  console.log('📋 开始生成今日工作总结...\n');
  
  // 自动收集今日工作
  const work = collectWorkSummary();
  console.log(`📊 今日完成: ${work.completed.length}项, 进行中: ${work.inProgress.length}项`);
  
  if (work.completed.length === 0) {
    console.log('   ⚠️  未检测到完成任务，请检查memory文件格式');
  }
  
  // 归档
  const saved = archiveSummary(work);
  const stats = getStats();
  
  console.log('\n✅ 总结已保存');
  console.log(`📁 文件: ${saved}`);
  console.log(`📈 历史统计: ${stats.totalDays}天, ${stats.totalCompleted}项完成, ${stats.totalInProgress}项进行中`);
  console.log(`🌐 汇总: file://${CONFIG.indexFile}`);
  
  console.log('\n📌 [RESULT] generated daily work summary for', work.date);
  console.log('\n内容预览:');
  console.log(`  完成: ${work.completed.slice(0, 3).join('; ')}${work.completed.length > 3 ? '...' : ''}`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌ 生成失败:', err);
    process.exit(1);
  });
}

module.exports = { main };
