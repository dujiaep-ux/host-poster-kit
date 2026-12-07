---
name: host-poster-kit
description: "High-end minimalist portrait poster & editorial layout skill library. Combines magazine-grade composition, whitespace typography, local portrait analysis, template matching, and an interactive zero-upload Web Studio (14 layouts × 6 palettes × 4 canvas sizes)."
---

# host-poster-kit · 高级感人物海报设计技能库

本技能库将顶级时尚大刊（GQ / Esquire / Kinfolk / Monocle / Wallpaper\*）与美术馆展陈的版式语法、留白比例与光影美学抽象为可复用骨架，帮助主持人、摄影师、设计师与个人品牌一键产出高级简约的人物海报。

## 核心工作流（两阶段法）

### 阶段一：无文字精修大片（Portrait First）
1. **人脸零改动铁律**：严禁改变五官比例、骨相、眼镜样式与神态，保证 100% 还原真人辨识度。
2. **构图比例与留白预留**：
   - 竖版封面采用 `3:4`（1800×2400）或 `2:3`（1080×1620），人物眼睛落在上三分之一黄金分割线，顶部/侧边预留 25%–45% 呼吸留白区。
   - 横版跨页采用 `3:2`（2400×1600），人物稳居右侧 1/3，左侧预留 55%–60% 纯净负空间。
3. **光影与细节升级**：
   - 伦勃朗侧逆光塑形 + 细微轮廓光（Rim Light）分离发丝与肩线；
   - 去除背景杂物（如廉价椅背、杂乱光斑）；
   - 压制高光过曝，赋予中画幅微反差、哑光暗部（Matte Black）与细腻胶片颗粒。

### 阶段二：高级简约留白海报排版（Typography & Whitespace）
1. **匹配版式**：运行 `pipeline/run.py` 或打开 `web/index.html`，按照片景别与留白方向匹配最优模板：
   - **美术馆留白画框（P14 / Gallery）**：暖白宣纸底 `#F5F2EB` + 14% 四周留白 + 0.5px 极细线框 + 展陈编号，照片不叠脏渐变，最高级克制。
   - **Kinfolk 留白跨页（P15 / Kinfolk）**：左侧 58% 纯净负空间 + 右侧 42% 人物画框，极细衬线与呼吸行距。
   - **瑞士网格展陈（P16 / Swiss Grid）**：12 栏精密细线网格 + 模块化元信息角标，建筑感与秩序感拉满。
   - **大刊极简封面（P17 / Editorial Cover）**：满出血大片 + 顶部宽字距刊头 + 左下克制锚点，绝不压脸。
2. **排版铁律**：
   - **字重极端对比**：主标题 `900 Black` + 辅助信息 `300 Light`，字号比 `3.5x–6x`。
   - **字距反向控制**：大字紧缩（`-4%`），小标签大幅拉开（`+40% ~ +60%`）。
   - **避让人脸**：文字仅落在留白区或画面四边，绝不遮挡眼睛与五官。

## 快速命令

```bash
# 1. 启动本地 Web 海报工坊（14 套版式 · 6 套高定配色 · 2x 高清导出）
cd web && python3 -m http.server 8899

# 2. 命令行一键生成 Top 3 匹配海报
python3 pipeline/run.py photo.jpg \
  --shot half --expression calm --scene brand \
  --name "彩龙" --role "省级媒体主持人 · 商业主持" \
  --event "2026 品牌盛典" --outdir output/
```

## 参考规范文件
- 排版与视觉美学指南：`runtime/aesthetics_guide.md`
- 字体与构图实操规范：`runtime/typography_rules.md`
- 文案填充规则：`runtime/slot_rules.md`
- 高定配色词典：`runtime/palette.json`
- 模板元数据规范：`templates/schema.json`
