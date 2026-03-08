#!/bin/bash

# OpenClaw Skills Batch Installation Plan
# 避开clawhub和npm速率限制

echo "🚀 OpenClaw Skills 批量安装计划"
echo "==================================="
echo ""

# 技能安装队列（每次运行只安装一个，避免速率限制）
declare -a SKILLS_QUEUE=(
    "nano-pdf"
    "pdf"
    "markdown-convert"
    "github"
    "trello"
    "google-slides"
    "youtube-watcher"
)

# 状态文件
STATE_DIR="/root/.openclaw/workspace/.skills-state"
mkdir -p "$STATE_DIR"

# 获取当前应该安装的技能索引
INDEX_FILE="$STATE_DIR/install-index"
if [ -f "$INDEX_FILE" ]; then
    CURRENT_INDEX=$(cat "$INDEX_FILE")
else
    CURRENT_INDEX=0
fi

# 检查是否已完成所有安装
if [ $CURRENT_INDEX -ge ${#SKILLS_QUEUE[@]} ]; then
    echo "✅ 所有技能已安装完成！"
    echo ""
    echo "已安装的技能："
    for skill in "${SKILLS_QUEUE[@]}"; do
        echo "  ✅ $skill"
    done
    exit 0
fi

# 获取当前要安装的技能
CURRENT_SKILL="${SKILLS_QUEUE[$CURRENT_INDEX]}"
echo "📦 当前安装进度: $((CURRENT_INDEX + 1))/${#SKILLS_QUEUE[@]}"
echo "🎯 正在安装技能: $CURRENT_SKILL"
echo ""

# 安装函数
install_nano_pdf() {
    echo "📥 安装 nano-pdf 相关包..."
    npm install -g pdfkit pdf-parse
}

install_pdf() {
    echo "📥 安装 pdf-parse..."
    npm install -g pdf-parse
}

install_markdown_convert() {
    echo "📥 安装 markdown-it 和 marked..."
    npm install -g markdown-it marked
}

install_github() {
    echo "📥 安装 GitHub CLI..."
    if ! command -v gh &> /dev/null; then
        curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
        echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
        sudo apt update
        sudo apt install -y gh
    else
        echo "✅ GitHub CLI 已安装"
    fi
}

install_trello() {
    echo "📥 安装 Trello 相关包..."
    npm install -g node-trello
}

install_google_slides() {
    echo "📥 安装 Google APIs..."
    npm install -g googleapis
}

install_youtube_watcher() {
    echo "📥 安装 YouTube 相关包..."
    npm install -g youtube-node
}

# 执行安装
case "$CURRENT_SKILL" in
    "nano-pdf")
        install_nano_pdf
        ;;
    "pdf")
        install_pdf
        ;;
    "markdown-convert")
        install_markdown_convert
        ;;
    "github")
        install_github
        ;;
    "trello")
        install_trello
        ;;
    "google-slides")
        install_google_slides
        ;;
    "youtube-watcher")
        install_youtube_watcher
        ;;
    *)
        echo "❌ 未知技能: $CURRENT_SKILL"
        exit 1
        ;;
esac

# 检查安装结果
if [ $? -eq 0 ]; then
    echo "✅ $CURRENT_SKILL 安装成功"
    # 更新索引
    echo $((CURRENT_INDEX + 1)) > "$INDEX_FILE"
else
    echo "⚠️  $CURRENT_SKILL 安装失败，下次重试"
fi

echo ""
echo "==================================="
echo "📊 安装进度: $((CURRENT_INDEX + 1))/${#SKILLS_QUEUE[@]}"
echo "📝 下次运行将继续安装下一个技能"
echo ""
echo "💡 提示：设置cron每天自动运行，逐步完成所有安装"
echo "   每天安装一个技能，避免速率限制"
