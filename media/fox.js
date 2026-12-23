// the fox of the plugin (main.js, acFoxArt)
function acFoxArt() {
  let sd = 7;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const n2 = (v) => +v.toFixed(2);
  const inside = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    return c;
  };
  // strands inside a polygon; dir(x, y) says which way the fur lies there
  const comb = (P, n, len, dir) => {
    const xs = P.map((p) => p[0]);
    const ys = P.map((p) => p[1]);
    const X0 = Math.min(...xs);
    const X1 = Math.max(...xs);
    const Y0 = Math.min(...ys);
    const Y1 = Math.max(...ys);
    let d = "";
    for (let i = 0, k = 0; i < n && k < n * 8; k++) {
      const x = X0 + rnd() * (X1 - X0);
      const y = Y0 + rnd() * (Y1 - Y0);
      const a = dir(x, y) + (rnd() - 0.5) * 0.3;
      const l = len * (0.6 + rnd() * 0.8);
      const ex = Math.cos(a) * l;
      const ey = Math.sin(a) * l;
      if (!inside(P, x, y) || !inside(P, x + ex, y + ey)) continue;
      const b = (rnd() - 0.5) * 0.5 * l;
      d += `M${n2(x)} ${n2(y)}q${n2(ex / 2 - Math.sin(a) * b)} ${n2(ey / 2 + Math.cos(a) * b)} ${n2(ex)} ${n2(ey)}`;
      i++;
    }
    return d;
  };
  const fur = (P, n, len, dir, o = 1) =>
    `<path d="${comb(P, n, len, dir)}" fill="none" stroke="#8E3510" stroke-width="0.2" stroke-linecap="round" opacity="${0.42 * o}"/>` +
    `<path d="${comb(P, Math.round(n * 0.8), len * 1.1, dir)}" fill="none" stroke="#FFD9A8" stroke-width="0.22" stroke-linecap="round" opacity="${0.6 * o}"/>`;
  const whiteFur = (P, n, len, dir) => `<path d="${comb(P, n, len, dir)}" fill="none" stroke="#D9B79A" stroke-width="0.2" stroke-linecap="round" opacity="0.6"/>`;

  const LOWER = "C53.6 31.3 52.4 31.5 51.2 31.4 C52.4 33.5 53.9 34.9 55.9 35.7 C53.2 37 50.8 37 48.9 36.5 C49.3 38.2 50.1 39.4 51.2 40.4 C48 40.9 45.4 40.2 43.4 39 C40.4 42.8 36.6 45.4 32 45.4 C27.4 45.4 23.6 42.8 20.6 39 C18.6 40.2 16 40.9 12.8 40.4 C13.9 39.4 14.7 38.2 15.1 36.5 C13.2 37 10.8 37 8.1 35.7 C10.1 34.9 11.6 33.5 12.8 31.4 C11.6 31.5 10.4 31.3 8.6 30.4";
  const HEAD = "M8.6 30.4 C12.6 26.4 13.2 22.2 15.8 18.6 C19.4 13.6 25.4 11.4 32 11.6 C38.6 11.4 44.6 13.6 48.2 18.6 C50.8 22.2 51.4 26.4 55.4 30.4 " + LOWER + " Z";
  const MASK = "M8.6 30.4 C13.4 30.2 17 34.3 21.2 35.1 C25.4 35.7 28.4 33.6 29.8 29.8 C30.5 27.8 31 26.4 32 26.4 C33 26.4 33.5 27.8 34.2 29.8 C35.6 33.6 38.6 35.7 42.8 35.1 C47 34.3 50.6 30.2 55.4 30.4 " + LOWER + " Z";
  const headP = [[13, 27], [16, 19], [22, 14], [32, 12.6], [42, 14], [48, 19], [51, 27], [47, 31], [42, 33], [36, 32], [32, 26], [28, 32], [22, 33], [17, 31]];
  const cheekL = [[12, 32], [20, 36], [28, 36], [30, 43], [24, 41], [14, 38]];
  const cheekR = cheekL.map(([x, y]) => [64 - x, y]);
  const lie = (x, y) => Math.atan2(y - 9, (x - 32) * 1.25);
  const EAR = {
    out: "M14.4 23 C10.8 15 9.8 5.6 11.8 -0.6 C12.3 -2 13.5 -2.2 14.6 -1.1 C20 3.8 25.2 9.2 28.6 15.4 Z",
    tip: "M11.8 -0.6 C12.3 -2 13.5 -2.2 14.6 -1.1 C16.6 0.7 18.6 2.6 20.4 4.6 L18.6 5.2 L18.2 7.6 L16 6.4 L14.4 9.4 L13 7.4 L11 9 C10.7 5.6 10.9 2.2 11.8 -0.6 Z",
    inn: "M14.8 19.6 C12.9 13.8 12.7 7.8 13.6 3.8 C17.4 7 21.6 11.2 24.4 15.4 Z",
    tuft: "M15.6 20.6 C15.2 16.6 15.4 13.4 16.2 10.4 C17 12.4 17.4 13.6 17.6 15.2 C18.4 13.2 19 12.4 20 11.6 C20 13.6 20 14.6 19.8 16 C21 14.8 21.8 14.4 23 14.2 C22.4 16.4 20.6 18.8 15.6 20.6 Z",
  };
  const mir = (inner) => `<g class="fx" transform="translate(64 0) scale(-1 1)">${inner}</g>`;
  // the same drawing with every x turned over: the right eye must look where the left one looks
  const flip = (s) =>
    s
      .replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (q, x, y) => n2(64 - x) + " " + y)}"`)
      .replace(/ cx="([\d.]+)"/g, (_, x) => ` cx="${n2(64 - x)}"`);
  const ear = `<path d="${EAR.out}" fill="url(#acFoxFur)"/><path d="${EAR.out}" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.35"/><path d="${EAR.inn}" fill="url(#acFoxEar)"/><path d="${EAR.tuft}" fill="#FFF6EA"/><path d="${EAR.tip}" fill="url(#acFoxDark)"/><path d="M12.2 1.4 C12.4 0 13 -0.8 13.8 -0.6" fill="none" stroke="#B98A74" stroke-width="0.35" stroke-linecap="round" opacity="0.8"/>`;
  const head =
    `<path d="${HEAD}" fill="url(#acFoxFur)"/>${fur(headP, 95, 2.7, lie)}<path d="${HEAD}" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.4" stroke-linejoin="round"/>` +
    // a lighter blaze on the forehead and the bridge of the nose
    `<path d="M32 12.4 C34.6 15.6 35.2 20 34 26 C33.4 28.8 32.8 30.6 32 30.6 C31.2 30.6 30.6 28.8 30 26 C28.8 20 29.4 15.6 32 12.4 Z" fill="#FFC588" opacity="0.5"/>` +
    `<path d="${MASK}" fill="url(#acFoxCream)"/>${whiteFur(cheekL, 24, 2.2, (x, y) => Math.PI - 0.5 + (x - 20) * 0.04)}${whiteFur(cheekR, 24, 2.2, (x, y) => 0.5 + (x - 44) * 0.04)}` +
    `<path d="${HEAD}" fill="url(#acFoxShine)"/>`;
  const nose = `<path d="M28.9 35.2 C29 33.9 30.6 33.4 32 33.4 C33.4 33.4 35 33.9 35.1 35.2 C35.1 36.5 33.3 37.9 32 37.9 C30.7 37.9 28.9 36.5 28.9 35.2 Z" fill="url(#acFoxNose)"/><path d="M30.2 34.7 C30.8 34.2 31.8 34.1 32.6 34.3" fill="none" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.85"/>`;
  // one eye; k mirrors the lashes and the tilt
  const eyeShape = "M19.4 31 C19.7 27.2 22 24.6 25 24.6 C27.9 24.6 29.5 27.4 29.2 30.9 C28.9 33.9 27 35.4 24.5 35.4 C21.7 35.4 19.5 33.8 19.4 31 Z";
  const eye = (id) =>
    `<g clip-path="url(#acFoxClip${id})"><path d="${eyeShape}" fill="#FFFDF8"/><ellipse cx="24.6" cy="30.2" rx="4.3" ry="5" fill="url(#acFoxIris)"/><ellipse cx="24.6" cy="30.2" rx="4.3" ry="5" fill="none" stroke="#0C3B33" stroke-width="0.5"/><ellipse cx="24.7" cy="30.5" rx="2.15" ry="3" fill="#0B1513"/>` +
    `<g class="fox-pupil-shine"><circle cx="26.2" cy="28.1" r="1.45" fill="#fff"/><circle cx="23.2" cy="32.6" r="0.75" fill="#fff" opacity="0.9"/><path d="M21.9 33 C23.2 34.7 25.9 34.8 27.3 33" fill="none" stroke="#B9FFE0" stroke-width="0.6" stroke-linecap="round" opacity="0.85"/></g>` +
    `<path d="M19 28.6 C21 25.4 27 25 29.6 28.4 L29.6 23 L19 23 Z" fill="#7A2E10" opacity="0.22"/>` +
    `<g class="fox-lid"><path d="M17.5 14.5 L30.8 14.5 L30.8 24.6 C27.4 23.3 21.4 23.4 17.5 25.4 Z" fill="#E87B34"/><path d="M30.8 24.6 C27.4 23.3 21.4 23.4 17.5 25.4" fill="none" stroke="#3A1A10" stroke-width="0.9"/></g></g>` +
    `<path d="M19.2 31.4 C19.2 27.4 21.6 24.3 25 24.3 C27.5 24.3 29.1 26.2 29.4 28.8" fill="none" stroke="#2A120C" stroke-width="1.15" stroke-linecap="round"/><path d="M19.4 29.4 L17.2 28.1 M20.1 27.4 L18.3 25.6 M21.4 25.8 L20.2 23.9" stroke="#2A120C" stroke-width="0.75" stroke-linecap="round"/><path d="M21 34.6 C22.4 35.6 26 35.8 27.6 34.4" fill="none" stroke="#A8522A" stroke-width="0.4" stroke-linecap="round" opacity="0.7"/>`;
  const happy = '<path d="M19.8 31.6 C21.4 27.2 27.2 27.2 28.8 31.6"/><path d="M35.2 31.6 C36.8 27.2 42.6 27.2 44.2 31.6"/><path d="M19.8 31.6 L17.8 30.6 M20.6 29.8 L19 28.4 M44.2 31.6 L46.2 30.6 M43.4 29.8 L45 28.4" stroke-width="0.8"/>';
  const asleep = '<path d="M19.8 30 C21.6 33.2 26.8 33.2 28.6 30"/><path d="M35.4 30 C37.2 33.2 42.4 33.2 44.2 30"/><path d="M20.8 31.6 L19.2 32.8 M22.8 32.7 L22 34.2 M43.2 31.6 L44.8 32.8 M41.2 32.7 L42 34.2" stroke-width="0.75"/>';
  const tailA = "M38.6 58 C46.8 62.6 58 60.4 61.4 51 C63.8 44 62.8 36 58.9 30.4 L49.4 35.2 C52.4 41 51 46.8 40.2 49.4 Z";
  const tailB = "M58.9 30.4 C62.2 26 61.6 20 63.4 13.2 C57.4 14.8 51.6 18.8 49.4 24.6 C48 28.4 48.4 32 49.4 35.2 C52.6 34.6 56 33 58.9 30.4 Z";
  const tailP = [[41, 51], [51, 45], [51.6, 38], [58, 32], [62, 43], [59.6, 53], [51, 59.6], [42, 57]];
  const tipP = [[50, 33], [49.6, 26], [54, 22], [60.8, 23], [58.8, 29.6]];
  const upTail = (x, y) => (y > 50 ? -0.5 : -1.25 - (y < 36 ? 0.15 : 0));
  const strands = (list, col, w, o) => `<path d="${list}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const bodyD = "M24.4 40 C20.2 45.4 17.6 51.6 18.6 57.2 C19.1 60.4 21.4 61.9 24.4 61.9 L39.6 61.9 C42.6 61.9 44.9 60.4 45.4 57.2 C46.4 51.6 43.8 45.4 39.6 40 Z";
  const ruff = "M20.6 40.4 C20.4 44 19.8 46.2 21.4 49.4 C22.4 48.6 23 47.8 23.6 46.8 C23.8 49.6 24.6 51.6 26.2 53.4 C26.9 51.9 27.3 50.8 27.7 49.4 C28.6 52.4 30 54.8 32 57 C34 54.8 35.4 52.4 36.3 49.4 C36.7 50.8 37.1 51.9 37.8 53.4 C39.4 51.6 40.2 49.6 40.4 46.8 C41 47.8 41.6 48.6 42.6 49.4 C44.2 46.2 43.6 44 43.4 40.4 Z";
  const ruffTop = "M22.6 40.6 C22.8 43.4 23.4 45 24.8 46.8 C25.6 45.8 26 45.2 26.4 44.4 C27.2 47 28.2 48.6 29.6 50 C30.2 48.8 30.6 47.9 30.9 47 L32 49.6 L33.1 47 C33.4 47.9 33.8 48.8 34.4 50 C35.8 48.6 36.8 47 37.6 44.4 C38 45.2 38.4 45.8 39.2 46.8 C40.6 45 41.2 43.4 41.4 40.6 Z";
  const ruffP = [[23, 42], [41, 42], [40.6, 47], [36, 49], [32, 54.6], [28, 49], [23.4, 47]];
  const paw = (x) => `<path d="M${x - 2.3} 50.4 C${x - 2.7} 54.4 ${x - 2.7} 57.4 ${x - 3} 59.6 C${x - 3.2} 61.6 ${x - 1.8} 62.6 ${x} 62.6 C${x + 1.8} 62.6 ${x + 3.2} 61.6 ${x + 3} 59.6 C${x + 2.7} 57.4 ${x + 2.7} 54.4 ${x + 2.3} 50.4 Z" fill="url(#acFoxSock)"/><path d="M${x - 1} 60.4 L${x - 1.1} 62 M${x + 1} 60.4 L${x + 1.1} 62" stroke="#8A5B48" stroke-width="0.4" stroke-linecap="round"/><path d="M${x - 1.8} 58.6 C${x - 1.9} 59.6 ${x - 2} 60.2 ${x - 2} 60.8" fill="none" stroke="#A8745E" stroke-width="0.4" stroke-linecap="round" opacity="0.7"/>`;
  const g = (id, a, stops) => `<radialGradient id="acFox${id}" ${a}>${stops.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}"${p === undefined ? "" : ` stop-opacity="${p}"`}/>`).join("")}</radialGradient>`;
  const l = (id, a, stops) => g(id, a, stops).replace(/radialGradient/g, "linearGradient");
  const heart = "M0 1.9 C-3.4 -0.6 -2.6 -3.2 -1 -3.1 C-0.4 -3 0 -2.4 0 -2 C0 -2.4 0.4 -3 1 -3.1 C2.6 -3.2 3.4 -0.6 0 1.9 Z";
  const starP = "M0 -4 C0.5 -1.2 1.2 -0.5 4 0 C1.2 0.5 0.5 1.2 0 4 C-0.5 1.2 -1.2 0.5 -4 0 C-1.2 -0.5 -0.5 -1.2 0 -4 Z";
  return `
<svg class="ac-fox" viewBox="0 -10 64 74" aria-hidden="true">
  <defs>
    ${g("Fur", 'cx="42%" cy="18%" r="86%"', [[0, "#FFC27A"], [0.38, "#F78F3C"], [0.74, "#E5692A"], [1, "#B94415"]])}
    ${l("BodyFur", 'x1="0" y1="0" x2="0.2" y2="1"', [[0, "#EE7C33"], [0.6, "#D95E22"], [1, "#A63F14"]])}
    ${l("Tail", 'x1="0.1" y1="1" x2="0.7" y2="0"', [[0, "#B94415"], [0.45, "#EC7430"], [1, "#FFB266"]])}
    ${l("Cream", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#FFFFFF"], [0.6, "#FFF4E6"], [1, "#F3D9BF"]])}
    ${l("Sock", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#E06C2C"], [0.32, "#A14A22"], [0.55, "#5B2E20"], [1, "#3A1D17"]])}
    ${l("Dark", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#2E1713"], [0.7, "#4A251B"], [1, "#7A3A20"]])}
    ${l("Ear", 'x1="0" y1="0" x2="0.3" y2="1"', [[0, "#8A3B2C"], [0.5, "#E08C7E"], [1, "#FFD3C4"]])}
    ${g("Iris", 'cx="50%" cy="72%" r="74%"', [[0, "#C6FFD9"], [0.3, "#5FE0A6"], [0.62, "#1D9A78"], [1, "#0B4A44"]])}
    ${g("Nose", 'cx="42%" cy="22%" r="80%"', [[0, "#5A3A38"], [1, "#170B0A"]])}
    ${g("Blush", 'cx="50%" cy="50%" r="50%"', [[0, "#FF7F8F", 0.85], [1, "#FF7F8F", 0]])}
    ${g("Ground", 'cx="50%" cy="50%" r="50%"', [[0, "#4A2A18", 0.36], [1, "#4A2A18", 0]])}
    ${g("AO", 'cx="50%" cy="50%" r="50%"', [[0, "#6B2A10", 0.5], [1, "#6B2A10", 0]])}
    ${g("Shade", 'cx="42%" cy="24%" r="80%"', [[0.5, "#6E2208", 0], [1, "#6E2208", 0.5]])}
    ${g("Shine", 'cx="38%" cy="12%" r="42%"', [[0, "#FFF6E0", 0.6], [1, "#FFF6E0", 0]])}
    ${g("Gem", 'cx="38%" cy="30%" r="75%"', [[0, "#FFFFFF"], [0.35, "#FFFFFF", 0.35], [1, "#000000", 0.25]])}
    <clipPath id="acFoxClipA"><path d="${eyeShape}"/></clipPath>
    <clipPath id="acFoxClipB">${flip(`<path d="${eyeShape}"/>`)}</clipPath>
  </defs>
  <ellipse class="fox-ground" cx="35" cy="62.6" rx="20" ry="2.8" fill="url(#acFoxGround)"/>
  <g class="fox-all">
    <g class="fox-tail">
      <path d="${tailA}" fill="url(#acFoxTail)"/>${fur(tailP, 70, 3.6, upTail)}<path d="${tailA}" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.35"/>
      ${strands("M43 57.4 C51 59 57 55.6 58.8 48.4 M47 54.6 C52.6 53.6 55.4 49.6 56 44.4 M52.6 49.4 C54.6 46.4 55 42.4 54 38.6", "#FFCB92", 0.5, 0.75)}
      <g class="fox-tail-tip">
        <path d="${tailB}" fill="url(#acFoxTail)"/>${fur(tipP, 26, 3, () => -1.2)}
        <path d="M63.4 13.2 C57.4 14.8 52.4 18.2 50 23.2 C51.2 22.8 52 22.6 52.9 22.6 C52.8 24 52.9 25 53.3 26.2 C54.3 24.8 55 24.2 55.9 23.6 C56.3 25 56.8 26 57.6 27 C58.2 25.4 58.7 24.4 59.4 23.4 C60 24.2 60.5 24.7 61.2 25.2 C61.9 21.4 62.2 17.6 63.4 13.2 Z" fill="url(#acFoxCream)"/>
        ${strands("M61.6 15.6 C59.6 18 58.4 20.2 57.8 22.6 M58.6 16.6 C56.4 18.2 55 20 54.2 21.8 M62 18.4 C61.2 20 60.8 21.4 60.6 22.8", "#E4C5A8", 0.35, 0.8)}
      </g>
    </g>
    <g class="fox-body">
      <path d="${bodyD}" fill="url(#acFoxBodyFur)"/>${fur([[24, 43], [40, 43], [44.4, 55], [42, 60.6], [22, 60.6], [19.6, 55]], 46, 2.6, (x) => 1.57 + (x - 32) * -0.03)}<path d="${bodyD}" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.35"/>
      <path d="M19 56.4 C18.6 51.6 22.6 49.8 25.4 52.4 C27.4 54.6 26.6 59.4 24.2 61.9 C21.2 61.9 19.3 60 19 56.4 Z M45 56.4 C45.4 51.6 41.4 49.8 38.6 52.4 C36.6 54.6 37.4 59.4 39.8 61.9 C42.8 61.9 44.7 60 45 56.4 Z" fill="url(#acFoxFur)" stroke="#A8410F" stroke-width="0.3"/>
      ${paw(28.2)}${paw(35.8)}
      <path class="fox-chest" d="${ruff}" fill="url(#acFoxCream)"/>${whiteFur(ruffP, 26, 2.6, (x) => 1.57 + (x - 32) * -0.05)}
      <path class="fox-tuft" d="${ruffTop}" fill="#FFFDF9" stroke="#E8CDB2" stroke-width="0.25"/>
      <ellipse cx="32" cy="42.4" rx="12" ry="3" fill="url(#acFoxAO)" opacity="0.7"/>
      <g class="fox-gem">
        <path d="M24.4 43 C27 46.6 30 48 32 48.1 C34 48 37 46.6 39.6 43" fill="none" stroke="#D9A440" stroke-width="0.6"/><path d="M24.4 43 C27 46.6 30 48 32 48.1 C34 48 37 46.6 39.6 43" fill="none" stroke="#FFF0B8" stroke-width="0.2"/>
        <circle class="fox-gem-glow" cx="32" cy="50.4" r="5.2"/><circle class="fox-gem-glow" cx="32" cy="50.4" r="3.8"/><circle class="fox-gem-glow" cx="32" cy="50.4" r="2.6"/>
        <path class="fox-gem-stone" d="M32 47.7 L34.3 50 L32 53.8 L29.7 50 Z"/><path d="M32 47.7 L34.3 50 L32 53.8 L29.7 50 Z" fill="url(#acFoxGem)" stroke="#E2B04A" stroke-width="0.45" stroke-linejoin="round"/><path d="M29.7 50 L34.3 50 M31 50 L32 53.4 L33 50 M31 50 L32 47.9 L33 50" fill="none" stroke="#fff" stroke-width="0.16" opacity="0.8"/>
      </g>
      <g class="fox-book">
        <path d="M22.5 50 L32 52.2 L41.5 50 L41.5 57.4 L32 59.6 L22.5 57.4 Z" fill="#FFFDF6" stroke="#9A5A2A" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M32 52.2 L32 59.6" stroke="#C99A6A" stroke-width="0.7"/>
        <path d="M24.6 52.6 L30 53.8 M24.6 54.6 L30 55.8 M34 53.8 L39.4 52.6 M34 55.8 L39.4 54.6" stroke="#D9C3A4" stroke-width="0.55"/>
      </g>
      <g class="fox-cup">
        <path d="M26.6 50 L37.4 50 L36.6 57.4 C36.4 58.8 35.4 59.6 34 59.6 L30 59.6 C28.6 59.6 27.6 58.8 27.4 57.4 Z" fill="#FFF6E8" stroke="#C98A4A" stroke-width="0.7"/>
        <ellipse cx="32" cy="50.2" rx="5.2" ry="1.2" fill="#7A4524"/>
        <path d="M37.2 52 C40.4 52 40.2 56.8 36.9 56.6" fill="none" stroke="#C98A4A" stroke-width="1"/>
        <path class="fox-steam s1" d="M30.4 47.6 C29.4 45.6 31.4 44.6 30.4 42.6" fill="none" stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round"/>
        <path class="fox-steam s2" d="M33.8 47.6 C32.8 45.6 34.8 44.6 33.8 42.6" fill="none" stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round"/>
      </g>
    </g>
    <g class="fox-head">
      <g class="fox-ear l">${ear}</g>
      <g class="fox-ear r">${mir(ear)}</g>
      ${head}
      <path class="fox-rim" d="M15.6 20 C19 14.2 25.2 12 32 12.2" fill="none" stroke="#FFE9C4" stroke-width="0.7" stroke-linecap="round" opacity="0.85"/>
      <ellipse class="fox-blush" cx="17.6" cy="36.4" rx="4" ry="2.1" fill="url(#acFoxBlush)"/>
      <ellipse class="fox-blush" cx="46.4" cy="36.4" rx="4" ry="2.1" fill="url(#acFoxBlush)"/>
      <path class="fox-brow l" d="M19.2 22.6 C20.8 20.4 23.8 19.6 26.8 20.8 C24.2 20.9 21.6 21.6 19.2 22.6 Z" fill="#7A2A0C" stroke="#7A2A0C" stroke-width="0.45" stroke-linejoin="round"/>
      <path class="fox-brow r" d="M44.8 22.6 C43.2 20.4 40.2 19.6 37.2 20.8 C39.8 20.9 42.4 21.6 44.8 22.6 Z" fill="#7A2A0C" stroke="#7A2A0C" stroke-width="0.45" stroke-linejoin="round"/>
      <g class="fox-eyes">
        <g class="fox-eye l">${eye("A")}</g>
        <g class="fox-eye r">${flip(eye("B")).replace('cx="37.8" cy="28.1"', 'cx="40.9" cy="28.1"').replace('cx="40.8" cy="32.6"', 'cx="38" cy="32.6"')}</g>
      </g>
      <g class="fox-eyes-happy" fill="none" stroke="#2A120C" stroke-width="1.6" stroke-linecap="round">${happy}</g>
      <g class="fox-eyes-sleep" fill="none" stroke="#2A120C" stroke-width="1.35" stroke-linecap="round">${asleep}</g>
      <g class="fox-eyes-love"><g class="fx" transform="translate(24.4 30.8) scale(1.95)"><path d="${heart}" fill="#FF3D6E"/><path d="M-1.5 -2.1 C-1.9 -1.6 -1.9 -1 -1.6 -0.5" fill="none" stroke="#fff" stroke-width="0.4" stroke-linecap="round" opacity="0.9"/></g><g class="fx" transform="translate(39.6 30.8) scale(1.95)"><path d="${heart}" fill="#FF3D6E"/><path d="M-1.5 -2.1 C-1.9 -1.6 -1.9 -1 -1.6 -0.5" fill="none" stroke="#fff" stroke-width="0.4" stroke-linecap="round" opacity="0.9"/></g></g>
      <g class="fox-eye-wink" fill="none" stroke="#2A120C" stroke-width="1.6" stroke-linecap="round"><path d="M19.6 30 C21.4 33 27 33.2 28.8 30.6"/><path d="M20.4 31.4 L18.6 32.4 M22.2 32.5 L21.2 34" stroke-width="0.8"/></g>
      <g class="fox-eyes-star"><path transform="translate(24.6 30) scale(0.8)" d="${starP}" fill="#FFF7CF"/><path transform="translate(39.4 30) scale(0.8)" d="${starP}" fill="#FFF7CF"/></g>
      <g class="fox-glasses" fill="none" stroke="#C99A3A" stroke-width="0.85">
        <circle cx="24.3" cy="30.2" r="6.3"/><circle cx="39.7" cy="30.2" r="6.3"/>
        <path d="M30.6 29.6 C31.4 28.8 32.6 28.8 33.4 29.6 M18 29.4 L13.4 27.6 M46 29.4 L50.6 27.6"/>
        <path d="M20.6 27.2 L23 25.4 M36 27.2 L38.4 25.4" stroke="#fff" stroke-width="0.7" opacity="0.75" stroke-linecap="round"/>
      </g>
      <g class="fox-nose">${nose}</g>
      <path d="M32 37.9 L32 39.2" stroke="#4A1F14" stroke-width="0.6" stroke-linecap="round"/>
      <g fill="#B9835F"><circle cx="26.6" cy="38.4" r="0.36"/><circle cx="25.2" cy="37.4" r="0.36"/><circle cx="27.4" cy="37" r="0.36"/><circle cx="37.4" cy="38.4" r="0.36"/><circle cx="38.8" cy="37.4" r="0.36"/><circle cx="36.6" cy="37" r="0.36"/></g>
      <path d="M25.4 37.6 C20.6 36.8 15.6 37 10.8 38.4 M25.6 38.8 C21 39.4 16.8 40.8 13.2 43 M38.6 37.6 C43.4 36.8 48.4 37 53.2 38.4 M38.4 38.8 C43 39.4 47.2 40.8 50.8 43" fill="none" stroke="#FFFFFF" stroke-width="0.28" stroke-linecap="round" opacity="0.85"/>
      <g class="fox-mouth" fill="none" stroke="#4A1F14" stroke-width="0.85" stroke-linecap="round">
        <path class="fox-m-smile" d="M26.8 38.6 C27.8 41 31 41.4 32 39.2 C33 41.4 36.6 41.2 38.4 37.6 M38.4 37.6 L39.2 37.8"/>
        <path class="fox-m-flat" d="M27.8 40.4 C29.4 39.6 31 39.4 32 39.3 C33.4 39.4 35 39.8 36.4 40.8"/>
        <g class="fox-m-laugh"><path d="M26.4 38.7 C28.6 39.8 30.4 39.8 32 39.2 C33.6 39.8 35.4 39.8 37.6 38.7 C37.2 42.4 35 44.2 32 44.2 C29 44.2 26.8 42.4 26.4 38.7 Z" fill="#6B1420"/><path d="M28.6 42.6 C29.6 41.2 34.4 41.2 35.4 42.6 C34.6 43.7 33.4 44.1 32 44.1 C30.6 44.1 29.4 43.7 28.6 42.6 Z" fill="#FF7F8F" stroke="none"/><path d="M28 39.5 L28.7 41 L29.5 39.7 M34.5 39.7 L35.3 41 L36 39.5" fill="#fff" stroke="none"/></g>
      </g>
      <ellipse class="fox-mouth-open" cx="32" cy="41.2" rx="2" ry="2.3" fill="#6B1420" stroke="#4A1F14" stroke-width="0.6"/>
      <g class="fox-tear"><path d="M18.4 35.6 C17 37.8 16.8 38.8 17.6 39.6 C18.4 40.3 19.6 40 19.9 39 C20.1 38 19.4 36.8 18.4 35.6 Z" fill="#9BE4FF" stroke="#4FB4E0" stroke-width="0.25"/></g>
      <g class="fox-headphones">
        <path d="M12.4 29 C11 11.6 53 11.6 51.6 29" fill="none" stroke="#2B2536" stroke-width="2.8" stroke-linecap="round"/><path d="M13.6 24 C15 13.4 49 13.4 50.4 24" fill="none" stroke="#7C6CF2" stroke-width="0.6" stroke-linecap="round"/>
        <rect x="7.8" y="24.6" width="7.6" height="12" rx="3.5" fill="#3A3150" stroke="#A78BFA" stroke-width="0.8"/><rect x="48.6" y="24.6" width="7.6" height="12" rx="3.5" fill="#3A3150" stroke="#A78BFA" stroke-width="0.8"/>
        <circle cx="11.6" cy="30.6" r="1.9" fill="none" stroke="#E2B04A" stroke-width="0.6"/><circle cx="52.4" cy="30.6" r="1.9" fill="none" stroke="#E2B04A" stroke-width="0.6"/>
      </g>
      <g class="fox-umbrella">
        <path d="M8 1 C8 -12 56 -12 56 1 C52 -2 48 -2 44 1 C40 -2 36 -2 32 1 C28 -2 24 -2 20 1 C16 -2 12 -2 8 1 Z" fill="#D8344A" stroke="#8E1A30" stroke-width="0.6"/>
        <path d="M20 1 C23 -6 28 -8.6 32 -9 M44 1 C41 -6 36 -8.6 32 -9" fill="none" stroke="#8E1A30" stroke-width="0.5" opacity="0.8"/>
        <circle cx="32" cy="-9.2" r="0.8" fill="#E2B04A"/>
      </g>
      <g class="fox-leaf">
        <path d="M32 12.5 C28 8.6 28.6 3.4 34 1 C37 6 36 10.4 32 12.5 Z" fill="#6FBF5A" stroke="#3E7F34" stroke-width="0.5"/>
        <path d="M32 12.5 C32.4 9 33 6 34 2.6 M32.6 8.4 L30.4 6.6 M33 6.4 L35.2 6" fill="none" stroke="#3E7F34" stroke-width="0.45"/>
      </g>
    </g>
    <g class="fox-scarf">
      <path d="M19 41 C25 45.6 39 45.6 45 41 L46 45.6 C39 50 25 50 18 45.6 Z" fill="#B3263E" stroke="#7A1428" stroke-width="0.5"/>
      <path d="M38 46.8 L42.4 57 L37.4 57.8 L34.8 48 Z" fill="#B3263E" stroke="#7A1428" stroke-width="0.5"/>
      <path d="M20.6 43.8 C26 47.4 38 47.4 43.4 43.8 M36.4 50.6 L39.8 49.8 M37.4 54 L41 53.2" fill="none" stroke="#F2C14E" stroke-width="0.6"/>
    </g>
    <g class="fox-zzz" fill="#B794F4" font-family="'Segoe UI', sans-serif" font-weight="700">
      <text class="z1" x="50" y="8" font-size="7">z</text>
      <text class="z2" x="55" y="1" font-size="9">z</text>
    </g>
  </g>
  <g class="fox-curl">
    <g class="fox-curl-breathe">
      <path d="M9 60.5 C7 47.6 16 38.4 30.5 37.6 C46 36.8 57 43 58.6 52 C59.6 57.6 57 61.4 52.8 62.2 L13.6 62.4 C11.2 62.3 9.6 61.6 9 60.5 Z" fill="url(#acFoxBodyFur)"/>${fur([[12, 57], [15, 45], [30, 39.6], [47, 41], [56, 49], [56, 58], [40, 60], [20, 60]], 85, 3.4, (x, y) => 0.25 + (x - 32) * 0.03)}<path d="M9 60.5 C7 47.6 16 38.4 30.5 37.6 C46 36.8 57 43 58.6 52 C59.6 57.6 57 61.4 52.8 62.2 L13.6 62.4 C11.2 62.3 9.6 61.6 9 60.5 Z" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.35"/>
      <path d="M19 43 C26 39.2 38 38.8 47 42.2" fill="none" stroke="#FFE0B4" stroke-width="1" stroke-linecap="round" opacity="0.6"/>
      <ellipse cx="27" cy="56.5" rx="14" ry="3.8" fill="url(#acFoxAO)"/>
      <g class="fox-curl-headwrap">
        <g class="fx" transform="translate(24 50) rotate(-12) scale(0.56) translate(-32 -30)">
          <g class="fx" transform="rotate(-34 21 23)"><g class="fox-curl-ear l">${ear}</g></g>
          <g class="fx" transform="rotate(34 43 23)"><g class="fox-curl-ear r">${mir(ear)}</g></g>
          ${head}
          <ellipse cx="17.6" cy="36.4" rx="4.4" ry="2.4" fill="url(#acFoxBlush)" opacity="0.9"/><ellipse cx="46.4" cy="36.4" rx="4.4" ry="2.4" fill="url(#acFoxBlush)" opacity="0.9"/>
          <g class="fox-curl-eyes" fill="none" stroke="#2A120C" stroke-width="1.9" stroke-linecap="round">${asleep}</g>
          <g class="fox-curl-happy" fill="none" stroke="#2A120C" stroke-width="1.9" stroke-linecap="round">${happy}</g>
          <g class="fox-curl-peek">
            <ellipse cx="24.4" cy="31" rx="3.7" ry="2.8" fill="url(#acFoxIris)"/><ellipse cx="24.4" cy="31" rx="1.5" ry="2.2" fill="#0B1513"/><circle cx="25.6" cy="30" r="1" fill="#fff"/>
            <path d="M19.6 30.4 C21.6 27.8 27 27.8 29 30.4" fill="none" stroke="#2A120C" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="39.6" cy="31" rx="3.7" ry="2.8" fill="url(#acFoxIris)"/><ellipse cx="39.6" cy="31" rx="1.5" ry="2.2" fill="#0B1513"/><circle cx="40.8" cy="30" r="1" fill="#fff"/>
            <path d="M35 30.4 C37 27.8 42.4 27.8 44.4 30.4" fill="none" stroke="#2A120C" stroke-width="1.6" stroke-linecap="round"/>
          </g>
          ${nose}
          <path d="M28.6 39 C29.6 40.4 31.2 40.4 32 39.2 C32.8 40.4 34.4 40.4 35.4 39" fill="none" stroke="#4A1F14" stroke-width="0.9" stroke-linecap="round"/>
        </g>
      </g>
      <g class="fox-curl-paw">
        <ellipse cx="35" cy="55.4" rx="3.6" ry="2.2" fill="#3A1D17"/><path d="M34 54.6 L34 55.9 M36 54.6 L36 55.9" stroke="#8A5B48" stroke-width="0.4" stroke-linecap="round"/>
      </g>
      <g class="fox-curl-tail">
        <path d="M58 52.6 C59.2 61 49.6 64.4 34 64.2 C21 64 11 62.8 8.4 58.8 C11 55.6 16 54.8 22.4 55.2 C33 55.9 46.6 55.6 53.2 49.6 Z" fill="url(#acFoxTail)"/>${fur([[13, 58.6], [24, 56.4], [44, 56], [55, 52.6], [55.6, 58], [44, 62.6], [22, 62.4]], 60, 3.4, () => 3.05)}<path d="M58 52.6 C59.2 61 49.6 64.4 34 64.2 C21 64 11 62.8 8.4 58.8 C11 55.6 16 54.8 22.4 55.2 C33 55.9 46.6 55.6 53.2 49.6 Z" fill="url(#acFoxShade)" stroke="#A8410F" stroke-width="0.35"/>
        <g class="fox-curl-tip">
          <path d="M20.4 54.9 C15.4 53.4 9.4 53.4 7 56.2 C5.6 58.6 7.6 61.2 11.8 62.4 C12.2 61.2 12.8 60.4 13.8 59.8 C14 60.6 14.4 61.2 15 61.8 C15.6 60 16.4 59 17.6 58.2 C17.8 59 18 59.6 18.4 60.2 C18.6 58 19.2 56.2 20.4 54.9 Z" fill="url(#acFoxCream)"/>
          ${strands("M9 57 C11 56 13 55.8 15 56 M9.4 59 C11 58.2 12.4 57.8 14 57.8", "#E4C5A8", 0.35, 0.8)}
        </g>
      </g>
    </g>
    <g class="fox-curl-z" fill="#B794F4" font-family="'Segoe UI', sans-serif" font-weight="700">
      <text class="z1" x="36" y="41" font-size="6">z</text>
      <text class="z2" x="41" y="34" font-size="8">z</text>
    </g>
  </g>
  <g class="fox-fly">
    <g class="fx" transform="scale(1.7)"><g class="fox-fly-in">
      <path class="w1" d="M0 0 C-3.4 -4.4 -6.4 -2.6 -4.8 0.4 C-6 2.8 -2.6 3.8 0 0.6 Z" fill="#7CC4F5"/>
      <path class="w2" d="M0 0 C3.4 -4.4 6.4 -2.6 4.8 0.4 C6 2.8 2.6 3.8 0 0.6 Z" fill="#8A5CFF"/>
      <path d="M0 -1.8 L0 1.8" stroke="#2A1915" stroke-width="0.8" stroke-linecap="round"/>
    </g></g>
  </g>
</svg>`;
}

const FOX_SVG = acFoxArt();
function putFox(host, o) { host.innerHTML = FOX_SVG; const s = host.firstElementChild; if (o.acc) s.dataset.acc = o.acc; if (o.emo) s.dataset.emo = o.emo; s.style.setProperty("--fox-gem", o.gem); s.querySelectorAll(".fox-steam").forEach((e) => e.remove());
  if (o.look) s.querySelectorAll(".fox-pupil-shine, .fox-eye ellipse").forEach((n) => n.setAttribute("transform", `translate(${o.look[0]} ${o.look[1]})`)); return s; }
