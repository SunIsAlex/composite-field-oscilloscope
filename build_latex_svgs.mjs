import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const tex = new TeX({ packages: AllPackages });
const svg = new SVG({ fontCache: 'none' });
const html = mathjax.document('', { InputJax: tex, OutputJax: svg });

// Display equations (top-left HUD stage): explicit qB/m throughout, NEVER pre-baked omega_c
const FORMULAS = {
  eq_s01_master: String.raw`m\frac{dv}{dt} = iqBv + F_{\mathrm{const}} \;\Longrightarrow\; v(t) = v_p + (v_0 - v_p)\,e^{i\frac{qB}{m}t}`,
  eq_s02_newton: String.raw`m\frac{d\mathbf{v}}{dt} = q(\mathbf{v} \times \mathbf{B})`,
  eq_s02_coupled: String.raw`m\frac{dv_x}{dt} = -qB v_y,\qquad m\frac{dv_y}{dt} = +qB v_x`,
  eq_s02_second_order: String.raw`\frac{d^2 v_x}{dt^2} + \left(\frac{qB}{m}\right)^2 v_x = 0`,
  eq_s02_complex: String.raw`v = v_x + i v_y \;\Longrightarrow\; m\frac{dv}{dt} = iqBv`,
  eq_s03_guess_cos: String.raw`\frac{d^2}{dt^2}\cos\!\left(\frac{qB}{m}t\right) = -\left(\frac{qB}{m}\right)^2 \cos\!\left(\frac{qB}{m}t\right)`,
  eq_s03_guess_sin: String.raw`\frac{d^2}{dt^2}\sin\!\left(\frac{qB}{m}t\right) = -\left(\frac{qB}{m}\right)^2 \sin\!\left(\frac{qB}{m}t\right)`,
  eq_s03_sep: String.raw`m\frac{dv}{dt} = iqBv \;\Longrightarrow\; \frac{dv}{v} = i\frac{qB}{m}\,dt`,
  eq_s03_int: String.raw`\ln v = i\frac{qB}{m}t + C_0 \;\Longrightarrow\; v(t) = C\,e^{i\frac{qB}{m}t}`,
  eq_s03_euler: String.raw`e^{i\frac{qB}{m}t} = \cos\!\left(\frac{qB}{m}t\right) + i\sin\!\left(\frac{qB}{m}t\right)`,
  eq_s03_pos: String.raw`z(t) = \int v(t)\,dt = z_c + \frac{mC}{iqB}\,e^{i\frac{qB}{m}t} \;\Longrightarrow\; R = \frac{m v_0}{qB}`,
  eq_s04_indep_def: String.raw`k_1 \cos\!\left(\frac{qB}{m}t\right) + k_2 \sin\!\left(\frac{qB}{m}t\right) \equiv 0 \;\Longrightarrow\; k_1 = k_2 = 0`,
  eq_s04_eval_t0: String.raw`t = 0:\; k_1\cdot 1 + k_2\cdot 0 = 0 \implies k_1 = 0`,
  eq_s04_eval_tpi: String.raw`t = \frac{\pi m}{2qB}:\; k_1\cdot 0 + k_2\cdot 1 = 0 \implies k_2 = 0`,
  eq_s05_super_lin: String.raw`L(C_1 y_1 + C_2 y_2) = C_1 L(y_1) + C_2 L(y_2) = 0`,
  eq_s05_nonlinear: String.raw`(C_1 y_1 + C_2 y_2)^2 = C_1^2 y_1^2 + C_2^2 y_2^2 + 2C_1 C_2 y_1 y_2 \neq 0`,
  eq_s05_general_ic: String.raw`v_x(t) = C_1\cos\!\left(\frac{qB}{m}t\right) + C_2\sin\!\left(\frac{qB}{m}t\right),\quad (C_1,C_2)\leftrightarrow(v_{x0},v_{y0})`,
  eq_s06_inhom: String.raw`m\frac{dv}{dt} = iqBv - iqE`,
  eq_s06_particular: String.raw`\frac{dv_p}{dt} = 0 \;\Longrightarrow\; iqBv_p - iqE = 0 \;\Longrightarrow\; v_p = \frac{E}{B}`,
  eq_s06_shift: String.raw`u = v - v_p \;\Longrightarrow\; m\frac{du}{dt} = iqBu \;\Longrightarrow\; v(t) = \frac{E}{B} + \left(v_0 - \frac{E}{B}\right)e^{i\frac{qB}{m}t}`,
  eq_s07_peaks: String.raw`|y_{\max}| = 2R = \frac{2mE}{qB^2},\qquad |v|_{\max} = 2v_p = \frac{2E}{B}`,
  eq_s08_feq: String.raw`m\frac{dv}{dt} = iqBv + \underbrace{qE - img}_{F_{\mathrm{eq}}},\qquad v_p = \frac{F_{\mathrm{eq}}}{qB}`,
  eq_s08_rotated: String.raw`m\frac{dv'}{dt} = iqBv' - iF_{\mathrm{eq}} \;\Longrightarrow\; d_{\max} = \frac{2m F_{\mathrm{eq}}}{q^2 B^2}`,
  eq_s09_master: String.raw`v(t) = v_p + (v_0 - v_p)\,e^{i\frac{qB}{m}t}`,
  eq_s10_step1: String.raw`\mathbf{F}_{\mathrm{eq}} = q\mathbf{E} + m\mathbf{g},\qquad F_{\mathrm{eq}} = \sqrt{(qE)^2 + (mg)^2}`,
  eq_s10_step2: String.raw`\mathbf{v}_0 = \mathbf{v}_1 + \mathbf{v}_2,\quad q v_1 B = F_{\mathrm{eq}} \;\Longrightarrow\; v_1 = \frac{F_{\mathrm{eq}}}{qB}`,
  eq_s10_step3: String.raw`\mathbf{v}_2 = \mathbf{v}_0 - \mathbf{v}_1,\quad q v_2 B = m\frac{v_2^2}{R} \;\Longrightarrow\; R = \frac{m v_2}{qB},\; T = \frac{2\pi m}{qB}`,
  eq_s10_step4: String.raw`v_{\max} = v_1 + v_2,\quad v_{\min} = |v_1 - v_2|,\quad d_{\max} = 2R = \frac{2m F_{\mathrm{eq}}}{q^2 B^2}`,
};

