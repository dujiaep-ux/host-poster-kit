/* 海报工坊 · 纯前端渲染引擎
 * 照片全程本地处理，不上传任何服务器。
 * 用 Canvas 2D 绘制，字体走 Google Fonts（失败自动回退系统字体）。
 */

// ---------- 版式定义 ----------
// 坐标基于 1080x720 画布。文字宽度会自动测量并缩字号防溢出。
const LAYOUTS = {
  giant: {
    name: '大刊压字', desc: '时尚杂志 · 主推', canvas: [1080, 720],
    icon: 'giant',
    draw(ctx, d, P) {
      giantText(ctx, d.giant, {
        x: -300, y: 430, size: 224, weight: 900, color: P.giant,
        spacing: -14, maxFont: 224, minFont: 150, maxWidth: 1150
      });
      kicker(ctx, d.kicker, 70, 88, P, 18);
      bigName(ctx, d.name, 74, 372, P, 108);
      roleLine(ctx, d.role, 76, 416, P, 25, 760, 6);
      goldRule(ctx, 76, 452, 88, P);
      sloganLine(ctx, d.slogan, 76, 500, P, 31, 780, 4);
      bottomMeta(ctx, d.meta, 76, 668, P, 18, 620);
      rightPara(ctx, d.para, 1028, 672, P, 14, 300);
    }
  },
  minimal: {
    name: '极简留白', desc: '克制高级 · 品牌', canvas: [1080, 720],
    icon: 'minimal',
    draw(ctx, d, P) {
      // 浅底专用配色覆盖
      kicker(ctx, d.kicker, 60, 60, P, 16);
      bigName(ctx, d.name, 56, 250, P, 96);
      goldRule(ctx, 60, 352, 72, P);
      roleLine(ctx, d.role, 60, 380, P, 22, 620, 4);
      sloganLine(ctx, d.slogan, 60, 430, P, 26, 620, 3);
      bottomMeta(ctx, d.meta, 60, 668, P, 16, 560);
      rightPara(ctx, d.para, 1020, 668, P, 13, 300);
    }
  },
  ceremony: {
    name: '中轴仪式', desc: '端庄对称 · 婚礼', canvas: [1080, 720],
    icon: 'ceremony',
    draw(ctx, d, P) {
      kicker(ctx, d.kicker, 540, 66, P, 17, 'center');
      bigName(ctx, d.name, 540, 330, P, 104, 'center');
      goldRule(ctx, 540, 396, 80, P, 'center');
      roleLine(ctx, d.role, 540, 428, P, 23, 700, 6, 'center');
      sloganLine(ctx, d.slogan, 540, 486, P, 30, 700, 4, 'center');
      bottomMeta(ctx, d.meta, 540, 668, P, 17, 760, 'center');
    }
  }
};

// ---------- 配色定义 ----------
const PALETTES = {
  gold: {
    name: '经典黑金', bg: '#0A0A0C',
    tint: 'linear',
    tintStops: [['rgba(0,0,0,.92)',0], ['rgba(0,0,0,.74)',0.44], ['rgba(0,0,0,.06)',1]],
    accent: '#C9A961', white: '#F6F3ED', gray1: '#D8D3CB', gray2: '#9A948A', gray3: '#8A8378',
    giant: 'rgba(246,243,237,.13)', light: false
  },
  cyan: {
    name: '冷萃科技蓝', bg: '#070C14',
    tint: 'linear',
    tintStops: [['rgba(8,16,28,.92)',0], ['rgba(8,16,28,.74)',0.44], ['rgba(8,16,28,.12)',1]],
    accent: '#7FB3D5', white: '#EEF4F8', gray1: '#B4C8D8', gray2: '#7E93A3', gray3: '#6E8290',
    giant: 'rgba(127,179,213,.14)', light: false
  },
  wine: {
    name: '醇厚酒红暖', bg: '#140B0D',
    tint: 'linear',
    tintStops: [['rgba(26,12,15,.92)',0], ['rgba(26,12,15,.74)',0.44], ['rgba(26,12,15,.12)',1]],
    accent: '#D89B7B', white: '#F7EFE9', gray1: '#D8C6BB', gray2: '#9A8378', gray3: '#8A786E',
    giant: 'rgba(216,155,123,.14)', light: false
  }
};

// 极简留白版：用浅色配色覆盖
const MINIMAL_PAL = {
  name: '极简米白', bg: '#EFEBE3',
  tint: 'linear',
  tintStops: [['rgba(239,235,227,.95)',0], ['rgba(239,235,227,.88)',0.5], ['rgba(239,235,227,.1)',1]],
  accent: '#8C2F39', white: '#23201C', gray1: '#4A423C', gray2: '#6B645A', gray3: '#8A8378',
  giant: 'rgba(35,32,28,.08)', light: true
};

