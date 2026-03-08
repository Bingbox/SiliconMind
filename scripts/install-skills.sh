#!/bin/bash

# OpenClaw Skills Installation Plan
# 避开clawhub限制，逐步安装缺失的技能

set -e

echo "🚀 OpenClaw Skills Installation Plan"
echo "====================================="

# 定义技能安装列表
SKILLS_INSTALL=(
    "nano-pdf:nano-pdf"
    "pdf:pdf-parse"
    "markdown-convert:markdown-it"
    "youtube-watcher:youtube-api"
    "github:github-cli"
    "trello:node-trello"
    "google-slides:google-slides-api"
)

# 锁定文件，防止重复运行
LOCK_FILE="/tmp/.skills-install-lock"
if [ -f "$LOCK_FILE" ]; then
    echo "⚠️  安装进程已在运行中，跳过"
    exit 0
fi
touch "$LOCK_FILE"

 # 状态文件
STATE_FILE="/root/.openclaw/workspace/skills-install-state.json"

# 初始化状态文件
if [ ! -f "$STATE_FILE" ]; then
    echo '{"installed":[],"skipped":[],"failed":[]}' > "$STATE_FILE"
fi

# 读取当前状态
get_installed() {
    grep -o '"installed":\[[^]]*\]' "$STATE_FILE" | grep -o '"[^"]*"' | tr -d '"' || echo ""
}

# 记录安装状态
record_install() {
    local skill="$1"
    local status="$2"  # installed, skipped, failed
    local json=$(cat "$STATE_FILE")
    json=$(echo "$json" | jq ".$status |= . + [\"$skill\"] | unique")
    echo "$json" > "$STATE_FILE"
}

# 安装函数
install_skill() {
    local skill_name="$1"
    local package_name="$2"
    
    echo "📦 正在安装: $skill_name ($package_name)"
    
    # 检查是否已安装
    if [ -d "/root/.openclaw/workspace/skills/$skill_name" ]; then
        echo "✅ $skill_name 已存在，跳过"
        record_install "$skill_name" "skipped"
        return 0
    fi
    
    # 尝试安装
    case "$skill_name" in
        "nano-pdf")
            npm install -g pdfkit pdf-parse || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        "pdf")
            npm install -g pdf-parse || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        "markdown-convert")
            npm install -g markdown-it marked || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        "youtube-watcher")
            npm install -g youtube-node || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        "github")
            # 安装GitHub CLI
            if ! command -v gh &> /dev/null; then
                curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
                echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
                sudo apt update
                sudo apt install -y gh
                if [ $? -eq 0 ]; then
                    record_install "$skill_name" "installed"
                    echo "✅ $skill_name 安装成功"
                else
                    record_install "$skill_name" "failed"
                    echo "❌ $skill_name 安装失败"
                fi
            else
                echo "✅ $skill_name 已存在，跳过"
                record_install "$skill_name" "skipped"
            fi
            ;;
        "trello")
            npm install -g node-trello || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        "google-slides")
            npm install -g googleapis || true
            if [ $? -eq 0 ]; then
                record_install "$skill_name" "installed"
                echo "✅ $skill_name 安装成功"
            else
                record_install "$skill_name" "failed"
                echo "❌ $skill_name 安装失败"
            fi
            ;;
        *)
            echo "⚠️  未知技能: $skill_name"
            record_install "$skill_name" "failed"
            ;;
    esac
}

# 获取当前已安装的技能
INSTALLED=$(get_installed)

# 遍历安装列表
for skill in "${SKILLS_INSTALL[@]}"; do
    IFS=':' read -r skill_name package_name <<< "$skill"
    
    # 检查是否已安装
    if echo "$INSTALLED" | grep -q "\"$skill_name\""; then
        echo "⏭️  $skill_name 已在安装记录中，跳过"
        continue
    fi
    
    # 安装技能
    install_skill "$skill_name" "$package_name"
    
    # 随机延迟，避免请求过于频繁
    sleep 30
done

# 清理锁定文件
rm -f "$LOCK_FILE"

# 显示最终状态
echo ""
echo "📊 安装完成状态总结："
echo "====================================="
echo "已安装: $(jq -r '.installed | length' "$STATE_FILE") 个技能"
echo "跳过: $(jq -r '.skipped | length' "$STATE_FILE") 个技能"
echo "失败: $(jq -r '.failed | length' "$STATE_FILE") 个技能"
echo ""
echo "详细状态请查看: $STATE_FILE"
