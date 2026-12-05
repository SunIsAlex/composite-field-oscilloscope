# TREATMENT — 《复合场粒子运动：从单磁场圆周到等效场与微分方程》

- **Style**: `oscilloscope-math` (示波器数学 — P31 绿荧光屏 `#010402` / `#4DFF88` + 第二测量通道琥珀金 `#FFB547` + 白热光芯 `#E6FFEC`)
- **Target Audience**: 高中生（零微积分预设亦可听懂：把微分方程“为什么这么解、什么是线性无关、为什么必须叠加”讲透，并把单磁场 → 电磁复合场 → 重力+电磁等效场统一进同一条数学主线）
- **Format**: 1920×1080 · 30 fps · 中文旁白（`zh-CN-YunyangNeural`）+ 玻璃层固定衬线字幕 & 完整 `.srt` · 总长约 300 秒

---

## 1. Three Candidate Structures & Chosen Structure

1. **Candidate A — 纯题型套路对比（传统配速法 vs 等效重力 vs 列式硬算）**
   - 直接讲三道高考压轴例题。缺点：公式变成背诵口诀，看不出“单磁场 → 电磁场 → 重力电磁场”其实只有一个方程结构，微分方程也沦为黑箱。
2. **Candidate B — 先纯数学讲完 ODE 再硬套三道物理题**
   - 前一半全讲抽象微分方程理论，后一半再讲带电粒子。缺点：物理图像与数学结构脱节，前两分钟容易流失高中生注意力。
3. **Candidate C（已选）— “一束电子束逐步叠加物理场 + 现场拆解数学黑箱”递进结构**
   - 从高二最熟悉的**单磁场匀速圆周运动**切入，先由牛顿第二定律自然长出微分方程，随即用示波器双通道现场教高中生**解出它、看懂什么是线性无关、扭动 C₁/C₂ 旋钮看懂为什么要叠加**；随后逐个往示波器世界里“拧入”**匀强电场 $\mathbf{E}$** 与**重力场 $m\mathbf{g}$**，展示同一个数学解如何先长出**摆线（配速法本质）**、再通过**整片示波器网格随等效场旋转 $\theta$ 角**完成终极降维统一。
   - **Why chosen**: 每一条物理定律立刻对应一条发光轨迹、一组可验证的实时读数与一个可操纵的数学旋钮，观众始终看见“世界在屏幕后面动，数学就是控制它的旋钮”。

---

## 2. Logline & Narrative Arc

- **Logline**: 一束P31示波器电子束从单一磁场的圆周出发，现场拆开高阶物理最底层的微分方程、线性无关与叠加原理，随后依次注入电场与重力场，用一次“旋转整个坐标系”的等效场变换，把看似千变万化的复合场轨迹全部收束进同一个精确解 $v(t) = v_p + (v_0 - v_p)e^{i\omega_c t}$。
- **Arc**:
  - **Setup (S01–S02)**: CRT 开机唤醒 → 三种轨迹伏笔合流 → 回归最单纯的向里匀强磁场 $\otimes$，建立矢量圆周运动与牛顿耦合微分方程。
  - **Deep Dive / Math Unlock (S03–S05)**: 用零门槛求导与分离变量两路拆解微分方程 → 用二维向量对照双通道正余弦曲线讲透“线性无关” → 用 $C_1, C_2$ 双旋钮交互实验讲透“为什么要线性叠加”与“非线性为何失效”。
  - **Turn (S06–S07)**: 接入匀强电场 $\mathbf{E}$，方程多出非齐次项 $\to$ 特解恰是“配速” $\mathbf{v}_p$ $\to$ 触发 **STOP 继电器 + Knob Zoom 5× 放大摆线波峰**，用琥珀测量游标验证 $y_{\max} = \frac{2mE}{qB^2}$。
  - **Climax (S08)**: 加入重力 $m\mathbf{g}$，合成斜向等效场 $\mathbf{F}_{\text{eq}} = q\mathbf{E} + m\mathbf{g}$；**整片示波器刻度网格顺滑旋转 $\theta$ 角对齐等效场**，方程结构零变化，斜摆线一次读出。
  - **Resolution (S09)**: 镜头拉远同屏对照三条轨迹与一条主公式 → 琥珀游标定格验证 → CRT 断电收束成一道白热线与中心光点，余晖渐隐。

