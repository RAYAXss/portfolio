import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/*
 * Débruitage simulé d'une vraie image générée (Ondine) :
 * à l'étape k/N, l'image est d'abord très floue (composition basse fréquence),
 * puis les détails arrivent pendant que le bruit gaussien s'efface.
 * C'est une visualisation pédagogique du sampling, pas une ré-exécution du modèle.
 */

const SIZE = 480; // taille par défaut (carré)
const NOISE_SEED = 1337;

/** σ(t) : part de bruit restante, t ∈ [0,1] (0 = bruit pur, 1 = image finale) */
const sigma = (t: number) => Math.pow(1 - t, 1.7);

/** Bruit gaussien déterministe (Box-Muller sur un PRNG mulberry32) */
function makeNoise(len: number): Float32Array {
  let a = NOISE_SEED;
  const rand = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 2) {
    const u = Math.max(rand(), 1e-7);
    const v = rand();
    const r = Math.sqrt(-2 * Math.log(u));
    out[i] = r * Math.cos(2 * Math.PI * v);
    if (i + 1 < len) out[i + 1] = r * Math.sin(2 * Math.PI * v);
  }
  return out;
}

interface LatentRevealProps {
  src: string;
  alt: string;
  steps?: number;
  /** Mode contrôlé : étape affichée (0..steps). Sans cette prop, l'animation joue seule à l'entrée dans l'écran. */
  step?: number;
  /** Démarrage différé (ex. attendre la fin de l'intro) */
  start?: boolean;
  /** Durée totale du débruitage automatique, en ms */
  duration?: number;
  onStep?: (step: number) => void;
  /** Changer cette valeur rejoue le débruitage automatique */
  replayKey?: number;
  /** Taille du canvas en px (l'image est recadrée en « cover ») */
  width?: number;
  height?: number;
  /** Attente avant le débruitage automatique, en ms */
  delay?: number;
  className?: string;
}

const LatentReveal: React.FC<LatentRevealProps> = ({
  src,
  alt,
  steps = 25,
  step,
  start = true,
  duration = 1800,
  onStep,
  replayKey = 0,
  width = SIZE,
  height = SIZE,
  delay = 0,
  className = '',
}) => {
  const W = width;
  const H = height;
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const noiseRef = useRef<Float32Array | null>(null);
  const smallRef = useRef<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [autoStep, setAutoStep] = useState(0);
  const [visible, setVisible] = useState(false);

  const controlled = step !== undefined;
  const shown = reduced ? steps : controlled ? step : autoStep;

  // Chargement de l'image source
  useEffect(() => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
  }, [src]);

  // Dessin d'une étape
  const draw = useCallback(
    (k: number) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const t = Math.min(Math.max(k / steps, 0), 1);
      // Recadrage « cover » : portion de l'image source au ratio du canvas
      const ratio = W / H;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const sw = iw / ih > ratio ? ih * ratio : iw;
      const sh = iw / ih > ratio ? ih : iw / ratio;
      // Ancré en haut : les captures d'écran portent leur contenu utile en haut (barre de titre, nav)
      const sx = (iw - sw) / 2;
      const sy = 0;

      if (t >= 1) {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
        return;
      }

      // Basses fréquences d'abord : on réduit puis on agrandit (flou de composition)
      const res = Math.round(6 + Math.pow(t, 2.2) * (W - 6));
      const resH = Math.max(4, Math.round((res * H) / W));
      if (!smallRef.current) smallRef.current = document.createElement('canvas');
      const small = smallRef.current;
      small.width = res;
      small.height = resH;
      const sctx = small.getContext('2d');
      if (!sctx) return;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(img, sx, sy, sw, sh, 0, 0, res, resH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(small, 0, 0, res, resH, 0, 0, W, H);

      // Bruit gaussien qui s'efface selon σ(t)
      if (!noiseRef.current || noiseRef.current.length !== W * H * 3) noiseRef.current = makeNoise(W * H * 3);
      const noise = noiseRef.current;
      const s = sigma(t);
      const keep = 1 - s;
      const frame = ctx.getImageData(0, 0, W, H);
      const px = frame.data;
      for (let i = 0, j = 0; i < px.length; i += 4, j += 3) {
        px[i] = keep * px[i] + s * (128 + 70 * noise[j]);
        px[i + 1] = keep * px[i + 1] + s * (128 + 70 * noise[j + 1]);
        px[i + 2] = keep * px[i + 2] + s * (128 + 70 * noise[j + 2]);
      }
      ctx.putImageData(frame, 0, 0);
    },
    [steps, W, H],
  );

  useEffect(() => {
    if (loaded) draw(shown);
    onStep?.(shown);
  }, [loaded, shown, draw, onStep]);

  // Lecture automatique quand le canvas entre dans l'écran
  useEffect(() => {
    if (controlled) return;
    const el = canvasRef.current;
    if (!el) return;
    // Une seule lecture automatique : la visibilité est verrouillée à true
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [controlled]);

  useEffect(() => {
    if (controlled || reduced || !loaded || !visible || !start) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(Math.max((now - t0) / duration, 0), 1);
      // Ease-out doux : les premières étapes vont vite, les dernières affinent
      const eased = 1 - Math.pow(1 - p, 2);
      setAutoStep(Math.round(eased * steps));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setAutoStep(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // replayKey relance l'animation (bouton « rejouer » du parent)
  }, [controlled, reduced, loaded, visible, start, duration, steps, replayKey, delay]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        role="img"
        aria-label={alt}
        className="block w-full h-auto bg-surface-2"
        style={{ aspectRatio: `${W} / ${H}` }}
      />
    </div>
  );
};

export default LatentReveal;
