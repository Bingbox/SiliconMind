#!/usr/bin/env bash
echo "======================================"
echo " OpenClaw 健康诊断 v1"
echo " $(date)"
echo "======================================"

# -------------------- 颜色定义 --------------------
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
GRAY='\033[0;37m'
NC='\033[0m'

CHECKPOINT_STATUS=()
PROBLEM_SOLUTIONS=()
START_TS=$(date +%s)

# -------------------- 函数定义 --------------------
mark_checkpoint(){
    local state=$1
    local desc=$2
    local suggestion=$3
    case "$state" in
        PASS) CHECKPOINT_STATUS+=("[PASS] $desc") ;;
        WARN) CHECKPOINT_STATUS+=("[WARN] $desc"); PROBLEM_SOLUTIONS+=("$suggestion") ;;
        FAIL) CHECKPOINT_STATUS+=("[FAIL] $desc"); PROBLEM_SOLUTIONS+=("$suggestion") ;;
        N/A) CHECKPOINT_STATUS+=("[N/A] $desc") ;;
    esac
}

section() {
    echo ""
    echo "--------------------------------------"
    echo " $1"
    echo "--------------------------------------"
}

# -------------------- 基本目录 --------------------
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
JSON="$BASE_DIR/openclaw.json"
LOG_DIR="/tmp/openclaw"

# =================== Checkpoint1 ===================
section "Checkpoint1: Gateway状态"
GW=$(openclaw gateway status 2>/dev/null || true)
if echo "$GW" | grep -iq running; then
    echo "$GW"
    mark_checkpoint PASS "Gateway状态正常" "Gateway服务运行正常"
    echo -e "${GREEN}[PASS] Gateway状态正常${NC}"
else
    echo "$GW"
    mark_checkpoint FAIL "Gateway不可达" "请检查Gateway服务是否启动、端口是否开放"
    echo -e "${RED}[FAIL] Gateway不可达${NC}"
    SKIP_ALL=true
fi

# =================== Checkpoint2 ===================
section "Checkpoint2: WeCom配置"
if [ ! -f "$JSON" ]; then
    mark_checkpoint FAIL "WeCom配置缺失" "请确认 openclaw.json 配置文件"
    echo -e "${RED}[FAIL] openclaw.json 未找到${NC}"
    SKIP_ALL=true
else
    BOT_ID=$(jq -r '.channels.wecom.bot.botId? // .channels.wecom.botId? // empty' "$JSON")
    SECRET=$(jq -r '.channels.wecom.bot.secret? // .channels.wecom.secret? // empty' "$JSON")
    CALLBACK_URL=$(jq -r '.channels.wecom.callback_url? // empty' "$JSON")
    if [ -n "$BOT_ID" ] && [ -n "$SECRET" ]; then
        BOT_MODE="API"
        mark_checkpoint PASS "WeCom配置正常(API直连模式)" "botId/secret已配置"
        echo -e "${GREEN}[PASS] WeCom配置正常(API直连模式)${NC}"
    elif [ -n "$CALLBACK_URL" ]; then
        BOT_MODE="CALLBACK"
        mark_checkpoint PASS "WeCom配置正常(URL回调模式)" "callback_url已配置"
        echo -e "${GREEN}[PASS] WeCom配置正常(URL回调模式)${NC}"
    else
        mark_checkpoint FAIL "WeCom配置异常" "未检测到botId/secret或callback_url"
        echo -e "${RED}[FAIL] WeCom配置异常${NC}"
        SKIP_ALL=true
    fi
fi

# =================== Checkpoint3 ===================
section "Checkpoint3: 通道健康检测"
if [ "${SKIP_ALL:-false}" != "true" ]; then
    if [ "$BOT_MODE" = "API" ]; then
        HEALTH_JSON=$(openclaw health --json 2>/dev/null || echo "")
        if [ -n "$HEALTH_JSON" ] && [ "$HEALTH_JSON" != "{}" ]; then
            CHANNEL_ERRORS=$(echo "$HEALTH_JSON" | jq -r '.channels[]?.status? // empty' | grep -vi "ok" || true)
            if [ -z "$CHANNEL_ERRORS" ]; then
                mark_checkpoint PASS "微信BOT通道正常" "API直连模式通道可用"
                echo -e "${GREEN}[PASS] 微信BOT通道正常(API直连模式)${NC}"
            else
                mark_checkpoint WARN "微信BOT部分通道异常" "子通道异常: $CHANNEL_ERRORS"
                echo -e "${YELLOW}[WARN] 微信BOT部分通道异常(API直连模式)${NC}"
            fi
        else
            mark_checkpoint FAIL "微信BOT通道异常" "API直连模式通道不可用"
            echo -e "${RED}[FAIL] 微信BOT通道异常(API直连模式)${NC}"
        fi
    elif [ "$BOT_MODE" = "CALLBACK" ]; then
        STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$CALLBACK_URL" || echo 0)
        BODY=$(curl -s --max-time 10 "$CALLBACK_URL" || echo "")
        if [ "$STATUS_CODE" -ge 200 ] && [ "$STATUS_CODE" -lt 300 ]; then
            if echo "$BODY" | grep -iqE "ok|success"; then
                mark_checkpoint PASS "微信BOT通道正常" "URL回调模式可访问"
                echo -e "${GREEN}[PASS] 微信BOT通道正常(URL回调模式)${NC}"
            else
                mark_checkpoint WARN "微信BOT回调响应异常" "返回内容不包含正常标识"
                echo -e "${YELLOW}[WARN] 微信BOT回调响应异常(URL回调模式)${NC}"
            fi
        else
            mark_checkpoint FAIL "微信BOT通道异常" "URL回调模式不可访问或返回异常($STATUS_CODE)"
            echo -e "${RED}[FAIL] 微信BOT通道异常(URL回调模式)${NC}"
        fi
    fi
