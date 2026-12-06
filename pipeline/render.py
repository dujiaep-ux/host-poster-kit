#!/usr/bin/env python3
"""HTML 模板 + 人物照片 → PNG 海报。

用法:
  python render.py slots.json photo.jpg --outdir output/
"""
import argparse
import base64
import json
import re
from pathlib import Path

TEMPLATE_DIR = Path(__file__).parent.parent / "templates"


def img_to_data_uri(path: Path) -> str:
    ext = path.suffix.lower().lstrip(".")
    mime = {"jpg": "jpeg", "jpeg": "jpeg", "png": "png", "webp": "webp"}.get(ext, "jpeg")
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/{mime};base64,{b64}"


def fill_html(html: str, slots: dict, photo_uri: str) -> str:
    values = dict(slots)
    values["SUBJECT_IMAGE"] = photo_uri
    for key, val in values.items():
        html = html.replace("{{" + key + "}}", str(val).replace("\n", "<br>"))
    return html


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slots", help="slots.json 路径")
    ap.add_argument("photo", help="人物照片路径")
    ap.add_argument("--outdir", default="output")
    args = ap.parse_args()

    from playwright.sync_api import sync_playwright

    payload = json.loads(Path(args.slots).read_text(encoding="utf-8"))
    slots = payload["slots"]
    matches = payload["matches"]
    photo_uri = img_to_data_uri(Path(args.photo))

    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        # 优先用 playwright 自带 chromium；未安装时回退到本机 Chrome
        chrome_path = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
        try:
            browser = p.chromium.launch()
        except Exception:
            if chrome_path.exists():
                browser = p.chromium.launch(executable_path=str(chrome_path))
            else:
                raise RuntimeError("未找到浏览器内核，请运行: playwright install chromium")
        for i, m in enumerate(matches, 1):
            tpl_path = TEMPLATE_DIR / (m["id"] + ".html")
            if not tpl_path.exists():
                print(f"[warn] 跳过缺失模板 {tpl_path}")
                continue
            html = fill_html(tpl_path.read_text(encoding="utf-8"), slots, photo_uri)
            # 模板可用 <meta name="canvas" content="WxH"> 声明画布尺寸，默认竖版 1080x1620
            cw, ch = 1080, 1620
            mc = re.search(r'<meta\s+name="canvas"\s+content="(\d+)x(\d+)"', html)
            if mc:
                cw, ch = int(mc.group(1)), int(mc.group(2))
            page = browser.new_page(viewport={"width": cw, "height": ch}, device_scale_factor=1)
            page.set_content(html, wait_until="networkidle")
            outfile = outdir / f"{i}_{m['id']}.png"
            page.screenshot(path=str(outfile), full_page=True)
            page.close()
            print(f"[ok] {outfile}")
        browser.close()


if __name__ == "__main__":
    main()
