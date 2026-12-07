/* ==========================================================================
   WebGL Scene #1 — Hero Molten Silk Shader + 320 Additive Ember Dust Particles
   ========================================================================== */
(function () {
  window.AuremHeroGL = function initHeroGL() {
    const canvas = document.getElementById('ah-hero-gl');
    if (!canvas || typeof THREE === 'undefined') return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch (e) {
      return null;
    }

    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(DPR);
    renderer.setClearColor(0x07060a, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    camera.position.z = 5;

    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uMouse: { value: new THREE.Vector2(0.55, 0.5) },
      uIntro: { value: 0.0 }
    };

    const bgMat = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uRes;
        uniform vec2 uMouse;
        uniform float uIntro;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p = rot * p * 2.04 + vec2(1.7, 9.2);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = vUv;
          float aspect = uRes.x / max(uRes.y, 1.0);
          vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
          float t = uTime * 0.14;

          // Domain-warped molten silk folds
          vec2 q = vec2(
            fbm(p * 1.45 + vec2(0.0, t * 0.7)),
            fbm(p * 1.45 + vec2(5.2, 1.3 - t * 0.55))
          );

          vec2 r = vec2(
            fbm(p * 1.85 + 2.6 * q + vec2(1.7, 9.2) + 0.18 * t),
            fbm(p * 1.85 + 2.6 * q + vec2(8.3, 2.8) - 0.14 * t)
          );

          float f = fbm(p * 1.6 + 2.2 * r);

          // Vertical silk curtain light shafts
          float curtain = sin(p.x * 4.5 + q.x * 5.0 + t * 0.8) * 0.5 + 0.5;
          curtain = pow(curtain, 2.4) * (0.45 + 0.55 * f);

          // Brand color ramp: ink -> wine -> crimson -> ember -> gold
          vec3 ink = vec3(0.027, 0.024, 0.039);
          vec3 wine = vec3(0.290, 0.024, 0.071);
          vec3 crimson = vec3(0.784, 0.063, 0.180);
          vec3 ember = vec3(1.000, 0.353, 0.165);
          vec3 gold = vec3(1.000, 0.773, 0.561);

          vec3 col = mix(ink, wine, smoothstep(0.18, 0.55, f));
          col = mix(col, crimson, smoothstep(0.45, 0.78, f + curtain * 0.25));
          col = mix(col, ember, smoothstep(0.68, 0.94, f * 0.85 + curtain * 0.42));
          col = mix(col, gold, smoothstep(0.86, 1.06, curtain * 0.7 + f * 0.45) * 0.55);

          // Interactive cursor glow
          vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
          float mDist = length(p - m);
          float mouseGlow = exp(-mDist * 2.3) * 0.32;
          col += mix(crimson, ember, 0.6) * mouseGlow;

          // Warm spotlight on right half behind portrait & glass cards
          float rightGlow = exp(-length((uv - vec2(0.72, 0.48)) * vec2(1.1, 1.4)) * 2.2);
          col += ember * rightGlow * 0.22;

          // Darken left third for crisp H1 text legibility
          float leftMask = smoothstep(0.05, 0.62, uv.x);
          col *= mix(0.42, 1.0, leftMask);

          // Subtle vignette
          float vig = smoothstep(1.35, 0.35, length(p));
          col *= mix(0.48, 1.0, vig);

          // Intro fade
          col *= smoothstep(0.0, 1.0, uIntro);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
    scene.add(bgMesh);

    // 320 Additive Ember Dust Particles (140 on mobile)
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 140 : 320;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2.4;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      positions[i * 3 + 2] = Math.random(); // depth 0..1
      seeds[i * 3] = Math.random() * 100.0;
      seeds[i * 3 + 1] = 0.4 + Math.random() * 1.4; // speed
      seeds[i * 3 + 2] = 1.5 + Math.random() * 3.8; // point size
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

    const ptUniforms = {
      uTime: uniforms.uTime,
      uMouse: uniforms.uMouse,
      uIntro: uniforms.uIntro,
      uDpr: { value: DPR }
    };

    const ptMat = new THREE.ShaderMaterial({
      uniforms: ptUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute vec3 aSeed;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uDpr;
        varying float vAlpha;
        varying float vWarm;

        void main() {
          vec3 pos = position;
          float phase = aSeed.x;
          float spd = aSeed.y;
          float depth = pos.z;

          // Upward drift + wrap around [-1.15, 1.15]
          float y = mod(pos.y + uTime * 0.045 * spd + 1.15, 2.3) - 1.15;
          float x = pos.x + sin(uTime * 0.45 * spd + phase) * 0.06;

          // Parallax from mouse
          vec2 mOffset = (uMouse - 0.5) * (0.04 + depth * 0.09);
          x -= mOffset.x;
          y -= mOffset.y;

          // Twinkle
          float twinkle = 0.45 + 0.55 * sin(uTime * (1.4 + spd) + phase * 3.1);
          vAlpha = twinkle * (0.28 + depth * 0.62);
          vWarm = fract(phase * 0.37);

          gl_Position = vec4(x, y, 0.0, 1.0);
          gl_PointSize = aSeed.z * uDpr * (0.65 + depth * 0.75);
        }
      `,
      fragmentShader: /* glsl */`
        precision mediump float;
        varying float vAlpha;
        varying float vWarm;
        uniform float uIntro;

        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 2.0);
          vec3 ember = vec3(1.0, 0.353, 0.165);
          vec3 gold = vec3(1.0, 0.773, 0.561);
          vec3 col = mix(ember, gold, vWarm);
          gl_FragColor = vec4(col, soft * vAlpha * uIntro);
        }
      `
    });

    const points = new THREE.Points(ptGeo, ptMat);
    scene.add(points);

    function resize() {
      const wrap = canvas.parentElement;
      const w = wrap ? wrap.clientWidth : window.innerWidth;
      const h = wrap ? wrap.clientHeight : window.innerHeight;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
    }
    resize();
    window.addEventListener('resize', resize);

    const targetMouse = new THREE.Vector2(0.55, 0.5);
    window.addEventListener('pointermove', (e) => {
      targetMouse.x = e.clientX / window.innerWidth;
      targetMouse.y = 1.0 - e.clientY / window.innerHeight;
    }, { passive: true });

    let isVisible = true;
    const obs = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 });
    obs.observe(canvas);

    let rafId = null;
    const clock = new THREE.Clock();

    function animate() {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt;
      uniforms.uMouse.value.lerp(targetMouse, 0.05);
      renderer.render(scene, camera);
    }
    animate();

    return {
      reveal() {
        if (typeof gsap !== 'undefined') {
          gsap.to(uniforms.uIntro, { value: 1.0, duration: 1.4, ease: 'power2.out' });
        } else {
          uniforms.uIntro.value = 1.0;
        }
      }
    };
  };
})();
