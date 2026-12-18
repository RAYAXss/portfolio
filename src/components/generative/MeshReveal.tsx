import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cssColor } from '../three/cssColor';

/*
 * Reconstruction simulée d'un vrai fichier OBJ, pendant 3D de LatentReveal :
 * un nuage de bruit se range en voxels (structure grossière), puis le mesh
 * remplace les voxels de bas en haut (forme fine).
 * C'est une visualisation pédagogique, pas une ré-exécution de TRELLIS.
 */

const VOXEL = 0.085; // taille d'un voxel, pour un objet ramené à 2 unités
const SAMPLES = 14000;

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
/** Token CSS (sRGB) converti dans l'espace linéaire des matériaux éclairés */
const token = (name: string) => cssColor(name).convertSRGBToLinear();
const smooth = (x: number) => x * x * (3 - 2 * x);

interface MeshRevealProps {
  src: string;
  alt: string;
  /** Texte affiché si WebGL ou le fichier est indisponible */
  fallback: string;
  steps: number;
  /** Mode contrôlé ; sans cette prop, l'animation joue seule à l'entrée dans l'écran */
  step?: number;
  onStep?: (step: number) => void;
  replayKey?: number;
  wireframe?: boolean;
  duration?: number;
}

/** Fusionne l'OBJ en une géométrie lissée, centrée, de 2 unités de côté au plus */
const normalize = (object: THREE.Object3D): THREE.BufferGeometry => {
  const parts: THREE.BufferGeometry[] = [];
  object.traverse((o) => {
    if (o instanceof THREE.Mesh) parts.push(o.geometry);
  });
  const colored = parts.every((g) => g.hasAttribute('color'));
  parts.forEach((g) => {
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    if (!colored) g.deleteAttribute('color');
  });
  const raw = mergeGeometries(parts);
  if (!raw) throw new Error('OBJ sans mesh');
  const geometry = mergeVertices(raw);
  [...parts, raw].forEach((g) => g.dispose());
  geometry.computeVertexNormals();
  geometry.center();
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new THREE.Vector3());
  const k = 2 / Math.max(size.x, size.y, size.z);
  geometry.scale(k, k, k);
  geometry.computeBoundingBox();
  return geometry;
};

/** Cellules de la grille traversées par la surface */
const voxelize = (mesh: THREE.Mesh): THREE.Vector3[] => {
  const sampler = new MeshSurfaceSampler(mesh).build();
  const cells = new Map<string, THREE.Vector3>();
  const p = new THREE.Vector3();
  for (let i = 0; i < SAMPLES; i++) {
    sampler.sample(p);
    p.divideScalar(VOXEL).round();
    const key = `${p.x},${p.y},${p.z}`;
    if (!cells.has(key)) cells.set(key, p.clone().multiplyScalar(VOXEL));
  }
  return [...cells.values()];
};

