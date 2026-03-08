#!/bin/bash
# 每日科技新闻归档 - Cron包装脚本

# 设置日志文件
LOG_FILE="/root/.openclaw/workspace/archive/cron.log"
DATE=$(date '+%Y-%m-%d %H:%M:%S')

# 记录开始
echo "=== $DATE 开始执行科技新闻归档 ===" >> "$LOG_FILE"

# 进入工作目录
cd /root/.openclaw/workspace/archive

# 执行归档脚本，输出追加到日志
node daily-news.cjs 2>&1 >> "$LOG_FILE"

# 记录结束
echo "" >> "$LOG_FILE"
