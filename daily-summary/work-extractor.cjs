#!/usr/bin/env node
/**
 * 智能工作内容提取器
 * 从多种数据源自动提取当日工作内容
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// 配置
const CONFIG = {
  workspaceDir: '/root/.openclaw/workspace',
  memoryDir: '/root/.openclaw/workspace/memory',
  cronLogFile: '/var/log/syslog', // 或cron自己的日志
  openclawLog: '/root/.openclaw/logs' // 如果有
};

/**
 * 获取今日日期字符串
 */
function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

/**
 * 读取今日memory文件
 */
function readTodayMemory() {
  const todayStr = getTodayString();
  const filePath = path.join(CONFIG.memoryDir, `${todayStr}.md`);
  
  if (!fs.existsSync(filePath)) {
    return null;
  }

  return fs.readFileSync(filePath, 'utf8');
}

/**
 * 解析memory文件中的完成任务
 */
function parseCompletedFromMemory(content) {
  const completed = [];
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // 匹配 ✅ **任务名** - 描述 格式
    const match = line.match(/^✅ \*\*([^*]+)\*\* - (.+)$/);
    if (match) {
      completed.push(`${match[1]} - ${match[2]}`);
      continue;
    }
    
    // 匹配简单 ✅ 任务描述
    const simpleMatch = line.match(/^✅ (.+)$/);
    if (simpleMatch && !simpleMatch[1].startsWith('**')) {
      completed.push(simpleMatch[1]);
    }
  }
  
  return completed;
}

/**
 * 解析问题记录
 */
function parseIssuesFromMemory(content) {
  const issues = [];
  const lines = content.split('\n');
  let inIssuesSection = false;
  
  for (const line of lines) {
    if (line.includes('## 问题记录') || line.includes('## Issues') || line.includes('### 问题')) {
      inIssuesSection = true;
      continue;
    }
    if (line.startsWith('## ') && inIssuesSection) {
      inIssuesSection = false;
    }
    
    if (inIssuesSection) {
      const itemMatch = line.match(/^[-*]\s+(.+)$/);
      if (itemMatch) {
        issues.push(itemMatch[1]);
      }
    }
  }
  
  return issues;
}

/**
 * 解析待处理事项
 */
function parsePendingFromMemory(content) {
  const pending = [];
  const lines = content.split('\n');
  let inPendingSection = false;
  
  for (const line of lines) {
    if (line.includes('## 待处理') || line.includes('## Pending') || line.includes('### 待处理')) {
      inPendingSection = true;
      continue;
    }
    if (line.startsWith('## ') && inPendingSection) {
      inPendingSection = false;
    }
    
    if (inPendingSection) {
      const itemMatch = line.match(/^[-*]\s+(.+)$/);
      if (itemMatch) {
        pending.push(itemMatch[1]);
      }
    }
  }
  
  return pending;
}

/**
 * 从最近的memory文件提取进行中的任务（跨天延续）
 */
function extractInProgressTasks() {
  const inProgress = [];
  
  // 读取最近几天的memory文件，查找未完成的线索
  const files = fs.readdirSync(CONFIG.memoryDir)
    .filter(f => f.endsWith('.md') && !f.includes('-news'))
    .sort()
    .slice(-3); // 最近3天
  
  for (const file of files) {
    const content = fs.readFileSync(path.join(CONFIG.memoryDir, file), 'utf8');
    const pending = parsePendingFromMemory(content);
    inProgress.push(...pending);
  }
  
  // 去重
  return [...new Set(inProgress)];
}

/**
 * 从cron日志中提取今日任务执行情况
 */
async function checkCronRuns() {
  const today = new Date().toDateString();
  const runs = [];
  
  try {
    // 尝试读取cron日志（取决于系统配置）
    const { stdout } = await execAsync(`grep -i "CRON" /var/log/syslog 2>/dev/null | grep "${today}" | head -20`);
    const lines = stdout.split('\n');
    
    for (const line of lines) {
      if (line.includes('daily-news') || line.includes('generate-summary')) {
        runs.push(`定时任务: ${line.trim()}`);
      }
    }
  } catch (e) {
    // 无日志或不可访问，忽略
  }
  
  return runs;
}

/**
 * 提取关键决策（从MEMORY.md或今日memory）
 */
