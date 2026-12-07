/* 海报工坊 · 纯前端渲染引擎 v2
 * 照片全程本地处理，不上传任何服务器。
 * 10 个版式 · 4 种画布尺寸 · 自定义落款水印。
 * 所有坐标用比例（0-1）与基准宽度字号，保证任意尺寸下版式成立。
 */

// ---------- 画布尺寸 ----------
const SIZES = {
  classic: { name: '经典横版', desc: '1080×720', w: 1080, h: 720 },
  wide:    { name: '宽屏封面', desc: '1920×1080', w: 1920, h: 1080 },
  xhs:     { name: '小红书',   desc: '1080×1440', w: 1080, h: 1440 },
  square:  { name: '朋友圈',   desc: '1080×1080', w: 1080, h: 1080 }
};

// 几何工具：把比例坐标换算到当前画布
function makeG(W, H) {
  const S = W / 1080;
  const mode = H >= W ? 'portrait' : 'landscape';
  return {
    W, H, S, mode,
    x: v => v * W,
    y: v => v * H,
    fs: v => v * S,
    pad: mode === 'portrait' ? 0.075 : 0.065
  };
}

// ---------- 版式定义（14 套 · 含 4 套高定简约留白版式） ----------
const LAYOUTS = {
  gallery: {
    name: '美术馆留白', desc: '画框留白 · 高定推荐', icon: 'gallery', framed: true,
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      const mx = p ? 0.10 : 0.065;
      const topY = p ? 0.055 : 0.08;
      // 顶栏展陈编号
      kicker(ctx, d.kicker, G.x(mx), G.y(topY), G.fs(p ? 15 : 13), P);
      setFont(G.fs(p ? 14 : 12), 300, SANS); ctx.fillStyle = P.gray2; ctx.textAlign = 'right';
      ctx.fillText('ARCHIVE NO. 01 / 2026', G.x(1 - mx), G.y(topY));
      ctx.textAlign = 'left';
      hairline(ctx, G.x(mx), G.y(p ? 0.078 : 0.115), G.x(1 - 2 * mx), P);

      if (p) {
        // 竖版：居中美术馆画框 + 底部双栏呼吸排版
        const fx = G.x(mx), fy = G.y(0.11), fw = G.x(1 - 2 * mx), fh = G.y(0.60);
        drawFramedPhoto(ctx, fx, fy, fw, fh, P);
        hairline(ctx, G.x(mx), G.y(0.76), G.x(1 - 2 * mx), P);
        bigName(ctx, d.name, G.x(mx), G.y(0.845), G.fs(82), P, G.x(0.46), 'left', false);
        roleLine(ctx, d.role, G.x(mx), G.y(0.892), G.fs(21), P, G.x(0.48));
        sloganLine(ctx, d.slogan, G.x(1 - mx), G.y(0.825), G.fs(24), P, G.x(0.36), 'right');
        goldRule(ctx, G.x(1 - mx), G.y(0.855), G.x(0.05), P, 'right');
        bottomMeta(ctx, d.meta, G.x(1 - mx), G.y(0.895), G.fs(15), P, G.x(0.38), 'right');
        paraText(ctx, d.para, G.x(mx), G.y(0.952), G.fs(12), P, G.x(0.78), 'left', 2);
      } else {
        // 横版：右侧画框 + 左侧纯白/暗底高级留白
        const fx = G.x(0.54), fy = G.y(0.16), fw = G.x(0.395), fh = G.y(0.74);
        drawFramedPhoto(ctx, fx, fy, fw, fh, P);
        bigName(ctx, d.name, G.x(mx), G.y(0.46), G.fs(92), P, G.x(0.42), 'left', false);
        goldRule(ctx, G.x(mx), G.y(0.525), G.x(0.055), P);
        roleLine(ctx, d.role, G.x(mx), G.y(0.595), G.fs(20), P, G.x(0.42));
        sloganLine(ctx, d.slogan, G.x(mx), G.y(0.675), G.fs(24), P, G.x(0.42));
        hairline(ctx, G.x(mx), G.y(0.83), G.x(0.42), P);
        bottomMeta(ctx, d.meta, G.x(mx), G.y(0.89), G.fs(14), P, G.x(0.42));
      }
    }
  },

  kinfolk: {
    name: 'Kinfolk跨页', desc: '极简杂志 · 呼吸感', icon: 'kinfolk', framed: true,
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      if (p) {
        // 竖版：上留白极简排版 + 下方 56% 独立画框
        kicker(ctx, d.kicker, G.x(0.5), G.y(0.075), G.fs(15), P, 'center');
        bigName(ctx, d.name, G.x(0.5), G.y(0.185), G.fs(86), P, G.x(0.78), 'center', false);
        roleLine(ctx, d.role, G.x(0.5), G.y(0.238), G.fs(20), P, G.x(0.72), 'center');
        goldRule(ctx, G.x(0.5), G.y(0.268), G.x(0.06), P, 'center');
        sloganLine(ctx, d.slogan, G.x(0.5), G.y(0.312), G.fs(24), P, G.x(0.76), 'center');
        drawFramedPhoto(ctx, G.x(0.11), G.y(0.365), G.x(0.78), G.y(0.525), P);
        bottomMeta(ctx, d.meta, G.x(0.5), G.y(0.945), G.fs(15), P, G.x(0.78), 'center');
      } else {
        // 横版：左 55% 极简大留白 + 右 40% 高定竖框人像
        kicker(ctx, d.kicker, G.x(0.07), G.y(0.11), G.fs(14), P);
        bigName(ctx, d.name, G.x(0.07), G.y(0.44), G.fs(88), P, G.x(0.44), 'left', false);
        goldRule(ctx, G.x(0.07), G.y(0.505), G.x(0.05), P);
        roleLine(ctx, d.role, G.x(0.07), G.y(0.575), G.fs(19), P, G.x(0.44));
        sloganLine(ctx, d.slogan, G.x(0.07), G.y(0.655), G.fs(23), P, G.x(0.44));
        paraText(ctx, d.para, G.x(0.07), G.y(0.81), G.fs(12.5), P, G.x(0.42), 'left', 3);
        bottomMeta(ctx, d.meta, G.x(0.07), G.y(0.915), G.fs(14), P, G.x(0.44));
        drawFramedPhoto(ctx, G.x(0.56), G.y(0.065), G.x(0.385), G.y(0.87), P);
      }
    }
  },

  swiss: {
    name: '瑞士网格', desc: '精密秩序 · 展陈感', icon: 'swiss', framed: true,
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      const mx = 0.068;
      // 顶部标题栏
      kicker(ctx, d.kicker, G.x(mx), G.y(p ? 0.065 : 0.095), G.fs(14), P);
      bigName(ctx, d.name, G.x(mx), G.y(p ? 0.145 : 0.22), G.fs(p ? 86 : 74), P, G.x(0.60), 'left', false);
      setFont(G.fs(13), 300, SANS); ctx.fillStyle = P.gray2; ctx.textAlign = 'right';
      ctx.fillText('EDITION 2026', G.x(1 - mx), G.y(p ? 0.065 : 0.095));
      ctx.fillText('SWISS GRID 01', G.x(1 - mx), G.y(p ? 0.095 : 0.145));
      ctx.textAlign = 'left';
      hairline(ctx, G.x(mx), G.y(p ? 0.18 : 0.275), G.x(1 - 2 * mx), P);

      // 中部：左侧栏信息 + 纵线 + 右侧人像画框
      const midTop = p ? 0.215 : 0.32;
      const midBot = p ? 0.885 : 0.86;
      const splitX = p ? 0.34 : 0.38;
      ctx.fillStyle = P.gray3; ctx.globalAlpha = 0.28;
      ctx.fillRect(G.x(splitX), G.y(midTop), 1, G.y(midBot - midTop));
      ctx.globalAlpha = 1;

      roleLine(ctx, d.role, G.x(mx), G.y(midTop + 0.045), G.fs(p ? 19 : 17), P, G.x(splitX - mx - 0.03));
      goldRule(ctx, G.x(mx), G.y(midBot - 0.14), G.x(0.05), P);
      sloganLine(ctx, d.slogan, G.x(mx), G.y(midBot - 0.075), G.fs(p ? 23 : 20), P, G.x(splitX - mx - 0.03));
      paraText(ctx, d.para, G.x(mx), G.y(midBot - 0.015), G.fs(11.5), P, G.x(splitX - mx - 0.03), 'left', 3);

      drawFramedPhoto(ctx, G.x(splitX + 0.035), G.y(midTop), G.x(1 - mx - splitX - 0.035), G.y(midBot - midTop), P);

      // 底部细线页脚
      hairline(ctx, G.x(mx), G.y(p ? 0.915 : 0.90), G.x(1 - 2 * mx), P);
      bottomMeta(ctx, d.meta, G.x(mx), G.y(p ? 0.955 : 0.955), G.fs(14), P, G.x(0.60));
      setFont(G.fs(12), 300, SANS); ctx.fillStyle = P.gray3; ctx.textAlign = 'right';
      ctx.fillText('MINIMAL EDITORIAL SERIES', G.x(1 - mx), G.y(p ? 0.955 : 0.955));
      ctx.textAlign = 'left';
    }
  },

  cover: {
    name: '极简大刊', desc: 'GQ/Esquire 封面', icon: 'cover',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      const mx = 0.068;
      // 顶部极细通栏刊头
      kicker(ctx, d.kicker, G.x(mx), G.y(p ? 0.058 : 0.088), G.fs(16), P);
      setFont(G.fs(14), 300, SANS); ctx.fillStyle = P.gray1; ctx.textAlign = 'right';
      ctx.fillText('PORTRAIT EDITION', G.x(1 - mx), G.y(p ? 0.058 : 0.088));
      ctx.textAlign = 'left';
      hairline(ctx, G.x(mx), G.y(p ? 0.078 : 0.122), G.x(1 - 2 * mx), P);

      // 底部双侧极简锚点（绝不遮挡人物面部）
      bigName(ctx, d.name, G.x(mx), G.y(p ? 0.875 : 0.82), G.fs(p ? 108 : 96), P, G.x(0.52));
      roleLine(ctx, d.role, G.x(mx), G.y(p ? 0.928 : 0.905), G.fs(22), P, G.x(0.52));
      goldRule(ctx, G.x(1 - mx), G.y(p ? 0.825 : 0.77), G.x(0.055), P, 'right');
      sloganLine(ctx, d.slogan, G.x(1 - mx), G.y(p ? 0.878 : 0.845), G.fs(26), P, G.x(0.40), 'right');
      bottomMeta(ctx, d.meta, G.x(1 - mx), G.y(p ? 0.928 : 0.91), G.fs(15), P, G.x(0.42), 'right');
    }
  },

  giant: {
    name: '大刊压字', desc: '时尚杂志 · 经典', icon: 'giant',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      giantText(ctx, d.giant, G.x(p ? 0.04 : 0.045), G.y(p ? 0.50 : 0.60), G.fs(p ? 200 : 186), {
        weight: 900, color: P.giant, track: -0.04, min: G.fs(120), maxW: G.x(0.92)
      });
      kicker(ctx, d.kicker, G.x(p ? 0.075 : 0.065), G.y(p ? 0.075 : 0.12), G.fs(18), P);
      bigName(ctx, d.name, G.x(p ? 0.08 : 0.069), G.y(p ? 0.40 : 0.50), G.fs(p ? 118 : 104), P, G.x(0.82));
      roleLine(ctx, d.role, G.x(p ? 0.08 : 0.07), G.y(p ? 0.468 : 0.578), G.fs(24), P, G.x(0.76));
      goldRule(ctx, G.x(p ? 0.08 : 0.07), G.y(p ? 0.498 : 0.628), G.x(0.08), P);
      sloganLine(ctx, d.slogan, G.x(p ? 0.08 : 0.07), G.y(p ? 0.558 : 0.694), G.fs(30), P, G.x(0.78));
      bottomMeta(ctx, d.meta, G.x(p ? 0.08 : 0.07), G.y(p ? 0.945 : 0.93), G.fs(18), P, G.x(0.60));
      paraText(ctx, d.para, G.x(0.95), G.y(p ? 0.90 : 0.93), G.fs(14), P, G.x(0.30), 'right');
    }
  },

  minimal: {
    name: '极简留白', desc: '克制高级 · 品牌', icon: 'minimal', light: true,
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      kicker(ctx, d.kicker, G.x(p ? 0.08 : 0.056), G.y(p ? 0.10 : 0.083), G.fs(16), P);
      bigName(ctx, d.name, G.x(p ? 0.08 : 0.052), G.y(p ? 0.40 : 0.347), G.fs(p ? 118 : 96), P, G.x(0.84));
      goldRule(ctx, G.x(p ? 0.08 : 0.056), G.y(p ? 0.45 : 0.489), G.x(0.067), P);
      roleLine(ctx, d.role, G.x(p ? 0.08 : 0.056), G.y(p ? 0.50 : 0.528), G.fs(22), P, G.x(0.62));
      sloganLine(ctx, d.slogan, G.x(p ? 0.08 : 0.056), G.y(p ? 0.57 : 0.597), G.fs(26), P, G.x(0.62));
      bottomMeta(ctx, d.meta, G.x(p ? 0.08 : 0.056), G.y(p ? 0.945 : 0.93), G.fs(16), P, G.x(0.56));
      paraText(ctx, d.para, G.x(0.94), G.y(p ? 0.90 : 0.93), G.fs(13), P, G.x(0.30), 'right');
    }
  },

  ceremony: {
    name: '中轴仪式', desc: '端庄对称 · 婚礼', icon: 'ceremony',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      kicker(ctx, d.kicker, G.x(0.5), G.y(p ? 0.10 : 0.092), G.fs(17), P, 'center');
      bigName(ctx, d.name, G.x(0.5), G.y(p ? 0.42 : 0.458), G.fs(p ? 122 : 104), P, G.x(0.80), 'center');
      goldRule(ctx, G.x(0.5), G.y(p ? 0.475 : 0.55), G.x(0.08), P, 'center');
      roleLine(ctx, d.role, G.x(0.5), G.y(p ? 0.525 : 0.594), G.fs(23), P, G.x(0.72), 'center');
      sloganLine(ctx, d.slogan, G.x(0.5), G.y(p ? 0.595 : 0.675), G.fs(30), P, G.x(0.72), 'center');
      bottomMeta(ctx, d.meta, G.x(0.5), G.y(p ? 0.94 : 0.93), G.fs(17), P, G.x(0.76), 'center');
      paraText(ctx, d.para, G.x(0.5), G.y(p ? 0.885 : 0.86), G.fs(13), P, G.x(0.72), 'center');
    }
  },

  split: {
    name: '左右分栏', desc: '信息分层 · 商务', icon: 'split',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      if (p) {
        goldRule(ctx, G.x(0.08), G.y(0.50), G.x(0.84), P);
      } else {
        ctx.fillStyle = P.accent; ctx.globalAlpha = 0.5;
        ctx.fillRect(G.x(0.50), G.y(0.10), G.fs(1.5), G.y(0.80));
        ctx.globalAlpha = 1;
      }
      kicker(ctx, d.kicker, G.x(p ? 0.08 : 0.06), G.y(p ? 0.09 : 0.12), G.fs(16), P);
      bigName(ctx, d.name, G.x(p ? 0.08 : 0.06), G.y(p ? 0.39 : 0.52), G.fs(p ? 112 : 104), P, G.x(0.40));
      goldRule(ctx, G.x(p ? 0.08 : 0.06), G.y(p ? 0.44 : 0.60), G.x(0.09), P);
      sloganLine(ctx, d.slogan, G.x(p ? 0.08 : 0.06), G.y(p ? 0.50 : 0.68), G.fs(24), P, G.x(0.38));
      const rx = p ? 0.08 : 0.56;
      roleLine(ctx, d.role, G.x(rx), G.y(p ? 0.60 : 0.34), G.fs(22), P, G.x(0.38));
      bottomMeta(ctx, d.meta, G.x(rx), G.y(p ? 0.68 : 0.44), G.fs(16), P, G.x(0.38));
      paraText(ctx, d.para, G.x(rx), G.y(p ? 0.75 : 0.55), G.fs(14), P, G.x(0.36), 'left');
    }
  },

  diagonal: {
    name: '斜切能量', desc: '动感斜切 · 活力', icon: 'diagonal',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      ctx.save();
      ctx.fillStyle = P.accent; ctx.globalAlpha = 0.13;
      ctx.beginPath();
      ctx.moveTo(G.x(p ? 0.20 : 0.42), 0);
      ctx.lineTo(G.W, 0);
      ctx.lineTo(G.W, G.H);
      ctx.lineTo(G.x(p ? -0.10 : 0.10), G.H);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      kicker(ctx, d.kicker, G.x(0.08), G.y(p ? 0.09 : 0.14), G.fs(17), P);
      bigName(ctx, d.name, G.x(0.08), G.y(p ? 0.40 : 0.46), G.fs(p ? 118 : 104), P, G.x(0.78));
      roleLine(ctx, d.role, G.x(0.08), G.y(p ? 0.47 : 0.56), G.fs(24), P, G.x(0.72));
      goldRule(ctx, G.x(0.08), G.y(p ? 0.50 : 0.62), G.x(0.09), P);
      sloganLine(ctx, d.slogan, G.x(0.08), G.y(p ? 0.57 : 0.69), G.fs(29), P, G.x(0.74));
      bottomMeta(ctx, d.meta, G.x(0.08), G.y(p ? 0.945 : 0.93), G.fs(17), P, G.x(0.60));
      paraText(ctx, d.para, G.x(0.94), G.y(p ? 0.90 : 0.93), G.fs(13), P, G.x(0.30), 'right');
    }
  },

  vertical: {
    name: '竖排中文', desc: '新中式 · 东方', icon: 'vertical',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      const vx = p ? 0.74 : 0.82;
      verticalName(ctx, d.name, G.x(vx), G.y(p ? 0.16 : 0.15), G.fs(p ? 96 : 88), P, G.fs(p ? 112 : 100));
      kicker(ctx, d.kicker, G.x(p ? 0.10 : 0.09), G.y(p ? 0.10 : 0.13), G.fs(16), P);
      goldRule(ctx, G.x(p ? 0.10 : 0.09), G.y(p ? 0.18 : 0.22), G.x(0.09), P);
      roleLine(ctx, d.role, G.x(p ? 0.10 : 0.09), G.y(p ? 0.30 : 0.34), G.fs(22), P, G.x(0.50));
      sloganLine(ctx, d.slogan, G.x(p ? 0.10 : 0.09), G.y(p ? 0.38 : 0.44), G.fs(27), P, G.x(0.50));
      bottomMeta(ctx, d.meta, G.x(p ? 0.10 : 0.09), G.y(p ? 0.945 : 0.93), G.fs(16), P, G.x(0.55));
      paraText(ctx, d.para, G.x(p ? 0.10 : 0.09), G.y(p ? 0.86 : 0.82), G.fs(13), P, G.x(0.50), 'left');
    }
  },

  frame: {
    name: '边框标签', desc: '画框结构 · 精致', icon: 'frame',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      const m = 0.045;
      ctx.strokeStyle = P.accent; ctx.globalAlpha = 0.65; ctx.lineWidth = G.fs(2);
      ctx.strokeRect(G.x(m), G.y(m * 1.3), G.x(1 - 2 * m), G.y(1 - 2.6 * m));
      ctx.globalAlpha = 1;
      corner(ctx, G.x(m), G.y(m * 1.3), P, G, 1, 1);
      corner(ctx, G.x(1 - m), G.y(m * 1.3), P, G, -1, 1);
      corner(ctx, G.x(m), G.y(1 - m * 1.3), P, G, 1, -1);
      corner(ctx, G.x(1 - m), G.y(1 - m * 1.3), P, G, -1, -1);
      kicker(ctx, d.kicker, G.x(0.5), G.y(p ? 0.14 : 0.16), G.fs(16), P, 'center');
      bigName(ctx, d.name, G.x(0.5), G.y(p ? 0.45 : 0.50), G.fs(p ? 114 : 100), P, G.x(0.82), 'center');
      goldRule(ctx, G.x(0.5), G.y(p ? 0.50 : 0.57), G.x(0.08), P, 'center');
      roleLine(ctx, d.role, G.x(0.5), G.y(p ? 0.55 : 0.63), G.fs(22), P, G.x(0.76), 'center');
      sloganLine(ctx, d.slogan, G.x(0.5), G.y(p ? 0.62 : 0.71), G.fs(27), P, G.x(0.76), 'center');
      bottomMeta(ctx, d.meta, G.x(0.5), G.y(p ? 0.92 : 0.90), G.fs(16), P, G.x(0.76), 'center');
      paraText(ctx, d.para, G.x(0.5), G.y(p ? 0.87 : 0.85), G.fs(13), P, G.x(0.76), 'center');
    }
  },

  editorial: {
    name: '杂志内页', desc: '分栏排版 · 高级', icon: 'editorial',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      kicker(ctx, d.kicker, G.x(p ? 0.08 : 0.06), G.y(p ? 0.09 : 0.10), G.fs(16), P);
      bigName(ctx, d.name, G.x(p ? 0.08 : 0.06), G.y(0.33), G.fs(p ? 112 : 92), P, G.x(0.86));
      goldRule(ctx, G.x(p ? 0.08 : 0.06), G.y(p ? 0.38 : 0.40), G.x(0.86), P);
      roleLine(ctx, d.role, G.x(p ? 0.08 : 0.06), G.y(p ? 0.44 : 0.47), G.fs(22), P, G.x(0.84));
      sloganLine(ctx, d.slogan, G.x(p ? 0.08 : 0.06), G.y(p ? 0.51 : 0.55), G.fs(28), P, G.x(0.84));
      paraText(ctx, d.para, G.x(p ? 0.08 : 0.06), G.y(p ? 0.61 : 0.66), G.fs(15), P, G.x(0.56), 'left', 4);
      bottomMeta(ctx, d.meta, G.x(p ? 0.08 : 0.06), G.y(p ? 0.945 : 0.93), G.fs(16), P, G.x(0.70));
      setFont(G.fs(13), 300, SANS); ctx.fillStyle = P.gray3; ctx.textAlign = 'right';
      ctx.fillText('01 / ' + (d.name || '——'), G.x(0.94), G.y(0.10));
      ctx.textAlign = 'left';
    }
  },

  noir: {
    name: '原生黑底', desc: '整图铺底 · 极简', icon: 'noir',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      kicker(ctx, d.kicker, G.x(p ? 0.08 : 0.06), G.y(p ? 0.08 : 0.10), G.fs(16), P);
      bigName(ctx, d.name, G.x(p ? 0.08 : 0.06), G.y(p ? 0.83 : 0.78), G.fs(p ? 98 : 88), P, G.x(0.72));
      roleLine(ctx, d.role, G.x(p ? 0.08 : 0.06), G.y(p ? 0.89 : 0.85), G.fs(21), P, G.x(0.70));
      bottomMeta(ctx, d.meta, G.x(0.94), G.y(p ? 0.95 : 0.94), G.fs(15), P, G.x(0.40), 'right');
      paraText(ctx, d.para, G.x(p ? 0.08 : 0.06), G.y(p ? 0.93 : 0.92), G.fs(12), P, G.x(0.60), 'left');
    }
  },

  handwrite: {
    name: '手写粗黑', desc: '毛笔笔触 · 张力', icon: 'handwrite',
    draw(ctx, d, P, G) {
      const p = G.mode === 'portrait';
      giantText(ctx, d.giant, G.x(p ? 0.04 : 0.045), G.y(p ? 0.56 : 0.66), G.fs(p ? 185 : 170), {
        weight: 900, color: P.giant, track: -0.04, min: G.fs(115), maxW: G.x(0.92)
      });
      kicker(ctx, d.kicker, G.x(p ? 0.08 : 0.07), G.y(p ? 0.09 : 0.12), G.fs(17), P);
      handName(ctx, d.name, G.x(p ? 0.08 : 0.07), G.y(p ? 0.42 : 0.45), G.fs(p ? 130 : 120), P);
      roleLine(ctx, d.role, G.x(p ? 0.08 : 0.07), G.y(p ? 0.50 : 0.58), G.fs(23), P, G.x(0.74));
      goldRule(ctx, G.x(p ? 0.08 : 0.07), G.y(p ? 0.53 : 0.63), G.x(0.08), P);
      sloganLine(ctx, d.slogan, G.x(p ? 0.08 : 0.07), G.y(p ? 0.60 : 0.70), G.fs(28), P, G.x(0.76));
      bottomMeta(ctx, d.meta, G.x(p ? 0.08 : 0.07), G.y(p ? 0.945 : 0.93), G.fs(17), P, G.x(0.60));
      paraText(ctx, d.para, G.x(0.94), G.y(p ? 0.90 : 0.93), G.fs(13), P, G.x(0.30), 'right');
    }
  }
};

