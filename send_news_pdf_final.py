#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_CENTER, TA_LEFT

# PDF内容
pdf_content = """
【科技新闻早报】2025年6月18日

---

📰 最新动态：GPT-5.4 发布

OpenAI 最新发布了 GPT-5.4 模型，旨在吸引那些曾转向 Anthropic Claude 的用户。新模型声称是 OpenAI 最准确的模型，专注于专业任务。与此同时，AI 聊天机器人的安全问题引发担忧，黑客正在利用这些系统发起攻击。

---

🔍 今日热点：

1. OpenAI 发布 GPT-5.4 - 结合推理、编码和专业工作能力，首次支持自主代理

2. ChatGPT 支持 Excel/Google Sheets - 新引擎更少错误、更高效

3. AI 安全风险 - 黑客利用 AI 聊天机器人进行黑客攻击，墨西哥政府遭窃取1.95亿身份信息

4. AWS 推出医疗 AI 代理平台 - 帮助医疗机构自动化行政任务

5. OpenClaw 安全提醒 - Forbes 提醒避免让 OpenClaw 接管关键数据流程

---

🔗 相关链接：

• https://www.cnet.com/tech/services-and-software/openai-chatgpt-5-4-thinking-news/

• https://gizmodo.com/openai-in-desperate-need-of-a-win-launches-gpt-5-4-2000730268

• https://www.forbes.com/sites/johnwerner/2026/03/05/five-things-you-should-not-do-with-openclaw/

---

*由白小白自动推送* 🤖
"""

def create_pdf():
    """创建PDF文件"""
    doc = SimpleDocTemplate("科技新闻早报.pdf",
                            pagesize=A4,
                            rightMargin=2*cm, leftMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)

    # 尝试注册中文字体
    try:
        font_path = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
        if os.path.exists(font_path):
            pdfmetrics.registerFont(TTFont('WenQuanYi', font_path))
            chinese_style = ParagraphStyle(
                'Chinese',
                parent=getSampleStyleSheet()['Normal'],
                fontName='WenQuanYi',
                fontSize=12,
                leading=18,
                alignment=TA_LEFT
            )
        else:
            print("警告：未找到中文字体，使用默认字体")
            chinese_style = getSampleStyleSheet()['Normal']
    except Exception as e:
        print(f"字体注册失败: {e}")
        chinese_style = getSampleStyleSheet()['Normal']

    # 解析内容
    content = pdf_content.strip().split('\n\n')

    story = []

    # 标题
    title_style = ParagraphStyle(
        'Title',
        parent=getSampleStyleSheet()['Heading1'],
        fontName='WenQuanYi' if 'WenQuanYi' in locals() else 'Helvetica-Bold',
        fontSize=24,
        alignment=TA_CENTER,
        spaceAfter=20
    )
    story.append(Paragraph("【科技新闻早报】2025年6月18日", title_style))
    story.append(Spacer(1, 0.5*cm))

    # 各个部分
    for section in content:
        if not section.strip():
            continue

        # 检查是否是标题
        if section.startswith('📰') or section.startswith('🔍') or section.startswith('🔗'):
            style = ParagraphStyle(
                'Section',
                parent=getSampleStyleSheet()['Heading2'],
                fontName='WenQuanYi' if 'WenQuanYi' in locals() else 'Helvetica-Bold',
                fontSize=16,
                spaceAfter=10
            )
            story.append(Paragraph(section, style))
        else:
            # 正文内容
            story.append(Paragraph(section, chinese_style))
            story.append(Spacer(1, 0.3*cm))

    # 生成PDF
    doc.build(story)
    print("✅ PDF文件已生成：科技新闻早报.pdf")
    return "科技新闻早报.pdf"

def send_email():
    """发送邮件"""
    # 邮件配置
    smtp_server = "smtp.qq.com"
    smtp_port = 465
    sender_email = "3915010@qq.com"
    sender_password = "lcjgollbzrbxcbad"  # QQ邮箱授权码
    recipient_email = "3915010@qq.com"
    cc_email = "bingbox0515@gmail.com"

    # 创建邮件
    msg = MIMEMultipart()
    msg['From'] = sender_email
    msg['To'] = recipient_email
    msg['Cc'] = cc_email
    msg['Subject'] = '【科技新闻早报】2025年6月18日'

    # 邮件正文
    msg.attach(MIMEText(pdf_content, 'plain', 'utf-8'))

    # 附件
    pdf_filename = create_pdf()
    with open(pdf_filename, 'rb') as f:
        part = MIMEApplication(f.read(), Name=pdf_filename)
        part['Content-Disposition'] = f'attachment; filename="{pdf_filename}"'
        msg.attach(part)

    # 发送邮件
    try:
        with smtplib.SMTP_SSL(smtp_server, smtp_port) as server:
            server.login(sender_email, sender_password)
            server.send_message(msg)
        print(f"✅ 邮件发送成功！")
        print(f"   发送到：{recipient_email}")
        print(f"   抄送：{cc_email}")
        return True
    except Exception as e:
        print(f"❌ 邮件发送失败: {e}")
        return False

if __name__ == "__main__":
    success = send_email()
    if success:
        print("\n🎉 任务完成：PDF已生成并已发送到您的邮箱！")
    else:
        print("\n❌ 任务失败")
