/**
 * MONO // GÖTTINGEN — Living Thermal-Silk WebGL Rave Shader
 * Faithfully recreates the grainy obsidian, midnight navy, electric glacier cyan,
 * and molten thermal crimson-coral silk waves of the brand visual in real-time 60fps GLSL.
 * Responds to pointer/touch drag, tap shockwaves, hold tension, scroll velocity, and live audio bass.
 */

(function () {
  'use strict';

  const VERTEX_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SRC = `
    precision highp float;

    varying vec2 v_uv;

    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_pointer;
    uniform vec2 u_pointerVel;
    uniform float u_scroll;
    uniform float u_scrollVel;
    uniform float u_bass;
    uniform float u_hold;
    uniform vec2 u_shockPos;
    uniform float u_shockAge;
    uniform int u_mode; // 0: SILK, 1: PULSE, 2: THERMAL, 3: OVERDRIVE

    // Fast 2D hash & value noise
    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    // Smooth rotational FBM for liquid satin folds
    mat2 rot(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.52;
      mat2 m = rot(0.58);
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p = m * p * 2.02 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return v;
    }

    // Silk color ramp modeled directly on MONO thermal-rave reference
    vec3 silkPalette(float t, float ridge, float bass, int mode) {
      // Core tones from reference image:
      vec3 obsidian = vec3(0.008, 0.015, 0.045);
      vec3 deepNavy = vec3(0.025, 0.085, 0.215);
      vec3 oceanBlue = vec3(0.065, 0.345, 0.515);
      vec3 electricCyan = vec3(0.245, 0.745, 0.875);
      vec3 iceEdge = vec3(0.66, 0.92, 0.98);
      vec3 thermalCoral = vec3(0.92, 0.32, 0.36);
      vec3 hotCrimson = vec3(0.84, 0.14, 0.31);

      if (mode == 2) {
        // THERMAL mode: hotter crimson and sharper cyan contrast
        electricCyan = vec3(0.18, 0.82, 0.94);
        thermalCoral = vec3(0.98, 0.27, 0.34);
        hotCrimson = vec3(0.94, 0.09, 0.27);
      } else if (mode == 3) {
        // OVERDRIVE mode: high-energy club contrast
        obsidian = vec3(0.004, 0.008, 0.024);
        electricCyan = vec3(0.32, 0.85, 0.98);
        thermalCoral = vec3(0.98, 0.34, 0.42);
      }

      // Base dark satin folds
      vec3 col = mix(obsidian, deepNavy, smoothstep(0.05, 0.32, t));
      col = mix(col, oceanBlue, smoothstep(0.28, 0.52, t));
      col = mix(col, electricCyan, smoothstep(0.48, 0.68, t));

      // Sharp icy cyan crest just before the crimson core (signature look of reference!)
      float cyanCrest = smoothstep(0.62, 0.74, t) * (1.0 - smoothstep(0.75, 0.86, t));
      col = mix(col, iceEdge, cyanCrest * 0.78);

      // Molten crimson-coral peaks inside the brightest silk folds
      float crimsonMask = smoothstep(0.71, 0.84, t);
      vec3 redCore = mix(thermalCoral, hotCrimson, smoothstep(0.80, 0.96, t));
      col = mix(col, redCore, crimsonMask);

      // Subtle glowing ridge accent driven by bass & flow
      col += electricCyan * ridge * (0.14 + bass * 0.24);
      col += hotCrimson * pow(crimsonMask, 2.0) * bass * 0.26;

      return col;
    }

    void main() {
      vec2 aspect = vec2(u_res.x / min(u_res.x, u_res.y), u_res.y / min(u_res.x, u_res.y));
      vec2 uv = (v_uv - 0.5) * aspect;

      // Scroll parallax & subtle velocity shear
      float scrollOffset = u_scroll * 0.00055;
      vec2 p = uv * 1.45;
      p.y -= scrollOffset;
      p.x += sin(p.y * 1.6 + u_time * 0.25) * clamp(u_scrollVel * 0.0022, -0.25, 0.25);

      // Speed modifier by mode
      float speed = (u_mode == 3) ? 0.34 : (u_mode == 1 ? 0.24 : 0.16);
      float t = u_time * speed;

      // Pointer / touch magnetic liquid displacement
      vec2 ptr = (u_pointer - 0.5) * aspect;
      vec2 toPtr = uv - ptr;
      float ptrDist = length(toPtr);
      float ptrInfluence = exp(-ptrDist * 3.1);
      p -= toPtr * ptrInfluence * (0.28 + u_hold * 0.55);
      p += u_pointerVel * ptrInfluence * 0.35;

      // Tap / Bass-Drop expanding shockwave ring
      if (u_shockAge > 0.0 && u_shockAge < 2.2) {
        vec2 sPos = (u_shockPos - 0.5) * aspect;
        vec2 fromShock = uv - sPos;
        float sDist = length(fromShock);
        float radius = u_shockAge * 1.35;
        float ring = exp(-pow((sDist - radius) * 7.5, 2.0)) * (1.0 - u_shockAge / 2.2);
        vec2 dir = sDist > 0.001 ? fromShock / sDist : vec2(0.0);
        p -= dir * ring * 0.42;
      }

      // Hold-for-drop vortex suction
      if (u_hold > 0.001) {
        float ang = u_hold * 1.6 * exp(-length(uv) * 1.4);
        p = rot(ang) * p;
        p *= 1.0 - u_hold * 0.16;
      }

      // Diagonal silk drape orientation (matches IMG_5632 flowing diagonal curves!)
      vec2 dp = rot(-0.48) * p;

      // 2-stage liquid domain warping
      vec2 q = vec2(
        fbm(dp * 1.15 + vec2(t * 0.55, -t * 0.35)),
        fbm(dp * 1.15 + vec2(-t * 0.42 + 4.3, t * 0.48 + 1.8))
      );

      float bassWarp = u_bass * (u_mode == 3 ? 0.36 : 0.18);
      vec2 r = vec2(
        fbm(dp * 1.35 + 2.35 * q + vec2(1.7 - t * 0.35, 9.2 + bassWarp)),
        fbm(dp * 1.35 + 2.35 * q + vec2(8.3 + bassWarp, 2.8 + t * 0.28))
      );

      float f = fbm(dp * 1.1 + 2.15 * r);

      // Sculpt sinuous satin ribbons & deep valleys
      float wave = sin((dp.x * 2.1 + dp.y * 1.45) + f * 4.6 + t * 0.7) * 0.5 + 0.5;
      float silk = clamp(mix(f, wave, 0.52) * 1.18 - 0.08, 0.0, 1.0);

      // Sharp fold highlight ridge
      float ridge = pow(1.0 - abs(silk * 2.0 - 1.0), 4.0);

      // Compose palette
      vec3 col = silkPalette(silk, ridge, u_bass, u_mode);

      // Rhythmic club pulse / subtle strobe in PULSE or OVERDRIVE mode
      if (u_mode == 1 || u_mode == 3) {
        float pulse = u_bass * (u_mode == 3 ? 0.28 : 0.12);
        col += vec3(0.18, 0.55, 0.72) * pulse * ridge;
        col *= 1.0 + pulse * 0.32;
      }

      // Hold charge glow from center
      if (u_hold > 0.01) {
        float cGlow = exp(-length(uv) * 2.4) * u_hold;
        col += mix(vec3(0.24, 0.78, 0.92), vec3(0.95, 0.24, 0.38), u_hold) * cGlow * 0.55;
      }

      // Shockwave light ring flash
      if (u_shockAge > 0.0 && u_shockAge < 1.6) {
        vec2 sPos = (u_shockPos - 0.5) * aspect;
        float sDist = length(uv - sPos);
        float radius = u_shockAge * 1.35;
        float flash = exp(-pow((sDist - radius) * 9.0, 2.0)) * (1.0 - u_shockAge / 1.6);
        col += vec3(0.75, 0.95, 1.0) * flash * 0.48;
      }

      // Analog 35mm film grain (signature texture of IMG_5632.jpeg!)
      vec2 grainCoord = gl_FragCoord.xy + fract(u_time * 37.13) * 213.7;
      float grain = (hash(grainCoord) - 0.5) * 0.165;
      float fineGrain = (hash(grainCoord * 0.5 + 17.3) - 0.5) * 0.085;
      col += grain + fineGrain;

      // Subtle dark vignette for razor-sharp foreground typography legibility
      float vig = smoothstep(1.38, 0.25, length(uv));
      col *= mix(0.46, 0.96, vig);

      // Keep dark enough for effortless white text contrast
      col *= 0.86;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  class RaveShader {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      }) || canvas.getContext('experimental-webgl');

      this.pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0 };
      this.scroll = 0;
      this.scrollVel = 0;
      this.lastScroll = 0;
      this.bass = 0;
      this.hold = 0;
      this.holdTarget = 0;
      this.shockPos = { x: 0.5, y: 0.5 };
      this.shockAge = 99;
      this.mode = 0;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.startTime = performance.now();
      this.lastTime = this.startTime;
      this.fallback = !this.gl;

      if (this.gl) {
        this.initGL();
      } else {
        this.initFallback();
      }

      this.bindEvents();
      this.resize();
      this.loop();
    }

    compile(type, src) {
      const gl = this.gl;
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('MONO Shader compile error:', gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    }

    initGL() {
      const gl = this.gl;
      const vs = this.compile(gl.VERTEX_SHADER, VERTEX_SRC);
      const fs = this.compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
      if (!vs || !fs) {
        this.fallback = true;
        this.initFallback();
        return;
      }

      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        this.fallback = true;
        this.initFallback();
        return;
      }

      gl.useProgram(program);
      this.program = program;

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posLoc = gl.getAttribLocation(program, 'a_pos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      this.u = {
        res: gl.getUniformLocation(program, 'u_res'),
        time: gl.getUniformLocation(program, 'u_time'),
        pointer: gl.getUniformLocation(program, 'u_pointer'),
        pointerVel: gl.getUniformLocation(program, 'u_pointerVel'),
        scroll: gl.getUniformLocation(program, 'u_scroll'),
        scrollVel: gl.getUniformLocation(program, 'u_scrollVel'),
        bass: gl.getUniformLocation(program, 'u_bass'),
        hold: gl.getUniformLocation(program, 'u_hold'),
        shockPos: gl.getUniformLocation(program, 'u_shockPos'),
        shockAge: gl.getUniformLocation(program, 'u_shockAge'),
        mode: gl.getUniformLocation(program, 'u_mode')
      };
    }

    initFallback() {
      this.ctx = this.canvas.getContext('2d');
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize(), { passive: true });

      const updatePointer = (clientX, clientY) => {
        const nx = clientX / Math.max(1, window.innerWidth);
        const ny = 1.0 - clientY / Math.max(1, window.innerHeight);
        this.pointer.vx = Math.max(-0.5, Math.min(0.5, (nx - this.pointer.tx) * 4.5));
        this.pointer.vy = Math.max(-0.5, Math.min(0.5, (ny - this.pointer.ty) * 4.5));
        this.pointer.tx = nx;
        this.pointer.ty = ny;
      };

      window.addEventListener('pointermove', (e) => {
        updatePointer(e.clientX, e.clientY);
      }, { passive: true });

      window.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      window.addEventListener('pointerdown', (e) => {
        // Trigger subtle ripple on empty background taps
        const tag = e.target.tagName;
        if (!['INPUT', 'TEXTAREA', 'SELECT', 'LABEL'].includes(tag)) {
          this.triggerShockwave(
            e.clientX / Math.max(1, window.innerWidth),
            1.0 - e.clientY / Math.max(1, window.innerHeight)
          );
        }
      }, { passive: true });
    }

    resize() {
      // Clamp DPR on mobile for silky 60fps thermal efficiency
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
      }
    }

    triggerShockwave(nx = 0.5, ny = 0.5) {
      this.shockPos.x = nx;
      this.shockPos.y = ny;
      this.shockAge = 0.001;
    }

    setMode(index) {
      this.mode = index % 4;
    }

    setHold(val) {
      this.holdTarget = Math.max(0, Math.min(1, val));
    }

    setBass(val) {
      this.bass = Math.max(0, Math.min(1.5, val));
    }

    drawFallback(t) {
      const ctx = this.ctx;
      if (!ctx) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const g = ctx.createLinearGradient(0, 0, w, h);
      const shift = Math.sin(t * 0.4) * 0.15;
      g.addColorStop(0, '#030816');
      g.addColorStop(Math.max(0.1, 0.35 + shift), '#0e4c6e');
      g.addColorStop(Math.max(0.2, 0.58 + shift), '#38b9dd');
      g.addColorStop(Math.min(0.95, 0.75 + shift), '#e63a52');
      g.addColorStop(1, '#040915');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    loop() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      const elapsed = (now - this.startTime) / 1000;

      // Smooth pointer interpolation
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.08;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.08;
      this.pointer.vx *= 0.9;
      this.pointer.vy *= 0.9;

      // Scroll velocity tracking
      const currScroll = window.scrollY || window.pageYOffset || 0;
      const rawVel = (currScroll - this.lastScroll);
      this.lastScroll = currScroll;
      this.scroll += (currScroll - this.scroll) * 0.12;
      this.scrollVel += (rawVel - this.scrollVel) * 0.14;

      // Hold & shockwave progression
      this.hold += (this.holdTarget - this.hold) * 0.12;
      if (this.shockAge < 3.0) {
        this.shockAge += dt * 1.25;
      }

      // Autonomous subtle BPM pulse when audio is muted and mode > 0
      let effectiveBass = this.bass;
      if (effectiveBass < 0.01 && (this.mode === 1 || this.mode === 3)) {
        const beatPhase = (elapsed * (132 / 60)) % 1.0;
        effectiveBass = Math.pow(1.0 - beatPhase, 3.2) * (this.mode === 3 ? 0.85 : 0.45);
      }

      if (this.fallback) {
        this.drawFallback(elapsed);
      } else {
        const gl = this.gl;
        gl.uniform2f(this.u.res, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.u.time, this.reducedMotion ? 1.5 : elapsed);
        gl.uniform2f(this.u.pointer, this.pointer.x, this.pointer.y);
        gl.uniform2f(this.u.pointerVel, this.pointer.vx, this.pointer.vy);
        gl.uniform1f(this.u.scroll, this.scroll);
        gl.uniform1f(this.u.scrollVel, this.scrollVel);
        gl.uniform1f(this.u.bass, effectiveBass);
        gl.uniform1f(this.u.hold, this.hold);
        gl.uniform2f(this.u.shockPos, this.shockPos.x, this.shockPos.y);
        gl.uniform1f(this.u.shockAge, this.shockAge);
        gl.uniform1i(this.u.mode, this.mode);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  window.MonoShaderEngine = RaveShader;
})();
