#!/usr/bin/env python3
"""
发送PPT附件到邮箱 - 安全版本（授权码从环境变量读取）
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders

# 从环境变量读取敏感信息（不硬编码）
SMTP_SERVER = "smtp.qq.com"
SMTP_PORT = 465
SENDER_EMAIL = os.environ.get("EMAIL_SENDER", "3915010@qq.com")
SENDER_PASSWORD = os.environ.get("EMAIL_PASSWORD", "")  # 授权码
RECEIVER_EMAIL = "3915010@qq.com"

PPT_PATH = "/root/.openclaw/workspace/中国文化社交媒体热度深度分析.pptx"

def send_email():
    if not SENDER_PASSWORD:
        print("❌ 错误：未设置EMAIL_PASSWORD环境变量")
        print("请先运行：export EMAIL_PASSWORD='你的QQ邮箱授权码'")
        return False

    msg = MIMEMultipart()
    msg['From'] = SENDER_EMAIL
    msg['To'] = RECEIVER_EMAIL
    msg['Subject'] = "中国文化社交媒体热度分析PPT · 2026年度报告"

    body = """尊敬的ZhuBing：

您好！

附件是您 request 的《中国文化社交媒体热度深度分析》PPT文档。

内容概要：
- 基于 TikTok、YouTube、Instagram、Twitter 四大平台数据
- 中国文化话题热度Top 10排行榜
- 中餐、武术、汉语位列前三，汉服年增长42%
- Z世代消费行为与平台策略深度解读
- 商业机会与市场潜力分析

如有需要，可随时联系我进行调整。

祝好！
白小白"""
    msg.attach(MIMEText(body, 'plain', 'utf-8'))

    if not os.path.exists(PPT_PATH):
        print(f"❌ 找不到附件：{PPT_PATH}")
        return False

    with open(PPT_PATH, 'rb') as f:
        part = MIMEBase('application', 'vnd.openxmlformats-officedocument.presentationml.presentation')
        part.set_payload(f.read())
    encoders.encode_base64(part)
    part.add_header('Content-Disposition', f'attachment; filename="{os.path.basename(PPT_PATH)}"')
    msg.attach(part)

    try:
        server = smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT)
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        server.send_message(msg)
        server.quit()
        print("✅ 邮件发送成功！")
        print(f"   发件人：{SENDER_EMAIL}")
        print(f"   收件人：{RECEIVER_EMAIL}")
        print(f"   附件：{os.path.basename(PPT_PATH)}")
        return True
    except Exception as e:
        print(f"❌ 发送失败：{e}")
        return False

if __name__ == "__main__":
    print("📧 发送PPT邮件...")
    print(f"发件邮箱：{SENDER_EMAIL}")
    print(f"收件邮箱：{RECEIVER_EMAIL}")
    send_email()
