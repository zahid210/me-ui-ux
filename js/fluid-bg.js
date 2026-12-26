const canvas = document.getElementById('fluid-bg');
const gl = canvas ? canvas.getContext('webgl', { alpha: false, antialias: false }) : null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createSourceTextureCanvas() {
    const off = document.createElement('canvas');
    off.width = 256;
    off.height = 256;
    const ctx = off.getContext('2d');

    ctx.fillStyle = '#c8c8ce';
    ctx.fillRect(0, 0, 256, 256);

    const blobs = [
        { x: 64, y: 74, r: 92, color: 'rgba(20, 20, 22, 0.95)' },
        { x: 196, y: 84, r: 88, color: 'rgba(255, 255, 255, 0.97)' },
        { x: 132, y: 196, r: 102, color: 'rgba(46, 46, 50, 0.93)' },
        { x: 46, y: 204, r: 74, color: 'rgba(244, 244, 248, 0.93)' },
        { x: 214, y: 198, r: 78, color: 'rgba(60, 60, 64, 0.90)' }
    ];

    blobs.forEach((b) => {
        const grad = ctx.createRadialGradient(b.x, b.y, 6, b.x, b.y, b.r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(200, 200, 206, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
    });

    return off;
}

if (gl) {
    const vertexSource = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

    const fragmentSource = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_resolution;
    uniform float u_time;

    vec3 sampleBlur(vec2 uv, float radius) {
      vec3 acc = vec3(0.0);
      acc += texture2D(u_tex, uv).rgb * 0.22;
      acc += texture2D(u_tex, uv + vec2( radius,  0.0)).rgb * 0.12;
      acc += texture2D(u_tex, uv + vec2(-radius,  0.0)).rgb * 0.12;
      acc += texture2D(u_tex, uv + vec2( 0.0,  radius)).rgb * 0.12;
      acc += texture2D(u_tex, uv + vec2( 0.0, -radius)).rgb * 0.12;
      acc += texture2D(u_tex, uv + vec2( radius,  radius) * 0.7).rgb * 0.075;
      acc += texture2D(u_tex, uv + vec2(-radius,  radius) * 0.7).rgb * 0.075;
      acc += texture2D(u_tex, uv + vec2( radius, -radius) * 0.7).rgb * 0.075;
      acc += texture2D(u_tex, uv + vec2(-radius, -radius) * 0.7).rgb * 0.075;
      return acc;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      float aspect = u_resolution.x / max(u_resolution.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      float t = u_time * 0.68;

      float wave1 = sin(p.x * 2.2 + t * 1.15) * 0.15;
      float wave2 = cos(p.x * 1.6 - t * 0.90 + 1.4) * 0.19;
      float wave3 = sin((p.x + p.y * 0.65) * 1.9 + t * 0.78) * 0.13;

      vec2 uv1 = vec2(p.x * 0.58, p.y * 0.58 + wave1 + sin(t * 0.65) * 0.13) + 0.5;
      vec2 uv2 = vec2(p.x * 0.50 + 0.25, p.y * 0.50 + wave2 - cos(t * 0.56) * 0.15) + 0.5;
      vec2 uv3 = vec2(p.x * 0.68 - 0.15, p.y * 0.68 + wave3 + sin(t * 0.48 + 2.0) * 0.12) + 0.5;

      vec3 layer1 = sampleBlur(uv1, 0.072);
      vec3 layer2 = sampleBlur(uv2, 0.098);
      vec3 layer3 = sampleBlur(uv3, 0.082);

      vec3 color = (layer1 * 0.44) + (layer2 * 0.34) + (layer3 * 0.22);

      float lum = dot(color, vec3(0.299, 0.587, 0.114));
      lum = (lum - 0.5) * 1.65 + 0.5;
      lum = clamp(lum * 1.03 + 0.04, 0.20, 0.98);

      float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      lum = clamp(lum + (grain - 0.5) * 0.015, 0.0, 1.0);

      gl_FragColor = vec4(vec3(lum), 1.0);
    }
  `;

    function compileShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Error compilando shader:', gl.getShaderInfoLog(shader));
        }
        return shader;
    }

    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('Error enlazando programa:', gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        createSourceTextureCanvas()
    );

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.floor(window.innerWidth * dpr);
        const h = Math.floor(window.innerHeight * dpr);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0, 0, w, h);
        }
    }

    resize();
    window.addEventListener('resize', resize);

    const start = performance.now();

    function render(now) {
        resize();
        const t = prefersReducedMotion ? 1.5 : (now - start) * 0.001;

        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform1f(timeLoc, t);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        if (!prefersReducedMotion) {
            requestAnimationFrame(render);
        }
    }

    requestAnimationFrame(render);
}
