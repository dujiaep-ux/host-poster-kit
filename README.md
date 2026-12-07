# host-poster-kit

高级简约人物海报版式库 & Agent 技能库 —— **杂志级留白骨架 + 照片特征匹配 + 纯前端 Web 海报工坊**。

**核心理念**：不做“AI 从零画海报”（中文字易糊、人脸易变形），而是将 GQ / Esquire / Kinfolk / Monocle 与美术馆展陈的构图、留白与字距法则抽象为可复用骨架，结合照片景别/表情匹配与纯本地 Web 工坊，一键产出高级感人物海报。

> **隐私与版权红线**：仓库仅存放**原创抽象版式骨架**、美学规范与渲染引擎，不存放任何外部海报原图或个人隐私照片。

## 核心亮点（v2.0 高级简约留白升级）

- **17 套精标 HTML/JSON 版式模板**（`P01`–`P17`），全部配齐元数据支持自动检索匹配：
  - 新增 **4 套高定简约留白版式**：`P14 美术馆留白画框型`、`P15 Kinfolk 留白跨页型`、`P16 瑞士网格展陈型`、`P17 极简大刊封面型`
  - 修复大字压图裁切与占位符渲染问题
- **纯前端 Web 海报工坊（`web/`）**：
  - **14 套实时版式**（画框留白版式不对照片叠脏渐变，保留原片通透质感）
  - **6 套高定配色**：美术馆暖白 / 经典黑金 / 莫兰迪冷灰 / 深焙焦糖黑 / 冷萃科技蓝 / 醇厚酒红暖
  - **4 种画布尺寸**：经典横版 `1080×720` / 宽屏封面 `1920×1080` / 小红书 `1080×1440` / 朋友圈 `1080×1080`
  - 支持左右/上下构图微调、画面缩放、自定义落款水印、2x 高清 PNG 导出，100% 本地渲染不上传照片
- **标准化 Agent 技能库（`SKILL.md`）**：
  - 内置 `SKILL.md` 与 `runtime/aesthetics_guide.md`，可直接被 WorkBuddy / Antigravity / Claude Code / Cursor 等 Agent 作为设计技能加载。

## 目录结构

```
host-poster-kit/
├── SKILL.md                     # Agent 技能库入口规范
├── README.md                    # 项目说明与模板索引
├── web/                         # 纯前端实时海报工坊（14 版式 × 6 配色）
│   ├── index.html
│   ├── style.css
│   └── app.js
├── templates/                   # 17 套版式骨架（P01–P17 JSON + HTML）
│   ├── schema.json
│   ├── P01_type_hero.json/.html
│   ├── ...
│   ├── P14_gallery_frame.json/.html   # 美术馆留白画框型
│   ├── P15_kinfolk_spread.json/.html  # Kinfolk 留白跨页型
│   ├── P16_swiss_grid.json/.html      # 瑞士网格展陈型
│   └── P17_editorial_cover.json/.html # 极简大刊封面型
├── pipeline/                    # 命令行自动匹配与渲染流水线
│   ├── analyze.py               # 照片 → 标签（MediaPipe，支持手动兜底）
│   ├── match.py                 # 标签 → Top N 模板匹配
│   ├── fill.py                  # 文案填充
│   ├── render.py                # HTML → PNG（Playwright）
│   ├── run.py                   # 一键串联入口
│   └── requirements.txt
└── runtime/                     # 美学、排版、文案与配色知识库
    ├── aesthetics_guide.md      # 杂志级人像光影与高级留白指南
    ├── typography_rules.md      # 字体字重与构图铁律
    ├── slot_rules.md            # 文案填充规则
    └── palette.json             # 配色 role 词典
```

## 模板总览（17 套）

| ID | 名称 | 风格亮点 | 适配场景 |
|---|---|---|---|
| **P14** | **美术馆留白画框型** | 暖白宣纸底 + 14% 呼吸边距 + 0.5px 细线 + 展陈编号 | 品牌 / 访谈 / 高端形象 |
| **P15** | **Kinfolk 留白跨页型** | 左 56% 纯净负空间 + 右 40% 竖框人像 | 横版宣传 / 专栏人物 |
| **P16** | **瑞士网格展陈型** | 精密细线网格 + 侧栏信息 + 建筑秩序感 | 发布会 / 个人品牌 |
| **P17** | **极简大刊封面型** | 通栏刊头 + 底部双侧锚点 + 绝不压脸 | 杂志封面 / 盛典 |
| P01 | 大字压图型 | 强视觉张力大标题 | 综艺 / 年会 |
| P02 | 主体英雄型 | 稳重半身/全身英雄构图 | 盛典 / 发布 |
| P03 | 分栏编辑型 | 杂志内页分栏叙事 | 访谈 / 专题 |
| P04 | 中轴仪式型 | 端庄对称仪式感 | 婚礼 / 盛典 |
| P05 | 极简留白型 | 暖白克制留白 | 品牌 / 高级感 |
| P06 | 斜切动感型 | 动感几何斜切 | 商业 / 发布会 |
| P07 | 原生黑底极简型 | 深邃黑底满铺 | 品牌 / 盛典 |
| P08 | 新中式竖排大字型 | 竖排粗衬线 + 东方气韵 | 新中式婚礼 / 访谈 |
| P09 | 回字边框标签型 | 画框四角标记 + 电影感 | 杂志封面 / 稳重 |
| P10 | 粗黑手写张力型 | 粗黑体 + 毛笔金句 | 商业发布 / 年轻化 |
| P11 | 酒红大刊压字型 | 醇厚酒红暖调大刊 | 婚礼 / 盛典 |
| P12 | 酒红新中式竖排型 | 酒红暖调 + 竖排标题 | 婚礼 / 晚宴 |
| P13 | 时尚大刊压字型 | 经典黑金杂志压字 | 盛典 / 品牌 |

## 快速开始

### 方式一：打开纯前端 Web 海报工坊（推荐，零依赖）

```bash
cd web
python3 -m http.server 8899
# 浏览器打开 http://localhost:8899
```

### 方式二：命令行一键匹配与出图

```bash
pip install -r pipeline/requirements.txt
playwright install chromium

python3 pipeline/run.py your_photo.jpg \
  --shot half --expression calm --scene brand \
  --name "彩龙" --role "省级媒体主持人 · 商业主持" \
  --event "2026 品牌盛典" --outdir output/
```

## 字体与许可

- 免费商用字体：`Noto Sans SC`（思源黑体）、`Noto Serif SC`（思源宋体）、`Ma Shan Zheng`（马善政楷书），均为 SIL OFL 开源许可；离线时自动回退系统字体。
- 本仓库代码与抽象版式骨架采用 MIT 许可开源。