// ---------- 配色（6 套高定配色：3 深色 + 3 极简浅色/焦糖） ----------
const PALETTES = {
  alabaster: {
    name: '美术馆暖白', bg: '#F5F2EB', tint: 'linear',
    tintStops: [['rgba(245,242,235,.94)',0], ['rgba(245,242,235,.72)',0.44], ['rgba(245,242,235,.06)',1]],
    accent: '#9A7B4F', white: '#1E1C1A', gray1: '#5C554C', gray2: '#8A8276', gray3: '#9E968A',
    giant: 'rgba(30,28,26,.06)', light: true
  },
  gold: {
    name: '经典黑金', bg: '#0A0A0C', tint: 'linear',
    tintStops: [['rgba(0,0,0,.90)',0], ['rgba(0,0,0,.68)',0.44], ['rgba(0,0,0,.06)',1]],
    accent: '#C9A961', white: '#F6F3ED', gray1: '#D8D3CB', gray2: '#9A948A', gray3: '#8A8378',
    giant: 'rgba(246,243,237,.10)', light: false
  },
  slate: {
    name: '莫兰迪冷灰', bg: '#E9ECEE', tint: 'linear',
    tintStops: [['rgba(233,236,238,.94)',0], ['rgba(233,236,238,.74)',0.44], ['rgba(233,236,238,.08)',1]],
    accent: '#4E6270', white: '#1B2026', gray1: '#4D5863', gray2: '#737E88', gray3: '#8A959E',
    giant: 'rgba(27,32,38,.06)', light: true
  },
  espresso: {
    name: '深焙焦糖黑', bg: '#120E0C', tint: 'linear',
    tintStops: [['rgba(18,14,12,.92)',0], ['rgba(18,14,12,.70)',0.44], ['rgba(18,14,12,.08)',1]],
    accent: '#C89D66', white: '#F4EFEA', gray1: '#D4C8BE', gray2: '#9C8E82', gray3: '#7F7268',
    giant: 'rgba(244,239,234,.10)', light: false
  },
  cyan: {
    name: '冷萃科技蓝', bg: '#070C14', tint: 'linear',
    tintStops: [['rgba(8,16,28,.90)',0], ['rgba(8,16,28,.68)',0.44], ['rgba(8,16,28,.10)',1]],
    accent: '#7FB3D5', white: '#EEF4F8', gray1: '#B4C8D8', gray2: '#7E93A3', gray3: '#6E8290',
    giant: 'rgba(127,179,213,.11)', light: false
  },
  wine: {
    name: '醇厚酒红暖', bg: '#140B0D', tint: 'linear',
    tintStops: [['rgba(26,12,15,.90)',0], ['rgba(26,12,15,.68)',0.44], ['rgba(26,12,15,.10)',1]],
    accent: '#D89B7B', white: '#F7EFE9', gray1: '#D8C6BB', gray2: '#9A8378', gray3: '#8A786E',
    giant: 'rgba(216,155,123,.11)', light: false
  }
};

