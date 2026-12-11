import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Droplets, Heart, RotateCcw, ShoppingBag, Sparkles, Sprout, Sun } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { CROP_CATALOG, DECOR_CATALOG } from '../../data/gardenCatalog';
import type { CropId } from '../../types/lms';
import { playSfx } from '../../utils/sfx';
import { speakTarget } from '../../utils/speech';

export const BambooGarden3D: React.FC = () => {
  const {
    state,
    gameBundle,
    closeFullscreenGame,
    updateGarden,
    awardXP,
    fireConfetti,
    notify,
    recordStars,
  } = useLMS();

  const garden = state.garden;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [selectedPlot, setSelectedPlot] = useState<number>(4);
  const [selectedCrop, setSelectedCrop] = useState<CropId>('bamboo');
  const [showShop, setShowShop] = useState(false);
  const [boostQuiz, setBoostQuiz] = useState<{
    hanzi: string;
    pinyin: string;
    meaning: string;
    options: string[];
  } | null>(null);

  const gardenRef = useRef(garden);
  gardenRef.current = garden;
  const pandaJumpRef = useRef(0);
  const selectedPlotRef = useRef(selectedPlot);
  selectedPlotRef.current = selectedPlot;

  // Build & sync Three.js 3D Island Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const getSize = () => ({
      w: Math.max(container.clientWidth || window.innerWidth, 320),
      h: Math.max(container.clientHeight || window.innerHeight - 64, 320),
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
    scene.background = new THREE.Color(0x0b2a24);
    scene.fog = new THREE.FogExp2(0x0b2a24, 0.022);

    const camera = new THREE.PerspectiveCamera(45, initial.w / initial.h, 0.1, 120);

    // Orbit camera state
    let yaw = 0.68;
    let pitch = 0.56;
    let radius = 12.2;
    const updateCam = () => {
      camera.position.set(
        radius * Math.sin(yaw) * Math.cos(pitch),
        radius * Math.sin(pitch) + 1.4,
        radius * Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(0, 0.4, 0);
    };
    updateCam();
    resetCamRef.current = () => {
      yaw = 0.68;
      pitch = 0.56;
      radius = 12.2;
      updateCam();
    };

    // Bright, pleasant stylized lighting
    scene.add(new THREE.HemisphereLight(0xecfdf5, 0x1e3a2f, 1.25));
    const sunLight = new THREE.DirectionalLight(0xfef3c7, 1.6);
    sunLight.position.set(9, 15, 8);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const warmLight = new THREE.PointLight(0xf59e0b, 2.8, 22);
    warmLight.position.set(0, 3.6, 0);
    scene.add(warmLight);

    // Glowing moon in background sky
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    moon.position.set(-14, 11, -18);
    scene.add(moon);

    // Floating Island Base
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);

    const grassTop = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 5.4, 0.85, 14),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.78 })
    );
    grassTop.position.y = -0.42;
    grassTop.receiveShadow = true;
    islandGroup.add(grassTop);

    const grassRim = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.22, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    grassRim.rotation.x = Math.PI / 2;
    grassRim.position.y = -0.05;
    islandGroup.add(grassRim);

    const rockBase = new THREE.Mesh(
      new THREE.ConeGeometry(5.3, 3.8, 12),
      new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 })
    );
    rockBase.rotation.x = Math.PI;
    rockBase.position.y = -2.7;
    islandGroup.add(rockBase);

    // 9 Garden Plots (3x3)
    const plotMeshes: THREE.Mesh[] = [];
    const cropGroups: THREE.Group[] = [];
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3) - 1;
      const c = (i % 3) - 1;
      const plot = new THREE.Mesh(
        new THREE.BoxGeometry(1.58, 0.26, 1.58),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 })
      );
      plot.position.set(c * 1.92, 0.12, r * 1.92);
      plot.userData = { plotIndex: i };
      plot.receiveShadow = true;
      islandGroup.add(plot);
      plotMeshes.push(plot);

      const cg = new THREE.Group();
      cg.position.set(c * 1.92, 0.26, r * 1.92);
      islandGroup.add(cg);
      cropGroups.push(cg);
    }

    // Decor group (Lanterns, Pavilion, Pond + 3D Koi, 3D Flying Crane)
    const decorGroup = new THREE.Group();
    islandGroup.add(decorGroup);

    // Animated 3D Flying Crane
    const crane = new THREE.Group();
    const craneBody = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    craneBody.rotation.x = Math.PI / 2;
    crane.add(craneBody);
    const wingGeo = new THREE.BoxGeometry(1.1, 0.05, 0.28);
    const wingL = new THREE.Mesh(wingGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    wingL.position.set(-0.55, 0, 0);
    const wingR = new THREE.Mesh(wingGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    wingR.position.set(0.55, 0, 0);
    crane.add(wingL, wingR);
    crane.visible = false;
    scene.add(crane);

    // Animated 3D Koi Fish inside pond
    const koi = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfb923c, emissiveIntensity: 0.35 })
    );
    koi.rotation.x = Math.PI / 2;
    koi.visible = false;
    islandGroup.add(koi);

    const rebuildDecor = () => {
      decorGroup.clear();
      const unlocked = gardenRef.current.unlockedDecor;
      if (unlocked.includes('lanterns')) {
        const corners = [
          [-3.85, -3.85],
          [3.85, -3.85],
          [-3.85, 3.85],
          [3.85, 3.85],
        ];
        corners.forEach(([x, z]) => {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.11, 1.9, 8),
            new THREE.MeshStandardMaterial({ color: 0x78350f })
          );
          post.position.set(x, 0.95, z);
          decorGroup.add(post);

          const lamp = new THREE.Mesh(
            new THREE.SphereGeometry(0.36, 14, 14),
            new THREE.MeshStandardMaterial({
              color: 0xef4444,
              emissive: 0xf59e0b,
              emissiveIntensity: 0.9,
            })
          );
          lamp.position.set(x, 1.95, z);
          decorGroup.add(lamp);
        });
      }
      if (unlocked.includes('pavilion')) {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(1.5, 0.95, 6),
          new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
        );
        roof.position.set(-3.5, 2.35, -1.2);
        decorGroup.add(roof);
        for (const [px, pz] of [
          [-0.7, -0.7],
          [0.7, -0.7],
          [-0.7, 0.7],
          [0.7, 0.7],
        ]) {
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 1.85, 8),
            new THREE.MeshStandardMaterial({ color: 0xdc2626 })
          );
          col.position.set(-3.5 + px, 0.92, -1.2 + pz);
          decorGroup.add(col);
        }
      }
      if (unlocked.includes('pond')) {
        const water = new THREE.Mesh(
          new THREE.CylinderGeometry(1.2, 1.2, 0.14, 18),
          new THREE.MeshStandardMaterial({
            color: 0x22d3ee,
            roughness: 0.12,
            metalness: 0.3,
          })
        );
        water.position.set(3.55, 0.08, 1.2);
        decorGroup.add(water);
      }
      koi.visible = unlocked.includes('pond');
      crane.visible = unlocked.includes('crane');
    };

    // Cute Low-Poly 3D Panda holding a Bamboo Stick!
    const panda = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 16), whiteMat);
    body.position.y = 0.65;
    panda.add(body);

    const bellyBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.25, 16), blackMat);
    bellyBand.position.y = 0.85;
    panda.add(bellyBand);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 16), whiteMat);
    head.position.set(0, 1.42, 0.08);
    panda.add(head);

    for (const ex of [-0.36, 0.36]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), blackMat);
      ear.position.set(ex, 1.85, 0.05);
      panda.add(ear);
    }
    for (const ex of [-0.18, 0.18]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), blackMat);
      eye.position.set(ex, 1.48, 0.5);
      panda.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), pinkMat);
      cheek.position.set(ex * 1.45, 1.32, 0.48);
      panda.add(cheek);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), blackMat);
    nose.position.set(0, 1.36, 0.58);
    panda.add(nose);

    for (const [lx, lz] of [
      [-0.32, 0.24],
      [0.32, 0.24],
      [-0.32, -0.24],
      [0.32, -0.24],
    ]) {
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), blackMat);
      leg.position.set(lx, 0.2, lz);
      panda.add(leg);
    }

    // Little bamboo stick in paw
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8),
      new THREE.MeshStandardMaterial({ color: 0x4ade80 })
    );
    stick.position.set(0.56, 0.95, 0.28);
    stick.rotation.z = -0.35;
    panda.add(stick);

    panda.position.set(3.2, 0, -2.2);
    islandGroup.add(panda);

    // Floating Fireflies
    const fireflyGeo = new THREE.BufferGeometry();
    const ffCount = 55;
    const ffPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 12;
      ffPos[i * 3 + 1] = 0.7 + Math.random() * 4.2;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    fireflyGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const fireflies = new THREE.Points(
      fireflyGeo,
      new THREE.PointsMaterial({ color: 0xfde047, size: 0.22, transparent: true, opacity: 0.9 })
    );
    scene.add(fireflies);

    let lastPlotHash = '';
    const syncCrops = () => {
      const hash =
        gardenRef.current.plots.map((p) => `${p.cropId}:${Math.round(p.growth)}`).join('|') +
        '|' +
        gardenRef.current.unlockedDecor.join(',') +
        '|' +
        selectedPlotRef.current;
      if (hash === lastPlotHash) return;
      lastPlotHash = hash;
      rebuildDecor();

      gardenRef.current.plots.forEach((p, idx) => {
        const mat = plotMeshes[idx].material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(idx === selectedPlotRef.current ? 0xb45309 : 0x000000);
        mat.emissiveIntensity = idx === selectedPlotRef.current ? 0.55 : 0;
        mat.color.setHex(p.growth >= 100 ? 0xb45309 : 0x78350f);

        const g = cropGroups[idx];
        g.clear();
        if (!p.cropId) return;

        const info = CROP_CATALOG[p.cropId];
        const scale = 0.4 + (p.growth / 100) * 1.25;
        const cropColor = new THREE.Color(info.color);

        if (p.cropId === 'bamboo') {
          for (const [bx, bz, hMul] of [
            [-0.28, -0.16, 1.0],
            [0.24, 0.2, 0.85],
            [0.0, -0.24, 1.18],
          ]) {
            const h = 1.65 * scale * hMul;
            const stalk = new THREE.Mesh(
              new THREE.CylinderGeometry(0.09, 0.11, h, 8),
              new THREE.MeshStandardMaterial({ color: cropColor, roughness: 0.45 })
            );
            stalk.position.set(bx, h / 2, bz);
            g.add(stalk);

            const leaf = new THREE.Mesh(
              new THREE.ConeGeometry(0.24 * scale, 0.5 * scale, 6),
              new THREE.MeshStandardMaterial({ color: 0x4ade80 })
            );
            leaf.position.set(bx, h + 0.1, bz);
            g.add(leaf);
          }
        } else {
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.11, 0.75 * scale, 8),
            new THREE.MeshStandardMaterial({ color: 0x16a34a })
          );
          stem.position.y = 0.37 * scale;
          g.add(stem);

          const crown = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.48 * scale, 0),
            new THREE.MeshStandardMaterial({
              color: cropColor,
              emissive: p.growth >= 100 ? cropColor : 0x000000,
              emissiveIntensity: p.growth >= 100 ? 0.45 : 0,
            })
          );
          crown.position.y = 0.9 * scale;
          g.add(crown);
        }
      });
    };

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
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      prevX = e.clientX;
      prevY = e.clientY;
      yaw -= dx * 0.008;
      pitch = Math.max(0.22, Math.min(1.25, pitch + dy * 0.006));
      updateCam();
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (!moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(plotMeshes);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.plotIndex as number;
          playSfx('click');
          setSelectedPlot(idx);
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      radius = Math.max(7.5, Math.min(18, radius + e.deltaY * 0.008));
      updateCam();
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

    let t = 0;
    let rafId = 0;
    const animate = () => {
      t += 0.018;
      syncCrops();
      islandGroup.position.y = Math.sin(t * 0.9) * 0.14;

      const roamAngle = t * 0.35;
      panda.position.x = Math.cos(roamAngle) * 3.6;
      panda.position.z = Math.sin(roamAngle) * 3.6;
      panda.rotation.y = -roamAngle;
      if (pandaJumpRef.current > 0) {
        panda.position.y = Math.abs(Math.sin(pandaJumpRef.current * 0.35)) * 1.15;
        pandaJumpRef.current--;
      } else {
        panda.position.y = Math.abs(Math.sin(t * 2.5)) * 0.08;
      }

      fireflies.rotation.y = t * 0.15;

      // Animate 3D Crane & 3D Koi Fish if unlocked
      if (crane.visible) {
        const ca = t * 0.65;
        crane.position.set(Math.cos(ca) * 5.2, 3.8 + Math.sin(t * 2) * 0.35, Math.sin(ca) * 5.2);
        crane.rotation.y = -ca;
        wingL.rotation.z = Math.sin(t * 9) * 0.55;
        wingR.rotation.z = -Math.sin(t * 9) * 0.55;
      }
      if (koi.visible) {
        const ka = t * 1.4;
        koi.position.set(3.55 + Math.cos(ka) * 0.65, 0.2, 1.2 + Math.sin(ka) * 0.65);
        koi.rotation.y = -ka;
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

  const handlePlant = () => {
    const crop = CROP_CATALOG[selectedCrop];
    if (garden.seeds < crop.seedCost) {
      notify('Không đủ 🌱 Hạt giống! Học bài hoặc mua thêm ở Cửa hàng nhé.', 'error');
      return;
    }
    playSfx('harvest');
    updateGarden((g) => ({
      ...g,
      seeds: g.seeds - crop.seedCost,
      plots: g.plots.map((p) =>
        p.index === selectedPlot ? { ...p, cropId: selectedCrop, growth: 25, plantedAt: Date.now() } : p
      ),
    }));
    pandaJumpRef.current = 24;
    notify(`🌱 Đã trồng ${crop.name} (${crop.hanzi}) vào ô #${selectedPlot + 1}!`, 'success');
  };

  const handleWater = () => {
    if (!currentPlot?.cropId) return;
    if (garden.water < 1) {
      notify('Hết 💧 Nước rồi! Hoàn thành 1 game hoặc ôn SRS để kiếm thêm nhé.', 'error');
      return;
    }
    playSfx('correct');
    updateGarden((g) => ({
      ...g,
      water: g.water - 1,
      plots: g.plots.map((p) =>
        p.index === selectedPlot ? { ...p, growth: Math.min(100, p.growth + 30) } : p
      ),
    }));
    pandaJumpRef.current = 18;
  };

  const openVocabBoost = () => {
    if (!currentPlot?.cropId || currentPlot.growth >= 100) return;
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
    setBoostQuiz({ hanzi: target.hanzi, pinyin: target.pinyin, meaning: target.meaning, options });
  };

  const answerBoost = (choice: string) => {
    if (!boostQuiz) return;
    if (choice === boostQuiz.meaning) {
      playSfx('combo');
      updateGarden((g) => ({
        ...g,
        plots: g.plots.map((p) =>
          p.index === selectedPlot ? { ...p, growth: Math.min(100, p.growth + 40) } : p
        ),
      }));
      awardXP(10, 'Chăm vườn 3D');
      pandaJumpRef.current = 28;
      notify('✨ Chính xác! Cây lớn vọt +40%!', 'success');
    } else {
      playSfx('wrong');
      notify(`❌ Đáp án là "${boostQuiz.meaning}" — thử lại sau nhé!`, 'error');
    }
    setBoostQuiz(null);
  };

  const handleHarvest = () => {
    if (!currentPlot?.cropId || currentPlot.growth < 100) return;
    const info = CROP_CATALOG[currentPlot.cropId];
    playSfx('victory');
    fireConfetti();
    pandaJumpRef.current = 40;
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
    notify(`🎉 Thu hoạch ${info.name}! +${info.coinReward}🪙 & +${info.petExpReward} EXP!`, 'success');
  };

  const feedPanda = () => {
    if (garden.coins < 15) {
      notify('Cần 15🪙 Xu để mua măng tươi cho Gấu Trúc!', 'error');
      return;
    }
    playSfx('harvest');
    speakTarget(state.langMode === 'en' ? 'Thank you, delicious bamboo!' : '谢谢你，很好吃！', state.langMode);
    pandaJumpRef.current = 35;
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
    notify(`🐼 ${garden.petName} vui mừng ăn măng trúc! (+30 Pet EXP)`, 'success');
  };

  const buySeeds = () => {
    if (garden.coins < 20) return notify('Cần 20🪙 để mua 3 🌱 Hạt giống!', 'error');
    playSfx('click');
    updateGarden((g) => ({ ...g, coins: g.coins - 20, seeds: g.seeds + 3 }));
    notify('✅ Đã mua +3 🌱 Hạt giống!', 'success');
  };

  const buyDecor = (id: string, cost: number, name: string) => {
    if (garden.unlockedDecor.includes(id)) return;
    if (garden.coins < cost) return notify(`Cần ${cost}🪙 để mở khóa ${name}!`, 'error');
    playSfx('victory');
    fireConfetti();
    updateGarden((g) => ({
      ...g,
      coins: g.coins - cost,
      unlockedDecor: [...g.unlockedDecor, id],
    }));
    notify(`🏮 Đã trang trí ${name} lên đảo 3D!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b2a24] text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-black/40 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 z-20 shrink-0">
        <button
          onClick={closeFullscreenGame}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát Vườn 3D
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-black">
          <span className="px-3 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-sky-300" /> {garden.water}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-300" /> {garden.sun}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center gap-1">
            <Sprout className="w-3.5 h-3.5 text-emerald-300" /> {garden.seeds}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-yellow-500/20 border border-yellow-400/30">
            🪙 {garden.coins}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => resetCamRef.current?.()}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            title="Đặt lại góc nhìn 3D"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Góc nhìn
          </button>
          <button
            onClick={() => setShowShop((s) => !s)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-black text-xs font-black cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" /> Cửa Hàng 3D
          </button>
        </div>
      </div>

      {/* Main 3D Viewport */}
      <div className="relative flex-1 min-h-[420px] w-full overflow-hidden">
        {webglError ? (
          <div className="p-8 max-w-xl mx-auto grid grid-cols-3 gap-3">
            {garden.plots.map((p) => (
              <button
                key={p.index}
                onClick={() => setSelectedPlot(p.index)}
                className={`p-5 rounded-2xl border-2 text-center cursor-pointer ${
                  selectedPlot === p.index ? 'border-amber-400 bg-white/15' : 'border-white/15 bg-white/5'
                }`}
              >
                <div className="text-3xl">{p.cropId ? CROP_CATALOG[p.cropId].emoji : '🟫'}</div>
                <div className="text-xs font-bold mt-1">{p.cropId ? `${p.growth}%` : 'Ô trống'}</div>
              </button>
            ))}
          </div>
        ) : (
          <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-black/50 text-[11px] font-bold text-emerald-200 border border-white/10 whitespace-nowrap">
          🖱️ Kéo để xoay đảo 3D • Cuộn để zoom • Click ô đất để trồng & chăm cây
        </div>

        {/* Left Pet Status Card */}
        <div className="absolute top-12 left-4 w-60 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-3.5 space-y-2 z-10">
          <div className="flex items-center justify-between">
            <span className="font-black text-sm">🐼 {garden.petName}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 text-[11px] font-extrabold">
              Lv.{garden.petLevel}
            </span>
          </div>
          <div className="text-[11px] text-white/75 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> Tâm trạng {garden.petMood}%
            </span>
            <span>Thu hoạch: {garden.harvestCount}</span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${Math.min(100, (garden.petExp / (garden.petLevel * 100)) * 100)}%` }}
            />
          </div>
          <button
            onClick={feedPanda}
            className="w-full py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black cursor-pointer"
          >
            🎋 Cho ăn Măng (15🪙)
          </button>
        </div>

        {/* Bottom Plot Control Bar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-2xl rounded-3xl bg-black/65 backdrop-blur-lg border border-white/15 p-4 z-10">
          {currentPlot?.cropId ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-300">
                  Ô ĐẤT #{selectedPlot + 1} • {CROP_CATALOG[currentPlot.cropId].hanzi} ({CROP_CATALOG[currentPlot.cropId].pinyin})
                </div>
                <div className="text-lg font-black flex items-center gap-2">
                  <span>{CROP_CATALOG[currentPlot.cropId].emoji}</span>
                  <span>{CROP_CATALOG[currentPlot.cropId].name}</span>
                  <span className="text-amber-300 text-sm">{currentPlot.growth}%</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentPlot.growth >= 100 ? (
                  <button
                    onClick={handleHarvest}
                    className="btn-3d px-5 py-2.5 rounded-2xl bg-amber-400 text-black font-black text-xs cursor-pointer"
                  >
                    🌾 Thu Hoạch (+{CROP_CATALOG[currentPlot.cropId].coinReward}🪙)
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleWater}
                      className="px-4 py-2 rounded-xl bg-sky-500 text-black font-black text-xs cursor-pointer"
                    >
                      💧 Tưới (+30%)
                    </button>
                    <button
                      onClick={openVocabBoost}
                      className="btn-3d px-4 py-2 rounded-xl bg-emerald-400 text-black font-black text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Ôn 1 Từ (+40%)
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-300">Ô ĐẤT #{selectedPlot + 1} (Đang trống) — Chọn hạt giống:</span>
                <button
                  onClick={handlePlant}
                  className="btn-3d px-4 py-1.5 rounded-xl bg-emerald-400 text-black font-black cursor-pointer"
                >
                  🌱 Trồng Ngay
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(Object.keys(CROP_CATALOG) as CropId[]).map((cid) => {
                  const c = CROP_CATALOG[cid];
                  return (
                    <button
                      key={cid}
                      onClick={() => setSelectedCrop(cid)}
                      className={`p-2 rounded-xl border text-center cursor-pointer transition ${
                        selectedCrop === cid
                          ? 'bg-emerald-500/25 border-emerald-400'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xl">{c.emoji}</div>
                      <div className="text-[11px] font-bold truncate">{c.name}</div>
                      <div className="text-[10px] text-amber-300">{c.seedCost}🌱 → {c.coinReward}🪙</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Shop Modal */}
        {showShop && (
          <div className="absolute top-14 right-4 w-72 rounded-3xl bg-[#0c2620]/95 backdrop-blur-xl border border-white/20 p-4 space-y-3 z-20 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm">🏪 Cửa Hàng Vườn 3D</h4>
              <button onClick={() => setShowShop(false)} className="text-xs opacity-70 cursor-pointer">
                ✕
              </button>
            </div>
            <button
              onClick={buySeeds}
              className="w-full p-2.5 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-between text-xs font-bold cursor-pointer"
            >
              <span>🌱 Gói 3 Hạt Giống</span>
              <span className="text-amber-300">20🪙</span>
            </button>
            <div className="text-[11px] font-bold uppercase text-white/60 pt-1">Trang trí đảo 3D</div>
            {DECOR_CATALOG.map((d) => {
              const owned = garden.unlockedDecor.includes(d.id);
              return (
                <button
                  key={d.id}
                  disabled={owned}
                  onClick={() => buyDecor(d.id, d.cost, d.name)}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                    owned
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-white/10 border-white/15 hover:bg-white/15'
                  }`}
                >
                  <div>
                    <div className="font-extrabold">
                      {d.emoji} {d.name} ({d.hanzi})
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

        {/* Vocab Growth Boost Quiz Popup */}
        {boostQuiz && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
            <div className="bg-[#0e2d26] border border-emerald-400/30 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
              <div className="text-xs font-extrabold text-emerald-300">⚡ TRẢ LỜI ĐÚNG ĐỂ CÂY LỚN +40%</div>
              <div className="font-hanzi text-5xl font-black">{boostQuiz.hanzi}</div>
              <div className="text-sm text-amber-200 font-bold">[{boostQuiz.pinyin}]</div>
              <div className="grid grid-cols-2 gap-2.5">
                {boostQuiz.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => answerBoost(opt)}
                    className="btn-3d py-3 px-3 rounded-2xl bg-white/15 hover:bg-emerald-500 hover:text-black font-extrabold text-sm cursor-pointer"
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
