/* ==========================================================================
   WebGL Scene #3 — Services Floating Hover Plane (Velocity Bend + RGB Shift + Noise Dissolve)
   ========================================================================== */
(function () {
  window.AuremServicesGL = function initServicesGL() {
    const canvas = document.getElementById('ah-services-gl');
    if (!canvas || typeof THREE === 'undefined' || window.innerWidth <= 720) {
      return { show: function () {}, hide: function () {} };
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) {
      return { show: function () {}, hide: function () {} };
    }

    const W = 288;
    const H = 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 100);
    camera.position.z = 10;

    // Generate 5 rich procedural studio canvas textures (CORS-safe everywhere)
    function makeServiceTexture(index) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 640;
      const ctx = c.getContext('2d');

      const palettes = [
        ['#1b080e', '#ff5a2a', '#ffc58f', 'BRAND STRATEGY', '01'],
        ['#16070d', '#c8102e', '#ffb89a', 'VISUAL IDENTITY', '02'],
        ['#0f0810', '#ff6a3a', '#ffd3a8', 'WEB DESIGN & DEV', '03'],
        ['#19050b', '#ff3b28', '#ffc58f', 'MOTION & 3D', '04'],
        ['#12080d', '#e5382c', '#ffb89a', 'GROWTH & DIGITAL', '05']
      ];
      const pal = palettes[index % palettes.length];

      const bgGrad = ctx.createLinearGradient(0, 0, 512, 640);
      bgGrad.addColorStop(0, pal[0]);
      bgGrad.addColorStop(0.65, '#3b0714');
      bgGrad.addColorStop(1, '#090508');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 512, 640);

      // Radial glow
      const rad = ctx.createRadialGradient(340, 220, 20, 280, 260, 310);
      rad.addColorStop(0, pal[2]);
      rad.addColorStop(0.35, pal[1]);
      rad.addColorStop(1, 'rgba(7,6,10,0)');
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 512, 640);
      ctx.globalAlpha = 1;

      // Geometric / sculptural motif unique per service
      ctx.strokeStyle = 'rgba(255, 220, 195, 0.32)';
      ctx.lineWidth = 2;
      if (index === 0) {
        for (let r = 50; r <= 200; r += 36) {
          ctx.beginPath();
          ctx.arc(256, 310, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(60, 310); ctx.lineTo(452, 310);
        ctx.moveTo(256, 110); ctx.lineTo(256, 510);
        ctx.stroke();
      } else if (index === 1) {
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.translate(256, 310);
          ctx.rotate((i * Math.PI) / 6);
          ctx.strokeRect(-110, -110, 220, 220);
          ctx.restore();
        }
      } else if (index === 2) {
        for (let y = 120; y <= 500; y += 38) {
          ctx.beginPath();
          ctx.moveTo(64, y);
          ctx.bezierCurveTo(180, y - 40, 330, y + 40, 448, y);
          ctx.stroke();
        }
      } else if (index === 3) {
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.ellipse(256, 310, 180 - i * 12, 65 + i * 14, i * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        for (let x = 86; x <= 426; x += 48) {
          const h = 110 + Math.sin(x * 0.04) * 90 + (x * 0.35);
          ctx.fillStyle = 'rgba(255, 197, 143, 0.25)';
          ctx.fillRect(x, 500 - h, 26, h);
        }
      }

      // Editorial badge & title
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 18px sans-serif';
      ctx.fillText(pal[4] + ' / DISCIPLINE', 42, 66);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 32px sans-serif';
      ctx.fillText(pal[3], 42, 574);

      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    const textures = [0, 1, 2, 3, 4].map(makeServiceTexture);

    const uniforms = {
      uTex1: { value: textures[0] },
      uTex2: { value: textures[0] },
      uProgress: { value: 1.0 },
      uVel: { value: new THREE.Vector2(0, 0) },
      uRes: { value: new THREE.Vector2(W, H) },
      uSpeedNorm: { value: 0.0 },
      uTime: { value: 0.0 }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: /* glsl */`
        varying vec2 vUv;
        uniform vec2 uVel;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float pi = 3.14159265;
          // Bend plane against pointer velocity
          pos.y += sin(uv.x * pi) * uVel.y * 0.45;
          pos.x += sin(uv.y * pi) * uVel.x * 0.45;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTex1;
        uniform sampler2D uTex2;
        uniform float uProgress;
        uniform vec2 uVel;
        uniform vec2 uRes;
        uniform float uSpeedNorm;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b + vec2(r);
          return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
        }

        void main() {
          vec2 shift = uVel * 0.0014;
          vec3 c1 = vec3(
            texture2D(uTex1, vUv + shift).r,
            texture2D(uTex1, vUv).g,
            texture2D(uTex1, vUv - shift).b
          );
          vec3 c2 = vec3(
            texture2D(uTex2, vUv + shift).r,
            texture2D(uTex2, vUv).g,
            texture2D(uTex2, vUv - shift).b
          );

          // Noise-based crossfade dissolve
          float n = noise(vUv * 6.0);
          float mask = smoothstep(uProgress - 0.25, uProgress + 0.05, n);
          vec3 col = mix(c2, c1, mask);

          // Brand duotone + speed-based true-color bleed (0.15..0.60)
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          vec3 duo = mix(vec3(0.18, 0.03, 0.06), vec3(1.0, 0.42, 0.2), luma);
          float bleed = mix(0.18, 0.65, clamp(uSpeedNorm, 0.0, 1.0));
          col = mix(duo, col, bleed);

          // 22px SDF rounded-corner mask
          vec2 px = (vUv - 0.5) * uRes;
          float sdf = roundedBoxSDF(px, uRes * 0.5, 22.0);
          float alpha = 1.0 - smoothstep(-1.5, 1.5, sdf);

          gl_FragColor = vec4(col, alpha);
        }
      `
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 24, 28), mat);
    scene.add(plane);

    let active = false;
    let currentIdx = -1;
    let posX = 0, posY = 0;
    let targetX = 0, targetY = 0;
    let prevX = 0, prevY = 0;
    const GAP = 36;

    window.addEventListener('pointermove', (e) => {
      const flipLeft = e.clientX + GAP + W > window.innerWidth - 24;
      targetX = flipLeft ? e.clientX - W - GAP : e.clientX + GAP;
      targetY = Math.max(84, Math.min(window.innerHeight - H - 24, e.clientY - H * 0.5));
    }, { passive: true });

    function loop() {
      requestAnimationFrame(loop);
      if (!active) return;

      posX += (targetX - posX) * 0.16;
      posY += (targetY - posY) * 0.16;

      const vx = posX - prevX;
      const vy = posY - prevY;
      prevX = posX;
      prevY = posY;

      uniforms.uVel.value.set(
        Math.max(-24, Math.min(24, vx)),
        Math.max(-24, Math.min(24, vy))
      );
      uniforms.uSpeedNorm.value = Math.min(Math.hypot(vx, vy) / 18, 1);

      canvas.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      renderer.render(scene, camera);
    }
    loop();

    return {
      show(index) {
        active = true;
        canvas.classList.add('is-active');
        if (currentIdx !== index) {
          uniforms.uTex1.value = currentIdx >= 0 ? textures[currentIdx] : textures[index];
          uniforms.uTex2.value = textures[index];
          currentIdx = index;
          uniforms.uProgress.value = 0.0;
          if (typeof gsap !== 'undefined') {
            gsap.to(uniforms.uProgress, { value: 1.0, duration: 0.55, ease: 'power2.out' });
          } else {
            uniforms.uProgress.value = 1.0;
          }
        }
      },
      hide() {
        active = false;
        canvas.classList.remove('is-active');
      }
    };
  };
})();
