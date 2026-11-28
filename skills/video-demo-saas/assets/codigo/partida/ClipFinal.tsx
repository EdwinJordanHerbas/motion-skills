import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import '../marca'; // carga las fuentes

/*
 * Un clip tal como lo saca el producto anunciado en su plan gratuito (sus especificaciones de salida y su HTML de
 * plantillas), a 720 × 1280 (escala de plantilla 1). Cambia estas medidas por las del producto del usuario:
 * - sale de la grabación 16:9 del directo (partida.mp4, que ya lleva el logo que pone OBS arriba a la derecha);
 * - formato «centro»: el juego entero en el centro con franjas de tinta del 34,2 %; el logo de OBS sigue dentro;
 * - formato «original»: recorte vertical que cubre el 9:16; el recorte deja fuera el logo de OBS y el clip lleva
 *   el suyo (marca-agua.png) arriba a la izquierda, al 6 % y al 15 %;
 * - portada con el título los 3 primeros segundos (se funde en 0,4 s), centrada al 22 % del alto;
 * - banner con el @usuario todo el clip, al 68 %;
 * - subtítulos «Clásico»: Arial negrita, blanco con borde negro, abajo por encima del banner.
 * Cada clip se renderiza aparte a MP4 y el vídeo principal lo usa como archivo, así que el clip que se ve en el
 * móvil 2D, en el 3D y en el directo son las mismas imágenes.
 */

type Plantilla = 'placa' | 'naranja' | 'limpia' | 'sin';
export type DatosClip = {
  desde: number; // fotograma de la grabación donde empieza el clip
  formato: 'centro' | 'original';
  plantilla: Plantilla;
  titulo?: string;
  subtitulos: [number, number, string][]; // [desde, hasta, texto] en fotogramas del clip
  fin?: number; // fotograma del clip en que el juego saca su propio rótulo: los subtítulos se retiran antes
};

export const CLIPS: DatosClip[] = [
  {desde: 240, formato: 'centro', plantilla: 'placa', titulo: 'Cuando por fin sale la jugada', fin: 144, subtitulos: [[4, 44, 'Venga, venga…'], [46, 88, '¡Espera, que sale, que sale!'], [90, 140, '¡Por dentro! ¡Primero!']]},
  {desde: 50, formato: 'original', plantilla: 'naranja', titulo: 'Por dentro y pasa', subtitulos: [[4, 40, 'Mira, mira…'], [42, 82, 'Por dentro… ¡y pasa!'], [86, 130, 'Uno menos.'], [134, 180, 'A por el siguiente.']]},
  {desde: 160, formato: 'centro', plantilla: 'limpia', titulo: 'Tercero con una vuelta', subtitulos: [[4, 50, 'Tercero, queda una vuelta.'], [54, 100, 'Aquí, aquí… ¡dentro!'], [104, 180, 'Segundo. Vamos.']]},
  {desde: 220, formato: 'original', plantilla: 'sin', fin: 164, subtitulos: [[4, 56, 'Última vuelta, no la líes.'], [60, 106, 'Última curva…'], [110, 180, '¡PRIMEROOO!']]},
  {desde: 0, formato: 'original', plantilla: 'placa', titulo: 'Así se entra en la curva', subtitulos: [[4, 48, 'Mira cómo entra en la curva.'], [52, 94, 'Sin tocar el freno.'], [96, 150, '¡Y dentro!']]},
];

const W = 720;
const H = 1280;
const TINTA = '#11100e';
const PAPEL = '#f4f2ec';
const NARANJA = '#ff4f00';
const TIT = "'Big Shoulders', 'Arial Narrow', sans-serif";

/* ---------- plantillas.html, a escala 1 ---------- */

