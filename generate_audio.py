#!/usr/bin/env python3
"""
Generate strict first-principles physics & ODE narration via edge-tts,
keeping explicit qB/m throughout (never pre-defining omega_c or presupposing circular motion),
and tagging all subtitle formulas inside $...$ for inline MathJax SVG rendering.
"""
import asyncio
import json
import os
import re
import subprocess
import sys

try:
    import edge_tts
except ImportError:
    print("ERROR: edge_tts is required", file=sys.stderr)
    sys.exit(1)

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(HERE, "build", "tts_cache")
os.makedirs(CACHE_DIR, exist_ok=True)

VOICE = "zh-CN-YunyangNeural"
RATE = "-1%"
PITCH = "-2Hz"

# Each beat: (id, scene, lead_pad_s, tail_pad_s, tts_text, sub_lines_with_$math$, formula_key, cues)
BEATS_SPEC = [
    # ---------------- S01: CRT Power-On & Overview ----------------
    (
        "s01_01", "S01", 1.1, 0.35,
        "别再硬背圆周、摆线和等效重力场了。在示波器电子束眼里，它们其实是同一个微分方程解出来的运动形式。",
        ["别再硬背圆周、摆线与等效重力场——", "它们其实由同一个微分方程 $m\\frac{dv}{dt}=iqBv+F_{\\mathrm{const}}$ 解出。"],
        "eq_s01_master",
        [{"offset": -0.9, "type": "ignite"}, {"offset": 0.1, "type": "beam", "dur": 2.2}]
    ),
    (
        "s01_02", "S01", 0.25, 0.55,
        "今天不预设任何轨迹结论，我们只从牛顿第二定律出发，一步步把方程解出来，让轨迹自己长在屏幕上。",
        ["今天不预设任何轨迹结论，只从牛顿第二定律出发，", "先解方程，再反推出运动形式、线性无关与叠加原理。"],
        "eq_s01_master",
        [{"offset": 0.4, "type": "glyph"}, {"offset": 3.8, "type": "morph"}]
    ),

    # ---------------- S02: Single Magnetic Field (Instantaneous Force -> ODE, NO Circle Assumed!) ----------------
    (
        "s02_01", "S02", 0.35, 0.35,
        "先看最单纯的向里匀强磁场。此时我们还不知道粒子会走成什么形状，只知道此刻速度为 v，洛伦兹力永远垂直于速度。",
        ["向里匀强磁场 $\\mathbf{B}$ 中，暂且不猜粒子会走成什么形状，", "只看瞬时受力：洛伦兹力 $\\mathbf{F}_B=q(\\mathbf{v}\\times\\mathbf{B})$ 垂直于 $\\mathbf{v}$。"],
        "eq_s02_newton",
        [{"offset": 0.0, "type": "run"}, {"offset": 1.2, "type": "blip"}]
    ),
    (
        "s02_02", "S02", 0.25, 0.35,
        "把牛顿第二定律老老实实写进直角坐标系：x 方向的加速度取决于负的 q B 乘以 v y，y 方向取决于正的 q B 乘以 v x。",
        ["按牛顿第二定律列出分量微分方程：", "$m\\frac{dv_x}{dt}=-qBv_y$，$m\\frac{dv_y}{dt}=+qBv_x$。"],
        "eq_s02_coupled",
        [{"offset": 0.8, "type": "glyph"}, {"offset": 3.2, "type": "tick"}]
    ),
    (
        "s02_03", "S02", 0.25, 0.40,
        "对其中一式再求导消元，立刻得到实数二阶微分方程：v x 的二阶导数加上 q B 比 m 的平方乘 v x 等于零。",
        ["两式求导消元，得二阶微分方程：", "$\\frac{d^2 v_x}{dt^2}+\\left(\\frac{qB}{m}\\right)^2 v_x=0$。"],
        "eq_s02_second_order",
        [{"offset": 1.2, "type": "tick"}, {"offset": 4.2, "type": "blip"}]
    ),
    (
        "s02_04", "S02", 0.25, 0.45,
        "如果把平面速度合并成复数 v 等于 v x 加 i v y，逆时针旋转 90 度的叉乘正好化为乘以 i，方程就浓缩成一句：m 乘以 d v 比 d t 等于 i q B v。",
        ["合为复速度 $v=v_x+iv_y$，旋转 $90^\\circ$ 即乘以 $i$：", "方程浓缩为一阶复方程 $m\\frac{dv}{dt}=iqBv$。"],
        "eq_s02_complex",
        [{"offset": 1.5, "type": "bell_low"}, {"offset": 5.5, "type": "blip"}]
    ),

    # ---------------- S03: Solve ODE First (explicit qB/m) -> Deduce Circle! ----------------
    (
        "s03_01", "S03", 0.40, 0.35,
        "在猜测轨迹之前，我们先专注求解这个微分方程。代数方程解的是未知数，而微分方程解的是满足导数关系的未知函数。",
        ["猜轨迹之前先解方程：代数方程求“未知数”，", "而微分方程求的是满足导数关系的“未知函数”。"],
        "eq_s02_second_order",
        [{"offset": 0.0, "type": "cut"}, {"offset": 2.4, "type": "glyph"}]
    ),
    (
        "s03_02", "S03", 0.25, 0.35,
        "先看实数路线：v x 连求两次导数，要等于负的 q B 比 m 的平方乘以它自己。回忆高中求导公式，谁连求两次导能变回负的自己？",
        ["路线一：什么函数对 $t$ 连求两次导数，", "恰好变回 $-\\left(\\frac{qB}{m}\\right)^2$ 乘以它自己？"],
        "eq_s03_guess_cos",
        [{"offset": 2.2, "type": "tick"}]
    ),
    (
        "s03_03", "S03", 0.25, 0.40,
        "正是余弦和正弦函数！自变量只要带上 q B 比 m 乘 t，求一次导吐出一个 q B 比 m，求两次导正好吐出负的 q B 比 m 的平方。",
        ["正是 $\\cos\\!\\left(\\frac{qB}{m}t\\right)$ 与 $\\sin\\!\\left(\\frac{qB}{m}t\\right)$！", "每次求导提出 $\\frac{qB}{m}$，连求两次导变出负号。"],
        "eq_s03_guess_sin",
        [{"offset": 1.4, "type": "bell_mid"}, {"offset": 4.2, "type": "bell_hi"}]
    ),
    (
        "s03_04", "S03", 0.25, 0.40,
        "再看复数一阶方程：用高二就会的分离变量法，把 v 移到左边，d t 移到右边，两边同时求原函数，立刻解出速度函数 C 乘 e 的 i q B 比 m 乘 t 次方。",
        ["路线二（分离变量）：$\\frac{dv}{v}=i\\frac{qB}{m}dt$，", "两边积分得速度函数 $v(t)=C\\,e^{i\\frac{qB}{m}t}$。"],
        "eq_s03_int",
        [{"offset": 1.0, "type": "tick"}, {"offset": 4.8, "type": "blip"}]
    ),
    (
        "s03_05", "S03", 0.25, 0.50,
        "现在对速度积分得到位置 z t：它是一个固定圆心加上模长恒为 m v 0 比 q B 的旋转向量。至此我们才严格证明：粒子必然做匀速圆周运动！",
        ["再对速度积分得位置 $z(t)=z_c+\\frac{mC}{iqB}e^{i\\frac{qB}{m}t}$，", "模长恒为 $R=\\frac{mv_0}{qB}$——这才严格推出匀速圆周运动！"],
        "eq_s03_pos",
        [{"offset": 1.2, "type": "bell_chord"}]
    ),

    # ---------------- S04: What is Linear Independence? ----------------
    (
        "s04_01", "S04", 0.40, 0.35,
        "刚才解出余弦和正弦都是有效函数解，那为什么老师说它们“线性无关”？先看左边这组二维平面向量。",
        ["$\\cos\\!\\left(\\frac{qB}{m}t\\right)$ 和 $\\sin\\!\\left(\\frac{qB}{m}t\\right)$ 都是解，什么叫“线性无关”？", "先看左屏的二维平面向量对比。"],
        "eq_s04_indep_def",
        [{"offset": 0.0, "type": "cut"}, {"offset": 3.0, "type": "tick"}]
    ),
    (
        "s04_02", "S04", 0.25, 0.35,
        "如果两个向量共线，其中一个只是另一个的伸缩倍数，它们就叫线性相关——无论你怎么数乘相加，永远被困在一条直线上。",
        ["共线向量只是彼此的伸缩倍数（线性相关），", "怎么数乘相加都走不出一条直线的牢笼。"],
        "eq_s04_indep_def",
        [{"offset": 2.4, "type": "blip"}]
    ),
    (
        "s04_03", "S04", 0.25, 0.40,
        "只有不共线的两个向量，彼此谁也代替不了谁，才能撑开整个二维平面。回到右边的函数波形，逻辑完全一样！",
        ["不共线的两个向量彼此独立（线性无关），", "才能作为坐标轴撑开整个二维空间。"],
        "eq_s04_eval_t0",
        [{"offset": 1.8, "type": "bell_mid"}]
    ),
    (
        "s04_04", "S04", 0.25, 0.50,
        "看琥珀游标锁住的两个时刻：t 等于 0 时余弦为 1、正弦为 0，逼出 k 1 必须为 0；半个半周期时正弦为 1、余弦为 0，逼出 k 2 必须为 0。谁也凑不出谁，这就是线性无关。",
        ["$t=0$ 得 $(1,0)\\Rightarrow k_1=0$；$t=\\frac{\\pi m}{2qB}$ 得 $(0,1)\\Rightarrow k_2=0$。", "正余弦互不为常数倍，是解空间里两根正交坐标轴。"],
        "eq_s04_eval_tpi",
        [{"offset": 1.2, "type": "cursor"}, {"offset": 4.2, "type": "cursor"}]
    ),

    # ---------------- S05: How & Why Independent Solutions Superpose ----------------
    (
        "s05_01", "S05", 0.40, 0.35,
        "那线性无关的解“怎么叠加”，又“为什么要叠加”？先看怎么叠加：因为求导算符是线性的，分别乘上常数 C1、C2 再相加，代回方程结果依然为零。",
        ["怎么叠加？线性算符满足 $L(C_1 y_1+C_2 y_2)=C_1 L(y_1)+C_2 L(y_2)=0$，", "线性组合依然精确满足原微分方程。"],
        "eq_s05_super_lin",
        [{"offset": 0.0, "type": "cut"}, {"offset": 3.5, "type": "bell_mid"}]
    ),
    (
        "s05_02", "S05", 0.25, 0.40,
        "对比反例：只要方程里出现 y 平方这类非线性项，叠加就会冒出交叉项 2 C1 C2 y1 y2 破坏等式。只有线性方程才拥有自由叠加的通行证。",
        ["反例警示：非线性项 $y^2$ 会冒出 $2C_1 C_2 y_1 y_2 \\neq 0$，", "叠加当场失效——线性结构才允许自由叠加。"],
        "eq_s05_nonlinear",
        [{"offset": 1.0, "type": "blip_warn"}]
    ),
    (
        "s05_03", "S05", 0.25, 0.35,
        "而“为什么要叠加”？看右边示波器的两个旋钮 C1 与 C2。如果只保留一个解、把 C2 锁死为零，无论你怎么拧 C1，都够不着任意方向的初速度箭头。",
        ["为什么要叠加？若锁死 $C_2=0$ 只留一个解，", "怎么调也命中不了任意二维初速度 $(v_{x0},v_{y0})$。"],
        "eq_s05_general_ic",
        [{"offset": 2.2, "type": "detent"}, {"offset": 3.8, "type": "detent"}]
    ),
    (
        "s05_04", "S05", 0.25, 0.50,
        "只有把两个线性无关的解叠加起来，双旋钮提供的两个独立自由度，才足以唯一锁死平面上所有可能的初速度。",
        ["必须叠加两个线性无关解：$C_1,C_2$ 双自由度", "才能唯一覆盖平面内任意初速度，这就是通解的威力。"],
        "eq_s05_general_ic",
        [{"offset": 0.8, "type": "detent"}, {"offset": 2.2, "type": "bell_chord"}]
    ),

    # ---------------- S06: Add E-Field (Solve First -> Discover Drift v_p = E/B & Cycloid) ----------------
    (
        "s06_01", "S06", 0.40, 0.35,
        "现在拧入竖直向下的匀强电场 E，同样先不猜轨迹！直接写下牛顿第二定律复方程：m d v 比 d t 等于 i q B v 减 i q E，右边长出了非齐次常数项。",
        ["加入竖直向下匀强电场 $\\mathbf{E}$，先不猜轨迹，直接列方程：", "$m\\frac{dv}{dt}=iqBv-iqE$（右端出现恒定非齐次项）。"],
        "eq_s06_inhom",
        [{"offset": 0.0, "type": "cut"}, {"offset": 1.8, "type": "sweep_up"}]
    ),
    (
        "s06_02", "S06", 0.25, 0.40,
        "怎么解它？先找一个导数为零的常数特解 v p，代进方程一算，v p 等于 E 比 B——物理意义正好是洛伦兹力抵消电场力的直线平衡速度，这就是高中配速法的真正来历。",
        ["先令 $\\frac{dv_p}{dt}=0$ 解出常数特解 $v_p=\\frac{E}{B}$，", "这正是“洛伦兹力平衡电场力”的配速物理本质！"],
        "eq_s06_particular",
        [{"offset": 2.5, "type": "cursor"}, {"offset": 5.5, "type": "bell_mid"}]
    ),
    (
        "s06_03", "S06", 0.25, 0.45,
        "再令相对速度 u 等于 v 减 v p，非齐次常数恰好相减抵消，u 的方程完全退回单磁场圆周形式。把特解与齐次通解叠加并积分，才推导出“匀速漂移加圆周”的轨迹。",
        ["令 $u=v-v_p$ 消去驱动项，叠加上特解得 $v(t)=\\frac{E}{B}+\\left(v_0-\\frac{E}{B}\\right)e^{i\\frac{qB}{m}t}$，", "对时间积分后，才真正推出匀速漂移叠加圆周。"],
        "eq_s06_shift",
        [{"offset": 2.2, "type": "tick"}, {"offset": 6.0, "type": "bell_chord"}]
    ),

    # ---------------- S07: Deduce 3 Regimes + STOP + Knob Zoom Verification ----------------
    (
        "s07_01", "S07", 0.35, 0.35,
        "代入不同初速度 v 0，通解立刻长出三种完全不同的几何图形：初速度等于 E 比 B 时走直线，静止释放画出尖点摆线，反向释放画出打结余摆线。",
        ["通解自动分化出三种几何轨迹：平衡直线 ($v_0=\\frac{E}{B}$)、", "尖点摆线 ($v_0=0$) 与打结余摆线。"],
        "eq_s06_shift",
        [{"offset": 1.4, "type": "blip"}, {"offset": 4.2, "type": "blip"}]
    ),
    (
        "s07_02", "S07", 0.25, 0.65,
        "触发 STOP 继电器定格波谷，旋钮放大示波器网格！",
        ["触发 STOP 继电器定格波谷，旋钮放大验证解！"],
        "eq_s07_peaks",
        [{"offset": 0.3, "type": "stop"}, {"offset": 1.4, "type": "dive"}]
    ),
    (
        "s07_03", "S07", 0.30, 0.50,
        "琥珀游标实测波谷深度恰好等于 2 m E 比 q B 平方，最值速率正好等于 2 E 比 B——完全不用死记，全由同一个通解一算到底。",
        ["琥珀游标实测 $|y_{\\max}|=2R=\\frac{2mE}{qB^2}$，", "最值速率 $|v|_{\\max}=2v_p=\\frac{2E}{B}$，与微分方程通解丝毫不差。"],
        "eq_s07_peaks",
        [{"offset": 0.4, "type": "cursor"}, {"offset": 3.8, "type": "cursor"}]
    ),

    # ---------------- S08: Gravity + E-Field -> Equivalent Field & Grid Rotation ----------------
    (
        "s08_01", "S08", 0.45, 0.35,
        "最后加入重力场 m g！设水平电场力 3 份、竖直重力 4 份，先把它们老实写进微分方程，两个恒力矢量在方程右端合并为同一个等效恒力 F eq 等于 5 份。",
        ["再加入重力 $m\\mathbf{g}$（如 $qE:mg=3:4$），先写总方程：", "$m\\frac{dv}{dt}=iqBv+qE-img$，常数项合为等效恒力 $\\mathbf{F}_{\\mathrm{eq}}$。"],
        "eq_s08_feq",
        [{"offset": 0.0, "type": "cut"}, {"offset": 2.8, "type": "bell_mid"}]
    ),
    (
        "s08_02", "S08", 0.30, 0.40,
        "注意关键一步：把整片示波器坐标网格顺滑旋转 36 点 9 度去对齐 F eq。旋转坐标系下，微分方程的长相和刚才单电场时一模一样！",
        ["将示波器刻度网格旋转 $36.9^\\circ$ 对齐 $\\mathbf{F}_{\\mathrm{eq}}$：", "新坐标系方程与刚才完全同构：$m\\frac{dv'}{dt}=iqBv'-iF_{\\mathrm{eq}}$。"],
        "eq_s08_rotated",
        [{"offset": 1.8, "type": "rotate_sweep"}]
    ),
    (
        "s08_03", "S08", 0.25, 0.50,
        "既然方程完全同构，解也就完全同构！不需要背任何新结论，直接推出粒子沿垂直于等效场的斜向漂移，画出斜摆线并立即读出最大偏距。",
        ["方程同构则解同构：直接推出斜向特解 $v_p=\\frac{F_{\\mathrm{eq}}}{qB}$，", "斜摆线最大偏距即为 $d_{\\max}=\\frac{2mF_{\\mathrm{eq}}}{q^2 B^2}$。"],
        "eq_s08_rotated",
        [{"offset": 2.4, "type": "cursor"}, {"offset": 5.2, "type": "bell_chord"}]
    ),

    # ---------------- S09: Unified Finale ----------------
    (
        "s09_01", "S09", 0.40, 0.45,
        "拉远镜头同屏回看：圆周、正摆线、斜摆线，全都是先解线性微分方程再对时间积分的自然产物。",
        ["镜头拉远：单磁场圆周、电磁摆线与等效场斜摆线，", "全由通解 $v(t)=v_p+(v_0-v_p)e^{i\\frac{qB}{m}t}$ 唯一推出。"],
        "eq_s09_master",
        [{"offset": 0.0, "type": "pull"}, {"offset": 3.5, "type": "infinity"}]
    ),
    (
        "s09_02", "S09", 0.25, 0.45,
        "握住牛顿方程、线性无关与叠加原理，所有高中复合场运动，都在这一条电子束里自然现身。",
        ["由方程推运动，而非凭空背轨迹——", "理解线性无关与特解叠加，复合场便彻底透明。"],
        "eq_s09_master",
        []
    ),

    # ---------------- S10: High-School Gaokao Written Rubric for "配速法" ----------------
    (
        "s10_01", "S10", 0.45, 0.35,
        "最后落在高考答题卡上：不能写复微分方程，怎么把刚才的严格推导翻译成阅卷老师给满分的“配速法”规范步骤？第一步，先合成等效恒力 F eq 等于 q E 加 m g，写清大小与方向。",
        ["考场落地：把微积分特解翻译成“配速法”满分书面四步！", "一、合恒力：列 $\\mathbf{F}_{\\mathrm{eq}}=q\\mathbf{E}+m\\mathbf{g}$（纯电场 $F_{\\mathrm{eq}}=qE$），写明大小与方向。"],
        "eq_s10_step1",
        [{"offset": 0.0, "type": "cut"}, {"offset": 2.8, "type": "tick"}]
    ),
    (
        "s10_02", "S10", 0.25, 0.35,
        "第二步，分解初速度：把 v 0 拆成 v 1 加 v 2；若粒子由静止释放，写明“引入等大反向的虚拟速度 v 1 与负 v 1”。列受力平衡式 q v 1 B 等于 F eq，解得 v 1，说明分运动一做匀速直线运动。",
        ["二、配平衡：设 $\\mathbf{v}_0=\\mathbf{v}_1+\\mathbf{v}_2$（静止释放写“引入等大反向 $\\mathbf{v}_1,-\\mathbf{v}_1$”），", "列 $qv_1B=F_{\\mathrm{eq}}\\Rightarrow v_1=\\frac{F_{\\mathrm{eq}}}{qB}$，注明“分运动一做匀速直线运动”。"],
        "eq_s10_step2",
        [{"offset": 2.4, "type": "cursor"}, {"offset": 6.2, "type": "bell_mid"}]
    ),
    (
        "s10_03", "S10", 0.25, 0.35,
        "第三步，算圆周：由 v 2 等于 v 0 减 v 1 定出剩余速度的大小和方向，列洛伦兹力充当向心力 q v 2 B 等于 m v 2 平方比 R，算出半径 R 等于 m v 2 比 q B 与周期，注明分运动二做匀速圆周运动。",
        ["三、算圆周：求出剩余速度 $\\mathbf{v}_2=\\mathbf{v}_0-\\mathbf{v}_1$，列 $qv_2B=m\\frac{v_2^2}{R}$，", "解得 $R=\\frac{mv_2}{qB}$、$T=\\frac{2\\pi m}{qB}$，注明“分运动二做匀速圆周运动”。"],
        "eq_s10_step3",
        [{"offset": 2.2, "type": "blip"}, {"offset": 6.5, "type": "bell_hi"}]
    ),
    (
        "s10_04", "S10", 0.25, 0.40,
        "第四步，叠极值：把两个分运动合起来，最大速率等于 v 1 加 v 2，最小速率等于 v 1 减 v 2 的绝对值；静止释放时沿等效场方向最大偏距 d max 等于 2 R，也就是 2 m F eq 比 q 方 B 方。",
        ["四、叠极值：合速度极值 $v_{\\max}=v_1+v_2$、$v_{\\min}=|v_1-v_2|$；", "静止释放沿等效场最大偏距 $d_{\\max}=2R=\\frac{2mF_{\\mathrm{eq}}}{q^2 B^2}$。"],
        "eq_s10_step4",
        [{"offset": 1.6, "type": "cursor"}, {"offset": 5.2, "type": "bell_chord"}]
    ),
    (
        "s10_05", "S10", 0.25, 1.45,
        "记住这十二字诀：合恒力、配平衡、算圆周、叠极值——背后装的正是特解与线性无关通解的严密灵魂。",
        ["考场口诀：合恒力 → 配平衡 → 算圆周 → 叠极值；", "简练步骤的背后，正是线性微分方程叠加原理的完整逻辑。"],
        "eq_s10_step4",
        [{"offset": 5.2, "type": "poweroff"}]
    ),
]