// ---------- 职业预设 ----------
const PRESETS = {
  '主持人': { name:'彩龙', role:'婚礼主持 · 商业主持', slogan:'台上一句，台下十年', kicker:'ISSUE 01 — 2026', meta:'省级媒体主持人 · 1000+ 场', giant:'CAILONG', para:'A master of ceremony known for a calm presence and a voice that carries.' },
  '摄影师': { name:'你的名字', role:'商业摄影师 · 人像摄影', slogan:'用镜头，留住那一刻', kicker:'PHOTOGRAPHER — 2026', meta:'商业摄影 · 人像 · 空间', giant:'PHOTO', para:'Capturing the moments that matter, with light and patience.' },
  '设计师': { name:'你的名字', role:'品牌设计师 · 视觉设计', slogan:'把复杂，变得刚刚好', kicker:'DESIGNER — 2026', meta:'品牌视觉 · UI · 平面', giant:'DESIGN', para:'Turning complex ideas into simple, honest designs.' },
  '创业者': { name:'你的名字', role:'创始人 / CEO', slogan:'认真做一件事，做很久', kicker:'FOUNDER — 2026', meta:'让好产品被更多人看见', giant:'FOUNDER', para:'Building something meaningful, one day at a time.' },
  '自由职业': { name:'你的名字', role:'独立工作者', slogan:'把自己的事，做到极致', kicker:'INDEPENDENT — 2026', meta:'自由职业 · 合作欢迎', giant:'INDEPENDENT', para:'Doing my own work, on my own terms.' }
};

// ---------- 状态 ----------
const state = {
  layout: 'giant',
  palette: 'gold',
  image: null,
  posX: 50,
  zoom: 100,
  photoReady: false
};

const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');
let fontsReady = false;

// ---------- 字体 ----------
async function loadFonts() {
  try {
    await Promise.all([
      document.fonts.load('900 100px "Noto Serif SC"'),
      document.fonts.load('400 100px "Noto Serif SC"'),
      document.fonts.load('300 100px "Noto Sans SC"')
    ]);
  } catch (e) { /* 网络失败则用系统字体 */ }
  fontsReady = true;
  render();
}
const SERIF = '"Noto Serif SC","Songti SC","SimSun",serif';
const SANS  = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';

// ---------- 绘制工具 ----------
function setFont(size, weight, family) {
  ctx.font = `${weight} ${size}px ${family}`;
}

// 测量带字距的文本宽度
function measureTracked(text, spacing) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + spacing;
  return w - (text.length ? spacing : 0);
}

// 绘制带字距的文本（支持左/中/右对齐）
function drawTracked(text, x, y, spacing, align) {
  const w = measureTracked(text, spacing);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.textAlign = 'left';
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

// 主标题：2字用大号，3字中号，4字及以上缩小；自动防溢出
function bigName(ctx, text, x, y, P, base, align='left') {
  if (!text) return;
  const n = [...text].length;
  let size = n <= 2 ? base : n === 3 ? base * 0.82 : n === 4 ? base * 0.68 : base * 0.5;
  setFont(size, 900, SERIF);
  const maxW = 880;
  while (measureTracked(text, -4) > maxW && size > 36) {
    size -= 3; setFont(size, 900, SERIF);
  }
  ctx.fillStyle = P.white;
  ctx.shadeColor = 'rgba(0,0,0,.55)';
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 24;
  drawTracked(text, x, y, -4, align);
  ctx.shadowBlur = 0;
}

function kicker(ctx, text, x, y, P, size, align='left') {
  if (!text) return;
  setFont(size, 300, SANS);
  ctx.fillStyle = P.accent;
  drawTracked(text.toUpperCase(), x, y, 10, align);
}

function roleLine(ctx, text, x, y, P, size, maxW, spacing, align='left') {
  if (!text) return;
  let s = size;
  setFont(s, 300, SANS);
  while (measureTracked(text, spacing) > maxW && s > 16) { s -= 1; setFont(s, 300, SANS); }
  ctx.fillStyle = P.gray1;
  drawTracked(text, x, y, spacing, align);
}

function sloganLine(ctx, text, x, y, P, size, maxW, spacing, align='left') {
  if (!text) return;
  let s = size;
  setFont(s, 400, SERIF);
  while (measureTracked(text, spacing) > maxW && s > 18) { s -= 1; setFont(s, 400, SERIF); }
  ctx.fillStyle = P.white;
  drawTracked(text, x, y, spacing, align);
}

function bottomMeta(ctx, text, x, y, P, size, maxW, align='left') {
  if (!text) return;
  let s = size;
  setFont(s, 300, SANS);
  while (measureTracked(text, 4) > maxW && s > 12) { s -= 1; setFont(s, 300, SANS); }
  ctx.fillStyle = P.gray2;
  drawTracked(text, x, y, 4, align);
}

function goldRule(ctx, x, y, w, P, align='left') {
  const sx = align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = P.accent;
  ctx.fillRect(sx, y, w, 2);
}

function rightPara(ctx, text, right, y, P, size, maxW) {
  if (!text) return;
  setFont(size, 400, SERIF);
  ctx.fillStyle = P.gray3;
  ctx.textAlign = 'right';
  // 简单折行（按宽度）
  const words = text.split(' ');
  let line = '', lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, right, y - (lines.length - 1 - i) * (size * 1.6)));
  ctx.textAlign = 'left';
}

