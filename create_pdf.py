#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
from fpdf import FPDF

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

class ChinesePDF(FPDF):
    def __init__(self):
        super().__init__()
        # 注册中文字体
        font_path = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
        if os.path.exists(font_path):
            # 使用TTC文件的第一个字体
            self.add_font('WenQuanYi', '', font_path, uni=False)
        else:
            print("警告：未找到中文字体，中文可能无法正常显示")

    def header(self):
        self.set_font('WenQuanYi', '', 24)
        self.cell(0, 15, '【科技新闻早报】2025年6月18日', ln=True, align='C')
        self.ln(10)

    def footer(self):
        self.set_y(-15)
        self.set_font('WenQuanYi', '', 10)
        self.cell(0, 10, '由白小白自动推送 🤖', ln=True, align='C')

    def chapter_title(self, title):
        self.set_font('WenQuanYi', 'B', 16)
        self.set_fill_color(200, 220, 255)
        self.cell(0, 10, title, ln=True, fill=True)
        self.ln(4)

    def chapter_body(self, body):
        self.set_font('WenQuanYi', '', 12)
        self.multi_cell(0, 8, body)
        self.ln()

def create_pdf():
    """创建PDF文件"""
    pdf = ChinesePDF()
    pdf.add_page()

    # 添加标题
    pdf.chapter_title("📰 最新动态：GPT-5.4 发布")
    pdf.chapter_body(pdf_content.strip().split('\n\n')[1].strip())

    # 添加今日热点
    pdf.chapter_title("🔍 今日热点")

    topics = [
        "1. OpenAI 发布 GPT-5.4 - 结合推理、编码和专业工作能力，首次支持自主代理",
        "2. ChatGPT 支持 Excel/Google Sheets - 新引擎更少错误、更高效",
        "3. AI 安全风险 - 黑客利用 AI 聊天机器人进行黑客攻击，墨西哥政府遭窃取1.95亿身份信息",
        "4. AWS 推出医疗 AI 代理平台 - 帮助医疗机构自动化行政任务",
        "5. OpenClaw 安全提醒 - Forbes 提醒避免让 OpenClaw 接管关键数据流程"
    ]

    for topic in topics:
        pdf.chapter_body(topic)

    # 添加相关链接
    pdf.chapter_title("🔗 相关链接")
    links = [
        "https://www.cnet.com/tech/services-and-software/openai-chatgpt-5-4-thinking-news/",
        "https://gizmodo.com/openai-in-desperate-need-of-a-win-launches-gpt-5-4-2000730268",
        "https://www.forbes.com/sites/johnwerner/2026/03/05/five-things-you-should-not-do-with-openclaw/"
    ]

    for link in links:
        pdf.chapter_body(link)

    # 保存PDF
    output_filename = "科技新闻早报.pdf"
    pdf.output(output_filename)
    print(f"✅ PDF文件已生成：{output_filename}")
    return output_filename

if __name__ == "__main__":
    create_pdf()