const result = {};
for (const [key, latex] of Object.entries(FORMULAS)) {
  const node = html.convert(latex, { display: true });
  let svgStr = adaptor.innerHTML(node);
  if (!svgStr.includes('<svg') || !svgStr.includes('<path')) {
    throw new Error(`Empty or invalid MathJax SVG for key: ${key}`);
  }
  svgStr = svgStr.replace(/role="img" focusable="false"/g, '');
  result[key] = svgStr;
}

// Collect all inline $...$ formulas from beats.json subtitles & any diagram tokens
const beats = JSON.parse(fs.readFileSync(path.join(__dirname, 'beats.json'), 'utf8'));
const inlineExprs = new Set();
for (const b of beats.beats) {
  for (const ln of b.subtitles || []) {
    for (const m of ln.matchAll(/\$([^$]+)\$/g)) {
      inlineExprs.add(m[1]);
    }
  }
}

const inlineResult = {};
for (const expr of inlineExprs) {
  const node = html.convert(expr, { display: false });
  let svgStr = adaptor.innerHTML(node);
  if (!svgStr.includes('<svg') || !svgStr.includes('<path')) {
    throw new Error(`Empty or invalid inline MathJax SVG for expr: ${expr}`);
  }
  svgStr = svgStr.replace(/role="img" focusable="false"/g, '');
  const wEx = parseFloat((svgStr.match(/width="([\d.-]+)ex"/) || [])[1] || '4');
  const hEx = parseFloat((svgStr.match(/height="([\d.-]+)ex"/) || [])[1] || '2');
  const vaEx = parseFloat((svgStr.match(/vertical-align:\s*([\d.-]+)ex/) || [])[1] || '0');
  inlineResult[expr] = { svg: svgStr, wEx, hEx, vaEx };
}

const outPath = path.join(__dirname, 'latex_svgs.js');
fs.writeFileSync(
  outPath,
  `window.__LATEX_SVGS__ = ${JSON.stringify(result, null, 2)};\n` +
    `window.__INLINE_LATEX__ = ${JSON.stringify(inlineResult, null, 2)};\n`,
  'utf8'
);
console.log(
  `Generated ${Object.keys(result).length} display + ${Object.keys(inlineResult).length} inline MathJax SVGs -> ${outPath}`
);