function extractDecisions(content) {
  const decisions = [];
  const lines = content.split('\n');
  let inDecisions = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('关键决策') || line.includes('决策') || line.includes('Decisions')) {
      inDecisions = true;
      continue;
    }
    if (line.startsWith('## ') && inDecisions) {
      break;
    }
    
    if (inDecisions) {
      const itemMatch = line.match(/^[-*]\s+(.+)$/);
      if (itemMatch) {
        decisions.push(itemMatch[1]);
      }
    }
  }
  
  return decisions;
}

/**
 * 构建明日计划（基于待处理和进行中）
 */
function buildTomorrowPlan(inProgress, pending) {
  const plan = [];
  
  // 优先处理进行中的任务
  if (inProgress.length > 0) {
    plan.push(...inProgress.slice(0, 3).map(t => `继续: ${t}`));
  }
  
  // 添加待处理的重要事项
  if (pending.length > 0) {
    plan.push(...pending.slice(0, 3).map(t => `执行: ${t}`));
  }
  
  // 如果计划为空，给一个默认
  if (plan.length === 0) {
    plan.push('日常维护和监控');
  }
  
  return plan;
}

/**
 * 主收集函数
 */
function collectWorkSummary() {
  const todayStr = getTodayString();
  console.log(`📊 收集 ${todayStr} 工作内容...`);
  
  // 1. 尝试读取今日memory
  const todayMemoryContent = readTodayMemory();
  
  let completed = [];
  let issues = [];
  let pending = [];
  let decisions = [];
  
  if (todayMemoryContent) {
    console.log('   ✅ 找到今日memory文件');
    completed = parseCompletedFromMemory(todayMemoryContent);
    issues = parseIssuesFromMemory(todayMemoryContent);
    pending = parsePendingFromMemory(todayMemoryContent);
    decisions = extractDecisions(todayMemoryContent);
  } else {
    console.log('   ⚠️  未找到今日memory文件，使用默认/历史数据');
    
    // 从最近的文件中提取进行中任务
    pending = extractInProgressTasks();
    
    // 通用完成项（这些是通过文件修改时间推断的）
    completed = inferCompletedFromFileChanges();
  }
  
  // 2. 检查cron执行（补充）
  // (异步，这里不阻塞)
  
  // 3. 构建明日计划
  const tomorrowPlan = buildTomorrowPlan(pending, issues);
  
  // 4. 如果决策为空，使用默认
  if (decisions.length === 0) {
    decisions = ['继续按计划推进各项任务'];
  }
  
  return {
    date: todayStr,
    completed: [...new Set(completed)], // 去重
    inProgress: [...new Set(pending)],
    decisions: [...new Set(decisions)],
    tomorrowPlan: [...new Set(tomorrowPlan)]
  };
}

/**
 * 从文件修改时间推断已完成的任务
 * (这是一个简化的启发式方法)
 */
function inferCompletedFromFileChanges() {
  const inferred = [];
  const today = new Date();
  const oneDayAgo = new Date(today.getTime() - 24*60*60*1000);
  
  try {
    // 检查workspace内文件今日修改
    const { stdout } = execAsync(`find /root/.openclaw/workspace -type f -mtime -1 ! -path "*/node_modules/*" ! -path "*/.git/*" | head -20`);
    const files = stdout.split('\n').filter(f => f);
    
    // 根据文件路径推断任务
    for (const file of files) {
      if (file.includes('VNC') || file.includes('xstartup')) {
        inferred.push('VNC远程桌面配置');
      } else if (file.includes('react-login') && file.includes('Register')) {
        inferred.push('注册页面功能更新');
      } else if (file.includes('react-login') && file.includes('Login')) {
        inferred.push('登录页面样式改进');
      } else if (file.includes('archive') || file.includes('daily-news')) {
        inferred.push('新闻归档系统开发');
      } else if (file.includes('daily-summary')) {
        inferred.push('工作总结归档系统开发');
      } else if (file.includes('njsproj') || file.includes('.sln')) {
        inferred.push('Visual Studio项目文件生成');
      }
    }
  } catch (e) {
    // 忽略错误
  }
  
  return [...new Set(inferred)];
}

module.exports = { collectWorkSummary, parseCompletedFromMemory, extractInProgressTasks };
