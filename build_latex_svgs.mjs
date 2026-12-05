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

const FORMULAS = {
  eq_s01_master: String.raw`v(t) = v_p + (v_0 - v_p)\,e^{i\omega_c t}`,
  eq_s02_lorentz: String.raw`\mathbf{F}_B = q(\mathbf{v} \times \mathbf{B}),\quad R = \frac{mv}{qB}`,
  eq_s02_coupled: String.raw`\dot{v}_x = -\omega_c v_y,\quad \dot{v}_y = +\omega_c v_x,\quad \omega_c = \frac{qB}{m}`,
  eq_s02_second_order: String.raw`\ddot{v}_x + \omega_c^2 v_x = 0`,
  eq_s02_complex: String.raw`v = v_x + i v_y \;\Longrightarrow\; \dot{v} = i\omega_c v`,
  eq_s03_guess_cos: String.raw`\frac{d^2}{dt^2}\bigl[\cos(\omega_c t)\bigr] = -\omega_c^2 \cos(\omega_c t)`,
  eq_s03_guess_sin: String.raw`\frac{d^2}{dt^2}\bigl[\sin(\omega_c t)\bigr] = -\omega_c^2 \sin(\omega_c t)`,
  eq_s03_sep: String.raw`\frac{dv}{dt} = i\omega_c v \;\Longrightarrow\; \frac{dv}{v} = i\omega_c\,dt`,
  eq_s03_int: String.raw`\ln v = i\omega_c t + C_0 \;\Longrightarrow\; v(t) = C e^{i\omega_c t}`,
  eq_s03_euler: String.raw`e^{i\omega_c t} = \cos(\omega_c t) + i\sin(\omega_c t)`,
  eq_s04_indep_def: String.raw`k_1 \cos(\omega_c t) + k_2 \sin(\omega_c t) \equiv 0 \;\Longrightarrow\; k_1 = k_2 = 0`,
  eq_s04_eval_t0: String.raw`t = 0:\; k_1\cdot 1 + k_2\cdot 0 = 0 \implies k_1 = 0`,
  eq_s04_eval_tpi: String.raw`t = \frac{\pi}{2\omega_c}:\; k_1\cdot 0 + k_2\cdot 1 = 0 \implies k_2 = 0`,
  eq_s05_super_lin: String.raw`L(C_1 y_1 + C_2 y_2) = C_1 L(y_1) + C_2 L(y_2) = 0`,
  eq_s05_nonlinear: String.raw`(C_1 y_1 + C_2 y_2)^2 = C_1^2 y_1^2 + C_2^2 y_2^2 + 2C_1 C_2 y_1 y_2 \neq 0`,
  eq_s05_general_ic: String.raw`v_x(t) = C_1\cos(\omega_c t) + C_2\sin(\omega_c t),\quad C_1, C_2 \leftrightarrow (v_{x0}, v_{y0})`,
  eq_s06_inhom: String.raw`\dot{v} - i\omega_c v = -i a_E,\qquad a_E = \frac{qE}{m}`,
  eq_s06_particular: String.raw`\dot{v}_p = 0 \;\Longrightarrow\; -i\omega_c v_p = -i a_E \;\Longrightarrow\; v_p = \frac{E}{B}`,
  eq_s06_shift: String.raw`u = v - v_p \;\Longrightarrow\; v(t) = v_p + (v_0 - v_p)\,e^{i\omega_c t}`,
  eq_s07_peaks: String.raw`|y_{\max}| = 2R = \frac{2mE}{qB^2},\qquad |v|_{\max} = 2v_p = \frac{2E}{B}`,
  eq_s08_feq: String.raw`\mathbf{F}_{\mathrm{eq}} = q\mathbf{E} + m\mathbf{g} = m\mathbf{g}_{\mathrm{eq}},\qquad v_p = \frac{F_{\mathrm{eq}}}{qB}`,
  eq_s08_rotated: String.raw`\dot{v}' - i\omega_c v' = -i\frac{F_{\mathrm{eq}}}{m} \;\Longrightarrow\; d_{\max} = \frac{2m F_{\mathrm{eq}}}{q^2 B^2}`,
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

const outPath = path.join(__dirname, 'latex_svgs.js');
fs.writeFileSync(outPath, `window.__LATEX_SVGS__ = ${JSON.stringify(result, null, 2)};\n`, 'utf8');
console.log(`Generated ${Object.keys(result).length} MathJax SVGs -> ${outPath}`);