---

## 3. Benchmark (Learn / Don't Learn)

- **Reference Works**:
  1. *3Blue1Brown — Differential Equations*（几何相图与线性叠加的视觉直觉）
  2. *Tektronix P31 / 模拟示波器 XY 李萨如实验*（纯矢量发光轨迹、双通道颜色角色分工、细格栅与量程旋钮）
- **What to learn**:
  - 所有数字（速度分量、半径、旋转角度、摆线峰值、`TIME/DIV`、`V/DIV`）必须由当前物理数值引擎实时算出，每一帧暂停皆严格成立。
  - “玻璃层 HUD 静止 + 玻璃后世界缩放/跟随/旋转”的纵深层次。
  - 重点发现全部交给第二通道（琥珀色 `#FFB547` 游标与矢量），主通道纯绿只画信号轨迹。
- **What NOT to take**:
  - 不出现实体塑料外壳、商标、装饰性仪表盘边框；不出现红蓝青紫五彩花哨霓虹；不用平涂色块代替发光电子束；不照搬任何现成 Demo 的傅里叶方波主题。

---

## 4. Shot List (9 Scenes)

| Scene | Title | Duration (approx) | Framing & Camera Move | Why shot that way |
|---|---|---|---|---|
| **S01** | CRT 开机与复合场总览 | ~16 s | 全屏黑屏光点→横线扩展→中景俯瞰三条预演轨迹→字形变形入圆 | 3 秒内抓住注意力，先展示“单圆→摆线→斜摆线”同源的视觉悬念 |
| **S02** | 单磁场匀速圆周与牛顿建系 | ~32 s | 居中推近粒子绕圆旋转，切换至跟随速度矢量 $\mathbf{v}$ 与洛伦兹力 $\mathbf{F}_B$ 垂直追踪 | 直观证明 $\|\mathbf{v}\|$ 不变、仅方向旋转，自然写出分量耦合导数式 |
| **S03** | 高中生拆解：怎么解微分方程 | ~42 s | 上方双线实函数波形 + 下方复平面旋转相量对照；聚焦导数符号随光束逐字点亮 | 打通“实数二阶消元猜试解”与“复数一阶分离变量”两条高中可理解路径 |
| **S04** | 什么是「线性无关」 | ~40 s | 左右分屏：左屏 2D 箭头共线 vs 撑开平面；右屏 CH1 绿 $\cos$ / CH2 琥珀 $\sin$ + 琥珀游标锁死零点 | 用“一根尺子量不出二维平面”+“t=0 与 t=π/2ω 两刻独立截距”彻底去魅 |
| **S05** | 怎么叠加 & 为什么要叠加 | ~42 s | 固定框：左上算子公式验证 + 右侧双旋钮 `C₁/C₂` 与初速度靶点匹配实验 + 琥珀非线性警示反例 | 让学生亲眼看到少一个独立解（锁死 `C₂=0`）就永远打不中任意初速度 $\mathbf{v}_0$ |
| **S06** | 加入匀强电场 $\mathbf{E}$：特解与配速 | ~42 s | 琥珀色电场线扫入→公式右侧长出驱动项→水平琥珀平衡矢量 $\mathbf{v}_p$ 居中定标 | 说明“配速法”不是巧合，而是非齐次线性微分方程的特解加齐次通解 |
| **S07** | 原生大招：摆线合成、STOP 与 Knob Zoom | ~42 s | 全景看三种初速度（直线/尖点摆线/余摆线）→ **STOP 定格** → **5× Knob Zoom 潜入波峰** + 游标测 $y_{\max}$ | 用示波器最原生的定格放大测量把最高点高度 $2R$ 与最值速度 $2v_p$ 拍成实证 |
| **S08** | 加入重力场：等效场与网格旋转 | ~42 s | 中景合力矢量合成 $\mathbf{F}_{\text{eq}}$ → **整片示波器刻度网格顺滑旋转 $\theta$ 角** → 斜向漂移摆线展开 | 用“旋转坐标格而非重背模型”证明 $q\mathbf{E}+m\mathbf{g}$ 与单电场问题数学同构 |
| **S09** | 终章统一 & CRT Power-Off | ~24 s | 镜头拉远同屏展示三条轨迹归于一条主公式 → 末行结论光束定格 → **CRT 垂直坍缩熄屏** | 首尾呼应开场的三条曲线，给出可带走的总控公式并极具仪式感收束 |

