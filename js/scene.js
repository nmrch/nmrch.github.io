/**
 * Ink background.
 *
 * The page is dark and still until the pointer moves. Moving it lays down
 * ink in a small off-screen buffer; every frame that buffer is carried along
 * a slow swirling flow, bleeds outwards a little and fades. A second pass
 * draws it as flat electric-blue ink with a fine black pen line. Surface
 * tension pulls thin parts of a stroke apart, so bits of ink pinch off the
 * main stroke and drift away as separate blobs before drying up.
 *
 *   sim pass      previous ink -> advect, bleed, fade, add the new stroke
 *   display pass  ink density  -> threshold into flat cel-shaded tones
 *
 * When the ink has faded and the pointer is idle the loop stops completely.
 * No WebGL or reduced motion: the background simply stays dark.
 *
 * Tuning: INK (colour), FADE / BLEED / RADIUS below.
 */
(() => {
  "use strict";

  const root = document.querySelector("[data-scene]");
  const canvas = root?.querySelector("canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl) return;

  const INK = [0.07, 0.36, 1.0]; // electric blue, linear-ish RGB
  const FADE = 0.004;            // how fast ink disappears (per frame)
  const BLEED = 0.45;            // how fast ink spreads into its surroundings
  const TENSION = 0.14;          // how strongly ink beads up and splits into blobs
  const RADIUS = 0.03;           // stroke width, as a fraction of screen height
  const IDLE_FRAMES = 420;       // keep simulating this long after the last move

  const NOISE = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s;
}`;

  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  const SIM = `
precision highp float;
uniform sampler2D u_prev;
uniform vec2 u_res;
uniform float u_aspect;
uniform float u_time;
uniform vec2 u_from;
uniform vec2 u_to;
uniform float u_force;
${NOISE}

float flowField(vec2 p) { return noise(p * 2.6 + vec2(0.0, u_time * 0.12)); }

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2(uv.x * u_aspect, uv.y);

  // A divergence-free swirl (the curl of a noise field) carries the ink.
  float e = 0.01;
  vec2 flow = vec2(flowField(p + vec2(0.0, e)) - flowField(p - vec2(0.0, e)),
                   flowField(p - vec2(e, 0.0)) - flowField(p + vec2(e, 0.0))) / (2.0 * e);
  vec2 src = uv - flow * 0.0013 / vec2(u_aspect, 1.0);

  vec2 t = 1.0 / u_res;
  float d = texture2D(u_prev, src).r;
  float n1 = texture2D(u_prev, src + vec2(t.x, 0.0)).r, n2 = texture2D(u_prev, src - vec2(t.x, 0.0)).r;
  float n3 = texture2D(u_prev, src + vec2(0.0, t.y)).r, n4 = texture2D(u_prev, src - vec2(0.0, t.y)).r;
  float n5 = texture2D(u_prev, src + t).r, n6 = texture2D(u_prev, src - t).r;
  float n7 = texture2D(u_prev, src + vec2(t.x, -t.y)).r, n8 = texture2D(u_prev, src + vec2(-t.x, t.y)).r;

  // Smooth spreading: blend towards the neighbourhood average.
  float avg = (n1 + n2 + n3 + n4) * 0.2 + (n5 + n6 + n7 + n8) * 0.05;
  d = mix(d, avg, ${BLEED.toFixed(3)});

  // Surface tension (an Allen-Cahn term): ink above the edge level is pulled
  // up, ink below it is pulled down. Edges stay crisp and smooth, and thin
  // necks of ink lose the fight first, so strokes pinch off into separate
  // blobs instead of fading evenly.
  d += ${TENSION.toFixed(3)} * d * (1.0 - d) * (d - 0.3);
  d = d * 0.99 - ${FADE.toFixed(4)};

  // The new stroke: a soft line from where the pointer was to where it is.
  vec2 a = vec2(u_from.x * u_aspect, u_from.y);
  vec2 b = vec2(u_to.x * u_aspect, u_to.y);
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  float dist = length(p - a - ab * h);
  d += u_force * exp(-dist * dist / ${(RADIUS * RADIUS).toFixed(5)});

  gl_FragColor = vec4(vec3(clamp(d, 0.0, 1.0)), 1.0);
}`;

  const SHOW = `
precision highp float;
uniform sampler2D u_ink;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_color;
${NOISE}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 base = vec3(0.020, 0.024, 0.031);

  // Flat ink with a smooth edge that wobbles very slightly, a touch of
  // pooled pigment at the rim, and one fine black pen line just inside it.
  float d = texture2D(u_ink, uv).r;
  float v = d + (noise(p * 5.0 + vec2(0.0, u_time * 0.3)) - 0.5) * 0.03;
  float aa = 0.015;

  float body = smoothstep(0.26, 0.26 + aa, v);
  if (body <= 0.001) { gl_FragColor = vec4(base, 1.0); return; }

  vec3 black = vec3(0.012, 0.014, 0.02);
  float rim = 1.0 - smoothstep(0.27, 0.42, v);
  float line = smoothstep(0.30, 0.30 + aa, v) * (1.0 - smoothstep(0.318, 0.318 + aa, v));
  vec3 col = mix(u_color, u_color * 0.6, rim);
  col = mix(col, black, line);
  gl_FragColor = vec4(mix(base, col, body), 1.0);
}`;

  const program = (fragment) => {
    const make = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vs = make(gl.VERTEX_SHADER, VERT);
    const fs = make(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "a");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    const uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(prog, i);
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, uniforms };
  };

  const sim = program(SIM);
  const show = program(SHOW);
  if (!sim || !show) return;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ------------------------------------------------------------------ state */

  let width = 1;
  let height = 1;
  let simW = 1;
  let simH = 1;
  let targets = []; // two textures we alternate between: read one, write the other
  let frame = 0;
  let idle = IDLE_FRAMES;
  let time = 0;
  let force = 0;
  // tx/ty is where the pointer really is; x/y glides after it so strokes are smooth curves.
  const pointer = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, tx: 0.5, ty: 0.5, seen: false };

  const makeTarget = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, simW, simH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, fbo };
  };

  const draw = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(show.prog);
    gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
    gl.uniform1i(show.uniforms.u_ink, 0);
    gl.uniform2f(show.uniforms.u_res, width, height);
    gl.uniform1f(show.uniforms.u_time, time);
    gl.uniform3f(show.uniforms.u_color, INK[0], INK[1], INK[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
    width = Math.max(1, Math.round(canvas.clientWidth * scale));
    height = Math.max(1, Math.round(canvas.clientHeight * scale));
    canvas.width = width;
    canvas.height = height;
    // The ink itself lives in a much smaller buffer: it is soft anyway.
    simH = 320;
    simW = Math.max(1, Math.round((simH * width) / height));
    for (const t of targets) { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.fbo); }
    targets = [makeTarget(), makeTarget()];
    draw();
  };

  const step = () => {
    frame = 0;
    time += 1 / 60;

    // Glide towards the real pointer. Faster movement lays down more ink,
    // and the amount itself eases in and out so nothing pops.
    pointer.x += (pointer.tx - pointer.x) * 0.16;
    pointer.y += (pointer.ty - pointer.y) * 0.16;
    const speed = Math.hypot((pointer.x - pointer.px) * (width / height), pointer.y - pointer.py);
    const moving = speed > 0.0004;
    force += ((moving ? Math.min(0.42, 0.1 + speed * 4) : 0) - force) * 0.25;
    // The pen lays ink down unevenly; the thin spots are where bits break off.
    const flow = 0.45 + 0.9 * (0.5 + 0.5 * Math.sin(time * 23) * Math.sin(time * 9.7 + 1.3));

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1].fbo);
    gl.viewport(0, 0, simW, simH);
    gl.useProgram(sim.prog);
    gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
    gl.uniform1i(sim.uniforms.u_prev, 0);
    gl.uniform2f(sim.uniforms.u_res, simW, simH);
    gl.uniform1f(sim.uniforms.u_aspect, simW / simH);
    gl.uniform1f(sim.uniforms.u_time, time);
    gl.uniform2f(sim.uniforms.u_from, pointer.px, pointer.py);
    gl.uniform2f(sim.uniforms.u_to, pointer.x, pointer.y);
    gl.uniform1f(sim.uniforms.u_force, force * flow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    targets.reverse();

    pointer.px = pointer.x;
    pointer.py = pointer.y;
    idle = moving ? 0 : idle + 1;

    draw();
    start();
  };

  const start = () => {
    if (frame || document.hidden || idle >= IDLE_FRAMES) return;
    frame = requestAnimationFrame(step);
  };

  /* ----------------------------------------------------------------- wiring */

  window.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = (e.clientX - rect.left) / rect.width;
    pointer.ty = 1 - (e.clientY - rect.top) / rect.height;
    if (!pointer.seen) {
      pointer.seen = true;
      pointer.x = pointer.px = pointer.tx;
      pointer.y = pointer.py = pointer.ty;
    }
    idle = 0;
    start();
  }, { passive: true });

  // Sit further back behind the reading sections than behind the hero.
  document.addEventListener("window:change", (e) => root.classList.toggle("is-dim", (e.detail.index || 0) > 0));
  document.addEventListener("visibilitychange", start);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(frame); });
  new ResizeObserver(resize).observe(canvas);

  resize();
  root.classList.add("is-ready");
})();
