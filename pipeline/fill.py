#!/usr/bin/env python3
"""文案填充：把用户给的信息填进模板 slot。

优先级：命令行显式传入 > slots.json 里已有 > 默认值。
文案规则见 runtime/slot_rules.md。

用法:
  python fill.py matches.json --name "彩龙" --role "商业主持 · 婚礼主持" \
      --event "2026 品牌盛典" --meta "10年经验 · 1000+场" --out slots.json
"""
import argparse
import json
from pathlib import Path

DEFAULTS = {
    "TITLE": "掌控全场",
    "NAME": "主持人",
    "ROLE": "商业主持 · 婚礼主持",
    "EVENT": "2026 年度盛典",
    "META": "详情咨询 · 欢迎邀约",
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("matches", help="matches.json 路径")
    ap.add_argument("--title")
    ap.add_argument("--name")
    ap.add_argument("--role")
    ap.add_argument("--event")
    ap.add_argument("--meta")
    ap.add_argument("--out", default="slots.json")
    args = ap.parse_args()

    matches = json.loads(Path(args.matches).read_text(encoding="utf-8"))
    slots = dict(DEFAULTS)
    for key in DEFAULTS:
        val = getattr(args, key.lower())
        if val:
            slots[key] = val

    payload = {
        "tags": matches["tags"],
        "matches": matches["matches"],
        "slots": slots,
    }
    out = Path(args.out)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ok] 文案已写入 {out}: {json.dumps(slots, ensure_ascii=False)}")


if __name__ == "__main__":
    main()
