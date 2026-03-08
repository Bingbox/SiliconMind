#!/usr/bin/env node
/**
 * 测试归档系统（使用模拟数据）
 */

const { archiveNews, getStats, CONFIG } = require('./index.cjs');

const mockNews = [
  {
    title: 'OpenAI发布GPT-5，性能大幅提升',
    summary: 'OpenAI今日发布了新一代大语言模型GPT-5，在推理和多模态能力上有显著突破。',
    source: 'TechCrunch',
    url: 'https://example.com/gpt5',
    publishedAt: '2025-06-18T08:00:00Z'
  },
  {
    title: 'Google Gemini 2.0发布',
    summary: 'Google宣布推出Gemini 2.0版本，进一步优化了代码生成和图像理解能力。',
    source: 'The Verge',
    url: 'https://example.com/gemini2',
    publishedAt: '2025-06-18T09:30:00Z'
  },
  {
    title: 'Anthropic Claude 4泄露',
    summary: '疑似Claude 4的测试版本在网络上泄露，显示出更强的安全性对齐能力。',
    source: 'Reddit',
    url: 'https://example.com/claude4-leak',
    publishedAt: '2025-06-18T11:20:00Z'
  },
  {
    title: 'OpenClaw社区快速增长',
    summary: '开源AI助手框架OpenClaw在过去一个月新增5000+星标，生态迅速扩张。',
    source: 'GitHub',
    url: 'https://github.com/openclaw',
    publishedAt: '2025-06-18T14:00:00Z'
  }
];

console.log('🧪 使用模拟数据测试归档系统...\n');
const saved = archiveNews(mockNews);
const stats = getStats();

console.log('\n✅ 测试完成！');
console.log(`📊 统计: ${stats.totalDays}天, ${stats.totalNews}条新闻`);
console.log(`🌐 打开汇总页面: file://${CONFIG.indexFile}`);
