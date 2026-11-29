const container = document.getElementById("avatar3d");

const MODELS = {
  masc: { url: "assets/models/fitform-male.glb?v=3", hair: false },
  fem: { url: "assets/models/fitform-female.glb?v=3", hair: false },
};
const FALLBACK = {
  masc: { url: "assets/models/Avaturn-male-avatar.glb", hair: true },
  fem: { url: "assets/models/Avaturn-female-avatar.glb", hair: true },
};
const UNDERWEAR = "#2a2a2c";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

async function initAvatar() {
  container.dataset.loading = "true";

  const THREE = await import("three");
  const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f4f3f0");

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  scene.add(new THREE.HemisphereLight(0xf3f5f7, 0x8d8a85, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.7);
  key.position.set(1.4, 6, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 3.2, bottom: -0.5, near: 1, far: 12 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xeef2f5, 0.7);
  fill.position.set(-4, 2, 3);
  scene.add(fill);

  const ROOM = {
    src: "assets/photos/fitting-room.webp",
    w: 860, h: 1024,
    feet: [425, 845],
    pxPerM: 345,
    mirror: { x0: 583, y0: 213, x1: 815, y1: 798, feet: [690, 762], scale: 0.78 },
    anchorY: 0.85,
  };
  const PLINTH = 0;
  const roomTex = new THREE.TextureLoader().load(ROOM.src);
  roomTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = roomTex;
  const view = { W: 1, H: 1, s: 1, ox: 0, oy: 0, mirror: null };
  const mirrorCam = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.22 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.001;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  }

  function layoutView(W, H) {
    const s = Math.max(W / ROOM.w, H / ROOM.h);
    const dispW = ROOM.w * s, dispH = ROOM.h * s;
    const ox = clamp(W / 2 - ROOM.feet[0] * s, W - dispW, 0), oy = (H - dispH) * ROOM.anchorY;
    Object.assign(view, { W, H, s, ox, oy });
    roomTex.repeat.set(W / dispW, H / dispH);
    roomTex.offset.set(-ox / dispW, (dispH - H + oy) / dispH);

    const d = 7, P = ROOM.pxPerM * s;
    const fx = W / 2, fy = ROOM.feet[1] * s + oy;
    camera.aspect = W / H;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(H / P / 2 / d));
    camera.position.set((W / 2 - fx) / P, (fy - H / 2) / P, d);
    camera.lookAt(camera.position.x, camera.position.y, 0);
    camera.updateProjectionMatrix();

    const m = ROOM.mirror;
    const left = m.x0 * s + ox, top = m.y0 * s + oy, w = (m.x1 - m.x0) * s, h = (m.y1 - m.y0) * s;
    const Pm = P * m.scale;
    const mfx = m.feet[0] * s + ox - left, mfy = m.feet[1] * s + oy - top;
    mirrorCam.aspect = w / h;
    mirrorCam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / Pm / 2 / d));
    mirrorCam.position.set((mfx - w / 2) / Pm, (mfy - h / 2) / Pm, -d);
    mirrorCam.lookAt(mirrorCam.position.x, mirrorCam.position.y, 0);
    mirrorCam.updateProjectionMatrix();
    view.mirror = { left, top, w, h };
  }

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 48),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.06 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = PLINTH + 0.002;
  scene.add(floor);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 1.2;
  controls.maxDistance = 7;
  controls.minAzimuthAngle = -0.9;
  controls.maxAzimuthAngle = 0.9;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2 + 0.15;
  camera.position.set(0, 1.6 + PLINTH, 5.5);
  controls.target.set(0, 0.93 + PLINTH, 0);
  controls.enabled = false;

  let dragX = null, spin = 0, spinTarget = 0;
  renderer.domElement.style.touchAction = "pan-y";
  renderer.domElement.style.cursor = "grab";
  renderer.domElement.addEventListener("pointerdown", (e) => {
    dragX = e.clientX;
    renderer.domElement.setPointerCapture(e.pointerId);
    renderer.domElement.style.cursor = "grabbing";
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    spinTarget += (e.clientX - dragX) * 0.012;
    dragX = e.clientX;
  });
  const endDrag = () => { dragX = null; renderer.domElement.style.cursor = "grab"; };
  renderer.domElement.addEventListener("pointerup", endDrag);
  renderer.domElement.addEventListener("pointercancel", endDrag);

  const rig = new THREE.Group();
  rig.position.y = PLINTH;
  scene.add(rig);
  const loader = new GLTFLoader();
  const cache = {};
  let current = null;
  let lastState = null;

  const garmentCache = {};
  function loadGarment(product, type) {
    const url = product.models?.[type];
    if (!url) return null;
    const key = product.id + ":" + type;
    if (!(key in garmentCache)) {
      garmentCache[key] = loader.loadAsync(url).then((gltf) => {
        const root = gltf.scene;
        root.updateMatrixWorld(true);
        const group = new THREE.Group();
        root.traverse((o) => {
          if (!o.isMesh) return;
          const g = o.geometry.clone();
          g.applyMatrix4(o.matrixWorld);
          for (const name of Object.keys(g.attributes)) if (/^(skin|_)/.test(name)) g.deleteAttribute(name);
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => { m.side = THREE.DoubleSide; });
          const mesh = new THREE.Mesh(g, o.material);
          mesh.frustumCulled = false;
          mesh.castShadow = true;
          mesh.userData.src = g.attributes.position.array.slice();
          mesh.userData.normals = g.attributes.normal?.array;
          mesh.userData.offset = 0;
          group.add(mesh);
        });
        return group;
      }).catch((err) => {
        console.warn("Could not load 3D garment:", url, err);
        return null;
      });
    }
    return garmentCache[key];
  }

  function normalMapTex(size, height, repeat) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const img = g.createImageData(size, size);
    const H = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = height(x, y);
    const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const dx = at(x + 1, y) - at(x - 1, y), dy = at(x, y + 1) - at(x, y - 1);
        const nx = -dx * 2, ny = -dy * 2, nz = 1, l = Math.hypot(nx, ny, nz), k = (y * size + x) * 4;
        img.data[k] = (nx / l * 0.5 + 0.5) * 255;
        img.data[k + 1] = (ny / l * 0.5 + 0.5) * 255;
        img.data[k + 2] = (nz / l * 0.5 + 0.5) * 255;
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 8;
    return t;
  }
  const KNIT = normalMapTex(128, (x, y) => {
    const cx = (x % 8) - 4;
    const v = (((y + Math.abs(cx) * 1.2) % 8) / 8);
    return Math.abs(v - 0.5) * 0.9 + Math.sin(x * 12.9898 + y * 78.233) * 0.04;
  }, 70);
  const RIB = normalMapTex(64, (x) => 0.5 + 0.5 * Math.sin((x / 64) * Math.PI * 2 * 8), 60);
  function fabric(color, normalMap = KNIT, strength = 0.55) {
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.92,
      sheen: 0.7,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color("#ffffff").multiplyScalar(0.35),
      normalMap,
      normalScale: new THREE.Vector2(strength, strength),
      side: THREE.DoubleSide,
    });
  }

  function loadBody(type) {
    if (!cache[type]) {
      cache[type] = buildBody(type, MODELS[type]).catch((err) => {
        console.warn("Could not use body:", MODELS[type].url, err);
        if (MODELS[type].url === FALLBACK[type].url) throw err;
        console.warn("Falling back to Avaturn:", FALLBACK[type].url);
        return buildBody(type, FALLBACK[type]);
      });
    }
    return cache[type];
  }

  async function buildBody(type, opts) {
    const gltf = await loader.loadAsync(opts.url);
    const root = gltf.scene;
    root.updateMatrixWorld(true);

    let body = null;
    root.traverse((o) => {
      if (o.isMesh && !body) body = o;
    });
    body.frustumCulled = false;

    if (!body.matrixWorld.equals(new THREE.Matrix4()))
      console.warn("The body mesh has a transform (scale/rotate/move). In Blender: Ctrl+A > All Transforms before exporting.", opts.url);

    const missing = [];
    const bonePos = (name) => {
      let b = root.getObjectByName(name);
      if (!b) {
        const re = new RegExp("(^|[:_|]|mixamorig)" + name + "$", "i");
        root.traverse((o) => { if (!b && re.test(o.name)) b = o; });
      }
      if (!b) { missing.push(name); return new THREE.Vector3(); }
      return new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
    };
    const hips = bonePos("Hips"), spine = bonePos("Spine"), spine1 = bonePos("Spine1"), spine2 = bonePos("Spine2");
    const neck = bonePos("Neck"), head = bonePos("Head"), arm = bonePos("LeftArm"), hand = bonePos("LeftHand");
    const upLeg = bonePos("LeftUpLeg"), knee = bonePos("LeftLeg"), foot = bonePos("LeftFoot");
    if (missing.length) throw new Error("Missing bones: " + missing.join(", ") + " (needs a skeleton, e.g. Mixamo auto-rig)");
    body.geometry.computeBoundingBox();
    const L = {
      hipsY: hips.y,
      upLegY: upLeg.y,
      legX: Math.abs(upLeg.x),
      kneeY: knee.y,
      ankleY: foot.y,
      waistY: (spine.y + spine1.y) / 2,
      chestY: spine2.y + 0.03,
      bustTop: spine2.y + 0.11,
      armY: arm.y,
      armX: Math.abs(arm.x),
      armZ: arm.z,
      wristX: Math.abs(hand.x),
      handY: hand.y,
      handZ: hand.z,
      neckY: neck.y,
      head,
      zc: spine.z,
      neckZ: neck.z,
      legPts: [[upLeg.y, Math.abs(upLeg.x), upLeg.z], [knee.y, Math.abs(knee.x), knee.z], [foot.y, Math.abs(foot.x), foot.z]],
      heightCm: body.geometry.boundingBox.max.y * 100,
    };
    if (L.heightCm < 120 || L.heightCm > 230 || body.geometry.boundingBox.min.y < -0.05)
      console.warn("Unexpected body size or position (" + L.heightCm.toFixed(0) + " cm). Should be in meters, standing at y = 0.", opts.url);

    const src = body.geometry.attributes.position.array.slice();
    const normals = body.geometry.attributes.normal.array;
    const index = body.geometry.index.array;

    const nV = src.length / 3;
    const armWeight = new Float32Array(nV);
    const sIdx = body.geometry.attributes.skinIndex, sW = body.geometry.attributes.skinWeight;
    if (body.isSkinnedMesh && sIdx && sW) {
      const boneW = body.skeleton.bones.map((b) =>
        /^(mixamorig:?)?(Left|Right)(Arm|ForeArm|Hand)/.test(b.name) ? 1 : /^(mixamorig:?)?(Left|Right)Shoulder/.test(b.name) ? 0.35 : 0
      );
      for (let v = 0; v < nV; v++) {
        let w = 0;
        for (let k = 0; k < 4; k++) w += boneW[sIdx.getComponent(v, k)] * sW.getComponent(v, k);
        armWeight[v] = Math.min(1, w);
      }
    } else {
      for (let v = 0; v < nV; v++)
        armWeight[v] = src[v * 3 + 1] > L.armY - 0.13 ? smooth(L.armX - 0.05, L.armX + 0.05, Math.abs(src[v * 3])) : 0;
    }

    const rawSrc = src.slice();
    const unpose = Math.atan2(arm.y - hand.y, Math.abs(hand.x) - Math.abs(arm.x));
    L.unpose = unpose > 0.05 ? unpose : 0;
    if (L.unpose) {
      const pos = body.geometry.attributes.position.array;
      for (let v = 0; v < nV; v++) {
        const w = armWeight[v];
        if (w <= 0) continue;
        const i = v * 3, s = src[i] < 0 ? -1 : 1;
        const [x, y] = rotateArm(src[i], src[i + 1], -L.unpose * w, s * L.armX, L.armY);
        src[i] = pos[i] = x; src[i + 1] = pos[i + 1] = y;
        [normals[i], normals[i + 1]] = rotateArm(normals[i], normals[i + 1], -L.unpose * w, 0, 0, s);
      }
      body.geometry.attributes.position.needsUpdate = true;
      body.geometry.attributes.normal.needsUpdate = true;
      const [hx, hy] = rotateArm(Math.abs(hand.x), hand.y, -L.unpose, L.armX, L.armY, 1);
      L.wristX = hx;
      L.handY = hy;
      console.info("Model arms are lowered (" + ((unpose * 180) / Math.PI).toFixed(0) + "°); raised to a T-pose first.");
    }
    {
      let zMin = Infinity, zMax = -Infinity, xMax = 0;
      for (let i = 0; i < src.length; i += 3) {
        if (Math.abs(src[i + 1] - L.chestY) > 0.015 || armWeight[i / 3] > 0.2) continue;
        xMax = Math.max(xMax, Math.abs(src[i]));
        if (Math.abs(src[i]) < 0.05) { zMin = Math.min(zMin, src[i + 2]); zMax = Math.max(zMax, src[i + 2]); }
      }
      L.chestA = xMax;
      L.chestB = (zMax - zMin) / 2;
      L.chestZ = (zMax + zMin) / 2;
    }

    function garment(inside, clampPoint, offset, near = () => true) {
      const keep = [];
      for (let i = 0; i < index.length; i += 3) {
        const a = index[i], b = index[i + 1], c = index[i + 2];
        if ((inside(a) || inside(b) || inside(c)) && near(a) && near(b) && near(c)) keep.push(a, b, c);
      }
      const gsrc = src.slice();
      for (let i = 0; i < gsrc.length; i += 3) {
        const [x, y, z] = clampPoint(gsrc[i], gsrc[i + 1], gsrc[i + 2]);
        gsrc[i] = x; gsrc[i + 1] = y; gsrc[i + 2] = z;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(gsrc.slice(), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(normals.slice(), 3));
      g.setIndex(keep);
      const uv = new Float32Array((gsrc.length / 3) * 2);
      for (let v = 0, i = 0; i < gsrc.length; i += 3, v += 2) {
        const arm = armWeight[i / 3] > 0.5;
        uv[v] = arm ? gsrc[i + 1] * 1.4 + gsrc[i + 2] : gsrc[i] + gsrc[i + 2] * 0.7;
        uv[v + 1] = arm ? Math.abs(gsrc[i]) : gsrc[i + 1];
      }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const mat = new THREE.MeshStandardMaterial({ color: UNDERWEAR, roughness: 0.92, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(g, mat);
      mesh.frustumCulled = false;
      mesh.userData.offset = offset;
      mesh.userData.src = gsrc;
      mesh.visible = false;
      return mesh;
    }
    const X = (i) => src[i * 3], Y = (i) => src[i * 3 + 1];
    const armAt = (x, y) => y > L.armY - 0.11 && Math.abs(x) > L.armX - 0.015;
    const isArm = (i) => armAt(X(i), Y(i));
    const collarY = (x) => L.neckY - 0.035 + 7 * x * x;
    const nearNeck = (i) => (Math.abs(X(i)) < 0.1 && Y(i) > collarY(X(i))) || Y(i) > L.neckY + 0.045;
    const sgn = (x) => (x < 0 ? -1 : 1);

    const top = (hem, sleeveX) =>
      garment(
        (i) => Y(i) >= hem && !nearNeck(i) && (!isArm(i) || Math.abs(X(i)) <= sleeveX),
        (x, y, z) => {
          if (armAt(x, y)) return [Math.abs(x) > sleeveX ? sgn(x) * sleeveX : x, y, z];
          if (Math.abs(x) < 0.1) y = Math.min(y, collarY(x));
          return [x, Math.max(y, hem), z];
        },
        0,
        (i) => Y(i) >= hem - 0.04 && (!isArm(i) || Math.abs(X(i)) <= sleeveX + 0.04)
      );
    const band = (lo, hi, offset) =>
      garment(
        (i) => Y(i) >= lo && Y(i) <= hi && !isArm(i),
        (x, y, z) => [x, clamp(y, lo, hi), z],
        offset,
        (i) => Y(i) >= lo - 0.04 && Y(i) <= hi + 0.04
      );

    const parts = {
      topShort: top(L.upLegY + 0.03, L.armX + 0.15),
      topLong: top(L.upLegY + 0.005, L.wristX + 0.018),
      pants: band(L.ankleY + 0.012, L.hipsY + 0.075, 0.008),
      boxer: band(L.upLegY - 0.2, L.hipsY + 0.095, 0.004),
      bra: type === "fem" ? band(L.chestY - 0.09, L.bustTop, 0.004) : null,
    };
    parts.topShort.userData.offset = 0.011;
    parts.topLong.userData.offset = 0.012;

    const neckC = L.neckY - 0.05;
    const hemL = L.upLegY + 0.005, sleeveL = L.wristX + 0.018;
    const front = (i) => normals[i * 3 + 2] > 0.35;
    const hemBand = (hem) =>
      garment(
        (i) => Y(i) >= hem && Y(i) <= hem + 0.06 && !isArm(i),
        (x, y, z) => [x, clamp(y, hem, hem + 0.06), z],
        0.019,
        (i) => Y(i) >= hem - 0.04 && Y(i) <= hem + 0.1 && !isArm(i)
      );
    const cuffs = garment(
      (i) => isArm(i) && Math.abs(X(i)) >= sleeveL - 0.075 && Math.abs(X(i)) <= sleeveL,
      (x, y, z) => [sgn(x) * clamp(Math.abs(x), sleeveL - 0.075, sleeveL), y, z],
      0.019,
      (i) => isArm(i) && Math.abs(X(i)) >= sleeveL - 0.11
    );
    const pLo = hemL + 0.075, pHi = hemL + 0.24;
    const pocketHalf = (y) => lerp(0.14, 0.1, clamp((y - pLo) / (pHi - pLo), 0, 1));
    const pocket = garment(
      (i) => front(i) && Y(i) >= pLo && Y(i) <= pHi && Math.abs(X(i)) <= pocketHalf(Y(i)),
      (x, y, z) => {
        const yy = clamp(y, pLo, pHi);
        return [sgn(x) * Math.min(Math.abs(x), pocketHalf(yy)), yy, z];
      },
      0.026,
      (i) => front(i) && Y(i) >= pLo - 0.04 && Y(i) <= pHi + 0.04 && Math.abs(X(i)) < 0.19
    );
    const collar = garment(
      (i) => Math.abs(X(i)) < 0.1 && !isArm(i) && Y(i) <= collarY(X(i)) + 0.003 && Y(i) >= collarY(X(i)) - 0.028,
      (x, y, z) => [x, clamp(y, collarY(x) - 0.028, collarY(x)), z],
      0.017,
      (i) => Math.abs(X(i)) < 0.17 && Y(i) >= L.neckY - 0.12
    );
    Object.assign(parts, { hemS: hemBand(L.upLegY + 0.03), hemL: hemBand(hemL), cuffs, pocket, collar });
    for (const k of ["topShort", "topLong", "pants", "pocket"]) parts[k].material = fabric("#777777");
    for (const k of ["hemS", "hemL", "cuffs", "collar"]) parts[k].material = fabric("#777777", RIB, 0.9);

    const stringIdx = [-1, 1].map((sx) =>
      [0, 1, 2, 3, 4, 5, 6].map((k) => {
        const tx = sx * 0.042, ty = collarY(0.042) - 0.004 - k * 0.032;
        let best = -1, bd = Infinity;
        for (let v = 0; v < nV; v++) {
          if (normals[v * 3 + 2] < 0.5 || armWeight[v] > 0.1) continue;
          const d = Math.abs(src[v * 3] - tx) + Math.abs(src[v * 3 + 1] - ty);
          if (d < bd) { bd = d; best = v; }
        }
        return best;
      })
    );

    const shoes = new THREE.Group();
    const upperMat = new THREE.MeshPhysicalMaterial({ color: "#f3f2ee", roughness: 0.55, sheen: 0.3 });
    const soleMat = new THREE.MeshStandardMaterial({ color: "#e4e0d8", roughness: 0.8 });
    for (const sx of [-1, 1]) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let v = 0; v < nV; v++) {
        const x = src[v * 3], y = src[v * 3 + 1], z = src[v * 3 + 2];
        if (y > L.ankleY + 0.01 || Math.sign(x) !== sx) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2 + 0.012, hz = (z1 - z0) / 2 + 0.014;
      const upper = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), upperMat);
      upper.scale.set(hx, L.ankleY + 0.005, hz);
      upper.position.set(cx, 0.024, cz + 0.004);
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 32), upperMat);
      collarRing.rotation.x = Math.PI / 2 - 0.15;
      collarRing.scale.set(hx * 0.62, hz * 0.42, 0.06);
      collarRing.position.set(cx, L.ankleY + 0.03, cz - hz * 0.35);
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.026, 40), soleMat);
      sole.scale.set(hx * 1.04, 1, hz * 1.03);
      sole.position.set(cx, 0.013, cz + 0.004);
      shoes.add(upper, collarRing, sole);
    }
    shoes.visible = false;

    const pantsMat = parts.pants.material;
    const pantsCuffs = [-1, 1].map(() => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 8, true), pantsMat);
      m.visible = false;
      return m;
    });
    const hemRing = [-1, 1].map((sx) => {
      const ids = [];
      for (let v = 0; v < nV; v++) {
        const y = src[v * 3 + 1];
        if (Math.sign(src[v * 3]) === sx && y >= L.ankleY + 0.012 && y <= L.ankleY + 0.035 && armWeight[v] < 0.1) ids.push(v);
      }
      return ids;
    });

    const group = new THREE.Group();
    group.add(root);
    for (const m of Object.values(parts)) if (m) group.add(m);
    group.add(shoes, ...pantsCuffs);

    const capMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.85, side: THREE.DoubleSide });
    const cap = new THREE.Group();
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.104, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
    crown.scale.set(1, 0.82, 1.12);
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.02, 40, 1, true), capMat);
    capBand.scale.set(1, 1, 1.12);
    capBand.position.y = -0.01;
    const brimGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.007, 48, 1, false, -Math.PI / 2, Math.PI);
    const bp = brimGeo.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setY(i, bp.getY(i) - 2.2 * bp.getX(i) ** 2);
    brimGeo.computeVertexNormals();
    const brim = new THREE.Mesh(brimGeo, capMat);
    brim.scale.set(1.0, 1, 1.35);
    brim.position.set(0, -0.012, 0.075);
    brim.rotation.x = 0.1;
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x2c2c2c, roughness: 0.7 });
    const seams = new THREE.Group();
    seams.scale.copy(crown.scale);
    for (let k = 0; k < 6; k++) {
      const seam = new THREE.Mesh(new THREE.TorusGeometry(0.1045, 0.0016, 4, 40, Math.PI / 2), seamMat);
      seam.rotation.set(0, (k * Math.PI) / 3, Math.PI / 2);
      seams.add(seam);
    }
    cap.add(seams);
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), capMat);
    button.position.y = 0.085;
    cap.add(crown, capBand, brim, button);
    let topY = -Infinity, zMin = Infinity, zMax = -Infinity;
    for (let i = 0; i < src.length; i += 3) {
      const y = src[i + 1];
      if (y < L.head.y || Math.abs(src[i]) > 0.12) continue;
      if (y > topY) topY = y;
      if (y > L.head.y + 0.06) { zMin = Math.min(zMin, src[i + 2]); zMax = Math.max(zMax, src[i + 2]); }
    }
    cap.position.set(0, topY - 0.056, (zMin + zMax) / 2 + 0.006);

    const hairline = (x, z) => {
      const t = smooth(0.25, 0.92, (z - zMin) / (zMax - zMin));
      return lerp(topY - 0.15, topY - 0.052, t) + (Math.abs(x) > 0.06 ? 0.012 : 0);
    };
    const hair = garment(
      (i) => Y(i) > L.head.y && Math.abs(X(i)) < 0.12 && Y(i) >= hairline(X(i), src[i * 3 + 2]),
      (x, y, z) => [x, Math.max(y, hairline(x, z)), z],
      0.007,
      (i) => Y(i) > L.head.y && Math.abs(X(i)) < 0.13 && Y(i) >= hairline(X(i), src[i * 3 + 2]) - 0.02
    );
    hair.material = fabric(type === "fem" ? "#3b2a20" : "#211a15", KNIT, 1.2);
    hair.material.sheen = 0.2;
    hair.visible = opts.hair !== false;
    group.add(hair);
    if (type === "fem" && opts.hair !== false) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 24, 16), hair.material);
      bun.position.set(0, topY - 0.07, zMin - 0.025);
      group.add(bun);
    }
    cap.rotation.x = 0.08;
    cap.visible = false;
    group.add(cap);

    const hoodMat = fabric("#4f5141");
    const liningMat = fabric("#3a3c30");
    liningMat.side = THREE.BackSide;
    const hood = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, Math.PI - 0.35, Math.PI + 0.7, 0, Math.PI * 0.86), hoodMat);
    shell.scale.set(0.145, 0.15, 0.12);
    shell.rotation.x = -0.12;
    const lining = new THREE.Mesh(shell.geometry, liningMat);
    lining.scale.copy(shell.scale).multiplyScalar(0.93);
    lining.rotation.copy(shell.rotation);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 10, 48, Math.PI + 0.7), hoodMat);
    lip.rotation.set(Math.PI / 2, 0, Math.PI - 0.35);
    lip.scale.set(0.145, 0.12, 0.15);
    lip.position.y = -0.002;
    lip.rotation.x += -0.12;
    hood.add(shell, lining, lip);
    hood.position.set(0, L.neckY + 0.012, L.neckZ - 0.055);
    hood.visible = false;
    group.add(hood);
    group.traverse((o) => { if (o.isMesh) o.castShadow = true; });

    const entry = { type, group, body, src, rawSrc, normals, L, parts, cap, capMat, hood, hoodMat, liningMat, armWeight, stringIdx, shoes, pantsCuffs, hemRing, strings: null, hair };
    return entry;
  }

  function torsoFactor(y, L, P) {
    if (y < L.hipsY) return P.H;
    if (y < L.waistY) return lerp(P.H, P.W, smooth(L.hipsY, L.waistY, y));
    if (y < L.chestY) return lerp(P.W, P.C, smooth(L.waistY, L.chestY, y));
    if (y < L.armY) return lerp(P.C, 1 + (P.C - 1) * 0.6, smooth(L.chestY, L.armY, y));
    return lerp(1 + (P.C - 1) * 0.6, 1, smooth(L.armY, L.neckY + 0.02, y));
  }

  const ARM_DOWN = (78 * Math.PI) / 180;
  function rotateArm(x, y, a, px, py, s = x < 0 ? -1 : 1) {
    const c = Math.cos(a), sn = Math.sin(a);
    const dx = x - (px ? s * Math.abs(px) : 0), dy = y - py;
    return [(px ? s * Math.abs(px) : 0) + dx * c + s * dy * sn, py - s * dx * sn + dy * c];
  }
  function poseArm(x, y, w, px, py) {
    if (w <= 0) return [x, y];
    return rotateArm(x, y, ARM_DOWN * w, px, py);
  }

  function prepareGarment(E, mesh) {
    if (mesh.userData.armWeight) return;
    const raw = E.rawSrc, CELL = 0.03, grid = new Map();
    const key = (x, y, z) => x + "," + y + "," + z;
    for (let v = 0; v < raw.length / 3; v++) {
      const k = key(Math.floor(raw[v * 3] / CELL), Math.floor(raw[v * 3 + 1] / CELL), Math.floor(raw[v * 3 + 2] / CELL));
      let list = grid.get(k);
      if (!list) grid.set(k, (list = []));
      list.push(v);
    }
    const src = mesh.userData.src, nrm = mesh.userData.normals;
    const W = new Float32Array(src.length / 3);
    for (let v = 0; v < W.length; v++) {
      const x = src[v * 3], y = src[v * 3 + 1], z = src[v * 3 + 2];
      const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL);
      let best = -1, bd = Infinity;
      for (let r = 1; r <= 4 && best < 0; r++) {
        for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          const list = grid.get(key(cx + i, cy + j, cz + k));
          if (!list) continue;
          for (const b of list) {
            const d = (raw[b * 3] - x) ** 2 + (raw[b * 3 + 1] - y) ** 2 + (raw[b * 3 + 2] - z) ** 2;
            if (d < bd) { bd = d; best = b; }
          }
        }
      }
      W[v] = best >= 0 ? E.armWeight[best] : 0;
    }
    if (E.L.unpose) {
      for (let v = 0; v < W.length; v++) {
        if (W[v] <= 0) continue;
        const i = v * 3, s = src[i] < 0 ? -1 : 1, a = -E.L.unpose * W[v];
        [src[i], src[i + 1]] = rotateArm(src[i], src[i + 1], a, s * E.L.armX, E.L.armY);
        if (nrm) [nrm[i], nrm[i + 1]] = rotateArm(nrm[i], nrm[i + 1], a, 0, 0, s);
      }
    }
    mesh.userData.armWeight = W;
  }

  function legCenter(y, L) {
    const [a, b, c] = L.legPts;
    const t = y > b[0] ? (y - b[0]) / (a[0] - b[0]) : (y - c[0]) / (b[0] - c[0]);
    const [p, q] = y > b[0] ? [b, a] : [c, b];
    const k = clamp(t, 0, 1.3);
    return [lerp(p[1], q[1], k), lerp(p[2], q[2], k)];
  }

  function shapePoint(x, y, z, L, P, loose, wide, boxy = false, w = 0) {
    if (wide > 1 && y < L.upLegY) {
      const sgn = x < 0 ? -1 : 1;
      const [lx0, lz0] = legCenter(y, L);
      const cx = sgn * lx0;
      const dx = x - cx, dz = z - lz0, r = Math.hypot(dx, dz);
      const R = 0.064 * wide * smooth(L.upLegY + 0.02, L.upLegY - 0.14, y);
      if (r > 1e-4 && r < R) { x = cx + (dx * R) / r; z = lz0 + (dz * R) / r; }
    }
    if (boxy && w > 0.05) {
      const t = clamp((Math.abs(x) - L.armX) / (L.wristX - L.armX), 0, 1);
      const yc = lerp(L.armY, L.handY, t), zc = lerp(L.armZ, L.handZ, t);
      const dy = y - yc, dz = z - zc, r = Math.hypot(dy, dz);
      let R = lerp(0.052, 0.048, t);
      if (t > 0.86) R *= lerp(1, 0.8, (t - 0.86) / 0.14);
      if (r > 1e-4 && r < R) {
        const k = lerp(1, R / r, smooth(0.45, 0.95, w));
        y = yc + dy * k;
        z = zc + dz * k;
      }
    }
    if (boxy && w < 0.3 && y < L.chestY && y > L.hipsY - 0.12) {
      const dz = z - L.chestZ;
      const e = Math.hypot(x / L.chestA, dz / L.chestB);
      const k = 0.97 * smooth(L.hipsY - 0.12, L.hipsY, y) * (1 - w / 0.3);
      if (e > 1e-4 && e < k) { x *= k / e; z = L.chestZ + (dz * k) / e; }
    }
    const ax = Math.abs(x);
    const sign = x < 0 ? -1 : 1;

    const armW = y > L.armY - 0.11 ? smooth(L.armX - 0.04, L.armX + 0.03, ax) : 0;
    const legW = 1 - smooth(L.upLegY - 0.07, L.upLegY + 0.02, y);

    const f = torsoFactor(y, L, P) * loose;
    let tx = x * f;
    let tz = L.zc + (z - L.zc) * (1 + (f - 1) * 0.85);

    if (armW > 0) {
      const shift = sign * L.armX * (torsoFactor(L.armY, L, P) - 1);
      const a = 1 + (P.A * loose - 1) * armW;
      const ax2 = x + shift;
      const ay = L.armY + (y - L.armY) * a;
      const az = L.armZ + (z - L.armZ) * a;
      tx = lerp(tx, ax2, armW);
      tz = lerp(tz, az, armW);
      y = lerp(y, ay, armW);
    }

    if (legW > 0) {
      const cx = sign * L.legX;
      let t;
      if (y > L.kneeY) t = lerp(1 + (P.T - 1) * 0.5, P.T, smooth(L.kneeY, L.upLegY, y));
      else t = lerp(1 + (P.T - 1) * 0.2, 1 + (P.T - 1) * 0.5, smooth(L.ankleY, L.kneeY, y));
      t *= loose;
      if (wide > 1) t *= lerp(1, wide, 1 - smooth(L.ankleY + 0.05, L.kneeY + 0.05, y));
      const spread = L.legX * (P.H - 1) * 0.8;
      const lx = ax > 0.012 ? cx + sign * spread + (x - cx) * t : x;
      const lz = L.zc + (z - L.zc) * t;
      tx = lerp(tx, lx, legW);
      tz = lerp(tz, lz, legW);
    }
    if (w > 0) {
      const [px, py] = [L.armX * torsoFactor(L.armY, L, P), L.armY];
      [tx, y] = poseArm(tx, y, w, px, py);
    }
    return [tx, y, tz];
  }

  function shapeMesh(mesh, E, P, loose = 1, wide = 1, boxy = false) {
    const geometry = mesh.geometry;
    const out = geometry.attributes.position.array;
    const { normals, L } = E;
    const src = mesh.userData.src || E.src;
    const offset = mesh.userData.offset || 0;
    const nrm = mesh.userData.normals || normals;
    const W = mesh.userData.armWeight || (src.length === E.src.length ? E.armWeight : null);
    for (let i = 0; i < src.length; i += 3) {
      const w = W ? W[i / 3] : 0;
      const [x, y, z] = shapePoint(src[i], src[i + 1], src[i + 2], L, P, loose, wide, boxy, w);
      let nx = nrm[i], ny = nrm[i + 1];
      if (offset && w > 0) {
        const sg = src[i] < 0 ? -1 : 1, a = ARM_DOWN * w, c = Math.cos(a), sn = Math.sin(a);
        [nx, ny] = [nx * c + sg * ny * sn, -sg * nx * sn + ny * c];
      }
      out[i] = x + (offset && nx * offset);
      out[i + 1] = y + (offset && ny * offset);
      out[i + 2] = z + (offset && nrm[i + 2] * offset);
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeBoundingSphere();
  }

  function looseness(item, body) {
    if (!item) return 1;
    const ease = Fit.easeFor(item.product, item.size, body);
    const ref = item.product.category === "top" ? body.chest : body.hips;
    if (ease < 4) return 1.0;
    return 1 + (clamp(ease, 0, 45) / ref) * (item.product.category === "top" ? 0.45 : 0.4);
  }

  async function apply(state) {
    lastState = state;
    const { body, items } = state;
    const type = body.type === "fem" ? "fem" : "masc";
    const E = await loadBody(type);
    if (lastState !== state) return;

    if (current !== E) {
      if (current) rig.remove(current.group);
      rig.add(E.group);
      current = E;
    }

    const ref = Fit.estimate(type, 170, 65);
    const hs = body.height / 170;
    const bmi = body.weight / (body.height / 100) ** 2;
    const C = clamp(body.chest / ref.chest / hs, 0.75, 1.6);
    const W = clamp(body.waist / ref.waist / hs, 0.72, 1.7);
    const H = clamp(body.hips / ref.hips / hs, 0.78, 1.6);
    const P = { C, W, H, T: 1 + (H - 1) * 0.9, A: clamp(1 + (bmi - 22.5) * 0.022, 0.85, 1.4) };

    const top = items.find((i) => i.product.category === "top");
    const bottom = items.find((i) => i.product.category === "bottom");
    const head = items.find((i) => i.product.category === "head");

    const real = {};
    for (const item of [top, bottom, head]) {
      if (!item) continue;
      const g = await loadGarment(item.product, type);
      if (g) real[item.product.category] = g;
    }
    if (lastState !== state) return;
    E.realGroup ??= new THREE.Group();
    E.group.add(E.realGroup);
    E.realGroup.clear();

    shapeMesh(E.body, E, P);

    const { parts } = E;
    parts.boxer.visible = true;
    shapeMesh(parts.boxer, E, P);
    if (parts.bra) {
      parts.bra.visible = true;
      shapeMesh(parts.bra, E, P);
    }

    const long = top?.product.sleeves === "long";
    const topMesh = long ? parts.topLong : parts.topShort;
    const feats = top ? [top.product.name, ...(top.product.features || [])].join(" ") : "";
    const hasHood = /hood/i.test(feats);
    const topColor = top?.product.swatches?.[0] || "#777777";
    parts.topShort.visible = !!top && !long;
    parts.topLong.visible = !!top && long;
    parts.hemS.visible = !!top && !long;
    parts.hemL.visible = !!top && long;
    parts.cuffs.visible = !!top && long;
    parts.pocket.visible = !!top && /pocket/i.test(feats);
    parts.collar.visible = !!top && !hasHood;
    const pantsLoose = bottom ? looseness(bottom, body) * 1.1 : 1;
    if (top) {
      const tl = Math.max(looseness(top, body), pantsLoose + 0.04) * 1.04;
      for (const k of ["topShort", "topLong", "hemS", "hemL", "cuffs", "pocket", "collar"]) {
        const m = parts[k];
        if (!m.visible) continue;
        m.material.color.set(topColor);
        if (k !== "topShort" && k !== "topLong") m.material.color.multiplyScalar(k === "pocket" ? 0.84 : 0.9);
        shapeMesh(m, E, P, tl, 1, true);
      }
    }
    if (E.strings) { E.group.remove(E.strings); E.strings.traverse((o) => o.geometry?.dispose()); E.strings = null; }
    if (top && hasHood) {
      const pos = topMesh.geometry.attributes.position;
      const strings = new THREE.Group();
      const cordMat = fabric(topColor, KNIT, 0.3);
      cordMat.color.multiplyScalar(0.9);
      const tipMat = new THREE.MeshStandardMaterial({ color: "#c9c9c9", metalness: 0.8, roughness: 0.3 });
      for (const ids of E.stringIdx) {
        const pts = ids.map((v, k) => new THREE.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v) + 0.016 + k * 0.0015));
        const curve = new THREE.CatmullRomCurve3(pts);
        strings.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0032, 6), cordMat));
        const end = pts[pts.length - 1];
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.03, 10), tipMat);
        tip.position.set(end.x, end.y - 0.015, end.z);
        strings.add(tip);
      }
      strings.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      E.strings = strings;
      E.group.add(strings);
    }

    parts.pants.visible = !!bottom;
    E.pantsCuffs.forEach((m) => (m.visible = !!bottom));
    if (bottom) {
      parts.pants.material.color.set(bottom.product.swatches?.[0] || "#333333");
      const wide = (bottom.product.features || []).some((f) => /wide/i.test(f)) ? 1.3 : 1;
      shapeMesh(parts.pants, E, P, pantsLoose, wide);
      const pos = parts.pants.geometry.attributes.position;
      E.hemRing.forEach((ids, n) => {
        let cx = 0, cz = 0, cy = 0;
        for (const v of ids) { cx += pos.getX(v); cy += pos.getY(v); cz += pos.getZ(v); }
        cx /= ids.length; cy /= ids.length; cz /= ids.length;
        let r = 0;
        for (const v of ids) r += Math.hypot(pos.getX(v) - cx, pos.getZ(v) - cz);
        r = r / ids.length + 0.004;
        const bottomY = 0.032, h = cy - bottomY;
        const m = E.pantsCuffs[n];
        const g = new THREE.CylinderGeometry(r * 1.02, r * 1.07, h, 40, 8, true);
        const gp = g.attributes.position;
        for (let i = 0; i < gp.count; i++) {
          const yy = gp.getY(i) / h + 0.5;
          const bulge = 1 + 0.05 * Math.max(0, Math.sin((1 - yy) * Math.PI * 2.2)) * (1 - yy);
          const ang = Math.atan2(gp.getZ(i), gp.getX(i));
          const f = bulge * (1 + 0.015 * Math.sin(ang * 5));
          gp.setX(i, gp.getX(i) * f);
          gp.setZ(i, gp.getZ(i) * f);
        }
        g.computeVertexNormals();
        m.geometry.dispose();
        m.geometry = g;
        m.position.set(cx, bottomY + h / 2, cz);
        m.castShadow = true;
      });
    }
    E.shoes.visible = items.length > 0;

    E.cap.visible = !!head;

    E.hood.visible = !!top && hasHood;
    if (top && hasHood) {
      E.hoodMat.color.set(topColor);
      E.liningMat.color.set(topColor).multiplyScalar(0.86);
      const k = 1 + (P.C - 1) * 0.6;
      E.hood.scale.set(k, 1, k);
    }
    if (head) E.capMat.color.set(head.product.swatches?.[0] || "#141414");

    if (real.top) { parts.topShort.visible = parts.topLong.visible = false; }
    if (real.bottom) parts.pants.visible = false;
    if (real.head) E.cap.visible = false;
    for (const [cat, g] of Object.entries(real)) {
      const item = cat === "top" ? top : cat === "bottom" ? bottom : head;
      const loose = cat === "head" ? 1 : looseness(item, body);
      g.children.forEach((m) => { prepareGarment(E, m); shapeMesh(m, E, P, loose); });
      E.realGroup.add(g);
    }

    rig.scale.setScalar(body.height / E.L.heightCm);
    floor.scale.setScalar(clamp(Math.max(C, H), 1, 1.5));
  }

  await apply(window.fitformState ? window.fitformState() : { body: { type: "masc", height: 170, weight: 65, chest: 93, waist: 79, hips: 95 }, items: [] });
  window.addEventListener("fitform:change", (e) => apply(e.detail));

  delete container.dataset.loading;

  document.getElementById("resetAvatar")?.addEventListener("click", () => { spinTarget = 0; });

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    layoutView(w, h);
  };
  new ResizeObserver(resize).observe(container);
  resize();

  let onScreen = true;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }).observe(container);

  function render() {
    spin += (spinTarget - spin) * 0.15;
    rig.rotation.y = spin;
    const { W, H, mirror } = view;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.render(scene, camera);

    if (!mirror) return;
    const bg = scene.background;
    scene.background = null;
    shadowCatcher.visible = false;
    floor.visible = false;
    const exposure = renderer.toneMappingExposure;
    renderer.toneMappingExposure = exposure * 0.82;
    renderer.autoClear = false;
    const y = H - mirror.top - mirror.h;
    renderer.setScissorTest(true);
    renderer.setScissor(mirror.left, y, mirror.w, mirror.h);
    renderer.setViewport(mirror.left, y, mirror.w, mirror.h);
    renderer.clearDepth();
    renderer.render(scene, mirrorCam);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.autoClear = true;
    renderer.toneMappingExposure = exposure;
    scene.background = bg;
    shadowCatcher.visible = true;
    floor.visible = true;
  }
  (function loop() {
    requestAnimationFrame(loop);
    if (onScreen) render();
  })();

  window.fitform3d = {
    snapshot(width = 360) {
      render();
      const c = renderer.domElement;
      const out = document.createElement("canvas");
      out.width = width;
      out.height = Math.round((width * c.height) / c.width);
      out.getContext("2d").drawImage(c, 0, 0, out.width, out.height);
      return out.toDataURL("image/jpeg", 0.7);
    },
  };
}

let started = null;
function start3d() {
  started ??= initAvatar().catch((error) => {
    console.error("3D avatar failed to start:", error);
    delete container.dataset.loading;
    container.dataset.error = "true";
    container.textContent = "Unable to load the 3D viewer.";
  });
  return started;
}

if (container) {
  const nearFit = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      nearFit.disconnect();
      start3d();
    },
    { rootMargin: "300px 0px" }
  );
  nearFit.observe(container);
  window.fitformStart3d = start3d;
}
