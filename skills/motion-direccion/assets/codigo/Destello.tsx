import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {c01} from './marca';

/*
 * Destello · 1080 × 1920 · 34 fotogramas, fondo transparente. Se renderiza aparte a WebM VP9 con alfa
 * (public/recursos/destello.webm) y se usa encima de cualquier vídeo con <OffthreadVideo transparent>.
 *
 * v2: un reflejo anamórfico de lente, nada más. La versión anterior (anillo de choque y 46 chispas)
 * se leía como una explosión de plantilla. Una lente de verdad da una raya horizontal fina con el
 * núcleo casi blanco, un halo cálido y dos reflejos fantasma en la diagonal opuesta, y se apaga rápido.
 */
const CX = 476;
const CY = 740;

export const Destello: React.FC = () => {
  const f = useCurrentFrame();
  const sube = c01(f / 2);
  const cae = Math.exp(-Math.max(0, f - 2) / 6);
  const k = sube * cae;
  const ancho = 900 + 900 * c01(f / 10);
  return (
    <AbsoluteFill style={{background: 'transparent'}}>
      {/* halo suave */}
      <div style={{position: 'absolute', left: CX - 260, top: CY - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,214,170,0.55), rgba(255,120,40,0.18) 55%, rgba(255,79,0,0))', opacity: k}} />
      {/* raya anamórfica: núcleo fino y casi blanco, envoltura cálida más ancha */}
      <div style={{position: 'absolute', left: CX - ancho / 2, top: CY - 22, width: ancho, height: 44, background: 'radial-gradient(closest-side, rgba(255,190,140,0.55), rgba(255,120,50,0.15) 60%, rgba(255,79,0,0))', opacity: k, filter: 'blur(4px)'}} />
      <div style={{position: 'absolute', left: CX - ancho * 0.4, top: CY - 2, width: ancho * 0.8, height: 4, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,247,236,0.95) 50%, rgba(255,255,255,0))', opacity: k}} />
      {/* reflejos fantasma: círculos tenues en la línea que cruza el centro de la imagen */}
      {[0.55, 1.35].map((t, i) => (
        <div key={i} style={{position: 'absolute', left: CX + (540 - CX) * t * 2 - 40 - 30 * i, top: CY + (960 - CY) * t * 2 - 40 - 30 * i, width: 80 + 60 * i, height: 80 + 60 * i, borderRadius: '50%', border: '2px solid rgba(255,200,160,0.25)', background: 'radial-gradient(closest-side, rgba(255,170,120,0.10), rgba(255,170,120,0))', opacity: k * 0.8}} />
      ))}
    </AbsoluteFill>
  );
};