---

## 5. Beat Sheet & Physics Accuracy Contract

### Unified Physics Engine Constants (Internal Scaled Units, Physically Exact)
Let internal dimensionless units represent real physics cleanly so every readout matches:
- Mass $m = 1.0\;\text{unit}$, Charge $+q = +1.0\;\text{unit}$, Magnetic field $B = 1.0\;\text{T}$ (inward $\otimes$), Cyclotron frequency $\omega_c = qB/m = 1.60\;\text{rad/s}$.
- With inward $\mathbf{B} = (0,0,-B)$ in standard right-handed $(+x \text{ right}, +y \text{ up})$ coordinates (math coordinates; screen $y_{\text{scr}} = -y$):
  - Lorentz acceleration $\mathbf{a}_B = \frac{q}{m}(\mathbf{v} \times \mathbf{B}) = \omega_c (-v_y,\; +v_x)$ for counter-clockwise rotation (Wait: let's check right-hand rule! $\hat{x}\times(-\hat{z}) = +\hat{y}$, $\hat{y}\times(-\hat{z}) = -\hat{x}$, so $\mathbf{v}\times\mathbf{B}_{\text{in}} = (v_x\hat{x}+v_y\hat{y})\times(-B\hat{z}) = B v_x \hat{y} - B v_y \hat{x}$, i.e., $\dot{v}_x = -\omega_c v_y,\; \dot{v}_y = +\omega_c v_x$ — exact counter-clockwise! And in complex $v = v_x + i v_y$: $\dot{v} = \dot{v}_x + i\dot{v}_y = -\omega_c v_y + i\omega_c v_x = i\omega_c (v_x + i v_y) = +i\omega_c v$! Crystal clear and 100% self-consistent!).
- When adding upward electric field $\mathbf{E} = (0, +E)$:
  - Total acceleration: $\dot{v} = i\omega_c v + i a_E$ (where $a_E = qE/m > 0$).
  - Constant particular solution ($\dot{v}_p = 0$): $i\omega_c v_p + i a_E = 0 \implies v_p = -\frac{a_E}{\omega_c} = -\frac{E}{B}$ (horizontal drift along $-x$ when $E$ is upward $+y$; or if $\mathbf{E}$ is downward $-y$, $\dot{v} = i\omega_c v - i a_E \implies v_p = +\frac{E}{B}$ along $+x$! Choosing $\mathbf{E}$ **downward** $(-y)$ or upward? Making $\mathbf{E}$ **downward** ($-y$, just like gravity $m\mathbf{g}$ in S08!) means $v_p = +E/B$ drifts **rightward ($+x$)** AND upward/downward cycloid arcs bulge symmetrically, AND in S08 when $m\mathbf{g}$ is also downward/tilted or $\mathbf{E}$ is horizontal $+x$ and $m\mathbf{g}$ is downward $-y$: WAIT! If $\mathbf{E}$ in S06 is downward $-y$ AND gravity in S08 is downward $-y$, they would just be collinear rather than tilted! Instead:
    - Let S06 have **downward electric field** $\mathbf{E} = (0, -E_y)$? No — if S06 has $\mathbf{E} = (0, -E)$ (downward), then $q\mathbf{E}$ points $-y$ (drifts $+x$, arches curve **downward** then return to $y=0$, wait: for $v_0=0$ and force $-y$, $+q$ starts moving $-y$, Lorentz $+v_x$ pushes right $+x$, wait: $\dot{v}_y = \omega_c v_x - a_E$, starts $-y$, curves right $+x$, then turns $+y$ back up to $y=0$ — minimum is $y_{\min} = -2R$!). If S06 instead has **upward electric field** $\mathbf{E} = (0, +E)$, arches go **upward** $+y$ with $y_{\max} = +2R$, drifting leftward or rightward depending on $\mathbf{B}$ direction! Let's check: if $\mathbf{B}$ is **inward** ($\otimes$, $\dot{v} = i\omega_c v$):
      - With **upward** $\mathbf{E} = (0, +E)$: $\dot{v} = i\omega_c v + i a_E \implies v_p = -E/B$ (leftward drift).
      - With **downward** $\mathbf{E} = (0, -E)$ and **outward** $\mathbf{B}$ ($\odot$)? No, keep $\mathbf{B}$ **inward** ($\otimes$) — every high school textbook defaults to $\mathbf{B} \otimes$! If $\mathbf{B}$ is $\otimes$ and in S06 we put $\mathbf{E}$ **downward** ($-y$) OR **upward** ($+y$): in S08 when we add **downward gravity** $m\mathbf{g} = (0, -mg)$, to make $\mathbf{F}_{\text{eq}} = q\mathbf{E} + m\mathbf{g}$ genuinely **tilted at angle $\theta$** (NOT parallel to gravity!), S06 should have **horizontal electric field $\mathbf{E} = (+E, 0)$**!
      - Let's check $\mathbf{E} = (+E, 0)$ (horizontal rightward $+x$) with inward $\mathbf{B} (\otimes)$:
        - Force $q\mathbf{E}$ pushes right ($+x$). Particle starts from rest $v_0 = 0$: accelerates $+x$, Lorentz force curves it upward ($+y$), reaches max rightward reach $x_{\max} = 2R$, drift velocity $v_p = +i \frac{E}{B}$ (upward $+y$)! Wait — cycloids drifting *upward* or *rightward*? Wait: what if in S06 $\mathbf{E}$ points **upward** ($+y$)? Then adding downward $m\mathbf{g}$ only cancels E vertically. What if S06 has $\mathbf{E}$ **downward** ($-y$) for simplicity, OR what if S06 has $\mathbf{E}$ **upward-right**? No, best high-school textbook setup:
          - **S06**: Uniform electric field $\mathbf{E}$ pointing **upward** ($+y$), or **downward** ($-y$) — wait: in Chinese high school physics ("复合场“), **classic Case 1 (电磁复合场/配速法)** has vertical $\mathbf{E}$ (say downward $-y$, drift $+x$? With $\mathbf{B}$ inward $\otimes$, if $\mathbf{E}$ is downward $-y$, $\dot{v} - i\omega_c v = -i a_E \implies v_p = +a_E/\omega_c = +E/B$ along $+x$ — particle drifts **left-to-right across the wide 16:9 screen!** That fits 16:9 widescreen oscilloscope traces SO MUCH BETTER than vertical drift!).
          - Wait: then in **S08 (+重力场)**, if $\mathbf{E}$ was downward $-y$, wouldn't $\mathbf{E}$ and $m\mathbf{g}$ just point in the same direction? Not if we tilt $\mathbf{E}$ or take the classic high-school **水平电场 $\mathbf{E}$ + 竖直重力 $m\mathbf{g}$** (or say: "刚才电场竖直，现在如果电场水平向右、再加上竖直向下的重力——两股恒力合成一股斜向下的等效重力 $m\mathbf{g}_{\text{eq}}$")! YES! Saying "现在把电场改为水平向右，再叠加竖直向下的重力" OR starting S06 with **竖直向下匀强电场 $\mathbf{E}$** (left-to-right drift across 16:9 screen, measuring depth $y_{\min}$ or with upward $\mathbf{E}$ and outward $\odot$? Wait: if $\mathbf{B}$ is outward $\odot$ or if $+q$ vs $-q$, wait — why not check if inward $\otimes$ + upward $\mathbf{E}$ drifts left, whereas outward $\odot$ + upward $\mathbf{E}$ drifts right $+x$ with upward peaks $y_{\max} = +2R$! Actually $\otimes$ with downward $\mathbf{E}$ also drifts **right $+x$** with clean downward lobes from $y=0$ to $y=-2R$ — every physics problem draws the particle dropped from rest below an upper line into $\mathbf{B}\otimes$ and $\mathbf{E}\downarrow$ (or $-q$? No, $+q$!).
          - And then in **S08**, we rotate $\mathbf{E}$ to horizontal $+x$ (or $35^\circ$) and add downward $m\mathbf{g}$ so $\mathbf{F}_{\text{eq}} = q\mathbf{E} + m\mathbf{g}$ points at $-53^\circ$ (say $qE = 0.75\,mg$, $3:4:5$ classic high-school triangle $\theta = 36.9^\circ$!), causing the drift vector $\mathbf{v}_p$ to go diagonally up-right across the 16:9 screen while the whole graticule smoothly rotates to align with $\mathbf{F}_{\text{eq}}$! That uses the iconic **3:4:5** triangle every Chinese high-school student recognizes instantly, AND moves diagonally across the 16:9 screen!

Let's double check the 3:4:5 math in S08:
- Suppose $\mathbf{B}$ is inward ($\otimes$, $\dot{\mathbf{v}}_B = \omega_c (-v_y, v_x)$).
- Suppose in S08: gravity $m\mathbf{g} = (0, -mg)$ with magnitude $4F_0$, electric force $q\mathbf{E} = (+qE, 0)$ with magnitude $3F_0$.
- Equivalent force: $\mathbf{F}_{\text{eq}} = (3F_0, -4F_0)$, magnitude $F_{\text{eq}} = 5F_0$, angle $36.9^\circ$ right-of-downward!
- Let's check particular drift $\mathbf{v}_p$: $q\mathbf{v}_p \times \mathbf{B} + \mathbf{F}_{\text{eq}} = 0 \implies \omega_c (-v_{py}, v_{px}) + (f_x, f_y) = 0 \implies v_{px} = -f_y / \omega_c = +4f_0/\omega_c > 0,\; v_{py} = +f_x / \omega_c = +3f_0/\omega_c > 0$!
- Look how gorgeous that is: $\mathbf{v}_p$ drifts **up-and-right** $(+4, +3)$ (exact 3:4:5 perpendicular to $(+3, -4)$!), so in 16:9 widescreen it sweeps cleanly from bottom-left toward top-right! And rotating the oscilloscope grid by $\arctan(3/4) \approx +36.87^\circ$ makes the drift axis horizontal in the tilted frame! Everything checks out 100% by right-hand rule and complex algebra!

---

## 6. Cue Map (Audio & Sound Design)

- **Tempo**: Base pulse **96 BPM** (0.625 s beat), quiet and mathematical; switches to rhythmic telemetry ticks in Knob Zoom and **STOP cuts music dead** for 1.8 s so the cursor lock & verdict breathe over pure CRT hum.
- **Instrumentation** (`mix_audio.py`, pure NumPy/SciPy synthesis, no external downloads needed):
  - Quiet P31 phosphor **60 Hz + 120 Hz subtle electrical hum bed** (`-34 dBFS`, filtered warm).
  - **Cyclotron Sine/Triangle Arpeggio & Harmonic Pad**: warm analog bell tones & triangle synth plucks whose harmonic richness grows cleanly as fields stack (pure sine in single B → 2nd/3rd harmonics for superposition → steady saw/triangle pulse for electric drift → fifth interval chord on equivalent-field rotation).
  - **Instrument Foley** synced to `beats.json` cue timestamps:
    - CRT relay power-on clack + capacitor whine (`S01`)
    - Crisp beam-write glyph ticks on key formula reveals (`S02–S08`)
    - Mechanical detent clicks when `C₁/C₂` knobs & `TIME/DIV` zoom knobs turn (`S05`, `S07`)
    - Heavy relay **STOP** clack + pure measurement cursor lock tone (`S07`)
    - Smooth servo/phase sweep during grid rotation (`S08`)
    - Classic CRT vertical collapse zap & fade (`S09`)
- **Mix Spec**: Voice compressed gently, music ducked under voice (`300 Hz–4 kHz` carved `-5 dB`), overall music ~`10 dB RMS` below narration, final two-pass FFmpeg `loudnorm` to **`-14 LUFS`**, true peak `<= -1.0 dB`.
