window.MayaWorld = (() => {
  const D = window.MAYA_DATA;
  const SCALE = 0.1; // Maps 1600x1080 -> 160x108 3D units centered at (0, 0)
  const HALF_W = (D.worldWidth * SCALE) / 2;
  const HALF_H = (D.worldHeight * SCALE) / 2;

  const to3DX = (x2d) => (x2d - D.worldWidth / 2) * SCALE;
  const to3DZ = (y2d) => (y2d - D.worldHeight / 2) * SCALE;
  const to2DX = (x3d) => x3d / SCALE + D.worldWidth / 2;
  const to2DY = (z3d) => z3d / SCALE + D.worldHeight / 2;

  let canvas = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let stateRef = null;
  let callbacks = {};
  let paused = false;
  let lastTs = 0;
  let elapsed = 0;

  // Camera orbit state
  const camModes = [
    { dist: 21, pitch: 0.56 },
    { dist: 34, pitch: 0.78 },
    { dist: 12, pitch: 0.34 }
  ];
  let camModeIdx = 0;
  let camYaw = 0;
  let camPitch = camModes[0].pitch;
  let camDist = camModes[0].dist;
  const camLook = new THREE.Vector3();

  // Pointer / Drag / Raycaster
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let pointerDown = false;
  let pointerMoved = false;
  let downPos = { x: 0, y: 0 };
  let lastPointer = { x: 0, y: 0 };

  const keys = { up: false, down: false, left: false, right: false };
  let clickTarget = null;
  let targetRingMesh = null;
  let speedBoostTimer = 0;

  // Maya entity (in 2D coordinates for clean shared collision/zone logic, synced to 3D!)
  const maya = {
    x: 1520,
    y: 990,
    baseSpeed: 115,
    rotY: 0,
    walking: false,
    onCycle: false,
    stepPhase: 0,
    rig: null,
    lastLookSig: ""
  };

  // Maya's Pink & Gold 3D Bicycle
  const cycle = {
    x: 1465,
    y: 995,
    rotY: 0.4,
    wheelAngle: 0,
    mesh: null,
    frontWheel: null,
    rearWheel: null,
    crank: null,
    labelSprite: null
  };

  const friendStates = {};
  const houseStates = {};
  const pickups = [];
  const sparkles = [];
  const waterDrops = [];
  const clouds = [];
  const buildingSignSprites = [];
  let lakeMesh = null;
  let fountainOrb = null;

  let currentPrompt = null;
  let currentZoneId = "park";
  let lastLang = "bn";
  let activeHouseId = null;
  let lastHouseUiSig = "";

  const isEnterable = (b) => b.type === "house" || b.id === "maya_house";

  function makeLabelTexture(text, bgColor = "rgba(255,255,255,0.94)", borderColor = "#f59e0b", textColor = "#2b1d26") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 112;
    const g = c.getContext("2d");

    g.fillStyle = bgColor;
    g.beginPath();
    g.roundRect(12, 12, 488, 88, 30);
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = borderColor;
    g.stroke();

    g.fillStyle = textColor;
    g.font = "bold 40px 'Hind Siliguri', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 58);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createSpriteLabel(text, scaleW = 7.5, scaleH = 1.65, bg = "rgba(255,255,255,0.94)", border = "#f59e0b") {
    const mat = new THREE.SpriteMaterial({
      map: makeLabelTexture(text, bg, border),
      transparent: true,
      depthTest: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(scaleW, scaleH, 1);
    return sp;
  }

  function createCharacterRig({ dressColor, hairColor, isMaya, labelText }) {
    const root = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb0, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hairColor), roughness: 0.7 });
    const dressMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dressColor), roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      metalness: 0.35,
      roughness: 0.25
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b1d26, roughness: 0.4 });

    // Ground shadow disc
    const shadowGeo = new THREE.CircleGeometry(0.95, 20);
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x2b1d26, transparent: true, opacity: 0.22 });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.07;
    root.add(shadow);

    // Body pivot (for gentle bounce)
    const body = new THREE.Group();
    root.add(body);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.14, 0.12, 0.72, 10);
    const shoeGeo = new THREE.SphereGeometry(0.18, 10, 8);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.24, 0.78, 0);
    const leftLeg = new THREE.Mesh(legGeo, skinMat);
    leftLeg.position.y = -0.34;
    const leftShoe = new THREE.Mesh(shoeGeo, goldMat);
    leftShoe.position.set(0, -0.68, 0.06);
    leftShoe.scale.set(1, 0.65, 1.35);
    leftLegPivot.add(leftLeg, leftShoe);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.24, 0.78, 0);
    const rightLeg = new THREE.Mesh(legGeo, skinMat);
    rightLeg.position.y = -0.34;
    const rightShoe = new THREE.Mesh(shoeGeo, goldMat);
    rightShoe.position.set(0, -0.68, 0.06);
    rightShoe.scale.set(1, 0.65, 1.35);
    rightLegPivot.add(rightLeg, rightShoe);
    body.add(leftLegPivot, rightLegPivot);

    // Dress / Skirt
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.74, 1.18, 18), dressMat);
    skirt.position.y = 1.24;
    skirt.castShadow = true;
    body.add(skirt);

    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.045, 8, 24), goldMat);
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.67;
    body.add(hemTrim);

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.62, 14), dressMat);
    torso.position.y = 1.72;
    torso.castShadow = true;
    body.add(torso);

    // Arms
    const armGeo = new THREE.CylinderGeometry(0.11, 0.095, 0.68, 10);
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.44, 1.92, 0);
    const leftArm = new THREE.Mesh(armGeo, skinMat);
    leftArm.position.y = -0.3;
    leftArmPivot.add(leftArm);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.44, 1.92, 0);
    const rightArm = new THREE.Mesh(armGeo, skinMat);
    rightArm.position.y = -0.3;
    rightArmPivot.add(rightArm);
    body.add(leftArmPivot, rightArmPivot);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 18), skinMat);
    head.position.y = 2.46;
    head.castShadow = true;
    body.add(head);

    // Hair cap + flowing back hair
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.49, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairTop.position.set(0, 2.5, -0.03);
    hairTop.rotation.x = -0.22;
    body.add(hairTop);

    const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.85, 14), hairMat);
    hairBack.position.set(0, 2.08, -0.26);
    hairBack.rotation.x = 0.14;
    body.add(hairBack);

    // Eyes (facing +Z local forward)
    const eyeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, darkMat);
    eyeL.position.set(-0.16, 2.48, 0.41);
    const eyeR = new THREE.Mesh(eyeGeo, darkMat);
    eyeR.position.set(0.16, 2.48, 0.41);
    body.add(eyeL, eyeR);

    // Cute rosy cheeks
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.65 });
    const blushGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const bL = new THREE.Mesh(blushGeo, blushMat);
    bL.position.set(-0.26, 2.38, 0.37);
    bL.scale.set(1.2, 0.7, 0.4);
    const bR = new THREE.Mesh(blushGeo, blushMat);
    bR.position.set(0.26, 2.38, 0.37);
    bR.scale.set(1.2, 0.7, 0.4);
    body.add(bL, bR);

    // Equipment slots (mainly for Maya)
    const extras = {
      dressMat,
      crown: null,
      necklace: null,
      raniHaar: null,
      earrings: null,
      bangles: null,
      bag: null,
      shades: null
    };

    if (isMaya) {
      // 24K Gold Tiara
      const crown = new THREE.Group();
      crown.position.set(0, 2.94, 0.04);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 20), goldMat);
      band.rotation.x = Math.PI / 2;
      crown.add(band);
      for (let i = -1; i <= 1; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, i === 0 ? 0.28 : 0.2, 6), goldMat);
        spike.position.set(i * 0.16, 0.12, 0.24);
        crown.add(spike);
      }
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065),
        new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xbe185d, emissiveIntensity: 0.35 })
      );
      gem.position.set(0, 0.14, 0.32);
      crown.add(gem);
      crown.visible = false;
      body.add(crown);
      extras.crown = crown;

      // Necklace & Rani Haar
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), goldMat);
      neck.rotation.x = Math.PI / 2 + 0.25;
      neck.position.set(0, 1.98, 0.08);
      neck.visible = false;
      body.add(neck);
      extras.necklace = neck;

      const rani = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 20), goldMat);
      rani.rotation.x = Math.PI / 2 + 0.35;
      rani.position.set(0, 1.84, 0.12);
      rani.visible = false;
      body.add(rani);
      extras.raniHaar = rani;

      // Earrings
      const ears = new THREE.Group();
      const earDropGeo = new THREE.ConeGeometry(0.075, 0.18, 8);
      const earL = new THREE.Mesh(earDropGeo, goldMat);
      earL.position.set(-0.46, 2.32, 0.05);
      const earR = new THREE.Mesh(earDropGeo, goldMat);
      earR.position.set(0.46, 2.32, 0.05);
      ears.add(earL, earR);
      ears.visible = false;
      body.add(ears);
      extras.earrings = ears;

      // Gold Bangles
      const bangles = new THREE.Group();
      const bgGeo = new THREE.TorusGeometry(0.12, 0.025, 6, 14);
      const bgL = new THREE.Mesh(bgGeo, goldMat);
      bgL.rotation.x = Math.PI / 2;
      bgL.position.y = -0.52;
      leftArmPivot.add(bgL);
      const bgR = new THREE.Mesh(bgGeo, goldMat);
      bgR.rotation.x = Math.PI / 2;
      bgR.position.y = -0.52;
      rightArmPivot.add(bgR);
      bgL.visible = false;
      bgR.visible = false;
      extras.bangles = [bgL, bgR];

      // Handbag on right hand
      const bag = new THREE.Group();
      const bagBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.26, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 })
      );
      bagBody.position.set(0.05, -0.74, 0.04);
      const bagHandle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), goldMat);
      bagHandle.position.set(0.05, -0.61, 0.04);
      bag.add(bagBody, bagHandle);
      bag.visible = false;
      rightArmPivot.add(bag);
      extras.bag = bag;

      // Sunglasses
      const shades = new THREE.Group();
      shades.position.set(0, 2.48, 0.44);
      const lensMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.4, roughness: 0.2 });
      const lensGeo = new THREE.BoxGeometry(0.18, 0.11, 0.04);
      const l1 = new THREE.Mesh(lensGeo, lensMat);
      l1.position.x = -0.15;
      const l2 = new THREE.Mesh(lensGeo, lensMat);
      l2.position.x = 0.15;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), goldMat);
      shades.add(l1, l2, bridge);
      shades.visible = false;
      body.add(shades);
      extras.shades = shades;
    }

    // Floating Name Tag Sprite
    const labelSprite = createSpriteLabel(
      labelText,
      2.7,
      0.6,
      "rgba(255,255,255,0.92)",
      isMaya ? "#ec4899" : "#f59e0b"
    );
    labelSprite.position.set(0, 3.45, 0);
    root.add(labelSprite);

    return {
      root,
      body,
      leftLegPivot,
      rightLegPivot,
      leftArmPivot,
      rightArmPivot,
      labelSprite,
      extras
    };
  }

  function createCycleMesh(lang) {
    const root = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      metalness: 0.35,
      roughness: 0.25
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x33222b, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3, metalness: 0.4 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x9d174d, roughness: 0.5 });

    // Ground shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 20),
      new THREE.MeshBasicMaterial({ color: 0x2b1d26, transparent: true, opacity: 0.2 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(0.65, 1.35, 1);
    shadow.position.y = 0.06;
    root.add(shadow);

    function makeWheel(zPos) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(0, 0.5, zPos);

      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.075, 10, 24), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;
      wheelPivot.add(tire);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.028, 8, 20), rimMat);
      rim.rotation.y = Math.PI / 2;
      wheelPivot.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), goldMat);
      hub.rotation.z = Math.PI / 2;
      wheelPivot.add(hub);

      const spokeGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.78, 6);
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(spokeGeo, goldMat);
        sp.rotation.x = (Math.PI / 4) * i;
        wheelPivot.add(sp);
      }
      return wheelPivot;
    }

    const rearWheel = makeWheel(-0.82);
    const frontWheel = makeWheel(0.82);
    root.add(rearWheel, frontWheel);

    function addTube(p1, p2, radius = 0.055, mat = frameMat) {
      const v1 = new THREE.Vector3(...p1);
      const v2 = new THREE.Vector3(...p2);
      const len = v1.distanceTo(v2);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
      mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
      mesh.castShadow = true;
      root.add(mesh);
    }

    // Frame tubes (+Z is forward)
    addTube([0, 0.5, -0.82], [0, 0.54, -0.04], 0.045); // chainstay
    addTube([0, 0.5, -0.82], [0, 1.12, -0.28], 0.045); // seatstay
    addTube([0, 0.54, -0.04], [0, 1.24, -0.34], 0.055); // seat tube
    addTube([0, 0.54, -0.04], [0, 1.08, 0.56], 0.055);  // down tube
    addTube([0, 1.05, -0.24], [0, 1.08, 0.56], 0.05);  // top/step-through tube
    addTube([0, 1.44, 0.44], [0, 0.5, 0.82], 0.05);    // front fork + head tube

    // Saddle
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.38), seatMat);
    seat.position.set(0, 1.28, -0.36);
    seat.castShadow = true;
    root.add(seat);

    // Golden Handlebars + Pink Grips + Bell
    addTube([-0.34, 1.44, 0.42], [0.34, 1.44, 0.42], 0.038, goldMat);
    const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.16, 8), frameMat);
    gripL.rotation.z = Math.PI / 2;
    gripL.position.set(-0.34, 1.44, 0.42);
    const gripR = gripL.clone();
    gripR.position.x = 0.34;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), goldMat);
    bell.position.set(0.2, 1.5, 0.43);
    root.add(gripL, gripR, bell);

    // Front Basket with Flowers & Gold Sparkle
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.32), goldMat);
    basket.position.set(0, 1.18, 0.72);
    basket.castShadow = true;
    root.add(basket);
    const fl1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), frameMat);
    fl1.position.set(-0.1, 1.35, 0.72);
    const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    fl2.position.set(0.1, 1.35, 0.72);
    root.add(fl1, fl2);

    // Crank & Pedals
    const crank = new THREE.Group();
    crank.position.set(0, 0.54, -0.04);
    const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), goldMat);
    gear.rotation.z = Math.PI / 2;
    crank.add(gear);
    const pedGeo = new THREE.BoxGeometry(0.16, 0.04, 0.1);
    const pedL = new THREE.Mesh(pedGeo, frameMat);
    pedL.position.set(-0.18, 0.12, 0.08);
    const pedR = new THREE.Mesh(pedGeo, frameMat);
    pedR.position.set(0.18, -0.12, -0.08);
    crank.add(pedL, pedR);
    root.add(crank);

    // Parked label sprite
    const labelSprite = createSpriteLabel(
      lang === "bn" ? "🚲 মায়ার সাইকেল" : "🚲 Maya's Cycle",
      3.1,
      0.68,
      "rgba(255,245,250,0.95)",
      "#ec4899"
    );
    labelSprite.position.set(0, 2.25, 0);
    root.add(labelSprite);

    return { root, frontWheel, rearWheel, crank, labelSprite };
  }

  function buildEnvironment() {
    // Sky & Fog
    scene.background = new THREE.Color(0xffe9f2);
    scene.fog = new THREE.Fog(0xffe9f2, 115, 320);

    // Lights
    const hemi = new THREE.HemisphereLight(0xfff8e7, 0x4ade80, 0.62);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1cc, 0.85);
    sun.position.set(70, 110, 60);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 360;
    const d = 185;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // Base Lush Grass Plane
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF_W * 2 + 60, HALF_H * 2 + 60),
      new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.95 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);

    // Paved Society Roads
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
    const addRoad = (x1, y1, w2d, h2d) => {
      const w3 = w2d * SCALE;
      const d3 = h2d * SCALE;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.08, d3), roadMat);
      mesh.position.set(to3DX(x1 + w2d / 2), 0.02, to3DZ(y1 + h2d / 2));
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    addRoad(180, 260, 2940, 80);   // North Residential Lane
    addRoad(140, 690, 3100, 85);   // Main Shopping & Campus Avenue
    addRoad(140, 1135, 3000, 85);  // Central Park & Hospital Avenue
    addRoad(140, 1575, 2960, 85);  // South Villa & Lakeside Boulevard
    addRoad(340, 260, 80, 1400);   // West Avenue
    addRoad(1120, 260, 80, 1400);  // School-Park Avenue
    addRoad(1660, 260, 80, 1500);  // Central Grand Boulevard
    addRoad(2220, 260, 80, 1400);  // Mall-Hospital Avenue
    addRoad(2960, 260, 80, 1400);  // East Campus Avenue

    // Grand Central Golden Park Plaza
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(62, 0.12, 34),
      new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.8 })
    );
    plaza.position.set(to3DX(1700), 0.04, to3DZ(975));
    plaza.receiveShadow = true;
    scene.add(plaza);

    // 3D Central Golden Fountain
    const fGroup = new THREE.Group();
    fGroup.position.set(to3DX(1700), 0, to3DZ(975));
    const poolRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.8, 0.48, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.28 })
    );
    poolRim.rotation.x = Math.PI / 2;
    poolRim.position.y = 0.42;
    poolRim.castShadow = true;
    fGroup.add(poolRim);

    const poolWater = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.6, 0.45, 28),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.1 })
    );
    poolWater.position.y = 0.25;
    fGroup.add(poolWater);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 1.0, 2.3, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.6, roughness: 0.3 })
    );
    pillar.position.y = 1.25;
    pillar.castShadow = true;
    fGroup.add(pillar);

    fountainOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.8),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.2 })
    );
    fountainOrb.position.y = 3.0;
    fGroup.add(fountainOrb);
    scene.add(fGroup);

    // Fountain animated droplets
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const dropGeo = new THREE.SphereGeometry(0.13, 6, 6);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      scene.add(m);
      waterDrops.push({
        mesh: m,
        angle: (Math.PI * 2 * i) / 20,
        phase: Math.random()
      });
    }

    // Grand Sunset Sandy Beach & 3D Lake across the Southern Coast
    const beach = new THREE.Mesh(
      new THREE.BoxGeometry(345, 0.09, 24),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 })
    );
    beach.position.set(to3DX(1700), 0.02, to3DZ(1830));
    beach.receiveShadow = true;
    scene.add(beach);

    lakeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(345, 0.14, 34),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.15 })
    );
    lakeMesh.position.set(to3DX(1700), 0.05, to3DZ(2040));
    scene.add(lakeMesh);

    // Two Wooden Piers
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
    [1700, 2600].forEach((pierX) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 19), woodMat);
      pier.position.set(to3DX(pierX), 0.22, to3DZ(1870));
      pier.castShadow = true;
      pier.receiveShadow = true;
      scene.add(pier);

      for (const px of [-4.5, 4.5]) {
        for (const pz of [-7.5, 0, 7.5]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.3, 8), woodMat);
          post.position.set(pier.position.x + px, 0.6, pier.position.z + pz);
          post.castShadow = true;
          scene.add(post);
        }
      }
    });

    // Photo Spot Glowing Rings
    D.photoSpots.forEach((ps) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.7, 0.12, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xec4899 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(to3DX(ps.x), 0.16, to3DZ(ps.y));
      scene.add(ring);

      const camIcon = createSpriteLabel("📸 Photo Spot", 3.5, 0.78, "rgba(255,240,247,0.92)", "#ec4899");
      camIcon.position.set(to3DX(ps.x), 2.1, to3DZ(ps.y));
      scene.add(camIcon);
    });

    // Buildings in 3D
    D.buildings.forEach((b) => {
      const bw = b.w * SCALE;
      const bd = b.h * SCALE;
      const cx = to3DX(b.x + b.w / 2);
      const cz = to3DZ(b.y + b.h / 2);
      const isHouse = b.type === "house";
      const enterable = isEnterable(b);
      const wallH = isHouse ? 5.0 : (b.civicKind ? 7.2 : 6.2);

      const grp = new THREE.Group();
      grp.position.set(cx, 0, cz);

      const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.wallColor), roughness: 0.7 });
      const trimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.trimColor), roughness: 0.45 });
      const roofMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.roofColor), roughness: 0.5 });
      const doorOffsetX = (b.doorX - (b.x + b.w / 2)) * SCALE;

      if (enterable) {
        // Hollow 3D House with Furnished Interior, Hinged Door & Hinged Windows
        const wt = 0.42;
        const winW = 2.4;
        const winCX = bw * 0.29;
        const doorW = 3.0;
        const doorH = 3.6;
        const winBottom = 1.4;
        const winTop = 3.6;

        // Interior Floor & Cozy Rug
        const floor = new THREE.Mesh(
          new THREE.BoxGeometry(bw - wt, 0.14, bd - wt),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
        );
        floor.position.y = 0.08;
        floor.receiveShadow = true;
        grp.add(floor);

        const rug = new THREE.Mesh(
          new THREE.BoxGeometry(bw * 0.48, 0.06, bd * 0.44),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(b.roofColor), roughness: 0.9 })
        );
        rug.position.set(0, 0.17, 0.4);
        rug.receiveShadow = true;
        grp.add(rug);

        // Interior Furniture (Sofa/Bed, Side Table + Golden Lamp, Wall Art)
        const woodIntMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
        const cushionMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.trimColor), roughness: 0.65 });
        const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.7, 2.0), woodIntMat);
        sofaBase.position.set(-bw * 0.24, 0.5, -bd * 0.26);
        sofaBase.castShadow = true;
        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 0.45), cushionMat);
        sofaBack.position.set(-bw * 0.24, 1.1, -bd * 0.26 - 0.78);
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.9), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        pillow.position.set(-bw * 0.24 - 1.0, 1.0, -bd * 0.26);
        grp.add(sofaBase, sofaBack, pillow);

        const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.6), woodIntMat);
        table.position.set(bw * 0.25, 0.7, -bd * 0.26);
        table.castShadow = true;
        const lampShade = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 0.7, 10),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
        );
        lampShade.position.set(bw * 0.25, 1.75, -bd * 0.26);
        grp.add(table, lampShade);

        const painting = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 1.6, 0.12),
          new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.15 })
        );
        painting.position.set(0, 3.0, -bd / 2 + wt + 0.08);
        grp.add(painting);

        // Back, Left & Right Solid Walls
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(bw, wallH, wt), wallMat);
        backWall.position.set(0, wallH / 2, -bd / 2 + wt / 2);
        backWall.castShadow = true;
        backWall.receiveShadow = true;

        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wt, wallH, bd), wallMat);
        leftWall.position.set(-bw / 2 + wt / 2, wallH / 2, 0);
        leftWall.castShadow = true;
        leftWall.receiveShadow = true;

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wt, wallH, bd), wallMat);
        rightWall.position.set(bw / 2 - wt / 2, wallH / 2, 0);
        rightWall.castShadow = true;
        rightWall.receiveShadow = true;
        grp.add(backWall, leftWall, rightWall);

        // Front Wall Cutout Pieces (Real openings for Door & 2 Windows!)
        const fz = bd / 2 - wt / 2;
        const addFrontSeg = (xStart, xEnd, yStart, yEnd) => {
          const sw = xEnd - xStart;
          const sh = yEnd - yStart;
          if (sw <= 0.05 || sh <= 0.05) return;
          const seg = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, wt), wallMat);
          seg.position.set((xStart + xEnd) / 2, (yStart + yEnd) / 2, fz);
          seg.castShadow = true;
          seg.receiveShadow = true;
          grp.add(seg);
        };
        const halfW = bw / 2;
        const lWinL = -winCX - winW / 2;
        const lWinR = -winCX + winW / 2;
        const rWinL = winCX - winW / 2;
        const rWinR = winCX + winW / 2;
        const dL = doorOffsetX - doorW / 2;
        const dR = doorOffsetX + doorW / 2;

        addFrontSeg(-halfW, lWinL, 0, winTop);
        addFrontSeg(lWinL, lWinR, 0, winBottom);
        addFrontSeg(lWinR, dL, 0, winTop);
        addFrontSeg(dR, rWinL, 0, winTop);
        addFrontSeg(rWinL, rWinR, 0, winBottom);
        addFrontSeg(rWinR, halfW, 0, winTop);
        addFrontSeg(-halfW, halfW, winTop, wallH);

        // Hinged 3D Front Door
        const doorPivot = new THREE.Group();
        doorPivot.position.set(dL, 0, fz);
        const doorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(doorW, doorH, 0.2),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
        );
        doorMesh.position.set(doorW / 2, doorH / 2, 0);
        doorMesh.castShadow = true;
        const knob = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
        );
        knob.position.set(doorW - 0.35, 1.75, 0.14);
        doorPivot.add(doorMesh, knob);
        grp.add(doorPivot);

        // Hinged 3D Left & Right Windows
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0xbae6fd,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.2,
          transparent: true,
          opacity: 0.72,
          roughness: 0.15
        });
        const frameWinMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 });

        const makeHingedWindow = (hingeX, dirSign) => {
          const piv = new THREE.Group();
          piv.position.set(hingeX, (winBottom + winTop) / 2, fz + 0.08);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winTop - winBottom, 0.12), glassMat);
          pane.position.x = dirSign * (winW / 2);
          const barH = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.1, 0.12, 0.16), frameWinMat);
          barH.position.x = dirSign * (winW / 2);
          const barV = new THREE.Mesh(new THREE.BoxGeometry(0.12, winTop - winBottom, 0.16), frameWinMat);
          barV.position.x = dirSign * (winW / 2);
          piv.add(pane, barH, barV);
          grp.add(piv);
          return piv;
        };
        const winLPivot = makeHingedWindow(lWinL, 1);
        const winRPivot = makeHingedWindow(rWinR, -1);

        // Trim Base
        const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.4, 0.5, bd + 0.4), trimMat);
        baseTrim.position.y = 0.25;
        grp.add(baseTrim);

        // Roof Group (hides smoothly when Maya walks inside!)
        const roofGroup = new THREE.Group();
        const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.2, 1.3, bd + 1.2), roofMat);
        roof.position.y = wallH + 0.65;
        roof.castShadow = true;
        roofGroup.add(roof);
        grp.add(roofGroup);

        // Signboard
        const sign = createSpriteLabel(
          `${b.icon} ${b.name[lastLang]}`,
          isHouse ? 6.6 : 10.8,
          isHouse ? 1.45 : 2.35,
          "rgba(255,255,255,0.96)",
          b.trimColor
        );
        sign.position.set(0, wallH + 3.1, 0);
        grp.add(sign);
        buildingSignSprites.push({ b, sprite: sign });

        // Glowing Doormat
        const matMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(isHouse ? 1.3 : 1.7, isHouse ? 1.3 : 1.7, 0.1, 18),
          new THREE.MeshBasicMaterial({ color: isHouse ? 0xf472b6 : 0xfbbf24, transparent: true, opacity: 0.6 })
        );
        matMesh.position.set(doorOffsetX, 0.09, bd / 2 + 1.3);
        grp.add(matMesh);

        houseStates[b.id] = {
          b,
          doorOpen: false,
          winOpen: false,
          doorAngle: 0,
          winAngle: 0,
          doorPivot,
          winLPivot,
          winRPivot,
          roofGroup,
          sign
        };
      } else {
        // Non-enterable Shops & Civic Landmarks
        const wall = new THREE.Mesh(new THREE.BoxGeometry(bw, wallH, bd), wallMat);
        wall.position.y = wallH / 2;
        wall.castShadow = true;
        wall.receiveShadow = true;
        grp.add(wall);

        const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.4, 0.65, bd + 0.4), trimMat);
        baseTrim.position.y = 0.32;
        grp.add(baseTrim);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.2, 1.3, bd + 1.2), roofMat);
        roof.position.y = wallH + 0.65;
        roof.castShadow = true;
        grp.add(roof);

        let extraSignY = 3.1;
        if (b.id === "gold_palace") {
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(3.4, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.2 })
          );
          dome.position.y = wallH + 1.25;
          dome.castShadow = true;
          grp.add(dome);
          extraSignY = 6.0;
        } else if (b.id === "royal_mall") {
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(2.3),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, metalness: 0.3, roughness: 0.15 })
          );
          gem.position.y = wallH + 2.9;
          gem.castShadow = true;
          grp.add(gem);
          extraSignY = 6.0;
        } else if (b.civicKind === "school") {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 4.2), new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.6 }));
          tower.position.y = wallH + 2.8;
          tower.castShadow = true;
          const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.8, 4), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 }));
          spire.rotation.y = Math.PI / 4;
          spire.position.y = wallH + 5.8;
          const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.35 }));
          clock.rotation.x = Math.PI / 2;
          clock.position.set(0, wallH + 3.0, 2.2);
          grp.add(tower, spire, clock);
          extraSignY = 8.3;
        } else if (b.civicKind === "college") {
          const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.4 }));
          dome.position.y = wallH + 1.25;
          dome.castShadow = true;
          grp.add(dome);
          const colMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
          [-7.5, -4.5, 4.5, 7.5].forEach((cxOff) => {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, wallH, 10), colMat);
            col.position.set(cxOff, wallH / 2, bd / 2 + 0.55);
            col.castShadow = true;
            grp.add(col);
          });
          extraSignY = 6.8;
        } else if (b.civicKind === "hospital") {
          const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4 });
          const crossH = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.1, 1.3), redMat);
          crossH.position.y = wallH + 2.2;
          const crossV = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.6, 1.3), redMat);
          crossV.position.y = wallH + 2.2;
          grp.add(crossH, crossV);
          extraSignY = 6.2;
        }

        const winMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.25 });
        const winGeo = new THREE.BoxGeometry(3.2, 2.0, 0.25);
        const wL = new THREE.Mesh(winGeo, winMat);
        wL.position.set(-bw * 0.28, wallH * 0.54, bd / 2 + 0.08);
        const wR = new THREE.Mesh(winGeo, winMat);
        wR.position.set(bw * 0.28, wallH * 0.54, bd / 2 + 0.08);
        grp.add(wL, wR);

        const door = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 0.3), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }));
        door.position.set(doorOffsetX, 1.8, bd / 2 + 0.1);
        grp.add(door);

        const awning = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.45, 2.0), roofMat);
        awning.position.set(0, 4.5, bd / 2 + 0.95);
        awning.rotation.x = 0.25;
        grp.add(awning);

        const matMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(1.7, 1.7, 0.1, 18),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6 })
        );
        matMesh.position.set(doorOffsetX, 0.09, bd / 2 + 1.3);
        grp.add(matMesh);

        const sign = createSpriteLabel(
          `${b.icon} ${b.name[lastLang]}`,
          10.8,
          2.35,
          "rgba(255,255,255,0.96)",
          b.trimColor
        );
        sign.position.set(0, wallH + extraSignY, 0);
        grp.add(sign);
        buildingSignSprites.push({ b, sprite: sign });
      }

      scene.add(grp);
    });

    // Trees (Lush Green + Pink Sakura Cherry Blossoms!)
    const treePositions = [
      [180, 200, false], [1100, 190, false], [1680, 190, false], [2240, 190, false], [3080, 190, false],
      [340, 560, false], [1200, 560, false], [1730, 560, false], [2280, 560, false], [2920, 560, false],
      [1330, 810, false], [2060, 810, false], [1330, 1100, false], [2060, 1100, false],
      [1080, 980, false], [680, 980, false], [190, 1450, false], [1160, 1450, false],
      [1680, 1450, false], [2250, 1450, false], [3040, 1450, false],
      // Pink Cherry Blossom Garden (East)
      [3080, 920, true], [3280, 940, true], [3090, 1120, true], [3270, 1130, true]
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8 });
    const sakuraMat1 = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.75 });
    const sakuraMat2 = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.75 });
    treePositions.forEach(([tx, ty, isSakura]) => {
      const tGrp = new THREE.Group();
      tGrp.position.set(to3DX(tx), 0, to3DZ(ty));
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.8, 10), trunkMat);
      trunk.position.y = 1.4;
      trunk.castShadow = true;
      const crown1 = new THREE.Mesh(new THREE.SphereGeometry(2.3, 14, 12), isSakura ? sakuraMat1 : leafMat1);
      crown1.position.y = 3.8;
      crown1.castShadow = true;
      const crown2 = new THREE.Mesh(new THREE.SphereGeometry(1.65, 12, 10), isSakura ? sakuraMat2 : leafMat2);
      crown2.position.set(0.5, 5.1, 0.3);
      crown2.castShadow = true;
      tGrp.add(trunk, crown1, crown2);
      scene.add(tGrp);
    });

    // Lamps along Grand Central Park & Boulevards
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.9 });
    [
      [1420, 825], [1980, 825], [1420, 1115], [1980, 1115],
      [750, 700], [2600, 700], [750, 1580], [2600, 1580]
    ].forEach(([lx, ly]) => {
      const lGrp = new THREE.Group();
      lGrp.position.set(to3DX(lx), 0, to3DZ(ly));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.4, 8), lampMat);
      pole.position.y = 2.2;
      pole.castShadow = true;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), bulbMat);
      bulb.position.y = 4.6;
      lGrp.add(pole, bulb);
      scene.add(lGrp);
    });

    // Park Benches
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
    [[1540, 860], [1860, 860], [1540, 1090], [1860, 1090]].forEach(([bx, by]) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1.0), benchMat);
      bench.position.set(to3DX(bx), 0.45, to3DZ(by));
      bench.castShadow = true;
      scene.add(bench);
    });

    // Click-to-walk 3D Target Ring
    targetRingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.1, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xec4899 })
    );
    targetRingMesh.rotation.x = Math.PI / 2;
    targetRingMesh.position.y = 0.14;
    targetRingMesh.visible = false;
    scene.add(targetRingMesh);

    // Decorative Fluffy 3D Clouds
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 14; i++) {
      const cGrp = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.8 + (j === 1 ? 1.0 : 0), 10, 10), cloudMat);
        puff.position.x = (j - 1) * 3.1;
        puff.scale.y = 0.65;
        cGrp.add(puff);
      }
      cGrp.position.set(-150 + i * 24, 30 + (i % 3) * 4, -90 + (i % 5) * 40);
      scene.add(cGrp);
      clouds.push(cGrp);
    }
  }

  function spawnPickups() {
    const coinGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.2, 18);
    const barGeo = new THREE.BoxGeometry(1.6, 0.72, 0.95);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.48,
      metalness: 0.35,
      roughness: 0.22
    });

    const spots = [
      [1480, 900, "coin"], [1480, 1050, "coin"], [1920, 900, "coin"], [1920, 1050, "coin"],
      [1700, 810, "goldbar"], [1700, 1160, "coin"], [1160, 1170, "coin"], [660, 725, "goldbar"],
      [380, 725, "coin"], [380, 300, "coin"], [950, 300, "coin"], [1500, 300, "goldbar"],
      [2100, 300, "coin"], [2650, 300, "coin"], [2580, 725, "goldbar"], [3000, 725, "coin"],
      [3140, 1020, "goldbar"], [2800, 1170, "coin"], [2260, 1170, "coin"], [860, 1170, "coin"],
      [380, 1170, "coin"], [380, 1615, "coin"], [980, 1615, "goldbar"], [1700, 1615, "coin"],
      [2300, 1615, "coin"], [2850, 1615, "goldbar"], [1700, 1840, "coin"], [2600, 1840, "goldbar"],
      [1420, 725, "coin"], [1970, 725, "coin"]
    ];

    spots.forEach(([x, y, kind], idx) => {
      const mesh = new THREE.Mesh(kind === "goldbar" ? barGeo : coinGeo, goldMat);
      if (kind === "coin") mesh.rotation.x = Math.PI / 2;
      mesh.position.set(to3DX(x), 1.0, to3DZ(y));
      mesh.castShadow = true;
      scene.add(mesh);
      pickups.push({ id: idx, x, y, kind, collected: false, respawn: 0, mesh });
    });
  }

  function syncMayaEquipment(state) {
    if (!maya.rig) return;
    const sig = JSON.stringify(state.equipped) + "|" + state.lang;
    if (sig === maya.lastLookSig) return;
    maya.lastLookSig = sig;

    const outfit = D.items.find((i) => i.id === state.equipped.outfit);
    const dressColor = (outfit && outfit.color) || "#f472b6";
    maya.rig.extras.dressMat.color.set(dressColor);

    maya.rig.extras.crown.visible = state.equipped.crown === "tiara_gold";
    maya.rig.extras.necklace.visible = state.equipped.necklace === "necklace_gold" || state.equipped.necklace === "rani_haar" || state.equipped.necklace === "gold_choker";
    maya.rig.extras.raniHaar.visible = state.equipped.necklace === "rani_haar";
    maya.rig.extras.earrings.visible = Boolean(state.equipped.earrings);
    maya.rig.extras.bangles.forEach((b) => { b.visible = Boolean(state.equipped.bangles); });
    maya.rig.extras.bag.visible = Boolean(state.equipped.bag);
    maya.rig.extras.shades.visible = Boolean(state.equipped.glasses);

    const newLabel = state.lang === "bn" ? "👑 মায়া" : "👑 Maya";
    maya.rig.labelSprite.material.map.dispose();
    maya.rig.labelSprite.material.map = makeLabelTexture(newLabel, "rgba(255,255,255,0.94)", "#ec4899");
  }

  function syncLanguageSprites(lang) {
    if (lang === lastLang) return;
    lastLang = lang;
    buildingSignSprites.forEach(({ b, sprite }) => {
      sprite.material.map.dispose();
      sprite.material.map = makeLabelTexture(`${b.icon} ${b.name[lang]}`, "rgba(255,255,255,0.96)", b.trimColor);
    });
    const state = stateRef();
    D.friends.forEach((f) => {
      const fs = friendStates[f.id];
      const prefix = state.companionId === f.id ? "💖 " : "";
      fs.rig.labelSprite.material.map.dispose();
      fs.rig.labelSprite.material.map = makeLabelTexture(`${prefix}${f.name[lang]}`, "rgba(255,255,255,0.92)", "#f59e0b");
    });
    if (cycle.labelSprite) {
      cycle.labelSprite.material.map.dispose();
      cycle.labelSprite.material.map = makeLabelTexture(
        lang === "bn" ? "🚲 মায়ার সাইকেল" : "🚲 Maya's Cycle",
        "rgba(255,245,250,0.95)",
        "#ec4899"
      );
    }
  }

  function collidesWithWorld(nx, ny) {
    if (nx < 30 || nx > D.worldWidth - 30 || ny < 40 || ny > D.worldHeight - 30) return true;
    const onPier1 = nx >= 1645 && nx <= 1755 && ny >= 1765 && ny <= 1970;
    const onPier2 = nx >= 2545 && nx <= 2655 && ny >= 1765 && ny <= 1970;
    if (ny > 1865 && !onPier1 && !onPier2) return true;

    for (const b of D.buildings) {
      if (isEnterable(b)) {
        const hs = houseStates[b.id];
        const inOuter = nx > b.x - 10 && nx < b.x + b.w + 10 && ny > b.y - 10 && ny < b.y + b.h + 10;
        if (inOuter) {
          const inRoom = nx > b.x + 14 && nx < b.x + b.w - 14 && ny > b.y + 14 && ny < b.y + b.h - 14;
          const inDoorway = hs && hs.doorOpen && Math.abs(nx - b.doorX) < 12 && ny >= b.y + b.h - 18 && ny <= b.y + b.h + 14;
          if (!inRoom && !inDoorway) return true;
        }
      } else if (nx > b.x - 14 && nx < b.x + b.w + 14 && ny > b.y - 10 && ny < b.y + b.h + 12) {
        return true;
      }
    }
    if (Math.hypot(nx - 1700, ny - 975) < 55) return true;
    return false;
  }

  function moveEntity(ent, dx, dy) {
    if (!collidesWithWorld(ent.x + dx, ent.y)) ent.x += dx;
    if (!collidesWithWorld(ent.x, ent.y + dy)) ent.y += dy;
  }

  function addSparkles(x2d, y2d, colorHex, count = 10) {
    const geo = new THREE.OctahedronGeometry(0.18);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(to3DX(x2d), 1.2, to3DZ(y2d));
      scene.add(m);
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 4 + Math.random() * 6;
      sparkles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 3.5 + Math.random() * 4,
        vz: Math.sin(a) * spd,
        life: 0.65
      });
    }
  }

  function animateRig(rig, walking, stepPhase, yOffset = 0) {
    if (walking) {
      const swing = Math.sin(stepPhase) * 0.65;
      rig.leftLegPivot.rotation.x = swing;
      rig.rightLegPivot.rotation.x = -swing;
      rig.leftArmPivot.rotation.x = -swing * 0.7;
      rig.rightArmPivot.rotation.x = swing * 0.7;
      rig.body.position.y = yOffset + Math.abs(Math.sin(stepPhase)) * 0.14;
    } else {
      rig.leftLegPivot.rotation.x *= 0.85;
      rig.rightLegPivot.rotation.x *= 0.85;
      rig.leftArmPivot.rotation.x *= 0.85;
      rig.rightArmPivot.rotation.x *= 0.85;
      rig.body.position.y = yOffset + Math.sin(elapsed * 2.4) * 0.03;
    }
  }

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function bindInputs() {
    window.addEventListener("resize", resize);

    window.addEventListener("keydown", (e) => {
      if (paused) return;
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") { keys.up = true; clickTarget = null; }
      if (k === "s" || e.key === "ArrowDown") { keys.down = true; clickTarget = null; }
      if (k === "a" || e.key === "ArrowLeft") { keys.left = true; clickTarget = null; }
      if (k === "d" || e.key === "ArrowRight") { keys.right = true; clickTarget = null; }
      if (k === "b") {
        e.preventDefault();
        toggleCycle();
      }
      if (k === "f" && activeHouseId) {
        e.preventDefault();
        toggleHouseDoor(activeHouseId);
      }
      if (k === "g" && activeHouseId) {
        e.preventDefault();
        toggleHouseWindow(activeHouseId);
      }
      if ((k === "e" || e.key === " ") && currentPrompt) {
        e.preventDefault();
        if (callbacks.onInteract) callbacks.onInteract(currentPrompt);
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keys.up = false;
      if (k === "s" || e.key === "ArrowDown") keys.down = false;
      if (k === "a" || e.key === "ArrowLeft") keys.left = false;
      if (k === "d" || e.key === "ArrowRight") keys.right = false;
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (paused) return;
      pointerDown = true;
      pointerMoved = false;
      downPos = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointermove", (e) => {
      if (!pointerDown || paused) return;
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 7) {
        pointerMoved = true;
      }
      if (pointerMoved) {
        camYaw -= dx * 0.007;
        camPitch = Math.max(0.22, Math.min(1.22, camPitch + dy * 0.005));
      }
      lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointerup", (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      if (!pointerMoved && !paused && e.target === canvas) {
        const rect = canvas.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hit = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(groundPlane, hit)) {
          const x2 = Math.max(30, Math.min(D.worldWidth - 30, to2DX(hit.x)));
          const y2 = Math.max(40, Math.min(D.worldHeight - 30, to2DY(hit.z)));
          clickTarget = { x: x2, y: y2 };
        }
      }
    });

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      camDist = Math.max(9, Math.min(44, camDist + e.deltaY * 0.02));
    }, { passive: false });
  }

  function resize() {
    if (!canvas || !renderer || !camera) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(280, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function update(dt) {
    elapsed += dt;
    if (speedBoostTimer > 0) speedBoostTimer = Math.max(0, speedBoostTimer - dt);

    const state = stateRef();
    syncMayaEquipment(state);
    syncLanguageSprites(state.lang);

    // Camera-relative WASD input
    let inX = 0;
    let inZ = 0;
    if (keys.left) inX -= 1;
    if (keys.right) inX += 1;
    if (keys.up) inZ -= 1;
    if (keys.down) inZ += 1;

    let vx = 0;
    let vy = 0;
    if (inX !== 0 || inZ !== 0) {
      const len = Math.hypot(inX, inZ);
      inX /= len;
      inZ /= len;
      const cosY = Math.cos(camYaw);
      const sinY = Math.sin(camYaw);
      vx = inX * cosY + inZ * sinY;
      vy = -inX * sinY + inZ * cosY;
    } else if (clickTarget && !paused) {
      const dx = clickTarget.x - maya.x;
      const dy = clickTarget.y - maya.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        vx = dx / dist;
        vy = dy / dist;
      } else {
        clickTarget = null;
      }
    }

    const speed = maya.baseSpeed * (maya.onCycle ? 1.45 : 1) * (speedBoostTimer > 0 ? 1.25 : 1);
    maya.walking = !paused && (vx !== 0 || vy !== 0);
    if (maya.walking) {
      maya.stepPhase += dt * (maya.onCycle ? 6.5 : 7.5);
      moveEntity(maya, vx * speed * dt, vy * speed * dt);
      const desiredRot = Math.atan2(vx, vy);
      maya.rotY = lerpAngle(maya.rotY, desiredRot, Math.min(1, dt * 10));
    }

    // Sync Maya & Cycle 3D transforms
    maya.rig.root.position.set(to3DX(maya.x), 0, to3DZ(maya.y));
    maya.rig.root.rotation.y = maya.rotY;

    if (maya.onCycle && cycle.mesh) {
      cycle.x = maya.x;
      cycle.y = maya.y;
      cycle.rotY = maya.rotY;
      cycle.mesh.root.position.set(to3DX(maya.x), 0, to3DZ(maya.y));
      cycle.mesh.root.rotation.y = maya.rotY;

      maya.rig.body.position.z = -0.22;
      maya.rig.body.position.y = 0.72 + (maya.walking ? Math.abs(Math.sin(maya.stepPhase)) * 0.03 : 0);
      maya.rig.leftArmPivot.rotation.x = -0.9;
      maya.rig.rightArmPivot.rotation.x = -0.9;
      const pedal = maya.walking ? Math.sin(maya.stepPhase) * 0.42 : 0;
      maya.rig.leftLegPivot.rotation.x = -0.65 + pedal;
      maya.rig.rightLegPivot.rotation.x = -0.65 - pedal;

      if (maya.walking) {
        cycle.wheelAngle += dt * 4.0;
        cycle.frontWheel.rotation.x = cycle.wheelAngle;
        cycle.rearWheel.rotation.x = cycle.wheelAngle;
        cycle.crank.rotation.x = cycle.wheelAngle * 0.7;
        if (Math.random() < 0.18) {
          addSparkles(
            maya.x - Math.sin(maya.rotY) * 14,
            maya.y - Math.cos(maya.rotY) * 14,
            0xf472b6,
            1
          );
        }
      }
    } else {
      maya.rig.body.position.z = 0;
      animateRig(maya.rig, maya.walking, maya.stepPhase);
      if (cycle.mesh) {
        cycle.mesh.root.position.set(to3DX(cycle.x), 0, to3DZ(cycle.y));
        cycle.mesh.root.rotation.y = cycle.rotY;
      }
    }

    // Target ring
    if (clickTarget) {
      targetRingMesh.visible = true;
      targetRingMesh.position.set(to3DX(clickTarget.x), 0.14, to3DZ(clickTarget.y));
      const pulse = 0.85 + Math.sin(elapsed * 7) * 0.18;
      targetRingMesh.scale.set(pulse, pulse, 1);
    } else {
      targetRingMesh.visible = false;
    }

    // Friends AI + 3D animation
    D.friends.forEach((f) => {
      const fs = friendStates[f.id];
      const isCompanion = state.companionId === f.id;
      if (isCompanion) {
        const behindX = maya.x - Math.sin(maya.rotY) * 44;
        const behindY = maya.y - Math.cos(maya.rotY) * 44;
        const dx = behindX - fs.x;
        const dy = behindY - fs.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const spd = Math.min(speed * 0.96, dist * 4.2);
          fs.x += (dx / dist) * spd * dt;
          fs.y += (dy / dist) * spd * dt;
          fs.rotY = lerpAngle(fs.rotY, Math.atan2(dx, dy), Math.min(1, dt * 10));
          fs.stepPhase += dt * 10;
          fs.walking = true;
        } else {
          fs.walking = false;
        }
      } else {
        const dx = fs.targetX - fs.x;
        const dy = fs.targetY - fs.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          fs.x += (dx / dist) * 58 * dt;
          fs.y += (dy / dist) * 58 * dt;
          fs.rotY = lerpAngle(fs.rotY, Math.atan2(dx, dy), Math.min(1, dt * 8));
          fs.stepPhase += dt * 7;
          fs.walking = true;
        } else {
          fs.walking = false;
          fs.wait -= dt;
          if (fs.wait <= 0) {
            fs.targetX = f.homeX + (Math.random() - 0.5) * 90;
            fs.targetY = f.homeY + (Math.random() - 0.5) * 70;
            fs.wait = 2 + Math.random() * 2.5;
          }
        }
      }

      fs.rig.root.position.set(to3DX(fs.x), 0, to3DZ(fs.y));
      fs.rig.root.rotation.y = fs.rotY;
      animateRig(fs.rig, fs.walking, fs.stepPhase);

      const shouldShowHeart = isCompanion;
      if (fs.lastCompanion !== shouldShowHeart) {
        fs.lastCompanion = shouldShowHeart;
        const prefix = shouldShowHeart ? "💖 " : "";
        fs.rig.labelSprite.material.map.dispose();
        fs.rig.labelSprite.material.map = makeLabelTexture(`${prefix}${f.name[state.lang]}`, "rgba(255,255,255,0.92)", "#f59e0b");
      }
    });

    // Pickups spin, bob, collect
    for (const p of pickups) {
      if (p.collected) {
        p.respawn -= dt;
        if (p.respawn <= 0) {
          p.collected = false;
          p.mesh.visible = true;
        }
        continue;
      }
      p.mesh.rotation.y += dt * 2.4;
      p.mesh.position.y = 0.95 + Math.sin(elapsed * 3.5 + p.id) * 0.22;

      if (Math.hypot(maya.x - p.x, maya.y - p.y) < 32) {
        p.collected = true;
        p.respawn = 18;
        p.mesh.visible = false;
        const val = p.kind === "goldbar" ? 45 : 15;
        addSparkles(p.x, p.y, 0xfbbf24, 10);
        if (p.kind === "goldbar") window.MayaAudio.goldBar();
        else window.MayaAudio.coin();
        if (callbacks.onCollectGold) callbacks.onCollectGold(val, p.kind);
      }
    }

    // 3D Sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.vy -= 12 * dt;
      s.life -= dt;
      s.mesh.scale.setScalar(Math.max(0.01, s.life * 1.5));
      if (s.life <= 0) {
        scene.remove(s.mesh);
        sparkles.splice(i, 1);
      }
    }

    // Fountain & Lake & Clouds animation
    if (fountainOrb) {
      fountainOrb.rotation.y += dt * 1.6;
      fountainOrb.position.y = 2.9 + Math.sin(elapsed * 2.5) * 0.16;
    }
    waterDrops.forEach((wd) => {
      wd.phase = (wd.phase + dt * 0.9) % 1;
      const r = wd.phase * 3.3;
      const y = 2.4 + Math.sin(wd.phase * Math.PI) * 1.8 - wd.phase * 1.9;
      wd.mesh.position.set(
        to3DX(1700) + Math.cos(wd.angle) * r,
        Math.max(0.45, y),
        to3DZ(975) + Math.sin(wd.angle) * r
      );
    });
    if (lakeMesh) {
      lakeMesh.position.y = 0.05 + Math.sin(elapsed * 2) * 0.03;
    }
    clouds.forEach((c) => {
      c.position.x += dt * 0.8;
      if (c.position.x > 185) c.position.x = -185;
    });

    // Smoothly animate 3D Doors, Windows & Interior Roof Reveal
    let insideHouse = null;
    let nearestHouse = null;
    let nearestHouseDist = 88;

    Object.values(houseStates).forEach((hs) => {
      const b = hs.b;
      const targetDoor = hs.doorOpen ? Math.PI * 0.52 : 0;
      const targetWin = hs.winOpen ? Math.PI * 0.62 : 0;
      hs.doorAngle += (targetDoor - hs.doorAngle) * Math.min(1, dt * 10);
      hs.winAngle += (targetWin - hs.winAngle) * Math.min(1, dt * 10);
      hs.doorPivot.rotation.y = hs.doorAngle;
      hs.winLPivot.rotation.y = -hs.winAngle;
      hs.winRPivot.rotation.y = hs.winAngle;

      const isInside = maya.x > b.x + 8 && maya.x < b.x + b.w - 8 && maya.y > b.y + 8 && maya.y < b.y + b.h - 4;
      hs.roofGroup.visible = !isInside;
      hs.sign.visible = !isInside;
      if (isInside) {
        insideHouse = hs;
        if (maya.onCycle) toggleCycle(false);
      }
      const distDoor = Math.hypot(maya.x - b.doorX, maya.y - b.doorY);
      if (distDoor < nearestHouseDist) {
        nearestHouseDist = distDoor;
        nearestHouse = hs;
      }
    });

    const curHouse = insideHouse || nearestHouse;
    activeHouseId = curHouse ? curHouse.b.id : null;
    const houseUiSig = curHouse
      ? `${curHouse.b.id}|${curHouse.doorOpen}|${curHouse.winOpen}|${Boolean(insideHouse)}`
      : "";
    if (houseUiSig !== lastHouseUiSig) {
      lastHouseUiSig = houseUiSig;
      if (callbacks.onHouseNearby) {
        callbacks.onHouseNearby(curHouse ? {
          id: curHouse.b.id,
          name: curHouse.b.name,
          doorOpen: curHouse.doorOpen,
          winOpen: curHouse.winOpen,
          inside: Boolean(insideHouse)
        } : null);
      }
    }

    // Smooth Third-Person Camera Update (gently zooms inside houses!)
    const effectiveDist = insideHouse ? Math.min(camDist, 14.5) : camDist;
    const effectivePitch = insideHouse ? Math.max(camPitch, 0.72) : camPitch;
    const targetLook = new THREE.Vector3(to3DX(maya.x), 2.1, to3DZ(maya.y));
    camLook.lerp(targetLook, Math.min(1, dt * 8));
    const horiz = Math.cos(effectivePitch) * effectiveDist;
    const vert = Math.sin(effectivePitch) * effectiveDist;
    camera.position.set(
      camLook.x + Math.sin(camYaw) * horiz,
      camLook.y + vert,
      camLook.z + Math.cos(camYaw) * horiz
    );
    camera.lookAt(camLook);

    // Zone check
    const zone = D.zones.find((z) => maya.x >= z.x1 && maya.x <= z.x2 && maya.y >= z.y1 && maya.y <= z.y2) || D.zones[0];
    if (zone.id !== currentZoneId) {
      currentZoneId = zone.id;
      if (callbacks.onZoneChange) callbacks.onZoneChange(zone);
    }

    // Nearest interaction prompt
    let best = null;
    let bestDist = 72;
    for (const b of D.buildings) {
      const d = Math.hypot(maya.x - b.doorX, maya.y - b.doorY);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: "building", data: b };
      }
    }
    for (const f of D.friends) {
      const fs = friendStates[f.id];
      const d = Math.hypot(maya.x - fs.x, maya.y - fs.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: "friend", data: f };
      }
    }
    for (const ps of D.photoSpots) {
      const d = Math.hypot(maya.x - ps.x, maya.y - ps.y);
      if (d < 85 && d < bestDist + 10) {
        bestDist = d;
        best = { kind: "photo", data: ps };
      }
    }
    if (!maya.onCycle && Math.hypot(maya.x - cycle.x, maya.y - cycle.y) < 52 && bestDist > 42) {
      best = { kind: "cycle" };
    }
    currentPrompt = best;
    if (callbacks.onPromptChange) callbacks.onPromptChange(currentPrompt);
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  function init(canvasEl, getStateFn, cb) {
    canvas = canvasEl;
    stateRef = getStateFn;
    callbacks = cb || {};
    lastLang = stateRef().lang;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.5, 280);

    buildEnvironment();
    spawnPickups();

    // Build Maya 3D Rig
    maya.rig = createCharacterRig({
      dressColor: "#f472b6",
      hairColor: "#2c1921",
      isMaya: true,
      labelText: lastLang === "bn" ? "👑 মায়া" : "👑 Maya"
    });
    scene.add(maya.rig.root);

    // Build Maya's Pink & Gold 3D Bicycle
    cycle.mesh = createCycleMesh(lastLang);
    cycle.frontWheel = cycle.mesh.frontWheel;
    cycle.rearWheel = cycle.mesh.rearWheel;
    cycle.crank = cycle.mesh.crank;
    cycle.labelSprite = cycle.mesh.labelSprite;
    scene.add(cycle.mesh.root);

    // Build 3D Friends
    D.friends.forEach((f) => {
      const rig = createCharacterRig({
        dressColor: f.dressColor,
        hairColor: f.hairColor,
        isMaya: false,
        labelText: f.name[lastLang]
      });
      scene.add(rig.root);
      friendStates[f.id] = {
        x: f.homeX,
        y: f.homeY,
        targetX: f.homeX,
        targetY: f.homeY,
        wait: Math.random() * 2,
        stepPhase: 0,
        rotY: 0,
        walking: false,
        lastCompanion: false,
        rig
      };
    });

    camLook.set(to3DX(maya.x), 2.1, to3DZ(maya.y));
    resize();
    requestAnimationFrame(resize);
    bindInputs();
    lastTs = performance.now();
    requestAnimationFrame(loop);
  }

  function setDir(dir, active) {
    if (dir in keys) {
      keys[dir] = active;
      if (active) clickTarget = null;
    }
  }

  function setPaused(val) {
    paused = val;
    if (val) keys.up = keys.down = keys.left = keys.right = false;
  }

  function boostSpeed(seconds = 20) {
    speedBoostTimer = Math.max(speedBoostTimer, seconds);
  }

  function cycleCamera() {
    camModeIdx = (camModeIdx + 1) % camModes.length;
    const mode = camModes[camModeIdx];
    camDist = mode.dist;
    camPitch = mode.pitch;
    if (camModeIdx === 2) {
      // Front-angle hero view facing Maya
      camYaw = maya.rotY + 0.35;
    }
    return camModeIdx;
  }

  function toggleCycle(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !maya.onCycle;
    if (next === maya.onCycle) return maya.onCycle;
    maya.onCycle = next;
    if (maya.onCycle) {
      cycle.x = maya.x;
      cycle.y = maya.y;
      cycle.rotY = maya.rotY;
      if (cycle.labelSprite) cycle.labelSprite.visible = false;
      window.MayaAudio.bell();
      addSparkles(maya.x, maya.y, 0xec4899, 12);
    } else {
      cycle.x = maya.x;
      cycle.y = maya.y;
      cycle.rotY = maya.rotY;
      if (cycle.labelSprite) cycle.labelSprite.visible = true;
      maya.rig.body.position.z = 0;
    }
    if (callbacks.onCycleChange) callbacks.onCycleChange(maya.onCycle);
    return maya.onCycle;
  }

  function toggleHouseDoor(houseId) {
    const id = houseId || activeHouseId;
    const hs = id ? houseStates[id] : null;
    if (!hs) return null;
    hs.doorOpen = !hs.doorOpen;
    window.MayaAudio.door(hs.doorOpen);
    addSparkles(hs.b.doorX, hs.b.doorY - 8, 0xfbbf24, 8);
    return hs.doorOpen;
  }

  function toggleHouseWindow(houseId) {
    const id = houseId || activeHouseId;
    const hs = id ? houseStates[id] : null;
    if (!hs) return null;
    hs.winOpen = !hs.winOpen;
    window.MayaAudio.windowLatch(hs.winOpen);
    return hs.winOpen;
  }

  return {
    init,
    setDir,
    setPaused,
    boostSpeed,
    cycleCamera,
    toggleCycle,
    toggleHouseDoor,
    toggleHouseWindow,
    getActiveHouseId: () => activeHouseId,
    isOnCycle: () => maya.onCycle
  };
})();