else
    mark_checkpoint N/A "微信BOT通道"
fi

# =================== Checkpoint4 ===================
section "Checkpoint4: 大模型诊断测试"
if [ "${SKIP_ALL:-false}" != "true" ]; then
    MODEL_STATE=PASS
    MODEL_RESULTS=()
    MAX_TRIES=2
    TOTAL_MS=0
    for i in $(seq 1 $MAX_TRIES); do
        START_MS=$(date +%s%3N 2>/dev/null || date +%s)
        RESP=$(timeout 200 openclaw chat "你好，请用一句话回复OK" 2>/dev/null)
        RET=$?
        END_MS=$(date +%s%3N 2>/dev/null || date +%s)
        DUR=$((END_MS-START_MS))
        TOTAL_MS=$((TOTAL_MS+DUR))

        if [ $DUR -le 60000 ]; then
            TEST_RESULT="PASS"
        elif [ $DUR -le 180000 ]; then
            TEST_RESULT="WARN"
            [ "$MODEL_STATE" != "FAIL" ] && MODEL_STATE=WARN
        else
            TEST_RESULT="FAIL"
            MODEL_STATE=FAIL
        fi

        MODEL_RESULTS+=("第$i次: 状态码=$RET, 响应时间=${DUR}ms -> $TEST_RESULT")
    done

    AVG_MS=$((TOTAL_MS/MAX_TRIES))
    echo "大模型诊断测试结果 (平均响应时间: ${AVG_MS}ms):"
    for r in "${MODEL_RESULTS[@]}"; do
        echo "$r"
    done

    case "$MODEL_STATE" in
        FAIL)
            echo -e "${RED}[FAIL] 大模型诊断失败${NC}"
            mark_checkpoint FAIL "大模型诊断测试" \
            "1、检查模型服务 API URL、Token 配置 2、检查网络状况 3、检查模型是否欠费或被限速"
            ;;
        WARN)
            echo -e "${YELLOW}[WARN] 大模型响应过慢${NC}"
            mark_checkpoint WARN "大模型诊断测试" \
            "响应时间偏长，可能存在网络或模型性能问题"
            ;;
        PASS)
            echo -e "${GREEN}[PASS] 大模型诊断正常${NC}"
            mark_checkpoint PASS "大模型诊断测试" "响应正常"
            ;;
    esac
else
    mark_checkpoint N/A "大模型诊断测试"
fi

# =================== Checkpoint5 ===================
section "Checkpoint5: Session队列"
if [ "${SKIP_ALL:-false}" != "true" ]; then
    SESSION_COUNT=$(openclaw sessions --active 10000 2>/dev/null | wc -l)
    echo "Active session数量: $SESSION_COUNT"
    if [ "$SESSION_COUNT" -gt 50 ]; then
        mark_checkpoint WARN "Session队列较长" "检查Worker性能或清理过期Session"
        echo -e "${YELLOW}[WARN] Session队列较长${NC}"
    else
        mark_checkpoint PASS "Session队列正常" "Active session=$SESSION_COUNT"
        echo -e "${GREEN}[PASS] Session队列正常${NC}"
    fi
else
    mark_checkpoint N/A "Session队列"
    echo -e "${GRAY}[N/A] Session队列未检查${NC}"
fi

