window.__BEATS_DATA__ = {
  "title": "从第一性原理出发：复合场粒子运动的微分方程推导",
  "width": 1920,
  "height": 1080,
  "fps": 30,
  "duration": 433.76,
  "poweroff": [
    432.81,
    433.53
  ],
  "bpm": 96,
  "scenes": {
    "S01": {
      "start": 0.0,
      "end": 19.569
    },
    "S02": {
      "start": 19.569,
      "end": 66.1
    },
    "S03": {
      "start": 66.1,
      "end": 128.554
    },
    "S04": {
      "start": 128.554,
      "end": 174.81
    },
    "S05": {
      "start": 174.81,
      "end": 223.048
    },
    "S06": {
      "start": 223.048,
      "end": 267.963
    },
    "S07": {
      "start": 267.963,
      "end": 297.459
    },
    "S08": {
      "start": 297.459,
      "end": 337.344
    },
    "S09": {
      "start": 337.344,
      "end": 355.175
    },
    "S10": {
      "start": 355.175,
      "end": 433.76
    }
  },
  "beats": [
    {
      "id": "s01_01",
      "scene": "S01",
      "start": 0.0,
      "end": 10.445,
      "voice_start": 1.1,
      "voice_end": 10.095,
      "voice_dur": 8.995,
      "wav": "build/tts_cache/s01_01.wav",
      "subtitles": [
        "别再硬背圆周、摆线与等效重力场——",
        "它们其实由同一个微分方程 $m\\frac{dv}{dt}=iqBv+F_{\\mathrm{const}}$ 解出。"
      ],
      "formula_key": "eq_s01_master",
      "cues": [
        {
          "t": 0.2,
          "type": "ignite"
        },
        {
          "t": 1.2,
          "type": "beam",
          "d": 2.2
        }
      ]
    },
    {
      "id": "s01_02",
      "scene": "S01",
      "start": 10.445,
      "end": 19.569,
      "voice_start": 10.695,
      "voice_end": 19.019,
      "voice_dur": 8.324,
      "wav": "build/tts_cache/s01_02.wav",
      "subtitles": [
        "今天不预设任何轨迹结论，只从牛顿第二定律出发，",
        "先解方程，再反推出运动形式、线性无关与叠加原理。"
      ],
      "formula_key": "eq_s01_master",
      "cues": [
        {
          "t": 11.095,
          "type": "glyph"
        },
        {
          "t": 14.495,
          "type": "morph"
        }
      ]
    },
    {
      "id": "s02_01",
      "scene": "S02",
      "start": 19.569,
      "end": 30.914,
      "voice_start": 19.919,
      "voice_end": 30.564,
      "voice_dur": 10.645,
      "wav": "build/tts_cache/s02_01.wav",
      "subtitles": [
        "向里匀强磁场 $\\mathbf{B}$ 中，暂且不猜粒子会走成什么形状，",
        "只看瞬时受力：洛伦兹力 $\\mathbf{F}_B=q(\\mathbf{v}\\times\\mathbf{B})$ 垂直于 $\\mathbf{v}$。"
      ],
      "formula_key": "eq_s02_newton",
      "cues": [
        {
          "t": 19.919,
          "type": "run"
        },
        {
          "t": 21.119,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s02_02",
      "scene": "S02",
      "start": 30.914,
      "end": 42.185,
      "voice_start": 31.164,
      "voice_end": 41.835,
      "voice_dur": 10.671,
      "wav": "build/tts_cache/s02_02.wav",
      "subtitles": [
        "按牛顿第二定律列出分量微分方程：",
        "$m\\frac{dv_x}{dt}=-qBv_y$，$m\\frac{dv_y}{dt}=+qBv_x$。"
      ],
      "formula_key": "eq_s02_coupled",
      "cues": [
        {
          "t": 31.964,
          "type": "glyph"
        },
        {
          "t": 34.364,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s02_03",
      "scene": "S02",
      "start": 42.185,
      "end": 52.039,
      "voice_start": 42.435,
      "voice_end": 51.639,
      "voice_dur": 9.204,
      "wav": "build/tts_cache/s02_03.wav",
      "subtitles": [
        "两式求导消元，得二阶微分方程：",
        "$\\frac{d^2 v_x}{dt^2}+\\left(\\frac{qB}{m}\\right)^2 v_x=0$。"
      ],
      "formula_key": "eq_s02_second_order",
      "cues": [
        {
          "t": 43.635,
          "type": "tick"
        },
        {
          "t": 46.635,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s02_04",
      "scene": "S02",
      "start": 52.039,
      "end": 66.1,
      "voice_start": 52.289,
      "voice_end": 65.65,
      "voice_dur": 13.361,
      "wav": "build/tts_cache/s02_04.wav",
      "subtitles": [
        "合为复速度 $v=v_x+iv_y$，旋转 $90^\\circ$ 即乘以 $i$：",
        "方程浓缩为一阶复方程 $m\\frac{dv}{dt}=iqBv$。"
      ],
      "formula_key": "eq_s02_complex",
      "cues": [
        {
          "t": 53.789,
          "type": "bell_low"
        },
        {
          "t": 57.789,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s03_01",
      "scene": "S03",
      "start": 66.1,
      "end": 77.009,
      "voice_start": 66.5,
      "voice_end": 76.659,
      "voice_dur": 10.159,
      "wav": "build/tts_cache/s03_01.wav",
      "subtitles": [
        "猜轨迹之前先解方程：代数方程求“未知数”，",
        "而微分方程求的是满足导数关系的“未知函数”。"
      ],
      "formula_key": "eq_s02_second_order",
      "cues": [
        {
          "t": 66.5,
          "type": "cut"
        },
        {
          "t": 68.9,
          "type": "glyph"
        }
      ]
    },
    {
      "id": "s03_02",
      "scene": "S03",
      "start": 77.009,
      "end": 88.85,
      "voice_start": 77.259,
      "voice_end": 88.5,
      "voice_dur": 11.241,
      "wav": "build/tts_cache/s03_02.wav",
      "subtitles": [
        "路线一：什么函数对 $t$ 连求两次导数，",
        "恰好变回 $-\\left(\\frac{qB}{m}\\right)^2$ 乘以它自己？"
      ],
      "formula_key": "eq_s03_guess_cos",
      "cues": [
        {
          "t": 79.459,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s03_03",
      "scene": "S03",
      "start": 88.85,
      "end": 101.13,
      "voice_start": 89.1,
      "voice_end": 100.73,
      "voice_dur": 11.63,
      "wav": "build/tts_cache/s03_03.wav",
      "subtitles": [
        "正是 $\\cos\\!\\left(\\frac{qB}{m}t\\right)$ 与 $\\sin\\!\\left(\\frac{qB}{m}t\\right)$！",
        "每次求导提出 $\\frac{qB}{m}$，连求两次导变出负号。"
      ],
      "formula_key": "eq_s03_guess_sin",
      "cues": [
        {
          "t": 90.5,
          "type": "bell_mid"
        },
        {
          "t": 93.3,
          "type": "bell_hi"
        }
      ]
    },
    {
      "id": "s03_04",
      "scene": "S03",
      "start": 101.13,
      "end": 115.648,
      "voice_start": 101.38,
      "voice_end": 115.248,
      "voice_dur": 13.868,
      "wav": "build/tts_cache/s03_04.wav",
      "subtitles": [
        "路线二（分离变量）：$\\frac{dv}{v}=i\\frac{qB}{m}dt$，",
        "两边积分得速度函数 $v(t)=C\\,e^{i\\frac{qB}{m}t}$。"
      ],
      "formula_key": "eq_s03_int",
      "cues": [
        {
          "t": 102.38,
          "type": "tick"
        },
        {
          "t": 106.18,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s03_05",
      "scene": "S03",
      "start": 115.648,
      "end": 128.554,
      "voice_start": 115.898,
      "voice_end": 128.054,
      "voice_dur": 12.156,
      "wav": "build/tts_cache/s03_05.wav",
      "subtitles": [
        "再对速度积分得位置 $z(t)=z_c+\\frac{mC}{iqB}e^{i\\frac{qB}{m}t}$，",
        "模长恒为 $R=\\frac{mv_0}{qB}$——这才严格推出匀速圆周运动！"
      ],
      "formula_key": "eq_s03_pos",
      "cues": [
        {
          "t": 117.098,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s04_01",
      "scene": "S04",
      "start": 128.554,
      "end": 137.769,
      "voice_start": 128.954,
      "voice_end": 137.419,
      "voice_dur": 8.465,
      "wav": "build/tts_cache/s04_01.wav",
      "subtitles": [
        "$\\cos\\!\\left(\\frac{qB}{m}t\\right)$ 和 $\\sin\\!\\left(\\frac{qB}{m}t\\right)$ 都是解，什么叫“线性无关”？",
        "先看左屏的二维平面向量对比。"
      ],
      "formula_key": "eq_s04_indep_def",
      "cues": [
        {
          "t": 128.954,
          "type": "cut"
        },
        {
          "t": 131.954,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s04_02",
      "scene": "S04",
      "start": 137.769,
      "end": 148.399,
      "voice_start": 138.019,
      "voice_end": 148.049,
      "voice_dur": 10.03,
      "wav": "build/tts_cache/s04_02.wav",
      "subtitles": [
        "共线向量只是彼此的伸缩倍数（线性相关），",
        "怎么数乘相加都走不出一条直线的牢笼。"
      ],
      "formula_key": "eq_s04_indep_def",
      "cues": [
        {
          "t": 140.419,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s04_03",
      "scene": "S04",
      "start": 148.399,
      "end": 158.203,
      "voice_start": 148.649,
      "voice_end": 157.803,
      "voice_dur": 9.154,
      "wav": "build/tts_cache/s04_03.wav",
      "subtitles": [
        "不共线的两个向量彼此独立（线性无关），",
        "才能作为坐标轴撑开整个二维空间。"
      ],
      "formula_key": "eq_s04_eval_t0",
      "cues": [
        {
          "t": 150.449,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s04_04",
      "scene": "S04",
      "start": 158.203,
      "end": 174.81,
      "voice_start": 158.453,
      "voice_end": 174.31,
      "voice_dur": 15.857,
      "wav": "build/tts_cache/s04_04.wav",
      "subtitles": [
        "$t=0$ 得 $(1,0)\\Rightarrow k_1=0$；$t=\\frac{\\pi m}{2qB}$ 得 $(0,1)\\Rightarrow k_2=0$。",
        "正余弦互不为常数倍，是解空间里两根正交坐标轴。"
      ],
      "formula_key": "eq_s04_eval_tpi",
      "cues": [
        {
          "t": 159.653,
          "type": "cursor"
        },
        {
          "t": 162.653,
          "type": "cursor"
        }
      ]
    },
    {
      "id": "s05_01",
      "scene": "S05",
      "start": 174.81,
      "end": 187.518,
      "voice_start": 175.21,
      "voice_end": 187.168,
      "voice_dur": 11.957,
      "wav": "build/tts_cache/s05_01.wav",
      "subtitles": [
        "怎么叠加？线性算符满足 $L(C_1 y_1+C_2 y_2)=C_1 L(y_1)+C_2 L(y_2)=0$，",
        "线性组合依然精确满足原微分方程。"
      ],
      "formula_key": "eq_s05_super_lin",
      "cues": [
        {
          "t": 175.21,
          "type": "cut"
        },
        {
          "t": 178.71,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s05_02",
      "scene": "S05",
      "start": 187.518,
      "end": 200.588,
      "voice_start": 187.768,
      "voice_end": 200.188,
      "voice_dur": 12.42,
      "wav": "build/tts_cache/s05_02.wav",
      "subtitles": [
        "反例警示：非线性项 $y^2$ 会冒出 $2C_1 C_2 y_1 y_2 \\neq 0$，",
        "叠加当场失效——线性结构才允许自由叠加。"
      ],
      "formula_key": "eq_s05_nonlinear",
      "cues": [
        {
          "t": 188.768,
          "type": "blip_warn"
        }
      ]
    },
    {
      "id": "s05_03",
      "scene": "S05",
      "start": 200.588,
      "end": 213.978,
      "voice_start": 200.838,
      "voice_end": 213.628,
      "voice_dur": 12.79,
      "wav": "build/tts_cache/s05_03.wav",
      "subtitles": [
        "为什么要叠加？若锁死 $C_2=0$ 只留一个解，",
        "怎么调也命中不了任意二维初速度 $(v_{x0},v_{y0})$。"
      ],
      "formula_key": "eq_s05_general_ic",
      "cues": [
        {
          "t": 203.038,
          "type": "detent"
        },
        {
          "t": 204.638,
          "type": "detent"
        }
      ]
    },
    {
      "id": "s05_04",
      "scene": "S05",
      "start": 213.978,
      "end": 223.048,
      "voice_start": 214.228,
      "voice_end": 222.548,
      "voice_dur": 8.32,
      "wav": "build/tts_cache/s05_04.wav",
      "subtitles": [
        "必须叠加两个线性无关解：$C_1,C_2$ 双自由度",
        "才能唯一覆盖平面内任意初速度，这就是通解的威力。"
      ],
      "formula_key": "eq_s05_general_ic",
      "cues": [
        {
          "t": 215.028,
          "type": "detent"
        },
        {
          "t": 216.428,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s06_01",
      "scene": "S06",
      "start": 223.048,
      "end": 237.537,
      "voice_start": 223.448,
      "voice_end": 237.187,
      "voice_dur": 13.739,
      "wav": "build/tts_cache/s06_01.wav",
      "subtitles": [
        "加入竖直向下匀强电场 $\\mathbf{E}$，先不猜轨迹，直接列方程：",
        "$m\\frac{dv}{dt}=iqBv-iqE$（右端出现恒定非齐次项）。"
      ],
      "formula_key": "eq_s06_inhom",
      "cues": [
        {
          "t": 223.448,
          "type": "cut"
        },
        {
          "t": 225.248,
          "type": "sweep_up"
        }
      ]
    },
    {
      "id": "s06_02",
      "scene": "S06",
      "start": 237.537,
      "end": 252.765,
      "voice_start": 237.787,
      "voice_end": 252.365,
      "voice_dur": 14.578,
      "wav": "build/tts_cache/s06_02.wav",
      "subtitles": [
        "先令 $\\frac{dv_p}{dt}=0$ 解出常数特解 $v_p=\\frac{E}{B}$，",
        "这正是“洛伦兹力平衡电场力”的配速物理本质！"
      ],
      "formula_key": "eq_s06_particular",
      "cues": [
        {
          "t": 240.287,
          "type": "cursor"
        },
        {
          "t": 243.287,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s06_03",
      "scene": "S06",
      "start": 252.765,
      "end": 267.963,
      "voice_start": 253.015,
      "voice_end": 267.513,
      "voice_dur": 14.498,
      "wav": "build/tts_cache/s06_03.wav",
      "subtitles": [
        "令 $u=v-v_p$ 消去驱动项，叠加上特解得 $v(t)=\\frac{E}{B}+\\left(v_0-\\frac{E}{B}\\right)e^{i\\frac{qB}{m}t}$，",
        "对时间积分后，才真正推出匀速漂移叠加圆周。"
      ],
      "formula_key": "eq_s06_shift",
      "cues": [
        {
          "t": 255.215,
          "type": "tick"
        },
        {
          "t": 259.015,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s07_01",
      "scene": "S07",
      "start": 267.963,
      "end": 281.168,
      "voice_start": 268.313,
      "voice_end": 280.818,
      "voice_dur": 12.505,
      "wav": "build/tts_cache/s07_01.wav",
      "subtitles": [
        "通解自动分化出三种几何轨迹：平衡直线 ($v_0=\\frac{E}{B}$)、",
        "尖点摆线 ($v_0=0$) 与打结余摆线。"
      ],
      "formula_key": "eq_s06_shift",
      "cues": [
        {
          "t": 269.713,
          "type": "blip"
        },
        {
          "t": 272.513,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s07_02",
      "scene": "S07",
      "start": 281.168,
      "end": 286.24,
      "voice_start": 281.418,
      "voice_end": 285.59,
      "voice_dur": 4.172,
      "wav": "build/tts_cache/s07_02.wav",
      "subtitles": [
        "触发 STOP 继电器定格波谷，旋钮放大验证解！"
      ],
      "formula_key": "eq_s07_peaks",
      "cues": [
        {
          "t": 281.718,
          "type": "stop"
        },
        {
          "t": 282.818,
          "type": "dive"
        }
      ]
    },
    {
      "id": "s07_03",
      "scene": "S07",
      "start": 286.24,
      "end": 297.459,
      "voice_start": 286.54,
      "voice_end": 296.959,
      "voice_dur": 10.419,
      "wav": "build/tts_cache/s07_03.wav",
      "subtitles": [
        "琥珀游标实测 $|y_{\\max}|=2R=\\frac{2mE}{qB^2}$，",
        "最值速率 $|v|_{\\max}=2v_p=\\frac{2E}{B}$，与微分方程通解丝毫不差。"
      ],
      "formula_key": "eq_s07_peaks",
      "cues": [
        {
          "t": 286.94,
          "type": "cursor"
        },
        {
          "t": 290.34,
          "type": "cursor"
        }
      ]
    },
    {
      "id": "s08_01",
      "scene": "S08",
      "start": 297.459,
      "end": 311.855,
      "voice_start": 297.909,
      "voice_end": 311.505,
      "voice_dur": 13.596,
      "wav": "build/tts_cache/s08_01.wav",
      "subtitles": [
        "再加入重力 $m\\mathbf{g}$（如 $qE:mg=3:4$），先写总方程：",
        "$m\\frac{dv}{dt}=iqBv+qE-img$，常数项合为等效恒力 $\\mathbf{F}_{\\mathrm{eq}}$。"
      ],
      "formula_key": "eq_s08_feq",
      "cues": [
        {
          "t": 297.909,
          "type": "cut"
        },
        {
          "t": 300.709,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s08_02",
      "scene": "S08",
      "start": 311.855,
      "end": 324.463,
      "voice_start": 312.155,
      "voice_end": 324.063,
      "voice_dur": 11.908,
      "wav": "build/tts_cache/s08_02.wav",
      "subtitles": [
        "将示波器刻度网格旋转 $36.9^\\circ$ 对齐 $\\mathbf{F}_{\\mathrm{eq}}$：",
        "新坐标系方程与刚才完全同构：$m\\frac{dv'}{dt}=iqBv'-iF_{\\mathrm{eq}}$。"
      ],
      "formula_key": "eq_s08_rotated",
      "cues": [
        {
          "t": 313.955,
          "type": "rotate_sweep"
        }
      ]
    },
    {
      "id": "s08_03",
      "scene": "S08",
      "start": 324.463,
      "end": 337.344,
      "voice_start": 324.713,
      "voice_end": 336.844,
      "voice_dur": 12.131,
      "wav": "build/tts_cache/s08_03.wav",
      "subtitles": [
        "方程同构则解同构：直接推出斜向特解 $v_p=\\frac{F_{\\mathrm{eq}}}{qB}$，",
        "斜摆线最大偏距即为 $d_{\\max}=\\frac{2mF_{\\mathrm{eq}}}{q^2 B^2}$。"
      ],
      "formula_key": "eq_s08_rotated",
      "cues": [
        {
          "t": 327.113,
          "type": "cursor"
        },
        {
          "t": 329.913,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s09_01",
      "scene": "S09",
      "start": 337.344,
      "end": 346.747,
      "voice_start": 337.744,
      "voice_end": 346.297,
      "voice_dur": 8.553,
      "wav": "build/tts_cache/s09_01.wav",
      "subtitles": [
        "镜头拉远：单磁场圆周、电磁摆线与等效场斜摆线，",
        "全由通解 $v(t)=v_p+(v_0-v_p)e^{i\\frac{qB}{m}t}$ 唯一推出。"
      ],
      "formula_key": "eq_s09_master",
      "cues": [
        {
          "t": 337.744,
          "type": "pull"
        },
        {
          "t": 341.244,
          "type": "infinity"
        }
      ]
    },
    {
      "id": "s09_02",
      "scene": "S09",
      "start": 346.747,
      "end": 355.175,
      "voice_start": 346.997,
      "voice_end": 354.725,
      "voice_dur": 7.728,
      "wav": "build/tts_cache/s09_02.wav",
      "subtitles": [
        "由方程推运动，而非凭空背轨迹——",
        "理解线性无关与特解叠加，复合场便彻底透明。"
      ],
      "formula_key": "eq_s09_master",
      "cues": []
    },
    {
      "id": "s10_01",
      "scene": "S10",
      "start": 355.175,
      "end": 371.328,
      "voice_start": 355.625,
      "voice_end": 370.978,
      "voice_dur": 15.353,
      "wav": "build/tts_cache/s10_01.wav",
      "subtitles": [
        "考场落地：把微积分特解翻译成“配速法”满分书面四步！",
        "一、合恒力：列 $\\mathbf{F}_{\\mathrm{eq}}=q\\mathbf{E}+m\\mathbf{g}$（纯电场 $F_{\\mathrm{eq}}=qE$），写明大小与方向。"
      ],
      "formula_key": "eq_s10_step1",
      "cues": [
        {
          "t": 355.625,
          "type": "cut"
        },
        {
          "t": 358.425,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s10_02",
      "scene": "S10",
      "start": 371.328,
      "end": 388.778,
      "voice_start": 371.578,
      "voice_end": 388.428,
      "voice_dur": 16.85,
      "wav": "build/tts_cache/s10_02.wav",
      "subtitles": [
        "二、配平衡：设 $\\mathbf{v}_0=\\mathbf{v}_1+\\mathbf{v}_2$（静止释放写“引入等大反向 $\\mathbf{v}_1,-\\mathbf{v}_1$”），",
        "列 $qv_1B=F_{\\mathrm{eq}}\\Rightarrow v_1=\\frac{F_{\\mathrm{eq}}}{qB}$，注明“分运动一做匀速直线运动”。"
      ],
      "formula_key": "eq_s10_step2",
      "cues": [
        {
          "t": 373.978,
          "type": "cursor"
        },
        {
          "t": 377.778,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s10_03",
      "scene": "S10",
      "start": 388.778,
      "end": 406.63,
      "voice_start": 389.028,
      "voice_end": 406.28,
      "voice_dur": 17.252,
      "wav": "build/tts_cache/s10_03.wav",
      "subtitles": [
        "三、算圆周：求出剩余速度 $\\mathbf{v}_2=\\mathbf{v}_0-\\mathbf{v}_1$，列 $qv_2B=m\\frac{v_2^2}{R}$，",
        "解得 $R=\\frac{mv_2}{qB}$、$T=\\frac{2\\pi m}{qB}$，注明“分运动二做匀速圆周运动”。"
      ],
      "formula_key": "eq_s10_step3",
      "cues": [
        {
          "t": 391.228,
          "type": "blip"
        },
        {
          "t": 395.528,
          "type": "bell_hi"
        }
      ]
    },
    {
      "id": "s10_04",
      "scene": "S10",
      "start": 406.63,
      "end": 422.886,
      "voice_start": 406.88,
      "voice_end": 422.486,
      "voice_dur": 15.606,
      "wav": "build/tts_cache/s10_04.wav",
      "subtitles": [
        "四、叠极值：合速度极值 $v_{\\max}=v_1+v_2$、$v_{\\min}=|v_1-v_2|$；",
        "静止释放沿等效场最大偏距 $d_{\\max}=2R=\\frac{2mF_{\\mathrm{eq}}}{q^2 B^2}$。"
      ],
      "formula_key": "eq_s10_step4",
      "cues": [
        {
          "t": 408.48,
          "type": "cursor"
        },
        {
          "t": 412.08,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s10_05",
      "scene": "S10",
      "start": 422.886,
      "end": 433.76,
      "voice_start": 423.136,
      "voice_end": 432.31,
      "voice_dur": 9.174,
      "wav": "build/tts_cache/s10_05.wav",
      "subtitles": [
        "考场口诀：合恒力 → 配平衡 → 算圆周 → 叠极值；",
        "简练步骤的背后，正是线性微分方程叠加原理的完整逻辑。"
      ],
      "formula_key": "eq_s10_step4",
      "cues": [
        {
          "t": 428.336,
          "type": "poweroff"
        }
      ]
    }
  ]
};