const MINIMAL_PAL = {
  name: '极简米白', bg: '#EFEBE3', tint: 'linear',
  tintStops: [['rgba(239,235,227,.95)',0], ['rgba(239,235,227,.88)',0.5], ['rgba(239,235,227,.10)',1]],
  accent: '#8C2F39', white: '#23201C', gray1: '#4A423C', gray2: '#6B645A', gray3: '#8A8378',
  giant: 'rgba(35,32,28,.08)', light: true
};

// ---------- 职业预设 ----------
const PRESETS = {
  '主持人': { name: '彩龙', role: '婚礼主持 · 商业主持', slogan: '台上一句，台下十年', kicker: 'ISSUE 01 — 2026', meta: '省级媒体主持人 · 1000+ 场', giant: 'CAILONG', para: 'A master of ceremony known for a calm presence and a voice that carries.' },
  '摄影师': { name: '你的名字', role: '商业摄影师 · 人像摄影', slogan: '用镜头，留住那一刻', kicker: 'PHOTOGRAPHER — 2026', meta: '商业摄影 · 人像 · 空间', giant: 'PHOTO', para: 'Capturing the moments that matter, with light and patience.' },
  '设计师': { name: '你的名字', role: '品牌设计师 · 视觉设计', slogan: '把复杂，变得刚刚好', kicker: 'DESIGNER — 2026', meta: '品牌视觉 · UI · 平面', giant: 'DESIGN', para: 'Turning complex ideas into simple, honest designs.' },
  '创业者': { name: '你的名字', role: '创始人 / CEO', slogan: '认真做一件事，做很久', kicker: 'FOUNDER — 2026', meta: '让好产品被更多人看见', giant: 'FOUNDER', para: 'Building something meaningful, one day at a time.' },
  '自由职业': { name: '你的名字', role: '独立工作者', slogan: '把自己的事，做到极致', kicker: 'INDEPENDENT — 2026', meta: '自由职业 · 合作欢迎', giant: 'INDEPENDENT', para: 'Doing my own work, on my own terms.' }
};

