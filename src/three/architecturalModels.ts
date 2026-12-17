import * as THREE from 'three';
import { ProceduralTextureSet } from './proceduralTextures';

export type ArchitecturePresetId = 'apartments' | 'plotting' | 'farmhouses';

export interface BuiltArchitectureScene {
  root: THREE.Group;
  floorGroups: THREE.Group[]; // Used for smooth exploded-floor inspection on apartments
  baseFloorY: number[];
  waterMesh?: THREE.Mesh;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createContactShadow(
  width: number,
  depth: number,
  texture: THREE.CanvasTexture
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    opacity: 0.48,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  return mesh;
}

/**
 * Instanced composite trees (tapered trunk + 2-tier organic foliage canopy)
 * with +/-15% scale variation and per-instance setColorAt tint variation.
 */
function addInstancedTreeGrove(
  parent: THREE.Group,
  positions: Array<[number, number]>,
  geometriesToDispose: THREE.BufferGeometry[],
  materialsToDispose: THREE.Material[]
) {
  const count = positions.length;
  if (count === 0) return;

  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.2, 1.5, 8);
  trunkGeo.translate(0, 0.75, 0);
  const lowerCanopyGeo = new THREE.DodecahedronGeometry(0.95, 1);
  lowerCanopyGeo.translate(0, 1.95, 0);
  const upperCanopyGeo = new THREE.DodecahedronGeometry(0.68, 1);
  upperCanopyGeo.translate(0.14, 2.75, -0.08);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4332, roughness: 0.92, metalness: 0.0 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, metalness: 0.02 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const lower = new THREE.InstancedMesh(lowerCanopyGeo, canopyMat, count);
  const upper = new THREE.InstancedMesh(upperCanopyGeo, canopyMat, count);
  trunks.castShadow = true;
  lower.castShadow = true;
  lower.receiveShadow = true;
  upper.castShadow = true;

  const palette = [0x3d6b3d, 0x4b7a44, 0x355f38, 0x568248, 0x416e3a];

  positions.forEach(([x, z], i) => {
    const scale = 0.85 + ((i * 37) % 30) / 100; // ±15% natural variation
    const rotY = ((i * 73) % 360) * (Math.PI / 180);
    _dummy.position.set(x, 0, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(scale, scale * (0.94 + ((i * 19) % 14) / 100), scale);
    _dummy.updateMatrix();
    trunks.setMatrixAt(i, _dummy.matrix);
    lower.setMatrixAt(i, _dummy.matrix);
    upper.setMatrixAt(i, _dummy.matrix);

    _color.setHex(palette[i % palette.length]);
    lower.setColorAt(i, _color);
    _color.offsetHSL(0.01, 0.04, 0.06);
    upper.setColorAt(i, _color);
  });

  trunks.instanceMatrix.needsUpdate = true;
  lower.instanceMatrix.needsUpdate = true;
  upper.instanceMatrix.needsUpdate = true;
  if (lower.instanceColor) lower.instanceColor.needsUpdate = true;
  if (upper.instanceColor) upper.instanceColor.needsUpdate = true;

  trunks.computeBoundingSphere();
  lower.computeBoundingSphere();
  upper.computeBoundingSphere();

  parent.add(trunks, lower, upper);
  geometriesToDispose.push(trunkGeo, lowerCanopyGeo, upperCanopyGeo);
  materialsToDispose.push(trunkMat, canopyMat);
}

function createSharedMaterials(textures: ProceduralTextureSet, isSoftwareGl: boolean) {
  const travertine = new THREE.MeshStandardMaterial({
    map: textures.travertineColor,
    bumpMap: textures.travertineBump,
    bumpScale: 0.03,
    roughness: 0.78,
    metalness: 0.04,
  });

  const concrete = new THREE.MeshStandardMaterial({
    color: 0xd8dce2,
    roughness: 0.85,
    metalness: 0.05,
  });

  const darkSlate = new THREE.MeshStandardMaterial({
    color: 0x222c3d,
    roughness: 0.55,
    metalness: 0.18,
  });

  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.concreteRoadColor,
    bumpMap: textures.concreteRoadBump,
    bumpScale: 0.02,
    roughness: 0.88,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const bronze = new THREE.MeshPhysicalMaterial({
    color: 0xc59b4f,
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.4,
  });

  const navyAccent = new THREE.MeshStandardMaterial({
    color: 0x0e3a7a,
    roughness: 0.42,
    metalness: 0.3,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x7aa6c8,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.42,
    transparent: true,
    opacity: isSoftwareGl ? 0.72 : 0.92,
    ior: 1.5,
  });

  const warmGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4b0,
    emissive: 0xffc66d,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });

  const timber = new THREE.MeshStandardMaterial({
    color: 0x8d5b36,
    roughness: 0.68,
    metalness: 0.04,
  });

  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x16294a,
    roughness: 0.2,
    metalness: 0.78,
  });

  return {
    travertine,
    concrete,
    darkSlate,
    roadMat,
    bronze,
    navyAccent,
    glass,
    warmGlow,
    timber,
    solarMat,
    all: [
      travertine,
      concrete,
      darkSlate,
      roadMat,
      bronze,
      navyAccent,
      glass,
      warmGlow,
      timber,
      solarMat,
    ] as THREE.Material[],
  };
}

