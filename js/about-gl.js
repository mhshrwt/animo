/* ==========================================================================
   WebGL Scene #2 — About 3D Liquid Silk Orb + Orbit Rings + Satellite
   ========================================================================== */
(function () {
  window.AuremAboutGL = function initAboutGL() {
    const canvas = document.getElementById('ah-about-gl');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    const group = new THREE.Group();
    scene.add(group);

    const uniforms = {
      uTime: { value: 0 },
      uAmp: { value: 0.095 },
      uMouse: { value: new THREE.Vector2(0, 0) }
    };

    const orbGeo = new THREE.IcosahedronGeometry(1.15, 48);
    const orbMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */`
        uniform float uTime;
        uniform float uAmp;
        varying vec3 vNormalView;
        varying vec3 vPos;
        varying float vDisp;

        float wave(vec3 p, float t) {
          float w = sin(p.x * 2.6 + t * 1.4) * cos(p.y * 2.4 - t * 1.1) * 0.5;
          w += sin(p.z * 3.8 - t * 1.8 + p.x * 1.9) * 0.32;
          w += cos(p.y * 5.2 + p.z * 4.1 + t * 2.2) * 0.18;
          return w;
        }

        void main() {
          vec3 n = normalize(position);
          float d0 = wave(n, uTime);
          vec3 displaced = position + n * d0 * uAmp;

          // Finite-difference tangent normal approximation
          float eps = 0.025;
          vec3 t1 = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
          vec3 t2 = normalize(cross(n, t1));
          vec3 p1 = normalize(n + t1 * eps);
          vec3 p2 = normalize(n + t2 * eps);
          vec3 dPos1 = (p1 * 1.15 + p1 * wave(p1, uTime) * uAmp) - displaced;
          vec3 dPos2 = (p2 * 1.15 + p2 * wave(p2, uTime) * uAmp) - displaced;
          vec3 calcN = normalize(cross(dPos1, dPos2));
          if (dot(calcN, n) < 0.0) calcN = -calcN;

          vDisp = d0;
          vPos = displaced;
          vNormalView = normalize(normalMatrix * calcN);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        varying vec3 vNormalView;
        varying vec3 vPos;
        varying float vDisp;
        uniform float uTime;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = vec3(0.0, 0.0, 1.0);
          vec3 L1 = normalize(vec3(0.7, 0.8, 0.6));
          vec3 L2 = normalize(vec3(-0.8, -0.4, 0.5));

          float ndl1 = max(dot(N, L1), 0.0);
          float ndl2 = max(dot(N, L2), 0.0);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

          vec3 H1 = normalize(L1 + V);
          float spec = pow(max(dot(N, H1), 0.0), 28.0);

          vec3 ink = vec3(0.04, 0.02, 0.04);
          vec3 wine = vec3(0.29, 0.024, 0.071);
          vec3 crimson = vec3(0.784, 0.063, 0.180);
          vec3 ember = vec3(1.0, 0.353, 0.165);
          vec3 gold = vec3(1.0, 0.773, 0.561);

          float silk = smoothstep(-0.6, 0.7, vDisp + ndl1 * 0.55);
          vec3 col = mix(ink, wine, smoothstep(0.05, 0.45, ndl1 + 0.15));
          col = mix(col, crimson, smoothstep(0.32, 0.78, silk));
          col = mix(col, ember, pow(ndl1, 2.2) * 0.85 + ndl2 * 0.25);
          col += ember * fresnel * 0.85;
          col += gold * (spec * 0.7 + pow(fresnel, 1.7) * 0.45);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    const orb = new THREE.Mesh(orbGeo, orbMat);
    group.add(orb);

    // 2 Tilted Torus Orbit Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.008, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0xffc58f, transparent: true, opacity: 0.42 })
    );
    ring1.rotation.set(1.18, 0.42, 0.2);
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.02, 0.007, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0.34 })
    );
    ring2.rotation.set(-0.95, 0.65, -0.35);
    group.add(ring2);

    // Orbiting Satellite Moon
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffc58f })
    );
    group.add(moon);

    let scrollSpin = 0;
    let targetAmp = 0.095;

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: '.ah-about__arch',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate(self) {
          scrollSpin = self.progress * Math.PI * 1.4;
          const vel = Math.min(Math.abs(self.getVelocity()) / 1800, 1);
          targetAmp = 0.095 + vel * 0.125;
        }
      });
    }

    function resize() {
      const box = canvas.parentElement;
      if (!box) return;
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    let isVisible = false;
    const obs = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 });
    obs.observe(canvas);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt;

      // Smoothly spike & decay wave amplitude
      uniforms.uAmp.value += (targetAmp - uniforms.uAmp.value) * 0.08;
      targetAmp += (0.095 - targetAmp) * 0.04;

      const t = uniforms.uTime.value;
      orb.rotation.y = t * 0.22 + scrollSpin;
      orb.rotation.x = Math.sin(t * 0.3) * 0.14;

      ring1.rotation.z += dt * 0.18;
      ring2.rotation.z -= dt * 0.14;

      const angle = t * 0.72;
      moon.position.set(
        Math.cos(angle) * 1.75,
        Math.sin(angle) * 0.72,
        Math.sin(angle) * 1.45
      );

      renderer.render(scene, camera);
    }
    animate();
  };
})();