// ---------- 状态 ----------
const state = {
  layout: 'gallery',
  palette: 'alabaster',
  size: 'xhs',
  image: null,
  posX: 50,
  posY: 35,
  zoom: 100,
  photoReady: false,
  signOn: false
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
      document.fonts.load('300 100px "Noto Sans SC"'),
      document.fonts.load('400 100px "Ma Shan Zheng"')
    ]);
  } catch (e) { /* 网络失败则用系统字体 */ }
  fontsReady = true;
  render();
}
const SERIF = '"Noto Serif SC","Songti SC","SimSun",serif';
const SANS = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
const HAND = '"Ma Shan Zheng","Kaiti SC","STKaiti",cursive';

// ---------- 绘制工具 ----------
function setFont(size, weight, family) { ctx.font = `${weight} ${size}px ${family}`; }

function measureTracked(text, spacing) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + spacing;
  return w - (text.length ? spacing : 0);
}

function drawTracked(text, x, y, spacing, align) {
  const w = measureTracked(text, spacing);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.textAlign = 'left';
  for (const ch of text) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
}

function fitFont(text, start, min, family, weight, spacingFn, maxW) {
  let s = start;
  setFont(s, weight, family);
  while (measureTracked(text, spacingFn(s)) > maxW && s > min) { s -= 3; setFont(s, weight, family); }
  return s;
}

