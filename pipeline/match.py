#!/usr/bin/env python3
"""标签 → Top N 匹配模板。

打分规则：
  1. 硬过滤：shot 不匹配直接排除；其他维度不匹配不排除但扣分
  2. 软排序：命中标签越多分越高，命中高权重维度（scene/shot）额外加权
  3. 分数相同按模板 id 稳定排序

用法: python match.py tags.json --top 3
"""
import argparse
import json
from pathlib import Path

TEMPLATE_DIR = Path(__file__).parent.parent / "templates"
WEIGHTS = {"scene": 3.0, "shot": 2.5, "expression": 2.0, "pose": 1.5}


def score_template(tags: dict, tpl: dict) -> float:
    tpl_tags = set(tpl["tags"])
    query = set()
    for dim, val in tags.items():
        if val in tpl_tags:
            query.add(val)

    # 景别硬约束：模板明确声明了景别标签却都不命中 → 排除
    shot_values = {"closeup", "half", "full"}
    if tpl_tags & shot_values and tags.get("shot") not in tpl_tags:
        return -1.0

    score = 0.0
    for dim, weight in WEIGHTS.items():
        val = tags.get(dim)
        if val and val in tpl_tags:
            score += weight
    return score


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tags", help="tags.json 路径")
    ap.add_argument("--top", type=int, default=3)
    ap.add_argument("--out", default="matches.json")
    args = ap.parse_args()

    tags = json.loads(Path(args.tags).read_text(encoding="utf-8"))
    results = []
    for f in sorted(TEMPLATE_DIR.glob("P*.json")):
        tpl = json.loads(f.read_text(encoding="utf-8"))
        s = score_template(tags, tpl)
        if s >= 0:
            results.append({"id": tpl["id"], "name": tpl["name"], "score": round(s, 2), "file": str(f)})

    results.sort(key=lambda r: (-r["score"], r["id"]))
    top = results[: args.top]
    out = Path(args.out)
    out.write_text(json.dumps({"tags": tags, "matches": top}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ok] Top {len(top)} 模板:")
    for i, r in enumerate(top, 1):
        print(f"  {i}. {r['id']} {r['name']}  score={r['score']}")


if __name__ == "__main__":
    main()
