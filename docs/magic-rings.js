// magic-rings.js — vanilla JS port of the React <MagicRings /> component.
// Same shader/animation logic, no React/JSX — works with the global THREE
// object loaded from the three.js CDN script tag in index.html.

(function () {
  const vertexShader = `
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

  const fragmentShader = `
precision highp float;

uniform float uTime, uAttenuation, uLineThickness;
uniform float uBaseRadius, uRadiusStep, uScaleRate;
uniform float uOpacity, uNoiseAmount, uRotation, uRingGap;
uniform float uFadeIn, uFadeOut;
uniform float uMouseInfluence, uHoverAmount, uHoverScale, uParallax, uBurst;
uniform vec2 uResolution, uMouse;
uniform vec3 uColor, uColorTwo;
uniform int uRingCount;

const float HP = 1.5707963;
const float CYCLE = 3.45;

float fade(float t) {
  return t < uFadeIn ? smoothstep(0.0, uFadeIn, t) : 1.0 - smoothstep(uFadeOut, CYCLE - 0.2, t);
}

float ring(vec2 p, float ri, float cut, float t0, float px) {
  float t = mod(uTime + t0, CYCLE);
  float r = ri + t / CYCLE * uScaleRate;
  float d = abs(length(p) - r);
  float a = atan(abs(p.y), abs(p.x)) / HP;
  float th = max(1.0 - a, 0.5) * px * uLineThickness;
  float h = (1.0 - smoothstep(th, th * 1.5, d)) + 1.0;
  d += pow(cut * a, 3.0) * r;
  return h * exp(-uAttenuation * d) * fade(t);
}

void main() {
  float px = 1.0 / min(uResolution.x, uResolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution.xy) * px;
  float cr = cos(uRotation), sr = sin(uRotation);
  p = mat2(cr, -sr, sr, cr) * p;
  p -= uMouse * uMouseInfluence;
  float sc = mix(1.0, uHoverScale, uHoverAmount) + uBurst * 0.3;
  p /= sc;
  vec3 c = vec3(0.0);
  float rcf = max(float(uRingCount) - 1.0, 1.0);
  for (int i = 0; i < 10; i++) {
    if (i >= uRingCount) break;
    float fi = float(i);
    vec2 pr = p - fi * uParallax * uMouse;
    vec3 rc = mix(uColor, uColorTwo, fi / rcf);
    c = mix(c, rc, vec3(ring(pr, uBaseRadius + fi * uRadiusStep, pow(uRingGap, fi), i == 0 ? 0.0 : 2.95 * fi, px)));
  }
  c *= 1.0 + uBurst * 2.0;
  float n = fract(sin(dot(gl_FragCoord.xy + uTime * 100.0, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) * uNoiseAmount;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)) * uOpacity);
}
`;

  // createMagicRings(container, options) -> { destroy() }
  function createMagicRings(container, options) {
    const settings = Object.assign(
      {
        color: "#fc42ff",
        colorTwo: "#42fcff",
        speed: 1,
        ringCount: 6,
        attenuation: 10,
        lineThickness: 2,
        baseRadius: 0.35,
        radiusStep: 0.1,
        scaleRate: 0.1,
        opacity: 1,
        blur: 0,
        noiseAmount: 0.1,
        rotation: 0,
        ringGap: 1.5,
        fadeIn: 0.7,
        fadeOut: 0.5,
        followMouse: false,
        mouseInfluence: 0.2,
        hoverScale: 1.2,
        parallax: 0.05,
        clickBurst: false,
      },
      options || {}
    );

    if (typeof THREE === "undefined") {
      console.warn("MagicRings: THREE is not loaded — skipping effect.");
      return { destroy() {} };
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true });
    } catch (e) {
      return { destroy() {} };
    }

    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    if (settings.blur > 0) {
      container.style.filter = `blur(${settings.blur}px)`;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
    camera.position.z = 1;

    const uniforms = {
      uTime: { value: 0 },
      uAttenuation: { value: 0 },
      uResolution: { value: new THREE.Vector2() },
      uColor: { value: new THREE.Color() },
      uColorTwo: { value: new THREE.Color() },
      uLineThickness: { value: 0 },
      uBaseRadius: { value: 0 },
      uRadiusStep: { value: 0 },
      uScaleRate: { value: 0 },
      uRingCount: { value: 0 },
      uOpacity: { value: 1 },
      uNoiseAmount: { value: 0 },
      uRotation: { value: 0 },
      uRingGap: { value: 1.6 },
      uFadeIn: { value: 0.5 },
      uFadeOut: { value: 0.75 },
      uMouse: { value: new THREE.Vector2() },
      uMouseInfluence: { value: 0 },
      uHoverAmount: { value: 0 },
      uHoverScale: { value: 1 },
      uParallax: { value: 0 },
      uBurst: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    scene.add(quad);

    function resize() {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h);
      renderer.setPixelRatio(dpr);
      uniforms.uResolution.value.set(w * dpr, h * dpr);
    }
    resize();
    window.addEventListener("resize", resize);

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }

    const mouse = [0, 0];
    const smoothMouse = [0, 0];
    let hoverAmount = 0;
    let isHovered = false;
    let burst = 0;

    function onMouseMove(e) {
      const rect = container.getBoundingClientRect();
      mouse[0] = (e.clientX - rect.left) / rect.width - 0.5;
      mouse[1] = -((e.clientY - rect.top) / rect.height - 0.5);
    }
    function onMouseEnter() {
      isHovered = true;
    }
    function onMouseLeave() {
      isHovered = false;
      mouse[0] = 0;
      mouse[1] = 0;
    }
    function onClick() {
      burst = 1;
    }

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseenter", onMouseEnter);
    container.addEventListener("mouseleave", onMouseLeave);
    container.addEventListener("click", onClick);

    let frameId;
    function animate(t) {
      frameId = requestAnimationFrame(animate);

      smoothMouse[0] += (mouse[0] - smoothMouse[0]) * 0.08;
      smoothMouse[1] += (mouse[1] - smoothMouse[1]) * 0.08;
      hoverAmount += ((isHovered ? 1 : 0) - hoverAmount) * 0.08;
      burst *= 0.95;
      if (burst < 0.001) burst = 0;

      uniforms.uTime.value = t * 0.001 * settings.speed;
      uniforms.uAttenuation.value = settings.attenuation;
      uniforms.uColor.value.set(settings.color);
      uniforms.uColorTwo.value.set(settings.colorTwo);
      uniforms.uLineThickness.value = settings.lineThickness;
      uniforms.uBaseRadius.value = settings.baseRadius;
      uniforms.uRadiusStep.value = settings.radiusStep;
      uniforms.uScaleRate.value = settings.scaleRate;
      uniforms.uRingCount.value = settings.ringCount;
      uniforms.uOpacity.value = settings.opacity;
      uniforms.uNoiseAmount.value = settings.noiseAmount;
      uniforms.uRotation.value = (settings.rotation * Math.PI) / 180;
      uniforms.uRingGap.value = settings.ringGap;
      uniforms.uFadeIn.value = settings.fadeIn;
      uniforms.uFadeOut.value = settings.fadeOut;
      uniforms.uMouse.value.set(smoothMouse[0], smoothMouse[1]);
      uniforms.uMouseInfluence.value = settings.followMouse ? settings.mouseInfluence : 0;
      uniforms.uHoverAmount.value = hoverAmount;
      uniforms.uHoverScale.value = settings.hoverScale;
      uniforms.uParallax.value = settings.parallax;
      uniforms.uBurst.value = settings.clickBurst ? burst : 0;

      renderer.render(scene, camera);
    }
    frameId = requestAnimationFrame(animate);

    return {
      destroy() {
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", resize);
        if (ro) ro.disconnect();
        container.removeEventListener("mousemove", onMouseMove);
        container.removeEventListener("mouseenter", onMouseEnter);
        container.removeEventListener("mouseleave", onMouseLeave);
        container.removeEventListener("click", onClick);
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
        material.dispose();
      },
    };
  }

  window.createMagicRings = createMagicRings;
})();
