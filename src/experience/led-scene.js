import * as THREE from 'three';

const SCREEN_WIDTH = 4.1;
const SCREEN_HEIGHT = SCREEN_WIDTH * 9 / 16;
const FRAME_WIDTH = 4.36;
const FRAME_HEIGHT = SCREEN_HEIGHT + 0.26;
const CABINET_COLUMNS = 4;
const CABINET_ROWS = 3;
const TRIPTYCH_WIDTH = 5.65;
const TRIPTYCH_HEIGHT = 3.25;

const SCREEN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SCREEN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uMode;
  uniform float uAspect;
  uniform vec2 uPointer;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float weight = 0.5;
    for (int octave = 0; octave < 4; octave++) {
      value += noise(p) * weight;
      p = mat2(1.63, 1.12, -1.12, 1.63) * p + vec2(2.1, -1.7);
      weight *= 0.5;
    }
    return value;
  }

  void main() {
    float time = uTime * 0.14;
    vec2 uv = (vUv - 0.5) * vec2(uAspect, 1.0);
    float broadNoise = fbm(uv * 3.1 + vec2(time * 0.7, -time * 0.52));

    // Domain warping bends the color fields into slow, folded, liquid ribbons.
    vec2 warped = uv;
    vec2 cursor = uPointer * vec2(uAspect, 1.0);
    float cursorDistance = length(uv - cursor);
    float cursorInfluence = exp(-cursorDistance * 3.9);
    float cursorRipple = sin(cursorDistance * 22.0 - time * 5.2) * cursorInfluence;
    warped += normalize(uv - cursor + vec2(0.0001)) * cursorInfluence * 0.22;
    warped += vec2(
      sin((uv.y - cursor.y) * 15.0 + time * 2.4),
      cos((uv.x - cursor.x) * 14.0 - time * 2.0)
    ) * cursorInfluence * 0.12;
    warped += vec2(cos(cursorDistance * 18.0), sin(cursorDistance * 18.0)) * cursorRipple * 0.035;
    warped.x += sin(uv.y * 5.2 + time * 1.4 + broadNoise * 2.0) * 0.15;
    warped.y += cos(uv.x * 4.6 - time * 1.1 + broadNoise * 1.7) * 0.12;
    warped += vec2(
      fbm(uv * 4.0 + vec2(time, 3.0)),
      fbm(uv * 4.2 + vec2(-2.0, -time))
    ) * 0.12;

    float fieldNoise = fbm(warped * 3.4 + vec2(time * 0.38, -time * 0.27));
    float contour = sin(
      warped.x * 4.1 + warped.y * 2.3 + fieldNoise * 3.5 + sin(warped.y * 5.0 + time) * 0.55
    );
    float folds = pow(clamp(1.0 - abs(contour), 0.0, 1.0), 7.0);
    float colorField = 0.5 + 0.5 * sin(
      warped.x * 2.3 - warped.y * 2.7 + fieldNoise * 4.0 + sin(warped.x * 3.1 + time) * 0.65
    );
    float redFlow = smoothstep(-0.38, 0.42, sin(
      warped.x * 2.9 + warped.y * 1.8 + fieldNoise * 2.4 - time * 0.8
    ));

    vec3 deepBlue = vec3(0.006, 0.018, 0.11);
    vec3 royalBlue = vec3(0.015, 0.13, 0.72);
    vec3 electricBlue = vec3(0.025, 0.32, 1.0);
    vec3 vermilion = vec3(0.82, 0.035, 0.055);
    vec3 scarlet = vec3(1.0, 0.12, 0.105);
    vec3 ice = vec3(0.50, 0.84, 1.0);

    vec3 blueField = mix(deepBlue, royalBlue, smoothstep(0.02, 0.94, colorField));
    blueField = mix(blueField, electricBlue, smoothstep(0.42, 0.95, fieldNoise + colorField * 0.24));
    vec3 redField = mix(vermilion, scarlet, smoothstep(0.18, 0.83, colorField + fieldNoise * 0.28));
    vec3 redBlue = mix(blueField, redField, smoothstep(0.12, 0.88, redFlow));
    redBlue = mix(redBlue, ice, folds * 0.55);

    vec3 coldField = mix(vec3(0.004, 0.027, 0.16), vec3(0.025, 0.39, 0.92), smoothstep(0.03, 0.91, colorField));
    coldField = mix(coldField, vec3(0.43, 0.84, 1.0), smoothstep(0.47, 0.91, fieldNoise + folds * 0.25));
    coldField = mix(coldField, vec3(0.88, 0.97, 1.0), folds * 0.48);

    vec3 emberField = mix(vec3(0.19, 0.012, 0.018), vec3(0.92, 0.09, 0.018), smoothstep(0.04, 0.9, colorField));
    emberField = mix(emberField, vec3(1.0, 0.36, 0.035), smoothstep(0.4, 0.9, fieldNoise + colorField * 0.24));
    emberField = mix(emberField, vec3(1.0, 0.78, 0.39), folds * 0.46);

    vec3 color = redBlue;
    if (uMode < 1.0) {
      color = mix(redBlue, coldField, smoothstep(0.0, 1.0, uMode));
    } else {
      color = mix(coldField, emberField, smoothstep(1.0, 2.0, uMode));
    }

    color *= 0.78 + 0.34 * smoothstep(0.02, 0.95, colorField);
    color += folds * mix(vec3(0.15, 0.17, 0.28), vec3(0.16, 0.26, 0.34), smoothstep(0.0, 1.0, uMode));

    // A restrained sub-pixel pattern hints at an LED surface without overwhelming the image.
    vec2 ledCell = fract(vUv * vec2(174.0, 98.0)) - 0.5;
    float ledDot = 1.0 - smoothstep(0.13, 0.30, length(ledCell));
    color *= 0.945 + ledDot * 0.055;
    color += ledDot * mix(vec3(0.075, 0.045, 0.035), vec3(0.055, 0.08, 0.095), smoothstep(0.0, 1.0, uMode));
    color *= 0.985 + 0.015 * sin(vUv.y * 720.0);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  void main() {
    float blue = exp(-length((vUv - vec2(0.24, 0.53)) * vec2(2.3, 2.8)) * 4.8);
    float red = exp(-length((vUv - vec2(0.79, 0.48)) * vec2(2.0, 2.6)) * 4.6);
    float alpha = (blue + red) * 0.16;
    vec3 color = mix(vec3(0.025, 0.12, 1.0), vec3(1.0, 0.045, 0.035), red / max(blue + red, 0.001));
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

function clamp01(value) {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

function unavailableMount(container) {
  if (container?.dataset) container.dataset.webgl = 'unavailable';
  return {
    available: false,
    setMode() {},
    setExplode() {},
    setScroll() {},
    destroy() {},
  };
}

/**
 * Mounts a self-contained procedural LED display. The caller owns layout and scroll timing;
 * this module only renders and exposes small, deterministic state controls.
 */
export function mountLedScene(container, { reducedMotion = false, variant = 'hero' } = {}) {
  if (!container || typeof container.appendChild !== 'function') return unavailableMount(container);

  const sceneVariant = variant === 'engineering' ? 'engineering' : 'hero';
  const motionPreference = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let motionReduced = Boolean(reducedMotion || motionPreference?.matches);
  const baseline = sceneVariant === 'engineering'
    ? { x: -0.15, y: -0.39, z: 0.018 }
    : { x: -0.045, y: -0.205, z: 0.012 };

  let renderer;
  let scene;
  let camera;
  let observer;
  let resizeObserver;
  let rafId = null;
  let disposed = false;
  let isAvailable = false;
  let inViewport = typeof IntersectionObserver === 'undefined';
  let pageVisible = typeof document === 'undefined' || !document.hidden;
  let hasRendered = false;
  let lastTimestamp = null;
  let elapsed = 0;
  let scrollProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let tiltTargetX = 0;
  let tiltTargetY = 0;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let screenSurface;
  let mode = 0;
  let modeTarget = 0;
  let lastWidth = 0;
  let lastHeight = 0;
  let screenMaterial;
  let modelRoot;
  let chassisGroup;
  let screenGroup;
  let frameGroup;
  let cabinetModules = [];
  let explodeProgress = 0;
  let triptych = null;
  const animatedScreens = [];
  const animatedCubes = [];
  const geometries = new Set();
  const materials = new Set();
  const cleanups = [];
  const renderRequest = typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame.bind(window)
    : (callback) => window.setTimeout(() => callback(performance.now()), 16);
  const cancelRender = typeof cancelAnimationFrame === 'function'
    ? cancelAnimationFrame.bind(window)
    : (id) => window.clearTimeout(id);

  const addGeometry = (geometry) => {
    geometries.add(geometry);
    return geometry;
  };
  const addMaterial = (material) => {
    materials.add(material);
    return material;
  };
  const addMesh = (parent, geometry, material, position = null) => {
    const mesh = new THREE.Mesh(addGeometry(geometry), addMaterial(material));
    if (position) mesh.position.set(position.x, position.y, position.z);
    parent.add(mesh);
    return mesh;
  };

  function removeCanvas() {
    if (renderer?.domElement?.parentNode === container) container.removeChild(renderer.domElement);
  }

  function release({ unavailable = false } = {}) {
    if (disposed) return;
    disposed = true;
    isAvailable = false;
    if (rafId !== null) {
      cancelRender(rafId);
      rafId = null;
    }
    observer?.disconnect();
    resizeObserver?.disconnect();
    cleanups.splice(0).forEach((cleanup) => cleanup());
    removeCanvas();
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    geometries.clear();
    materials.clear();
    renderer?.renderLists?.dispose?.();
    renderer?.dispose?.();
    if (container.dataset) {
      if (unavailable) container.dataset.webgl = 'unavailable';
      else delete container.dataset.webgl;
    }
  }

  function scheduleRender() {
    if (disposed || !isAvailable || !inViewport || !pageVisible || rafId !== null) return;
    rafId = renderRequest(drawFrame);
  }

  function updateModel(timestamp) {
    if (!motionReduced) {
      const delta = lastTimestamp === null ? 0 : Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      elapsed += delta;
      pointerX += (pointerTargetX - pointerX) * 0.075;
      pointerY += (pointerTargetY - pointerY) * 0.075;
      tiltX += (tiltTargetX - tiltX) * 0.075;
      tiltY += (tiltTargetY - tiltY) * 0.075;
      mode += (modeTarget - mode) * 0.055;
    } else {
      pointerX = pointerTargetX;
      pointerY = pointerTargetY;
      tiltX = tiltTargetX;
      tiltY = tiltTargetY;
      mode = modeTarget;
    }
    lastTimestamp = timestamp;

    const idleBob = !motionReduced && sceneVariant === 'hero' ? Math.sin(elapsed * 0.82) * 0.027 : 0;
    const idleRoll = !motionReduced && sceneVariant === 'hero' ? Math.sin(elapsed * 0.61) * 0.008 : 0;
    // O tilt usa a posição física do cursor; o líquido usa separadamente o UV real do raycast.
    modelRoot.rotation.x = baseline.x + tiltY * 0.048 - scrollProgress * 0.014;
    modelRoot.rotation.y = baseline.y + tiltX * 0.072 + scrollProgress * 0.065 - explodeProgress * 0.30;
    modelRoot.rotation.z = baseline.z + idleRoll + scrollProgress * 0.012;
    modelRoot.position.x = tiltX * 0.012;
    modelRoot.position.y = idleBob + tiltY * 0.012;
    screenMaterial.uniforms.uTime.value = motionReduced ? 0 : elapsed;
    screenMaterial.uniforms.uPointer.value.set(pointerX, -pointerY);
    screenMaterial.uniforms.uMode.value = mode;
    animatedScreens.forEach(({ material, phase }) => {
      material.uniforms.uTime.value = motionReduced ? 0 : elapsed + phase;
      material.uniforms.uMode.value = mode;
      material.uniforms.uPointer.value.set(0, 0);
    });
    animatedCubes.forEach(({ mesh, phase, baseY }) => {
      const wave = motionReduced ? 0 : Math.sin(elapsed * 1.25 + phase) * 0.055;
      mesh.position.y = baseY + wave;
      mesh.rotation.y = motionReduced ? 0 : Math.sin(elapsed * 0.9 + phase) * 0.16;
      mesh.rotation.x = motionReduced ? 0 : Math.cos(elapsed * 1.1 + phase) * 0.08;
    });
    if (triptych) {
      triptych.horizontal.position.y = 0.28 + (motionReduced ? 0 : Math.sin(elapsed * 0.72) * 0.045);
      triptych.horizontal.rotation.x = motionReduced ? 0 : Math.sin(elapsed * 0.58) * 0.035;
      triptych.horizontal.rotation.y = motionReduced ? 0 : Math.cos(elapsed * 0.64) * 0.055;
      const verticalBob = motionReduced ? 0 : Math.cos(elapsed * 0.84) * 0.075;
      triptych.verticalLeft.position.y = -0.16 + verticalBob;
      triptych.verticalRight.position.y = -0.16 - verticalBob;
      triptych.verticalLeft.rotation.x = motionReduced ? 0 : Math.cos(elapsed * 0.7) * 0.05;
      triptych.verticalRight.rotation.x = motionReduced ? 0 : Math.cos(elapsed * 0.7 + 1.2) * 0.05;
      triptych.verticalLeft.rotation.y = motionReduced ? 0 : Math.sin(elapsed * 0.62) * 0.075;
      triptych.verticalRight.rotation.y = motionReduced ? 0 : Math.sin(elapsed * 0.62 + 1.2) * 0.075;
      triptych.cubeBands.rotation.z = motionReduced ? 0 : Math.sin(elapsed * 0.5) * 0.018;
      triptych.cubeBands.position.x = motionReduced ? 0 : Math.sin(elapsed * 0.46) * 0.035;
    }
  }

  function drawFrame(timestamp) {
    rafId = null;
    if (disposed || !isAvailable || !inViewport || !pageVisible) return;
    try {
      updateModel(timestamp);
      renderer.render(scene, camera);
      if (!renderer.getContext().isContextLost() && !hasRendered) {
        hasRendered = true;
        container.dataset.webgl = 'ready';
      }
    } catch {
      release({ unavailable: true });
      return;
    }
    if (!motionReduced) scheduleRender();
  }

  function resizeToContainer() {
    if (disposed || !renderer) return;
    const bounds = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(bounds.width || container.clientWidth || 1));
    const height = Math.max(1, Math.floor(bounds.height || container.clientHeight || 1));
    if (width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;
    const mobile = typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : window.innerWidth <= 767;
    const pixelRatioLimit = mobile ? 1.5 : 1.8;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
    renderer.setSize(width, height, false);

    const aspect = width / height;
    const verticalFit = (sceneVariant === 'engineering' ? TRIPTYCH_HEIGHT : FRAME_HEIGHT) * 1.2;
    const horizontalFit = ((sceneVariant === 'engineering' ? TRIPTYCH_WIDTH : FRAME_WIDTH) * 1.12) / aspect;
    const viewHeight = Math.max(verticalFit, horizontalFit);
    const fov = THREE.MathUtils.degToRad(camera.fov);
    camera.position.set(0, 0, viewHeight / (2 * Math.tan(fov / 2)));
    camera.aspect = aspect;
    camera.near = 0.1;
    camera.far = 40;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    scheduleRender();
  }

  function handlePointerMove(event) {
    if (sceneVariant !== 'hero' || disposed) return;
    const bounds = container.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    tiltTargetX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    tiltTargetY = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
    pointerNdc.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
    );
    raycaster.setFromCamera(pointerNdc, camera);
    const hit = screenSurface ? raycaster.intersectObject(screenSurface, false)[0] : null;
    if (!hit?.uv) return;
    // UV is measured on the actual LED plane, so the liquid origin is exactly under the cursor.
    pointerTargetX = hit.uv.x * 2 - 1;
    pointerTargetY = hit.uv.y * 2 - 1;
    if (motionReduced) scheduleRender();
  }

  function handlePointerLeave() {
    pointerTargetX = 0;
    pointerTargetY = 0;
    tiltTargetX = 0;
    tiltTargetY = 0;
    if (motionReduced) scheduleRender();
  }

  function handleVisibilityChange() {
    pageVisible = !document.hidden;
    lastTimestamp = null;
    if (pageVisible) scheduleRender();
    else if (rafId !== null) {
      cancelRender(rafId);
      rafId = null;
    }
  }

  function handleMotionPreferenceChange(event) {
    motionReduced = Boolean(event.matches);
    lastTimestamp = null;
    scheduleRender();
  }

  function handleContextLost(event) {
    event.preventDefault();
    release({ unavailable: true });
  }

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.zIndex = '1';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    const model = new THREE.Group();
    modelRoot = model;
    scene.add(model);

    scene.add(new THREE.HemisphereLight(0xdce8ff, 0x171b25, 1.55));
    const keyLight = new THREE.DirectionalLight(0xfff3e7, 3.0);
    keyLight.position.set(-3.5, 4.2, 5.5);
    scene.add(keyLight);
    const coolFill = new THREE.DirectionalLight(0x4c72ff, 1.45);
    coolFill.position.set(4.0, -1.6, 3.0);
    scene.add(coolFill);
    const blueEdge = new THREE.PointLight(0x164dff, 7.0, 8.0, 2.0);
    blueEdge.position.set(-2.0, 0.15, 2.0);
    scene.add(blueEdge);
    const redEdge = new THREE.PointLight(0xff3328, 5.0, 7.0, 2.0);
    redEdge.position.set(2.2, -0.35, 1.45);
    scene.add(redEdge);

    chassisGroup = new THREE.Group();
    chassisGroup.name = 'cabinet-chassis';
    model.add(chassisGroup);
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x20252c, metalness: 0.82, roughness: 0.31 });
    const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x9da8b5, metalness: 0.92, roughness: 0.23 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x303943, metalness: 0.78, roughness: 0.34 });
    const rearMetal = new THREE.MeshStandardMaterial({ color: 0x252c34, metalness: 0.76, roughness: 0.39 });
    const seamMaterial = new THREE.MeshStandardMaterial({ color: 0x090c11, metalness: 0.34, roughness: 0.58 });
    const fastenerMaterial = new THREE.MeshStandardMaterial({ color: 0xb0bac4, metalness: 0.94, roughness: 0.2 });

    // The service chassis sits behind the removable rear cabinet cassettes.
    addMesh(
      chassisGroup,
      new THREE.BoxGeometry(FRAME_WIDTH - 0.07, FRAME_HEIGHT - 0.07, 0.055),
      rearMetal,
      { x: 0, y: 0, z: -0.365 },
    );
    for (let row = 0; row < 3; row += 1) {
      addMesh(chassisGroup, new THREE.BoxGeometry(FRAME_WIDTH - 0.14, 0.025, 0.04), darkMetal, {
        x: 0,
        y: (row - 1) * 0.76,
        z: -0.325,
      });
    }
    for (let column = 0; column < 5; column += 1) {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.022, FRAME_HEIGHT - 0.2, 0.04), darkMetal, {
        x: (column - 2) * 0.83,
        y: 0,
        z: -0.325,
      });
    }

    frameGroup = new THREE.Group();
    frameGroup.name = 'anodized-frame';
    frameGroup.position.z = 0.045;
    model.add(frameGroup);
    const railDepth = 0.18;
    const rail = (width, height, x, y) => addMesh(
      frameGroup,
      new THREE.BoxGeometry(width, height, railDepth),
      frameMaterial,
      { x, y, z: 0 },
    );
    rail(FRAME_WIDTH, 0.13, 0, FRAME_HEIGHT / 2 - 0.065);
    rail(FRAME_WIDTH, 0.13, 0, -FRAME_HEIGHT / 2 + 0.065);
    rail(0.13, FRAME_HEIGHT - 0.22, -FRAME_WIDTH / 2 + 0.065, 0);
    rail(0.13, FRAME_HEIGHT - 0.22, FRAME_WIDTH / 2 - 0.065, 0);

    // Fine machined highlights on the inner lip and discreet front-face fasteners.
    const trimZ = railDepth / 2 + 0.014;
    const trimH = 0.012;
    addMesh(frameGroup, new THREE.BoxGeometry(SCREEN_WIDTH, trimH, 0.012), edgeMaterial, { x: 0, y: SCREEN_HEIGHT / 2 - trimH / 2, z: trimZ });
    addMesh(frameGroup, new THREE.BoxGeometry(SCREEN_WIDTH, trimH, 0.012), edgeMaterial, { x: 0, y: -SCREEN_HEIGHT / 2 + trimH / 2, z: trimZ });
    addMesh(frameGroup, new THREE.BoxGeometry(trimH, SCREEN_HEIGHT, 0.012), edgeMaterial, { x: -SCREEN_WIDTH / 2 + trimH / 2, y: 0, z: trimZ });
    addMesh(frameGroup, new THREE.BoxGeometry(trimH, SCREEN_HEIGHT, 0.012), edgeMaterial, { x: SCREEN_WIDTH / 2 - trimH / 2, y: 0, z: trimZ });
    const fastenerGeometry = new THREE.SphereGeometry(0.021, 12, 8);
    for (const x of [-FRAME_WIDTH / 2 + 0.065, FRAME_WIDTH / 2 - 0.065]) {
      for (const y of [-FRAME_HEIGHT / 2 + 0.065, FRAME_HEIGHT / 2 - 0.065]) {
        addMesh(frameGroup, fastenerGeometry, fastenerMaterial, { x, y, z: trimZ + 0.009 });
      }
    }
    const statusLight = new THREE.MeshBasicMaterial({ color: 0xf44348, toneMapped: false });
    addMesh(frameGroup, new THREE.SphereGeometry(0.018, 12, 8), statusLight, {
      x: FRAME_WIDTH / 2 - 0.22,
      y: -FRAME_HEIGHT / 2 + 0.065,
      z: trimZ + 0.009,
    });

    // Individual die-cast cabinet modules reveal their seams and rear service hardware when exploded.
    cabinetModules = [];
    const tileWidth = SCREEN_WIDTH / CABINET_COLUMNS;
    const tileHeight = SCREEN_HEIGHT / CABINET_ROWS;
    for (let row = 0; row < CABINET_ROWS; row += 1) {
      for (let column = 0; column < CABINET_COLUMNS; column += 1) {
        const module = new THREE.Group();
        module.name = `cabinet-module-${row + 1}-${column + 1}`;
        const x = -SCREEN_WIDTH / 2 + (column + 0.5) * tileWidth;
        const y = SCREEN_HEIGHT / 2 - (row + 0.5) * tileHeight;
        module.position.set(x, y, -0.205);
        module.userData.basePosition = module.position.clone();
        const spreadX = (x === 0 ? 0 : Math.sign(x) * (0.24 + Math.abs(x) * 0.09)) + 0.2;
        const spreadY = Math.sign(y || (row === 0 ? 1 : -1)) * (0.16 + Math.abs(y) * 0.08);
        module.userData.explodeOffset = new THREE.Vector3(spreadX, spreadY, -0.22 - (row + column) * 0.008);
        module.userData.explodeRotation = new THREE.Vector3(Math.sign(y) * 0.08, -Math.sign(x) * 0.11, 0);
        module.userData.explodeDelay = (row * 0.055) + (column * 0.035);
        model.add(module);
        cabinetModules.push(module);

        addMesh(module, new THREE.BoxGeometry(tileWidth - 0.024, tileHeight - 0.024, 0.15), darkMetal);
        addMesh(module, new THREE.BoxGeometry(tileWidth - 0.095, tileHeight - 0.095, 0.014), rearMetal, { x: 0, y: 0, z: -0.082 });
        for (let vent = 0; vent < 3; vent += 1) {
          addMesh(module, new THREE.BoxGeometry(tileWidth * 0.48, 0.014, 0.009), seamMaterial, {
            x: 0,
            y: (vent - 1) * 0.052,
            z: -0.094,
          });
        }
        // Recessed-looking handle and four fasteners make the individual serviceable cassettes legible.
        addMesh(module, new THREE.BoxGeometry(tileWidth * 0.12, 0.11, 0.018), darkMetal, {
          x: -tileWidth * 0.34,
          y: 0,
          z: -0.096,
        });
        const screwX = tileWidth * 0.37;
        const screwY = tileHeight * 0.34;
        for (const sx of [-screwX, screwX]) {
          for (const sy of [-screwY, screwY]) {
            addMesh(module, fastenerGeometry, fastenerMaterial, { x: sx, y: sy, z: -0.101 });
          }
        }
      }
    }

    screenGroup = new THREE.Group();
    screenGroup.name = 'emitting-led-surface';
    screenGroup.position.z = 0.145;
    model.add(screenGroup);
    const haloMaterial = addMaterial(new THREE.ShaderMaterial({
      vertexShader: SCREEN_VERTEX_SHADER,
      fragmentShader: HALO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }));
    addMesh(screenGroup, new THREE.PlaneGeometry(SCREEN_WIDTH + 0.42, SCREEN_HEIGHT + 0.34), haloMaterial, { x: 0, y: 0, z: -0.065 });
    screenMaterial = addMaterial(new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMode: { value: 0 },
        uAspect: { value: SCREEN_WIDTH / SCREEN_HEIGHT },
        uPointer: { value: new THREE.Vector2() },
      },
      vertexShader: SCREEN_VERTEX_SHADER,
      fragmentShader: SCREEN_FRAGMENT_SHADER,
      side: THREE.FrontSide,
      toneMapped: true,
    }));
    screenSurface = addMesh(screenGroup, new THREE.PlaneGeometry(SCREEN_WIDTH, SCREEN_HEIGHT), screenMaterial);

    if (sceneVariant === 'engineering') {
      // A versão técnica é um triptico independente: horizontal, vertical e cubos em faixas.
      chassisGroup.visible = false;
      frameGroup.visible = false;
      screenGroup.visible = false;
      cabinetModules.forEach((module) => { module.visible = false; });

      const triptychRoot = new THREE.Group();
      triptychRoot.name = 'engineering-triptych';
      model.add(triptychRoot);
      const triptychFrame = addMaterial(new THREE.MeshStandardMaterial({ color: 0x202832, metalness: 0.84, roughness: 0.28 }));
      const triptychEdge = addMaterial(new THREE.MeshStandardMaterial({ color: 0x8e9baa, metalness: 0.94, roughness: 0.2 }));

      const createDisplay = (width, height, x, y, phase, tilt = 0, depth = 0.05) => {
        const display = new THREE.Group();
        display.position.set(x, y, depth);
        display.rotation.z = tilt;
        const body = addMesh(display, new THREE.BoxGeometry(width + 0.14, height + 0.14, 0.14), triptychFrame, { x: 0, y: 0, z: -0.045 });
        body.castShadow = true;
        const material = addMaterial(new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uMode: { value: 0 },
            uAspect: { value: width / height },
            uPointer: { value: new THREE.Vector2() },
          },
          vertexShader: SCREEN_VERTEX_SHADER,
          fragmentShader: SCREEN_FRAGMENT_SHADER,
          side: THREE.FrontSide,
          toneMapped: true,
        }));
        addMesh(display, new THREE.PlaneGeometry(width, height), material, { x: 0, y: 0, z: 0.04 });
        addMesh(display, new THREE.BoxGeometry(width + 0.04, 0.018, 0.018), triptychEdge, { x: 0, y: height / 2 + 0.012, z: 0.06 });
        addMesh(display, new THREE.BoxGeometry(width + 0.04, 0.018, 0.018), triptychEdge, { x: 0, y: -height / 2 - 0.012, z: 0.06 });
        addMesh(display, new THREE.BoxGeometry(0.018, height, 0.018), triptychEdge, { x: -width / 2 - 0.012, y: 0, z: 0.06 });
        addMesh(display, new THREE.BoxGeometry(0.018, height, 0.018), triptychEdge, { x: width / 2 + 0.012, y: 0, z: 0.06 });
        triptychRoot.add(display);
        animatedScreens.push({ material, phase });
        return display;
      };

      const horizontal = createDisplay(3.9, 2.18, 0, 0.28, 0.0, 0, -0.12);
      const verticalLeft = createDisplay(0.72, 1.62, -2.28, -0.16, 1.7, -0.045, 0.12);
      const verticalRight = createDisplay(0.72, 1.62, 2.28, -0.16, 2.6, 0.045, 0.12);
      const cubeBands = new THREE.Group();
      cubeBands.name = 'led-cube-bands';
      cubeBands.position.z = 0.12;
      triptychRoot.add(cubeBands);
      const cubeMaterial = addMaterial(new THREE.MeshStandardMaterial({ color: 0x202832, metalness: 0.8, roughness: 0.3 }));
      const cubeEdge = addMaterial(new THREE.MeshStandardMaterial({ color: 0x738293, metalness: 0.9, roughness: 0.24 }));
      const cubeGlow = addMaterial(new THREE.MeshBasicMaterial({ color: 0x3866ff, toneMapped: false }));
      const cubePixel = addMaterial(new THREE.MeshBasicMaterial({ color: 0xc2eaff, toneMapped: false }));
      const cubeFastener = addMaterial(new THREE.MeshStandardMaterial({ color: 0xaebbc8, metalness: 0.95, roughness: 0.16 }));
      const cubeScrewGeometry = new THREE.SphereGeometry(0.018, 8, 6);
      for (let band = 0; band < 3; band += 1) {
        for (let index = 0; index < 7; index += 1) {
          const cube = new THREE.Group();
          const x = -2.1 + index * 0.7;
          const y = -1.05 - band * 0.34;
          cube.position.set(x, y, 0.02 + band * 0.018);
          addMesh(cube, new THREE.BoxGeometry(0.48, 0.27, 0.24), cubeMaterial);
          addMesh(cube, new THREE.BoxGeometry(0.38, 0.17, 0.012), cubeGlow, { x: 0, y: 0, z: 0.125 });
          addMesh(cube, new THREE.BoxGeometry(0.5, 0.014, 0.014), cubeEdge, { x: 0, y: 0.145, z: 0.13 });
          addMesh(cube, new THREE.BoxGeometry(0.5, 0.014, 0.014), cubeEdge, { x: 0, y: -0.145, z: 0.13 });
          for (const px of [-0.105, 0.105]) {
            for (const py of [-0.045, 0.045]) {
              addMesh(cube, new THREE.BoxGeometry(0.065, 0.034, 0.014), cubePixel, { x: px, y: py, z: 0.14 });
            }
          }
          for (const sx of [-0.19, 0.19]) {
            for (const sy of [-0.095, 0.095]) {
              addMesh(cube, cubeScrewGeometry, cubeFastener, { x: sx, y: sy, z: 0.145 });
            }
          }
          cubeBands.add(cube);
          animatedCubes.push({ mesh: cube, phase: band * 0.7 + index * 0.22, baseY: y });
        }
      }
      triptych = { root: triptychRoot, horizontal, verticalLeft, verticalRight, cubeBands };
    }

    scene.add(camera);
    isAvailable = true;
    resizeToContainer();

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    cleanups.push(() => renderer?.domElement?.removeEventListener('webglcontextlost', handleContextLost, false));
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    cleanups.push(() => container.removeEventListener('pointermove', handlePointerMove));
    cleanups.push(() => container.removeEventListener('pointerleave', handlePointerLeave));

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      cleanups.push(() => document.removeEventListener('visibilitychange', handleVisibilityChange));
    }
    if (motionPreference) {
      if (typeof motionPreference.addEventListener === 'function') {
        motionPreference.addEventListener('change', handleMotionPreferenceChange);
        cleanups.push(() => motionPreference.removeEventListener('change', handleMotionPreferenceChange));
      } else if (typeof motionPreference.addListener === 'function') {
        motionPreference.addListener(handleMotionPreferenceChange);
        cleanups.push(() => motionPreference.removeListener(handleMotionPreferenceChange));
      }
    }
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => {
        inViewport = entries.some((entry) => entry.isIntersecting);
        if (inViewport) {
          lastTimestamp = null;
          scheduleRender();
        } else if (rafId !== null) {
          cancelRender(rafId);
          rafId = null;
        }
      }, { threshold: 0.01 });
      observer.observe(container);
    }
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeToContainer);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', resizeToContainer, { passive: true });
      cleanups.push(() => window.removeEventListener('resize', resizeToContainer));
    }
    scheduleRender();
  } catch {
    release({ unavailable: true });
    return unavailableMount(container);
  }

  function setMode(index) {
    if (disposed) return;
    const number = Number(index);
    modeTarget = Number.isFinite(number) ? ((Math.trunc(number) % 3) + 3) % 3 : 0;
    scheduleRender();
  }

  function setExplode(progress) {
    if (disposed) return;
    const amount = clamp01(progress);
    explodeProgress = amount;
    // Roteiro: chassis recua primeiro, depois a moldura abre, depois a superfície avança.
    const chassisReveal = THREE.MathUtils.smoothstep(amount, 0.03, 0.42);
    const frameReveal = THREE.MathUtils.smoothstep(amount, 0.18, 0.58);
    const screenReveal = THREE.MathUtils.smoothstep(amount, 0.34, 0.76);
    chassisGroup.position.z = -0.56 * chassisReveal;
    chassisGroup.position.x = -0.10 * chassisReveal;
    frameGroup.position.z = 0.045 + 0.44 * frameReveal;
    frameGroup.position.x = 0.14 * frameReveal;
    screenGroup.position.z = 0.145 + 0.92 * screenReveal;
    screenGroup.position.x = 0.20 * screenReveal;
    cabinetModules.forEach((module) => {
      const { basePosition, explodeOffset, explodeRotation } = module.userData;
      const localAmount = THREE.MathUtils.smoothstep(
        amount,
        module.userData.explodeDelay,
        Math.min(1, module.userData.explodeDelay + 0.58),
      );
      module.position.set(
        basePosition.x + explodeOffset.x * localAmount * 2.15,
        basePosition.y + explodeOffset.y * localAmount * 2.15,
        basePosition.z + explodeOffset.z * localAmount * 2.65,
      );
      module.rotation.x = explodeRotation.x * localAmount * 1.5;
      module.rotation.y = explodeRotation.y * localAmount * 1.6;
    });
    scheduleRender();
  }

  function setScroll(progress) {
    if (disposed) return;
    scrollProgress = clamp01(progress);
    if (motionReduced) scheduleRender();
  }

  return {
    get available() {
      return isAvailable && !disposed;
    },
    setMode,
    setExplode,
    setScroll,
    destroy() {
      release();
    },
  };
}
