// Light on a dark ground. Everything drawn is one shape, a line with round
// ends and soft edges, many at once; what was drawn before fades and drifts
// behind it, and what is bright spills over.

const VERTEX = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec4 ends;   // x0 y0 x1 y1
layout(location=2) in vec4 paint;  // r g b, light
layout(location=3) in vec2 size;   // half as thick, how soft
uniform float aspect;
out vec2 at; flat out vec2 a, b; flat out vec4 ink; flat out vec2 s;
void main() {
  a = ends.xy; b = ends.zw; ink = paint; s = size;
  vec2 d = b - a; float n = length(d); d = n > 1e-5 ? d / n : vec2(1, 0);
  float r = size.x + size.y;
  at = mix(a, b, corner.x * .5 + .5) + d * corner.x * r + vec2(-d.y, d.x) * corner.y * r;
  gl_Position = vec4(at.x / aspect, at.y, 0, 1);
}`;
const LINE = `#version 300 es
precision highp float;
in vec2 at; flat in vec2 a, b; flat in vec4 ink; flat in vec2 s; out vec4 o;
void main() {
  vec2 p = at - a, d = b - a;
  float h = clamp(dot(p, d) / max(dot(d, d), 1e-9), 0., 1.);
  float x = length(p - d * h) - s.x;
  float k = 1. - smoothstep(0., s.y, x);
  o = vec4(ink.rgb * ink.a * k * k, 1.);
}`;
const FULL = `#version 300 es
layout(location=0) in vec2 corner; out vec2 uv;
void main() { uv = corner * .5 + .5; gl_Position = vec4(corner, 0, 1); }`;
const FADE = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D past, now; uniform vec4 move; uniform float keep, aspect; out vec4 o;
void main() {
  vec2 p = (uv - .5) * vec2(aspect, 1.);
  float c = cos(move.y), s = sin(move.y);
  p = mat2(c, -s, s, c) * p / move.x + move.zw;
  vec2 q = p / vec2(aspect, 1.) + .5;
  vec3 x = all(lessThan(abs(q - .5), vec2(.5))) ? texture(past, q).rgb : vec3(0);
  // (The brighter of the two, not both: a light that stands still does not burn.)
  o = vec4(max(max(x * keep - .0008, 0.), texture(now, uv).rgb), 1);
}`;
const BLUR = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D from; uniform vec2 by; out vec4 o;
void main() {
  vec3 x = texture(from, uv).rgb * .227;
  x += (texture(from, uv + by * 1.385).rgb + texture(from, uv - by * 1.385).rgb) * .316;
  x += (texture(from, uv + by * 3.231).rgb + texture(from, uv - by * 3.231).rgb) * .0703;
  o = vec4(x, 1);
}`;
const LAST = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D now, past, near, far; uniform vec3 low, high; uniform vec2 shake; uniform float t, aspect, split; out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + t) * 43758.5453); }
void main() {
  vec2 q = uv + shake;
  vec2 d = (uv - .5) * split;
  vec3 x = vec3(texture(now, q + d).r, texture(now, q).g, texture(now, q - d).b);
  x += texture(past, q).rgb * .5 + texture(near, q).rgb * .42 + texture(far, q).rgb * .55;
  vec2 c = (uv - .5) * vec2(aspect, 1.);
  vec3 ground = mix(low, high, smoothstep(0., 1.1, uv.y + .25 * sin(uv.x * 3. + t * .05))) * (1. - .55 * dot(c, c));
  x = ground + x;
  x = 1. - exp(-x * 1.35);
  o = vec4(x + (hash(gl_FragCoord.xy) - .5) * .018, 1);
}`;