function giantText(ctx, text, opt) {
  if (!text) return;
  let s = opt.size;
  setFont(s, opt.weight, SERIF);
  while (measureTracked(text, opt.spacing) > opt.maxWidth && s > opt.minFont) {
    s -= 4; setFont(s, opt.weight, SERIF);
  }
  ctx.fillStyle = opt.color;
  drawTracked(text.toUpperCase(), opt.x, opt.y, opt.spacing, 'left');
}

// ---------- 背景 ----------
function drawBackground(ctx, W, H, P) {
  ctx.fillStyle = P.bg;
  ctx.fillRect(0, 0, W, H);
  if (state.image && state.photoReady) {
    drawCover(ctx, state.image, W, H);
  }
  // 横向渐变遮罩
  const g = ctx.createLinearGradient(0, 0, W, 0);
  P.tintStops.forEach(([color, pos]) => g.addColorStop(pos, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawCover(ctx, img, W, H) {
  const ir = img.width / img.height, cr = W / H;
  let sw, sh;
  if (ir > cr) { sh = img.height; sw = sh * cr; }
  else { sw = img.width; sh = sw / cr; }
  const zoom = state.zoom / 100;
  sw /= zoom; sh /= zoom;
  const sx = (img.width - sw) * (state.posX / 100);
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
}

// ---------- 主渲染 ----------
function render() {
  const layout = LAYOUTS[state.layout];
  const [W, H] = layout.canvas;
  canvas.width = W; canvas.height = H;
  document.getElementById('sizeLabel').textContent = `${W} × ${H}`;

  let P = PALETTES[state.palette];
  if (state.layout === 'minimal') P = MINIMAL_PAL;

  drawBackground(ctx, W, H, P);

  const d = {
    name: document.getElementById('f_name').value.trim(),
    role: document.getElementById('f_role').value.trim(),
    slogan: document.getElementById('f_slogan').value.trim(),
    kicker: document.getElementById('f_kicker').value.trim(),
    meta: document.getElementById('f_meta').value.trim(),
    giant: document.getElementById('f_giant').value.trim(),
    para: document.getElementById('f_para').value.trim()
  };
  layout.draw(ctx, d, P);
}

// ---------- 界面初始化 ----------
function buildLayoutGrid() {
  const grid = document.getElementById('layoutGrid');
  const icons = {
    giant: '<i class="li-bar" style="left:6px;bottom:7px;width:24px;height:5px"></i><i class="li-bar" style="left:6px;top:8px;width:10px;height:2px"></i><i class="li-bar" style="left:6px;bottom:18px;width:16px;height:3px"></i>',
    minimal: '<i class="li-bar" style="right:6px;top:6px;width:15px;height:30px"></i><i class="li-bar" style="left:6px;top:12px;width:12px;height:3px"></i><i class="li-bar" style="left:6px;top:22px;width:8px;height:2px"></i>',
    ceremony: '<i class="li-bar" style="left:50%;transform:translateX(-50%);top:6px;width:20px;height:3px"></i><i class="li-bar" style="left:50%;transform:translateX(-50%);top:16px;width:26px;height:6px"></i><i class="li-bar" style="left:50%;transform:translateX(-50%);bottom:7px;width:14px;height:2px"></i>'
  };
  grid.innerHTML = Object.entries(LAYOUTS).map(([k, v]) => `
    <div class="layout-card ${k === state.layout ? 'active' : ''}" data-layout="${k}">
      <div class="layout-icon">${icons[v.icon]}</div>
      <div class="layout-name">${v.name}</div>
      <div class="layout-desc">${v.desc}</div>
    </div>`).join('');
  grid.querySelectorAll('.layout-card').forEach(el => {
    el.onclick = () => {
      state.layout = el.dataset.layout;
      grid.querySelectorAll('.layout-card').forEach(x => x.classList.toggle('active', x === el));
      render();
    };
  });
}

function buildPaletteGrid() {
  const grid = document.getElementById('paletteGrid');
  grid.innerHTML = Object.entries(PALETTES).map(([k, v]) => `
    <div class="pal-card ${k === state.palette ? 'active' : ''}" data-pal="${k}">
      <div class="pal-dots">
        <i style="background:${v.bg}"></i><i style="background:${v.accent}"></i><i style="background:${v.white}"></i>
      </div>
      <div class="pal-name">${v.name}</div>
    </div>`).join('');
  grid.querySelectorAll('.pal-card').forEach(el => {
    el.onclick = () => {
      state.palette = el.dataset.pal;
      grid.querySelectorAll('.pal-card').forEach(x => x.classList.toggle('active', x === el));
      render();
    };
  });
}

function buildPresets() {
  const row = document.getElementById('presetRow');
  row.innerHTML = Object.keys(PRESETS).map(k => `<button class="preset-btn" data-preset="${k}">${k}</button>`).join('');
  row.querySelectorAll('.preset-btn').forEach(el => {
    el.onclick = () => {
      const p = PRESETS[el.dataset.preset];
      document.getElementById('f_name').value = p.name;
      document.getElementById('f_role').value = p.role;
      document.getElementById('f_slogan').value = p.slogan;
      document.getElementById('f_kicker').value = p.kicker;
      document.getElementById('f_meta').value = p.meta;
      document.getElementById('f_giant').value = p.giant;
      document.getElementById('f_para').value = p.para;
      render();
    };
  });
}

// ---------- 照片上传 ----------
function initUpload() {
  const fileInput = document.getElementById('fileInput');
  const dropzone = document.getElementById('dropzone');
  const tools = document.getElementById('photoTools');
  const thumb = document.getElementById('thumb');

  dropzone.onclick = () => fileInput.click();
  dropzone.ondragover = e => { e.preventDefault(); dropzone.style.borderColor = '#c9a961'; };
  dropzone.ondragleave = () => dropzone.style.borderColor = '';
  dropzone.ondrop = e => {
    e.preventDefault(); dropzone.style.borderColor = '';
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  };
  fileInput.onchange = () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); };

  function loadFile(file) {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        state.photoReady = true;
        thumb.style.backgroundImage = `url(${ev.target.result})`;
        tools.hidden = false;
        document.getElementById('statusText').textContent = `已加载照片 ${img.width}×${img.height} · 拖动滑块调整`;
        render();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  document.getElementById('posX').oninput = e => { state.posX = +e.target.value; render(); };
  document.getElementById('zoom').oninput = e => { state.zoom = +e.target.value; render(); };
  document.getElementById('removePhoto').onclick = () => {
    state.image = null; state.photoReady = false;
    tools.hidden = true;
    document.getElementById('statusText').textContent = '已移除照片，显示纯色底';
    render();
  };
}

// ---------- 下载 ----------
function initDownload() {
  document.getElementById('downloadBtn').onclick = () => {
    const name = document.getElementById('f_name').value.trim() || '海报';
    // 2x 高清导出
    const off = document.createElement('canvas');
    off.width = canvas.width * 2; off.height = canvas.height * 2;
    const octx = off.getContext('2d');
    octx.scale(2, 2);
    // 重绘到高清画布
    const layout = LAYOUTS[state.layout];
    let P = PALETTES[state.palette];
    if (state.layout === 'minimal') P = MINIMAL_PAL;
    drawBackground(octx, canvas.width, canvas.height, P);
    const d = {
      name: document.getElementById('f_name').value.trim(),
      role: document.getElementById('f_role').value.trim(),
      slogan: document.getElementById('f_slogan').value.trim(),
      kicker: document.getElementById('f_kicker').value.trim(),
      meta: document.getElementById('f_meta').value.trim(),
      giant: document.getElementById('f_giant').value.trim(),
      para: document.getElementById('f_para').value.trim()
    };
    layout.draw(octx, d, P);
    off.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${name}_海报.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };
}

// ---------- 启动 ----------
function init() {
  buildLayoutGrid();
  buildPaletteGrid();
  buildPresets();
  initUpload();
  initDownload();

  ['f_name','f_role','f_slogan','f_kicker','f_meta','f_giant','f_para'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
  });
  document.getElementById('resetBtn').onclick = () => {
    Object.entries(PRESETS['主持人']).forEach(([k, v]) => {
      const el = document.getElementById('f_' + k);
      if (el) el.value = v;
    });
    state.layout = 'giant'; state.palette = 'gold';
    document.querySelectorAll('.layout-card').forEach(x => x.classList.toggle('active', x.dataset.layout === 'giant'));
    document.querySelectorAll('.pal-card').forEach(x => x.classList.toggle('active', x.dataset.pal === 'gold'));
    render();
  };

  loadFonts();
  render();
}
init();