function bigName(ctx, text, x, y, size, P, maxW, align = 'left', withShadow = true) {
  if (!text) return;
  const n = [...text].length;
  const base = n <= 2 ? size : n === 3 ? size * 0.84 : n === 4 ? size * 0.70 : size * 0.54;
  const spFn = z => -z * 0.04;
  const s = fitFont(text, base, size * 0.34, SERIF, 900, spFn, maxW);
  ctx.fillStyle = P.white;
  if (withShadow && !P.light) {
    ctx.shadowColor = 'rgba(0,0,0,.50)'; ctx.shadowBlur = s * 0.20;
  }
  drawTracked(text, x, y, spFn(s), align);
  ctx.shadowBlur = 0;
}

function hairline(ctx, x, y, w, P) {
  ctx.save();
  ctx.fillStyle = P.light ? 'rgba(30,28,26,.18)' : 'rgba(246,243,237,.18)';
  ctx.fillRect(x, y, w, 1);
  ctx.restore();
}

function drawFramedPhoto(ctx, x, y, w, h, P) {
  ctx.save();
  ctx.fillStyle = P.light ? 'rgba(30,28,26,.06)' : 'rgba(255,255,255,.04)';
  ctx.fillRect(x, y, w, h);
  if (state.image && state.photoReady) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    drawCoverBox(ctx, state.image, x, y, w, h);
  }
  ctx.restore();
}

