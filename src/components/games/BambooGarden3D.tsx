import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Compass,
  Droplets,
  Heart,
  Moon,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Sprout,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { CROP_CATALOG, DECOR_CATALOG } from '../../data/gardenCatalog';
import type { CropId } from '../../types/lms';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';

type SkyTime = 'day' | 'sunset' | 'night';

interface ScrollSpot {
  id: string;
  x: number;
  z: number;
  label: string;
}

const SCROLL_SPOTS: ScrollSpot[] = [
  { id: 'bridge', x: 9.5, z: -2.0, label: 'Cầu Gỗ Sông Ngọc' },
  { id: 'bamboo_grove', x: -11.5, z: -9.5, label: 'Rừng Trúc Cổ' },
  { id: 'pagoda_hill', x: -10.5, z: 9.5, label: 'Đồi Trà Quán' },
  { id: 'east_meadow', x: 13.5, z: 10.0, label: 'Thảo Nguyên Hoa Đào' },
];

export const BambooGarden3D: React.FC = () => {
  const {
    state,
    gameBundle,
    closeFullscreenGame,
    updateGarden,
    awardXP,
    awardGardenResources,
    fireConfetti,
    notify,
    recordStars,
  } = useLMS();

  const garden = state.garden;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [skyTime, setSkyTime] = useState<SkyTime>('day');
  const [selectedPlot, setSelectedPlot] = useState<number>(4);
  const [selectedCrop, setSelectedCrop] = useState<CropId>('bamboo');
  const [showShop, setShowShop] = useState(false);
  const [nearScroll, setNearScroll] = useState<ScrollSpot | null>(null);
  const [collectedScrolls, setCollectedScrolls] = useState<string[]>([]);
  const [pandaPosHud, setPandaPosHud] = useState<{ x: number; z: number }>({ x: 0, z: 4.5 });
  const [boostQuiz, setBoostQuiz] = useState<{
    source: 'plot' | 'scroll';
    scrollId?: string;
    hanzi: string;
    pinyin: string;
    meaning: string;
    options: string[];
  } | null>(null);

  const gardenRef = useRef(garden);
  gardenRef.current = garden;
  const skyTimeRef = useRef<SkyTime>(skyTime);
  skyTimeRef.current = skyTime;
  const selectedPlotRef = useRef(selectedPlot);
  selectedPlotRef.current = selectedPlot;
  const collectedRef = useRef<string[]>(collectedScrolls);
  collectedRef.current = collectedScrolls;

  // Player Panda controls ref (WASD + Arrow + Click-to-walk + Mobile D-Pad + Space Jump)
  const keysRef = useRef<Record<string, boolean>>({});
  const walkTargetRef = useRef<{ x: number; z: number } | null>(null);
  const pandaJumpRef = useRef(0);
  const pandaWorldPosRef = useRef({ x: 0, z: 4.8 });

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === ' ' && pandaJumpRef.current <= 0) {
        pandaJumpRef.current = 26;
        playSfx('click');
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        walkTargetRef.current = null;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Build 3D OPEN WORLD Panda Valley Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(container.clientWidth || window.innerWidth, 320),
      h: Math.max(container.clientHeight || window.innerHeight - 64, 340),
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7dd3fc);
    scene.fog = new THREE.FogExp2(0xbae6fd, 0.015);

    const camera = new THREE.PerspectiveCamera(48, initial.w / initial.h, 0.1, 180);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xf0fdf4, 0x166534, 1.15);
    scene.add(hemiLight);
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    sunLight.position.set(22, 32, 18);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // Sun / Moon orb in the sky
    const celestial = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    celestial.position.set(-28, 24, -42);
    scene.add(celestial);

    // Expansive Open-World Terrain Ground (80x80)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(42, 48),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.userData = { isGround: true };
    scene.add(ground);

    // Shimmering River curving across the East side
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 76),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.15, metalness: 0.25 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(9.5, 0.03, 0);
    scene.add(river);

    // Curved Wooden Chinese Arch Bridge over the River
    const bridgeGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
    const redWoodMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
    for (let i = -3; i <= 3; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 3.2), woodMat);
      const archY = Math.cos((i / 3.5) * (Math.PI / 2)) * 0.7 + 0.12;
      plank.position.set(9.5 + i * 1.05, archY, -2);
      bridgeGroup.add(plank);
    }
    for (const rz of [-3.5, -0.5]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.14), redWoodMat);
      rail.position.set(9.5, 1.35, rz);
      bridgeGroup.add(rail);
    }
    scene.add(bridgeGroup);

    // Distant Misty Mountain Ring (Open World Horizon)
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.95 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const dist = 34 + (i % 3) * 4;
      const h = 11 + (i % 4) * 4.5;
      const m = new THREE.Mesh(new THREE.ConeGeometry(7 + (i % 3) * 2, h, 7), mountainMat);
      m.position.set(Math.cos(ang) * dist, h / 2 - 0.5, Math.sin(ang) * dist);
      scene.add(m);
      if (h > 14) {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.2, 7), snowMat);
        cap.position.set(Math.cos(ang) * dist, h - 2.0, Math.sin(ang) * dist);
        scene.add(cap);
      }
    }

    // Scenic Bamboo Groves & Blossom Trees scattered across the valley
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.6 });
    const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
    const treeCoords: [number, number, boolean][] = [
      [-12, -10, false], [-14, -7, false], [-9, -13, false], [-16, -12, false],
      [-13, 8, true], [-9, 12, true], [15, -10, true], [16, 9, true],
      [14, 14, false], [4, -14, false], [-4, 14, true], [18, 2, false],
    ];
    treeCoords.forEach(([tx, tz, isBlossom]) => {
      const g = new THREE.Group();
      if (isBlossom) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.36, 2.6, 8), woodMat);
        trunk.position.y = 1.3;
        g.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), blossomMat);
        crown.position.y = 3.2;
        g.add(crown);
      } else {
        for (let b = 0; b < 3; b++) {
          const h = 4.2 + b * 0.9;
          const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, h, 7), bambooMat);
          stalk.position.set((b - 1) * 0.45, h / 2, (b % 2) * 0.35);
          g.add(stalk);
          const top = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 6), leafMat);
          top.position.set((b - 1) * 0.45, h + 0.3, (b % 2) * 0.35);
          g.add(top);
        }
      }
      g.position.set(tx, 0, tz);
      scene.add(g);
    });

    // Stone Stepping Path around Garden Plaza
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 });
    for (let s = 0; s < 10; s++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.65, 0.08, 8), stoneMat);
      st.position.set(3.2 + s * 1.15, 0.04, -2);
      scene.add(st);
    }

    // Drifting Soft 3D Clouds
    const clouds: THREE.Group[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.4 + (j % 2) * 0.5, 10, 10), cloudMat);
        puff.position.set((j - 1) * 1.3, (j % 2) * 0.4, 0);
        cg.add(puff);
      }
      cg.position.set(-28 + i * 9, 15 + (i % 3) * 2.5, -18 + (i % 4) * 10);
      scene.add(cg);
      clouds.push(cg);
    }

    // 9 Garden Plots (3x3 Farm Plaza at World Center)
    const plotMeshes: THREE.Mesh[] = [];
    const cropGroups: THREE.Group[] = [];
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3) - 1;
      const c = (i % 3) - 1;
      const plot = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.24, 1.65),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
      );
      plot.position.set(c * 2.0, 0.12, r * 2.0);
      plot.userData = { plotIndex: i };
      plot.receiveShadow = true;
      scene.add(plot);
      plotMeshes.push(plot);

      const cg = new THREE.Group();
      cg.position.set(c * 2.0, 0.24, r * 2.0);
      scene.add(cg);
      cropGroups.push(cg);
    }

    // Glowing Open-World Hanzi Discovery Scrolls
    const scrollMeshes: { spot: ScrollSpot; mesh: THREE.Group }[] = [];
    SCROLL_SPOTS.forEach((spot) => {
      const sg = new THREE.Group();
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.75,
        })
      );
      orb.position.y = 1.4;
      sg.add(orb);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.06, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.25;
      sg.add(ring);
      sg.position.set(spot.x, 0, spot.z);
      scene.add(sg);
      scrollMeshes.push({ spot, mesh: sg });
    });

    // Unlockable 3D Decor + Flying Crane + Swimming Koi
    const decorGroup = new THREE.Group();
    scene.add(decorGroup);

    const crane = new THREE.Group();
    const craneBody = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.0, 8), cloudMat);
    craneBody.rotation.x = Math.PI / 2;
    crane.add(craneBody);
    const wingGeo = new THREE.BoxGeometry(1.3, 0.06, 0.32);
    const wingL = new THREE.Mesh(wingGeo, cloudMat);
    wingL.position.set(-0.65, 0, 0);
    const wingR = new THREE.Mesh(wingGeo, cloudMat);
    wingR.position.set(0.65, 0, 0);
    crane.add(wingL, wingR);
    crane.visible = false;
    scene.add(crane);

    const koi = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfb923c, emissiveIntensity: 0.4 })
    );
    koi.rotation.x = Math.PI / 2;
    koi.visible = false;
    scene.add(koi);

    const rebuildDecor = () => {
      decorGroup.clear();
      const unlocked = gardenRef.current.unlockedDecor;
      if (unlocked.includes('lanterns')) {
        [
          [-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2],
          [6.0, -3.6], [13.0, -3.6],
        ].forEach(([lx, lz]) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.2, 8), woodMat);
          post.position.set(lx, 1.1, lz);
          decorGroup.add(post);
          const lamp = new THREE.Mesh(
            new THREE.SphereGeometry(0.38, 12, 12),
            new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
          );
          lamp.position.set(lx, 2.25, lz);
          decorGroup.add(lamp);
        });
      }
      if (unlocked.includes('pavilion')) {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 6), redWoodMat);
        roof.position.set(-10.5, 3.6, 8.5);
        decorGroup.add(roof);
        for (const [px, pz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.9, 8), redWoodMat);
          col.position.set(-10.5 + px, 1.45, 8.5 + pz);
          decorGroup.add(col);
        }
      }
      if (unlocked.includes('pond')) {
        const pond = new THREE.Mesh(
          new THREE.CylinderGeometry(2.2, 2.2, 0.15, 22),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.12, metalness: 0.3 })
        );
        pond.position.set(-6.5, 0.08, -1.5);
        decorGroup.add(pond);
      }
      koi.visible = unlocked.includes('pond');
      crane.visible = unlocked.includes('crane');
    };

    // Playable Cute 3D Panda Character
    const panda = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 16), whiteMat);
    body.position.y = 0.72;
    panda.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.25, 16), blackMat);
    band.position.y = 0.92;
    panda.add(band);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 16), whiteMat);
    head.position.set(0, 1.5, 0.08);
    panda.add(head);

    for (const ex of [-0.36, 0.36]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), blackMat);
      ear.position.set(ex, 1.94, 0.05);
      panda.add(ear);
    }
    for (const ex of [-0.18, 0.18]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), blackMat);
      eye.position.set(ex, 1.55, 0.5);
      panda.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), pinkMat);
      cheek.position.set(ex * 1.45, 1.4, 0.48);
      panda.add(cheek);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), blackMat);
    nose.position.set(0, 1.44, 0.58);
    panda.add(nose);

    const legs: THREE.Mesh[] = [];
    for (const [lx, lz] of [[-0.28, 0.2], [0.28, 0.2], [-0.28, -0.2], [0.28, -0.2]]) {
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 10), blackMat);
      leg.position.set(lx, 0.22, lz);
      panda.add(leg);
      legs.push(leg);
    }
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), leafMat);
    stick.position.set(0.56, 1.02, 0.28);
    stick.rotation.z = -0.35;
    panda.add(stick);

    panda.position.set(pandaWorldPosRef.current.x, 0, pandaWorldPosRef.current.z);
    scene.add(panda);

    // Fireflies (glow at sunset/night)
    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 44;
      ffPos[i * 3 + 1] = 0.8 + Math.random() * 5;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const fireflies = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({ color: 0xfde047, size: 0.28, transparent: true, opacity: 0.85 })
    );
    scene.add(fireflies);

    // Camera orbit around Panda
    let camYaw = 0.35;
    let camPitch = 0.44;
    let camDist = 11.5;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let moved = false;
    let prevX = 0;
    let prevY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      prevX = e.clientX;
      prevY = e.clientY;
      camYaw -= dx * 0.007;
      camPitch = Math.max(0.2, Math.min(1.15, camPitch + dy * 0.005));
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (!moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const plotHits = raycaster.intersectObjects(plotMeshes);
        if (plotHits.length > 0) {
          const idx = plotHits[0].object.userData.plotIndex as number;
          playSfx('click');
          setSelectedPlot(idx);
          return;
        }
        const groundHits = raycaster.intersectObject(ground);
        if (groundHits.length > 0) {
          const pt = groundHits[0].point;
          walkTargetRef.current = {
            x: Math.max(-24, Math.min(24, pt.x)),
            z: Math.max(-24, Math.min(24, pt.z)),
          };
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      camDist = Math.max(6.5, Math.min(20, camDist + e.deltaY * 0.009));
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const resizeNow = () => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(resizeNow);
    ro.observe(container);
    window.addEventListener('resize', resizeNow);
    setTimeout(resizeNow, 80);

    let lastHash = '';
    const syncWorldState = () => {
      const sky = skyTimeRef.current;
      const hash =
        gardenRef.current.plots.map((p) => `${p.cropId}:${Math.round(p.growth)}`).join('|') +
        '|' +
        gardenRef.current.unlockedDecor.join(',') +
        '|' +
        selectedPlotRef.current +
        '|' +
        sky;
      if (hash === lastHash) return;
      lastHash = hash;
      rebuildDecor();

      if (sky === 'day') {
        scene.background = new THREE.Color(0x7dd3fc);
        (scene.fog as THREE.FogExp2).color.setHex(0xbae6fd);
        sunLight.intensity = 1.65;
        sunLight.color.setHex(0xfffbeb);
        hemiLight.intensity = 1.15;
        fireflies.visible = false;
      } else if (sky === 'sunset') {
        scene.background = new THREE.Color(0xfb7185);
        (scene.fog as THREE.FogExp2).color.setHex(0xfdba74);
        sunLight.intensity = 1.4;
        sunLight.color.setHex(0xfde047);
        hemiLight.intensity = 0.85;
        fireflies.visible = true;
      } else {
        scene.background = new THREE.Color(0x0b162c);
        (scene.fog as THREE.FogExp2).color.setHex(0x0f172a);
        sunLight.intensity = 0.7;
        sunLight.color.setHex(0xbfdbfe);
        hemiLight.intensity = 0.55;
        fireflies.visible = true;
      }

      gardenRef.current.plots.forEach((p, idx) => {
        const mat = plotMeshes[idx].material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(idx === selectedPlotRef.current ? 0xb45309 : 0x000000);
        mat.emissiveIntensity = idx === selectedPlotRef.current ? 0.55 : 0;

        const g = cropGroups[idx];
        g.clear();
        if (!p.cropId) return;
        const info = CROP_CATALOG[p.cropId];
        const sc = 0.45 + (p.growth / 100) * 1.25;
        const col = new THREE.Color(info.color);
        if (p.cropId === 'bamboo') {
          for (const [bx, bz, hm] of [[-0.28, -0.16, 1], [0.24, 0.2, 0.85], [0, -0.24, 1.18]]) {
            const h = 1.6 * sc * hm;
            const stalk = new THREE.Mesh(
              new THREE.CylinderGeometry(0.09, 0.11, h, 8),
              new THREE.MeshStandardMaterial({ color: col })
            );
            stalk.position.set(bx, h / 2, bz);
            g.add(stalk);
          }
        } else {
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7 * sc, 8), bambooMat);
          stem.position.y = 0.35 * sc;
          g.add(stem);
          const crown = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.48 * sc, 0),
            new THREE.MeshStandardMaterial({
              color: col,
              emissive: p.growth >= 100 ? col : 0x000000,
              emissiveIntensity: p.growth >= 100 ? 0.4 : 0,
            })
          );
          crown.position.y = 0.9 * sc;
          g.add(crown);
        }
      });
    };

    let t = 0;
    let hudTick = 0;
    let rafId = 0;
    const animate = () => {
      t += 0.02;
      syncWorldState();

      // Panda Open-World Movement (WASD / Arrows / Click-to-walk)
      const k = keysRef.current;
      let moveX = 0;
      let moveZ = 0;
      const forwardX = -Math.sin(camYaw);
      const forwardZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      if (k['w'] || k['arrowup']) { moveX += forwardX; moveZ += forwardZ; }
      if (k['s'] || k['arrowdown']) { moveX -= forwardX; moveZ -= forwardZ; }
      if (k['d'] || k['arrowright']) { moveX += rightX; moveZ += rightZ; }
      if (k['a'] || k['arrowleft']) { moveX -= rightX; moveZ -= rightZ; }

      if (moveX === 0 && moveZ === 0 && walkTargetRef.current) {
        const dx = walkTargetRef.current.x - panda.position.x;
        const dz = walkTargetRef.current.z - panda.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.35) {
          moveX = dx / d;
          moveZ = dz / d;
        } else {
          walkTargetRef.current = null;
        }
      }

      const moving = Math.hypot(moveX, moveZ) > 0.01;
      if (moving) {
        const len = Math.hypot(moveX, moveZ);
        const speed = 0.16;
        panda.position.x = Math.max(-25, Math.min(25, panda.position.x + (moveX / len) * speed));
        panda.position.z = Math.max(-25, Math.min(25, panda.position.z + (moveZ / len) * speed));
        panda.rotation.y = Math.atan2(moveX, moveZ);
        legs.forEach((lg, idx) => {
          lg.position.y = 0.22 + Math.max(0, Math.sin(t * 14 + idx * Math.PI) * 0.14);
        });
      }

      // Bridge elevation + jump arc
      let baseY = 0;
      if (panda.position.x > 6.2 && panda.position.x < 12.8 && panda.position.z > -3.8 && panda.position.z < -0.2) {
        baseY = 0.72;
      }
      if (pandaJumpRef.current > 0) {
        panda.position.y = baseY + Math.sin((pandaJumpRef.current / 26) * Math.PI) * 1.45;
        pandaJumpRef.current--;
      } else {
        panda.position.y = baseY + (moving ? Math.abs(Math.sin(t * 10)) * 0.08 : 0);
      }

      pandaWorldPosRef.current = { x: panda.position.x, z: panda.position.z };

      // Third-person smooth follow camera
      const targetCamX = panda.position.x + camDist * Math.sin(camYaw) * Math.cos(camPitch);
      const targetCamY = panda.position.y + 1.4 + camDist * Math.sin(camPitch);
      const targetCamZ = panda.position.z + camDist * Math.cos(camYaw) * Math.cos(camPitch);
      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.12);
      camera.lookAt(panda.position.x, panda.position.y + 1.1, panda.position.z);

      // Animate clouds, scrolls, crane, koi
      clouds.forEach((c) => {
        c.position.x += 0.015;
        if (c.position.x > 34) c.position.x = -34;
      });

      let foundNear: ScrollSpot | null = null;
      scrollMeshes.forEach(({ spot, mesh }) => {
        const taken = collectedRef.current.includes(spot.id);
        mesh.visible = !taken;
        if (!taken) {
          mesh.rotation.y = t * 1.5;
          mesh.children[0].position.y = 1.4 + Math.sin(t * 3) * 0.22;
          const dist = Math.hypot(panda.position.x - spot.x, panda.position.z - spot.z);
          if (dist < 3.0) foundNear = spot;
        }
      });

      if (crane.visible) {
        const ca = t * 0.45;
        crane.position.set(Math.cos(ca) * 10, 6.2 + Math.sin(t * 2) * 0.4, Math.sin(ca) * 10);
        crane.rotation.y = -ca;
        wingL.rotation.z = Math.sin(t * 9) * 0.55;
        wingR.rotation.z = -Math.sin(t * 9) * 0.55;
      }
      if (koi.visible) {
        const ka = t * 1.3;
        koi.position.set(-6.5 + Math.cos(ka) * 1.2, 0.22, -1.5 + Math.sin(ka) * 1.2);
        koi.rotation.y = -ka;
      }
      fireflies.rotation.y = t * 0.08;

      hudTick++;
      if (hudTick % 12 === 0) {
        setNearScroll(foundNear);
        setPandaPosHud({ x: panda.position.x, z: panda.position.z });
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', resizeNow);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, []);

  const currentPlot = garden.plots[selectedPlot];

  const openVocabChallenge = (source: 'plot' | 'scroll', scrollId?: string) => {
    const pool = gameBundle.sliceTargets;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = pool
      .filter((x) => x.hanzi !== target.hanzi)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((x) => x.meaning);
    const options = Array.from(new Set([target.meaning, ...distractors])).sort(
      () => Math.random() - 0.5
    );
    speakTarget(target.hanzi, state.langMode);
    setBoostQuiz({
      source,
      scrollId,
      hanzi: target.hanzi,
      pinyin: target.pinyin,
      meaning: target.meaning,
      options,
    });
  };

  const answerChallenge = (choice: string) => {
    if (!boostQuiz) return;
    if (choice === boostQuiz.meaning) {
      playSfx('victory');
      pandaJumpRef.current = 26;
      if (boostQuiz.source === 'scroll' && boostQuiz.scrollId) {
        setCollectedScrolls((prev) => [...prev, boostQuiz.scrollId!]);
        awardXP(25, 'Khám phá Cuộn Thư 3D');
        awardGardenResources({ water: 2, sun: 1, seeds: 1, coins: 35 });
        fireConfetti();
        notify('📜 Giải mã thành công Cuộn Thư Hán Tự! +35🪙 +2💧 +1🌱', 'success');
      } else {
        updateGarden((g) => ({
          ...g,
          plots: g.plots.map((p) =>
            p.index === selectedPlot ? { ...p, growth: Math.min(100, p.growth + 40) } : p
          ),
        }));
        awardXP(10, 'Chăm vườn 3D');
        notify('✨ Chính xác! Cây lớn vọt +40%!', 'success');
      }
    } else {
      playSfx('wrong');
      notify(`❌ Đáp án đúng là "${boostQuiz.meaning}" — thử lại nhé!`, 'error');
    }
    setBoostQuiz(null);
  };

  const handlePlant = () => {
    const crop = CROP_CATALOG[selectedCrop];
    if (garden.seeds < crop.seedCost) return notify('Không đủ 🌱 Hạt giống!', 'error');
    playSfx('harvest');
    updateGarden((g) => ({
      ...g,
      seeds: g.seeds - crop.seedCost,
      plots: g.plots.map((p) =>
        p.index === selectedPlot ? { ...p, cropId: selectedCrop, growth: 25, plantedAt: Date.now() } : p
      ),
    }));
    pandaJumpRef.current = 22;
  };

  const handleWater = () => {
    if (!currentPlot?.cropId || garden.water < 1) return notify('Hết 💧 Nước rồi!', 'error');
    playSfx('correct');
    updateGarden((g) => ({
      ...g,
      water: g.water - 1,
      plots: g.plots.map((p) =>
        p.index === selectedPlot ? { ...p, growth: Math.min(100, p.growth + 30) } : p
      ),
    }));
  };

  const handleHarvest = () => {
    if (!currentPlot?.cropId || currentPlot.growth < 100) return;
    const info = CROP_CATALOG[currentPlot.cropId];
    playSfx('victory');
    fireConfetti();
    pandaJumpRef.current = 26;
    updateGarden((g) => {
      const nextExp = g.petExp + info.petExpReward;
      const leveledUp = nextExp >= g.petLevel * 100;
      return {
        ...g,
        coins: g.coins + info.coinReward,
        harvestCount: g.harvestCount + 1,
        petExp: leveledUp ? nextExp - g.petLevel * 100 : nextExp,
        petLevel: leveledUp ? g.petLevel + 1 : g.petLevel,
        petMood: Math.min(100, g.petMood + 12),
        plots: g.plots.map((p) =>
          p.index === selectedPlot ? { ...p, cropId: null, growth: 0, plantedAt: null } : p
        ),
      };
    });
    awardXP(25, `Thu hoạch ${info.name}`);
    recordStars('garden3d', 3);
  };

  const feedPanda = () => {
    if (garden.coins < 15) return notify('Cần 15🪙 Xu để mua măng tươi!', 'error');
    playSfx('harvest');
    speakTarget(state.langMode === 'en' ? 'Yummy bamboo!' : '谢谢你，很好吃！', state.langMode);
    pandaJumpRef.current = 26;
    updateGarden((g) => {
      const nextExp = g.petExp + 30;
      const leveledUp = nextExp >= g.petLevel * 100;
      return {
        ...g,
        coins: g.coins - 15,
        petMood: 100,
        petExp: leveledUp ? nextExp - g.petLevel * 100 : nextExp,
        petLevel: leveledUp ? g.petLevel + 1 : g.petLevel,
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b2a24] text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-black/45 backdrop-blur-md flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Thế Giới Mở 3D
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-black">
          <span className="px-3 py-1.5 rounded-full bg-sky-500/25 border border-sky-400/35 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-sky-300" /> {garden.water}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/35 flex items-center gap-1">
            <Sprout className="w-3.5 h-3.5 text-emerald-300" /> {garden.seeds}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-yellow-500/25 border border-yellow-400/35">
            🪙 {garden.coins}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-500/25 border border-amber-400/35">
            📜 {collectedScrolls.length}/{SCROLL_SPOTS.length} Cuộn Thư
          </span>
          {collectedScrolls.length >= SCROLL_SPOTS.length && (
            <button
              onClick={() => {
                setCollectedScrolls([]);
                playSfx('combo');
                notify('✨ Đã làm mới 4 Cuộn Thư Hán Tự khắp thung lũng 3D!', 'info');
              }}
              className="px-3 py-1.5 rounded-full bg-emerald-400 text-black text-xs font-black cursor-pointer"
            >
              🔄 Làm mới Cuộn Thư
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'day' as const, icon: <Sun className="w-3.5 h-3.5" /> },
            { id: 'sunset' as const, icon: <Sunrise className="w-3.5 h-3.5" /> },
            { id: 'night' as const, icon: <Moon className="w-3.5 h-3.5" /> },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSkyTime(s.id)}
              className={`p-2 rounded-xl cursor-pointer ${
                skyTime === s.id ? 'bg-amber-400 text-black' : 'bg-white/10 hover:bg-white/20'
              }`}
              title="Đổi thời gian bầu trời"
            >
              {s.icon}
            </button>
          ))}
          <button
            onClick={() => setShowShop((s) => !s)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-black text-xs font-black cursor-pointer ml-1"
          >
            <ShoppingBag className="w-4 h-4" /> Cửa Hàng
          </button>
        </div>
      </div>

      {/* Open World 3D Viewport */}
      <div className="relative flex-1 min-h-[440px] w-full overflow-hidden">
        {webglError ? (
          <div className="p-8 text-center">Trình duyệt chưa hỗ trợ WebGL 3D.</div>
        ) : (
          <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Controls Guide Pill */}
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/55 backdrop-blur-md text-[11px] font-bold text-amber-100 border border-white/15 whitespace-nowrap">
          🎮 WASD / Phím mũi tên hoặc Click mặt đất để điều khiển Gấu Trúc đi dạo • Space nhảy • Kéo xoay camera
        </div>

        {/* Left Pet HUD */}
        <div className="absolute top-12 left-4 w-56 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-3 space-y-2 z-10">
          <div className="flex items-center justify-between">
            <span className="font-black text-sm">🐼 {garden.petName}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 text-[11px] font-extrabold">
              Lv.{garden.petLevel}
            </span>
          </div>
          <div className="text-[11px] text-white/75 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> {garden.petMood}%
            </span>
            <span>Thu hoạch: {garden.harvestCount}</span>
          </div>
          <button
            onClick={feedPanda}
            className="w-full py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-black cursor-pointer"
          >
            🎋 Cho ăn Măng (15🪙)
          </button>
        </div>

        {/* Top-Right Mini-Map Radar */}
        <div className="absolute top-12 right-4 w-32 h-32 rounded-2xl bg-black/60 backdrop-blur-md border border-white/20 p-2 z-10 hidden sm:block">
          <div className="text-[9px] font-black uppercase text-emerald-300 flex items-center gap-1 mb-1">
            <Compass className="w-3 h-3" /> Mini-Map 3D
          </div>
          <div className="relative w-full h-[94px] rounded-xl bg-emerald-950/80 border border-emerald-500/25 overflow-hidden">
            {/* River */}
            <div className="absolute top-0 bottom-0 left-[68%] w-2.5 bg-cyan-400/50" />
            {/* Farm center */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded bg-amber-800/80 border border-amber-400/60" />
            {/* Scrolls */}
            {SCROLL_SPOTS.map((sp) =>
              !collectedScrolls.includes(sp.id) ? (
                <div
                  key={sp.id}
                  style={{
                    left: `${50 + (sp.x / 26) * 44}%`,
                    top: `${50 + (sp.z / 26) * 44}%`,
                  }}
                  className="absolute w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 animate-ping"
                />
              ) : null
            )}
            {/* Panda Dot */}
            <div
              style={{
                left: `${50 + (pandaPosHud.x / 26) * 44}%`,
                top: `${50 + (pandaPosHud.z / 26) * 44}%`,
              }}
              className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-rose-500 shadow"
            />
          </div>
        </div>

        {/* Floating Prompt when Panda walks near a glowing Hanzi Scroll! */}
        {nearScroll && !boostQuiz && (
          <div className="absolute bottom-36 left-1/2 -translate-x-1/2 z-20">
            <button
              onClick={() => openVocabChallenge('scroll', nearScroll.id)}
              className="btn-3d px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-sm flex items-center gap-2 cursor-pointer animate-bounce"
            >
              <ScrollText className="w-4 h-4" /> Mở Cuộn Thư tại {nearScroll.label} (+35🪙)
            </button>
          </div>
        )}

        {/* Bottom Plot Control Bar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-2xl rounded-3xl bg-black/65 backdrop-blur-lg border border-white/15 p-3.5 z-10">
          {currentPlot?.cropId ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-300">
                  Ô VƯỜN #{selectedPlot + 1} • {CROP_CATALOG[currentPlot.cropId].hanzi}
                </div>
                <div className="text-base font-black flex items-center gap-2">
                  <span>{CROP_CATALOG[currentPlot.cropId].emoji}</span>
                  <span>{CROP_CATALOG[currentPlot.cropId].name}</span>
                  <span className="text-amber-300 text-sm">{currentPlot.growth}%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentPlot.growth >= 100 ? (
                  <button
                    onClick={handleHarvest}
                    className="btn-3d px-5 py-2 rounded-xl bg-amber-400 text-black font-black text-xs cursor-pointer"
                  >
                    🌾 Thu Hoạch (+{CROP_CATALOG[currentPlot.cropId].coinReward}🪙)
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleWater}
                      className="px-4 py-2 rounded-xl bg-sky-400 text-black font-black text-xs cursor-pointer"
                    >
                      💧 Tưới (+30%)
                    </button>
                    <button
                      onClick={() => openVocabChallenge('plot')}
                      className="btn-3d px-4 py-2 rounded-xl bg-emerald-400 text-black font-black text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Ôn 1 Từ (+40%)
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-300">Ô VƯỜN #{selectedPlot + 1} (Trống) — Chọn hạt giống:</span>
                <button
                  onClick={handlePlant}
                  className="btn-3d px-4 py-1.5 rounded-xl bg-emerald-400 text-black font-black cursor-pointer"
                >
                  🌱 Trồng Ngay
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(Object.keys(CROP_CATALOG) as CropId[]).map((cid) => {
                  const c = CROP_CATALOG[cid];
                  return (
                    <button
                      key={cid}
                      onClick={() => setSelectedCrop(cid)}
                      className={`p-1.5 rounded-xl border text-center cursor-pointer transition ${
                        selectedCrop === cid
                          ? 'bg-emerald-500/25 border-emerald-400'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-lg">{c.emoji}</div>
                      <div className="text-[10px] font-bold truncate">{c.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Shop Modal */}
        {showShop && (
          <div className="absolute top-14 right-4 w-72 rounded-3xl bg-[#0c2620]/95 backdrop-blur-xl border border-white/20 p-4 space-y-2.5 z-20 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm">🏪 Cửa Hàng Thế Giới Mở 3D</h4>
              <button onClick={() => setShowShop(false)} className="text-xs opacity-70 cursor-pointer">
                ✕
              </button>
            </div>
            <button
              onClick={() => {
                if (garden.coins < 20) return notify('Cần 20🪙 để mua 3 🌱!', 'error');
                updateGarden((g) => ({ ...g, coins: g.coins - 20, seeds: g.seeds + 3 }));
                notify('✅ Đã mua +3 🌱 Hạt giống!', 'success');
              }}
              className="w-full p-2.5 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-between text-xs font-bold cursor-pointer"
            >
              <span>🌱 Gói 3 Hạt Giống</span>
              <span className="text-amber-300">20🪙</span>
            </button>
            {DECOR_CATALOG.map((d) => {
              const owned = garden.unlockedDecor.includes(d.id);
              return (
                <button
                  key={d.id}
                  disabled={owned}
                  onClick={() => {
                    if (garden.coins < d.cost) return notify(`Cần ${d.cost}🪙!`, 'error');
                    playSfx('victory');
                    fireConfetti();
                    updateGarden((g) => ({
                      ...g,
                      coins: g.coins - d.cost,
                      unlockedDecor: [...g.unlockedDecor, d.id],
                    }));
                    notify(`✨ Đã mở khóa ${d.name} trong Thế Giới Mở 3D!`, 'success');
                  }}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                    owned
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-white/10 border-white/15 hover:bg-white/15'
                  }`}
                >
                  <div>
                    <div className="font-extrabold">
                      {d.emoji} {d.name}
                    </div>
                    <div className="text-[10px] opacity-75">{d.desc}</div>
                  </div>
                  <span className="font-black text-amber-300 ml-2 shrink-0">
                    {owned ? '✓' : `${d.cost}🪙`}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Vocab Challenge Modal (Plot Boost or Open-World Scroll) */}
        {boostQuiz && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
            <div className="bg-[#0e2d26] border border-emerald-400/35 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
              <div className="text-xs font-extrabold text-amber-300">
                {boostQuiz.source === 'scroll'
                  ? '📜 GIẢI MÃ CUỘN THƯ HÁN TỰ (+35🪙 +2💧 +1🌱)'
                  : '⚡ TRẢ LỜI ĐÚNG ĐỂ CÂY LỚN +40%'}
              </div>
              <div className="font-hanzi text-5xl font-black">{boostQuiz.hanzi}</div>
              <div className="text-sm text-amber-200 font-bold">[{boostQuiz.pinyin}]</div>
              <div className="grid grid-cols-2 gap-2.5">
                {boostQuiz.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => answerChallenge(opt)}
                    className="btn-3d py-3 px-3 rounded-2xl bg-white/15 hover:bg-emerald-400 hover:text-black font-extrabold text-sm cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setBoostQuiz(null)}
                className="text-xs text-white/60 hover:text-white cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
