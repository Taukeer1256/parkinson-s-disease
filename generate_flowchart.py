import os

svg_template = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1370" width="700" height="1370" style="background-color: #ffffff;">
<defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#0f172a" />
    </marker>
    <style>
        text { font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; fill: #0f172a; text-anchor: middle; font-size: 14px; }
        .heading { font-weight: 600; font-size: 15px; }
        .subtext { font-size: 13px; fill: #334155; }
        .box { stroke-width: 1.5; }
        .container { stroke: #cbd5e1; stroke-width: 1.5; fill: #ffffff; rx: 6; ry: 6; }
        .arrow { stroke: #0f172a; stroke-width: 1.5; fill: none; marker-end: url(#arrow); }
    </style>
</defs>
<rect width="700" height="1370" fill="#ffffff" />

{content}
</svg>
"""

def box(x, y, w, h, stroke, fill, lines, classes=None, y_offsets=None, rx=4):
    if not classes:
        classes = [""] * len(lines)
    if not y_offsets:
        if len(lines) == 1:
            y_offsets = [h / 2 + 1]
        elif len(lines) == 2:
            y_offsets = [h / 2 - 8, h / 2 + 10]
        elif len(lines) == 3:
            y_offsets = [h / 2 - 18, h / 2, h / 2 + 18]
            
    rect = f'<rect class="box" x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" ry="{rx}" stroke="{stroke}" fill="{fill}" />\n'
    texts = ""
    for i, line in enumerate(lines):
        cls = f' class="{classes[i]}"' if classes[i] else ''
        texts += f'<text x="{x + w/2}" y="{y + y_offsets[i]}" dominant-baseline="middle"{cls}>{line}</text>\n'
    return rect + texts

def container(x, y, w, h, heading):
    rect = f'<rect class="container" x="{x}" y="{y}" width="{w}" height="{h}" />\n'
    text = f'<text x="{x + w/2}" y="{y + 20}" dominant-baseline="middle" class="heading">{heading}</text>\n'
    return rect + text

def arrow(y1, y2):
    return f'<line class="arrow" x1="350" y1="{y1}" x2="350" y2="{y2}" />\n'

elements = []

L_BLUE = ("#a5b4fc", "#f4f7fa")
L_CYAN = ("#7dd3fc", "#f0f9ff")
L_PURPLE = ("#d8b4fe", "#faf5ff")
L_ORANGE = ("#fdba74", "#fffaf5")
L_MAGENTA = ("#f0abfc", "#fdf4ff")
CYAN = ("#38bdf8", "#e6f6ff")
L_GREEN = ("#86efac", "#f2fcf5")

def add_arrow(y1, y2):
    elements.append(arrow(y1, y2))

# 1. START
y = 40
h = 40
elements.append(box(350 - 60, y, 120, h, L_BLUE[0], L_BLUE[1], ["Start"], rx=20))
y_bottom = y + h

# 2. DATA COLLECTION
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_CYAN[0], L_CYAN[1], ["Data Collection"]))
y_bottom = y + h

# 3. COLLECT RAW DATA (Container)
y = y_bottom + 35
h = 96
add_arrow(y_bottom, y)
elements.append(container(350 - 220, y, 440, h, "Collect Raw Data"))
elements.append(box(350 - 200, y + 40, 180, 40, L_CYAN[0], L_CYAN[1], ["Voice Recordings"]))
elements.append(box(350 + 20, y + 40, 180, 40, L_CYAN[0], L_CYAN[1], ["Handwriting Drawings"]))
y_bottom = y + h

# 4. DATA PREPROCESSING
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_PURPLE[0], L_PURPLE[1], ["Data Preprocessing"]))
y_bottom = y + h

# 5. CLASS BALANCING
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_PURPLE[0], L_PURPLE[1], ["Balance Classes (SMOTE)"]))
y_bottom = y + h

# 6. MODEL TRAINING & BENCHMARKING
y = y_bottom + 35
h = 52
add_arrow(y_bottom, y)
elements.append(box(350 - 140, y, 280, h, L_ORANGE[0], L_ORANGE[1], ["Model Training &", "Benchmarking"]))
y_bottom = y + h

# 7. TRAIN MODELS (Container)
y = y_bottom + 35
h = 152
add_arrow(y_bottom, y)
elements.append(container(350 - 280, y, 560, h, "Train Models"))
elements.append(box(350 - 260, y + 40, 240, 96, L_ORANGE[0], L_ORANGE[1], 
                    ["Classical Models", "(RF, SVM, KNN, DT, LR, NB,", "XGBoost, MLP)"],
                    classes=["heading", "subtext", "subtext"],
                    y_offsets=[26, 52, 70]))
elements.append(box(350 + 20, y + 40, 240, 96, L_ORANGE[0], L_ORANGE[1], 
                    ["Deep Learning Models", "(EfficientNet-B0, ResNet50,", "ViT, Custom 1D-CNN)"],
                    classes=["heading", "subtext", "subtext"],
                    y_offsets=[26, 52, 70]))
y_bottom = y + h

# 8. MULTI-MODAL FUSION
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_MAGENTA[0], L_MAGENTA[1], ["Multi-modal Fusion"]))
y_bottom = y + h

# 9. WEIGHTED-AVERAGE FUSION
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_MAGENTA[0], L_MAGENTA[1], ["Weighted-average Fusion"]))
y_bottom = y + h

# 10. CLINICAL INTERPRETABILITY
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, CYAN[0], CYAN[1], ["Clinical Interpretability"]))
y_bottom = y + h

# 11. EXPLAINABILITY TECHNIQUES (Container)
y = y_bottom + 35
h = 96
add_arrow(y_bottom, y)
elements.append(container(350 - 230, y, 460, h, "Explainability Techniques"))
elements.append(box(350 - 210, y + 40, 120, 40, CYAN[0], CYAN[1], ["Grad-CAM"]))
elements.append(box(350 - 60, y + 40, 120, 40, CYAN[0], CYAN[1], ["SHAP"]))
elements.append(box(350 + 90, y + 40, 120, 40, CYAN[0], CYAN[1], ["LIME"]))
y_bottom = y + h

# 12. DIAGNOSTIC REPORT GENERATION
y = y_bottom + 35
h = 52
add_arrow(y_bottom, y)
elements.append(box(350 - 130, y, 260, h, L_GREEN[0], L_GREEN[1], ["Diagnostic Report", "Generation"]))
y_bottom = y + h

# 13. AUTOMATED PDF DASHBOARD
y = y_bottom + 35
h = 52
add_arrow(y_bottom, y)
elements.append(box(350 - 140, y, 280, h, L_GREEN[0], L_GREEN[1], ["Automated PDF via Next.js", "Dashboard"]))
y_bottom = y + h

# 14. END
y = y_bottom + 35
h = 40
add_arrow(y_bottom, y)
elements.append(box(350 - 60, y, 120, h, L_BLUE[0], L_BLUE[1], ["End"], rx=20))
y_bottom = y + h

final_svg = svg_template.replace("{content}", "".join(elements))

with open("e:\\Parkinsions\\flowchart.svg", "w", encoding="utf-8") as f:
    f.write(final_svg)
    
html_content = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Multi-Modal Parkinson's Disease Detection Framework</title>
    <style>
        body {{
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #e2e8f0;
            padding: 40px;
            margin: 0;
            font-family: sans-serif;
        }}
        .canvas {{
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            background: white;
        }}
    </style>
</head>
<body>
    <div class="canvas">
        {final_svg}
    </div>
</body>
</html>'''

with open("e:\\Parkinsions\\flowchart.html", "w", encoding="utf-8") as f:
    f.write(html_content)