const pieza = (pl: Plantilla, tipo: 'portada' | 'banner'): React.CSSProperties => {
  const base: React.CSSProperties = {boxSizing: 'border-box', fontFamily: TIT, fontWeight: 900, fontVariationSettings: "'opsz' 72", lineHeight: 1, overflowWrap: 'anywhere', ...(tipo === 'portada' ? {maxWidth: 620, fontSize: 54} : {fontSize: 26, whiteSpace: 'nowrap'})};
  if (pl === 'placa')
    return {...base, borderLeft: `${tipo === 'portada' ? 8 : 5}px solid ${NARANJA}`, background: `rgba(17,16,14,${tipo === 'portada' ? 0.86 : 0.72})`, color: PAPEL, letterSpacing: '0.01em', textTransform: 'uppercase', ...(tipo === 'portada' ? {padding: '16px 22px 18px', lineHeight: 0.98} : {padding: '8px 14px 8px 11px'})};
  if (pl === 'naranja')
    return {...base, background: NARANJA, color: TINTA, letterSpacing: '0.01em', textAlign: 'center', textTransform: 'uppercase', ...(tipo === 'portada' ? {padding: '16px 24px 18px', borderBottom: `8px solid ${TINTA}`, lineHeight: 0.98} : {padding: '8px 14px'})};
  return {...base, padding: '6px 10px', color: PAPEL, fontWeight: 800, WebkitTextStroke: `${tipo === 'portada' ? 7 : 5}px ${TINTA}`, paintOrder: 'stroke fill', textAlign: 'center', textShadow: '0 4px 10px rgba(17,16,14,0.55)', ...(tipo === 'portada' ? {lineHeight: 1.04} : {})};
};

/** una pieza centrada en x y con su centro a la altura y */
const Centrada: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: 'translateY(-50%)'}}>{children}</div>
);

export const ClipFinal: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame();
  const c = CLIPS[n];
  const centro = c.formato === 'centro';
  const juegoH = (W * 9) / 16; // 405
  const cubreW = (H * 16) / 9; // 2275,6
  const portada = f < 90 ? 1 : Math.max(0, 1 - (f - 90) / 12);
  // dos textos encima (el «¡Victoria!» del juego y el subtítulo) delatan que el clip es un montaje
  const sub = f < (c.fin ?? Infinity) ? c.subtitulos.find(([a, b]) => f >= a && f < b) : undefined;
  return (
    <AbsoluteFill style={{background: TINTA, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('juego/partida.mp4')}
        startFrom={c.desde}
        muted
        style={centro ? {position: 'absolute', left: 0, top: (H - juegoH) / 2, width: W, height: juegoH} : {position: 'absolute', left: -(cubreW - W) / 2, top: 0, width: cubreW, height: H}}
      />
      {/* subtítulos «Clásico»: el texto de lo que se dice, una frase cada vez */}
      {sub ? (
        <div style={{position: 'absolute', left: 40, right: 40, bottom: H - 818, textAlign: 'center', fontFamily: "Arial, 'Liberation Sans', sans-serif", fontWeight: 700, fontSize: 40, lineHeight: 1.18, color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill'}}>{sub[2]}</div>
      ) : null}
      {c.plantilla !== 'sin' && c.titulo && portada > 0 ? (
        <Centrada y={H * 0.22}>
          <div style={{...pieza(c.plantilla, 'portada'), opacity: portada}}>{c.titulo}</div>
        </Centrada>
      ) : null}
      {c.plantilla !== 'sin' ? (
        <Centrada y={H * 0.68}>
          <div style={pieza(c.plantilla, 'banner')}>@tucanal</div>
        </Centrada>
      ) : null}
      {/* la marca de agua va la última, así que nada la tapa; en «centro» ya la lleva la imagen de OBS */}
      {!centro ? <Img src={staticFile('marca/marca-agua.png')} style={{position: 'absolute', left: W * 0.06, top: H * 0.15, width: (W * 180) / 1080}} /> : null}
      {/* datos de ejemplo (canal, frases, partida): sello discreto, innegociable de la skill */}
      <div style={{position: 'absolute', right: 30, top: 56, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 18, color: 'rgba(244,242,236,0.8)', border: '1.5px solid rgba(244,242,236,0.55)', padding: '3px 8px', background: 'rgba(17,16,14,0.25)'}}>Ejemplo</div>
    </AbsoluteFill>
  );
};
