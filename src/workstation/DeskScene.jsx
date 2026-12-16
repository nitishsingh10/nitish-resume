import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createBookPagesTexture,
  createBookSpineTexture,
  createBrushedMetalMaps,
  createBuildingFacadeTexture,
  createCarbonFiberTexture,
  createClockDialTexture,
  createCoffeeCremaTexture,
  createContactShadowTexture,
  createFeltMatTexture,
  createMonitorScreenSurface,
  createMonsteraLeafTexture,
  createNotebookSpreadTexture,
  createParticleTexture,
  createPlasterWallBump,
  createRobotPadTexture,
  createSoilTexture,
  createWoodDeskMaps,
} from './textures';
import { SHELF_BOOKS } from './shelfBooks';
import { formatHourLabel, getLiveDecimalHour, sampleDayNightState } from './dayNightCycle';
import {
  createWindowMistMaterial,
  createWindowSkyMaterial,
  createWindowStarsMaterial,
  createWindowWaterMaterial,
} from './windowSky';
import { soundEngine } from './soundEngine';

const OBJECT_METADATA = {
  computer: {
    label: 'Studio Pro Display',
    hint: 'Click to launch Nitish Portfolio [Z]',
  },
  workstation: {
    label: 'Mac Studio Workstation',
    hint: 'Click to inspect engineering stack',
  },
  streamdeck: {
    label: 'Summary Macro Deck',
    hint: 'Click to open Resume Summary Taskbar',
  },
  speakerbar: {
    label: 'Studio Acoustic Soundbar',
    hint: 'Click to toggle Lo-Fi soundscape',
  },
  keyboard: {
    label: '75% Mechanical Keyboard',
    hint: 'Click or type on your keyboard',
  },
  lamp: {
    label: 'Architect Task Lamp',
    hint: 'Click to toggle desk spotlight [L]',
  },
  robot: {
    label: 'ESP32 Line-Follower',
    hint: 'Click to toggle autonomous PID demo [R]',
  },
  globe: {
    label: 'Earth Globe · Bengaluru',
    hint: 'Click to spin Earth · Drag to rotate',
  },
  headphones: {
    label: 'Studio Reference Cans',
    hint: 'Click to toggle Lo-Fi soundscape',
  },
  mug: {
    label: 'Glazed Espresso Mug',
    hint: 'Click for fresh brew status',
  },
  notebook: {
    label: 'Architecture Sketchpad',
    hint: 'Click to open Printable One-Page CV',
  },
  plant: {
    label: 'Monstera Deliciosa',
    hint: 'Click to rustle botanical leaves',
  },
};

SHELF_BOOKS.forEach((book) => {
  if (book.interactive) {
    OBJECT_METADATA[`book:${book.id}`] = {
      label: `${book.title} (Book)`,
      hint: `Click to open ${book.subtitle} ↗`,
    };
  }
});

