const host = document.getElementById("viewer3d");
const HEIGHT = 1.8;

let ready = null;

async function init() {
  const THREE = await import("three");
  const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8a85, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2.2, 5, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.5, bottom: -0.5, near: 0.5, far: 15 });
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xeef2f5, 0.8);
  rim.position.set(-3, 2.5, -2.5);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 + 0.02;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.addEventListener("start", () => { controls.autoRotate = false; });
  renderer.domElement.style.touchAction = "pan-y";

  let size = new THREE.Vector3(0.6, HEIGHT, 0.4);

  function fitCamera(keepAngle) {
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const wide = Math.max(size.x, size.z);
    const dist = Math.max(size.y / 2 / Math.tan(vFov / 2), wide / 2 / Math.tan(hFov / 2)) * 1.32 + wide / 2;
    controls.target.set(0, size.y * 0.42, 0);
    if (keepAngle) {
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, dist);
    } else {
      camera.position.set(0, size.y * 0.56, dist);
    }
    controls.minDistance = dist * 0.45;
    controls.maxDistance = dist * 1.5;
    controls.update();
  }

  const loader = new GLTFLoader();
  const cache = new Map();
  let current = null;
  let token = 0;

  function load(url) {
    if (!cache.has(url)) {
      cache.set(
        url,
        loader.loadAsync(url).then((gltf) => gltf.scene).catch((err) => {
          cache.delete(url);
          throw err;
        })
      );
    }
    return cache.get(url);
  }

  async function show(url) {
    const my = ++token;
    host.dataset.loading = "true";
    try {
      const model = await load(url);
      if (my !== token) return;
      if (current) scene.remove(current);

      model.position.set(0, 0, 0);
      model.scale.setScalar(1);
      model.updateMatrixWorld(true);
      let box = new THREE.Box3().setFromObject(model);
      const h = box.max.y - box.min.y || 1;
      model.scale.setScalar(HEIGHT / h);
      model.updateMatrixWorld(true);
      box = new THREE.Box3().setFromObject(model);
      const c = box.getCenter(new THREE.Vector3());
      model.position.set(-c.x, -box.min.y, -c.z);
      model.traverse((o) => {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      size = box.getSize(new THREE.Vector3());

      scene.add(model);
      current = model;
      controls.autoRotate = true;
      fitCamera(false);
      delete host.dataset.loading;
    } catch (err) {
      if (my !== token) return;
      delete host.dataset.loading;
      console.warn(`Could not load 3D model: ${url}`, err);
      window.dispatchEvent(new CustomEvent("fitform:viewer-error", { detail: { url } }));
    }
  }

  function reset() {
    controls.autoRotate = true;
    fitCamera(false);
  }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitCamera(true);
  };
  new ResizeObserver(resize).observe(host);
  resize();

  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(host);
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen || host.hidden) return;
    controls.update();
    renderer.render(scene, camera);
  })();

  return { show, reset };
}

function start() {
  ready ??= init().catch((err) => {
    console.error("Could not start the 3D viewer:", err);
    host.dataset.error = "true";
    throw err;
  });
  return ready;
}

async function onStage(detail) {
  if (!detail?.url) return;
  try {
    const v = await start();
    v.show(detail.url);
  } catch {
    window.dispatchEvent(new CustomEvent("fitform:viewer-error", { detail: { url: detail.url } }));
  }
}

if (host) {
  window.addEventListener("fitform:stage", (e) => onStage(e.detail));
  window.addEventListener("fitform:reset-view", () => ready?.then((v) => v.reset()));
  onStage(window.fitformStage);
}