function kicker(ctx, text, x, y, size, P, align = 'left') {
  if (!text) return;
  setFont(size, 300, SANS); ctx.fillStyle = P.accent;
  drawTracked(text.toUpperCase(), x, y, size * 0.55, align);
}

function roleLine(ctx, text, x, y, size, P, maxW, align = 'left') {
  if (!text) return;
  const spFn = z => z * 0.14;
  const s = fitFont(text, size, size * 0.62, SANS, 300, spFn, maxW);
  ctx.fillStyle = P.gray1; drawTracked(text, x, y, spFn(s), align);
}

function sloganLine(ctx, text, x, y, size, P, maxW, align = 'left') {
  if (!text) return;
  const spFn = z => z * 0.12;
  const s = fitFont(text, size, size * 0.62, SERIF, 400, spFn, maxW);
  ctx.fillStyle = P.white; drawTracked(text, x, y, spFn(s), align);
}

function bottomMeta(ctx, text, x, y, size, P, maxW, align = 'left') {
  if (!text) return;
  const spFn = z => z * 0.22;
  const s = fitFont(text, size, size * 0.60, SANS, 300, spFn, maxW);
  ctx.fillStyle = P.gray2; drawTracked(text, x, y, spFn(s), align);
}

function goldRule(ctx, x, y, w, P, align = 'left') {
  const sx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.fillStyle = P.accent; ctx.fillRect(sx, y, w, Math.max(2, w * 0.004));
}

function paraText(ctx, text, x, y, size, P, maxW, align = 'left', maxLines = 4) {
  if (!text) return;
  setFont(size, 400, SERIF); ctx.fillStyle = P.gray3;
  const words = text.split(' ');
  let line = '', lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  const shown = Math.min(lines.length, maxLines);
  lines.slice(0, maxLines).forEach((ln, i) => {
    const lx = align === 'right' ? x : align === 'center' ? x - ctx.measureText(ln).width / 2 : x;
    ctx.fillText(ln, lx, y - (shown - 1 - i) * size * 1.55);
  });
}

