import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BeaconPose, severityColorOklab } from '../../lib/colorTheme';

interface ThreeGlassBeaconProps {
  pose: BeaconPose;
  intensity: number; // 0..100
  className?: string;
}

interface PoseTarget {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
}

const PRISM_COUNT = 18;

function buildPoseTargets(pose: BeaconPose): PoseTarget[] {
  const targets: PoseTarget[] = [];
  const euler = new THREE.Euler();

  for (let i = 0; i < PRISM_COUNT; i++) {
    const t = i / PRISM_COUNT;
    const angle = t * Math.PI * 2;
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    if (pose === 'calm') {
      // Sculpted petal spiral around a quiet center
      const r = 0.85 + (i % 3) * 0.48;
      const y = (t - 0.5) * 1.45;
      pos.set(Math.cos(angle * 2) * r, y, Math.sin(angle * 2) * r);
      euler.set(0.32, -angle * 2 + Math.PI / 4, Math.sin(angle) * 0.25);
      scale.set(0.75, 1.05, 0.34);
    } else if (pose === 'advisory') {
      // Focused elevated watch ring
      const r = 1.62;
      pos.set(Math.cos(angle) * r, Math.sin(angle * 2) * 0.16, Math.sin(angle) * r);
      euler.set(Math.PI * 0.08, -angle, Math.PI * 0.12);
      scale.set(0.56, 1.25, 0.32);
    } else {
      // Star-ring alert geometry: clear radial blades
      const outer = i % 2 === 0;
      const r = outer ? 1.85 : 1.15;
      pos.set(Math.cos(angle) * r, outer ? 0.18 : -0.22, Math.sin(angle) * r);
      euler.set(outer ? 0.48 : -0.35, -angle + Math.PI / 2, outer ? 0.22 : -0.22);
      scale.set(outer ? 0.42 : 0.6, outer ? 1.55 : 0.95, 0.3);
    }

    quat.setFromEuler(euler);
    targets.push({ pos, quat, scale });
  }
  return targets;
}

/**
 * Procedural softbox studio environment translated from Embree-style lighting principles.
 * Zero network HDRI downloads; fully disposed on unmount.
 */
function buildStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0C0E12');

  const panelGeo = new THREE.PlaneGeometry(1, 1);
  const makePanel = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number], lookAt: [number, number, number]) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
    return mat;
  };

  // Overhead softbox + dual narrow rim strips (Embree refraction highlight setup)
  const mats = [
    makePanel('#FFFFFF', 2.4, [0, 6, 1.5], [7, 4, 1], [0, 0, 0]),
    makePanel('#2DD4BF', 2.1, [-6, 1.5, 2.5], [1.4, 7, 1], [0, 0, 0]),
    makePanel('#A5B4FC', 1.8, [6, 1.2, -1.5], [1.3, 7, 1], [0, 0, 0]),
    makePanel('#FFFFFF', 0.9, [0, -5, 2], [8, 4, 1], [0, 0, 0]),
  ];

  const rt = pmrem.fromScene(envScene, 0.04);
  panelGeo.dispose();
  mats.forEach((m) => m.dispose());
  pmrem.dispose();
  return rt.texture;
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export const ThreeGlassBeacon: React.FC<ThreeGlassBeaconProps> = ({ pose, intensity, className = '' }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const stateRef = useRef({ pose, intensity });
  stateRef.current = { pose, intensity };

  const accentHex = severityColorOklab(intensity / 100);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !canUseWebGL()) {
      setFallback(true);
      return;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth || 420, host.clientHeight || 360);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    (renderer as THREE.WebGLRenderer & { transmissionResolutionScale?: number }).transmissionResolutionScale = 0.5;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = buildStudioEnvMap(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, (host.clientWidth || 420) / (host.clientHeight || 360), 0.1, 40);
    camera.position.set(0, 0.35, 6.2);

    // Subtle soft key + dual narrow rim lights
    const key = new THREE.DirectionalLight('#FFFFFF', 2.0);
    key.position.set(4, 6, 5);
    scene.add(key);

    const rimLeft = new THREE.DirectionalLight('#2DD4BF', 1.9);
    rimLeft.position.set(-5, 2, 1);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight('#818CF8', 1.5);
    rimRight.position.set(5, 1, -3);
    scene.add(rimRight);

    const group = new THREE.Group();
    scene.add(group);

    // Sculpted beveled prism shape shared by all 18 glass pieces
    const shape = new THREE.Shape();
    shape.moveTo(-0.34, -0.44);
    shape.lineTo(0.34, -0.44);
    shape.lineTo(0.42, 0.44);
    shape.lineTo(-0.42, 0.44);
    shape.closePath();

    const prismGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    prismGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(severityColorOklab(intensity / 100)),
      metalness: 0.06,
      roughness: 0.12,
      transmission: 0.86,
      thickness: 1.15,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.55,
    });

    const coreGeo = new THREE.OctahedronGeometry(0.46, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(severityColorOklab(intensity / 100)),
      emissive: new THREE.Color(severityColorOklab(intensity / 100)),
      emissiveIntensity: 0.48,
      roughness: 0.25,
      metalness: 0.4,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    const initialTargets = buildPoseTargets(stateRef.current.pose);
    const meshes: THREE.Mesh[] = [];
    for (let i = 0; i < PRISM_COUNT; i++) {
      const m = new THREE.Mesh(prismGeo, glassMat);
      m.position.copy(initialTargets[i].pos);
      m.quaternion.copy(initialTargets[i].quat);
      m.scale.copy(initialTargets[i].scale);
      group.add(m);
      meshes.push(m);
    }

    const poseCache: Record<BeaconPose, PoseTarget[]> = {
      calm: buildPoseTargets('calm'),
      advisory: buildPoseTargets('advisory'),
      emergency: buildPoseTargets('emergency'),
    };

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      const w = host.clientWidth || 420;
      const h = host.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const targetColor = new THREE.Color();
    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const { pose: p, intensity: inten } = stateRef.current;
      const tNorm = inten / 100;
      targetColor.set(severityColorOklab(tNorm));
      glassMat.color.lerp(targetColor, 0.08);
      coreMat.color.lerp(targetColor, 0.08);
      coreMat.emissive.lerp(targetColor, 0.08);
      rimLeft.color.lerp(targetColor, 0.08);

      const targets = poseCache[p];
      const lerpAlpha = reduceMotion ? 1 : 0.085;
      for (let i = 0; i < PRISM_COUNT; i++) {
        meshes[i].position.lerp(targets[i].pos, lerpAlpha);
        meshes[i].quaternion.slerp(targets[i].quat, lerpAlpha);
        meshes[i].scale.lerp(targets[i].scale, lerpAlpha);
      }

      if (!reduceMotion) {
        const spinSpeed = p === 'emergency' ? 0.58 : p === 'advisory' ? 0.34 : 0.2;
        group.rotation.y += dt * spinSpeed;
        group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0.22 + pointerY * 0.22, 0.06);
        group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, -pointerX * 0.14, 0.06);
        coreMesh.rotation.y = -elapsed * 0.6;
        coreMesh.position.y = Math.sin(elapsed * 1.6) * 0.08;
      }

      renderer.render(scene, camera);
      if (!reduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    renderFrame(performance.now());
    const staticTimer = reduceMotion
      ? window.setInterval(() => renderFrame(performance.now()), 200)
      : null;

    return () => {
      cancelAnimationFrame(rafId);
      if (staticTimer) window.clearInterval(staticTimer);
      host.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      ro.disconnect();
      prismGeo.dispose();
      coreGeo.dispose();
      glassMat.dispose();
      coreMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 280 280" className="h-64 w-64">
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const r = pose === 'emergency' ? (i % 2 === 0 ? 96 : 64) : pose === 'advisory' ? 84 : 68 + (i % 3) * 14;
            const x = 140 + Math.cos(a) * r;
            const y = 140 + Math.sin(a) * r;
            return (
              <rect
                key={i}
                x={x - 9}
                y={y - 18}
                width={18}
                height={36}
                rx={4}
                fill={accentHex}
                fillOpacity={0.28 + (i % 3) * 0.14}
                stroke={accentHex}
                strokeOpacity={0.75}
                transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`}
              />
            );
          })}
          <circle cx={140} cy={140} r={24} fill={accentHex} fillOpacity={0.65} />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`relative w-full h-[310px] sm:h-[360px] select-none ${className}`}
      aria-label={`Interactive 3D glass safety beacon in ${pose} mode`}
    />
  );
};