const MeshReveal: React.FC<MeshRevealProps> = ({
  src,
  alt,
  fallback,
  steps,
  step,
  onStep,
  replayKey = 0,
  wireframe = false,
  duration = 5000,
}) => {
  const reduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);
  const [autoStep, setAutoStep] = useState(reduced ? steps : 0);
  const shown = step ?? autoStep;
  const controlled = step !== undefined;

  // Lu par la boucle de rendu sans recréer la scène
  const view = useRef({ progress: shown / steps, wireframe });
  const renderRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    view.current = { progress: shown / steps, wireframe };
    renderRef.current?.();
  }, [shown, steps, wireframe]);

  useEffect(() => {
    onStep?.(shown);
  }, [shown, onStep]);

  // Lecture automatique, une fois l'objet chargé et visible
  useEffect(() => {
    if (controlled || reduced || !ready || !seen) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = clamp01((now - t0) / duration);
      setAutoStep(Math.round(p * steps));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [controlled, reduced, ready, seen, duration, steps, replayKey]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    renderer.domElement.className = 'block w-full h-full cursor-grab active:cursor-grabbing';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2, 4, 3);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8078, 1.6), key);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.9, 4.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 1.6;
    // Glisser verticalement au doigt doit continuer à faire défiler la page
    renderer.domElement.style.touchAction = 'pan-y';

    const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const meshMat = new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, clippingPlanes: [clip] });
    const wireMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55, clippingPlanes: [clip] });
    const boxGeo = new THREE.BoxGeometry(VOXEL * 0.9, VOXEL * 0.9, VOXEL * 0.9);
    const boxMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    const disposables: { dispose: () => void }[] = [meshMat, wireMat, boxGeo, boxMat];

    const applyColors = () => {
      boxMat.color.copy(token('--accent'));
      wireMat.color.copy(token('--content'));
      meshMat.color.copy(meshMat.vertexColors ? new THREE.Color(0xffffff) : token('--accent-2'));
    };

    /** Pose l'état `t` ∈ [0,1] : bruit → voxels (0–0,5) → mesh (0,5–1) */
    let pose: ((t: number) => void) | null = null;
    let wire: THREE.LineSegments | null = null;
    let disposed = false;

    new OBJLoader().load(
      src,
      (object) => {
        if (disposed) return;
        try {
          const geometry = normalize(object);
          const wireGeo = new THREE.WireframeGeometry(geometry);
          disposables.push(geometry, wireGeo);
          meshMat.vertexColors = geometry.hasAttribute('color');
          const mesh = new THREE.Mesh(geometry, meshMat);
          wire = new THREE.LineSegments(wireGeo, wireMat);
          const cells = voxelize(mesh);
          const voxels = new THREE.InstancedMesh(boxGeo, boxMat, cells.length);
          voxels.frustumCulled = false;
          disposables.push(voxels);
          const noise = cells.map(() => new THREE.Vector3().randomDirection().multiplyScalar(1.5 * Math.cbrt(Math.random())));
          const lag = cells.map(() => Math.random() * 0.4);
          scene.add(mesh, wire, voxels);

          const { min, max } = geometry.boundingBox!;
          const matrix = new THREE.Matrix4();
          const p = new THREE.Vector3();
          pose = (t) => {
            const gather = clamp01(t / 0.5);
            const refine = clamp01((t - 0.5) / 0.5);
            const level = min.y - VOXEL + (max.y - min.y + 2 * VOXEL) * refine;
            clip.constant = level;
            mesh.visible = refine > 0;
            voxels.visible = refine < 1;
            cells.forEach((cell, i) => {
              const e = smooth(clamp01((gather - lag[i]) / (1 - lag[i])));
              p.lerpVectors(noise[i], cell, e);
              const s = (0.45 + 0.55 * e) * (refine > 0 ? clamp01((cell.y - level) / VOXEL + 0.5) : 1);
              matrix.makeScale(s, s, s).setPosition(p);
              voxels.setMatrixAt(i, matrix);
            });
            voxels.instanceMatrix.needsUpdate = true;
          };
          applyColors();
          setReady(true);
          if (reduced) renderStatic();
        } catch {
          setFailed(true);
        }
      },
      undefined,
      () => !disposed && setFailed(true),
    );

    let current = view.current.progress;
    let posed = -1;
    const draw = (dt: number) => {
      const target = view.current.progress;
      current = reduced || Math.abs(target - current) < 0.001 ? target : current + (target - current) * Math.min(1, dt * 9);
      if (pose && current !== posed) {
        pose(current);
        posed = current;
      }
      if (wire) wire.visible = view.current.wireframe && current > 0.5;
      renderer.render(scene, camera);
    };
    const renderStatic = () => draw(0);

    let last = performance.now();
    let raf = 0;
    let visible = false;
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
      last = now;
      controls.update(dt);
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      if (reduced || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderStatic();
    };
    controls.update();
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    if (reduced) {
      renderRef.current = renderStatic;
      controls.addEventListener('change', renderStatic);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.35) setSeen(true);
        if (visible) start();
        else stop();
      },
      { threshold: [0, 0.35] },
    );
    io.observe(host);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    const mo = new MutationObserver(() => {
      applyColors();
      if (reduced) renderStatic();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      disposed = true;
      stop();
      renderRef.current = null;
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.forceContextLoss();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [src, reduced]);

  if (failed) {
    return <p className="flex items-center justify-center h-full p-6 text-center text-sm text-content-muted">{fallback}</p>;
  }
  return <div ref={hostRef} role="img" aria-label={alt} className="w-full h-full" />;
};

export default MeshReveal;