function giantText(ctx, text, x, y, size, opt) {
  if (!text) return;
  const spFn = z => z * opt.track;
  const s = fitFont(text.toUpperCase(), size, opt.min, SERIF, opt.weight, spFn, opt.maxW);
  ctx.fillStyle = opt.color; drawTracked(text.toUpperCase(), x, y, spFn(s), 'left');
}

function verticalName(ctx, text, x, y, size, P, step) {
  if (!text) return;
  setFont(size, 900, SERIF); ctx.fillStyle = P.white;
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = size * 0.2;
  [...text].forEach((ch, i) => ctx.fillText(ch, x - size / 2, y + i * step));
  ctx.shadowBlur = 0;
}

function handName(ctx, text, x, y, size, P, maxW) {
  if (!text) return;
  let s = size;
  setFont(s, 400, HAND);
  while (ctx.measureText(text).width > (maxW || x * 9) && s > size * 0.5) { s -= 4; setFont(s, 400, HAND); }
  ctx.fillStyle = P.white; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = s * 0.2;
  ctx.fillText(text, x, y); ctx.shadowBlur = 0;
}

function corner(ctx, x, y, P, G, dx, dy) {
  const len = G.fs(16), t = Math.max(1.5, G.fs(2));
  ctx.fillStyle = P.accent;
  ctx.fillRect(dx < 0 ? x - len : x, y - t / 2, len, t);
  ctx.fillRect(x - t / 2, dy > 0 ? y : y - len, t, len);
}

function signature(ctx, text, x, y, size, P, align = 'right') {
  if (!text) return;
  ctx.save(); ctx.globalAlpha = 0.62;
  setFont(size, 300, SANS); ctx.fillStyle = P.white;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.restore(); ctx.textAlign = 'left';
}

// ---------- 背景 ----------
function drawBackground(ctx, W, H, P) {
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  // 画框留白版式不在底层满铺图片（照片独立绘制在纯净画框中，无脏渐变）
  if (LAYOUTS[state.layout] && LAYOUTS[state.layout].framed) return;
  if (state.image && state.photoReady) drawCoverBox(ctx, state.image, 0, 0, W, H);
  if (state.layout === 'cover') {
    // 大刊封面仅在顶部和底部加克制渐变，中间人像保持通透
    const gt = ctx.createLinearGradient(0, 0, 0, H * 0.24);
    gt.addColorStop(0, P.light ? 'rgba(245,242,235,.72)' : 'rgba(8,8,10,.70)');
    gt.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gt; ctx.fillRect(0, 0, W, H * 0.24);
    const gb = ctx.createLinearGradient(0, H * 0.64, 0, H);
    gb.addColorStop(0, 'rgba(0,0,0,0)');
    gb.addColorStop(1, P.light ? 'rgba(245,242,235,.88)' : 'rgba(8,8,10,.86)');
    ctx.fillStyle = gb; ctx.fillRect(0, H * 0.64, W, H * 0.36);
    return;
  }
  const g = ctx.createLinearGradient(0, 0, W, 0);
  P.tintStops.forEach(([color, pos]) => g.addColorStop(pos, color));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function drawCoverBox(ctx, img, dx, dy, W, H) {
  const ir = img.width / img.height, cr = W / H;
  let sw, sh;
  if (ir > cr) { sh = img.height; sw = sh * cr; }
  else { sw = img.width; sh = sw / cr; }
  const zoom = state.zoom / 100;
  sw /= zoom; sh /= zoom;
  const sx = (img.width - sw) * (state.posX / 100);
  const sy = (img.height - sh) * (state.posY / 100);
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, W, H);
}

// ---------- 数据 ----------
function collectData() {
  const ids = ['name','role','slogan','kicker','meta','giant','para'];
  const d = {};
  ids.forEach(k => { d[k] = document.getElementById('f_' + k).value.trim(); });
  return d;
}

function effectivePalette() {
  return state.layout === 'minimal' ? MINIMAL_PAL : PALETTES[state.palette];
}

// ---------- 主渲染 ----------
function render() {
  const size = SIZES[state.size];
  const W = size.w, H = size.h;
  canvas.width = W; canvas.height = H;
  document.getElementById('sizeLabel').textContent = `${W} × ${H}`;
  const G = makeG(W, H);
  const P = effectivePalette();
  drawBackground(ctx, W, H, P);
  LAYOUTS[state.layout].draw(ctx, collectData(), P, G);
  if (state.signOn) {
    const s = document.getElementById('f_sign').value.trim();
    signature(ctx, s, G.x(0.94), G.y(G.mode === 'portrait' ? 0.985 : 0.975), G.fs(14), P);
  }
}

