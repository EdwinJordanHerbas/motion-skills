import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/*
 * Composición de un plano renderizado en Blender (scripts/blender_plano.py deja una imagen por fotograma en
 * public/<raiz>/<dir>/0000.jpg). Blender pone los objetos, la luz y el desenfoque; aquí va el acabado que une
 * todos los planos de un vídeo: brillo sumado, tinte, polvo, trama, viñeta y grano. Y encima, los rótulos.
 *
 *   <Plano dir="boton" f={f - 170} n={70} tinte="linear-gradient(...)">
 *     <Polvo f={f} />
 *     ...rótulos...
 *   </Plano>
 *   <Grano f={f} />      una sola vez, encima de todo el vídeo
 *
 * Reglas y medidas en references/blender-remotion.md.
 */
const n4 = (n: number) => String(n).padStart(4, '0');
const azar = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type PlanoProps = {
  dir: string; // carpeta del plano dentro de public/<raiz>
  f: number; // fotograma local del plano
  n: number; // cuántos fotogramas tiene
  raiz?: string;
  ext?: 'jpg' | 'png';
  ancho?: number;
  alto?: number;
  brillo?: number; // 0.3 normal; 0.5-0.6 si hay una ventana o una pantalla que deslumbra
  filtro?: string;
  tinte?: string; // degradado en soft-light: lo que iguala el color entre planos
  vin?: string;
  estilo?: React.CSSProperties; // para barridos: blur + translateX sobre la imagen
  children?: React.ReactNode;
};
export const Plano: React.FC<PlanoProps> = ({dir, f, n, raiz = 'b3d', ext = 'jpg', ancho = 1080, alto = 1920, brillo = 0.32, filtro = 'saturate(1.15) contrast(1.05) brightness(1.05)', tinte, vin = 'rgba(40,10,70,0.32)', estilo, children}) => {
  const src = staticFile(`${raiz}/${dir}/${n4(Math.max(0, Math.min(n - 1, Math.round(f))))}.${ext}`);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={estilo}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: ancho, height: alto, filter: filtro}} />
        {/* el brillo: la misma imagen desenfocada y sumada (Eevee ya no trae «bloom») */}
        <Img src={src} style={{position: 'absolute', inset: 0, width: ancho, height: alto, filter: 'blur(28px) brightness(1.18) saturate(1.4)', mixBlendMode: 'screen', opacity: brillo}} />
      </AbsoluteFill>
      {tinte ? <div style={{position: 'absolute', inset: 0, background: tinte, mixBlendMode: 'soft-light'}} /> : null}
      {children}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, ${vin} 100%)`}} />
    </AbsoluteFill>
  );
};

// Un objeto renderizado con transparencia (PNG): va entre el fondo y el rótulo, o delante de él.
export const Capa: React.FC<{dir: string; f: number; n: number; raiz?: string; ancho?: number; alto?: number; brillo?: number; estilo?: React.CSSProperties}> = ({dir, f, n, raiz = 'b3d', ancho = 1080, alto = 1920, brillo = 0.25, estilo}) => {
  const src = staticFile(`${raiz}/${dir}/${n4(Math.max(0, Math.min(n - 1, Math.round(f))))}.png`);
  return (
    <AbsoluteFill style={estilo}>
      <Img src={src} style={{position: 'absolute', inset: 0, width: ancho, height: alto, filter: 'saturate(1.2) contrast(1.05)'}} />
      <Img src={src} style={{position: 'absolute', inset: 0, width: ancho, height: alto, filter: 'blur(26px) saturate(1.5)', mixBlendMode: 'screen', opacity: brillo}} />
    </AbsoluteFill>
  );
};

export const Grano: React.FC<{f: number; ancho?: number; alto?: number; k?: number}> = ({f, ancho = 1080, alto = 1920, k = 0.13}) => (
  <svg width={ancho} height={alto} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: k}}>
    <filter id="grano3d">
      <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={f % 30} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={ancho} height={alto} filter="url(#grano3d)" />
  </svg>
);

// Motas de polvo con luz, unas enfocadas y otras no: dan aire entre la cámara y el objeto.
export const Polvo: React.FC<{f: number; n?: number; color?: string; ancho?: number; alto?: number}> = ({f, n = 40, color = '255,255,255', ancho = 1080, alto = 1920}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const z = azar(i, 1);
      const x = ((azar(i, 2) * (ancho + 200) + f * (0.4 + z * 1.6)) % (ancho + 200)) - 100;
      const y = ((azar(i, 3) * (alto + 180) - f * (0.3 + z * 1.2) + (alto + 180) * 4) % (alto + 180)) - 90;
      const s = 3 + z * 16;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: `rgba(${color},${0.25 + 0.5 * (1 - z) * (0.6 + 0.4 * Math.sin(f / 7 + i))})`, filter: `blur(${z * 5}px)`}} />;
    })}
  </>
);

// Trama de puntos en las esquinas.
export const Trama: React.FC<{color?: string; k?: number}> = ({color = 'rgba(190,60,230,0.5)', k = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: k, backgroundImage: `radial-gradient(circle, ${color} 2.2px, transparent 2.8px)`, backgroundSize: '11px 11px', WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, transparent 55%, black 100%)', maskImage: 'radial-gradient(ellipse at 50% 50%, transparent 55%, black 100%)'}} />
);

// Bandas de cine: k de 0 a 1; alto es la fracción del cuadro que tapa cada una.
export const Bandas: React.FC<{k: number; alto?: number; color?: string}> = ({k, alto = 0.13, color = '#07040c'}) =>
  k > 0 ? (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: `${alto * k * 100}%`, background: color}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${alto * k * 100}%`, background: color}} />
    </>
  ) : null;
