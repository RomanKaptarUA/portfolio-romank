// Фонове світло: м'яка складка з одним різким краєм і плівковим зерном (WebGL)
(() => {
  const canvas = document.querySelector('.light');
  const gl = canvas.getContext('webgl', { antialias: false, depth: false });
  if (!gl) return; // без WebGL лишається просто темний фон

  const vertex = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
  const fragment = `
    precision highp float;
    uniform vec2 size, elbow, side;
    uniform float unit, time, wide;
    uniform vec3 tint;

    float softMin(float a, float b, float k) {
      float h = max(k - abs(a - b), 0.) / k;
      return min(a, b) - h * h * k * .25;
    }
    float bell(float x) { return exp(-x * x); }
    float grain(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * .1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
      vec2 q = (p - elbow * size) / unit * side;
      // складка лише погойдується, тож не напливає на текст
      q += vec2(.13 * sin(q.y * 2.9 + .5 + .45 * sin(time * .31)), .10 * sin(q.x * 2.7 + 1. + .45 * sin(time * .23)));

      float d = softMin(q.x, q.y, .42);  // відстань до краю складки
      float s = q.x - q.y;               // положення вздовж краю
      float w = mix(.085, .062, wide) + .03 * sin(s * 2.6 + .6 + .5 * sin(time * .27));

      // Світлий бік: від блідого краю через рожевий і сірий до основного кольору
      float t = max(-d, 0.) / w;
      vec3 lit = mix(vec3(.74, .78, .71), vec3(.66, .58, .67), smoothstep(.35, 1.05, t));
      lit = mix(lit, vec3(.49, .51, .66), smoothstep(.9, 1.7, t));
      lit = mix(lit, tint * 1.05, smoothstep(1.5, 3., t));
      lit *= 1. - smoothstep(1.6, 5.2, t);
      lit *= .72 + .28 * sin(s * 3.1 + 1.2 + .6 * sin(time * .37));

      // Темний бік: тінь біля краю, далі глибокий колір
      float i = max(d, 0.);
      vec3 dark = tint * smoothstep(.02, .26, i) * bell(i / .42) * .62 * bell((s + .1) / .75);

      float soft = mix(.003, .11, smoothstep(.2, .95, abs(s)));
      vec3 color = mix(lit, dark, smoothstep(-soft, soft, d));

      color *= bell(s / 1.05);           // кінці складки гаснуть
      vec2 uv = p / size;
      if (wide > .5) color *= 1. - smoothstep(.36, .55, uv.x) * .94;
      else color *= 1. - smoothstep(.30, .60, uv.y) * .93;
      if (wide < .5) color *= 1. - smoothstep(.8, 1., uv.y);

      color += vec3(.0196, .0196, .0314);
      color *= .93 + .14 * grain(floor(gl_FragCoord.xy));
      gl_FragColor = vec4(color, 1.);
    }`;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const u = { size: uniform('size'), elbow: uniform('elbow'), side: uniform('side'), unit: uniform('unit'), time: uniform('time'), wide: uniform('wide'), tint: uniform('tint') };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wideScreen = matchMedia('(min-width: 901px)');
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const base = parse('#4a45c4');
  let tint = [...base], goal = base, visible = true, request = 0, last = 0, clock = 0;

  function paint() {
    const wide = wideScreen.matches;
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform2f(u.elbow, ...(wide ? [.35, .69] : [.5, .3]));
    gl.uniform2f(u.side, ...(wide ? [-1, -1] : [1, 1]));
    gl.uniform1f(u.unit, wide ? canvas.height : Math.max(canvas.height * .8, canvas.width));
    gl.uniform1f(u.wide, wide ? 1 : 0);
    gl.uniform1f(u.time, clock);
    gl.uniform3f(u.tint, ...tint);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // До 30 кадрів на секунду і лише поки світло видно
  function loop(now) {
    request = requestAnimationFrame(loop);
    if (now - last < 32) return;
    clock += Math.min(now - last, 100) / 1000;
    last = now;
    tint = tint.map((v, i) => v + (goal[i] - v) * .07);
    paint();
  }
  function update() {
    const run = visible && !document.hidden && !reduced.matches;
    if (run && !request) request = requestAnimationFrame(loop);
    if (!run && request) { cancelAnimationFrame(request); request = 0; }
  }

  new ResizeObserver(() => {
    const scale = Math.min(1, 1600 / canvas.clientWidth) * Math.min(devicePixelRatio || 1, wideScreen.matches ? 1 : 1.5);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);

  // Світло набуває кольору проєкту, на який навели
  document.querySelectorAll('[data-tint]').forEach((project) => {
    const color = parse(project.dataset.tint);
    project.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') goal = color; });
    project.addEventListener('pointerleave', () => { goal = base; });
  });
})();
