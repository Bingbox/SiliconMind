# OpenClaw Skills 安装计划

## 📋 技能安装状态

### ✅ 已安装的技能（7个）
1. **news-summary** - 新闻摘要
2. **ai-humanizer** - AI文本人性化
3. **gog** - Google Workspace（Gmail、Calendar、Drive、Sheets、Docs、Contacts）
4. **agent-browser** - 浏览器自动化
5. **find-skills** - 技能查找
6. **tavily-search** - AI优化网络搜索
7. **self-improving** - 自我改进

### 🔄 待安装的技能（7个）
1. **nano-pdf** - PDF处理
2. **pdf** - PDF解析
3. **markdown-convert** - Markdown转换
4. **github** - GitHub CLI
5. **trello** - Trello集成
6. **google-slides** - Google Slides API
7. **youtube-watcher** - YouTube监控

---

## 🚀 安装策略

### 自动化方案

我已经创建了智能安装脚本，使用**逐步安装策略**来避开clawhub和npm的速率限制：

```bash
/root/.openclaw/workspace/scripts/install-skills-plan.sh
```

**特点：**
- 每次运行只安装一个技能
- 自动记录安装进度
- 下次运行继续安装下一个
- 避免重复安装
- 可以设置cron自动执行

### 手动安装命令

如果需要手动安装特定技能，可以使用以下命令：

#### 1. PDF处理
```bash
npm install -g pdfkit pdf-parse
```

#### 2. Markdown转换
```bash
npm install -g markdown-it marked
```

#### 3. GitHub CLI
```bash
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install -y gh
```

#### 4. Trello集成
```bash
npm install -g node-trello
```

#### 5. Google Slides API
```bash
npm install -g googleapis
```

#### 6. YouTube监控
```bash
npm install -g youtube-node
```

---

## ⏰ 定时任务设置

### 方案1: 每天自动安装一个技能（推荐）

将以下命令添加到cron中，每天凌晨2点自动安装下一个技能：

```bash
0 2 * * * /root/.openclaw/workspace/scripts/install-skills-plan.sh >> /tmp/skills-install.log 2>&1
```

### 方案2: 手动触发

需要时手动运行：
```bash
bash /root/.openclaw/workspace/scripts/install-skills-plan.sh
```

---

## 📊 替代方案说明

以下是已安装的gog技能可以替代的一些功能：

| 需要的功能 | 使用gog替代 | 说明 |
|----------|------------|------|
| Gmail | gog gmail | ✓ 完全支持 |
| Google Sheets | gog sheets | ✓ 完全支持 |
| Google Docs | gog docs | ✓ 完全支持 |
| Google Drive | gog drive | ✓ 完全支持 |
| Google Calendar | gog calendar | ✓ 完全支持 |
| Microsoft Excel | gog sheets | 部分，可导入Excel到Sheets |

---

## 🔧 使用示例

### 使用gog处理Gmail
```bash
# 搜索邮件
gog gmail search 'newer_than:7d' --max 10

# 发送邮件
gog gmail send --to a@b.com --subject "Hi" --body "Hello"
```

### 使用gog处理Google Sheets
```bash
# 读取表格
gog sheets get <sheetId> "Sheet1!A1:D10"

# 更新表格
gog sheets update <sheetId> "Sheet1!A1:B2" --values-json '[["A","B"],["1","2"]]'
```

### 使用gog处理Google Drive
```bash
# 搜索文件
gog drive search "report" --max 10
```

---

## 💡 建议

1. **优先使用gog**: 大部分Google办公需求可以用已安装的gog技能满足
2. **逐步安装**: 使用自动脚本逐步安装缺失的技能，避免速率限制
3. **按需安装**: 如果只需要特定功能，可以手动安装相关包
4. **设置cron**: 推荐设置自动安装任务，每天完成一个技能的安装

---

## 📝 备注

- 当前时间: 2026年3月5日
- 总待安装技能: 7个
- 预计完成时间: 约7天（每天安装1个）
- 安装进度: 查看状态文件 `/root/.openclaw/workspace/.skills-state/install-index`
