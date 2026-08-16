import * as THREE from 'three';

export interface InteractiveObject {
  id: string;
  mesh: THREE.Object3D;
  interactionType: 'PICKUP' | 'DOOR' | 'SWITCH' | 'RADIO' | 'BELL' | 'STUPA' | 'SANCTUM_SEAL' | 'NOTE' | 'HIDING';
  prompt: string;
  promptKhmer: string;
  distance: number;
  chapterRequired?: number;
  itemId?: string;
  data?: Record<string, unknown>;
}

export class WorldBuilder {
  public scene: THREE.Scene;
  public interactiveObjects: InteractiveObject[] = [];
  public collisionBoxes: THREE.Box3[] = [];
  public lights: THREE.Light[] = [];

  // Procedural Materials
  private woodMat!: THREE.MeshStandardMaterial;
  private darkWoodMat!: THREE.MeshStandardMaterial;
  private thatchMat!: THREE.MeshStandardMaterial;
  private stoneMat!: THREE.MeshStandardMaterial;
  private ancientStoneMat!: THREE.MeshStandardMaterial;
  private goldMat!: THREE.MeshStandardMaterial;
  private brassMat!: THREE.MeshStandardMaterial;
  private roofTileMat!: THREE.MeshStandardMaterial;
  private foliageMat!: THREE.MeshStandardMaterial;
  private barkMat!: THREE.MeshStandardMaterial;
  private redGlowMat!: THREE.MeshBasicMaterial;
  private candleFlameMat!: THREE.MeshBasicMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.initMaterials();
  }

  private initMaterials() {
    this.woodMat = new THREE.MeshStandardMaterial({
      color: 0x795033,
      roughness: 0.85,
      metalness: 0.05,
    });

    this.darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x523621,
      roughness: 0.9,
    });

    this.thatchMat = new THREE.MeshStandardMaterial({
      color: 0x6e5d42,
      roughness: 0.95,
    });

    this.stoneMat = new THREE.MeshStandardMaterial({
      color: 0x4a4d52,
      roughness: 0.8,
    });

    this.ancientStoneMat = new THREE.MeshStandardMaterial({
      color: 0x2e3532,
      roughness: 0.9,
    });

    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.35,
      metalness: 0.8,
    });

    this.brassMat = new THREE.MeshStandardMaterial({
      color: 0xb58a44,
      roughness: 0.4,
      metalness: 0.85,
    });

    this.roofTileMat = new THREE.MeshStandardMaterial({
      color: 0xb3391b, // Traditional terracotta orange/red Khmer roof tile
      roughness: 0.7,
    });

    this.foliageMat = new THREE.MeshStandardMaterial({
      color: 0x182e1b,
      roughness: 0.9,
    });

    this.barkMat = new THREE.MeshStandardMaterial({
      color: 0x241d15,
      roughness: 0.95,
    });

    this.redGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff2222,
    });

    this.candleFlameMat = new THREE.MeshBasicMaterial({
      color: 0xffaa33,
    });
  }

  public buildAll() {
    this.buildTerrainAndSky();
    this.buildCinematicSky();
    this.buildRiceFieldsAndVillageRoad();
    this.buildDaraHouse();
    this.buildVillageArea();
    this.buildPagodaComplex();
    this.buildDarkForestAndCemetery();
    this.buildUndergroundSanctum();
    this.buildFirefliesAndDust();
    this.addAtmosphericLighting();
  }

  // --- 1. TERRAIN AND SKY ---
  private buildTerrainAndSky() {
    // Ground plane with subtle elevation variations
    const groundGeo = new THREE.PlaneGeometry(240, 240, 48, 48);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 0.4;
      pos.setZ(i, z);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x252d25, // Dark damp Cambodian soil
      roughness: 0.95,
      metalness: 0.05,
    });

    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Fog: Atmospheric midnight Cambodian humidity fog
    this.scene.background = new THREE.Color(0x07101a);
    this.scene.fog = new THREE.FogExp2(0x07101a, 0.0145);
  }

  private buildCinematicSky() {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(170, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(0x06111f) },
          horizonColor: { value: new THREE.Color(0x1b2a34) },
          groundColor: { value: new THREE.Color(0x030506) },
        },
        vertexShader: 'varying vec3 vWorld; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: 'varying vec3 vWorld; uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 groundColor; void main(){ float h=normalize(vWorld).y; vec3 c=mix(horizonColor,topColor,smoothstep(0.0,.72,h)); c=mix(groundColor,c,smoothstep(-.22,.08,h)); gl_FragColor=vec4(c,1.0); }',
      })
    );
    this.scene.add(sky);

    const starPositions: number[] = [];
    for (let i = 0; i < 420; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(THREE.MathUtils.lerp(0.12, 0.96, Math.random()));
      const radius = 145;
      starPositions.push(
        Math.sin(phi) * Math.cos(theta) * radius,
        Math.cos(phi) * radius,
        Math.sin(phi) * Math.sin(theta) * radius
      );
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    this.scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xaec7d8,
      size: 0.22,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })));

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xd6e2e7, fog: false })
    );
    moon.position.set(54, 72, -92);
    this.scene.add(moon);
  }

  private buildRiceFieldsAndVillageRoad() {
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x5a3522, roughness: 1 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 105, 1, 20), roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.055, 5);
    road.receiveShadow = true;
    this.scene.add(road);

    const waterMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x173035,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.78,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
    });
    [-1, 1].forEach((side) => {
      const field = new THREE.Mesh(new THREE.PlaneGeometry(31, 42), waterMaterial.clone());
      field.rotation.x = -Math.PI / 2;
      field.position.set(side * 20, 0.035, 16);
      field.receiveShadow = true;
      this.scene.add(field);

      const riceMaterial = new THREE.MeshStandardMaterial({ color: 0x53623a, roughness: 0.95 });
      for (let row = 0; row < 11; row++) {
        for (let col = 0; col < 10; col++) {
          const stalk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 3), riceMaterial);
          stalk.position.set(side * 20 + (col - 4.5) * 2.7, 0.18, -2 + row * 3.5);
          stalk.rotation.z = (Math.random() - 0.5) * 0.18;
          this.scene.add(stalk);
        }
      }
    });

    // Simple rural utility poles make the village silhouette feel inhabited and contemporary.
    for (let z = 35; z > -30; z -= 14) {
      const pole = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.5, 8), this.darkWoodMat);
      post.position.y = 3.25;
      pole.add(post);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.12), this.darkWoodMat);
      crossbar.position.y = 5.8;
      pole.add(crossbar);
      pole.position.set(5.4, 0, z);
      this.scene.add(pole);
    }
  }

  private buildFirefliesAndDust() {
    const positions: number[] = [];
    for (let i = 0; i < 150; i++) {
      positions.push((Math.random() - 0.5) * 85, 0.4 + Math.random() * 4.5, (Math.random() - 0.5) * 105);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xd3b65a,
      size: 0.075,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.scene.add(new THREE.Points(geometry, material));
  }

  // --- 2. DARA'S FAMILY HOUSE (STILT HOUSE) ---
  private buildDaraHouse() {
    const houseGroup = new THREE.Group();
    houseGroup.position.set(-10, 0, -8);

    // 6 Wooden Stilt Pillars (elevated 1.8m off ground)
    const pillarGeo = new THREE.CylinderGeometry(0.18, 0.2, 2.2, 8);
    const pillarOffsets = [
      [-3, -3], [0, -3], [3, -3],
      [-3, 3], [0, 3], [3, 3],
    ];

    pillarOffsets.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(pillarGeo, this.darkWoodMat);
      pillar.position.set(px, 1.1, pz);
      pillar.castShadow = true;
      houseGroup.add(pillar);
    });

    // Floor Platform
    const floorGeo = new THREE.BoxGeometry(7, 0.2, 7);
    const floor = new THREE.Mesh(floorGeo, this.woodMat);
    floor.position.set(0, 2.2, 0);
    floor.receiveShadow = true;
    houseGroup.add(floor);

    // Walls
    const wallMat = this.woodMat;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7, 2.6, 0.2), wallMat);
    backWall.position.set(0, 3.5, -3.4);
    houseGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 7), wallMat);
    leftWall.position.set(-3.4, 3.5, 0);
    houseGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 7), wallMat);
    rightWall.position.set(3.4, 3.5, 0);
    houseGroup.add(rightWall);

    // Front wall with doorway
    const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.2), wallMat);
    frontWallLeft.position.set(-2.2, 3.5, 3.4);
    houseGroup.add(frontWallLeft);

    const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.2), wallMat);
    frontWallRight.position.set(2.2, 3.5, 3.4);
    houseGroup.add(frontWallRight);

    // Proper rural Khmer gable roof: two steep thatch planes with deep rain eaves.
    const leftRoof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 8.2), this.thatchMat);
    leftRoof.position.set(-1.95, 5.62, 0);
    leftRoof.rotation.z = 0.63;
    leftRoof.castShadow = true;
    houseGroup.add(leftRoof);
    const rightRoof = leftRoof.clone();
    rightRoof.position.x = 1.95;
    rightRoof.rotation.z = -0.63;
    houseGroup.add(rightRoof);

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 8.4, 8), this.darkWoodMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, 7.08, 0);
    houseGroup.add(ridge);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.45, 0);
    gableShape.lineTo(3.45, 0);
    gableShape.lineTo(0, 2.18);
    gableShape.closePath();
    const frontGable = new THREE.Mesh(
      new THREE.ShapeGeometry(gableShape),
      new THREE.MeshStandardMaterial({ color: 0x68432a, roughness: 0.92, side: THREE.DoubleSide })
    );
    frontGable.position.set(0, 4.72, 3.46);
    houseGroup.add(frontGable);
    [-1, 1].forEach((direction) => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.9, 0.1), this.darkWoodMat);
      brace.position.set(direction * 1.55, 5.75, 3.51);
      brace.rotation.z = direction * 1.02;
      houseGroup.add(brace);
    });

    // Timber board seams and a framed central doorway remove the flat-box facade.
    for (let x = -3.05; x <= 3.05; x += 0.48) {
      if (Math.abs(x) < 1.08) continue;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.45, 0.045), this.darkWoodMat);
      seam.position.set(x, 3.52, 3.54);
      houseGroup.add(seam);
    }
    const doorwayTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.18), this.darkWoodMat);
    doorwayTop.position.set(0, 4.72, 3.56);
    houseGroup.add(doorwayTop);
    [-1.08, 1.08].forEach((x) => {
      const doorwayPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.18), this.darkWoodMat);
      doorwayPost.position.set(x, 3.48, 3.56);
      houseGroup.add(doorwayPost);
    });
    const darkInterior = new THREE.Mesh(
      new THREE.PlaneGeometry(1.98, 2.34),
      new THREE.MeshBasicMaterial({ color: 0x030405, side: THREE.DoubleSide })
    );
    darkInterior.position.set(0, 3.43, 3.49);
    houseGroup.add(darkInterior);
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.0, 3.43, 3.62);
    houseGroup.add(doorPivot);
    const openDoor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.35, 0.11), this.darkWoodMat);
    openDoor.position.set(0.93, 0, 0);
    openDoor.castShadow = true;
    doorPivot.add(openDoor);
    for (let board = -0.68; board <= 0.68; board += 0.34) {
      const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.18, 0.025), this.woodMat);
      doorSeam.position.set(board, 0, 0.065);
      openDoor.add(doorSeam);
    }
    const doorHandle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), this.brassMat);
    doorHandle.position.set(0.68, 0, 0.1);
    openDoor.add(doorHandle);
    const doorCollider = new THREE.Box3(
      new THREE.Vector3(-11.08, 2.2, -4.55),
      new THREE.Vector3(-8.92, 4.75, -4.35)
    );
    this.collisionBoxes.push(doorCollider);
    doorPivot.userData.isOpen = false;
    doorPivot.userData.targetRotation = 0;
    doorPivot.userData.collider = doorCollider;
    this.interactiveObjects.push({
      id: 'dara_house_door',
      mesh: doorPivot,
      interactionType: 'DOOR',
      prompt: 'Press [E] to open the wooden door',
      promptKhmer: 'ចុច [E] ដើម្បីបើកទ្វារឈើ',
      distance: 3.1,
      chapterRequired: 1,
    });
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.14, 0.42), this.darkWoodMat);
    threshold.position.set(0, 2.28, 3.68);
    houseGroup.add(threshold);

    // Exposed structural beams make the stilt house read as timber construction.
    [-3.25, 3.25].forEach((x) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 7.1), this.darkWoodMat);
      beam.position.set(x, 3.55, 0);
      houseGroup.add(beam);
    });
    [-3.2, 3.2].forEach((z) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.18, 0.18), this.darkWoodMat);
      beam.position.set(0, 4.72, z);
      houseGroup.add(beam);
    });

    // Framed shuttered window on the visible side wall.
    const windowRecess = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.25, 1.65),
      new THREE.MeshStandardMaterial({ color: 0x101718, roughness: 0.8 })
    );
    windowRecess.position.set(3.52, 3.7, -0.5);
    houseGroup.add(windowRecess);
    [-0.9, 0.9].forEach((zOffset) => {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.7), this.darkWoodMat);
      shutter.position.set(3.58, 3.7, -0.5 + zOffset);
      shutter.rotation.y = zOffset < 0 ? -0.55 : 0.55;
      houseGroup.add(shutter);
    });

    // Veranda posts, handrails and balusters.
    const veranda = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.16, 1.45), this.woodMat);
    veranda.position.set(0, 2.25, 3.75);
    veranda.receiveShadow = true;
    houseGroup.add(veranda);
    [-3.35, 3.35].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), this.darkWoodMat);
      rail.position.set(x, 2.85, 4.18);
      houseGroup.add(rail);
    });
    const handrail = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.13, 0.13), this.darkWoodMat);
    handrail.position.set(0, 3.35, 4.18);
    houseGroup.add(handrail);
    for (let x = -3; x <= 3; x += 0.55) {
      if (Math.abs(x) < 0.9) continue;
      const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), this.darkWoodMat);
      baluster.position.set(x, 2.82, 4.18);
      houseGroup.add(baluster);
    }

    // Continuous wooden staircase leading exactly from ground to veranda.
    const stairCount = 8;
    for (let s = 0; s < stairCount; s++) {
      const t = s / (stairCount - 1);
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.46), this.darkWoodMat);
      step.position.set(0, 0.14 + t * 2.05, 6.35 - t * 2.42);
      step.castShadow = true;
      houseGroup.add(step);
    }
    [-0.7, 0.7].forEach((x) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 3.35), this.darkWoodMat);
      stringer.position.set(x, 1.15, 5.14);
      stringer.rotation.x = -0.70;
      stringer.castShadow = true;
      houseGroup.add(stringer);
    });
    const landing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 0.8), this.woodMat);
    landing.position.set(0, 2.22, 3.7);
    landing.receiveShadow = true;
    houseGroup.add(landing);

    // Warm kerosene lamp guides the player to the entrance.
    const porchLamp = new THREE.PointLight(0xffa044, 2.1, 10, 2);
    porchLamp.position.set(-1.3, 3.75, 4.15);
    houseGroup.add(porchLamp);
    const lampGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.13, 0.28, 10),
      new THREE.MeshBasicMaterial({ color: 0xffb24f, transparent: true, opacity: 0.9 })
    );
    lampGlass.position.copy(porchLamp.position);
    houseGroup.add(lampGlass);
    const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 8), this.darkWoodMat);
    lampCap.position.copy(porchLamp.position).add(new THREE.Vector3(0, 0.2, 0));
    houseGroup.add(lampCap);

    // Interior Table with Desk Phone
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.8), this.woodMat);
    table.position.set(-1.8, 2.7, -1.8);
    houseGroup.add(table);

    // The Phone (Chapter 1 Voicemail Trigger)
    const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.25), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 }));
    phoneBase.position.set(-1.8, 3.15, -1.8);

    const phoneLight = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), this.redGlowMat);
    phoneLight.position.set(-1.75, 3.22, -1.75);
    phoneBase.add(phoneLight);

    houseGroup.add(phoneBase);
    this.interactiveObjects.push({
      id: 'dara_phone',
      mesh: phoneBase,
      interactionType: 'SWITCH',
      prompt: 'Press [E] to play Sreyneang\'s 17s Voicemail',
      promptKhmer: 'ចុច [E] ដើម្បីស្តាប់សារជាសំឡេង ១៧ វិនាទីពីស្រីនាង',
      distance: 2.8,
      chapterRequired: 1,
    });

    // Wardrobe (Hiding Spot in Dara's House)
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.8), this.darkWoodMat);
    wardrobe.position.set(2.2, 3.4, -2.4);
    houseGroup.add(wardrobe);
    this.interactiveObjects.push({
      id: 'house_wardrobe',
      mesh: wardrobe,
      interactionType: 'HIDING',
      prompt: 'Press [E] to Hide inside Teak Wardrobe',
      promptKhmer: 'ចុច [E] ដើម្បីពួនក្នុងទូឈើ',
      distance: 2.6,
    });

    // Outside Generator & Fuse Box
    const genBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.6), new THREE.MeshStandardMaterial({ color: 0x2b382d, metalness: 0.6, roughness: 0.6 }));
    genBox.position.set(-4.5, 0.4, 2);
    houseGroup.add(genBox);

    this.interactiveObjects.push({
      id: 'generator_fuse_box',
      mesh: genBox,
      interactionType: 'SWITCH',
      prompt: 'Press [E] to inspect Generator Fuse Box',
      promptKhmer: 'ចុច [E] ដើម្បីពិនិត្យប្រអប់ឌុយម៉ាស៊ីនភ្លើង',
      distance: 3.0,
      chapterRequired: 1,
    });

    // Fuse Item sitting on the stilt veranda railing
    const fuseItem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xccaa44, metalness: 0.9 }));
    fuseItem.position.set(1.5, 2.4, 3.4);
    houseGroup.add(fuseItem);
    this.interactiveObjects.push({
      id: 'item_fuse',
      mesh: fuseItem,
      interactionType: 'PICKUP',
      prompt: 'Press [E] to pick up Generator Fuse',
      promptKhmer: 'ចុច [E] ដើម្បីរើសឌុយម៉ាស៊ីនភ្លើង',
      distance: 2.2,
      itemId: 'generator_fuse',
    });

    this.scene.add(houseGroup);

    // Physical stilt and stair volumes. The open undercroft remains traversable.
    pillarOffsets.forEach(([px, pz]) => {
      this.collisionBoxes.push(new THREE.Box3(
        new THREE.Vector3(-10 + px - 0.24, 0, -8 + pz - 0.24),
        new THREE.Vector3(-10 + px + 0.24, 2.3, -8 + pz + 0.24)
      ));
    });
    this.collisionBoxes.push(
      new THREE.Box3(new THREE.Vector3(-13.6, 2.15, -11.6), new THREE.Vector3(-6.4, 5.0, -11.15)),
      new THREE.Box3(new THREE.Vector3(-13.6, 2.15, -11.5), new THREE.Vector3(-13.15, 5.0, -4.5)),
      new THREE.Box3(new THREE.Vector3(-6.85, 2.15, -11.5), new THREE.Vector3(-6.4, 5.0, -4.5))
    );
  }

  // --- 3. VILLAGE AREA & RICE FIELDS ---
  private buildVillageArea() {
    const villageGroup = new THREE.Group();

    // Secondary Village Hut (Abandoned)
    const hut = new THREE.Group();
    hut.position.set(16, 0, 8);
    const hutBody = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 5), this.woodMat);
    hutBody.position.set(0, 2.1, 0);
    hut.add(hutBody);
    this.collisionBoxes.push(new THREE.Box3(
      new THREE.Vector3(12.8, 0, 5.3),
      new THREE.Vector3(19.2, 3.6, 10.7)
    ));

    const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(5, 2, 4), this.thatchMat);
    hutRoof.position.set(0, 4.3, 0);
    hutRoof.rotation.y = Math.PI / 4;
    hut.add(hutRoof);

    // Water storage clay jars (Peang Teuk)
    const jarGeo = new THREE.SphereGeometry(0.5, 12, 12);
    const jarMat = new THREE.MeshStandardMaterial({ color: 0x824c28, roughness: 0.8 });
    const jar1 = new THREE.Mesh(jarGeo, jarMat);
    jar1.position.set(-3.5, 0.5, 2.8);
    jar1.scale.set(1, 1.2, 1);
    hut.add(jar1);

    const jar2 = new THREE.Mesh(jarGeo, jarMat);
    jar2.position.set(-2.5, 0.4, 3.2);
    jar2.scale.set(0.8, 1, 0.8);
    hut.add(jar2);

    villageGroup.add(hut);

    // Spirit House Shrine (San Preah Phum)
    const spiritHouse = new THREE.Group();
    spiritHouse.position.set(6, 0, -2);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.4), this.darkWoodMat);
    post.position.set(0, 0.7, 0);
    spiritHouse.add(post);

    const shrineBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.5), this.roofTileMat);
    shrineBox.position.set(0, 1.5, 0);
    spiritHouse.add(shrineBox);

    const shrineRoof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 4), this.goldMat);
    shrineRoof.position.set(0, 1.85, 0);
    spiritHouse.add(shrineRoof);

    // Glowing incense sticks in shrine
    const incenseLight = new THREE.PointLight(0xff4411, 0.8, 4);
    incenseLight.position.set(0, 1.55, 0.2);
    spiritHouse.add(incenseLight);

    villageGroup.add(spiritHouse);

    // Village School Pavilion / Rest Stop with Transistor Radio & Sreyneang's Notebook
    const pavilion = new THREE.Group();
    pavilion.position.set(8, 0, 22);

    const pavFloor = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 5), this.stoneMat);
    pavFloor.position.set(0, 0.15, 0);
    pavilion.add(pavFloor);

    // 4 Corner Wooden Posts
    [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6), this.woodMat);
      p.position.set(px, 1.3, pz);
      pavilion.add(p);
    });

    const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.8, 4), this.roofTileMat);
    pavRoof.position.set(0, 3.4, 0);
    pavRoof.rotation.y = Math.PI / 4;
    pavilion.add(pavRoof);

    // Table with Vintage Khmer Radio
    const pavTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.8), this.darkWoodMat);
    pavTable.position.set(0, 0.65, 0);
    pavilion.add(pavTable);

    // Transistor Radio Model
    const radioMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.24, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.5 })
    );
    radioMesh.position.set(-0.3, 1.15, 0);
    pavTable.add(radioMesh);

    this.interactiveObjects.push({
      id: 'khmer_radio',
      mesh: radioMesh,
      interactionType: 'RADIO',
      prompt: 'Press [E] or [R] to Tune Khmer Transistor Radio',
      promptKhmer: 'ចុច [E] ឬ [R] ដើម្បីសារ៉េវិទ្យុបុរាណ',
      distance: 2.8,
      chapterRequired: 2,
    });

    // Sreyneang's Dropped School Notebook
    const notebookMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x999966, roughness: 0.9 })
    );
    notebookMesh.position.set(0.3, 1.08, 0);
    pavTable.add(notebookMesh);

    this.interactiveObjects.push({
      id: 'sister_notebook',
      mesh: notebookMesh,
      interactionType: 'NOTE',
      prompt: 'Press [E] to read Sreyneang\'s School Notebook',
      promptKhmer: 'ចុច [E] ដើម្បីអានសៀវភៅកំណត់ហេតុរបស់ស្រីនាង',
      distance: 2.6,
      chapterRequired: 2,
      data: { noteId: 'sister_notebook' },
    });

    villageGroup.add(pavilion);

    // Palm trees scattered around the village
    const palmPositions = [
      [-18, 6], [-22, -14], [4, -18], [22, -8], [18, 28], [-12, 24]
    ];
    palmPositions.forEach(([x, z]) => {
      this.createPalmTree(x, z, villageGroup);
    });

    this.scene.add(villageGroup);
  }

  private createPalmTree(x: number, z: number, parent: THREE.Group) {
    const palm = new THREE.Group();
    palm.position.set(x, 0, z);

    // Slender, slightly curved trunk
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.26, 7, 6);
    const trunk = new THREE.Mesh(trunkGeo, this.barkMat);
    trunk.position.set(0, 3.5, 0);
    trunk.rotation.z = (Math.random() - 0.5) * 0.15;
    palm.add(trunk);

    // Fronds
    const frondCount = 7;
    for (let f = 0; f < frondCount; f++) {
      const angle = (f / frondCount) * Math.PI * 2;
      const frondGeo = new THREE.ConeGeometry(0.6, 2.6, 3);
      const frond = new THREE.Mesh(frondGeo, this.foliageMat);
      frond.position.set(Math.cos(angle) * 1.2, 6.6, Math.sin(angle) * 1.2);
      frond.rotation.x = Math.PI / 3;
      frond.rotation.y = angle;
      palm.add(frond);
    }

    parent.add(palm);
    this.collisionBoxes.push(new THREE.Box3(
      new THREE.Vector3(x - 0.34, 0, z - 0.34),
      new THREE.Vector3(x + 0.34, 7, z + 0.34)
    ));
  }

  // --- 4. THE ANCIENT PAGODA COMPLEX (WAT) ---
  private buildPagodaComplex() {
    const watGroup = new THREE.Group();
    watGroup.position.set(0, 0, -45); // Deep north along the main stone path

    // 1. Ancient Stone Archway Gate (ខ្លោងទ្វារវត្ត)
    const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.5, 0.8), this.ancientStoneMat);
    archLeft.position.set(-3.2, 2.25, 20);
    watGroup.add(archLeft);

    const archRight = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.5, 0.8), this.ancientStoneMat);
    archRight.position.set(3.2, 2.25, 20);
    watGroup.add(archRight);

    const archTop = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.2, 1.2), this.ancientStoneMat);
    archTop.position.set(0, 4.8, 20);
    watGroup.add(archTop);

    const archSpire = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 4), this.goldMat);
    archSpire.position.set(0, 6.2, 20);
    watGroup.add(archSpire);

    // 2. Main Temple Hall (ព្រះវិហារ)
    const templeBase = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 22), this.stoneMat);
    templeBase.position.set(0, 0.6, 0);
    templeBase.receiveShadow = true;
    watGroup.add(templeBase);

    // True perimeter walls with an open central entrance instead of one solid box.
    const templeWallMat = new THREE.MeshStandardMaterial({ color: 0x5a4938, roughness: 0.9 });
    const backTempleWall = new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 0.55), templeWallMat);
    backTempleWall.position.set(0, 3.8, -9.72);
    watGroup.add(backTempleWall);
    [-6.72, 6.72].forEach((x) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.5, 19.5), templeWallMat);
      sideWall.position.set(x, 3.8, 0);
      watGroup.add(sideWall);
    });
    [-4.85, 4.85].forEach((x) => {
      const frontSide = new THREE.Mesh(new THREE.BoxGeometry(4.3, 5.5, 0.55), templeWallMat);
      frontSide.position.set(x, 3.8, 9.72);
      watGroup.add(frontSide);
    });
    const entranceLintel = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.2, 0.55), templeWallMat);
    entranceLintel.position.set(0, 5.95, 9.72);
    watGroup.add(entranceLintel);

    // Layered Khmer vihara roof with strong eaves and gilded ridge ornaments.
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(12.5, 3.1, 4), this.roofTileMat);
    roof1.position.set(0, 7.35, 0);
    roof1.rotation.y = Math.PI / 4;
    roof1.scale.set(1.08, 0.72, 1.42);
    roof1.castShadow = true;
    watGroup.add(roof1);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(9.4, 2.5, 4), this.roofTileMat);
    roof2.position.set(0, 9.15, -0.15);
    roof2.rotation.y = Math.PI / 4;
    roof2.scale.set(1.04, 0.62, 1.34);
    roof2.castShadow = true;
    watGroup.add(roof2);
    const goldRidge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 24), this.goldMat);
    goldRidge.position.set(0, 10.65, 0);
    watGroup.add(goldRidge);
    [-11.8, 11.8].forEach((z) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.65, 6), this.goldMat);
      finial.position.set(0, 11.15, z);
      finial.rotation.x = z < 0 ? -0.42 : 0.42;
      watGroup.add(finial);
    });
    const roofSpire = new THREE.Mesh(new THREE.ConeGeometry(0.7, 4.2, 8), this.goldMat);
    roofSpire.position.set(0, 12.4, 0);
    watGroup.add(roofSpire);

    // Front colonnade and deep carved doorway break up the old box-like facade.
    const facadeZ = 10.25;
    [-6, -4, 4, 6].forEach((x) => {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 5.4, 12), this.ancientStoneMat);
      column.position.set(x, 3.75, facadeZ);
      column.castShadow = true;
      watGroup.add(column);
      const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.4, 0.42, 8), this.goldMat);
      capital.position.set(x, 6.42, facadeZ);
      watGroup.add(capital);
    });
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x2d160e, roughness: 0.86 });
    [-1, 1].forEach((sideSign) => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.65, 0.16), doorMaterial);
      door.position.set(sideSign * 2.25, 3.5, 10.65);
      door.rotation.y = sideSign * 0.92;
      door.castShadow = true;
      watGroup.add(door);
    });
    const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.5, 0.55), this.goldMat);
    doorFrameTop.position.set(0, 6.0, 10.45);
    watGroup.add(doorFrameTop);
    [-2.55, 2.55].forEach((x) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5, 0.5), this.goldMat);
      side.position.set(x, 3.5, 10.45);
      watGroup.add(side);
    });

    // Naga balustrades along the processional approach.
    [-3.3, 3.3].forEach((x) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 1.15, 10.8),
        new THREE.Vector3(x, 0.9, 14),
        new THREE.Vector3(x, 1.0, 17),
        new THREE.Vector3(x, 1.5, 19.2),
      ]);
      const nagaBody = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.18, 8, false), this.goldMat);
      watGroup.add(nagaBody);
      const nagaHead = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.35, 7), this.goldMat);
      nagaHead.position.set(x, 1.9, 19.25);
      nagaHead.rotation.x = -0.38;
      watGroup.add(nagaHead);
    });

    const entranceLight = new THREE.PointLight(0xff8a32, 2.8, 18, 2);
    entranceLight.position.set(0, 3.2, 12);
    watGroup.add(entranceLight);

    // Finished shrine interior: patterned floor, coffered ceiling, murals and interior columns.
    const interiorFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(13.2, 19.2),
      new THREE.MeshStandardMaterial({ color: 0x403b34, roughness: 0.66, metalness: 0.08 })
    );
    interiorFloor.rotation.x = -Math.PI / 2;
    interiorFloor.position.set(0, 1.215, 0);
    interiorFloor.receiveShadow = true;
    watGroup.add(interiorFloor);
    for (let z = -8; z <= 8; z += 2) {
      const grout = new THREE.Mesh(new THREE.BoxGeometry(13, 0.018, 0.035), this.ancientStoneMat);
      grout.position.set(0, 1.235, z);
      watGroup.add(grout);
    }
    for (let x = -6; x <= 6; x += 2) {
      const grout = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 19), this.ancientStoneMat);
      grout.position.set(x, 1.235, 0);
      watGroup.add(grout);
    }
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(13.1, 0.2, 19.1),
      new THREE.MeshStandardMaterial({ color: 0x2b1510, roughness: 0.82 })
    );
    ceiling.position.set(0, 6.46, 0);
    watGroup.add(ceiling);
    for (let z = -8; z <= 8; z += 3.2) {
      const ceilingBeam = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.28, 0.22), this.goldMat);
      ceilingBeam.position.set(0, 6.31, z);
      watGroup.add(ceilingBeam);
    }
    [-6.38, 6.38].forEach((x) => {
      for (let z = -6.8; z <= 6.8; z += 4.5) {
        const mural = new THREE.Mesh(
          new THREE.PlaneGeometry(2.65, 2.1),
          new THREE.MeshStandardMaterial({ color: z % 2 === 0 ? 0x8f642f : 0x6f3b29, emissive: 0x1a0c05, emissiveIntensity: 0.25, roughness: 0.8, side: THREE.DoubleSide })
        );
        mural.position.set(x, 3.75, z);
        mural.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
        watGroup.add(mural);
      }
    });
    [-4.7, 4.7].forEach((x) => {
      [-5.7, 0, 5.7].forEach((z) => {
        const innerColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 5.05, 14), this.ancientStoneMat);
        innerColumn.position.set(x, 3.75, z);
        innerColumn.castShadow = true;
        watGroup.add(innerColumn);
      });
    });

    // Golden Buddha Statue inside the Temple Altar
    const buddhaGroup = new THREE.Group();
    buddhaGroup.position.set(0, 1.6, -6);

    const lotusPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 0.6, 16), this.goldMat);
    lotusPedestal.position.set(0, 0.3, 0);
    buddhaGroup.add(lotusPedestal);

    const buddhaBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.95, 8, 16), this.goldMat);
    buddhaBody.position.set(0, 1.72, 0);
    buddhaBody.scale.set(1.05, 1, 0.72);
    buddhaGroup.add(buddhaBody);

    [-0.68, 0.68].forEach((x) => {
      const seatedLeg = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), this.goldMat);
      seatedLeg.position.set(x, 0.92, 0.18);
      seatedLeg.scale.set(1.35, 0.42, 0.9);
      buddhaGroup.add(seatedLeg);
    });

    [-1, 1].forEach((side) => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.72, 6, 10), this.goldMat);
      arm.position.set(side * 0.68, 1.72, 0.08);
      arm.rotation.z = side * 0.45;
      buddhaGroup.add(arm);
    });

    const buddhaHead = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), this.goldMat);
    buddhaHead.position.set(0, 2.9, 0);
    buddhaGroup.add(buddhaHead);

    const ushnisha = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 8), this.goldMat);
    ushnisha.position.set(0, 3.5, 0);
    buddhaGroup.add(ushnisha);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.075, 10, 32), this.goldMat);
    halo.position.set(0, 2.85, -0.3);
    buddhaGroup.add(halo);

    // Altar Candles flickering light
    const altarLight = new THREE.PointLight(0xff9922, 1.2, 12);
    altarLight.position.set(0, 2.2, -4.5);
    buddhaGroup.add(altarLight);

    watGroup.add(buddhaGroup);

    // 3. Secret Stone Floor Hatch beneath the Buddha (Chapter 5 Access)
    const stoneHatch = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.15, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.95 })
    );
    stoneHatch.position.set(0, 1.25, -2.5);
    watGroup.add(stoneHatch);

    this.interactiveObjects.push({
      id: 'secret_floor_hatch',
      mesh: stoneHatch,
      interactionType: 'SANCTUM_SEAL',
      prompt: 'Press [E] to inspect Sacred Stone Altar Hatch',
      promptKhmer: 'ចុច [E] ដើម្បីពិនិត្យទ្វារថ្មសម្ងាត់ក្រោមអាសនៈ',
      distance: 3.2,
      chapterRequired: 5,
    });

    // 4. Temple Bell Tower (ប៉មជួង) with 3 Interactive Bells
    const bellTower = new THREE.Group();
    bellTower.position.set(-11, 0, 4);

    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 4), this.stoneMat);
    towerBase.position.set(0, 2.5, 0);
    bellTower.add(towerBase);

    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 4), this.roofTileMat);
    towerRoof.position.set(0, 6.0, 0);
    towerRoof.rotation.y = Math.PI / 4;
    bellTower.add(towerRoof);

    // 3 Bronze Bells: Low (1), High (2), Medium (3)
    const bellConfigs = [
      { id: 'bell_low', name: 'Bronze Bell of Earth (Low Pitch)', nameKhmer: 'ជួងសំរិទ្ធសំឡេងទាប', x: -0.9, y: 3.2, z: 0, scale: 0.35, tone: 'LOW' as const },
      { id: 'bell_high', name: 'Bronze Bell of Wind (High Pitch)', nameKhmer: 'ជួងសំរិទ្ធសំឡេងខ្ពស់', x: 0, y: 3.5, z: 0, scale: 0.22, tone: 'HIGH' as const },
      { id: 'bell_med', name: 'Bronze Bell of Soul (Med Pitch)', nameKhmer: 'ជួងសំរិទ្ធសំឡេងកណ្តាល', x: 0.9, y: 3.3, z: 0, scale: 0.28, tone: 'MED' as const },
    ];

    bellConfigs.forEach((b) => {
      const bellMesh = new THREE.Mesh(new THREE.ConeGeometry(b.scale, b.scale * 1.6, 12), this.brassMat);
      bellMesh.position.set(b.x, b.y, b.z);
      bellMesh.rotation.x = Math.PI;
      bellTower.add(bellMesh);

      this.interactiveObjects.push({
        id: b.id,
        mesh: bellMesh,
        interactionType: 'BELL',
        prompt: `Press [E] to strike ${b.name}`,
        promptKhmer: `ចុច [E] ដើម្បីទូង ${b.nameKhmer}`,
        distance: 3.0,
        chapterRequired: 3,
        data: { tone: b.tone },
      });
    });

    // Rusted Iron Pagoda Key sitting near the bell tower
    const keyMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.02, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x8a7355, metalness: 0.9 })
    );
    keyMesh.position.set(0, 1.2, 1.8);
    bellTower.add(keyMesh);

    this.interactiveObjects.push({
      id: 'item_pagoda_key',
      mesh: keyMesh,
      interactionType: 'PICKUP',
      prompt: 'Press [E] to pick up Rusted Pagoda Key',
      promptKhmer: 'ចុច [E] ដើម្បីរើសសោដែកវត្តចាស់',
      distance: 2.5,
      itemId: 'pagoda_key',
    });

    watGroup.add(bellTower);

    // 5. Monk Living Quarters (កុដិសង្ឃ) with Monk Chronicle
    const monkHut = new THREE.Group();
    monkHut.position.set(12, 0, -6);

    const monkBuilding = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 5), this.woodMat);
    monkBuilding.position.set(0, 1.5, 0);
    monkHut.add(monkBuilding);

    const monkRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.8, 4), this.roofTileMat);
    monkRoof.position.set(0, 3.8, 0);
    monkRoof.rotation.y = Math.PI / 4;
    monkHut.add(monkRoof);

    // Abbott's 1974 Chronicle document on table
    const chronicleMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.04, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xccaa66, roughness: 0.9 })
    );
    chronicleMesh.position.set(0, 1.1, 0);
    monkHut.add(chronicleMesh);

    this.interactiveObjects.push({
      id: 'monk_diary',
      mesh: chronicleMesh,
      interactionType: 'NOTE',
      prompt: 'Press [E] to read Abbott Venerable Sot\'s 1974 Chronicle',
      promptKhmer: 'ចុច [E] ដើម្បីអានកំណត់ត្រាសង្ឃ ព្រះតេជគុណ សុត',
      distance: 2.8,
      chapterRequired: 3,
      data: { noteId: 'monk_diary' },
    });

    watGroup.add(monkHut);

    this.scene.add(watGroup);
    // Temple perimeter with a clear front doorway and processional approach.
    this.collisionBoxes.push(
      new THREE.Box3(new THREE.Vector3(-8.2, 0, -56.2), new THREE.Vector3(8.2, 7, -55.4)),
      new THREE.Box3(new THREE.Vector3(-8.2, 0, -55.4), new THREE.Vector3(-7.3, 7, -34.5)),
      new THREE.Box3(new THREE.Vector3(7.3, 0, -55.4), new THREE.Vector3(8.2, 7, -34.5)),
      new THREE.Box3(new THREE.Vector3(-8.2, 0, -35.5), new THREE.Vector3(-2.7, 7, -34.5)),
      new THREE.Box3(new THREE.Vector3(2.7, 0, -35.5), new THREE.Vector3(8.2, 7, -34.5)),
      // Buddha altar and secret hatch area.
      new THREE.Box3(new THREE.Vector3(-2.05, 0.9, -53.05), new THREE.Vector3(2.05, 5.3, -48.95)),
      // Bell tower and monk quarters.
      new THREE.Box3(new THREE.Vector3(-13.15, 0, -43.15), new THREE.Vector3(-8.85, 6.4, -38.85)),
      new THREE.Box3(new THREE.Vector3(8.8, 0, -53.7), new THREE.Vector3(15.2, 4.6, -48.3)),
      // Pagoda gate posts.
      new THREE.Box3(new THREE.Vector3(-3.7, 0, -25.5), new THREE.Vector3(-2.7, 5.2, -24.5)),
      new THREE.Box3(new THREE.Vector3(2.7, 0, -25.5), new THREE.Vector3(3.7, 5.2, -24.5))
    );
    [-4.7, 4.7].forEach((x) => {
      [-50.7, -45, -39.3].forEach((z) => {
        this.collisionBoxes.push(new THREE.Box3(
          new THREE.Vector3(x - 0.38, 0.9, z - 0.38),
          new THREE.Vector3(x + 0.38, 6.5, z + 0.38)
        ));
      });
    });
    [-6, -4, 4, 6].forEach((x) => {
      this.collisionBoxes.push(new THREE.Box3(
        new THREE.Vector3(x - 0.45, 0.9, -35.2),
        new THREE.Vector3(x + 0.45, 6.8, -34.3)
      ));
    });
  }

  // --- 5. DARK FOREST & CEMETERY STUPAS ---
  private buildDarkForestAndCemetery() {
    const forestGroup = new THREE.Group();
    forestGroup.position.set(-28, 0, -40); // West of the pagoda

    // Ancient Ancestral Cemetery Stupas (ចេតិយបុរាណ)
    const stupaPositions = [
      { id: 'stupa_1', x: -6, z: -4, name: 'Ancient Stupa of Wisdom (Lotus Offering)', nameKhmer: 'ចេតិយទី ១ - តម្កល់ផ្កាឈូក', offering: 'lotus' },
      { id: 'stupa_2', x: 0, z: -8, name: 'Neang Srey\'s Ancestral Stupa (Incense Offering)', nameKhmer: 'ចេតិយនាងស្រី - តម្កល់ធូប', offering: 'incense' },
      { id: 'stupa_3', x: 6, z: -4, name: 'Forgotten Monk Stupa (Candle Offering)', nameKhmer: 'ចេតិយទី ៣ - តម្កល់ទៀន', offering: 'candle' },
    ];

    stupaPositions.forEach((st) => {
      const stupa = new THREE.Group();
      stupa.position.set(st.x, 0, st.z);

      // Stupa base steps
      const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 2.4), this.stoneMat);
      base1.position.set(0, 0.2, 0);
      stupa.add(base1);

      const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.8), this.stoneMat);
      base2.position.set(0, 0.6, 0);
      stupa.add(base2);

      // Bell chamber body
      const bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.4, 12), this.stoneMat);
      bellBody.position.set(0, 1.5, 0);
      stupa.add(bellBody);

      // Lotus spire finial
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 8), this.ancientStoneMat);
      spire.position.set(0, 2.7, 0);
      stupa.add(spire);

      // Offering pedestal in front of stupa
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.4), this.darkWoodMat);
      pedestal.position.set(0, 0.3, 1.3);
      stupa.add(pedestal);

      this.interactiveObjects.push({
        id: st.id,
        mesh: pedestal,
        interactionType: 'STUPA',
        prompt: `Press [E] to inspect & place offering at ${st.name}`,
        promptKhmer: `ចុច [E] ដើម្បីដាក់តង្វាយនៅ ${st.nameKhmer}`,
        distance: 2.8,
        chapterRequired: 4,
        data: { offeringRequired: st.offering },
      });

      forestGroup.add(stupa);
    });

    // Dense bamboo groves & haunted trees in forest
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const radius = 9 + (i % 5) * 2.5;
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;

      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 6.5, 6), this.barkMat);
      trunk.position.set(0, 3.25, 0);
      tree.add(trunk);

      const foliage = new THREE.Mesh(new THREE.SphereGeometry(1.6 + Math.random() * 0.6, 6, 6), this.foliageMat);
      foliage.position.set(0, 6.2, 0);
      tree.add(foliage);

      forestGroup.add(tree);
      this.collisionBoxes.push(new THREE.Box3(
        new THREE.Vector3(-28 + tx - 0.42, 0, -40 + tz - 0.42),
        new THREE.Vector3(-28 + tx + 0.42, 7, -40 + tz + 0.42)
      ));
    }

    // 3 Offering Pickups scattered in the forest & village pathways:
    // 1. Lotus Flower
    const lotusMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff66aa, roughness: 0.4 }));
    lotusMesh.position.set(-12, 0.3, -6);
    forestGroup.add(lotusMesh);
    this.interactiveObjects.push({
      id: 'item_lotus',
      mesh: lotusMesh,
      interactionType: 'PICKUP',
      prompt: 'Press [E] to pick up Sacred White Lotus',
      promptKhmer: 'ចុច [E] ដើម្បីរើសផ្កាឈូកសក្ការៈ',
      distance: 2.5,
      itemId: 'offering_lotus',
    });

    // 2. Incense Bundle
    const incenseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2), new THREE.MeshStandardMaterial({ color: 0xaa4422 }));
    incenseMesh.position.set(4, 0.2, 6);
    forestGroup.add(incenseMesh);
    this.interactiveObjects.push({
      id: 'item_incense',
      mesh: incenseMesh,
      interactionType: 'PICKUP',
      prompt: 'Press [E] to pick up Sandalwood Incense',
      promptKhmer: 'ចុច [E] ដើម្បីរើសធូបក្រអូប',
      distance: 2.5,
      itemId: 'offering_incense',
    });

    // 3. Yellow Beeswax Candle
    const candleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18), new THREE.MeshStandardMaterial({ color: 0xeebb33 }));
    candleMesh.position.set(-2, 0.2, 8);
    forestGroup.add(candleMesh);
    this.interactiveObjects.push({
      id: 'item_candle',
      mesh: candleMesh,
      interactionType: 'PICKUP',
      prompt: 'Press [E] to pick up Beeswax Candle',
      promptKhmer: 'ចុច [E] ដើម្បីរើសទៀនឃ្មុំលឿង',
      distance: 2.5,
      itemId: 'offering_candle',
    });

    const diaryMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.05, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x6b241e, roughness: 0.95 })
    );
    diaryMesh.position.set(0, 0.85, -8.8);
    forestGroup.add(diaryMesh);
    this.interactiveObjects.push({
      id: 'hidden_diary',
      mesh: diaryMesh,
      interactionType: 'NOTE',
      prompt: "Press [E] to read Sreyneang's hidden confession diary",
      promptKhmer: 'ចុច [E] ដើម្បីអានកំណត់ហេតុសម្ងាត់របស់ស្រីនាង',
      distance: 2.6,
      chapterRequired: 4,
      data: { noteId: 'sister_notebook' },
    });

    this.scene.add(forestGroup);
  }

  // --- 6. UNDERGROUND SANCTUM (CHAPTER 5) ---
  private buildUndergroundSanctum() {
    const sanctumGroup = new THREE.Group();
    sanctumGroup.position.set(0, -18, -45); // Deep underneath the pagoda

    // Stone chamber room (18m x 6m x 18m)
    const chamberFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 18), this.ancientStoneMat);
    chamberFloor.position.set(0, 0, 0);
    chamberFloor.receiveShadow = true;
    sanctumGroup.add(chamberFloor);

    const chamberCeiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 18), this.ancientStoneMat);
    chamberCeiling.position.set(0, 6, 0);
    sanctumGroup.add(chamberCeiling);

    // Walls with Angkorian stone carvings
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(18, 6, 0.5), this.ancientStoneMat);
    wallN.position.set(0, 3, -9);
    sanctumGroup.add(wallN);

    const wallS = new THREE.Mesh(new THREE.BoxGeometry(18, 6, 0.5), this.ancientStoneMat);
    wallS.position.set(0, 3, 9);
    sanctumGroup.add(wallS);

    const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 18), this.ancientStoneMat);
    wallW.position.set(-9, 3, 0);
    sanctumGroup.add(wallW);

    const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 18), this.ancientStoneMat);
    wallE.position.set(9, 3, 0);
    sanctumGroup.add(wallE);

    // Central Sacred Ritual Pedestal with the 3 Angkorian Seals
    const altar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 1.0, 16), this.ancientStoneMat);
    altar.position.set(0, 0.5, 0);
    sanctumGroup.add(altar);

    // 3 Rotating Stone Pedestals with Sacred Symbols: Sun, Lotus, Moon
    const glyphs = [
      { id: 'glyph_sun', x: -1.2, z: 0, color: 0xffaa00, name: 'Sun Glyph (Wisdom)', nameKhmer: 'និមិត្តសញ្ញាព្រះអាទិត្យ' },
      { id: 'glyph_lotus', x: 0, z: -1.2, color: 0xff66aa, name: 'Lotus Glyph (Purity)', nameKhmer: 'និមិត្តសញ្ញាផ្កាឈូក' },
      { id: 'glyph_moon', x: 1.2, z: 0, color: 0x88ccff, name: 'Crescent Moon Glyph (Release)', nameKhmer: 'និមិត្តសញ្ញាព្រះចន្ទ' },
    ];

    glyphs.forEach((g) => {
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.4, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.3, metalness: 0.6 })
      );
      pedestal.position.set(g.x, 1.2, g.z);
      sanctumGroup.add(pedestal);

      this.interactiveObjects.push({
        id: g.id,
        mesh: pedestal,
        interactionType: 'SANCTUM_SEAL',
        prompt: `Press [E] to rotate and align ${g.name}`,
        promptKhmer: `ចុច [E] ដើម្បីបង្វិល ${g.nameKhmer}`,
        distance: 2.5,
        chapterRequired: 5,
      });
    });

    // Ritual Brazier with mysterious blue/violet soul flame
    const brazierLight = new THREE.PointLight(0x7744ff, 1.8, 14);
    brazierLight.position.set(0, 2.2, 0);
    sanctumGroup.add(brazierLight);

    this.scene.add(sanctumGroup);
  }

  // --- 7. ATMOSPHERIC LIGHTING ---
  private addAtmosphericLighting() {
    // Dim, moonlight ambient
    const ambientLight = new THREE.HemisphereLight(0x8da9c4, 0x2c2118, 1.05);
    this.scene.add(ambientLight);
    this.lights.push(ambientLight);

    const nightFill = new THREE.AmbientLight(0x536b80, 0.58);
    this.scene.add(nightFill);
    this.lights.push(nightFill);

    // Distant cool moon directional light with shadows
    const moonLight = new THREE.DirectionalLight(0xb5d0e8, 1.45);
    moonLight.position.set(40, 80, 20);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 1024;
    moonLight.shadow.mapSize.height = 1024;
    moonLight.shadow.camera.near = 0.5;
    moonLight.shadow.camera.far = 150;
    this.scene.add(moonLight);
    this.lights.push(moonLight);
  }
}
