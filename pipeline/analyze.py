#!/usr/bin/env python3
"""照片 → 风格标签。MediaPipe 可用时自动识别景别/表情/姿态；否则用命令行手动指定。

用法:
  python analyze.py photo.jpg --out tags.json                      # 自动（需 mediapipe）
  python analyze.py photo.jpg --shot half --expression smile \
      --scene gala --out tags.json                                  # 手动兜底
"""
import argparse
import json
import sys
from pathlib import Path

VALID = {
    "shot": ["closeup", "half", "full"],
    "expression": ["smile", "laugh", "calm", "focused"],
    "pose": ["open_arms", "stand", "seated"],
    "scene": ["variety", "gala", "interview", "wedding", "brand", "launch"],
}


def classify_by_mediapipe(image_path: str) -> dict:
    """用 MediaPipe Tasks 识别景别和表情。失败时返回空 dict，由手动参数兜底。"""
    try:
        import cv2
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision
    except ImportError:
        return {}

    model_root = Path(__file__).parent / "models"
    pose_model = model_root / "pose_landmarker_lite.task"
    face_model = model_root / "face_landmarker.task"
    if not (pose_model.exists() and face_model.exists()):
        print("[warn] 模型文件缺失，跳过自动识别。下载方式见 README。", file=sys.stderr)
        return {}

    img = cv2.imread(image_path)
    if img is None:
        return {}
    h, w = img.shape[:2]
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    result = {}

    # 景别：根据人体框高度占画面比例粗分
    try:
        pose = vision.PoseLandmarker.create_from_options(
            vision.PoseLandmarkerOptions(
                base_options=mp_python.BaseOptions(model_asset_path=str(pose_model)),
                running_mode=vision.RunningMode.IMAGE,
            )
        )
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        pose_res = pose.detect(mp_image)
        if pose_res.pose_landmarks:
            pts = pose_res.pose_landmarks[0]
            ys = [p.y for p in pts]
            span = max(ys) - min(ys)
            result["shot"] = "closeup" if span < 0.45 else ("half" if span < 0.80 else "full")
            # 姿态：手腕高于肩且分开较宽 → 张开双臂
            lw, rw = pts[15], pts[16]
            ls, rs = pts[11], pts[12]
            if lw.y < ls.y and rw.y < rs.y and abs(lw.x - rw.x) > 0.45:
                result["pose"] = "open_arms"
            else:
                result["pose"] = "stand"
    except Exception as e:
        print(f"[warn] 姿态识别失败: {e}", file=sys.stderr)

    # 表情：用 blendshapes 的 smile / jawOpen 权重粗分
    try:
        face = vision.FaceLandmarker.create_from_options(
            vision.FaceLandmarkerOptions(
                base_options=mp_python.BaseOptions(model_asset_path=str(face_model)),
                running_mode=vision.RunningMode.IMAGE,
                num_faces=1,
                output_face_blendshapes=True,
            )
        )
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        face_res = face.detect(mp_image)
        if face_res.face_blendshapes:
            bs = {c.category_name: c.score for c in face_res.face_blendshapes[0]}
            smile = bs.get("mouthSmileLeft", 0) + bs.get("mouthSmileRight", 0)
            jaw = bs.get("jawOpen", 0)
            if jaw > 0.35 and smile > 0.5:
                result["expression"] = "laugh"
            elif smile > 0.35:
                result["expression"] = "smile"
            else:
                result["expression"] = "calm"
    except Exception as e:
        print(f"[warn] 表情识别失败: {e}", file=sys.stderr)

    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image", help="照片路径")
    ap.add_argument("--shot", choices=VALID["shot"])
    ap.add_argument("--expression", choices=VALID["expression"])
    ap.add_argument("--pose", choices=VALID["pose"])
    ap.add_argument("--scene", choices=VALID["scene"])
    ap.add_argument("--auto", action="store_true", help="强制尝试 MediaPipe 自动识别")
    ap.add_argument("--out", default="tags.json")
    args = ap.parse_args()

    tags = classify_by_mediapipe(args.image) if args.auto else {}
    for key in VALID:
        val = getattr(args, key)
        if val:
            tags[key] = val

    tags.setdefault("shot", "half")
    tags.setdefault("expression", "smile")
    tags.setdefault("pose", "stand")
    tags.setdefault("scene", "gala")

    out = Path(args.out)
    out.write_text(json.dumps(tags, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ok] 标签已写入 {out}: {json.dumps(tags, ensure_ascii=False)}")


if __name__ == "__main__":
    main()