def tex_to_plain_srt(s: str) -> str:
    """Convert $...$ TeX spans into readable UTF-8 for external .srt sidecar players."""
    def conv(m):
        t = m.group(1)
        t = re.sub(r"\\frac\{([^{}]+)\}\{([^{}]+)\}", r"(\1)/(\2)", t)
        t = t.replace("\\left(", "(").replace("\\right)", ")")
        t = t.replace("\\!", "").replace("\\,", " ")
        t = t.replace("\\mathbf{", "").replace("\\mathrm{", "")
        t = t.replace("\\times", "×").replace("\\Rightarrow", "⇒").replace("\\neq", "≠")
        t = t.replace("\\pi", "π").replace("^\\circ", "°")
        t = t.replace("\\cos", "cos").replace("\\sin", "sin")
        t = t.replace("{", "").replace("}", "")
        return t.strip()
    return re.sub(r"\$([^$]+)\$", conv, s).replace("`", "")


async def synth_one(bid, text):
    mp3_path = os.path.join(CACHE_DIR, f"{bid}.mp3")
    wav_path = os.path.join(CACHE_DIR, f"{bid}.wav")
    if not os.path.exists(wav_path) or os.path.getsize(wav_path) < 2000:
        if not os.path.exists(mp3_path) or os.path.getsize(mp3_path) < 1000:
            comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
            await comm.save(mp3_path)
        subprocess.run([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", mp3_path,
            "-af", "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,apad=pad_dur=0.04",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", wav_path
        ], check=True)
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav_path
    ]).decode().strip()
    return float(probe), wav_path


