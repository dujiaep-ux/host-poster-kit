#!/usr/bin/env python3
"""一键流程：照片 → 标签 → 匹配 → 文案 → 出图。

用法:
  python run.py photo.jpg --shot half --expression smile --scene gala \
      --name "彩龙" --role "商业主持 · 婚礼主持" --event "2026 品牌盛典" \
      --outdir output/
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

PIPE = Path(__file__).parent


def run(script, *args):
    cmd = [sys.executable, str(PIPE / script), *map(str, args)]
    print(f"$ {' '.join(cmd)}")
    subprocess.run(cmd, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("photo")
    ap.add_argument("--shot", choices=["closeup", "half", "full"])
    ap.add_argument("--expression", choices=["smile", "laugh", "calm", "focused"])
    ap.add_argument("--pose", choices=["open_arms", "stand", "seated"])
    ap.add_argument("--scene", choices=["variety", "gala", "interview", "wedding", "brand", "launch"])
    ap.add_argument("--auto", action="store_true", help="尝试 MediaPipe 自动识别")
    ap.add_argument("--title")
    ap.add_argument("--name")
    ap.add_argument("--role")
    ap.add_argument("--event")
    ap.add_argument("--meta")
    ap.add_argument("--top", type=int, default=3)
    ap.add_argument("--outdir", default="output")
    args = ap.parse_args()

    tmp = Path(tempfile.mkdtemp(prefix="hpk_"))
    tags_f = tmp / "tags.json"
    matches_f = tmp / "matches.json"
    slots_f = tmp / "slots.json"

    ta = [args.photo, "--out", tags_f]
    for k in ["shot", "expression", "pose", "scene"]:
        v = getattr(args, k)
        if v:
            ta += [f"--{k}", v]
    if args.auto:
        ta += ["--auto"]
    run("analyze.py", *ta)

    run("match.py", tags_f, "--top", args.top, "--out", matches_f)

    fa = [matches_f, "--out", slots_f]
    for k in ["title", "name", "role", "event", "meta"]:
        v = getattr(args, k)
        if v:
            fa += [f"--{k}", v]
    run("fill.py", *fa)

    run("render.py", slots_f, args.photo, "--outdir", args.outdir)
    print(f"\n完成。成品在 {Path(args.outdir).resolve()}")


if __name__ == "__main__":
    main()
