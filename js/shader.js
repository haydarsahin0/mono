/**
 * MONO // GÖTTINGEN — Smooth Liquid Thermal-Silk WebGL Shader (SILK Only)
 * Features buttery 60fps domain-warped liquid silk waves, analog 35mm grain,
 * 3 simultaneous smooth GPU ripples, and strict tap-vs-scroll detection so
 * scrolling on mobile NEVER triggers accidental ripples or stutter.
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
    uniform float u_pointerStrength;
    uniform float u_scroll;
    uniform vec4 u_r0; // (x, y, startTime, active)
    uniform vec4 u_r1;
    uniform vec4 u_r2;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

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

    // Smooth liquid ripple contribution (displacement + soft sheen)
    vec3 evalRipple(vec2 uv, vec2 aspect, vec4 rip, float now) {
      if (rip.w < 0.5) return vec3(0.0);
      float age = now - rip.z;
      if (age <= 0.0 || age > 2.8) return vec3(0.0);

      vec2 center = (rip.xy - 0.5) * aspect;
      vec2 delta = uv - center;
      float dist = length(delta);

      // Smooth eased expansion radius
      float radius = 0.04 + age * 0.62;
      float band = dist - radius;

      // Gentle bell envelope: smooth fade-in, silky exponential fade-out
      float env = smoothstep(0.0, 0.16, age) * exp(-age * 1.35);
      float wave = sin(band * 11.5) * exp(-band * band * 16.0) * env;
      float crest = exp(-band * band * 22.0) * env;

      vec2 dir = dist > 0.001 ? (delta / dist) : vec2(0.0);
      return vec3(dir * wave * 0.19, crest * 0.22);
    }

    vec3 silkPalette(float t, float ridge) {
      vec3 obsidian = vec3(0.008, 0.015, 0.045);
      vec3 deepNavy = vec3(0.025, 0.085, 0.215);
      vec3 oceanBlue = vec3(0.065, 0.345, 0.515);
      vec3 electricCyan = vec3(0.245, 0.745, 0.875);
      vec3 iceEdge = vec3(0.66, 0.92, 0.98);
      vec3 thermalCoral = vec3(0.92, 0.32, 0.36);
      vec3 hotCrimson = vec3(0.84, 0.14, 0.31);

      vec3 col = mix(obsidian, deepNavy, smoothstep(0.05, 0.32, t));
      col = mix(col, oceanBlue, smoothstep(0.28, 0.52, t));
      col = mix(col, electricCyan, smoothstep(0.48, 0.68, t));

      float cyanCrest = smoothstep(0.62, 0.74, t) * (1.0 - smoothstep(0.75, 0.86, t));
      col = mix(col, iceEdge, cyanCrest * 0.78);

      float crimsonMask = smoothstep(0.71, 0.84, t);
      vec3 redCore = mix(thermalCoral, hotCrimson, smoothstep(0.80, 0.96, t));
      col = mix(col, redCore, crimsonMask);

      col += electricCyan * ridge * 0.14;
      return col;
    }

    void main() {
      vec2 aspect = vec2(u_res.x / min(u_res.x, u_res.y), u_res.y / min(u_res.x, u_res.y));
      vec2 uv = (v_uv - 0.5) * aspect;

      vec2 p = uv * 1.45;
      p.y -= u_scroll * 0.00048;

      float t = u_time * 0.16;

      // Subtle desktop pointer drift (disabled during mobile scroll)
      if (u_pointerStrength > 0.005) {
        vec2 ptr = (u_pointer - 0.5) * aspect;
        vec2 toPtr = uv - ptr;
        float ptrInfluence = exp(-length(toPtr) * 3.0) * u_pointerStrength;
        p -= toPtr * ptrInfluence * 0.22;
      }

      // Accumulate up to 3 smooth simultaneous tap ripples
      vec3 r0 = evalRipple(uv, aspect, u_r0, u_time);
      vec3 r1 = evalRipple(uv, aspect, u_r1, u_time);
      vec3 r2 = evalRipple(uv, aspect, u_r2, u_time);
      p -= (r0.xy + r1.xy + r2.xy);
      float rippleSheen = clamp(r0.z + r1.z + r2.z, 0.0, 0.45);

      // Diagonal liquid silk drape
      vec2 dp = rot(-0.48) * p;

      vec2 q = vec2(
        fbm(dp * 1.15 + vec2(t * 0.55, -t * 0.35)),
        fbm(dp * 1.15 + vec2(-t * 0.42 + 4.3, t * 0.48 + 1.8))
      );

      vec2 r = vec2(
        fbm(dp * 1.35 + 2.35 * q + vec2(1.7 - t * 0.35, 9.2)),
        fbm(dp * 1.35 + 2.35 * q + vec2(8.3, 2.8 + t * 0.28))
      );

      float f = fbm(dp * 1.1 + 2.15 * r);
      float wave = sin((dp.x * 2.1 + dp.y * 1.45) + f * 4.6 + t * 0.7) * 0.5 + 0.5;
      float silk = clamp(mix(f, wave, 0.52) * 1.18 - 0.08, 0.0, 1.0);
      float ridge = pow(1.0 - abs(silk * 2.0 - 1.0), 4.0);

      vec3 col = silkPalette(silk, ridge);

      // Soft iridescent cyan-ice ripple shimmer
      col += vec3(0.42, 0.86, 0.96) * rippleSheen * (0.45 + ridge * 0.55);

      // Analog 35mm film grain
      vec2 grainCoord = gl_FragCoord.xy + fract(u_time * 29.7) * 197.3;
      float grain = (hash(grainCoord) - 0.5) * 0.155;
      float fineGrain = (hash(grainCoord * 0.5 + 17.3) - 0.5) * 0.08;
      col += grain + fineGrain;

      float vig = smoothstep(1.38, 0.25, length(uv));
      col *= mix(0.46, 0.96, vig) * 0.86;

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

      this.pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, strength: 0, targetStrength: 0 };
      this.scroll = 0;

      // 3-slot smooth ripple ring buffer: [x, y, startTime, active]
      this.ripples = [
        [0.5, 0.5, -10, 0],
        [0.5, 0.5, -10, 0],
        [0.5, 0.5, -10, 0]
      ];
      this.rippleCursor = 0;

      // Strict tap-vs-scroll tracking
      this.tapState = {
        active: false,
        id: null,
        startX: 0,
        startY: 0,
        startScrollY: 0,
        startTime: 0,
        moved: false
      };

      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.startTime = performance.now();
      this.elapsed = 0;
      this.fallback = !this.gl;

      if (this.gl) {
        this.initGL();
      } else {
        this.ctx = this.canvas.getContext('2d');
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
        this.ctx = this.canvas.getContext('2d');
        return;
      }

      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        this.fallback = true;
        this.ctx = this.canvas.getContext('2d');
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
        pointerStrength: gl.getUniformLocation(program, 'u_pointerStrength'),
        scroll: gl.getUniformLocation(program, 'u_scroll'),
        r0: gl.getUniformLocation(program, 'u_r0'),
        r1: gl.getUniformLocation(program, 'u_r1'),
        r2: gl.getUniformLocation(program, 'u_r2')
      };
    }

    isInteractiveTarget(el) {
      if (!el || !el.closest) return false;
      return Boolean(el.closest('a, button, input, textarea, select, label, .sheet, .topbar, .featured-event'));
    }

    bindEvents() {
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this.resize(), 120);
      }, { passive: true });

      // Smooth mouse hover drift on desktop only (never fights touch scrolling)
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') {
          this.pointer.tx = e.clientX / Math.max(1, window.innerWidth);
          this.pointer.ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
          this.pointer.targetStrength = 1.0;
        }
        if (this.tapState.active && e.pointerId === this.tapState.id) {
          const dx = e.clientX - this.tapState.startX;
          const dy = e.clientY - this.tapState.startY;
          if (dx * dx + dy * dy > 64) { // > 8px means scroll or drag, NOT a tap
            this.tapState.moved = true;
          }
        }
      }, { passive: true });

      window.addEventListener('pointerleave', () => {
        this.pointer.targetStrength = 0.0;
      }, { passive: true });

      // Record tap start without firing ripple yet (prevents false ripple on scroll start!)
      window.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        if (this.isInteractiveTarget(e.target)) return;
        this.tapState.active = true;
        this.tapState.id = e.pointerId;
        this.tapState.startX = e.clientX;
        this.tapState.startY = e.clientY;
        this.tapState.startScrollY = window.scrollY || window.pageYOffset || 0;
        this.tapState.startTime = performance.now();
        this.tapState.moved = false;
      }, { passive: true });

      // Cancel tap immediately if the page scrolls
      window.addEventListener('scroll', () => {
        if (this.tapState.active) {
          const currY = window.scrollY || window.pageYOffset || 0;
          if (Math.abs(currY - this.tapState.startScrollY) > 3) {
            this.tapState.moved = true;
          }
        }
      }, { passive: true });

      // Fire silky ripple ONLY on genuine stationary tap
      window.addEventListener('pointerup', (e) => {
        if (!this.tapState.active || e.pointerId !== this.tapState.id) return;
        const duration = performance.now() - this.tapState.startTime;
        const currScrollY = window.scrollY || window.pageYOffset || 0;
        const scrollDelta = Math.abs(currScrollY - this.tapState.startScrollY);
        const dx = e.clientX - this.tapState.startX;
        const dy = e.clientY - this.tapState.startY;

        const isCleanTap =
          !this.tapState.moved &&
          duration < 320 &&
          scrollDelta < 4 &&
          (dx * dx + dy * dy) < 64;

        this.tapState.active = false;

        if (isCleanTap) {
          this.triggerShockwave(
            e.clientX / Math.max(1, window.innerWidth),
            1.0 - e.clientY / Math.max(1, window.innerHeight)
          );
        }
      }, { passive: true });

      window.addEventListener('pointercancel', () => {
        this.tapState.active = false;
      }, { passive: true });
    }

    resize() {
      // Lean resolution cap keeps mobile & iPad locked at smooth 60fps with zero stutter
      const isCompact = window.innerWidth < 1024;
      const dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.0 : 1.35);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
      }
    }

    triggerShockwave(nx = 0.5, ny = 0.5) {
      if (this.reducedMotion) return;
      this.ripples[this.rippleCursor] = [nx, ny, this.elapsed, 1.0];
      this.rippleCursor = (this.rippleCursor + 1) % 3;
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
      this.elapsed = (performance.now() - this.startTime) / 1000;

      // Smooth pointer interpolation
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.06;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.06;
      this.pointer.strength += (this.pointer.targetStrength - this.pointer.strength) * 0.06;

      // Smooth scroll parallax
      const currScroll = window.scrollY || window.pageYOffset || 0;
      this.scroll += (currScroll - this.scroll) * 0.1;

      if (this.fallback) {
        this.drawFallback(this.elapsed);
      } else {
        const gl = this.gl;
        gl.uniform2f(this.u.res, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.u.time, this.reducedMotion ? 1.5 : this.elapsed);
        gl.uniform2f(this.u.pointer, this.pointer.x, this.pointer.y);
        gl.uniform1f(this.u.pointerStrength, this.pointer.strength);
        gl.uniform1f(this.u.scroll, this.scroll);
        gl.uniform4fv(this.u.r0, this.ripples[0]);
        gl.uniform4fv(this.u.r1, this.ripples[1]);
        gl.uniform4fv(this.u.r2, this.ripples[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  window.MonoShaderEngine = RaveShader;
})();
