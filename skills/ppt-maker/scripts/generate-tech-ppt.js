#!/usr/bin/env node
/**
 * 科技感PPT生成器 - 增强版
 * 支持自定义颜色、装饰元素、布局
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const fs = require('fs');
const path = require('path');

const PPT_JSON = process.argv[2];
const OUTPUT_PATH = process.argv[3];

async function generateTechPPT(jsonPath, outputPath) {
  console.log(`🚀 生成科技感PPT...`);

  // 读取JSON配置
  const config = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  // 生成Python脚本
  const pythonScript = generatePythonScript(config, outputPath);
  const scriptPath = outputPath + '.gen.py';

  fs.writeFileSync(scriptPath, pythonScript, 'utf8');

  // 运行Python生成PPT
  console.log('  执行python-pptx生成...');
  const { stdout, stderr } = await execAsync(`python3 "${scriptPath}"`);

  if (stderr) {
    console.error('Python错误:', stderr);
    throw new Error('PPT生成失败');
  }

  console.log(stdout);
  console.log('✅ PPT生成完成');

  // 清理临时脚本
  fs.unlinkSync(scriptPath);
}

function generatePythonScript(config, outputPath) {
  const design = config.design || {
    primaryColor: (30, 41, 59),  // #0a192f
    accentColor: (100, 255, 218), // #64ffda
    secondaryColor: (183, 148, 244), // #b794f4
    textColor: (230, 241, 255) // #e6f1ff
  };

  // 转换颜色为RGB元组
  const pRGB = design.primaryColor.split(',').map(Number);
  const aRGB = design.accentColor.split(',').map(Number);
  const sRGB = design.secondaryColor.split(',').map(Number);
  const tRGB = design.textColor.split(',').map(Number);

  let py = `#!/usr/bin/env python3
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RgbColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import nsmap
from pptx.oxml import parse_xml
import json

# 加载配置
with open('${jsonPath.replace(/'/g, "\\'")}', 'r', encoding='utf-8') as f:
    config = json.load(f)

design = config.get('design', {})
primary = {pRGB}
accent = {aRGB}
secondary = {sRGB}
text = {tRGB}

def hex_to_rgb(hex_str):
    hex_str = hex_str.lstrip('#')
    return tuple(int(hex_str[i:i+2], 16) for i in (0, 2, 4))

def set_shape_fill(shape, color):
    fill = shape.fill
    fill.solid()
    fill.fore_color.rgb = RgbColor(*color)

def add_decorative_line(slide, left, top, width, height, color):
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    set_shape_fill(line, color)
    line.line.fill.background()  # 无边框

def add_title_slide(prs, title, subtitle):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # 空白
    # 背景渐变
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RgbColor(*primary)

    # 标题
    title_box = slide.shapes.add_textbox(Inches(1), Inches(2.5), Inches(8), Inches(1.5))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(44)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 副标题
    sub_box = slide.shapes.add_textbox(Inches(1), Inches(4), Inches(8), Inches(0.8))
    tf = sub_box.text_frame
    tf.text = subtitle
    tf.paragraphs[0].font.size = Pt(24)
    tf.paragraphs[0].font.color.rgb = RgbColor(*text)
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    tf.paragraphs[0].font.name = 'Fira Code'

    # 装饰线条
    add_decorative_line(slide, 0.5, 4.2, 8, 0.02, secondary)

def add_content_slide(prs, title, bullets, two_column=False):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    # 标题
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(32)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True

    # 装饰线
    add_decorative_line(slide, 0.5, 1.2, 9, 0.03, secondary)

    if two_column and len(bullets) >= 6:
        # 两列布局
        left_bullets = bullets[:Math.ceil(len(bullets)/2)]
        right_bullets = bullets[Math.ceil(len(bullets)/2):]
        left_box = slide.shapes.add_textbox(Inches(0.5), Inches(1.5), Inches(4.5), Inches(5))
        right_box = slide.shapes.add_textbox(Inches(5.3), Inches(1.5), Inches(4.5), Inches(5))
        for box, items in [(left_box, left_bullets), (right_box, right_bullets)]:
            tf = box.text_frame
            tf.word_wrap = True
            for i, bullet in enumerate(items):
                if i == 0:
                    p = tf.paragraphs[0]
                else:
                    p = tf.add_paragraph()
                p.text = f"• {bullet}"
                p.font.size = Pt(18)
                p.font.color.rgb = RgbColor(*text)
                p.space_after = Pt(12)
    else:
        # 单列
        content_box = slide.shapes.add_textbox(Inches(0.5), Inches(1.5), Inches(9), Inches(5))
        tf = content_box.text_frame
        tf.word_wrap = True
        for i, bullet in enumerate(bullets):
            if i == 0:
                p = tf.paragraphs[0]
            else:
                p = tf.add_paragraph()
            p.text = f"• {bullet}"
            p.font.size = Pt(20)
            p.font.color.rgb = RgbColor(*text)
            p.space_after = Pt(14)

def add_chart_slide(prs, title, chart_type, data):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    # 标题
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(32)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    add_decorative_line(slide, 0.5, 1.2, 9, 0.03, secondary)

    # 简单显示数据表格（避免复杂图表）
    table_data = [['项目', '数值/热度']] + [[row[0], str(row[1])] for row in data]
    rows = len(table_data)
    cols = 2
    table = slide.shapes.add_table(rows, cols, Inches(0.5), Inches(1.8), Inches(9), Inches(5)).table

    # 设置表头样式
    for col in range(cols):
        cell = table.cell(0, col)
        cell.fill.solid()
        cell.fill.fore_color.rgb = RgbColor(*secondary)
        tf = cell.text_frame.paragraphs[0]
        tf.text = table_data[0][col]
        tf.font.bold = True
        tf.font.color.rgb = RgbColor(*primary)

    # 填充数据
    for r in range(1, rows):
        for c in range(cols):
            cell = table.cell(r, c)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RgbColor(*primary) if r % 2 == 0 else RgbColor(*(primary[i] + 10 for i in range(3)))
            tf = cell.text_frame.paragraphs[0]
            tf.text = table_data[r][c]
            tf.font.color.rgb = RgbColor(*text)

    # 添加高亮注释
    if 'highlights' in config:
        highlight_box = slide.shapes.add_textbox(Inches(0.5), Inches(6.5), Inches(9), Inches(0.8))
        tf = highlight_box.text_frame
        tf.text = "💡 关键洞察：" + " | ".join(config.highlights)
        tf.paragraphs[0].font.size = Pt(16)
        tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
        tf.paragraphs[0].font.italic = True

def add_highvalue_slide(prs, title, content):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(36)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    add_decorative_line(slide, 0.5, 1.2, 9, 0.03, secondary)

    # 内容网格
    items = [
        {'icon': content.get('icon', '📊'), 'title': '全球受众', 'value': content.get('audience', '')},
        {'icon': '📈', 'title': '年增长率', 'value': content.get('demographic', '')},
        {'icon': '💼', 'title': '商业价值', 'value': content.get('commerce', '')},
        {'icon': '🎬', 'title': '内容形式', 'value': ', '.join(content.get('contentTypes', []))},
        {'icon': '🏷️', 'title': '主要标签', 'value': content.get('hashtags', '')},
        {'icon': '👥', 'title': '受众画像', 'value': '18-35岁为主'}
    ]

    start_y = 1.8
    for i, item in enumerate(items):
        x = 0.3 + (i % 3) * 3.3
        y = start_y + Math.floor(i / 3) * 2.2

        # 卡片背景
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(3), Inches(1.8))
        card.fill.solid()
        card.fill.fore_color.rgb = RgbColor(*(primary[i] + 5 for i in range(3)))
        card.line.fill.background()

        # 图标
        icon_box = slide.shapes.add_textbox(Inches(x+0.1), Inches(y+0.1), Inches(0.4), Inches(0.4))
        tf = icon_box.text_frame
        tf.text = item['icon']
        tf.paragraphs[0].font.size = Pt(20)

        # 标题
        label_box = slide.shapes.add_textbox(Inches(x+0.6), Inches(y+0.15), Inches(2.3), Inches(0.35))
        tf = label_box.text_frame
        tf.text = item['title']
        tf.paragraphs[0].font.size = Pt(12)
        tf.paragraphs[0].font.color.rgb = RgbColor(*secondary)

        # 数值
        value_box = slide.shapes.add_textbox(Inches(x+0.1), Inches(y+0.6), Inches(2.8), Inches(0.6))
        tf = value_box.text_frame
        tf.text = item['value']
        tf.paragraphs[0].font.size = Pt(16)
        tf.paragraphs[0].font.bold = True
        tf.paragraphs[0].font.color.rgb = RgbColor(*accent)

def add_comparison_slide(prs, title, data):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(32)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    add_decorative_line(slide, 0.5, 1.2, 9, 0.03, secondary)

    # 每个平台一张卡片
    platforms = data
    cols = 2
    rows = Math.ceil(len(platforms) / cols)
    card_w = 4.4
    card_h = 2.5
    start_x = 0.3
    start_y = 1.8

    for i, p in enumerate(platforms):
        col = i % cols
        row = Math.floor(i / cols)
        x = start_x + col * (card_w + 0.3)
        y = start_y + row * (card_h + 0.3)

        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(card_w), Inches(card_h))
        card.fill.solid()
        card.fill.fore_color.rgb = RgbColor(*(primary[j] + (8 if i % 2 == 0 else 12) for j in range(3)))
        card.line.color.rgb = RgbColor(*secondary)
        card.line.width = Pt(1.5)

        # 平台名称
        name_box = slide.shapes.add_textbox(Inches(x+0.1), Inches(y+0.1), Inches(card_w-0.2), Inches(0.4))
        tf = name_box.text_frame
        tf.text = f"{{'{' + p['platform'] + '}'}"
        tf.paragraphs[0].font.size = Pt(18)
        tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
        tf.paragraphs[0].font.bold = True

        # 关键信息
        details = [
            f"🎯 风格: {p['style']}",
            f"⏱️ 时长: {p['duration']}",
            f"👥 受众: {p['audience']}",
            f"💡 优势: {p['strength']}"
        ]
        for j, line in enumerate(details):
            detail_box = slide.shapes.add_textbox(Inches(x+0.1), Inches(y+0.6 + j*0.4), Inches(card_w-0.2), Inches(0.35))
            tf = detail_box.text_frame
            tf.text = line
            tf.paragraphs[0].font.size = Pt(12)
            tf.paragraphs[0].font.color.rgb = RgbColor(*text)

def add_summary_slide(prs, title, highlights):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(36)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    add_decorative_line(slide, 0.5, 1.2, 9, 0.03, secondary)

    # 关键点网格
    for i, item in enumerate(highlights):
        x = 0.3 + (i % 2) * 4.9
        y = 1.6 + Math.floor(i / 2) * 1.8

        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(4.7), Inches(1.5))
        card.fill.solid()
        card.fill.fore_color.rgb = RgbColor(*(primary[j] + 5 for j in range(3)))
        card.line.color.rgb = RgbColor(*accent)
        card.line.width = Pt(2)

        icon_box = slide.shapes.add_textbox(Inches(x+0.1), Inches(y+0.1), Inches(0.5), Inches(0.5))
        tf = icon_box.text_frame
        tf.text = item.get('icon', '✨')
        tf.paragraphs[0].font.size = Pt(24)

        title_box = slide.shapes.add_textbox(Inches(x+0.7), Inches(y+0.15), Inches(4), Inches(0.35))
        tf = title_box.text_frame
        tf.text = item.get('title', '')
        tf.paragraphs[0].font.size = Pt(16)
        tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
        tf.paragraphs[0].font.bold = True

        desc_box = slide.shapes.add_textbox(Inches(x+0.7), Inches(y+0.55), Inches(4), Inches(0.8))
        tf = desc_box.text_frame
        tf.text = item.get('desc', '')
        tf.paragraphs[0].font.size = Pt(14)
        tf.paragraphs[0].font.color.rgb = RgbColor(*text)

def add_closing_slide(prs, title, content):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_shape_fill(slide.background, RgbColor(*primary))

    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(1), Inches(9), Inches(1))
    tf = title_box.text_frame
    tf.text = title
    tf.paragraphs[0].font.size = Pt(36)
    tf.paragraphs[0].font.color.rgb = RgbColor(*accent)
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER

    y = 2.2
    for label, value in [
        ('📅 数据截止', content.get('date', '')),
        ('📊 主要数据源', 'TikTok, YouTube, Instagram, Twitter/X'),
        ('👤 报告作者', content.get('contact', '')),
        ('📞 联系方式', 'OpenClaw智能助手')
    ]:
        box = slide.shapes.add_textbox(Inches(0.5), Inches(y), Inches(9), Inches(0.5))
        tf = box.text_frame
        tf.text = f"{label} : {value}"
        tf.paragraphs[0].font.size = Pt(20)
        tf.paragraphs[0].font.color.rgb = RgbColor(*text)
        tf.paragraphs[0].alignment = PP_ALIGN.CENTER
        y += 0.7

    # 装饰
    add_decorative_line(slide, 2.5, 4.5, 5, 0.02, accent)

# 创建演示文稿
prs = Presentation()
prs.slide_width = Inches(10)
prs.slide_height = Inches(7.5)

# 生成幻灯片
slides_config = config['slides']

for slide_cfg in slides_config:
    slide_type = slide_cfg['type']

    if slide_type == 'title':
        add_title_slide(prs, slide_cfg['title'], slide_cfg.get('subtitle', ''))
    elif slide_type == 'content':
        add_content_slide(prs, slide_cfg['title'], slide_cfg['bullets'],
                         two_column=slide_cfg.get('layout') == 'two-column')
    elif slide_type == 'chart':
        add_chart_slide(prs, slide_cfg['title'], slide_cfg.get('chartType', 'bar'), slide_cfg['data'])
    elif slide_type == 'highlight':
        add_highvalue_slide(prs, slide_cfg['title'], slide_cfg['content'])
    elif slide_type == 'comparison':
        add_comparison_slide(prs, slide_cfg['title'], slide_cfg['data'])
    elif slide_type == 'summary':
        add_summary_slide(prs, slide_cfg['title'], slide_cfg['highlights'])
    elif slide_type == 'closing':
        add_closing_slide(prs, slide_cfg['title'], slide_cfg['content'])

# 保存
output_path = '${outputPath.replace(/'/g, "\\'")}'
prs.save(output_path)
print(f"✅ PPT已生成: {output_path}")
print(f"   共 {len(slides_config)} 页")
print(f"   主题: 科技未来风 · 深空蓝 + 霓虹青")
`

  return py;
}

// 主程序
if (require.main === module) {
  const jsonPath = process.argv[2];
  const outputPath = process.argv[3];

  if (!jsonPath || !outputPath) {
    console.error('用法: node generate-tech-ppt.js <json配置> <输出pptx>');
    process.exit(1);
  }

  generateTechPPT(jsonPath, outputPath)
    .then(() => console.log('完成'))
    .catch(err => {
      console.error('❌ 生成失败:', err);
      process.exit(1);
    });
}

module.exports = { generateTechPPT };
