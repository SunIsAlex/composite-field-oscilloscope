window.__BEATS_DATA__ = {
  "title": "复合场粒子运动：从单磁场圆周到等效场与微分方程",
  "width": 1920,
  "height": 1080,
  "fps": 30,
  "duration": 331.58,
  "poweroff": [
    330.63,
    331.35
  ],
  "bpm": 96,
  "scenes": {
    "S01": {
      "start": 0.0,
      "end": 18.019
    },
    "S02": {
      "start": 18.019,
      "end": 54.847
    },
    "S03": {
      "start": 54.847,
      "end": 107.988
    },
    "S04": {
      "start": 107.988,
      "end": 153.625
    },
    "S05": {
      "start": 153.625,
      "end": 205.875
    },
    "S06": {
      "start": 205.875,
      "end": 246.982
    },
    "S07": {
      "start": 246.982,
      "end": 277.528
    },
    "S08": {
      "start": 277.528,
      "end": 312.162
    },
    "S09": {
      "start": 312.162,
      "end": 331.58
    }
  },
  "beats": [
    {
      "id": "s01_01",
      "scene": "S01",
      "start": 0.0,
      "end": 9.076,
      "voice_start": 1.1,
      "voice_end": 8.726,
      "voice_dur": 7.626,
      "wav": "build/tts_cache/s01_01.wav",
      "subtitles": [
        "高中物理里的圆周、摆线配速与等效重力场，",
        "在示波器电子束眼里，其实遵从同一条规律。"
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
      "start": 9.076,
      "end": 18.019,
      "voice_start": 9.326,
      "voice_end": 17.469,
      "voice_dur": 8.143,
      "wav": "build/tts_cache/s01_02.wav",
      "subtitles": [
        "今天我们用一台示波器，从单磁场圆周出发，",
        "亲手拆开微分方程、线性无关与叠加原理。"
      ],
      "formula_key": "eq_s01_master",
      "cues": [
        {
          "t": 9.726,
          "type": "glyph"
        },
        {
          "t": 13.126,
          "type": "morph"
        }
      ]
    },
    {
      "id": "s02_01",
      "scene": "S02",
      "start": 18.019,
      "end": 25.716,
      "voice_start": 18.369,
      "voice_end": 25.366,
      "voice_dur": 6.997,
      "wav": "build/tts_cache/s02_01.wav",
      "subtitles": [
        "先看单磁场：向里匀强磁场 B ⊗ 中，",
        "正电荷 +q 所受洛伦兹力 F_B 永远垂直于速度 v。"
      ],
      "formula_key": "eq_s02_lorentz",
      "cues": [
        {
          "t": 18.369,
          "type": "run"
        },
        {
          "t": 19.569,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s02_02",
      "scene": "S02",
      "start": 25.716,
      "end": 33.615,
      "voice_start": 25.966,
      "voice_end": 33.265,
      "voice_dur": 7.299,
      "wav": "build/tts_cache/s02_02.wav",
      "subtitles": [
        "洛伦兹力不做功，速率 |v| 恒定，",
        "粒子以角速度 ω_c = qB/m 做匀速圆周运动。"
      ],
      "formula_key": "eq_s02_lorentz",
      "cues": [
        {
          "t": 27.766,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s02_03",
      "scene": "S02",
      "start": 33.615,
      "end": 43.186,
      "voice_start": 33.865,
      "voice_end": 42.786,
      "voice_dur": 8.921,
      "wav": "build/tts_cache/s02_03.wav",
      "subtitles": [
        "写下牛顿第二定律分量式：dv_x/dt = -ω_c v_y，",
        "dv_y/dt = +ω_c v_x，两方向互相耦合。"
      ],
      "formula_key": "eq_s02_coupled",
      "cues": [
        {
          "t": 34.465,
          "type": "glyph"
        },
        {
          "t": 37.365,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s02_04",
      "scene": "S02",
      "start": 43.186,
      "end": 54.847,
      "voice_start": 43.436,
      "voice_end": 54.397,
      "voice_dur": 10.961,
      "wav": "build/tts_cache/s02_04.wav",
      "subtitles": [
        "消元得二阶方程 d²v_x/dt² + ω_c² v_x = 0；",
        "若合为复速度 v = v_x + i v_y，则化为一阶 dv/dt = iω_c v。"
      ],
      "formula_key": "eq_s02_complex",
      "cues": [
        {
          "t": 44.936,
          "type": "bell_low"
        },
        {
          "t": 48.936,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s03_01",
      "scene": "S03",
      "start": 54.847,
      "end": 64.321,
      "voice_start": 55.247,
      "voice_end": 63.971,
      "voice_dur": 8.724,
      "wav": "build/tts_cache/s03_01.wav",
      "subtitles": [
        "代数方程找“未知数”，",
        "而微分方程找的是满足导数关系的“未知函数”。"
      ],
      "formula_key": "eq_s02_second_order",
      "cues": [
        {
          "t": 55.247,
          "type": "cut"
        },
        {
          "t": 57.647,
          "type": "glyph"
        }
      ]
    },
    {
      "id": "s03_02",
      "scene": "S03",
      "start": 64.321,
      "end": 75.584,
      "voice_start": 64.571,
      "voice_end": 75.234,
      "voice_dur": 10.663,
      "wav": "build/tts_cache/s03_02.wav",
      "subtitles": [
        "路线一：什么函数连求两次导数，",
        "能变回负的 ω_c² 乘以它自己？"
      ],
      "formula_key": "eq_s03_guess_cos",
      "cues": [
        {
          "t": 66.771,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s03_03",
      "scene": "S03",
      "start": 75.584,
      "end": 85.098,
      "voice_start": 75.834,
      "voice_end": 84.698,
      "voice_dur": 8.864,
      "wav": "build/tts_cache/s03_03.wav",
      "subtitles": [
        "正是 cos(ω_c t) 与 sin(ω_c t)！",
        "两者连求两次导数，都精确满足 d²v_x/dt² = -ω_c² v_x。"
      ],
      "formula_key": "eq_s03_guess_sin",
      "cues": [
        {
          "t": 77.234,
          "type": "bell_mid"
        },
        {
          "t": 80.034,
          "type": "bell_hi"
        }
      ]
    },
    {
      "id": "s03_04",
      "scene": "S03",
      "start": 85.098,
      "end": 97.282,
      "voice_start": 85.348,
      "voice_end": 96.882,
      "voice_dur": 11.534,
      "wav": "build/tts_cache/s03_04.wav",
      "subtitles": [
        "路线二（分离变量）：dv/v = iω_c dt，",
        "两边积分得 ln v = iω_c t + C_0 ⇒ v(t) = C e^{iω_c t}。"
      ],
      "formula_key": "eq_s03_int",
      "cues": [
        {
          "t": 86.348,
          "type": "tick"
        },
        {
          "t": 90.148,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s03_05",
      "scene": "S03",
      "start": 97.282,
      "end": 107.988,
      "voice_start": 97.532,
      "voice_end": 107.488,
      "voice_dur": 9.956,
      "wav": "build/tts_cache/s03_05.wav",
      "subtitles": [
        "由欧拉公式 e^{iω_c t} = cos(ω_c t) + i sin(ω_c t)，",
        "实数正余弦解法与复指数解法完全等价。"
      ],
      "formula_key": "eq_s03_euler",
      "cues": [
        {
          "t": 98.732,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s04_01",
      "scene": "S04",
      "start": 107.988,
      "end": 117.333,
      "voice_start": 108.388,
      "voice_end": 116.983,
      "voice_dur": 8.595,
      "wav": "build/tts_cache/s04_01.wav",
      "subtitles": [
        "余弦和正弦都是解，什么叫“线性无关”？",
        "先看左屏的二维平面向量对比。"
      ],
      "formula_key": "eq_s04_indep_def",
      "cues": [
        {
          "t": 108.388,
          "type": "cut"
        },
        {
          "t": 111.388,
          "type": "tick"
        }
      ]
    },
    {
      "id": "s04_02",
      "scene": "S04",
      "start": 117.333,
      "end": 127.296,
      "voice_start": 117.583,
      "voice_end": 126.946,
      "voice_dur": 9.363,
      "wav": "build/tts_cache/s04_02.wav",
      "subtitles": [
        "共线向量只是彼此的伸缩倍数（线性相关），",
        "怎么组合都走不出一条直线的牢笼。"
      ],
      "formula_key": "eq_s04_indep_def",
      "cues": [
        {
          "t": 119.983,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s04_03",
      "scene": "S04",
      "start": 127.296,
      "end": 136.614,
      "voice_start": 127.546,
      "voice_end": 136.214,
      "voice_dur": 8.668,
      "wav": "build/tts_cache/s04_03.wav",
      "subtitles": [
        "不共线的两个向量彼此独立（线性无关），",
        "才能作为坐标轴撑开整个二维空间。"
      ],
      "formula_key": "eq_s04_eval_t0",
      "cues": [
        {
          "t": 129.346,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s04_04",
      "scene": "S04",
      "start": 136.614,
      "end": 153.625,
      "voice_start": 136.864,
      "voice_end": 153.125,
      "voice_dur": 16.261,
      "wav": "build/tts_cache/s04_04.wav",
      "subtitles": [
        "t=0 测得 (1, 0) 迫使 k_1=0；t=π/(2ω_c) 测得 (0, 1) 迫使 k_2=0。",
        "正余弦互不为常数倍，正是解空间的两根正交轴。"
      ],
      "formula_key": "eq_s04_eval_tpi",
      "cues": [
        {
          "t": 138.064,
          "type": "cursor"
        },
        {
          "t": 141.064,
          "type": "cursor"
        }
      ]
    },
    {
      "id": "s05_01",
      "scene": "S05",
      "start": 153.625,
      "end": 168.512,
      "voice_start": 154.025,
      "voice_end": 168.162,
      "voice_dur": 14.137,
      "wav": "build/tts_cache/s05_01.wav",
      "subtitles": [
        "怎么叠加？线性算符满足 L(C_1 y_1 + C_2 y_2) = C_1 L(y_1) + C_2 L(y_2) = 0。",
        "常系数线性组合后，依然精确满足原微分方程。"
      ],
      "formula_key": "eq_s05_super_lin",
      "cues": [
        {
          "t": 154.025,
          "type": "cut"
        },
        {
          "t": 157.525,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s05_02",
      "scene": "S05",
      "start": 168.512,
      "end": 181.641,
      "voice_start": 168.762,
      "voice_end": 181.241,
      "voice_dur": 12.479,
      "wav": "build/tts_cache/s05_02.wav",
      "subtitles": [
        "反例警示：非线性项 y² 会产生 2C_1 C_2 y_1 y_2 ≠ 0 交叉项，叠加失效。",
        "正因洛伦兹方程严格线性，解才拥有叠加特权。"
      ],
      "formula_key": "eq_s05_nonlinear",
      "cues": [
        {
          "t": 169.762,
          "type": "blip_warn"
        }
      ]
    },
    {
      "id": "s05_03",
      "scene": "S05",
      "start": 181.641,
      "end": 196.115,
      "voice_start": 181.891,
      "voice_end": 195.765,
      "voice_dur": 13.874,
      "wav": "build/tts_cache/s05_03.wav",
      "subtitles": [
        "为什么要叠加？若锁死 C_2 = 0 只剩单旋钮，",
        "再怎么调也匹配不了任意二维初速度 (v_x0, v_y0)。"
      ],
      "formula_key": "eq_s05_general_ic",
      "cues": [
        {
          "t": 184.091,
          "type": "detent"
        },
        {
          "t": 185.691,
          "type": "detent"
        }
      ]
    },
    {
      "id": "s05_04",
      "scene": "S05",
      "start": 196.115,
      "end": 205.875,
      "voice_start": 196.365,
      "voice_end": 205.375,
      "voice_dur": 9.01,
      "wav": "build/tts_cache/s05_04.wav",
      "subtitles": [
        "同时开放 C_1 与 C_2 两个线性无关自由度，",
        "才能唯一覆盖任意初始条件——这就是通解的全部意义。"
      ],
      "formula_key": "eq_s05_general_ic",
      "cues": [
        {
          "t": 197.165,
          "type": "detent"
        },
        {
          "t": 198.565,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s06_01",
      "scene": "S06",
      "start": 205.875,
      "end": 216.675,
      "voice_start": 206.275,
      "voice_end": 216.325,
      "voice_dur": 10.05,
      "wav": "build/tts_cache/s06_01.wav",
      "subtitles": [
        "现在加入竖直向下匀强电场 E（琥珀通道）：",
        "方程右端不再为零，出现恒定驱动项：dv/dt - iω_c v = -i a_E。"
      ],
      "formula_key": "eq_s06_inhom",
      "cues": [
        {
          "t": 206.275,
          "type": "cut"
        },
        {
          "t": 208.075,
          "type": "sweep_up"
        }
      ]
    },
    {
      "id": "s06_02",
      "scene": "S06",
      "start": 216.675,
      "end": 230.703,
      "voice_start": 216.925,
      "voice_end": 230.303,
      "voice_dur": 13.378,
      "wav": "build/tts_cache/s06_02.wav",
      "subtitles": [
        "第一步找特解：令 dv_p/dt = 0，得 v_p = E/B（沿 +x 匀速）。",
        "特解的物理本质，就是洛伦兹力抵消电场的“配速”！"
      ],
      "formula_key": "eq_s06_particular",
      "cues": [
        {
          "t": 219.425,
          "type": "cursor"
        },
        {
          "t": 222.425,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s06_03",
      "scene": "S06",
      "start": 230.703,
      "end": 246.982,
      "voice_start": 230.953,
      "voice_end": 246.532,
      "voice_dur": 15.579,
      "wav": "build/tts_cache/s06_03.wav",
      "subtitles": [
        "令 u = v - v_p 相减消去驱动项，u 退回单磁场圆周运动。",
        "总解 v(t) = v_p + (v_0 - v_p) e^{iω_c t}：均匀漂移 + 等速旋转。"
      ],
      "formula_key": "eq_s06_shift",
      "cues": [
        {
          "t": 233.153,
          "type": "tick"
        },
        {
          "t": 236.953,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s07_01",
      "scene": "S07",
      "start": 246.982,
      "end": 258.555,
      "voice_start": 247.332,
      "voice_end": 258.205,
      "voice_dur": 10.873,
      "wav": "build/tts_cache/s07_01.wav",
      "subtitles": [
        "初速度不同，特解与圆周合成三种形态：",
        "平衡直线 (v_0 = v_p)、尖点摆线 (v_0 = 0)、余摆线。"
      ],
      "formula_key": "eq_s06_shift",
      "cues": [
        {
          "t": 248.732,
          "type": "blip"
        },
        {
          "t": 251.532,
          "type": "blip"
        }
      ]
    },
    {
      "id": "s07_02",
      "scene": "S07",
      "start": 258.555,
      "end": 263.772,
      "voice_start": 258.805,
      "voice_end": 263.122,
      "voice_dur": 4.317,
      "wav": "build/tts_cache/s07_02.wav",
      "subtitles": [
        "触发 STOP 继电器定格，Knob Zoom 五倍放大波谷！"
      ],
      "formula_key": "eq_s07_peaks",
      "cues": [
        {
          "t": 259.105,
          "type": "stop"
        },
        {
          "t": 260.205,
          "type": "dive"
        }
      ]
    },
    {
      "id": "s07_03",
      "scene": "S07",
      "start": 263.772,
      "end": 277.528,
      "voice_start": 264.072,
      "voice_end": 277.028,
      "voice_dur": 12.956,
      "wav": "build/tts_cache/s07_03.wav",
      "subtitles": [
        "琥珀游标实测：|y_max| = 2R = 2mE/(qB²)，",
        "最值速率 |v|_max = 2v_p = 2E/B，像素级验证精确吻合。"
      ],
      "formula_key": "eq_s07_peaks",
      "cues": [
        {
          "t": 264.472,
          "type": "cursor"
        },
        {
          "t": 267.872,
          "type": "cursor"
        }
      ]
    },
    {
      "id": "s08_01",
      "scene": "S08",
      "start": 277.528,
      "end": 290.637,
      "voice_start": 277.978,
      "voice_end": 290.287,
      "voice_dur": 12.309,
      "wav": "build/tts_cache/s08_01.wav",
      "subtitles": [
        "再接入重力场 m g（如水平 qE : 竖直 mg = 3 : 4）：",
        "两恒力合成为斜向等效重力 F_eq = qE + mg（5 份，偏角 36.9°）。"
      ],
      "formula_key": "eq_s08_feq",
      "cues": [
        {
          "t": 277.978,
          "type": "cut"
        },
        {
          "t": 280.778,
          "type": "bell_mid"
        }
      ]
    },
    {
      "id": "s08_02",
      "scene": "S08",
      "start": 290.637,
      "end": 301.401,
      "voice_start": 290.937,
      "voice_end": 301.001,
      "voice_dur": 10.064,
      "wav": "build/tts_cache/s08_02.wav",
      "subtitles": [
        "不必重背公式：将示波器刻度网格旋转 36.9° 对齐 F_eq，",
        "旋转系下方程依然是 dv'/dt - iω_c v' = -i F_eq/m！"
      ],
      "formula_key": "eq_s08_rotated",
      "cues": [
        {
          "t": 292.737,
          "type": "rotate_sweep"
        }
      ]
    },
    {
      "id": "s08_03",
      "scene": "S08",
      "start": 301.401,
      "end": 312.162,
      "voice_start": 301.651,
      "voice_end": 311.662,
      "voice_dur": 10.011,
      "wav": "build/tts_cache/s08_03.wav",
      "subtitles": [
        "粒子垂直于等效场斜向漂移 v_p = F_eq/(qB) 并叠加圆周，",
        "偏距极值直接照搬得出 d_max = 2m F_eq/(q²B²)。"
      ],
      "formula_key": "eq_s08_rotated",
      "cues": [
        {
          "t": 304.051,
          "type": "cursor"
        },
        {
          "t": 306.851,
          "type": "bell_chord"
        }
      ]
    },
    {
      "id": "s09_01",
      "scene": "S09",
      "start": 312.162,
      "end": 323.17,
      "voice_start": 312.562,
      "voice_end": 322.72,
      "voice_dur": 10.158,
      "wav": "build/tts_cache/s09_01.wav",
      "subtitles": [
        "镜头拉远：单磁场圆周、电磁摆线与等效场斜摆线，",
        "全部统一于同一方程：v(t) = v_p + (v_0 - v_p) e^{iω_c t}。"
      ],
      "formula_key": "eq_s01_master",
      "cues": [
        {
          "t": 312.562,
          "type": "pull"
        },
        {
          "t": 316.062,
          "type": "infinity"
        }
      ]
    },
    {
      "id": "s09_02",
      "scene": "S09",
      "start": 323.17,
      "end": 331.58,
      "voice_start": 323.42,
      "voice_end": 330.13,
      "voice_dur": 6.71,
      "wav": "build/tts_cache/s09_02.wav",
      "subtitles": [
        "看清特解与线性无关的叠加结构，",
        "千变万化的复合场，不过是这一行简洁方程。"
      ],
      "formula_key": "eq_s01_master",
      "cues": [
        {
          "t": 327.62,
          "type": "poweroff"
        }
      ]
    }
  ]
};
