# TREATMENT — 《从第一性原理出发：解出复合场粒子运动的微分方程》

- **Style**: `oscilloscope-math` (示波器数学 — P31 绿荧光屏 `#010402` / `#4DFF88` + 第二测量通道琥珀金 `#FFB547` + 白热光芯 `#E6FFEC`)
- **Pedagogical Core (First-Principles Derivation)**:
  1. **不预设轨迹，也不提前待定 $\omega_c$**：全片彻底保持物理真实参数 $\frac{qB}{m}$，从牛顿第二定律 $m\frac{d\mathbf{v}}{dt} = q(\mathbf{v}\times\mathbf{B})$ 出发列方程，先求解微分方程、对速度积分得到位置函数 $z(t)$，**之后才自然推导出**单磁场下必为半径 $R=\frac{mv_0}{qB}$ 的匀速圆周运动；同理先解电场/等效场非齐次方程，再推出摆线与斜摆线！
  2. **面向高中生讲透微分方程**：实数求导代换 + 复数分离变量与欧拉公式桥梁 + “什么是线性无关”（二维向量共线/不共线 + $t=0$ 与 $t=\frac{\pi m}{2qB}$ 游标反推 $k_1=k_2=0$）+ “怎么/为什么叠加”（线性算符可加性、非线性 $y^2$ 反例、双旋钮 $C_1/C_2$ 匹配任意二维初速度 $(v_{x0}, v_{y0})$）。
  3. **烧录字幕内嵌 MathJax 渲染**：字幕中所有数学符号与公式均用 `$...$` 离线编译为 MathJax SVG，随正文字幕一行内精准对齐渲染，杜绝 `dv/dt`、`e^{...}`、`v_p` 等裸露文本。

---

## 9-Scene Shot Architecture

| Scene | Title | Focus & First-Principles Flow |
|---|---|---|
| **S01** | CRT 开机与总方程伏笔 | 揭示看似截然不同的三种轨迹，本质都源于先列再解同一个微分方程 $m\frac{dv}{dt}=iqBv+F_{\mathrm{const}}$ |
| **S02** | 单磁场瞬时受力与牛顿微分方程 | **绝不预先画圆**！只画瞬时速度 $\mathbf{v}$ 与垂直洛伦兹力 $\mathbf{F}_B$、局部微元弧段与 `?` 未知轨迹，先写出分量式与复方程 $m\frac{dv}{dt}=iqBv$ 及二阶式 $\frac{d^2v_x}{dt^2}+\left(\frac{qB}{m}\right)^2 v_x=0$ |
| **S03** | 解出微分方程 → 反推出圆周运动 | 先猜 $\cos\!\left(\frac{qB}{m}t\right), \sin\!\left(\frac{qB}{m}t\right)$ 与复分离变量得 $v(t)=Ce^{i\frac{qB}{m}t}$，再积分 $z(t)=z_c+\frac{mC}{iqB}e^{i\frac{qB}{m}t}$，**由数学解反向证明**轨迹必是半径 $R=\frac{mv_0}{qB}$ 的匀速圆周！ |
| **S04** | 什么是「线性无关」 | 左屏向量共线锁死 vs 不共线撑开平面；右屏 $\cos\!\left(\frac{qB}{m}t\right)$、$\sin\!\left(\frac{qB}{m}t\right)$ 双通道在 $t=0$ 与 $t=\frac{\pi m}{2qB}$ 锁定 $(1,0)$、$(0,1)$ 证明 $k_1=k_2=0$ |
| **S05** | 线性无关的解「怎么/为什么要叠加」 | 线性算符保持零解 vs 非线性 $y^2$ 交叉项反例；双旋钮 $C_1, C_2$ 实验证明单自由度（锁死 $C_2=0$）无法命中任意初速度 $\mathbf{v}_0$ |
| **S06** | 加入匀强电场 $\mathbf{E}$：先解方程再出配速与摆线 | 先列 $m\frac{dv}{dt}=iqBv-iqE$（暂不画摆线），令 $\frac{dv_p}{dt}=0$ 解出常数平衡特解 $v_p=\frac{E}{B}$（配速的物理来源），再由 $u=v-v_p$ 积出摆线 |
| **S07** | 摆线形态、STOP 定格与 Knob Zoom | 验证 $v_0=\frac{E}{B}$、$v_0=0$ 与一般初速度，触发 `STOP` + `2.35× Knob Zoom` 琥珀游标实测 $|y_{\max}|=\frac{2mE}{qB^2}$ 与 $|v|_{\max}=\frac{2E}{B}$ |
| **S08** | 加入重力场：等效场与整片网格旋转 | 先写 $m\frac{dv}{dt}=iqBv+qE-img$，合并 3:4:5 恒力为 $F_{\mathrm{eq}}=qE-img$，随后**顺滑旋转示波器刻度网格 $36.9^\circ$**，证明方程不变并推出斜向摆线 |
| **S09** | 终章统一总览 | 拉远对照全部三种由方程推得的轨迹，收束于通解 $v(t)=v_p+(v_0-v_p)e^{i\frac{qB}{m}t}$ |
| **S10** | 考场实战 · 高中「配速法」标准书写四步法 | 从方程回到高考答题纸：合成等效恒力 $\to$ 分解初速度（静止引入 $\pm\mathbf{v}_1$）列平衡式 $\to$ 剩余速度圆周向心力式 $\to$ 叠加写极值，最后 CRT 坍缩熄屏 |