/**
 * MODEL 1: Yuvashakti Urban Residences — G+6 RCC Apartment Tower
 * Multi-part beveled plinth, porte-cochere, 6 modular floor plates for Exploded View,
 * brushed bronze fins, rooftop pergola, and 24 instanced solar panels.
 */
export function buildApartmentTowerModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuiltArchitectureScene {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const shared = createSharedMaterials(textures, isSoftwareGl);
  mats.push(...shared.all);

  // Soft contact shadow directly under plinth
  const shadow = createContactShadow(21, 18, textures.contactShadowAlpha);
  root.add(shadow);
  geos.push(shadow.geometry);
  mats.push(shadow.material as THREE.Material);

  // Driveway apron & entrance plaza (offset y >= 0.02 to avoid Z-fighting)
  const apronGeo = new THREE.BoxGeometry(24, 0.06, 20);
  const apron = new THREE.Mesh(apronGeo, shared.roadMat);
  apron.position.set(0, 0.03, 0);
  apron.receiveShadow = true;
  root.add(apron);
  geos.push(apronGeo);

  // Beveled stepped entrance plinth via ExtrudeGeometry
  const plinthShape = new THREE.Shape();
  plinthShape.moveTo(-7.2, -5.2);
  plinthShape.lineTo(7.2, -5.2);
  plinthShape.lineTo(7.2, 5.2);
  plinthShape.lineTo(-7.2, 5.2);
  plinthShape.closePath();
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
    depth: 0.85,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  plinthGeo.rotateX(-Math.PI / 2);
  const plinth = new THREE.Mesh(plinthGeo, shared.darkSlate);
  plinth.position.y = 0.06;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  root.add(plinth);
  geos.push(plinthGeo);

  // Ground Lobby Core + Porte-Cochere Canopy + Bronze Trim
  const lobbyCoreGeo = new THREE.BoxGeometry(11.4, 2.5, 7.6);
  const lobbyCore = new THREE.Mesh(lobbyCoreGeo, shared.travertine);
  lobbyCore.position.set(0, 0.95 + 1.25, 0);
  lobbyCore.castShadow = true;
  lobbyCore.receiveShadow = true;
  root.add(lobbyCore);
  geos.push(lobbyCoreGeo);

  const lobbyGlassGeo = new THREE.BoxGeometry(7.2, 2.0, 0.16);
  const lobbyGlass = new THREE.Mesh(lobbyGlassGeo, shared.glass);
  lobbyGlass.position.set(0, 1.95, 3.84);
  root.add(lobbyGlass);
  geos.push(lobbyGlassGeo);

  const canopyGeo = new THREE.BoxGeometry(6.8, 0.28, 3.2);
  const canopy = new THREE.Mesh(canopyGeo, shared.navyAccent);
  canopy.position.set(0, 3.25, 5.2);
  canopy.castShadow = true;
  root.add(canopy);
  geos.push(canopyGeo);

  const canopyTrimGeo = new THREE.BoxGeometry(6.95, 0.1, 3.35);
  const canopyTrim = new THREE.Mesh(canopyTrimGeo, shared.bronze);
  canopyTrim.position.set(0, 3.4, 5.2);
  root.add(canopyTrim);
  geos.push(canopyTrimGeo);

  const colGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.35, 12);
  geos.push(colGeo);
  [-2.8, 2.8].forEach((cx) => {
    const col = new THREE.Mesh(colGeo, shared.concrete);
    col.position.set(cx, 2.05, 6.4);
    col.castShadow = true;
    root.add(col);
  });

  // Modular Residential Floors (6 floors) — supports smooth Exploded View inspection!
  const floorGroups: THREE.Group[] = [];
  const baseFloorY: number[] = [];
  const floorHeight = 2.05;
  const startY = 3.45;

  const slabGeo = new THREE.BoxGeometry(13.2, 0.26, 9.4);
  const wallGeo = new THREE.BoxGeometry(11.6, 1.76, 7.6);
  const windowBandGeo = new THREE.BoxGeometry(11.72, 1.22, 7.72);
  const innerGlowGeo = new THREE.BoxGeometry(10.8, 1.0, 6.8);
  const balconyRailGeo = new THREE.BoxGeometry(4.2, 0.65, 0.1);
  const finGeo = new THREE.BoxGeometry(0.14, 1.96, 0.55);
  geos.push(slabGeo, wallGeo, windowBandGeo, innerGlowGeo, balconyRailGeo, finGeo);

  for (let f = 0; f < 6; f++) {
    const floorGrp = new THREE.Group();
    const yPos = startY + f * floorHeight;
    floorGrp.position.y = yPos;

    // Cantilevered RCC Slab
    const slab = new THREE.Mesh(slabGeo, shared.concrete);
    slab.position.y = 0.13;
    slab.castShadow = true;
    slab.receiveShadow = true;
    floorGrp.add(slab);

    // Structural Wall Core
    const wall = new THREE.Mesh(wallGeo, shared.travertine);
    wall.position.y = 1.14;
    wall.castShadow = true;
    wall.receiveShadow = true;
    floorGrp.add(wall);

    // Recessed Glass Fenestration Band + Subtle Interior Warmth
    const glow = new THREE.Mesh(innerGlowGeo, shared.warmGlow);
    glow.position.y = 1.15;
    floorGrp.add(glow);

    const win = new THREE.Mesh(windowBandGeo, shared.glass);
    win.position.y = 1.15;
    floorGrp.add(win);

    // Front & Rear Glass Balcony Parapets (alternating stepped composition)
    const offsetX = f % 2 === 0 ? -3.4 : 3.4;
    const frontRail = new THREE.Mesh(balconyRailGeo, shared.glass);
    frontRail.position.set(offsetX, 0.58, 4.6);
    floorGrp.add(frontRail);

    const backRail = new THREE.Mesh(balconyRailGeo, shared.glass);
    backRail.position.set(-offsetX, 0.58, -4.6);
    floorGrp.add(backRail);

    // Brushed Bronze Architectural Vertical Fins
    [-5.4, -1.8, 1.8, 5.4].forEach((fx) => {
      const finFront = new THREE.Mesh(finGeo, shared.bronze);
      finFront.position.set(fx, 1.15, 4.15);
      finFront.castShadow = true;
      floorGrp.add(finFront);

      const finBack = new THREE.Mesh(finGeo, shared.bronze);
      finBack.position.set(fx, 1.15, -4.15);
      floorGrp.add(finBack);
    });

    root.add(floorGrp);
    floorGroups.push(floorGrp);
    baseFloorY.push(yPos);
  }

  // Rooftop Crown Group (rides above the top floor when exploded)
  const roofGroup = new THREE.Group();
  const roofBaseY = startY + 6 * floorHeight;
  roofGroup.position.y = roofBaseY;

  const roofDeckGeo = new THREE.BoxGeometry(13.4, 0.36, 9.6);
  const roofDeck = new THREE.Mesh(roofDeckGeo, shared.concrete);
  roofDeck.position.y = 0.18;
  roofDeck.castShadow = true;
  roofDeck.receiveShadow = true;
  roofGroup.add(roofDeck);
  geos.push(roofDeckGeo);

  const parapetCrownGeo = new THREE.BoxGeometry(13.55, 0.2, 9.75);
  const parapetCrown = new THREE.Mesh(parapetCrownGeo, shared.bronze);
  parapetCrown.position.y = 0.44;
  roofGroup.add(parapetCrown);
  geos.push(parapetCrownGeo);

  const penthouseGeo = new THREE.BoxGeometry(5.4, 1.65, 4.4);
  const penthouse = new THREE.Mesh(penthouseGeo, shared.navyAccent);
  penthouse.position.set(-2.2, 1.18, -0.8);
  penthouse.castShadow = true;
  roofGroup.add(penthouse);
  geos.push(penthouseGeo);

  // Rooftop Pergola Louvers
  const pergolaBeamGeo = new THREE.BoxGeometry(4.4, 0.14, 0.2);
  geos.push(pergolaBeamGeo);
  for (let b = 0; b < 6; b++) {
    const beam = new THREE.Mesh(pergolaBeamGeo, shared.timber);
    beam.position.set(3.4, 1.85, -2.5 + b * 0.9);
    beam.castShadow = true;
    roofGroup.add(beam);
  }

  // 24 Instanced Rooftop Solar Panels
  const panelGeo = new THREE.BoxGeometry(0.9, 0.06, 0.55);
  geos.push(panelGeo);
  const solarCount = 24;
  const solarMesh = new THREE.InstancedMesh(panelGeo, shared.solarMat, solarCount);
  let idx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      _dummy.position.set(-4.6 + c * 1.1, 0.62, 1.2 + r * 0.78);
      _dummy.rotation.set(0.28, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      solarMesh.setMatrixAt(idx++, _dummy.matrix);
    }
  }
  solarMesh.instanceMatrix.needsUpdate = true;
  solarMesh.computeBoundingSphere();
  roofGroup.add(solarMesh);

  root.add(roofGroup);
  floorGroups.push(roofGroup);
  baseFloorY.push(roofBaseY);

  // Landscaped Courtyard Trees around perimeter
  addInstancedTreeGrove(
    root,
    [
      [-10.2, 7.6],
      [-7.4, 8.8],
      [7.4, 8.8],
      [10.2, 7.6],
      [-11.2, 1.2],
      [-11.0, -5.8],
      [11.2, 1.2],
      [11.0, -5.8],
      [-5.6, -9.2],
      [0.4, -9.4],
      [6.2, -9.0],
      [-14.5, 4.0],
      [14.5, -2.0],
      [-13.8, -9.0],
      [14.2, 7.2],
    ],
    geos,
    mats
  );

  return {
    root,
    floorGroups,
    baseFloorY,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * MODEL 2: Yuvashakti Greens — Master-Planned Residential Plotting Township
 * Cross-axis concrete road network, demarcated plots, boundary pillars,
 * LatheGeometry central park gazebo, TubeGeometry street lamps, and instanced trees.
 */
export function buildPlottingTownshipModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuiltArchitectureScene {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const shared = createSharedMaterials(textures, isSoftwareGl);
  mats.push(...shared.all);

  // Main Cross-Axis Concrete Roads (offset Y >= 0.025)
  const roadNSGeo = new THREE.BoxGeometry(4.4, 0.05, 34);
  const roadEWGeo = new THREE.BoxGeometry(34, 0.05, 4.4);
  const roadNS = new THREE.Mesh(roadNSGeo, shared.roadMat);
  roadNS.position.y = 0.025;
  roadNS.receiveShadow = true;
  const roadEW = new THREE.Mesh(roadEWGeo, shared.roadMat);
  roadEW.position.y = 0.028;
  roadEW.receiveShadow = true;
  root.add(roadNS, roadEW);
  geos.push(roadNSGeo, roadEWGeo);

  // Road Center Dashed Lines
  const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 1.4);
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  geos.push(dashGeo);
  mats.push(dashMat);
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 24);
  for (let i = 0; i < 12; i++) {
    const p = -14.5 + i * 2.65;
    _dummy.position.set(0, 0.06, p);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    dashes.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(p, 0.06, 0);
    _dummy.rotation.set(0, Math.PI / 2, 0);
    _dummy.updateMatrix();
    dashes.setMatrixAt(i + 12, _dummy.matrix);
  }
  dashes.instanceMatrix.needsUpdate = true;
  dashes.computeBoundingSphere();
  root.add(dashes);

  // Central Landscaped Roundabout & LatheGeometry Gazebo
  const parkPadGeo = new THREE.CylinderGeometry(4.3, 4.5, 0.16, 28);
  const parkPadMat = new THREE.MeshStandardMaterial({
    map: textures.lawnColor,
    roughness: 0.9,
  });
  const parkPad = new THREE.Mesh(parkPadGeo, parkPadMat);
  parkPad.position.y = 0.08;
  parkPad.receiveShadow = true;
  root.add(parkPad);
  geos.push(parkPadGeo);
  mats.push(parkPadMat);

  const gazebo = new THREE.Group();
  const gzBaseGeo = new THREE.CylinderGeometry(1.9, 2.2, 0.34, 8);
  const gzBase = new THREE.Mesh(gzBaseGeo, shared.travertine);
  gzBase.position.y = 0.33;
  gzBase.castShadow = true;
  gzBase.receiveShadow = true;
  gazebo.add(gzBase);
  geos.push(gzBaseGeo);

  const gzColGeo = new THREE.CylinderGeometry(0.09, 0.11, 2.0, 10);
  geos.push(gzColGeo);
  for (let c = 0; c < 6; c++) {
    const angle = (c / 6) * Math.PI * 2;
    const col = new THREE.Mesh(gzColGeo, shared.concrete);
    col.position.set(Math.cos(angle) * 1.55, 1.48, Math.sin(angle) * 1.55);
    col.castShadow = true;
    gazebo.add(col);
  }

  // LatheGeometry Dome Roof for Gazebo
  const domePts = [
    new THREE.Vector2(2.25, 0),
    new THREE.Vector2(2.0, 0.28),
    new THREE.Vector2(1.35, 0.82),
    new THREE.Vector2(0.55, 1.24),
    new THREE.Vector2(0.12, 1.48),
    new THREE.Vector2(0.0, 1.72),
  ];
  const domeGeo = new THREE.LatheGeometry(domePts, 24);
  const dome = new THREE.Mesh(domeGeo, shared.navyAccent);
  dome.position.y = 2.45;
  dome.castShadow = true;
  gazebo.add(dome);
  geos.push(domeGeo);

  const finialGeo = new THREE.SphereGeometry(0.14, 12, 12);
  const finial = new THREE.Mesh(finialGeo, shared.bronze);
  finial.position.y = 4.22;
  gazebo.add(finial);
  geos.push(finialGeo);
  root.add(gazebo);

  // Demarcated Residential Plot Pads (8 plots across 4 quadrants) + Corner Boundary Pillars
  const plotPadGeo = new THREE.BoxGeometry(5.2, 0.12, 4.4);
  const plotPadMat = new THREE.MeshStandardMaterial({ color: 0xe3dfd5, roughness: 0.92 });
  const pillarGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
  geos.push(plotPadGeo, pillarGeo);
  mats.push(plotPadMat);

  const plotCenters: Array<[number, number]> = [
    [-7.6, -6.4],
    [-13.6, -6.4],
    [-7.6, -11.8],
    [7.6, -6.4],
    [13.6, -6.4],
    [7.6, 6.4],
    [-7.6, 6.4],
    [13.6, 6.4],
  ];

  const pillarCoords: Array<[number, number]> = [];
  plotCenters.forEach(([px, pz]) => {
    const pad = new THREE.Mesh(plotPadGeo, plotPadMat);
    pad.position.set(px, 0.06, pz);
    pad.receiveShadow = true;
    root.add(pad);
    pillarCoords.push(
      [px - 2.5, pz - 2.1],
      [px + 2.5, pz - 2.1],
      [px - 2.5, pz + 2.1],
      [px + 2.5, pz + 2.1]
    );
  });

  const pillars = new THREE.InstancedMesh(pillarGeo, shared.bronze, pillarCoords.length);
  pillarCoords.forEach(([x, z], i) => {
    _dummy.position.set(x, 0.34, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    pillars.setMatrixAt(i, _dummy.matrix);
  });
  pillars.instanceMatrix.needsUpdate = true;
  pillars.computeBoundingSphere();
  root.add(pillars);

  // Two Sample Built Duplex Villas on Showcase Plots
  const villaPositions: Array<[number, number, number]> = [
    [-7.6, -6.4, 0],
    [7.6, 6.4, Math.PI],
  ];
  const vBodyGeo = new THREE.BoxGeometry(3.6, 2.3, 3.0);
  const vUpperGeo = new THREE.BoxGeometry(2.5, 1.8, 2.5);
  const vRoofGeo = new THREE.BoxGeometry(3.9, 0.18, 3.3);
  const vGlassGeo = new THREE.BoxGeometry(1.8, 1.2, 0.12);
  geos.push(vBodyGeo, vUpperGeo, vRoofGeo, vGlassGeo);

  villaPositions.forEach(([vx, vz, rot]) => {
    const villa = new THREE.Group();
    villa.position.set(vx, 0.12, vz);
    villa.rotation.y = rot;

    const body = new THREE.Mesh(vBodyGeo, shared.travertine);
    body.position.y = 1.15;
    body.castShadow = true;
    body.receiveShadow = true;
    const upper = new THREE.Mesh(vUpperGeo, shared.concrete);
    upper.position.set(-0.4, 3.1, -0.15);
    upper.castShadow = true;
    const roof = new THREE.Mesh(vRoofGeo, shared.darkSlate);
    roof.position.y = 2.35;
    roof.castShadow = true;
    const win = new THREE.Mesh(vGlassGeo, shared.glass);
    win.position.set(0.3, 1.2, 1.52);

    villa.add(body, upper, roof, win);
    root.add(villa);
  });

  // Grand Township Entrance Gate Arch (South Entrance)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 15.2);
  const gatePillarGeo = new THREE.BoxGeometry(0.95, 4.2, 1.1);
  const gateBeamGeo = new THREE.BoxGeometry(7.2, 0.85, 1.25);
  const gateCrestGeo = new THREE.BoxGeometry(5.6, 0.16, 1.32);
  geos.push(gatePillarGeo, gateBeamGeo, gateCrestGeo);

  [-2.9, 2.9].forEach((gx) => {
    const p = new THREE.Mesh(gatePillarGeo, shared.travertine);
    p.position.set(gx, 2.1, 0);
    p.castShadow = true;
    gateGroup.add(p);
  });
  const gBeam = new THREE.Mesh(gateBeamGeo, shared.navyAccent);
  gBeam.position.set(0, 4.35, 0);
  gBeam.castShadow = true;
  const gCrest = new THREE.Mesh(gateCrestGeo, shared.bronze);
  gCrest.position.set(0, 4.82, 0);
  gateGroup.add(gBeam, gCrest);
  root.add(gateGroup);

  // Curved TubeGeometry Avenue Street Lamps
  const lampCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 2.6, 0),
    new THREE.Vector3(0.35, 3.2, 0),
    new THREE.Vector3(0.85, 3.1, 0),
  ]);
  const lampPoleGeo = new THREE.TubeGeometry(lampCurve, 14, 0.06, 8, false);
  const lampHeadGeo = new THREE.SphereGeometry(0.14, 10, 10);
  geos.push(lampPoleGeo, lampHeadGeo);

  const lampSpots: Array<[number, number, number]> = [
    [-2.5, 9.5, 0],
    [2.5, 9.5, Math.PI],
    [-2.5, -9.5, 0],
    [2.5, -9.5, Math.PI],
    [-10.0, 2.5, -Math.PI / 2],
    [10.0, -2.5, Math.PI / 2],
  ];
  lampSpots.forEach(([lx, lz, rot]) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;
    const pole = new THREE.Mesh(lampPoleGeo, shared.darkSlate);
    pole.castShadow = true;
    const head = new THREE.Mesh(lampHeadGeo, shared.warmGlow);
    head.position.set(0.88, 3.04, 0);
    lamp.add(pole, head);
    root.add(lamp);
  });

  // Avenue & Perimeter Instanced Trees
  addInstancedTreeGrove(
    root,
    [
      [-3.4, 12.2],
      [3.4, 12.2],
      [-3.4, -13.2],
      [3.4, -13.2],
      [-12.2, 3.4],
      [-12.2, -3.4],
      [12.2, 3.4],
      [12.2, -3.4],
      [-16.4, -12.5],
      [-16.6, -1.2],
      [-16.2, 11.4],
      [16.4, -12.2],
      [16.6, 1.4],
      [16.2, 11.6],
      [-8.5, 13.8],
      [8.5, 13.8],
      [-8.5, -15.6],
      [8.5, -15.6],
      [0, -16.8],
      [-14.0, 12.0],
      [14.0, 12.0],
      [-14.0, -13.8],
      [14.0, -13.8],
    ],
    geos,
    mats
  );

  return {
    root,
    floorGroups: [],
    baseFloorY: [],
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * MODEL 3: Avadh Orchard Farmhouse Estate
 * Modern stone-and-timber farmhouse pavilion, cantilevered roof, veranda columns,
 * reflective infinity plunge pool with ripple bump map, and surrounding mango orchard.
 */
export function buildFarmhouseEstateModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuiltArchitectureScene {
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const shared = createSharedMaterials(textures, isSoftwareGl);
  mats.push(...shared.all);

  // Soft contact shadow
  const shadow = createContactShadow(22, 18, textures.contactShadowAlpha);
  root.add(shadow);
  geos.push(shadow.geometry);
  mats.push(shadow.material as THREE.Material);

  // Stone Terrace & Veranda Plinth
  const deckGeo = new THREE.BoxGeometry(15.6, 0.52, 11.8);
  const deck = new THREE.Mesh(deckGeo, shared.travertine);
  deck.position.set(0, 0.26, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  root.add(deck);
  geos.push(deckGeo);

  // Main Pavilion Volume + Stone Chimney
  const mainVolGeo = new THREE.BoxGeometry(10.6, 3.6, 6.6);
  const mainVol = new THREE.Mesh(mainVolGeo, shared.travertine);
  mainVol.position.set(-1.4, 2.32, -1.2);
  mainVol.castShadow = true;
  mainVol.receiveShadow = true;
  root.add(mainVol);
  geos.push(mainVolGeo);

  const chimneyGeo = new THREE.BoxGeometry(1.5, 5.4, 1.5);
  const chimney = new THREE.Mesh(chimneyGeo, shared.darkSlate);
  chimney.position.set(-5.6, 3.2, -2.6);
  chimney.castShadow = true;
  root.add(chimney);
  geos.push(chimneyGeo);

  // Floor-to-Ceiling Sliding Glass Bays + Warm Interior Backdrop
  const innerGlowGeo = new THREE.BoxGeometry(8.6, 2.8, 0.3);
  const innerGlow = new THREE.Mesh(innerGlowGeo, shared.warmGlow);
  innerGlow.position.set(-1.2, 2.0, 2.02);
  const glassBayGeo = new THREE.BoxGeometry(9.2, 3.0, 0.16);
  const glassBay = new THREE.Mesh(glassBayGeo, shared.glass);
  glassBay.position.set(-1.2, 2.05, 2.15);
  root.add(innerGlow, glassBay);
  geos.push(innerGlowGeo, glassBayGeo);

  // Cantilevered Overhanging Timber-Soffit Roof + Bronze Fascia
  const roofLowerGeo = new THREE.BoxGeometry(14.8, 0.28, 10.2);
  const roofLower = new THREE.Mesh(roofLowerGeo, shared.timber);
  roofLower.position.set(-0.6, 4.22, -0.3);
  roofLower.castShadow = true;
  const roofUpperGeo = new THREE.BoxGeometry(15.2, 0.22, 10.6);
  const roofUpper = new THREE.Mesh(roofUpperGeo, shared.darkSlate);
  roofUpper.position.set(-0.6, 4.46, -0.3);
  roofUpper.castShadow = true;
  const roofTrimGeo = new THREE.BoxGeometry(15.32, 0.1, 10.72);
  const roofTrim = new THREE.Mesh(roofTrimGeo, shared.bronze);
  roofTrim.position.set(-0.6, 4.35, -0.3);
  root.add(roofLower, roofUpper, roofTrim);
  geos.push(roofLowerGeo, roofUpperGeo, roofTrimGeo);

  // Shaded Veranda Timber Columns
  const verandaColGeo = new THREE.CylinderGeometry(0.15, 0.17, 3.6, 12);
  geos.push(verandaColGeo);
  [-6.8, -2.6, 1.6, 5.6].forEach((cx) => {
    const col = new THREE.Mesh(verandaColGeo, shared.timber);
    col.position.set(cx, 2.3, 4.2);
    col.castShadow = true;
    root.add(col);
  });

  // Reflective Infinity Plunge Pool (Right Front Courtyard)
  const poolRimGeo = new THREE.BoxGeometry(6.4, 0.32, 4.2);
  const poolRim = new THREE.Mesh(poolRimGeo, shared.concrete);
  poolRim.position.set(4.2, 0.18, 5.4);
  poolRim.receiveShadow = true;
  root.add(poolRim);
  geos.push(poolRimGeo);

  const waterGeo = new THREE.PlaneGeometry(5.8, 3.6);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b8aa8,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    bumpMap: textures.waterBump,
    bumpScale: 0.04,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(4.2, 0.37, 5.4);
  root.add(waterMesh);
  geos.push(waterGeo);
  mats.push(waterMat);

  // Stone Driveway Paver Strip
  const driveGeo = new THREE.BoxGeometry(4.2, 0.05, 11.0);
  const drive = new THREE.Mesh(driveGeo, shared.roadMat);
  drive.position.set(-4.2, 0.025, 11.2);
  drive.receiveShadow = true;
  root.add(drive);
  geos.push(driveGeo);

  // Low Natural Estate Perimeter Fence Posts (open orchard vista beyond)
  const fenceWallGeo = new THREE.BoxGeometry(10.5, 0.9, 0.35);
  geos.push(fenceWallGeo);
  const wallLeft = new THREE.Mesh(fenceWallGeo, shared.travertine);
  wallLeft.position.set(-11.8, 0.45, 13.4);
  wallLeft.castShadow = true;
  const wallRight = new THREE.Mesh(fenceWallGeo, shared.travertine);
  wallRight.position.set(6.4, 0.45, 13.4);
  wallRight.castShadow = true;
  root.add(wallLeft, wallRight);

  // Lush Mango Orchard Grove forming natural outdoor perimeter
  const orchardSpots: Array<[number, number]> = [];
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    const radius = 14.5 + (i % 3) * 3.2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    // Keep front driveway clear
    if (z > 9 && x > -8 && x < 2) continue;
    orchardSpots.push([x, z]);
  }
  addInstancedTreeGrove(root, orchardSpots, geos, mats);

  return {
    root,
    floorGroups: [],
    baseFloorY: [],
    waterMesh,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
