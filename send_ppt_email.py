#!/usr/bin/env python3
"""
发送PPT附件到指定邮箱
"""

import smtplib
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders

# 配置
SMTP_SERVER = "smtp.qq.com"
SMTP_PORT = 465
SENDER_EMAIL = "请填写你的QQ邮箱账号"
SENDER_PASSWORD = "lcjgollbzrbxcbad"  # 授权码
RECEIVER_EMAIL = "3915010@qq.com"

# 附件路径
PPT_PATH = "/root/.openclaw/workspace/中国文化社交媒体热度深度分析.pptx"

def send_email():
    # 创建邮件
    msg = MIMEMultipart()
    msg['From'] = SENDER_EMAIL
    msg['To'] = RECEIVER_EMAIL
    msg['Subject'] = "中国文化社交媒体热度分析PPT · 2026年度报告"

    # 正文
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

    # 添加附件
    if not os.path.exists(PPT_PATH):
        print(f"错误：找不到附件文件 {PPT_PATH}")
        return False

    with open(PPT_PATH, 'rb') as attachment:
        part = MIMEBase('application', 'octet-stream')
        part.set_payload(attachment.read())

    encoders.encode_base64(part)
    filename = os.path.basename(PPT_PATH)
    part.add_header(
        'Content-Disposition',
        f'attachment; filename={filename}',
    )
    msg.attach(part)

    # 发送
    try:
        server = smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT)
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        server.send_message(msg)
        server.quit()
        print("✅ 邮件发送成功！")
        return True
    except Exception as e:
        print(f"❌ 发送失败: {e}")
        return False

if __name__ == "__main__":
    print("请在脚本中填写你的QQ邮箱账号（SENDER_EMAIL变量）")
    print("当前收件人：", RECEIVER_EMAIL)
    print("附件：", PPT_PATH)
