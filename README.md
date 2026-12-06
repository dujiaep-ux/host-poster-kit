# host-poster-kit

主持人海报版式库 —— 可填空模板 + 照片特征匹配 + 文字自动填充。

**核心思路**：不做「AI 从零画海报」（中文字不可控），而是把好设计的版式抽象成可填空骨架，识别你照片的景别/表情/姿态，匹配最合适的 3 套版式，自动填文案出图。

> 仓库里只存放**抽象版式骨架**（归一化坐标 + 字体/配色 role + 标签 + 空位），不存放任何海报原图。原图仅用于本地学习，不进公开仓库。

## 目录结构

```
host-poster-kit/
├── README.md
├── templates/
│   ├── schema.json              # 模板 JSON 字段规范
│   ├── P01_type_hero.json/.html # 6 个 MVP 模板
│   └── ...
├── pipeline/
│   ├── analyze.py               # 照片 → 标签（MediaPipe，可手动指定）
│   ├── match.py                 # 标签 → Top3 模板
│   ├── fill.py                  # 文案填充（LLM 接口 + 手动兜底）
│   ├── render.py                # HTML → PNG（Playwright）
│   └── requirements.txt
├── runtime/
│   ├── slot_rules.md            # 文案填充规则（口语化、不堆排比）
│   └── palette.json             # 配色 role 词典
└── examples/
    └── README.md
```

## 6 个 MVP 模板

| ID | 名称 | 适配景别 | 适配表情/场景 |
|---|---|---|---|
| P01 | 大字压图型 | 特写/半身 | 大笑 · 综艺/年会 |
| P02 | 主体英雄型 | 半身/全身 | 沉稳微笑 · 盛典/发布 |
| P03 | 分栏编辑型 | 半身 | 专注柔和 · 访谈/专题 |
| P04 | 中轴仪式型 | 全身/半身 | 端庄微笑 · 婚礼/盛典 |
| P05 | 极简留白型 | 特写/侧脸 | 沉静 · 品牌/高级感 |
| P06 | 斜切动感型 | 全身动作 | 张开双臂 · 商业/发布会 |

## 快速开始

```bash
cd host-poster-kit
pip install -r pipeline/requirements.txt
playwright install chromium
```

**第 1 步：识别照片**

```bash
python pipeline/analyze.py your_photo.jpg --out tags.json
```

没有装 MediaPipe 也能用 —— 手动指定：

```bash
python pipeline/analyze.py your_photo.jpg --shot half --expression smile --scene gala --out tags.json
```

**第 2 步：匹配模板**

```bash
python pipeline/match.py tags.json --top 3
```

**第 3 步：填文案 + 出图**

```bash
python pipeline/fill.py tags.json --name "彩龙" --role "商业主持 · 婚礼主持" --event "2026 品牌盛典" --out slots.json
python pipeline/render.py slots.json your_photo.jpg --outdir output/
```

一键跑全流程（推荐）：

```bash
python pipeline/run.py your_photo.jpg --shot half --expression smile --scene gala \
  --name "彩龙" --role "商业主持 · 婚礼主持" --event "2026 品牌盛典" --outdir output/
```

输出 `output/` 下 3 张 PNG，挑一张发给客户。

## 标签词典

| 维度 | 取值 |
|---|---|
| shot（景别） | `closeup` / `half` / `full` |
| expression（表情） | `smile` / `laugh` / `calm` / `focused` |
| pose（姿态） | `open_arms` / `stand` / `seated` |
| scene（场景） | `variety` / `gala` / `interview` / `wedding` / `brand` / `launch` |

## 字体

模板使用免费商用字体：`Noto Sans SC`（思源黑体）、`Noto Serif SC`（思源宋体），SIL OFL 许可。
未安装时按系统 fallback 渲染（PingFang SC / Songti SC），不影响版式。

## 阶段路线

- **阶段 1（当前）**：6 个精标模板，手动标签兜底，跑通全流程
- **阶段 2**：RAP 式半自动反渲染，扩容到 30-50 个模板
- **阶段 3**：封装成技能，发图即出海报

## 版权声明

本仓库代码采用 MIT 许可。模板中的版式坐标为原创抽象骨架，不复制任何具体海报作品。
用户自行提供的照片版权归用户所有；生成海报的商用授权由用户自行确认。