async def main():
    beats = []
    srt_lines = []
    cur_t = 0.0
    srt_idx = 1

    for bid, scene, lead, tail, tts_text, sub_lines, fkey, cues in BEATS_SPEC:
        dur_vo, wav_path = await synth_one(bid, tts_text)
        start = round(cur_t, 3)
        vo_start = round(cur_t + lead, 3)
        vo_end = round(vo_start + dur_vo, 3)
        end = round(vo_end + tail, 3)
        cur_t = end

        ev_list = []
        for c in cues:
            ev_t = round(max(0.0, vo_start + c["offset"]), 3)
            item = {"t": ev_t, "type": c["type"]}
            if "dur" in c:
                item["d"] = c["dur"]
            ev_list.append(item)

        beats.append({
            "id": bid,
            "scene": scene,
            "start": start,
            "end": end,
            "voice_start": vo_start,
            "voice_end": vo_end,
            "voice_dur": round(dur_vo, 3),
            "wav": os.path.relpath(wav_path, HERE),
            "subtitles": sub_lines,
            "formula_key": fkey,
            "cues": ev_list,
        })

        def fmt_srt(t):
            h = int(t // 3600)
            m = int((t % 3600) // 60)
            s = int(t % 60)
            ms = int(round((t - int(t)) * 1000))
            if ms >= 1000:
                ms -= 1000
                s += 1
            return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

        plain_subs = [tex_to_plain_srt(ln) for ln in sub_lines]
        srt_lines.append(f"{srt_idx}\n{fmt_srt(vo_start)} --> {fmt_srt(vo_end)}\n" + "\n".join(plain_subs) + "\n")
        srt_idx += 1

    total_dur = round(cur_t, 3)
    poweroff_t = round(total_dur - 0.95, 3)

    scenes = {}
    for b in beats:
        sc = b["scene"]
        if sc not in scenes:
            scenes[sc] = {"start": b["start"], "end": b["end"]}
        else:
            scenes[sc]["end"] = b["end"]

    data = {
        "title": "从第一性原理出发：复合场粒子运动的微分方程推导",
        "width": 1920,
        "height": 1080,
        "fps": 30,
        "duration": total_dur,
        "poweroff": [poweroff_t, round(poweroff_t + 0.72, 3)],
        "bpm": 96,
        "scenes": scenes,
        "beats": beats,
    }

    with open(os.path.join(HERE, "beats.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(os.path.join(HERE, "beats_data.js"), "w", encoding="utf-8") as f:
        f.write("window.__BEATS_DATA__ = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")

    with open(os.path.join(HERE, "composite_field.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Synthesized {len(beats)} beats, total duration = {total_dur:.2f}s, scenes = {list(scenes.keys())}")


if __name__ == "__main__":
    asyncio.run(main())
