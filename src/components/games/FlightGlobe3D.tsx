import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FlightGlobe3DProps {
  destLat: number;
  destLon: number;
  destLabel: string;
}

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export const FlightGlobe3D: React.FC<FlightGlobe3DProps> = ({ destLat, destLon, destLabel }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = Math.max(container.clientWidth || 320, 260);
    const h = Math.max(container.clientHeight || 220, 200);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.7, 5.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0x93c5fd, 1.1));
    const dir = new THREE.DirectionalLight(0xfef3c7, 1.4);
    dir.position.set(5, 4, 6);
    scene.add(dir);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const R = 1.65;
    // Ocean sphere
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(R, 32, 32),
      new THREE.MeshStandardMaterial({
        color: 0x0f294d,
        roughness: 0.65,
        metalness: 0.2,
      })
    );
    globeGroup.add(sphere);

    // Glowing lat/lon grid wireframe
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(R + 0.015, 20, 14),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      })
    );
    globeGroup.add(wire);

    // Atmosphere halo
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(R + 0.12, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.09,
        side: THREE.BackSide,
      })
    );
    globeGroup.add(halo);

    // SGN (10.8, 106.6) -> Destination curved 3D arc
    const startVec = latLonToVec3(10.8, 106.6, R + 0.03);
    const endVec = latLonToVec3(destLat, destLon, R + 0.03);
    const mid = startVec.clone().add(endVec).multiplyScalar(0.5).normalize().multiplyScalar(R + 0.75);

    const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);
    const arcGeo = new THREE.TubeGeometry(curve, 36, 0.024, 8, false);
    const arcMesh = new THREE.Mesh(
      arcGeo,
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    globeGroup.add(arcMesh);

    // Pins
    const pinGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const startPin = new THREE.Mesh(pinGeo, new THREE.MeshBasicMaterial({ color: 0x34d399 }));
    startPin.position.copy(startVec);
    globeGroup.add(startPin);

    const endPin = new THREE.Mesh(pinGeo, new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    endPin.position.copy(endVec);
    globeGroup.add(endPin);

    // Tiny moving plane dot along the arc
    const planeDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    globeGroup.add(planeDot);

    // Face Asia/route nicely
    globeGroup.rotation.y = -2.2;

    let t = 0;
    let rafId = 0;
    const animate = () => {
      t += 0.008;
      globeGroup.rotation.y += 0.004;
      const pt = curve.getPoint((t * 0.45) % 1);
      planeDot.position.copy(pt);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [destLat, destLon]);

  return (
    <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-gradient-to-b from-slate-950 to-indigo-950/80 border border-sky-400/20">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute bottom-2 left-3 px-2.5 py-1 rounded-full bg-black/55 text-[11px] font-extrabold text-sky-200 border border-white/10">
        🌐 3D Flight Radar: SGN ✈️ {destLabel}
      </div>
    </div>
  );
};
