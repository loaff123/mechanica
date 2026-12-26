# Mechanica · Curve workshop

[Open the verified demo](https://loaff123.github.io/mechanica/)

Drag the orange crank. The default pen bracket strikes the fixed pin at about 62°. Click **Full turn** to increase the local pen offset by 5 mm. Turn on **Error**, compare the paths, then sketch a loop with **Draw path**. A browser Worker searches for a new mechanism. Download a dimensioned SVG or JSON and load it back with **Open SVG / JSON**. Arrow keys step and space plays. A collision is highlighted during playback. Scrubbing through it shows the mathematical continuation.

## Rebuild

Install Node 24.24.0, Python 3.12 and GNU coreutils on Linux. No package downloads. Commands run at repository root. The first command is the quick analytic, geometry, search, negative and export test. The second runs the full deterministic trial suite and builds the static bundle. The third resumes completed shards after interruption. The fourth rebuilds only the viewer from measured results. Optional browser checks use the Qt 5 and Slicer image layout in tests/qt.sh.

```bash
node tests/check.cjs
bash tests/reproduce.sh
bash tests/reproduce.sh --resume
python3 build.py
bash tests/reproduce.sh --browser
```

Open dist/mechanica/index.html directly or unpack dist/mechanica-pages.zip. Default measurements come from the offline study. Changes and searches run on the current device. Read [the protocol and pilot failure](PROTOCOL.md), [measurements](experiments/reference.json) and [rights](NOTICE.txt).

```mermaid
flowchart TD
  I[Loop or closed SVG path] --> A[Arc resampling]
  A --> S[Equal budget search]
  S --> C[Circle intersection]
  C --> R[Phase and similarity fit]
  R --> V[Independent trigonometric audit]
  V --> D[Playback and dimensions]
  V --> T[Tolerance trials]
  D --> I
```

## Interpretation

For ground endpoints A and D, the crank end is B. C is the signed circle intersection. P is a fixed local point on BC with coordinates u along the link and v normal to it. All lengths are millimeters. The search fixes ground at 100 mm. Peak and RMS are divided by target diagonal after registration. Loss includes RMS, 0.24 times peak, size, low transmission and clearance penalties. Planar trajectories are displayed in the mechanism coordinate system using the inverse registration of the target. Layer view exaggerates spacing. Hand input requires endpoints within 4% of the bounding diagonal for snapping. Accepted SVG outlines contain one absolute M, explicit L commands and Z, without transforms, scripts or external resources. M1 SVG metadata allows exact reimport of our exports.

Independent checks use the cosine rule and determinant distances, 1,440 angles and extra subdivisions around minimum gap, transmission, error peak and first detected defect. Success means a sampled clean turn with RMS at most 2.5% and peak at most 7.5%. Equal-budget random and population searches each passed 59 of 60 reachable trials and zero of 15 challenging trials. Reachable mean RMS fell from 0.788% to 0.537%. Both missed target index 16 once, at seeds 103 and 41 respectively. No success-rate gain. This finite search says nothing about impossibility. Results and failures are in experiments/results.json after running. The digest excludes wall times. The initial design collided in all 200 perturbations, the alternative passed all 200. A discrete screen can miss contacts. These are digital geometric designs only. Assembly, materials and safety are unverified.

## 中文

拖动橙色曲柄。默认笔架在约 62° 碰到固定销。点击“可转整圈”，笔尖局部偏移从 88 改为 93 毫米。打开误差热区，手绘闭合曲线即可在后台搜索。方向键步进，空格播放。碰撞后仍可拖动查看数学延续。支持导出与重载带尺寸的 SVG 和 JSON。手绘端点距离不超过包围盒对角线的 4% 才吸合。外部 SVG 只接受单条绝对 M、逐条 L 和 Z 的路径。

Linux 安装 Node 24.24.0、Python 3.12 和 GNU coreutils。无需安装项目包。在仓库根目录运行快速测试、完整验证、断点续跑、仅重建展示包或可选浏览器测试。

```bash
node tests/check.cjs
bash tests/reproduce.sh
bash tests/reproduce.sh --resume
python3 build.py
bash tests/reproduce.sh --browser
```

直接打开 dist/mechanica/index.html。静态包位于 dist/mechanica-pages.zip。浏览器测试依赖 tests/qt.sh 所列云端 Qt 与 Slicer。两种搜索各有 1,200 次候选评估。20 个可达目标各三颗种子，两种方法均通过 59/60，五个困难目标均为 0/15。平均误差降低，成功率未提高。有限搜索失败无法证明无解。每个展示件检查至少 1,440 个角度并做 200 组尺寸扰动。仅限数字几何，离散检查存在间隙，实物装配、强度和安全性未经验证。