# =================== Checkpoint6 ===================
section "Checkpoint6: 智能日志分析"
LOG_SCAN_MINUTES=5
if [ -d "$LOG_DIR" ]; then
    ERR_LOG_RAW=""
    NOW_TS=$(date +%s)
    for f in $(find "$LOG_DIR" -type f); do
        MOD_TS=$(stat -c %Y "$f")
        DIFF_MIN=$(( (NOW_TS-MOD_TS)/60 ))
        if [ $DIFF_MIN -le $LOG_SCAN_MINUTES ]; then
            ERR_LOG_RAW+="\n$(grep -iE 'error|fatal|fail|model unavailable|authFail|sessionError|connection|conn' "$f" || true)"
        fi
    done

    if [ -n "$ERR_LOG_RAW" ]; then
        TEMP_FILE=$(mktemp)
        echo "$ERR_LOG_RAW" > "$TEMP_FILE"
        echo -e "${YELLOW}[WARN] 最近${LOG_SCAN_MINUTES}分钟严重日志异常摘要:${NC}"
        printf "%-10s %-8s %s\n" "服务" "等级" "示例信息"
        echo "----------------------------------------"

        awk '
        {
            svc="Unknown"
            if($0~/Gateway/) svc="Gateway"
            else if($0~/Bot/) svc="Bot"
            else if($0~/Model/) svc="Model"
            else if($0~/Session/) svc="Session"

            level="UNKNOWN"
            if($0~/fatal/) level="FATAL"
            else if($0~/error/) level="ERROR"

            if(level=="ERROR" || level=="FATAL"){
                key=svc"_"level
                if(!(key in printed)){
                    printed[key]=1
                    print svc"\t"level"\t"$0
                }
            }
        }' "$TEMP_FILE" | sort -k2,2 -r

        rm -f "$TEMP_FILE"

        # 根据前面关键 Checkpoint 是否有 FAIL 来决定提示语
        FAIL_PRESENT=0
        for i in {0..4}; do
            if echo "${CHECKPOINT_STATUS[$i]}" | grep -q "\[FAIL\]"; then
                FAIL_PRESENT=1
                break
            fi
        done

        if [ $FAIL_PRESENT -eq 0 ]; then
            mark_checkpoint WARN "诊断期间严重日志异常" "环境运行良好，仅提示注意（ERROR/FATAL，每类只展示一条）"
        else
            mark_checkpoint WARN "诊断期间严重日志异常" "可能是根因信息，需要结合FAIL分析（ERROR/FATAL，每类只展示一条）"
            PROBLEM_SOLUTIONS+=("最近${LOG_SCAN_MINUTES}分钟日志异常 -> 可能是根因信息（ERROR/FATAL，每类只展示一条）")
        fi
    else
        mark_checkpoint PASS "日志正常" "最近${LOG_SCAN_MINUTES}分钟内无ERROR或FATAL"
        echo -e "${GREEN}[PASS] 最近${LOG_SCAN_MINUTES}分钟日志正常${NC}"
    fi
else
    mark_checkpoint WARN "日志异常" "日志目录不存在"
    echo -e "${RED}[WARN] 日志目录不存在${NC}"
fi

# =================== 总结 ===================
section "总结"
PASS_COUNT=0
for i in {0..4}; do
    STATUS=${CHECKPOINT_STATUS[$i]}
    if echo "$STATUS" | grep -q "\[PASS\]"; then
        PASS_COUNT=$((PASS_COUNT+1))
    fi
done

# 输出Checkpoints状态
for i in ${!CHECKPOINT_STATUS[@]}; do
    STATUS=${CHECKPOINT_STATUS[$i]}
    if echo "$STATUS" | grep -q "\[PASS\]"; then
        echo -e "${GREEN}$STATUS${NC}"
    elif echo "$STATUS" | grep -q "\[WARN\]"; then
        if [ $PASS_COUNT -eq 5 ]; then
            echo -e "${YELLOW}$STATUS (环境运行良好，仅提示注意)${NC}"
        else
            echo -e "${YELLOW}$STATUS (可能相关根因信息)${NC}"
        fi
    elif echo "$STATUS" | grep -q "\[FAIL\]"; then
        echo -e "${RED}$STATUS${NC}"
    else
        echo -e "${GRAY}$STATUS${NC}"
    fi
done

# 总结提示
if [ $PASS_COUNT -eq 5 ]; then
    echo -e "\n${GREEN}整体诊断结论: 环境运行良好${NC}"
else
    echo -e "\n${RED}整体诊断结论: 存在异常，请查看上方 FAIL/WARN 信息并参考辅助排查建议${NC}"
    if [ ${#PROBLEM_SOLUTIONS[@]} -gt 0 ]; then
        echo -e "\n${RED}辅助排查建议:${NC}"
        for sol in "${PROBLEM_SOLUTIONS[@]}"; do
            echo "- $sol"
        done
    fi
fi

END_TS=$(date +%s)
echo "总耗时: $((END_TS-START_TS)) 秒"
echo "======================================"