function makeRoundedRectShape(w, h, r, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x = cx - w / 2;
  const y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeVolumetricConeTexture(r = 255, g = 226, b = 175) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.3)`);
  grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.09)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function latLonToSphereVec(latDeg, lonDeg, radius) {
  const phi = ((lonDeg + 180) / 360) * Math.PI * 2;
  const theta = ((90 - latDeg) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function createMonsteraLeafGeometry(width, height) {
  // Sculpted heart-shaped Monstera leaf with subtle fenestration notches & cupped midrib
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.52, height * 0.04, width * 0.56, height * 0.34, width * 0.44, height * 0.52);
  // Fenestration notch right 1
  shape.lineTo(width * 0.24, height * 0.54);
  shape.lineTo(width * 0.41, height * 0.62);
  shape.bezierCurveTo(width * 0.36, height * 0.76, width * 0.18, height * 0.92, 0, height);
  // Tip to left side
  shape.bezierCurveTo(-width * 0.18, height * 0.92, -width * 0.36, height * 0.76, -width * 0.41, height * 0.62);
  // Fenestration notch left 1
  shape.lineTo(-width * 0.24, height * 0.54);
  shape.lineTo(-width * 0.44, height * 0.52);
  shape.bezierCurveTo(-width * 0.56, height * 0.34, -width * 0.52, height * 0.04, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / height, 0, 1);
    // Natural botanical droop along length + gentle V-crease toward midrib
    const droopZ = -Math.pow(t, 1.7) * 0.055;
    const creaseZ = Math.abs(x) * 0.18;
    pos.setZ(i, droopZ + creaseZ);
    uv.setXY(i, THREE.MathUtils.clamp(x / width + 0.5, 0, 1), THREE.MathUtils.clamp(1 - t, 0, 1));
  }
  geo.computeVertexNormals();
  return geo;
}

function tagInteractive(obj, id) {
  obj.traverse((child) => {
    if (!child.isPoints && !child.userData?.noRaycast) {
      child.userData.interactId = id;
    }
  });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const DeskScene = ({
  viewMode,
  theme,
  skyHourOverride,
  lampOn,
  robotRunning,
  lofiPlaying,
  summaryOpen,
  onHoverObject,
  onSelectObject,
  onRegisterExternalAction,
  onSkyTelemetry,
}) => {
  const containerRef = useRef(null);

  const stateRef = useRef({
    viewMode,
    theme,
    skyHourOverride,
    lampOn,
    robotRunning,
    lofiPlaying,
    summaryOpen,
    onHoverObject,
    onSelectObject,
    onSkyTelemetry,
  });
  stateRef.current = {
    viewMode,
    theme,
    skyHourOverride,
    lampOn,
    robotRunning,
    lofiPlaying,
    summaryOpen,
    onHoverObject,
    onSelectObject,
    onSkyTelemetry,
  };

  const externalActionRef = useRef(onRegisterExternalAction);
  externalActionRef.current = onRegisterExternalAction;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'desk-webgl-canvas';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1d1816');
    scene.fog = new THREE.FogExp2('#1d1816', 0.02);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.52;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);

    const camState = {
      zoomProgress: stateRef.current.viewMode === 'portfolio' ? 1 : 0,
      targetZoom: stateRef.current.viewMode === 'portfolio' ? 1 : 0,
      mouseX: 0,
      mouseY: 0,
      smoothMouseX: 0,
      smoothMouseY: 0,
      hoveredId: null,
    };

    const keyPressBoost = new Float32Array(68);
    let mugBurstBoost = 0;
    let plantRustle = 0;

    if (externalActionRef.current) {
      externalActionRef.current({
        triggerKeyPress: (idx) => {
          keyPressBoost[Math.abs(idx) % keyPressBoost.length] = 1;
        },
        triggerMugBurst: () => {
          mugBurstBoost = 1;
        },
      });
    }

    // --- LIGHTING ---
    const hemiLight = new THREE.HemisphereLight('#fff2e2', '#26201e', 0.88);
    scene.add(hemiLight);

    const windowSunLight = new THREE.DirectionalLight('#ffe4c4', 2.1);
    windowSunLight.position.set(1.8, 3.8, -3.2);
    windowSunLight.castShadow = true;
    windowSunLight.shadow.mapSize.set(2048, 2048);
    windowSunLight.shadow.camera.near = 0.5;
    windowSunLight.shadow.camera.far = 16;
    windowSunLight.shadow.camera.left = -4.2;
    windowSunLight.shadow.camera.right = 4.2;
    windowSunLight.shadow.camera.top = 3.6;
    windowSunLight.shadow.camera.bottom = -2.2;
    windowSunLight.shadow.bias = -0.0004;
    scene.add(windowSunLight);

    const interiorFillLight = new THREE.DirectionalLight('#fff5eb', 0.36);
    interiorFillLight.position.set(-2.6, 3.6, 4.2);
    scene.add(interiorFillLight);

    const rimCoolLight = new THREE.DirectionalLight('#86aeff', 0.38);
    rimCoolLight.position.set(4.5, 2.8, 1.8);
    scene.add(rimCoolLight);

    const biasLight = new THREE.PointLight('#e54322', 0.45, 4.5, 1.9);
    biasLight.position.set(0, 1.15, -0.78);
    scene.add(biasLight);

    const lampSpot = new THREE.SpotLight('#ffd699', 4.6, 7.5, Math.PI / 4.6, 0.58, 1.35);
    lampSpot.position.set(-1.3, 1.42, -0.1);
    lampSpot.target.position.set(-0.88, 0, 0.28);
    lampSpot.castShadow = true;
    lampSpot.shadow.mapSize.set(1024, 1024);
    lampSpot.shadow.bias = -0.0006;
    scene.add(lampSpot);
    scene.add(lampSpot.target);

    // --- PBR TEXTURES & MATERIALS ---
    const texturesToDispose = [];
    const woodMaps = createWoodDeskMaps();
    const brushedMap = createBrushedMetalMaps();
    const plasterBump = createPlasterWallBump();
    const contactShadowTex = createContactShadowTexture();
    const feltTex = createFeltMatTexture();
    const leafTex = createMonsteraLeafTexture();
    const bookPagesTex = createBookPagesTexture();
    const soilTex = createSoilTexture();
    const cremaTex = createCoffeeCremaTexture();
    const clockDialTex = createClockDialTexture();
    const carbonTex = createCarbonFiberTexture();
    const notebookTex = createNotebookSpreadTexture();
    const robotPadTex = createRobotPadTexture();
    const particleTex = createParticleTexture();
    const coneTex = makeVolumetricConeTexture(255, 226, 175);
    const beamRayTex = makeVolumetricConeTexture(220, 238, 255);
    const monitorSurface = createMonitorScreenSurface();

    const texLoader = new THREE.TextureLoader();
    const posterAiTex = texLoader.load('/studio/poster-ai-grid.jpg');
    posterAiTex.colorSpace = THREE.SRGBColorSpace;
    const posterRobotTex = texLoader.load('/studio/poster-robotics-blueprint.jpg');
    posterRobotTex.colorSpace = THREE.SRGBColorSpace;
    const earthAlbedoTex = texLoader.load('/studio/earth-albedo.jpg');
    earthAlbedoTex.colorSpace = THREE.SRGBColorSpace;
    earthAlbedoTex.anisotropy = 8;
    const earthSpecTex = texLoader.load('/studio/earth-specular.jpg');
    const earthCloudsTex = texLoader.load('/studio/earth-clouds.png');
    earthCloudsTex.colorSpace = THREE.SRGBColorSpace;

    texturesToDispose.push(
      woodMaps.map,
      woodMaps.roughnessMap,
      woodMaps.bumpMap,
      brushedMap,
      plasterBump,
      contactShadowTex,
      feltTex,
      leafTex,
      bookPagesTex,
      soilTex,
      cremaTex,
      clockDialTex,
      carbonTex,
      notebookTex,
      robotPadTex,
      particleTex,
      coneTex,
      beamRayTex,
      monitorSurface.texture,
      posterAiTex,
      posterRobotTex,
      earthAlbedoTex,
      earthSpecTex,
      earthCloudsTex,
    );

    const aluminumMat = new THREE.MeshStandardMaterial({
      color: '#aeb4bd',
      metalness: 0.78,
      roughness: 0.36,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.002,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#1b1d23',
      metalness: 0.74,
      roughness: 0.38,
      bumpMap: brushedMap,
      bumpScale: 0.0015,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: '#121317',
      metalness: 0.14,
      roughness: 0.68,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4a65a',
      metalness: 0.9,
      roughness: 0.25,
      roughnessMap: brushedMap,
    });

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });

    const addContactShadow = (x, y, z, w, d, opacity = 0.62) => {
      const mat = opacity === 0.62 ? contactShadowMat : contactShadowMat.clone();
      if (opacity !== 0.62) mat.opacity = opacity;
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(x, y, z);
      scene.add(decal);
    };

    // --- OUTSIDE WINDOW REALISTIC MULTI-DEPTH PARALLAX WORLD (RIGHT WINDOW) ---
    const WIN_CENTER_X = 1.44;
    const outdoorMaterialsToDispose = [];
    const skyMat = createWindowSkyMaterial();
    const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 5.0), skyMat);
    skyBackdrop.position.set(WIN_CENTER_X, 1.54, -4.18);
    scene.add(skyBackdrop);

    // 1. Multi-magnitude individually twinkling stars + periodic shooting star meteor
    const STAR_COUNT = 260;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starSeeds = new Float32Array(STAR_COUNT);
    const starSizes = new Float32Array(STAR_COUNT);
    const starTints = new Float32Array(STAR_COUNT * 3);
    const starPalette = [
      new THREE.Color('#eef5ff'),
      new THREE.Color('#fff3dc'),
      new THREE.Color('#bad7ff'),
      new THREE.Color('#d8e8ff'),
    ];
    for (let i = 0; i < STAR_COUNT; i += 1) {
      starPositions[i * 3] = WIN_CENTER_X + (Math.random() - 0.5) * 4.8;
      starPositions[i * 3 + 1] = 0.85 + Math.random() * 2.35;
      starPositions[i * 3 + 2] = -3.76 + (Math.random() - 0.5) * 0.24;
      starSeeds[i] = Math.random() * 100.0;
      starSizes[i] = 2.0 + Math.pow(Math.random(), 2.2) * 5.2;
      const tint = starPalette[i % starPalette.length];
      starTints[i * 3] = tint.r;
      starTints[i * 3 + 1] = tint.g;
      starTints[i * 3 + 2] = tint.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeeds, 1));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aTint', new THREE.BufferAttribute(starTints, 3));
    const starMat = createWindowStarsMaterial(dpr);
    outdoorMaterialsToDispose.push(starMat);
    const starsPoints = new THREE.Points(starGeo, starMat);
    scene.add(starsPoints);

    // Shooting star streak (appears periodically in twilight / aurora night)
    const meteorGeo = new THREE.PlaneGeometry(0.42, 0.012);
    const meteorMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    outdoorMaterialsToDispose.push(meteorMat);
    const meteorMesh = new THREE.Mesh(meteorGeo, meteorMat);
    meteorMesh.position.set(WIN_CENTER_X + 0.5, 2.25, -3.65);
    meteorMesh.rotation.z = -0.38;
    scene.add(meteorMesh);

    // Helper for atmospheric-perspective shaded mountain ridges (crest highlights + misty base)
    function createRidgeMesh(points, zPos, heightBias = 0) {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) {
        shape.lineTo(points[i][0], points[i][1]);
      }
      shape.lineTo(points[points.length - 1][0], 0);
      shape.lineTo(points[0][0], 0);
      shape.closePath();

      const geo = new THREE.ShapeGeometry(shape);
      const posAttr = geo.attributes.position;
      const maxH = Math.max(...points.map((p) => p[1])) + heightBias;
      const heights = new Float32Array(posAttr.count);
      for (let i = 0; i < posAttr.count; i += 1) {
        heights[i] = THREE.MathUtils.clamp((posAttr.getY(i) - 0.15) / Math.max(0.2, maxH - 0.15), 0, 1);
      }
      geo.setAttribute('aAlt', new THREE.BufferAttribute(heights, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uBaseCol: { value: new THREE.Color('#22334d') },
          uCrestCol: { value: new THREE.Color('#5a7599') },
          uMistCol: { value: new THREE.Color('#a4d9ff') },
          uMistMix: { value: 0.42 },
        },
        vertexShader: `
          attribute float aAlt;
          varying float vAlt;
          void main() {
            vAlt = aAlt;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform vec3 uBaseCol;
          uniform vec3 uCrestCol;
          uniform vec3 uMistCol;
          uniform float uMistMix;
          varying float vAlt;
          void main() {
            vec3 rock = mix(uBaseCol, uCrestCol, smoothstep(0.45, 0.96, vAlt));
            float valleyMist = smoothstep(0.62, 0.0, vAlt) * uMistMix;
            vec3 finalCol = mix(rock, uMistCol, valleyMist);
            gl_FragColor = vec4(finalCol, 1.0);
          }
        `,
      });
      outdoorMaterialsToDispose.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(WIN_CENTER_X, 0.36, zPos);
      return { mesh, mat };
    }

    // 2. Far alpine mountain range + midground wooded foothills
    const farMtn = createRidgeMesh(
      [
        [-3.8, 0.42],
        [-2.9, 0.72],
        [-2.15, 0.62],
        [-1.35, 0.94],
        [-0.65, 0.72],
        [0.05, 1.08],
        [0.72, 0.82],
        [1.42, 1.02],
        [2.25, 0.76],
        [3.15, 0.86],
        [3.8, 0.56],
      ],
      -3.55,
    );
    scene.add(farMtn.mesh);

    const midHills = createRidgeMesh(
      [
        [-3.6, 0.32],
        [-2.5, 0.48],
        [-1.65, 0.41],
        [-0.85, 0.55],
        [-0.1, 0.44],
        [0.65, 0.57],
        [1.45, 0.43],
        [2.3, 0.54],
        [3.5, 0.38],
      ],
      -3.22,
    );
    scene.add(midHills.mesh);

    // 3. Detailed Waterfront City Skyline (glass curtain towers + lit windows + aviation beacons)
    const cityGroup = new THREE.Group();
    cityGroup.position.set(WIN_CENTER_X, 0.54, -2.96);
    const facadeTexA = createBuildingFacadeTexture(1);
    const facadeTexB = createBuildingFacadeTexture(4);
    texturesToDispose.push(
      facadeTexA.map,
      facadeTexA.emissiveMap,
      facadeTexB.map,
      facadeTexB.emissiveMap,
    );

    const towerMatA = new THREE.MeshStandardMaterial({
      map: facadeTexA.map,
      emissiveMap: facadeTexA.emissiveMap,
      emissive: '#ffffff',
      emissiveIntensity: 0,
      roughness: 0.42,
      metalness: 0.55,
    });
    const towerMatB = new THREE.MeshStandardMaterial({
      map: facadeTexB.map,
      emissiveMap: facadeTexB.emissiveMap,
      emissive: '#ffffff',
      emissiveIntensity: 0,
      roughness: 0.46,
      metalness: 0.5,
    });
    outdoorMaterialsToDispose.push(towerMatA, towerMatB);

    const beaconMatEven = new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0 });
    const beaconMatOdd = new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0 });
    outdoorMaterialsToDispose.push(beaconMatEven, beaconMatOdd);

    for (let i = 0; i < 16; i += 1) {
      const bx = -1.72 + i * 0.22 + (Math.random() - 0.5) * 0.04;
      const bw = 0.12 + (i % 3) * 0.028;
      const bh = 0.18 + ((i * 7 + 3) % 11) * 0.026;
      const bz = (i % 3) * -0.07;
      const tMat = i % 2 === 0 ? towerMatA : towerMatB;

      const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.08), tMat);
      tower.position.set(bx, bh / 2, bz);
      cityGroup.add(tower);

      // Stepped architectural crown on taller buildings
      if (bh > 0.31) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.62, 0.055, 0.06), tMat);
        crown.position.set(bx, bh + 0.026, bz);
        cityGroup.add(crown);

        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.004, 0.075, 6), darkMetalMat);
        spire.position.set(bx, bh + 0.088, bz);
        cityGroup.add(spire);

        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.007, 8, 8),
          i % 4 === 0 ? beaconMatEven : beaconMatOdd,
        );
        beacon.position.set(bx, bh + 0.126, bz);
        cityGroup.add(beacon);
      }
    }
    scene.add(cityGroup);

    // 4. Animated Reflective Bay Water Plane (waves + sun/moon glitter + aurora + city shimmer)
    const waterMat = createWindowWaterMaterial();
    outdoorMaterialsToDispose.push(waterMat);
    const bayWater = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.84), waterMat);
    bayWater.position.set(WIN_CENTER_X, 0.34, -2.68);
    bayWater.rotation.x = -Math.PI * 0.25;
    scene.add(bayWater);

    // 5. Distant Waterfront Bridge / Highway Traffic Lights (moving cars at dusk/night)
    const TRAFFIC_COUNT = 20;
    const trafficPositions = new Float32Array(TRAFFIC_COUNT * 3);
    const trafficColors = new Float32Array(TRAFFIC_COUNT * 3);
    const trafficMeta = [];
    for (let i = 0; i < TRAFFIC_COUNT; i += 1) {
      const dir = i % 2 === 0 ? 1 : -1;
      const startX = WIN_CENTER_X + (Math.random() - 0.5) * 3.4;
      trafficPositions[i * 3] = startX;
      trafficPositions[i * 3 + 1] = dir > 0 ? 0.548 : 0.556;
      trafficPositions[i * 3 + 2] = -2.86;
      const col = new THREE.Color(dir > 0 ? '#ffe6a8' : '#ff473a');
      trafficColors[i * 3] = col.r;
      trafficColors[i * 3 + 1] = col.g;
      trafficColors[i * 3 + 2] = col.b;
      trafficMeta.push({ dir, speed: 0.14 + (i % 5) * 0.035 });
    }
    const trafficGeo = new THREE.BufferGeometry();
    trafficGeo.setAttribute('position', new THREE.BufferAttribute(trafficPositions, 3));
    trafficGeo.setAttribute('color', new THREE.BufferAttribute(trafficColors, 3));
    const trafficMat = new THREE.PointsMaterial({
      map: particleTex,
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    outdoorMaterialsToDispose.push(trafficMat);
    const trafficPoints = new THREE.Points(trafficGeo, trafficMat);
    scene.add(trafficPoints);

    // 6. Drifting Valley Mist Layer above the bay and foothills
    const mistMat = createWindowMistMaterial();
    outdoorMaterialsToDispose.push(mistMat);
    const valleyMist = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.56), mistMat);
    valleyMist.position.set(WIN_CENTER_X, 0.62, -2.52);
    scene.add(valleyMist);

    // 7. Wind-Swaying Foreground Balcony Foliage (Natural lanceolate botanical clusters on window edges)
    const foliageMat = new THREE.MeshStandardMaterial({
      color: '#213622',
      roughness: 0.76,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const branchBarkMat = new THREE.MeshStandardMaterial({ color: '#2b2019', roughness: 0.92 });
    outdoorMaterialsToDispose.push(foliageMat, branchBarkMat);

    const outerLeafShape = new THREE.Shape();
    outerLeafShape.moveTo(0, 0);
    outerLeafShape.bezierCurveTo(0.024, 0.028, 0.022, 0.072, 0, 0.105);
    outerLeafShape.bezierCurveTo(-0.022, 0.072, -0.024, 0.028, 0, 0);
    const outerLeafGeo = new THREE.ShapeGeometry(outerLeafShape, 8);

    const swayBranches = [];
    const buildOutdoorBranch = (x, y, z, scaleX, tipX, tipY, rotBase) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(x, y, z);
      bGroup.rotation.z = rotBase;

      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(tipX * 0.45 * scaleX, tipY * 0.55, -0.015),
        new THREE.Vector3(tipX * scaleX, tipY, 0.02),
      ]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.007, 6, false), branchBarkMat);
      bGroup.add(stem);

      for (let k = 0; k < 18; k += 1) {
        const frac = 0.25 + (k / 18) * 0.74;
        const pt = stemCurve.getPoint(frac);
        const tangent = stemCurve.getTangent(frac);
        const baseAngle = Math.atan2(tangent.y, tangent.x) - Math.PI / 2;
        const side = k % 2 === 0 ? 1 : -1;
        const leafScale = (0.7 + (1 - Math.abs(frac - 0.65)) * 0.45) * (0.85 + Math.random() * 0.25);

        const leaf = new THREE.Mesh(outerLeafGeo, foliageMat);
        leaf.scale.set(leafScale, leafScale, leafScale);
        leaf.position.set(
          pt.x + side * 0.006 * scaleX,
          pt.y,
          pt.z + (Math.random() - 0.5) * 0.035,
        );
        leaf.rotation.set(
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.7,
          baseAngle + side * (0.42 + Math.random() * 0.42),
        );
        bGroup.add(leaf);
      }

      scene.add(bGroup);
      swayBranches.push({
        group: bGroup,
        baseRot: rotBase,
        speed: 1.05 + swayBranches.length * 0.26,
        phase: swayBranches.length * 1.7,
      });
    };

    // Frame the extreme outer edges of the right window without cutting across the bay view
    buildOutdoorBranch(WIN_CENTER_X + 1.08, 0.22, -1.78, -1, 0.28, 0.56, 0.08);
    buildOutdoorBranch(WIN_CENTER_X + 1.15, 0.48, -1.92, -1, 0.22, 0.42, 0.16);
    buildOutdoorBranch(WIN_CENTER_X - 0.92, 0.22, -1.84, 1, 0.26, 0.48, -0.1);

    // 8. Articulated Gliding Birds Flock (Thermal Arcs)
    const birdsGroup = new THREE.Group();
    const birdMat = new THREE.MeshBasicMaterial({
      color: '#1b2436',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    outdoorMaterialsToDispose.push(birdMat);
    const birdList = [];
    for (let i = 0; i < 6; i += 1) {
      const bird = new THREE.Group();
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.054, 0.011), birdMat);
      wingL.position.x = -0.025;
      wingL.rotation.z = 0.24;
      const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.054, 0.011), birdMat);
      wingR.position.x = 0.025;
      wingR.rotation.z = -0.24;
      bird.add(wingL, wingR);
      const baseY = 1.48 + (i % 3) * 0.26;
      bird.position.set(WIN_CENTER_X - 1.3 + i * 0.46, baseY, -2.55 - (i % 2) * 0.45);
      birdsGroup.add(bird);
      birdList.push({ group: bird, wingL, wingR, baseY, speed: 0.15 + i * 0.022, phase: i * 1.4 });
    }
    scene.add(birdsGroup);

    // 9. Outdoor Fireflies (dusk/night) & Day Sunlit Pollen/Motes (organic orbital curves)
    const FIREFLY_COUNT = 28;
    const fireflyPositions = new Float32Array(FIREFLY_COUNT * 3);
    const fireflyBase = new Float32Array(FIREFLY_COUNT * 3);
    const fireflySeeds = new Float32Array(FIREFLY_COUNT);
    for (let i = 0; i < FIREFLY_COUNT; i += 1) {
      const fx = WIN_CENTER_X + (Math.random() - 0.5) * 2.1;
      const fy = 0.45 + Math.random() * 1.45;
      const fz = -1.72 - Math.random() * 0.78;
      fireflyBase[i * 3] = fx;
      fireflyBase[i * 3 + 1] = fy;
      fireflyBase[i * 3 + 2] = fz;
      fireflyPositions[i * 3] = fx;
      fireflyPositions[i * 3 + 1] = fy;
      fireflyPositions[i * 3 + 2] = fz;
      fireflySeeds[i] = Math.random() * Math.PI * 2;
    }
    const fireflyGeo = new THREE.BufferGeometry();
    fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3));
    const fireflyMat = new THREE.PointsMaterial({
      map: particleTex,
      size: 0.062,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: '#b8ff78',
    });
    outdoorMaterialsToDispose.push(fireflyMat);
    const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
    scene.add(fireflies);

    let meteorTimer = 2.0;
    let meteorLife = -1;

    // --- ARCHITECTURAL STUDIO WALLS, ACOUSTIC WOOD SLATS & DEEP RIGHT WINDOW REVEAL ---
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#302623',
      roughness: 0.94,
      metalness: 0.02,
      bumpMap: plasterBump,
      bumpScale: 0.008,
    });
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(9.48, 8.5, 0.24), wallMat);
    wallLeft.position.set(-4.26, 2.2, -1.45);
    wallLeft.receiveShadow = true;
    scene.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(6.6, 8.5, 0.24), wallMat);
    wallRight.position.set(5.7, 2.2, -1.45);
    wallRight.receiveShadow = true;
    scene.add(wallRight);

    const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.36, 0.24), wallMat);
    wallBottom.position.set(WIN_CENTER_X, -0.82, -1.45);
    wallBottom.receiveShadow = true;
    scene.add(wallBottom);

    const wallTop = new THREE.Mesh(new THREE.BoxGeometry(1.96, 4.0, 0.24), wallMat);
    wallTop.position.set(WIN_CENTER_X, 4.52, -1.45);
    wallTop.receiveShadow = true;
    scene.add(wallTop);

    // Architectural Walnut Acoustic Wood Slat Panel aligned cleanly to window height
    const deskMat = new THREE.MeshStandardMaterial({
      map: woodMaps.map,
      roughnessMap: woodMaps.roughnessMap,
      bumpMap: woodMaps.bumpMap,
      bumpScale: 0.004,
      roughness: 0.62,
      metalness: 0.03,
    });

    const slatMat = new THREE.MeshStandardMaterial({
      color: '#63412d',
      roughness: 0.76,
      metalness: 0.02,
      bumpMap: woodMaps.bumpMap,
      bumpScale: 0.003,
    });

    const slatGroup = new THREE.Group();
    slatGroup.position.set(-0.34, 1.26, -1.32);
    const feltBack = new THREE.Mesh(
      new THREE.BoxGeometry(1.66, 2.52, 0.022),
      new THREE.MeshStandardMaterial({ color: '#141519', roughness: 0.96 }),
    );
    slatGroup.add(feltBack);
    for (let s = 0; s < 18; s += 1) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.048, 2.52, 0.03), slatMat);
      slat.position.set(-0.78 + s * 0.092, 0, 0.018);
      slat.castShadow = true;
      slat.receiveShadow = true;
      slatGroup.add(slat);
    }
    scene.add(slatGroup);

    // Deep Recessed Window Reveal + Solid Walnut Sill + Anodized Mullions
    const winFrameGroup = new THREE.Group();
    winFrameGroup.position.set(WIN_CENTER_X, 1.44, -1.39);
    const frameH = 2.18;
    const frameW = 1.94;
    const barThick = 0.055;
    const frameTopBar = new THREE.Mesh(new THREE.BoxGeometry(frameW, barThick, 0.26), darkMetalMat);
    frameTopBar.position.y = frameH / 2;
    const frameBotSill = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.1, 0.052, 0.34), deskMat);
    frameBotSill.position.y = -frameH / 2;
    frameBotSill.receiveShadow = true;
    const frameLBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, frameH, 0.26), darkMetalMat);
    frameLBar.position.x = -frameW / 2;
    const frameRBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, frameH, 0.26), darkMetalMat);
    frameRBar.position.x = frameW / 2;
    const mullionCenter = new THREE.Mesh(new THREE.BoxGeometry(0.034, frameH, 0.14), darkMetalMat);
    mullionCenter.position.x = 0;
    const transHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.025), aluminumMat);
    transHandle.position.set(0.028, -0.15, 0.075);
    winFrameGroup.add(frameTopBar, frameBotSill, frameLBar, frameRBar, mullionCenter, transHandle);

    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04),
      new THREE.MeshPhysicalMaterial({
        color: '#dceeff',
        transparent: true,
        opacity: 0.06,
        roughness: 0.04,
        metalness: 0.08,
        clearcoat: 1.0,
      }),
    );
    windowGlass.position.z = -0.02;
    winFrameGroup.add(windowGlass);
    scene.add(winFrameGroup);

    const windowRayMat = new THREE.MeshBasicMaterial({
      map: beamRayTex,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const windowRayCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.05, 2.2, 24, 1, true),
      windowRayMat,
    );
    windowRayCone.raycast = () => {};
    windowRayCone.position.set(1.52, 1.38, -0.92);
    windowRayCone.rotation.x = 0.85;
    windowRayCone.rotation.z = 0.26;
    scene.add(windowRayCone);

    // Subtle Desk Rear Ambient Line (toned down for crisp realism)
    const wallLedMat = new THREE.MeshBasicMaterial({ color: '#7a2514' });
    const wallLedBar = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.008, 0.012), wallLedMat);
    wallLedBar.position.set(0, 0.014, -1.24);
    scene.add(wallLedBar);

    // --- BEVELED AMERICAN WALNUT DESK & STITCHED FELT MAT ---
    const deskTopShape = makeRoundedRectShape(6.4, 2.55, 0.06);
    const deskTopGeo = new THREE.ExtrudeGeometry(deskTopShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    deskTopGeo.rotateX(Math.PI / 2);
    deskTopGeo.center();
    const deskTop = new THREE.Mesh(deskTopGeo, deskMat);
    deskTop.position.set(0, -0.059, 0.04);
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(6.32, 0.024, 2.48), darkMetalMat);
    deskTrim.position.set(0, -0.118, 0.04);
    scene.add(deskTrim);

    [-2.75, 2.75].forEach((lx) => {
      [-0.9, 0.9].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.085, 2.2, 0.085), darkMetalMat);
        leg.position.set(lx, -1.22, lz);
        scene.add(leg);
      });
    });

    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.012, 0.88),
      new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.96, metalness: 0.02 }),
    );
    matMesh.position.set(0, 0.006, 0.52);
    matMesh.receiveShadow = true;
    scene.add(matMesh);
    addContactShadow(0, 0.001, 0.52, 2.22, 0.94, 0.45);

    // --- FRAMED WALL ART POSTERS ---
    function createFramedPoster(tex, x, y) {
      const frameGroup = new THREE.Group();
      frameGroup.position.set(x, y, -1.31);
      const outer = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.1, 0.048), darkMetalMat);
      outer.castShadow = true;
      frameGroup.add(outer);

      const matBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 1.02),
        new THREE.MeshStandardMaterial({ color: '#17171b', roughness: 0.92 }),
      );
      matBoard.position.z = 0.025;
      frameGroup.add(matBoard);

      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 0.88),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }),
      );
      art.position.z = 0.027;
      frameGroup.add(art);

      const frameGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 1.02),
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.04,
          roughness: 0.08,
          clearcoat: 1.0,
        }),
      );
      frameGlass.position.z = 0.029;
      frameGroup.add(frameGlass);
      scene.add(frameGroup);
    }
    createFramedPoster(posterAiTex, -2.44, 1.24);
    createFramedPoster(posterRobotTex, 2.86, 1.32);

    // --- FLOATING WALNUT BOOKSHELF + REALISTIC HARDCOVER VOLUMES + CLOCK ON TOP ---
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-1.62, 1.98, -1.16);

    const shelfShape = makeRoundedRectShape(1.58, 0.34, 0.024);
    const shelfGeo = new THREE.ExtrudeGeometry(shelfShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    shelfGeo.rotateX(Math.PI / 2);
    shelfGeo.center();
    const shelfBoard = new THREE.Mesh(shelfGeo, deskMat);
    shelfBoard.castShadow = true;
    shelfBoard.receiveShadow = true;
    shelfGroup.add(shelfBoard);

    // Architectural steel L-brackets with brass bolt caps underneath shelf
    [-0.58, 0.58].forEach((bx) => {
      const bracketArm = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 0.25), darkMetalMat);
      bracketArm.position.set(bx, -0.038, -0.03);
      const bracketWall = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.13, 0.022), darkMetalMat);
      bracketWall.position.set(bx, -0.09, -0.145);
      const brassPin = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.014, 12), brassMat);
      brassPin.position.set(bx, -0.045, 0.04);
      shelfGroup.add(bracketArm, bracketWall, brassPin);
    });

    const pageMat = new THREE.MeshStandardMaterial({
      map: bookPagesTex,
      roughness: 0.92,
      metalness: 0.01,
    });

    const interactiveBookNodes = new Map();
    let bookX = -0.66;
    SHELF_BOOKS.forEach((bk) => {
      const book = new THREE.Group();
      const spineTex = createBookSpineTexture(bk);
      texturesToDispose.push(spineTex);

      const coverMat = new THREE.MeshStandardMaterial({
        color: bk.coverColor,
        roughness: 0.72,
        metalness: 0.03,
      });
      const spineMat = new THREE.MeshStandardMaterial({
        map: spineTex,
        roughness: 0.65,
        metalness: 0.04,
      });

      const coverThick = 0.0045;
      const innerW = bk.width - coverThick * 2;

      // Left & right rigid clothbound covers extending 4mm past page block
      const coverLeft = new THREE.Mesh(
        new THREE.BoxGeometry(coverThick, bk.height, bk.depth),
        coverMat,
      );
      coverLeft.position.x = -bk.width / 2 + coverThick / 2;
      coverLeft.castShadow = true;

      const coverRight = new THREE.Mesh(
        new THREE.BoxGeometry(coverThick, bk.height, bk.depth),
        coverMat,
      );
      coverRight.position.x = bk.width / 2 - coverThick / 2;
      coverRight.castShadow = true;

      // Front visible book spine face (rounded strip)
      const spineFront = new THREE.Mesh(
        new THREE.CylinderGeometry(bk.width / 2, bk.width / 2, bk.height, 14, 1, false, -Math.PI / 2, Math.PI),
        spineMat,
      );
      spineFront.position.z = bk.depth / 2 - 0.004;
      spineFront.castShadow = true;

      // Recessed textured paper page block (slightly inset from covers)
      const pages = new THREE.Mesh(
        new THREE.BoxGeometry(innerW, bk.height - 0.014, bk.depth - 0.012),
        pageMat,
      );
      pages.position.set(0, 0, -0.004);

      book.add(coverLeft, coverRight, spineFront, pages);

      // Interactive Python book gets a subtle warm gold ribbon tab peeking out the top
      if (bk.interactive) {
        const bookmarkTab = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, 0.026, 0.004),
          new THREE.MeshStandardMaterial({ color: bk.foilColor, roughness: 0.45 }),
        );
        bookmarkTab.position.set(0, bk.height / 2 + 0.008, bk.depth * 0.25);
        book.add(bookmarkTab);
      }

      const baseZ = 0.03;
      book.position.set(bookX + bk.width / 2, 0.026 + bk.height / 2, baseZ);
      if (bk.tilt) {
        book.rotation.z = bk.tilt;
        book.position.x += 0.035;
      }

      if (bk.interactive) {
        tagInteractive(book, `book:${bk.id}`);
        interactiveBookNodes.set(`book:${bk.id}`, {
          group: book,
          baseZ,
          currentZ: baseZ,
        });
      }

      shelfGroup.add(book);
      bookX += bk.width + 0.011;
    });

    // Brushed Brass L-Bookend + subtle studio ornament next to books
    const bookendBase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.14), brassMat);
    bookendBase.position.set(-0.24, 0.029, 0.02);
    const bookendWall = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.15, 0.13), brassMat);
    bookendWall.position.set(-0.275, 0.102, 0.02);
    shelfGroup.add(bookendBase, bookendWall);

    const shelfAccent = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.082, 0.082), brassMat);
    shelfAccent.position.set(-0.08, 0.068, 0.02);
    shelfAccent.rotation.y = 0.42;
    shelfAccent.castShadow = true;
    shelfGroup.add(shelfAccent);

    const shelfClock = new THREE.Group();
    shelfClock.position.set(0.36, 0.225, 0.03);
    [-0.08, 0.08].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.05, 12), brassMat);
      foot.position.set(fx, -0.175, 0);
      foot.rotation.z = fx < 0 ? -0.22 : 0.22;
      shelfClock.add(foot);
    });

    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.056, 40), darkMetalMat);
    clockBody.rotation.x = Math.PI / 2;
    clockBody.castShadow = true;
    shelfClock.add(clockBody);

    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.01, 14, 48), brassMat);
    clockRim.position.z = 0.028;
    shelfClock.add(clockRim);

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.164, 48),
      new THREE.MeshStandardMaterial({ map: clockDialTex, roughness: 0.42 }),
    );
    clockFace.position.z = 0.029;
    shelfClock.add(clockFace);

    const clockHourHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.076, 0.004),
      new THREE.MeshBasicMaterial({ color: '#f4f4f2' }),
    );
    clockHourHand.geometry.translate(0, 0.031, 0);
    clockHourHand.position.z = 0.033;
    shelfClock.add(clockHourHand);

    const clockMinHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.112, 0.004),
      new THREE.MeshBasicMaterial({ color: '#f4f4f2' }),
    );
    clockMinHand.geometry.translate(0, 0.049, 0);
    clockMinHand.position.z = 0.035;
    shelfClock.add(clockMinHand);

    const clockSecHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.0035, 0.122, 0.003),
      new THREE.MeshBasicMaterial({ color: '#e54322' }),
    );
    clockSecHand.geometry.translate(0, 0.052, 0);
    clockSecHand.position.z = 0.037;
    shelfClock.add(clockSecHand);

    const clockPin = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 12), brassMat);
    clockPin.position.z = 0.039;
    shelfClock.add(clockPin);

    const clockGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.164, 40),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.06,
        roughness: 0.04,
        clearcoat: 1.0,
      }),
    );
    clockGlass.position.z = 0.041;
    shelfClock.add(clockGlass);

    shelfGroup.add(shelfClock);
    scene.add(shelfGroup);

    // --- 1. STUDIO PRO DISPLAY (TAPERED BEVELED STAND + LAMINATED GLASS) ---
    const computerGroup = new THREE.Group();

    const baseShape = makeRoundedRectShape(0.64, 0.4, 0.04);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    baseGeo.rotateX(Math.PI / 2);
    baseGeo.center();
    const standBase = new THREE.Mesh(baseGeo, aluminumMat);
    standBase.position.set(0, 0.011, -0.52);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    computerGroup.add(standBase);
    addContactShadow(0, 0.0015, -0.52, 0.72, 0.48, 0.65);

    // Tapered extruded stand neck with machined cable pass-through
    const neckShape = makeRoundedRectShape(0.2, 0.78, 0.035);
    const holePath = makeRoundedRectShape(0.075, 0.14, 0.035, 0, -0.18);
    neckShape.holes.push(holePath);
    const neckGeo = new THREE.ExtrudeGeometry(neckShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    neckGeo.center();
    const standNeck = new THREE.Mesh(neckGeo, aluminumMat);
    standNeck.position.set(0, 0.42, -0.52);
    standNeck.rotation.x = -0.14;
    standNeck.castShadow = true;
    computerGroup.add(standNeck);

    const monitorBody = new THREE.Group();
    monitorBody.position.set(0, 1.14, -0.36);

    const chassisShape = makeRoundedRectShape(2.44, 1.4, 0.055);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 4,
    });
    chassisGeo.center();
    const chassis = new THREE.Mesh(chassisGeo, aluminumMat);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    monitorBody.add(chassis);

    const bezelShape = makeRoundedRectShape(2.38, 1.34, 0.045);
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.01,
      bevelEnabled: false,
    });
    bezelGeo.center();
    const bezel = new THREE.Mesh(bezelGeo, matteBlackMat);
    bezel.position.z = 0.026;
    monitorBody.add(bezel);

    const screenMat = new THREE.MeshStandardMaterial({
      map: monitorSurface.texture,
      emissiveMap: monitorSurface.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.72,
      roughness: 0.14,
      metalness: 0.05,
    });
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.29, 1.28), screenMat);
    screenPlane.position.z = 0.033;
    monitorBody.add(screenPlane);

    const screenGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.32, 1.31),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.045,
        roughness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
    );
    screenGlass.position.z = 0.035;
    monitorBody.add(screenGlass);

    const monitorHoverRimMat = new THREE.MeshBasicMaterial({
      color: '#ff6e48',
      transparent: true,
      opacity: 0,
    });
    const monitorHoverRim = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.46), monitorHoverRimMat);
    monitorHoverRim.position.z = -0.031;
    monitorBody.add(monitorHoverRim);

    const camDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.011, 16),
      new THREE.MeshBasicMaterial({ color: '#2b2d36' }),
    );
    camDot.position.set(0, 0.658, 0.034);
    monitorBody.add(camDot);

    const monitorLedMat = new THREE.MeshBasicMaterial({ color: '#e54322' });
    const monitorLed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.007, 0.01), monitorLedMat);
    monitorLed.position.set(0, -0.658, 0.034);
    monitorBody.add(monitorLed);

    computerGroup.add(monitorBody);
    tagInteractive(computerGroup, 'computer');
    scene.add(computerGroup);

    // --- 2. COMPACT DESK SOUNDBAR UNDER MONITOR ---
    const speakerBarGroup = new THREE.Group();
    speakerBarGroup.position.set(0, 0.04, -0.17);
    const barShape = makeRoundedRectShape(0.86, 0.06, 0.016);
    const barGeo = new THREE.ExtrudeGeometry(barShape, {
      depth: 0.088,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    barGeo.center();
    const barBody = new THREE.Mesh(barGeo, darkMetalMat);
    barBody.castShadow = true;
    barBody.receiveShadow = true;
    speakerBarGroup.add(barBody);
    addContactShadow(0, 0.0015, -0.17, 0.92, 0.14, 0.58);

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.044, 0.01),
      new THREE.MeshStandardMaterial({ color: '#101115', roughness: 0.92 }),
    );
    grille.position.z = 0.046;
    speakerBarGroup.add(grille);

    const volKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.018, 20), aluminumMat);
    volKnob.rotation.x = Math.PI / 2;
    volKnob.position.set(0.39, 0, 0.05);
    speakerBarGroup.add(volKnob);

    tagInteractive(speakerBarGroup, 'speakerbar');
    scene.add(speakerBarGroup);

    // --- 3. MAC STUDIO WORKSTATION ---
    const workstationGroup = new THREE.Group();
    workstationGroup.position.set(1.36, 0, -0.46);
    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 32), matteBlackMat);
    towerBase.position.y = 0.01;
    workstationGroup.add(towerBase);

    const macShape = makeRoundedRectShape(0.46, 0.46, 0.068);
    const macGeo = new THREE.ExtrudeGeometry(macShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    macGeo.rotateX(Math.PI / 2);
    macGeo.center();
    const towerBody = new THREE.Mesh(macGeo, aluminumMat);
    towerBody.position.y = 0.132;
    towerBody.castShadow = true;
    towerBody.receiveShadow = true;
    workstationGroup.add(towerBody);
    addContactShadow(1.36, 0.0015, -0.46, 0.56, 0.56, 0.68);

    const sdSlot = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.009, 0.01), matteBlackMat);
    sdSlot.position.set(-0.1, 0.086, 0.242);
    const usbc1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.009, 0.01), matteBlackMat);
    usbc1.position.set(0.02, 0.086, 0.242);
    const usbc2 = usbc1.clone();
    usbc2.position.x = 0.07;
    workstationGroup.add(sdSlot, usbc1, usbc2);

    const towerLedMat = new THREE.MeshBasicMaterial({ color: '#ff6e48' });
    const towerLed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 12), towerLedMat);
    towerLed.position.set(0.16, 0.086, 0.242);
    workstationGroup.add(towerLed);

    tagInteractive(workstationGroup, 'workstation');
    scene.add(workstationGroup);

    // --- 4. FOCUS STREAM DECK / SUMMARY MACRO CONTROLLER ---
    const deckGroup = new THREE.Group();
    deckGroup.position.set(-0.98, 0.014, -0.14);
    deckGroup.rotation.y = 0.16;

    const deckStand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.052, 0.18), darkMetalMat);
    deckStand.position.y = 0.026;
    deckStand.castShadow = true;
    deckGroup.add(deckStand);
    addContactShadow(-0.98, 0.0015, -0.14, 0.34, 0.24, 0.6);

    const deckFace = new THREE.Group();
    deckFace.position.set(0, 0.068, 0.01);
    deckFace.rotation.x = 0.58;
    const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.024), matteBlackMat);
    deckFace.add(deckPlate);

    const deckKeyMaterials = [];
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const kMat = new THREE.MeshStandardMaterial({
          color: r === 0 && c === 0 ? '#e54322' : '#262934',
          emissive: r === 0 && c === 0 ? '#e54322' : '#ff6e48',
          emissiveIntensity: r === 0 && c === 0 ? 0.85 : 0.24,
          roughness: 0.2,
        });
        deckKeyMaterials.push(kMat);
        const keyBtn = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.012), kMat);
        keyBtn.position.set(-0.072 + c * 0.072, 0.028 - r * 0.062, 0.016);
        deckFace.add(keyBtn);
      }
    }
    deckGroup.add(deckFace);
    tagInteractive(deckGroup, 'streamdeck');
    scene.add(deckGroup);

    // --- 5. SCULPTED 75% MECHANICAL KEYBOARD + ROTARY KNOB + COILED AVIATOR CABLE ---
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.14, 0.028, 0.48);
    kbGroup.rotation.x = 0.065;

    const kbCaseShape = makeRoundedRectShape(1.22, 0.44, 0.028);
    const kbCaseGeo = new THREE.ExtrudeGeometry(kbCaseShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    kbCaseGeo.rotateX(Math.PI / 2);
    kbCaseGeo.center();
    const kbCase = new THREE.Mesh(kbCaseGeo, darkMetalMat);
    kbCase.castShadow = true;
    kbCase.receiveShadow = true;
    kbGroup.add(kbCase);
    addContactShadow(-0.14, 0.0125, 0.49, 1.28, 0.49, 0.65);

    const kbUnderglowMat = new THREE.MeshBasicMaterial({
      color: '#e54322',
      transparent: true,
      opacity: 0.62,
    });
    const kbUnderglow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.009, 0.42), kbUnderglowMat);
    kbUnderglow.position.y = -0.015;
    kbGroup.add(kbUnderglow);

    // Knurled Aluminum Rotary Encoder Knob on Top-Right of Keyboard
    const kbKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 24), aluminumMat);
    kbKnob.position.set(0.535, 0.026, -0.155);
    kbKnob.castShadow = true;
    kbGroup.add(kbKnob);

    const keyNormalMat = new THREE.MeshStandardMaterial({ color: '#2b2d34', roughness: 0.52 });
    const keyModMat = new THREE.MeshStandardMaterial({ color: '#1a1b20', roughness: 0.55 });
    const keyAccentMat = new THREE.MeshStandardMaterial({ color: '#e54322', roughness: 0.42 });
    const keyMeshes = [];

    // Tapered Cherry/OEM keycap geometry (4-sided frustum rotated 45 deg)
    const unitCapGeo = new THREE.CylinderGeometry(0.022, 0.03, 0.022, 4);
    unitCapGeo.rotateY(Math.PI / 4);

    const rows = [
      { count: 13, z: -0.155, endPad: 0.08 },
      { count: 14, z: -0.08 },
      { count: 13, z: -0.005 },
      { count: 13, z: 0.07 },
      { count: 9, z: 0.145, hasSpace: true },
    ];

    rows.forEach((row, rIdx) => {
      const usableW = 1.12 - (row.endPad || 0);
      const step = usableW / row.count;
      const offsetX = row.endPad ? -row.endPad / 2 : 0;
      for (let c = 0; c < row.count; c += 1) {
        const isSpace = row.hasSpace && c === 4;
        const kw = isSpace ? step * 3.1 : step * 0.86;
        let x = offsetX - usableW / 2 + step * (c + 0.5);
        if (row.hasSpace && c > 4) x += step * 0.9;
        if (row.hasSpace && c < 4) x -= step * 0.9;
        if (isSpace) x = 0;

        const isAccent = (rIdx === 0 && c === 0) || (rIdx === 2 && c === row.count - 1);
        const isMod = c === 0 || c === row.count - 1 || rIdx === 4;
        const cap = new THREE.Mesh(
          unitCapGeo,
          isAccent ? keyAccentMat : isMod ? keyModMat : keyNormalMat,
        );
        cap.scale.set(Math.min(kw, 0.34) / 0.044, 1, 1.2);
        cap.position.set(x, 0.025, row.z);
        cap.castShadow = true;
        cap.userData.baseY = 0.025;
        kbGroup.add(cap);
        keyMeshes.push(cap);
      }
    });

    const coilPts = [];
    for (let i = 0; i <= 140; i += 1) {
      const t = i / 140;
      const cx = -0.34 + t * 0.28;
      const angle = t * Math.PI * 2 * 14;
      coilPts.push(new THREE.Vector3(cx, 0.012 + Math.sin(angle) * 0.012, -0.26 + Math.cos(angle) * 0.012));
    }
    const coilMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 160, 0.0055, 6, false),
      matteBlackMat,
    );
    kbGroup.add(coilMesh);

    const aviator = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.065, 16), aluminumMat);
    aviator.rotation.z = Math.PI / 2;
    aviator.position.set(-0.02, 0.012, -0.26);
    kbGroup.add(aviator);

    const leadWire = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.01, 0.012, -0.26),
          new THREE.Vector3(0.06, 0.012, -0.45),
          new THREE.Vector3(0.02, 0.012, -0.68),
        ]),
        16,
        0.0055,
        6,
        false,
      ),
      matteBlackMat,
    );
    kbGroup.add(leadWire);

    tagInteractive(kbGroup, 'keyboard');
    scene.add(kbGroup);

    // --- 6. SCULPTED ERGONOMIC WIRELESS MOUSE ---
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.72, 0.012, 0.5);
    const mouseShellMat = new THREE.MeshStandardMaterial({ color: '#1e2026', roughness: 0.38, metalness: 0.2 });

    const mouseGeo = new THREE.SphereGeometry(0.102, 28, 20);
    const mPos = mouseGeo.attributes.position;
    for (let i = 0; i < mPos.count; i += 1) {
      const mx = mPos.getX(i);
      const my = mPos.getY(i);
      const mz = mPos.getZ(i);
      // Flatten underside & sculpt ergonomic forward taper + slight palm hump
      const flatY = my < 0 ? my * 0.14 : my * (0.52 + (mz > 0 ? 0.14 : -0.06));
      const wingX = mx < -0.04 ? mx * 1.15 : mx * 0.86;
      mPos.setXYZ(i, wingX, flatY, mz * 1.38);
    }
    mouseGeo.computeVertexNormals();
    const mouseBody = new THREE.Mesh(mouseGeo, mouseShellMat);
    mouseBody.position.y = 0.016;
    mouseBody.castShadow = true;
    mouseGroup.add(mouseBody);

    const scrollWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.015, 20), aluminumMat);
    scrollWheel.rotation.z = Math.PI / 2;
    scrollWheel.position.set(0, 0.056, -0.058);
    mouseGroup.add(scrollWheel);
    addContactShadow(0.72, 0.0125, 0.5, 0.22, 0.3, 0.65);
    scene.add(mouseGroup);

    // --- 7. ARTICULATED PANTOGRAPH ARCHITECT TASK LAMP ---
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-1.68, 0.012, -0.34);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.024, 32), darkMetalMat);
    lampBase.position.y = 0.012;
    lampBase.castShadow = true;
    lampGroup.add(lampBase);
    addContactShadow(-1.68, 0.0015, -0.34, 0.44, 0.44, 0.65);

    // Twin parallel lower pantograph rods
    [-0.016, 0.016].forEach((oz) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.88, 12), darkMetalMat);
      rod.position.set(0.02, 0.44, 0.03 + oz);
      rod.rotation.z = -0.1;
      rod.castShadow = true;
      lampGroup.add(rod);
    });

    const pivotJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.056, 16), brassMat);
    pivotJoint.rotation.x = Math.PI / 2;
    pivotJoint.position.set(0.06, 0.87, 0.03);
    lampGroup.add(pivotJoint);

    const armUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.56, 16), darkMetalMat);
    armUpper.position.set(0.24, 1.14, 0.14);
    armUpper.rotation.z = -0.72;
    armUpper.rotation.y = -0.22;
    armUpper.castShadow = true;
    lampGroup.add(armUpper);

    const shadeHead = new THREE.Group();
    shadeHead.position.set(0.38, 1.38, 0.22);
    shadeHead.rotation.z = -0.48;
    shadeHead.rotation.x = 0.16;

    const shadeCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.165, 0.22, 32, 1, false),
      darkMetalMat,
    );
    shadeCone.castShadow = true;
    shadeHead.add(shadeCone);

    const shadeKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 16), brassMat);
    shadeKnob.position.y = 0.12;
    shadeHead.add(shadeKnob);

    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffdfaa' });
    const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), bulbMat);
    bulbMesh.position.y = -0.072;
    shadeHead.add(bulbMesh);

    const lightBeamMat = new THREE.MeshBasicMaterial({
      map: coneTex,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const lightBeamCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.72, 1.48, 28, 1, true),
      lightBeamMat,
    );
    lightBeamCone.position.y = -0.82;
    lightBeamCone.userData.noRaycast = true;
    lightBeamCone.raycast = () => {};
    shadeHead.add(lightBeamCone);

    lampGroup.add(shadeHead);
    tagInteractive(lampGroup, 'lamp');
    scene.add(lampGroup);

    // --- 8. ESP32 LINE-FOLLOWING ROBOT PROTOTYPE ("BOT-06") ---
    const robotAreaGroup = new THREE.Group();
    robotAreaGroup.position.set(-1.58, 0.007, 0.54);

    const robotPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.012, 0.64),
      new THREE.MeshStandardMaterial({ map: robotPadTex, roughness: 0.85 }),
    );
    robotPad.receiveShadow = true;
    robotAreaGroup.add(robotPad);
    addContactShadow(-1.58, 0.001, 0.54, 0.8, 0.68, 0.45);

    const robotCar = new THREE.Group();
    const chassisMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.016, 0.2),
      new THREE.MeshStandardMaterial({ map: carbonTex, roughness: 0.34, metalness: 0.34 }),
    );
    chassisMesh.position.y = 0.036;
    chassisMesh.castShadow = true;
    robotCar.add(chassisMesh);

    const espBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.016, 0.1),
      new THREE.MeshStandardMaterial({ color: '#1b3b6f', roughness: 0.38, metalness: 0.3 }),
    );
    espBoard.position.set(0, 0.052, -0.01);
    robotCar.add(espBoard);

    const espShield = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.01, 0.042), aluminumMat);
    espShield.position.set(0, 0.064, -0.03);
    robotCar.add(espShield);

    const wheelGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.02, 24);
    wheelGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.86 });
    const hubMat = new THREE.MeshStandardMaterial({ color: '#e54322', roughness: 0.35, metalness: 0.45 });
    const leftWheel = new THREE.Mesh(wheelGeo, tireMat);
    leftWheel.position.set(-0.082, 0.033, -0.02);
    const leftHub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 16), hubMat);
    leftHub.rotation.z = Math.PI / 2;
    leftWheel.add(leftHub);
    robotCar.add(leftWheel);

    const rightWheel = leftWheel.clone();
    rightWheel.position.x = 0.082;
    robotCar.add(rightWheel);

    const irBar = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.012, 0.026), darkMetalMat);
    irBar.position.set(0, 0.024, 0.112);
    robotCar.add(irBar);

    const irLeds = [];
    for (let i = 0; i < 8; i += 1) {
      const ledMat = new THREE.MeshBasicMaterial({ color: '#ff3b1f' });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.008, 0.009), ledMat);
      led.position.set(-0.056 + i * 0.016, 0.031, 0.114);
      robotCar.add(led);
      irLeds.push(ledMat);
    }

    robotAreaGroup.add(robotCar);
    tagInteractive(robotAreaGroup, 'robot');
    scene.add(robotAreaGroup);

    // --- 9. REALISTIC EARTH GLOBE (NASA TEXTURES + CLOUDS + POLAR PINS + BENGALURU PIN) ---
    const globeGroup = new THREE.Group();
    globeGroup.position.set(1.62, 0.012, 0.08);

    const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.034, 36), darkMetalMat);
    globeBase.position.y = 0.017;
    globeBase.castShadow = true;
    globeGroup.add(globeBase);
    addContactShadow(1.62, 0.0015, 0.08, 0.44, 0.44, 0.65);

    const globeBrassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.022, 24), brassMat);
    globeBrassCollar.position.y = 0.042;
    globeGroup.add(globeBrassCollar);

    const globeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.1, 16), brassMat);
    globeStem.position.y = 0.086;
    globeGroup.add(globeStem);

    const globeTilt = new THREE.Group();
    globeTilt.position.y = 0.34;
    globeTilt.rotation.z = 0.41;

    const meridianRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.246, 0.01, 14, 56, Math.PI * 1.18),
      brassMat,
    );
    meridianRing.rotation.z = -Math.PI * 0.59;
    globeTilt.add(meridianRing);

    // Polar brass axis caps holding Earth sphere inside the C-meridian
    [-0.23, 0.23].forEach((py) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.035, 12), brassMat);
      cap.position.y = py;
      globeTilt.add(cap);
    });

    const globeRadius = 0.215;
    const globeSphere = new THREE.Mesh(
      new THREE.SphereGeometry(globeRadius, 52, 38),
      new THREE.MeshPhongMaterial({
        map: earthAlbedoTex,
        specularMap: earthSpecTex,
        specular: new THREE.Color('#6a8db3'),
        shininess: 24,
      }),
    );
    globeSphere.castShadow = true;

    const blrPos = latLonToSphereVec(12.97, 77.59, globeRadius + 0.004);
    const blrPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ff5a36' }),
    );
    blrPin.position.copy(blrPos);
    globeSphere.add(blrPin);

    globeSphere.rotation.y = -Math.atan2(blrPos.x, blrPos.z);

    const cloudSphere = new THREE.Mesh(
      new THREE.SphereGeometry(globeRadius + 0.0035, 42, 32),
      new THREE.MeshLambertMaterial({
        map: earthCloudsTex,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
    );
    globeSphere.add(cloudSphere);

    globeTilt.add(globeSphere);
    globeGroup.add(globeTilt);
    tagInteractive(globeGroup, 'globe');
    scene.add(globeGroup);

    // --- 10. STUDIO WIRELESS HEADPHONES WITH LEATHERETTE EAR CUSHIONS ---
    const hpGroup = new THREE.Group();
    hpGroup.position.set(2.22, 0.012, -0.36);
    hpGroup.rotation.y = -0.38;

    const hpStandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.022, 32), darkMetalMat);
    hpStandBase.position.y = 0.011;
    hpStandBase.castShadow = true;
    hpGroup.add(hpStandBase);
    addContactShadow(2.22, 0.0015, -0.36, 0.36, 0.36, 0.62);

    const hpStandPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.56, 16), aluminumMat);
    hpStandPost.position.y = 0.29;
    hpStandPost.castShadow = true;
    hpGroup.add(hpStandPost);

    // Curved saddle resting under headband
    const hpStandTop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.075), darkMetalMat);
    hpStandTop.position.y = 0.57;
    hpGroup.add(hpStandTop);

    const hpHeadband = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.018, 14, 36, Math.PI),
      matteBlackMat,
    );
    hpHeadband.position.y = 0.45;
    hpGroup.add(hpHeadband);

    const hpCushionMat = new THREE.MeshStandardMaterial({ color: '#17181c', roughness: 0.72 });
    const hpRingMat = new THREE.MeshBasicMaterial({ color: '#e54322' });
    [-0.145, 0.145].forEach((ex) => {
      const sign = ex < 0 ? -1 : 1;
      // Metallic yoke slider
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.08, 0.014), aluminumMat);
      yoke.position.set(ex, 0.42, 0);
      hpGroup.add(yoke);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.044, 28), darkMetalMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(ex + sign * 0.01, 0.37, 0);
      cup.castShadow = true;
      hpGroup.add(cup);

      // Plush leatherette ear pad facing inward
      const earPad = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.018, 14, 28), hpCushionMat);
      earPad.rotation.y = Math.PI / 2;
      earPad.position.set(ex - sign * 0.016, 0.37, 0);
      hpGroup.add(earPad);

      const accentRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.0045, 8, 28), hpRingMat);
      accentRing.rotation.y = Math.PI / 2;
      accentRing.position.set(ex + sign * 0.033, 0.37, 0);
      hpGroup.add(accentRing);
    });

    tagInteractive(hpGroup, 'headphones');
    scene.add(hpGroup);

    // --- 11. GLAZED LATHE CERAMIC MUG + LATTE CREMA + STEAM ---
    const mugGroup = new THREE.Group();
    mugGroup.position.set(1.18, 0.012, 0.68);

    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.14, 0.01, 28),
      new THREE.MeshStandardMaterial({ color: '#3b2418', roughness: 0.78 }),
    );
    coaster.position.y = 0.005;
    mugGroup.add(coaster);
    addContactShadow(1.18, 0.0015, 0.68, 0.34, 0.34, 0.62);

    const mugProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.076, 0.0),
      new THREE.Vector2(0.088, 0.03),
      new THREE.Vector2(0.094, 0.19),
      new THREE.Vector2(0.092, 0.215),
      new THREE.Vector2(0.084, 0.215),
      new THREE.Vector2(0.082, 0.19),
      new THREE.Vector2(0.074, 0.02),
      new THREE.Vector2(0.0, 0.02),
    ];
    const mugCup = new THREE.Mesh(
      new THREE.LatheGeometry(mugProfile, 36),
      new THREE.MeshPhysicalMaterial({
        color: '#1b1d22',
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
    );
    mugCup.position.y = 0.01;
    mugCup.castShadow = true;
    mugGroup.add(mugCup);

    const mugRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.089, 0.0045, 10, 32),
      new THREE.MeshStandardMaterial({ color: '#e54322', roughness: 0.2 }),
    );
    mugRim.rotation.x = Math.PI / 2;
    mugRim.position.y = 0.224;
    mugGroup.add(mugRim);

    const coffeeSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.083, 28),
      new THREE.MeshStandardMaterial({ map: cremaTex, roughness: 0.22, metalness: 0.04 }),
    );
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = 0.205;
    mugGroup.add(coffeeSurface);

    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.012, 12, 24, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: '#1b1d22', roughness: 0.2, clearcoat: 0.8 }),
    );
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.088, 0.12, 0);
    mugGroup.add(mugHandle);

    const STEAM_COUNT = 26;
    const steamPositions = new Float32Array(STEAM_COUNT * 3);
    const steamPhase = new Float32Array(STEAM_COUNT);
    for (let i = 0; i < STEAM_COUNT; i += 1) {
      steamPhase[i] = i / STEAM_COUNT;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
    const steamMat = new THREE.PointsMaterial({
      map: particleTex,
      size: 0.095,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      color: '#ffffff',
    });
    const steamPoints = new THREE.Points(steamGeo, steamMat);
    steamPoints.position.y = 0.23;
    mugGroup.add(steamPoints);

    tagInteractive(mugGroup, 'mug');
    scene.add(mugGroup);

    // --- 12. ARCHED OPEN NOTEBOOK + RIBBON BOOKMARK + TWO-TONE STYLUS PEN ---
    const nbGroup = new THREE.Group();
    nbGroup.position.set(1.78, 0.015, 0.66);
    nbGroup.rotation.y = -0.18;

    const nbCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.014, 0.44),
      new THREE.MeshStandardMaterial({ color: '#191b20', roughness: 0.65 }),
    );
    nbCover.castShadow = true;
    nbGroup.add(nbCover);
    addContactShadow(1.78, 0.0015, 0.66, 0.68, 0.52, 0.58);

    // Solid cream page-block edge thickness underneath open curved spread
    const nbBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.014, 0.4),
      new THREE.MeshStandardMaterial({ color: '#e3dcd0', roughness: 0.9 }),
    );
    nbBlock.position.y = 0.008;
    nbGroup.add(nbBlock);

    const pagesGeo = new THREE.PlaneGeometry(0.56, 0.4, 24, 4);
    pagesGeo.rotateX(-Math.PI / 2);
    const pAttr = pagesGeo.attributes.position;
    for (let i = 0; i < pAttr.count; i += 1) {
      const px = pAttr.getX(i);
      const normX = Math.abs(px) / 0.28;
      const arch = Math.sin(normX * Math.PI) * 0.015;
      pAttr.setY(i, arch);
    }
    pagesGeo.computeVertexNormals();
    const nbPages = new THREE.Mesh(
      pagesGeo,
      new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.85 }),
    );
    nbPages.position.y = 0.016;
    nbGroup.add(nbPages);

    // Crimson ribbon bookmark draping off bottom edge
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.003, 0.14),
      new THREE.MeshStandardMaterial({ color: '#c43118', roughness: 0.8 }),
    );
    ribbon.position.set(0.006, 0.012, 0.22);
    ribbon.rotation.y = 0.12;
    nbGroup.add(ribbon);

    // Machined aluminum pen + tapered brass tip + clip
    const penGroup = new THREE.Group();
    penGroup.position.set(0.08, 0.032, 0.13);
    penGroup.rotation.y = 0.35;
    const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 16), aluminumMat);
    penBarrel.rotation.z = Math.PI / 2;
    penBarrel.castShadow = true;
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.038, 16), brassMat);
    penTip.rotation.z = -Math.PI / 2;
    penTip.position.x = 0.168;
    const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.004, 0.005), brassMat);
    penClip.position.set(-0.08, 0.01, 0);
    penGroup.add(penBarrel, penTip, penClip);
    nbGroup.add(penGroup);

    tagInteractive(nbGroup, 'notebook');
    scene.add(nbGroup);

    // --- 13. LUSH POTTED MONSTERA DELICIOSA IN FLUTED STONE PLANTER ---
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-2.06, 0.012, -0.6);

    // Turned walnut saucer base
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.148, 0.018, 32), deskMat);
    saucer.position.y = 0.009;
    saucer.receiveShadow = true;
    plantGroup.add(saucer);

    const potProfile = [
      new THREE.Vector2(0.0, 0.018),
      new THREE.Vector2(0.132, 0.018),
      new THREE.Vector2(0.172, 0.27),
      new THREE.Vector2(0.178, 0.31),
      new THREE.Vector2(0.162, 0.31),
      new THREE.Vector2(0.154, 0.28),
      new THREE.Vector2(0.0, 0.28),
    ];
    const potMesh = new THREE.Mesh(
      new THREE.LatheGeometry(potProfile, 36),
      new THREE.MeshStandardMaterial({ color: '#c4beb2', roughness: 0.78, metalness: 0.02 }),
    );
    potMesh.castShadow = true;
    potMesh.receiveShadow = true;
    plantGroup.add(potMesh);
    addContactShadow(-2.06, 0.0015, -0.6, 0.44, 0.44, 0.65);

    const soilMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.154, 24),
      new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96 }),
    );
    soilMesh.rotation.x = -Math.PI / 2;
    soilMesh.position.y = 0.295;
    plantGroup.add(soilMesh);

    // Smooth dark river pebbles on soil
    const pebbleMat = new THREE.MeshStandardMaterial({ color: '#3b3936', roughness: 0.65 });
    for (let p = 0; p < 7; p += 1) {
      const ang = (p / 7) * Math.PI * 2 + 0.4;
      const dist = 0.055 + (p % 2) * 0.048;
      const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.016, 1), pebbleMat);
      pebble.scale.set(1.2, 0.65, 0.95);
      pebble.position.set(Math.cos(ang) * dist, 0.298, Math.sin(ang) * dist);
      plantGroup.add(pebble);
    }

    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex,
      roughness: 0.3,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#275938', roughness: 0.58 });

    const leafGroup = new THREE.Group();
    leafGroup.position.y = 0.29;
    const fronds = [
      { az: 0.2, reach: 0.22, height: 0.44, size: 0.24, tilt: 0.68 },
      { az: 1.15, reach: 0.25, height: 0.36, size: 0.22, tilt: 0.85 },
      { az: 2.15, reach: 0.19, height: 0.5, size: 0.25, tilt: 0.58 },
      { az: 3.1, reach: 0.24, height: 0.39, size: 0.23, tilt: 0.78 },
      { az: 4.1, reach: 0.21, height: 0.46, size: 0.24, tilt: 0.66 },
      { az: 5.05, reach: 0.26, height: 0.32, size: 0.21, tilt: 0.92 },
      { az: 5.8, reach: 0.14, height: 0.54, size: 0.2, tilt: 0.45 },
    ];

    fronds.forEach((f) => {
      const endX = Math.cos(f.az) * f.reach;
      const endZ = Math.sin(f.az) * f.reach;
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(endX * 0.08, 0, endZ * 0.08),
        new THREE.Vector3(endX * 0.42, f.height * 0.62, endZ * 0.42),
        new THREE.Vector3(endX, f.height, endZ),
      ]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.0065, 6, false), stemMat);
      stem.castShadow = true;
      leafGroup.add(stem);

      const leafHolder = new THREE.Group();
      leafHolder.position.set(endX, f.height, endZ);
      leafHolder.rotation.y = -f.az + Math.PI / 2;
      leafHolder.rotation.x = f.tilt;
      const leafMesh = new THREE.Mesh(
        createMonsteraLeafGeometry(f.size * 0.95, f.size * 1.12),
        leafMat,
      );
      leafMesh.castShadow = true;
      leafHolder.add(leafMesh);
      leafGroup.add(leafHolder);
    });

    plantGroup.add(leafGroup);
    tagInteractive(plantGroup, 'plant');
    scene.add(plantGroup);

    // --- AMBIENT SUNLIT DUST MOTES ---
    const MOTE_COUNT = 55;
    const motePositions = new Float32Array(MOTE_COUNT * 3);
    const moteSeeds = new Float32Array(MOTE_COUNT);
    for (let i = 0; i < MOTE_COUNT; i += 1) {
      motePositions[i * 3] = (Math.random() - 0.5) * 4.4;
      motePositions[i * 3 + 1] = 0.18 + Math.random() * 2.1;
      motePositions[i * 3 + 2] = -0.7 + Math.random() * 1.8;
      moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      map: particleTex,
      size: 0.034,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: '#ffdcb8',
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // --- POINTER, RAYCAST & REAL GLOBE CLICK-TO-SPIN + DRAG ---
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let draggingGlobe = false;
    let dragStartX = 0;
    let dragLastX = 0;
    let dragTotalMove = 0;
    let globeVelocityY = 0.0022;
    let robotTheta = 0;

    const domEl = renderer.domElement;

    const getIntersectId = (clientX, clientY) => {
      const rect = domEl.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (let i = 0; i < hits.length; i += 1) {
        const id = hits[i].object.userData?.interactId;
        if (id) return id;
      }
      return null;
    };

    const handlePointerMove = (e) => {
      if (stateRef.current.viewMode !== 'desk') return;
      if (!draggingGlobe && e.target !== domEl) return;
      const rect = domEl.getBoundingClientRect();
      camState.mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      camState.mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (draggingGlobe) {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragTotalMove += Math.abs(dx);
        globeVelocityY = dx * 0.016;
        globeSphere.rotation.y += globeVelocityY;
        return;
      }

      const id = getIntersectId(e.clientX, e.clientY);
      if (id !== camState.hoveredId) {
        camState.hoveredId = id;
        if (id && OBJECT_METADATA[id]) {
          domEl.style.cursor = id === 'globe' ? 'grab' : 'pointer';
          stateRef.current.onHoverObject?.({ id, ...OBJECT_METADATA[id] });
        } else {
          domEl.style.cursor = 'default';
          stateRef.current.onHoverObject?.(null);
        }
      }
    };

    const handlePointerDown = (e) => {
      if (stateRef.current.viewMode !== 'desk') return;
      if (e.target !== domEl) return;
      const id = getIntersectId(e.clientX, e.clientY);
      if (id === 'globe') {
        draggingGlobe = true;
        dragStartX = e.clientX;
        dragLastX = e.clientX;
        dragTotalMove = 0;
        domEl.style.cursor = 'grabbing';
      }
    };

    const handlePointerUp = (e) => {
      if (stateRef.current.viewMode !== 'desk') return;
      if (draggingGlobe) {
        draggingGlobe = false;
        const wasClick = dragTotalMove < 6 && Math.abs(e.clientX - dragStartX) < 6;
        domEl.style.cursor = camState.hoveredId === 'globe' ? 'grab' : 'default';
        if (wasClick) {
          globeVelocityY = Math.min(0.32, Math.max(0.18, Math.abs(globeVelocityY) + 0.22));
          soundEngine.playSoftPop();
          stateRef.current.onSelectObject?.('globe');
        }
        return;
      }

      if (e.target !== domEl) return;
      const id = getIntersectId(e.clientX, e.clientY);
      if (!id) return;

      if (id === 'keyboard') {
        const idx = Math.floor(Math.random() * keyPressBoost.length);
        keyPressBoost[idx] = 1;
        soundEngine.playKeyClick(idx);
      } else if (id === 'mug') {
        mugBurstBoost = 1;
        soundEngine.playSoftPop();
      } else if (id === 'plant') {
        plantRustle = 1;
        soundEngine.playSoftPop();
      }
      stateRef.current.onSelectObject?.(id);
    };

    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    const handlePhysicalKeyDown = (e) => {
      if (stateRef.current.viewMode !== 'desk') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') return;
      const codeNum = (e.key?.charCodeAt(0) || 65) % keyPressBoost.length;
      keyPressBoost[codeNum] = 1;
      soundEngine.playKeyClick(codeNum);
    };
    window.addEventListener('keydown', handlePhysicalKeyDown);

    const handleResize = () => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || container.clientWidth));
      const h = Math.max(1, Math.round(rect.height || container.clientHeight));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);
    requestAnimationFrame(handleResize);

    // --- ANIMATION LOOP ---
    const clock = new THREE.Clock();
    let rafId = 0;
    let lastDrawTime = -1;
    let lastTelemetryTime = -1;

    const skyState = {};
    const ledTargetColor = new THREE.Color('#e54322');
    const auroraSecTarget = new THREE.Color('#ff6e48');
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const s = stateRef.current;

      if (s.viewMode === 'portfolio' && camState.hoveredId !== null) {
        camState.hoveredId = null;
        domEl.style.cursor = 'default';
      }

      camState.targetZoom = s.viewMode === 'portfolio' ? 1 : 0;
      const zoomSpeed = camState.targetZoom > camState.zoomProgress ? 2.4 : 2.8;
      if (Math.abs(camState.targetZoom - camState.zoomProgress) > 0.001) {
        const dir = Math.sign(camState.targetZoom - camState.zoomProgress);
        camState.zoomProgress = THREE.MathUtils.clamp(
          camState.zoomProgress + dir * dt * zoomSpeed,
          0,
          1,
        );
      } else {
        camState.zoomProgress = camState.targetZoom;
      }

      if (camState.zoomProgress >= 0.999 && s.viewMode === 'portfolio') {
        return;
      }

      const activeHour =
        typeof s.skyHourOverride === 'number' ? s.skyHourOverride : getLiveDecimalHour();
      sampleDayNightState(activeHour, skyState);

      if (elapsed - lastTelemetryTime > 0.4) {
        lastTelemetryTime = elapsed;
        s.onSkyTelemetry?.({
          hour: activeHour,
          phase: skyState.phase,
          timeLabel: formatHourLabel(activeHour),
          isNight: skyState.isNight,
        });
      }

      skyMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uZenithColor.value.copy(skyState.zenith);
      skyMat.uniforms.uMidColor.value.copy(skyState.mid);
      skyMat.uniforms.uHorizonColor.value.copy(skyState.horizon);
      skyMat.uniforms.uSunPos.value.set(skyState.sunUvX, skyState.sunUvY);
      skyMat.uniforms.uSunAlpha.value = skyState.sunAlpha;
      skyMat.uniforms.uSunColor.value.copy(skyState.sunColor);
      skyMat.uniforms.uMoonPos.value.set(skyState.moonUvX, skyState.moonUvY);
      skyMat.uniforms.uMoonAlpha.value = skyState.moonAlpha;
      skyMat.uniforms.uCloudAlpha.value = skyState.cloudAlpha;
      skyMat.uniforms.uAuroraAlpha.value = skyState.auroraAlpha;
      auroraSecTarget.set(s.theme.auroraStops?.[3] || s.theme.accentBright);
      skyMat.uniforms.uAuroraSecondary.value.lerp(auroraSecTarget, dt * 4);

      // Update animated reflection bay water
      waterMat.uniforms.uTime.value = elapsed;
      waterMat.uniforms.uHorizonColor.value.copy(skyState.horizon);
      waterMat.uniforms.uMidColor.value.copy(skyState.mid);
      waterMat.uniforms.uSunPos.value.set(skyState.sunUvX, skyState.sunUvY);
      waterMat.uniforms.uSunAlpha.value = skyState.sunAlpha;
      waterMat.uniforms.uSunColor.value.copy(skyState.sunColor);
      waterMat.uniforms.uMoonPos.value.set(skyState.moonUvX, skyState.moonUvY);
      waterMat.uniforms.uMoonAlpha.value = skyState.moonAlpha;
      waterMat.uniforms.uAuroraAlpha.value = skyState.auroraAlpha;
      waterMat.uniforms.uCityAlpha.value = skyState.cityAlpha;

      // Asynchronous multi-magnitude stars & periodic shooting star meteor
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uOpacity.value = skyState.starAlpha * 0.94;
      if (skyState.starAlpha > 0.25) {
        if (meteorLife < 0) {
          meteorTimer -= dt;
          if (meteorTimer <= 0) {
            meteorLife = 0;
            meteorMesh.position.set(
              WIN_CENTER_X + 0.1 + Math.random() * 0.85,
              2.15 + Math.random() * 0.35,
              -3.65,
            );
            meteorMesh.rotation.z = -0.32 - Math.random() * 0.22;
            meteorTimer = 5.5 + Math.random() * 7.5;
          }
        } else {
          meteorLife += dt * 1.9;
          meteorMesh.position.x -= dt * 2.15;
          meteorMesh.position.y -= dt * 0.88;
          meteorMat.opacity = Math.sin(Math.min(1, meteorLife) * Math.PI) * skyState.starAlpha * 0.85;
          if (meteorLife >= 1) {
            meteorLife = -1;
            meteorMat.opacity = 0;
          }
        }
      } else {
        meteorMat.opacity = 0;
      }

      // Layered atmospheric mountain & foothill lighting
      farMtn.mat.uniforms.uBaseCol.value
        .copy(skyState.mid)
        .lerp(new THREE.Color('#090d18'), 0.62);
      farMtn.mat.uniforms.uCrestCol.value
        .copy(skyState.sunColor)
        .lerp(skyState.horizon, 0.52)
        .multiplyScalar(skyState.isNight ? 0.38 : 0.72);
      farMtn.mat.uniforms.uMistCol.value.copy(skyState.horizon);
      farMtn.mat.uniforms.uMistMix.value = skyState.isNight ? 0.32 : 0.56;

      midHills.mat.uniforms.uBaseCol.value
        .copy(skyState.mid)
        .lerp(new THREE.Color('#0a1218'), 0.78);
      midHills.mat.uniforms.uCrestCol.value
        .copy(skyState.sunColor)
        .lerp(new THREE.Color('#1d332a'), 0.68)
        .multiplyScalar(skyState.isNight ? 0.42 : 0.8);
      midHills.mat.uniforms.uMistCol.value.copy(skyState.horizon);
      midHills.mat.uniforms.uMistMix.value = skyState.isNight ? 0.24 : 0.38;

      // Detailed glass city towers, aviation beacons & moving waterfront traffic
      towerMatA.emissiveIntensity = skyState.cityAlpha * 1.15;
      towerMatB.emissiveIntensity = skyState.cityAlpha * 1.15;
      const strobeA = Math.pow(Math.max(0, Math.sin(elapsed * 2.6)), 8);
      const strobeB = Math.pow(Math.max(0, Math.sin(elapsed * 2.6 + Math.PI)), 8);
      beaconMatEven.opacity = skyState.cityAlpha * strobeA * 0.95;
      beaconMatOdd.opacity = skyState.cityAlpha * strobeB * 0.95;

      trafficMat.opacity = skyState.cityAlpha * 0.78;
      if (skyState.cityAlpha > 0.03) {
        const tfArr = trafficGeo.attributes.position.array;
        for (let i = 0; i < TRAFFIC_COUNT; i += 1) {
          tfArr[i * 3] += dt * trafficMeta[i].dir * trafficMeta[i].speed;
          if (tfArr[i * 3] > WIN_CENTER_X + 1.8) tfArr[i * 3] = WIN_CENTER_X - 1.8;
          if (tfArr[i * 3] < WIN_CENTER_X - 1.8) tfArr[i * 3] = WIN_CENTER_X + 1.8;
        }
        trafficGeo.attributes.position.needsUpdate = true;
      }

      // Drifting low valley mist across foothills & bay
      mistMat.uniforms.uTime.value = elapsed;
      mistMat.uniforms.uMistColor.value.copy(skyState.horizon);
      mistMat.uniforms.uOpacity.value = skyState.isNight ? 0.18 : 0.24;

      // Foreground outdoor balcony foliage swaying organically in breeze
      foliageMat.color
        .set(skyState.isNight ? '#15221a' : '#2c4627')
        .lerp(skyState.sunColor, skyState.sunAlpha * 0.14);
      swayBranches.forEach((b) => {
        const gust =
          Math.sin(elapsed * b.speed + b.phase) * 0.042 +
          Math.sin(elapsed * b.speed * 2.3 + b.phase * 0.7) * 0.015;
        b.group.rotation.z = b.baseRot + gust;
      });

      // Articulated flocking birds soaring along sine thermals
      birdMat.opacity = skyState.birdsAlpha * 0.76;
      birdList.forEach((b) => {
        b.group.position.x += dt * b.speed;
        if (b.group.position.x > WIN_CENTER_X + 1.55) b.group.position.x = WIN_CENTER_X - 1.55;
        b.group.position.y = b.baseY + Math.sin(elapsed * 0.95 + b.phase) * 0.075;
        b.group.rotation.z = Math.cos(elapsed * 0.95 + b.phase) * 0.12;
        const flap = Math.sin(elapsed * 6.8 + b.phase) * 0.36;
        b.wingL.rotation.z = 0.18 + flap;
        b.wingR.rotation.z = -0.18 - flap;
      });

      const wholeHrs = Math.floor(activeHour);
      const mins = (activeHour - wholeHrs) * 60;
      const secs = (mins - Math.floor(mins)) * 60;
      clockHourHand.rotation.z = -(((wholeHrs % 12) + mins / 60) / 12) * Math.PI * 2;
      clockMinHand.rotation.z = -(mins / 60) * Math.PI * 2;
      clockSecHand.rotation.z = -(secs / 60) * Math.PI * 2;

      // Smooth curve-wandering fireflies (dusk/night)
      fireflyMat.opacity =
        skyState.firefliesAlpha * (0.58 + 0.32 * Math.sin(elapsed * 2.4));
      if (skyState.firefliesAlpha > 0.02) {
        const ffArr = fireflyGeo.attributes.position.array;
        for (let i = 0; i < FIREFLY_COUNT; i += 1) {
          const seed = fireflySeeds[i];
          ffArr[i * 3] = fireflyBase[i * 3] + Math.sin(elapsed * 0.65 + seed) * 0.16;
          ffArr[i * 3 + 1] = fireflyBase[i * 3 + 1] + Math.cos(elapsed * 0.88 + seed * 1.4) * 0.11;
          ffArr[i * 3 + 2] = fireflyBase[i * 3 + 2] + Math.sin(elapsed * 0.52 + seed * 0.9) * 0.08;
        }
        fireflyGeo.attributes.position.needsUpdate = true;
      }

      scene.background.lerp(skyState.roomBg, dt * 5);
      scene.fog.color.copy(scene.background);
      wallMat.color.lerp(skyState.roomWall, dt * 5);
      scene.environmentIntensity = THREE.MathUtils.lerp(
        scene.environmentIntensity,
        skyState.envIntensity * 0.92,
        dt * 5,
      );

      hemiLight.intensity = THREE.MathUtils.lerp(
        hemiLight.intensity,
        skyState.ambientIntensity,
        dt * 5,
      );
      windowSunLight.color.lerp(skyState.sunColor, dt * 5);
      windowSunLight.intensity = THREE.MathUtils.lerp(
        windowSunLight.intensity,
        skyState.sunIntensity,
        dt * 5,
      );
      const celestialUvX = skyState.sunAlpha > 0.15 ? skyState.sunUvX : skyState.moonUvX;
      const celestialUvY = skyState.sunAlpha > 0.15 ? skyState.sunUvY : skyState.moonUvY;
      windowSunLight.position.set(
        WIN_CENTER_X + (celestialUvX - 0.5) * 3.2,
        1.6 + celestialUvY * 3.0,
        -3.4,
      );

      const rayStrength = Math.max(skyState.sunAlpha * 0.025, skyState.moonAlpha * 0.018);
      windowRayMat.opacity = THREE.MathUtils.lerp(windowRayMat.opacity, rayStrength, dt * 5);
      windowRayMat.color.copy(skyState.sunColor);

      screenMat.emissiveIntensity = THREE.MathUtils.lerp(
        screenMat.emissiveIntensity,
        skyState.isNight ? 0.54 : 0.42,
        dt * 5,
      );

      moteMat.opacity = THREE.MathUtils.lerp(
        moteMat.opacity,
        skyState.isNight ? 0.2 : 0.12,
        dt * 4,
      );

      ledTargetColor.set(s.theme.ledColor);
      biasLight.color.lerp(ledTargetColor, dt * 6);
      biasLight.intensity = THREE.MathUtils.lerp(
        biasLight.intensity,
        0.26 + skyState.lampBoost * 0.42,
        dt * 4,
      );
      wallLedMat.color.copy(biasLight.color).multiplyScalar(0.38);
      monitorLedMat.color.copy(biasLight.color);
      towerLedMat.color.copy(biasLight.color);
      kbUnderglowMat.color.copy(biasLight.color);
      kbUnderglowMat.opacity = 0.18 + skyState.lampBoost * 0.2;

      deckKeyMaterials.forEach((m, idx) => {
        m.emissive.copy(idx === 0 ? biasLight.color : ledTargetColor);
        m.emissiveIntensity = idx === 0 ? 0.55 : 0.16;
      });

      // Slide interactive bookshelf volume forward gently on hover
      interactiveBookNodes.forEach((entry, bookKey) => {
        const targetZ = camState.hoveredId === bookKey ? entry.baseZ + 0.048 : entry.baseZ;
        entry.currentZ = THREE.MathUtils.lerp(entry.currentZ, targetZ, dt * 10);
        entry.group.position.z = entry.currentZ;
      });

      const rimTargetOpacity = camState.hoveredId === 'computer' ? 0.32 : 0;
      monitorHoverRimMat.color.copy(biasLight.color);
      monitorHoverRimMat.opacity = THREE.MathUtils.lerp(
        monitorHoverRimMat.opacity,
        rimTargetOpacity,
        dt * 10,
      );

      const lampTarget = s.lampOn ? 2.4 + skyState.lampBoost * 3.4 : 0;
      lampSpot.intensity = THREE.MathUtils.lerp(lampSpot.intensity, lampTarget, dt * 8);
      lightBeamMat.opacity = THREE.MathUtils.lerp(
        lightBeamMat.opacity,
        s.lampOn ? 0.04 + skyState.lampBoost * 0.08 : 0,
        dt * 8,
      );
      bulbMat.color.set(s.lampOn ? '#ffdfaa' : '#3a3b42');

      if (s.robotRunning) {
        robotTheta += dt * 1.45;
        leftWheel.rotation.x += dt * 10;
        rightWheel.rotation.x += dt * 10;
      }
      const rx = Math.cos(robotTheta) * 0.245;
      const rz = Math.sin(robotTheta) * 0.165;
      const dx = -Math.sin(robotTheta) * 0.245;
      const dz = Math.cos(robotTheta) * 0.165;
      robotCar.position.set(rx, 0, rz);
      robotCar.rotation.y = Math.atan2(dx, dz);

      irLeds.forEach((ledMat, idx) => {
        if (s.robotRunning) {
          const wave = Math.sin(elapsed * 16 + idx * 0.85) > 0;
          ledMat.color.set(wave ? '#ff5432' : '#5e140c');
        } else {
          ledMat.color.set(idx === 3 || idx === 4 ? '#e54322' : '#3a1512');
        }
      });

      cloudSphere.rotation.y += dt * 0.014;
      if (!draggingGlobe) {
        globeSphere.rotation.y += globeVelocityY;
        globeVelocityY = THREE.MathUtils.lerp(globeVelocityY, 0.0014, dt * 1.5);
      }

      if (s.lofiPlaying) {
        const beat = 0.5 + 0.5 * Math.sin(elapsed * 5.2);
        hpRingMat.color.copy(biasLight.color).lerp(new THREE.Color('#ffffff'), beat * 0.45);
      } else {
        hpRingMat.color.set('#555862');
      }

      for (let i = 0; i < keyMeshes.length; i += 1) {
        if (keyPressBoost[i] > 0.005) {
          keyPressBoost[i] *= Math.exp(-dt * 12);
          keyMeshes[i].position.y = keyMeshes[i].userData.baseY - keyPressBoost[i] * 0.011;
        } else {
          keyPressBoost[i] = 0;
          keyMeshes[i].position.y = keyMeshes[i].userData.baseY;
        }
      }

      if (mugBurstBoost > 0.01) mugBurstBoost *= Math.exp(-dt * 1.6);
      const steamArr = steamGeo.attributes.position.array;
      for (let i = 0; i < STEAM_COUNT; i += 1) {
        steamPhase[i] = (steamPhase[i] + dt * (0.28 + mugBurstBoost * 0.35)) % 1;
        const p = steamPhase[i];
        steamArr[i * 3] = Math.sin(elapsed * 1.8 + i) * 0.024 * (1 + p);
        steamArr[i * 3 + 1] = p * (0.34 + mugBurstBoost * 0.14);
        steamArr[i * 3 + 2] = Math.cos(elapsed * 1.4 + i) * 0.02 * (1 + p);
      }
      steamGeo.attributes.position.needsUpdate = true;
      steamMat.opacity = 0.22 + mugBurstBoost * 0.32;

      if (plantRustle > 0.005) {
        plantRustle *= Math.exp(-dt * 4);
        leafGroup.rotation.z = Math.sin(elapsed * 18) * 0.06 * plantRustle;
      } else {
        leafGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.008;
      }

      const moteArr = moteGeo.attributes.position.array;
      for (let i = 0; i < MOTE_COUNT; i += 1) {
        moteArr[i * 3 + 1] += dt * 0.032;
        moteArr[i * 3] += Math.sin(elapsed * 0.4 + moteSeeds[i]) * dt * 0.012;
        if (moteArr[i * 3 + 1] > 2.9) moteArr[i * 3 + 1] = 0.18;
      }
      moteGeo.attributes.position.needsUpdate = true;

      if (elapsed - lastDrawTime > 0.045) {
        lastDrawTime = elapsed;
        monitorSurface.draw({
          time: elapsed,
          theme: s.theme,
          hovered: camState.hoveredId === 'computer',
          robotRunning: s.robotRunning,
          lofiPlaying: s.lofiPlaying,
          summaryOpen: s.summaryOpen,
          skyPhase: skyState.phase,
          timeLabel: formatHourLabel(activeHour),
        });
      }

      camState.smoothMouseX = THREE.MathUtils.lerp(camState.smoothMouseX, camState.mouseX, dt * 4.5);
      camState.smoothMouseY = THREE.MathUtils.lerp(camState.smoothMouseY, camState.mouseY, dt * 4.5);

      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(20));
      const requiredHalfSpan = 2.4;
      const deskZ = Math.min(
        7.8,
        Math.max(4.45, requiredHalfSpan / (tanHalfFov * Math.max(0.55, camera.aspect))),
      );
      const deskY = 1.42 + Math.max(0, deskZ - 4.45) * 0.24;
      const px = camState.smoothMouseX * 0.24 * (1 - camState.zoomProgress);
      const py = -camState.smoothMouseY * 0.12 * (1 - camState.zoomProgress);

      const ease = easeInOutCubic(camState.zoomProgress);
      const cx = THREE.MathUtils.lerp(px, 0, ease);
      const cy = THREE.MathUtils.lerp(deskY + py, 1.14, ease);
      const cz = THREE.MathUtils.lerp(deskZ, 0.84, ease);
      camera.position.set(cx, cy, cz);

      const lx = THREE.MathUtils.lerp(px * 0.22, 0, ease);
      const ly = THREE.MathUtils.lerp(0.86 + py * 0.18, 1.14, ease);
      const lz = THREE.MathUtils.lerp(-0.26, -0.36, ease);
      lookTarget.set(lx, ly, lz);
      camera.lookAt(lookTarget);

      const targetFov = THREE.MathUtils.lerp(40, 32, ease);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handlePhysicalKeyDown);
      envTarget.dispose();
      skyMat.dispose();
      outdoorMaterialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return <div className="desk-webgl-stage" ref={containerRef} aria-hidden="true" />;
};

export default DeskScene;
