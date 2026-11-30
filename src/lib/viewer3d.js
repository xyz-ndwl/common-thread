/* =========================================================
   3D VIEWER — shows the .glb of the selected outfit
   - The .glb comes from the outfit's `model3d` (src/data/products.js),
     e.g. a person wearing the pieces (made with Tripo3D).
   - The model is scaled and positioned automatically to fit the view.
   - Rotates slowly; drag to turn it. Scrolling moves the page.
   - Three.js is not loaded until there is a .glb to show
     (dynamic import, so the page stays light).
   Used by src/sections/fit/Viewer3D.jsx.
   ========================================================= */

const HEIGHT = 1.8; // every model is scaled to this height (meters) so lighting and camera stay consistent

export async function createViewer(host) {
  const THREE = await import("three");
  const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  /* ---------- Renderer and scene ---------- */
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

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2.2, 5, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.5, bottom: -0.5, near: 0.5, far: 15 });
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8);
  rim.position.set(-3, 2.5, -2.5);
  scene.add(rim);

  // only the shadow is visible on the floor
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- Camera and controls ---------- */
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = false; // the studio is wide: the page must keep scrolling when the mouse is over it
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 + 0.02;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.addEventListener("start", () => { controls.autoRotate = false; });
  renderer.domElement.style.touchAction = "pan-y";

  let size = new THREE.Vector3(0.6, HEIGHT, 0.4);

  // Camera distance that fits the whole model (on narrow or wide stages)
  function fitCamera(keepAngle) {
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const wide = Math.max(size.x, size.z);
    const dist = Math.max(size.y / 2 / Math.tan(vFov / 2), wide / 2 / Math.tan(hFov / 2)) * 1.32 + wide / 2;
    // Aim slightly low so the model sits higher
    controls.target.set(0, size.y * 0.42, 0);
    if (keepAngle) {
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, dist);
    } else {
      camera.position.set(0, size.y * 0.56, dist);
    }
    controls.update();
  }

  /* ---------- Loading the .glb ---------- */
  const loader = new GLTFLoader();
  const cache = new Map(); // url -> Promise<THREE.Object3D>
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

  // Returns false when the .glb can't be loaded
  async function show(url) {
    const my = ++token;
    host.dataset.loading = "true";
    try {
      const model = await load(url);
      if (my !== token) return true; // something newer was selected
      if (current) scene.remove(current);

      // Center it, stand it on the floor, and scale it to HEIGHT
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
      return true;
    } catch (err) {
      if (my === token) delete host.dataset.loading;
      console.warn(`Could not load 3D model: ${url}`, err);
      return false;
    }
  }

  function reset() {
    controls.autoRotate = true;
    fitCamera(false);
  }

  /* ---------- Resize and render ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitCamera(true);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let onScreen = true;
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
  io.observe(host);
  let raf = 0;
  (function loop() {
    raf = requestAnimationFrame(loop);
    if (!onScreen || host.hidden) return;
    controls.update();
    renderer.render(scene, camera);
  })();

  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { show, reset, dispose };
}