// ---------- 界面初始化 ----------
const ICONS = {
  gallery: '<i class="li-bar" style="left:9px;top:7px;right:9px;height:22px;opacity:.55"></i><i class="li-bar" style="left:9px;bottom:6px;width:14px;height:3px"></i><i class="li-bar" style="right:9px;bottom:6px;width:10px;height:2px"></i>',
  kinfolk: '<i class="li-bar" style="right:6px;top:6px;width:16px;height:32px;opacity:.6"></i><i class="li-bar" style="left:6px;top:16px;width:12px;height:4px"></i><i class="li-bar" style="left:6px;top:24px;width:9px;height:2px"></i>',
  swiss: '<i class="li-bar" style="left:6px;top:7px;right:6px;height:3px"></i><i class="li-bar" style="left:16px;top:14px;width:1px;height:22px"></i><i class="li-bar" style="right:6px;top:14px;width:16px;height:22px;opacity:.55"></i>',
  cover: '<i class="li-bar" style="left:6px;top:6px;right:6px;height:2px"></i><i class="li-bar" style="left:6px;bottom:7px;width:14px;height:5px"></i><i class="li-bar" style="right:6px;bottom:8px;width:10px;height:2px"></i>',
  giant: '<i class="li-bar" style="left:6px;bottom:7px;width:24px;height:5px"></i><i class="li-bar" style="left:6px;top:8px;width:10px;height:2px"></i>',
  minimal: '<i class="li-bar" style="right:6px;top:6px;width:15px;height:30px"></i><i class="li-bar" style="left:6px;top:12px;width:12px;height:3px"></i>',
  ceremony: '<i class="li-bar" style="left:50%;transform:translateX(-50%);top:6px;width:20px;height:3px"></i><i class="li-bar" style="left:50%;transform:translateX(-50%);top:16px;width:26px;height:6px"></i>',
  split: '<i class="li-bar" style="left:50%;top:6px;width:2px;height:32px"></i><i class="li-bar" style="left:6px;top:14px;width:14px;height:4px"></i>',
  diagonal: '<i class="li-bar" style="left:8px;bottom:8px;width:26px;height:5px;transform:rotate(-12deg)"></i>',
  vertical: '<i class="li-bar" style="right:8px;top:6px;width:5px;height:30px"></i><i class="li-bar" style="left:7px;top:14px;width:12px;height:3px"></i>',
  frame: '<i class="li-frame"></i>',
  editorial: '<i class="li-bar" style="left:6px;top:7px;width:26px;height:4px"></i><i class="li-bar" style="left:6px;top:16px;width:26px;height:1px"></i><i class="li-bar" style="left:6px;top:21px;width:18px;height:2px"></i>',
  noir: '<i class="li-bar" style="left:6px;bottom:8px;width:18px;height:3px"></i><i class="li-bar" style="right:6px;top:8px;width:8px;height:2px"></i>',
  handwrite: '<i class="li-bar" style="left:6px;bottom:7px;width:26px;height:6px;transform:rotate(-6deg)"></i>'
};

function buildLayoutGrid() {
  const grid = document.getElementById('layoutGrid');
  grid.innerHTML = Object.entries(LAYOUTS).map(([k, v]) => `
    <div class="layout-card ${k === state.layout ? 'active' : ''}" data-layout="${k}">
      <div class="layout-icon">${ICONS[v.icon] || ''}</div>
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

function buildSizeGrid() {
  const grid = document.getElementById('sizeGrid');
  grid.innerHTML = Object.entries(SIZES).map(([k, v]) => `
    <div class="size-card ${k === state.size ? 'active' : ''}" data-size="${k}">
      <div class="size-name">${v.name}</div>
      <div class="size-desc">${v.desc}</div>
    </div>`).join('');
  grid.querySelectorAll('.size-card').forEach(el => {
    el.onclick = () => {
      state.size = el.dataset.size;
      grid.querySelectorAll('.size-card').forEach(x => x.classList.toggle('active', x === el));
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
      Object.keys(p).forEach(k => {
        const target = document.getElementById('f_' + k);
        if (target) target.value = p[k];
      });
      render();
    };
  });
}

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
  document.getElementById('posY').oninput = e => { state.posY = +e.target.value; render(); };
  document.getElementById('zoom').oninput = e => { state.zoom = +e.target.value; render(); };
  document.getElementById('removePhoto').onclick = () => {
    state.image = null; state.photoReady = false;
    tools.hidden = true;
    document.getElementById('statusText').textContent = '已移除照片，显示纯色底';
    render();
  };
}

function initDownload() {
  document.getElementById('downloadBtn').onclick = () => {
    const name = document.getElementById('f_name').value.trim() || '海报';
    const size = SIZES[state.size];
    const off = document.createElement('canvas');
    off.width = size.w * 2; off.height = size.h * 2;
    const octx = off.getContext('2d');
    octx.scale(2, 2);
    const P = effectivePalette();
    const G = makeG(size.w, size.h);
    drawBackground(octx, size.w, size.h, P);
    LAYOUTS[state.layout].draw(octx, collectData(), P, G);
    if (state.signOn) {
      const s = document.getElementById('f_sign').value.trim();
      signature(octx, s, G.x(0.94), G.y(G.mode === 'portrait' ? 0.985 : 0.975), G.fs(14), P);
    }
    off.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${name}_海报_${size.w}x${size.h}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };
}

function init() {
  buildLayoutGrid();
  buildSizeGrid();
  buildPaletteGrid();
  buildPresets();
  initUpload();
  initDownload();

  ['f_name','f_role','f_slogan','f_kicker','f_meta','f_giant','f_para','f_sign'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
  });
  document.getElementById('signToggle').onchange = e => {
    state.signOn = e.target.checked;
    document.getElementById('f_sign').disabled = !state.signOn;
    render();
  };
  document.getElementById('resetBtn').onclick = () => {
    Object.entries(PRESETS['主持人']).forEach(([k, v]) => {
      const el = document.getElementById('f_' + k);
      if (el) el.value = v;
    });
    document.getElementById('f_sign').value = '';
    document.getElementById('f_sign').disabled = true;
    document.getElementById('signToggle').checked = false;
    state.layout = 'gallery'; state.palette = 'alabaster'; state.size = 'xhs'; state.posX = 50; state.posY = 35; state.zoom = 100; state.signOn = false;
    document.getElementById('posX').value = 50;
    document.getElementById('posY').value = 35;
    document.getElementById('zoom').value = 100;
    document.querySelectorAll('.layout-card').forEach(x => x.classList.toggle('active', x.dataset.layout === 'gallery'));
    document.querySelectorAll('.pal-card').forEach(x => x.classList.toggle('active', x.dataset.pal === 'alabaster'));
    document.querySelectorAll('.size-card').forEach(x => x.classList.toggle('active', x.dataset.size === 'xhs'));
    render();
  };

  loadFonts();
  render();
}
init();