export class Light {
  constructor(canvas) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no WebGL2");
    Object.assign(this, { gl, canvas, most: 6000, n: 0, aspect: 1, up: 0 });
    this.half = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    const program = (v, f) => {
      const p = gl.createProgram();
      for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(kind);
        gl.shaderSource(s, text); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "a shader did not compile");
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "a program did not link");
      const at = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); }
      return { p, at };
    };
    [this.line_, this.fade, this.blur, this.last] = [program(VERTEX, LINE), program(FULL, FADE), program(FULL, BLUR), program(FULL, LAST)];
    this.data = new Float32Array(this.most * 10);
    this.shapes = gl.createVertexArray();
    gl.bindVertexArray(this.shapes);
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    [[1, 4, 0], [2, 4, 16], [3, 2, 32]].forEach(([i, n, from]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, from); gl.vertexAttribDivisor(i, 1); });
    this.whole = gl.createVertexArray();
    gl.bindVertexArray(this.whole);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  target(w, h) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (this.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h };
  }

  /** As large as its canvas is on the page, up to `sharp` dots to a pixel. */
  fit(sharp = 1.5) {
    const { gl, canvas } = this;
    const k = Math.min(devicePixelRatio || 1, sharp);
    const [w, h] = [Math.max(2, Math.round(canvas.clientWidth * k)), Math.max(2, Math.round(canvas.clientHeight * k))];
    if (canvas.width === w && canvas.height === h && this.now) return;
    canvas.width = w; canvas.height = h;
    this.aspect = w / h;
    for (const x of [this.now, this.past, this.next, ...(this.near ?? []), ...(this.far ?? [])]) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }
    this.now = this.target(w, h);
    const [a, b] = [w >> 1, h >> 1].map((x) => Math.max(1, x));
    this.past = this.target(a, b); this.next = this.target(a, b);
    const part = (n) => [0, 1].map(() => this.target(Math.max(1, Math.round(w / n)), Math.max(1, Math.round(h / n))));
    this.near = part(4); this.far = part(14);
  }

  /** A line from one place to another; up is 1, down -1, the sides are at `aspect`. */
  line(x0, y0, x1, y1, thick, ink, light = 1, blur = 0.004) {
    if (this.n >= this.most || !(light > 0.002)) return;
    const d = this.data, i = this.n++ * 10;
    d[i] = x0; d[i + 1] = y0 + this.up; d[i + 2] = x1; d[i + 3] = y1 + this.up;
    d[i + 4] = ink[0]; d[i + 5] = ink[1]; d[i + 6] = ink[2]; d[i + 7] = light;
    d[i + 8] = thick; d[i + 9] = blur;
  }
  dot(x, y, r, ink, light = 1, blur = r) { this.line(x, y, x, y, r, ink, light, blur); }

  use({ p, at }, to, textures, values) {
    const { gl } = this;
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.f ?? null);
    gl.viewport(0, 0, to?.w ?? this.canvas.width, to?.h ?? this.canvas.height);
    Object.entries(textures).forEach(([name, x], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(at[name], i); });
    for (const [name, v] of Object.entries(values)) if (at[name]) { if (typeof v === "number") gl.uniform1f(at[name], v); else gl[`uniform${v.length}f`](at[name], ...v); }
    gl.bindVertexArray(this.whole);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Shows what was drawn. `keep` is how much of the past stays, `move` its growing, turning and drifting. */
  show({ keep = 0.9, move = [1, 0, 0, 0], low = [0.01, 0.01, 0.02], high = [0.02, 0.02, 0.05], shake = [0, 0], split = 0.002, t = 0 }) {
    const { gl, aspect } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.now.f);
    gl.viewport(0, 0, this.now.w, this.now.h);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.n) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(this.line_.p); gl.uniform1f(this.line_.at.aspect, aspect);
      gl.bindVertexArray(this.shapes);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * 10);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
      gl.disable(gl.BLEND);
      this.n = 0;
    }
    this.use(this.fade, this.next, { past: this.past, now: this.now }, { keep, move, aspect });
    [this.past, this.next] = [this.next, this.past];
    for (const [pair, from] of [[this.near, this.past], [this.far, this.near[0]]]) {
      this.use(this.blur, pair[1], { from }, { by: [1 / pair[1].w, 0] });
      this.use(this.blur, pair[0], { from: pair[1] }, { by: [0, 1 / pair[0].h] });
    }
    this.use(this.last, null, { now: this.now, past: this.past, near: this.near[0], far: this.far[0] }, { low, high, shake, split, t: t % 1000, aspect });
  }
}
