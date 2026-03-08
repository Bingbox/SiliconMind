# OpenClaw Skills 配置与授权清单

**检查日期**: 2026-03-08
**环境**: /root/.openclaw/workspace/skills

---

## 📋 已安装 Skills 总览

| Skill | 状态 | 用途 | 配置需求 |
|-------|------|------|----------|
| agent-browser | ✅ 已安装 | 浏览器自动化 | 需运行 `agent-browser install` |
| ai-humanizer | ✅ 已安装 | AI文本去机器人化 | 无需配置 |
| find-skills | ✅ 已安装 | 发现新skills | 无需配置 |
| gog | ✅ 已安装 | Google Workspace (Gmail/Calendar/Drive) | 需OAuth credentials |
| news-summary | ✅ 已安装 | 新闻摘要 | RSS直连，无需API |
| ppt-maker | ✅ 已安装 | PPT生成 | 需 `python-pptx` |
| self-improving | ✅ 已安装 | 自我反思改进 | 无需配置 |
| speech-recognition | ✅ 已安装 | 语音转文字 | 需 `openai-whisper` |
| tavily-search | ✅ 已安装 | AI优化搜索 | 需 `TAVILY_API_KEY` |
| vision-simple | ✅ 已安装 | 图像查看与OCR | 需 ImageMagick |

---

## 🔧 需要配置/安装的 Skills

### 1. agent-browser (浏览器自动化)

**现状**: CLI已安装，但未初始化浏览器二进制文件

**配置步骤**:
```bash
# 安装浏览器二进制文件（首次必须）
agent-browser install

# 可选：安装系统依赖
agent-browser install --with-deps

# 验证安装
agent-browser --version
```

**用途示例**:
```bash
agent-browser open https://example.com
agent-browser snapshot -i
agent-browser click @e1
```

---

### 2. gog (Google Workspace)

**现状**: 工具已安装，但未进行OAuth认证

**配置步骤**:
1. 下载Google OAuth客户端凭据：
   - 访问 https://console.cloud.google.com/apis/credentials
   - 创建OAuth 2.0客户端ID（桌面应用）
   - 下载 `client_secret.json`

2. 运行认证流程：
```bash
# 设置凭据文件
gog auth credentials /path/to/client_secret.json

# 添加Google账号并授权服务
gog auth add you@gmail.com --services gmail,calendar,drive,contacts,sheets,docs

# 查看已添加账号
gog auth list
```

**常用命令**:
```bash
gog gmail search 'newer_than:7d' --max 10
gog calendar events primary --from 2026-03-08 --to 2026-03-09
gog drive search "report" --max 5
```

**注意**: 需要Google Cloud项目启用相应API（Gmail, Calendar, Drive API等）

---

### 3. speech-recognition (语音识别)

**现状**: Node脚本就绪，缺少Python Whisper库

**配置步骤**:
```bash
# 安装OpenAI Whisper（Python）
pip install openai-whisper

# 可选：安装ffmpeg（处理音频格式）
apt-get install -y ffmpeg

# 验证安装
python3 -c "import whisper; print('Whisper OK')"
```

**使用示例**:
```bash
# 转录音频文件
node /root/.openclaw/workspace/skills/speech-recognition/scripts/transcribe.mjs "/path/to/audio.mp3"

# 指定模型和语言
node .../transcribe.mjs "/path/to/audio.wav" --model medium --language zh
```

**环境变量**（可选）:
- `WHISPER_MODEL`: 预加载模型（tiny/base/small/medium/large），加速首次识别

---

### 4. tavily-search (AI优化搜索)

**现状**: 技能已安装，缺少Tavily API密钥

**配置步骤**:
1. 注册Tavily账号：https://tavily.com
2. 获取API Key（控制台）
3. 配置OpenClaw网关环境变量：

```bash
# 编辑网关配置
openclaw gateway config.patch '{"env":{"TAVILY_API_KEY":"your-key-here"}}'

# 或手动添加到 ~/.openclaw/openclaw.json 或系统环境
export TAVILY_API_KEY="your-key-here"
```

**使用示例**:
```bash
# 搜索
node /root/.openclaw/workspace/skills/tavily-search/scripts/search.mjs "AI大模型最新动态"

# 获取新闻
node .../search.mjs "OpenClaw" --topic news --days 7

# 深度研究
node .../search.mjs "中国社交媒体分析" --deep
```

---

### 5. vision-simple (图像视觉)

**现状**: Node脚本就绪，缺少ImageMagick

**配置步骤**:
```bash
# Ubuntu/Debian
apt-get update && apt-get install -y imagemagick

# 验证安装
convert --version
identify --version

# 可选：安装feh（图像查看器）
apt-get install -y feh
```

**使用示例**:
```bash
# 查看图像信息
node /root/.openclaw/workspace/skills/vision-simple/scripts/info.mjs "/path/to/image.jpg"

# OCR提取文字
node .../scripts/ocr.mjs "/path/to/chinese-image.jpg" chi_sim

# 转换图像
node .../scripts/convert.mjs input.jpg output.png --resize 800x600
```

---

### 6. ppt-maker (PPT生成)

**现状**: 脚本就绪，需确认Python依赖

**配置步骤**:
```bash
# 安装python-pptx
pip3 install python-pptx

# 可选：安装Pillow（图像处理）
pip3 install pillow

# 验证
python3 -c "import pptx; print('PPTMaker OK')"
```

**使用示例**:
```bash
# 从JSON创建
node /root/.openclaw/workspace/skills/ppt-maker/scripts/create.mjs "/path/to/presentation.json" "/path/to/output.pptx"

# 简单快速创建
node .../create-simple.mjs --title "报告" --subtitle "2026" --output "/tmp/report.pptx"
```

---

## ✅ 无需配置的技能

| Skill | 说明 |
|-------|------|
| ai-humanizer | 纯规则/逻辑，无需外部依赖 |
| find-skills | 使用npx从skills.sh搜索 |
| news-summary | curl直接抓取RSS，无需API密钥 |
| self-improving | 内置反思机制，无需外部服务 |

---

## 🚨 权限与安全提醒

1. **gog OAuth**: `client_secret.json` 包含敏感信息，仅授权所需权限范围
2. **TAVILY_API_KEY**: 保存至网关环境变量，不要硬编码
3. **Whisper模型**: 首次下载会占用磁盘空间（large模型约3GB）
4. **浏览器自动化**: agent-browser会安装浏览器二进制，确保从官方源下载

---

## 📝 快速配置脚本（可选）

我可以为缺失的依赖生成一键安装脚本。需要我创建吗？

---

**上次更新**: 2026-03-08
**维护者**: 白小白
