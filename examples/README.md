# 示例目录

本目录用于放测试照片（如 `dummy.jpg`）。

**注意**：
- 真实人物照片不要提交到公开仓库
- 测试用的 `dummy.jpg` 是程序生成的占位人像，无版权问题
- 正式使用时把你的照片放在本地任意路径，传给 `run.py` 即可

跑一个完整示例：

```bash
python pipeline/run.py examples/dummy.jpg \
  --shot half --expression smile --scene gala \
  --name "彩龙" --role "商业主持 · 婚礼主持" \
  --event "2026 品牌盛典" --meta "10年经验 · 1000+场"
```
