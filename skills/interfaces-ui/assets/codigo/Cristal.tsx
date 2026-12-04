/*
 * «Cristal líquido» r2 · pieza horizontal (1920 × 1080, 30 fps, 24 s) hecha con el kit de interfaces-ui.
 * Criterio: una foto de verdad, una sola idea por plano, un titular por plano en la columna izquierda y el cristal
 * donde tiene sentido, en los controles. El cristal refracta la foto que tiene detrás (copia aumentada, canto más
 * aumentado que el centro, brillo en el borde), nunca destapa texto. Un único momento «líquido»: la píldora de la
 * barra de pestañas, que se estira entre pestañas, y la cápsula final que se abre en el cierre.
 */
import React from 'react';
import {AbsoluteFill, Easing, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {c01, DeslizadorGrueso, Icono, Interruptor, mix, p, pap, sp, texto, Toque, serif} from './ui';
import {SANS} from './estilo';

export const W = 1920;
export const H = 1080;
export const FRAMES = 720;

/* curvas medidas (movimiento-medido.md) */
const ENTRA = Easing.bezier(0.2, 0.8, 0.2, 1);
const CAMARA = Easing.bezier(0.65, 0, 0.35, 1);
const SALE = Easing.bezier(0.719, 0, 0.923, 0.997);
const LLEGA = Easing.bezier(0.25, 1.08, 0.67, 0.98);

/* ---------- momentos ---------- */
const T1 = 12; // titular 1
const A_ENTRA = 26;
const TOQUE_INT = 96;
const ARRASTRA = [120, 156] as const;
const PLANO2 = 168; // la tarjeta sube y entran las otras dos
const T2 = 176;
const B_ENTRA = 196;
const C_ENTRA = 203;
const TOQUE_PLAY = 240;
const TOQUE_RELOJ = 284;
const PLANO3 = 330;
const T3 = 344;
const BARRA = 350;
const PESTANAS = [384, 420];
const AVISO = 444;
const RECOGE = 482;
const CAPSULA = 492;
const GOLPE = 510;
const LEMA = 526;
const FIRMA = 586;

/* ---------- geometría: cada cristal es una caja que el SVG (refracción) y el HTML (contenido) comparten ---------- */
type Caja = {x: number; y: number; w: number; h: number; r: number; o: number; s: number};
const entra = (f: number, a: number, dy = 70) => {
  const t = ENTRA(c01((f - a) / 30));
  return {dy: dy * (1 - t), o: c01((f - a) / 9), s: 0.96 + 0.04 * t};
};
const sale = (f: number, a: number, dx = 0, dy = 0) => {
  const t = SALE(c01((f - a) / 14));
  return {dx: dx * t, dy: dy * t, o: 1 - t, s: 1 - 0.06 * t};
};

const cajaA = (f: number): Caja => {
  const e = entra(f, A_ENTRA, 90);
  const sube = CAMARA(c01((f - PLANO2) / 36));
  const s = sale(f, PLANO3, 160);
  return {x: 1100 + s.dx, y: mix(372, 170, sube) + e.dy, w: 620, h: 330, r: 56, o: e.o * s.o, s: e.s * s.s};
};
const cajaB = (f: number): Caja => {
  const e = entra(f, B_ENTRA);
  const s = sale(f, PLANO3 + 3, 160);
  return {x: 1100 + s.dx, y: 530 + e.dy, w: 300, h: 330, r: 48, o: e.o * s.o, s: e.s * s.s};
};
const cajaC = (f: number): Caja => {
  const e = entra(f, C_ENTRA);
  const s = sale(f, PLANO3 + 6, 160);
  return {x: 1420 + s.dx, y: 530 + e.dy, w: 300, h: 330, r: 48, o: e.o * s.o, s: e.s * s.s};
};
const cajaBarra = (f: number): Caja => {
  const e = entra(f, BARRA, 80);
  const s = sale(f, RECOGE + 4, 0, 60);
  return {x: 1060, y: 650 + e.dy + s.dy, w: 700, h: 136, r: 68, o: e.o * s.o, s: e.s * s.s};
};
const cajaAviso = (f: number): Caja => {
  const t = ENTRA(c01((f - AVISO) / 24));
  const s = sale(f, RECOGE, 0, -50);
  return {x: 1060, y: 330 - 40 * (1 - t) + s.dy, w: 700, h: 176, r: 44, o: c01((f - AVISO) / 8) * s.o, s: (0.97 + 0.03 * t) * s.s};
};
/* la cápsula del cierre: nace en el centro y en el golpe se abre hasta ser el cuadro */
const cajaCapsula = (f: number): Caja => {
  const nace = pap(f, CAPSULA);
  const abre = LLEGA(c01((f - GOLPE) / 22));
  const w = mix(420 * nace, W + 40, abre);
  const h = mix(132 * nace, H + 40, abre);
  return {x: 960 - w / 2, y: 540 - h / 2, w, h, r: mix(66, 0, abre), o: c01((f - CAPSULA) / 5), s: 1};
};

/* ---------- la foto, con su deriva lenta: el cristal refracta esta misma foto ---------- */
const fotoT = (f: number) => {
  const s = 1.1 + 0.05 * (f / FRAMES);
  const dx = -30 * (f / FRAMES);
  return `translate(${960 + dx} 540) scale(${s}) translate(-960 -540)`;
};

const Refraccion: React.FC<{id: string; c: Caja; tono?: number}> = ({id, c, tono = 0.34}) => {
  if (c.o <= 0.003 || c.w < 2) return null;
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h / 2;
  const r = Math.min(c.r, c.h / 2, c.w / 2);
  const caja = `translate(${cx} ${cy}) scale(${c.s}) translate(${-cx} ${-cy})`;
  const aumenta = (k: number) => `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`;
  return (
    <g opacity={c.o} transform={caja}>
      <defs>
        <clipPath id={`${id}-forma`}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={r} />
        </clipPath>
        <mask id={`${id}-canto`} maskUnits="userSpaceOnUse" x={c.x - 40} y={c.y - 40} width={c.w + 80} height={c.h + 80}>
          <rect x={c.x + 12} y={c.y + 12} width={c.w - 24} height={c.h - 24} rx={Math.max(0, r - 12)} fill="none" stroke="#fff" strokeWidth={26} filter="url(#suave)" />
        </mask>
        <linearGradient id={`${id}-filo`} x1={c.x} y1={c.y} x2={c.x + c.w} y2={c.y + c.h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity={0.85} />
          <stop offset="0.45" stopColor="#fff" stopOpacity={0.14} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.45} />
        </linearGradient>
      </defs>
      {/* sombra suave debajo */}
      <rect x={c.x} y={c.y + 24} width={c.w} height={c.h} rx={r} fill="#05030c" opacity={0.38} filter="url(#sombra)" />
      <g clipPath={`url(#${id}-forma)`}>
        {/* el centro: la foto un poco aumentada y más luminosa */}
        <g transform={aumenta(1.07)} filter="url(#esmerilado)">
          <use href="#foto" />
        </g>
        {/* el canto: mucho más aumentado, como el borde grueso de una lente */}
        <g mask={`url(#${id}-canto)`}>
          <g transform={aumenta(1.32)} filter="url(#cristal)">
            <use href="#foto" />
          </g>
        </g>
        <rect x={c.x} y={c.y} width={c.w} height={c.h} fill="#120c26" opacity={tono} />
        <rect x={c.x} y={c.y} width={c.w} height={c.h * 0.5} fill="url(#reflejo)" />
      </g>
      <rect x={c.x + 0.75} y={c.y + 0.75} width={c.w - 1.5} height={c.h - 1.5} rx={r} fill="none" stroke={`url(#${id}-filo)`} strokeWidth={1.5} />
    </g>
  );
};

/* ---------- titulares: un piso por plano, cada palabra sube tras su borde ---------- */
const Palabra: React.FC<{f: number; a: number; children: React.ReactNode; estilo: React.CSSProperties}> = ({f, a, children, estilo}) => {
  const t = ENTRA(c01((f - a) / 30));
  const b = 5 * (1 - c01((f - a) / 12));
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - t) * 105}%)`, opacity: c01((f - a) / 4), filter: `blur(${b}px)`, ...estilo}}>{children}</span>
    </span>
  );
};
const Titular: React.FC<{f: number; a: number; fin: number; antes: string; uno: string; dos: string; grande?: number}> = ({f, a, fin, antes, uno, dos, grande = 150}) => {
  if (f < a || f > fin + 14) return null;
  const s = sale(f, fin, 0, -40);
  return (
    <div style={{position: 'absolute', left: 150, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: s.o, transform: `translateY(${s.dy}px)`}}>
      <div style={{...texto(30, 'rgba(255,255,255,0.62)', 600, 0.02), marginBottom: 26}}>
        <Palabra f={f} a={a} estilo={{}}>
          {antes}
        </Palabra>
      </div>
      <div style={{...texto(grande, '#ffffff', 700, -0.045), lineHeight: 0.98}}>
        <Palabra f={f} a={a + 4} estilo={{}}>
          {uno}
        </Palabra>
      </div>
      <div style={{...serif(grande * 1.1, '#ffe2f3'), lineHeight: 1.04}}>
        <Palabra f={f} a={a + 9} estilo={{}}>
          {dos}
        </Palabra>
      </div>
    </div>
  );
};

/* ---------- contenido de cada cristal ---------- */
const Dentro: React.FC<{c: Caja; children: React.ReactNode}> = ({c, children}) =>
  c.o <= 0.003 ? null : (
    <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, opacity: c.o, transform: `scale(${c.s})`, transformOrigin: '50% 50%'}}>{children}</div>
  );

const ACENTO = '#ff8fcf';
const AZUL = '#8fd8ff';

const TarjetaLuces: React.FC<{f: number}> = ({f}) => {
  const v = mix(0.3, 0.82, CAMARA(c01((f - ARRASTRA[0]) / (ARRASTRA[1] - ARRASTRA[0]))));
  const activo = c01((f - ARRASTRA[0] + 4) / 4) * (1 - c01((f - ARRASTRA[1] - 2) / 6));
  const on = sp(f, TOQUE_INT, 14, 170);
  return (
    <>
      <div style={{position: 'absolute', left: 40, top: 46, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 64, height: 64, borderRadius: 20, background: `rgba(255,214,120,${0.12 + 0.2 * on})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icono n="bombilla" size={36} color="#ffd27a" grosor={2.2} />
        </div>
        <div>
          <div style={texto(36, '#fff', 600, -0.02)}>Luces del estudio</div>
          <div style={{...texto(24, 'rgba(255,255,255,0.6)', 500, 0), marginTop: 4}}>{on > 0.5 ? 'Encendidas' : 'Apagadas'}</div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 54}}>
        <Interruptor on={on} presion={c01(1 - Math.abs(f - TOQUE_INT + 2) / 4)} color={ACENTO} w={128} tono="oscuro" />
      </div>
      <div style={{position: 'absolute', left: 40, top: 188}}>
        <DeslizadorGrueso valor={v} activo={activo} color={ACENTO} w={540} h={96} icono="sol" />
      </div>
    </>
  );
};

const TarjetaMusica: React.FC<{f: number}> = ({f}) => {
  const suena = sp(f, TOQUE_PLAY, 14, 170);
  const avance = c01((f - TOQUE_PLAY) / 600);
  return (
    <>
      <div style={{position: 'absolute', left: 32, top: 32, width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, #ff8fcf, #8a5cff)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icono n="nota" size={36} color="#fff" grosor={2.2} />
      </div>
      <div style={{position: 'absolute', left: 32, top: 132, ...texto(22, 'rgba(255,255,255,0.55)', 600, 0.02)}}>EJEMPLO</div>
      <div style={{position: 'absolute', left: 32, top: 162, ...texto(32, '#fff', 600, -0.02)}}>Lista de estudio</div>
      <div style={{position: 'absolute', left: 32, right: 32, top: 222, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)'}}>
        <div style={{width: `${8 + 70 * avance}%`, height: 6, borderRadius: 3, background: '#fff'}} />
      </div>
      <div style={{position: 'absolute', left: 32, top: 252, width: 56, height: 56, borderRadius: 28, background: `rgba(255,255,255,${0.16 + 0.8 * suena})`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.1 * c01(1 - Math.abs(f - TOQUE_PLAY + 2) / 4)})`}}>
        <Icono n={suena > 0.5 ? 'pausa' : 'play'} size={26} color={suena > 0.5 ? '#2a1846' : '#fff'} grosor={2.4} relleno />
      </div>
    </>
  );
};

const TarjetaReloj: React.FC<{f: number}> = ({f}) => {
  const corre = f >= TOQUE_RELOJ;
  const seg = corre ? Math.floor((f - TOQUE_RELOJ) / 30) : 0;
  const total = 25 * 60 - seg;
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  const anillo = corre ? c01((f - TOQUE_RELOJ) / 240) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 32, top: 32, display: 'flex', alignItems: 'center', gap: 14}}>
        <Icono n="reloj" size={34} color={AZUL} grosor={2.2} />
        <div style={texto(28, '#fff', 600, -0.01)}>Enfoque</div>
      </div>
      <svg width={300} height={330} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={150} cy={200} r={86} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={8} />
        <circle cx={150} cy={200} r={86} fill="none" stroke={AZUL} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 86 * (0.02 + 0.2 * anillo)} 999`} transform="rotate(-90 150 200)" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 176, textAlign: 'center', ...texto(46, '#fff', 650, -0.02), fontVariantNumeric: 'tabular-nums'}}>
        {mm}:{ss}
      </div>
    </>
  );
};

/* la barra de pestañas: la píldora es lo único líquido; el borde de delante va por delante del de detrás */
const ICONOS_TAB = ['casa', 'buscar', 'corazon', 'persona'] as const;
const tabC = (i: number) => 60 + 145 * i + 72;
const pildora = (f: number) => {
  const delante1 = sp(f, PESTANAS[0], 16, 230);
  const detras1 = sp(f, PESTANAS[0] + 3, 15, 120);
  const delante2 = sp(f, PESTANAS[1], 16, 230);
  const detras2 = sp(f, PESTANAS[1] + 3, 15, 120);
  const pos = (a: number, b: number) => a + b * 2; // 0 → 1 → 3
  const der = tabC(0) + 145 * pos(delante1, delante2) + 64;
  const izq = tabC(0) + 145 * pos(detras1, detras2) - 64;
  return {izq, der, i: f < PESTANAS[0] + 6 ? 0 : f < PESTANAS[1] + 6 ? 1 : 3};
};

const Barra: React.FC<{f: number}> = ({f}) => {
  const {izq, der, i} = pildora(f);
  return (
    <>
      <div style={{position: 'absolute', left: izq, top: 18, width: der - izq, height: 100, borderRadius: 50, background: 'rgba(255,255,255,0.2)', border: '1.5px solid rgba(255,255,255,0.5)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 24px rgba(10,5,30,0.25)', boxSizing: 'border-box'}} />
      {ICONOS_TAB.map((n, k) => (
        <div key={n} style={{position: 'absolute', left: tabC(k) - 24, top: 44}}>
          <Icono n={n} size={48} color={k === i ? '#ffffff' : 'rgba(255,255,255,0.55)'} grosor={2.2} />
        </div>
      ))}
    </>
  );
};

const Aviso: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 32, top: 34, width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, #ff8fcf, #ff6a9e)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icono n="campana" size={36} color="#fff" grosor={2.2} />
    </div>
    <div style={{position: 'absolute', left: 128, top: 36, right: 36, display: 'flex', justifyContent: 'space-between', ...texto(24, 'rgba(255,255,255,0.6)', 600, 0.01)}}>
      <span>ESTUDIO</span>
      <span>ahora</span>
    </div>
    <div style={{position: 'absolute', left: 128, top: 72, ...texto(34, '#fff', 650, -0.02)}}>Tu vídeo está listo</div>
    <div style={{position: 'absolute', left: 128, top: 118, ...texto(26, 'rgba(255,255,255,0.72)', 500, 0)}}>Ejemplo · 24 s en 1920 × 1080</div>
  </>
);

/* ---------- el dedo ---------- */
const PASOS: [number, number, number][] = [
  [70, 1640, 720],
  [92, 1100 + 620 - 40 - 64, 372 + 54 + 36],
  [104, 1100 + 620 - 40 - 64, 372 + 54 + 36],
  [116, 1100 + 40 + mix(96, 540, 0.3) - 48, 372 + 188 + 48],
  [ARRASTRA[0], 1100 + 40 + mix(96, 540, 0.3) - 48, 372 + 188 + 48],
  [ARRASTRA[1], 1100 + 40 + mix(96, 540, 0.82) - 48, 372 + 188 + 48],
  [164, 1100 + 40 + mix(96, 540, 0.82) - 48, 372 + 188 + 48],
  [236, 1100 + 60, 530 + 280],
  [252, 1100 + 60, 530 + 280],
  [280, 1570, 530 + 200],
  [292, 1570, 530 + 200],
  [316, 1660, 940],
  [380, 1060 + tabC(1), 650 + 68],
  [392, 1060 + tabC(1), 650 + 68],
  [416, 1060 + tabC(3), 650 + 68],
  [432, 1060 + tabC(3) + 140, 650 + 200],
];
const dedo = (f: number): [number, number] => {
  if (f <= PASOS[0][0]) return [PASOS[0][1], PASOS[0][2]];
  for (let i = 1; i < PASOS.length; i++) {
    const [fa, xa, ya] = PASOS[i - 1];
    const [fb, xb, yb] = PASOS[i];
    if (f <= fb) {
      const t = Easing.bezier(0.17, 0.95, 0.33, 1)(c01((f - fa) / (fb - fa)));
      return [mix(xa, xb, t), mix(ya, yb, t)];
    }
  }
  const u = PASOS[PASOS.length - 1];
  return [u[1], u[2]];
};
const pulsa = (f: number, a: number) => c01(1 - Math.abs(f - a + 2) / 5);

/* ---------- sonido ---------- */
const SFX: Record<string, {vol: number; desfase: number}> = {
  'lg-toque': {vol: 0.16, desfase: 0},
  'lg-gota': {vol: 0.24, desfase: 0},
  'lg-interruptor': {vol: 0.3, desfase: 0},
  'lg-abre': {vol: 0.22, desfase: -10},
  'lg-cierra': {vol: 0.2, desfase: -16},
  'lg-fusion': {vol: 0.22, desfase: -10},
  'lg-elastico': {vol: 0.2, desfase: -9},
  'lg-lamina': {vol: 0.2, desfase: -11},
  'lg-deslizar': {vol: 0.2, desfase: -8},
  'lg-barrido': {vol: 0.22, desfase: -15},
  'lg-lente': {vol: 0.2, desfase: -10},
  'lg-brillo': {vol: 0.12, desfase: -2},
  'lg-ok': {vol: 0.3, desfase: -2},
  'lg-aviso': {vol: 0.24, desfase: 0},
  'lg-golpe': {vol: 0.4, desfase: 0},
  'lg-tecla0': {vol: 0.24, desfase: 0},
};
type Cue = {f: number; k: string; v?: number; tono?: number};
const CUES: Cue[] = [
  {f: A_ENTRA, k: 'lg-lamina'},
  {f: TOQUE_INT, k: 'lg-toque'},
  {f: TOQUE_INT, k: 'lg-interruptor'},
  {f: ARRASTRA[0] + 2, k: 'lg-deslizar', v: 0.16},
  {f: ARRASTRA[1], k: 'lg-elastico', v: 0.1},
  {f: PLANO2 + 4, k: 'lg-barrido', v: 0.16},
  {f: B_ENTRA, k: 'lg-lamina', v: 0.16},
  {f: C_ENTRA, k: 'lg-lamina', v: 0.13, tono: 1.12},
  {f: 216, k: 'lg-brillo', v: 0.1},
  {f: TOQUE_PLAY, k: 'lg-toque'},
  {f: TOQUE_PLAY, k: 'lg-tecla0', v: 0.18},
  {f: TOQUE_RELOJ, k: 'lg-toque'},
  {f: TOQUE_RELOJ, k: 'lg-ok', v: 0.16},
  {f: PLANO3, k: 'lg-barrido', v: 0.18},
  {f: BARRA, k: 'lg-lamina'},
  {f: PESTANAS[0], k: 'lg-toque', v: 0.14},
  {f: PESTANAS[0], k: 'lg-elastico', v: 0.16},
  {f: PESTANAS[1], k: 'lg-toque', v: 0.14},
  {f: PESTANAS[1], k: 'lg-elastico', v: 0.18, tono: 1.12},
  {f: AVISO, k: 'lg-aviso'},
  {f: RECOGE, k: 'lg-cierra'},
  {f: CAPSULA, k: 'lg-fusion', v: 0.18},
  {f: GOLPE - 4, k: 'lg-lente', v: 0.18},
  {f: GOLPE, k: 'lg-golpe', v: 0.32},
  {f: LEMA + 6, k: 'lg-brillo', v: 0.12},
  {f: FIRMA, k: 'lg-ok', v: 0.22},
];
const MEZCLA = 1.33;
const FX_GANA = 1.8;
const MUSICA_VOL = 0.7;

const Sonido: React.FC = () => (
  <>
    <Sequence from={0} layout="none" name="música">
      <Html5Audio src={staticFile('ui/musica-cristal.wav')} volume={(fr: number) => MUSICA_VOL * MEZCLA * (1 - p(fr, FRAMES - 26, 25))} />
    </Sequence>
    {CUES.map((c, i) => {
      const fx = SFX[c.k];
      return (
        <Sequence key={i} from={Math.max(0, c.f + fx.desfase)} layout="none">
          <Html5Audio src={staticFile(`ui/lg/${c.k}.wav`)} volume={(c.v ?? fx.vol) * MEZCLA * FX_GANA} toneFrequency={c.tono ?? 1} />
        </Sequence>
      );
    })}
  </>
);

/* ---------- composición ---------- */
export const Cristal: React.FC<{sinSonido?: boolean}> = ({sinSonido}) => {
  const f = useCurrentFrame();
  const A = cajaA(f);
  const B = cajaB(f);
  const C = cajaC(f);
  const Ba = cajaBarra(f);
  const Av = cajaAviso(f);
  const Ca = cajaCapsula(f);
  const [dx, dy] = dedo(f);
  const dedoS = c01((f - 70) / 14) * (1 - c01((f - 432) / 12));
  const presion = Math.max(pulsa(f, TOQUE_INT), c01((f - ARRASTRA[0] + 4) / 4) * (1 - c01((f - ARRASTRA[1] - 2) / 4)), pulsa(f, TOQUE_PLAY), pulsa(f, TOQUE_RELOJ), pulsa(f, PESTANAS[0]), pulsa(f, PESTANAS[1]));
  const ultimoToque = [TOQUE_INT, TOQUE_PLAY, TOQUE_RELOJ, PESTANAS[0], PESTANAS[1]].filter((a) => f >= a).pop();
  const onda = ultimoToque !== undefined ? c01((f - ultimoToque) / 16) : 0;
  const cierre = f >= GOLPE;
  const abierto = LLEGA(c01((f - GOLPE) / 22));
  const anillo = f >= GOLPE && f < GOLPE + 30 ? (f - GOLPE) / 30 : -1;

  return (
    <AbsoluteFill style={{background: '#07060d', fontFamily: SANS}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <g id="foto">
            <g transform={fotoT(f)}>
              <image href={staticFile('ui/fondos/musica.jpg')} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
            </g>
          </g>
          <filter id="cristal" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={2.5} />
            <feColorMatrix type="saturate" values="1.35" />
            <feComponentTransfer>
              <feFuncR type="linear" slope={1.12} intercept={0.03} />
              <feFuncG type="linear" slope={1.12} intercept={0.03} />
              <feFuncB type="linear" slope={1.12} intercept={0.03} />
            </feComponentTransfer>
          </filter>
          <filter id="esmerilado" colorInterpolationFilters="sRGB" x={-0.1} y={-0.1} width={1.2} height={1.2}>
            <feGaussianBlur stdDeviation={14} />
            <feColorMatrix type="saturate" values="1.4" />
            <feComponentTransfer>
              <feFuncR type="linear" slope={1.08} intercept={0.02} />
              <feFuncG type="linear" slope={1.08} intercept={0.02} />
              <feFuncB type="linear" slope={1.08} intercept={0.02} />
            </feComponentTransfer>
          </filter>
          <filter id="fondoCierre" x={-0.1} y={-0.1} width={1.2} height={1.2}>
            <feGaussianBlur stdDeviation={34} />
          </filter>
          <filter id="suave" x={-0.2} y={-0.2} width={1.4} height={1.4}>
            <feGaussianBlur stdDeviation={7} />
          </filter>
          <filter id="sombra" x={-0.3} y={-0.3} width={1.6} height={1.6}>
            <feGaussianBlur stdDeviation={26} />
          </filter>
          <linearGradient id="reflejo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="lectura" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#07050f" stopOpacity={0.78} />
            <stop offset="0.42" stopColor="#07050f" stopOpacity={0.45} />
            <stop offset="0.75" stopColor="#07050f" stopOpacity={0.12} />
          </linearGradient>
        </defs>

        {/* la foto, con una entrada de foco y velo de lectura a la izquierda */}
        <g style={{filter: `blur(${14 * (1 - ENTRA(c01(f / 34)))}px)`}}>
          <use href="#foto" />
        </g>
        <rect width={W} height={H} fill="url(#lectura)" />

        <Refraccion id="a" c={A} />
        <Refraccion id="b" c={B} />
        <Refraccion id="c" c={C} />
        <Refraccion id="ba" c={Ba} tono={0.16} />
        <Refraccion id="av" c={Av} />
        {f >= CAPSULA && !cierre ? <Refraccion id="ca" c={Ca} tono={0.1} /> : null}

        {/* el cierre: la cápsula se abre y dentro está la misma foto, desenfocada como tras un cristal grueso */}
        {cierre ? (
          <g>
            <defs>
              <clipPath id="abre">
                <rect x={Ca.x} y={Ca.y} width={Ca.w} height={Ca.h} rx={Ca.r} />
              </clipPath>
            </defs>
            <g clipPath="url(#abre)">
              <g filter="url(#fondoCierre)">
                <g transform="translate(960 540) scale(1.25) translate(-960 -540)">
                  <use href="#foto" />
                </g>
              </g>
              <rect width={W} height={H} fill="#0d0820" opacity={0.42} />
            </g>
            <rect x={Ca.x} y={Ca.y} width={Ca.w} height={Ca.h} rx={Ca.r} fill="none" stroke="#fff" strokeOpacity={0.6 * (1 - abierto)} strokeWidth={2} />
          </g>
        ) : null}
        {anillo >= 0 ? <ellipse cx={960} cy={540} rx={220 + 900 * ENTRA(anillo)} ry={(220 + 900 * ENTRA(anillo)) * 0.56} fill="none" stroke="#fff" strokeOpacity={0.12 * (1 - anillo)} strokeWidth={2} /> : null}
      </svg>

      <Titular f={f} a={T1} fin={PLANO2 - 4} antes="Kit interfaces-ui" uno="Cristal" dos="líquido." grande={168} />
      <Titular f={f} a={T2} fin={PLANO3 - 4} antes="Controles de cristal" uno="Cada toque" dos="se siente." grande={124} />
      <Titular f={f} a={T3} fin={RECOGE - 6} antes="Barra de pestañas" uno="Fluye" dos="entre pestañas." grande={124} />

      <Dentro c={A}>
        <TarjetaLuces f={f} />
      </Dentro>
      <Dentro c={B}>
        <TarjetaMusica f={f} />
      </Dentro>
      <Dentro c={C}>
        <TarjetaReloj f={f} />
      </Dentro>
      <Dentro c={Av}>
        <Aviso />
      </Dentro>
      <Dentro c={Ba}>
        <Barra f={f} />
      </Dentro>

      {dedoS > 0.01 ? <Toque x={dx} y={dy} s={dedoS} presion={presion} onda={onda} /> : null}

      {/* el lema */}
      {f >= LEMA ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{textAlign: 'center', marginTop: -40}}>
            <div style={{...texto(150, '#ffffff', 700, -0.045), lineHeight: 1}}>
              <Palabra f={f} a={LEMA} estilo={{}}>
                Interfaces
              </Palabra>
            </div>
            <div style={{...serif(168, '#ffe2f3'), lineHeight: 1.08}}>
              <Palabra f={f} a={LEMA + 5} estilo={{}}>
                que se
              </Palabra>{' '}
              <Palabra f={f} a={LEMA + 9} estilo={{}}>
                sienten.
              </Palabra>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {f >= FIRMA ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 840, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              padding: '16px 30px',
              borderRadius: 40,
              background: 'rgba(255,255,255,0.12)',
              border: '1.5px solid rgba(255,255,255,0.4)',
              backdropFilter: 'blur(18px) saturate(160%)',
              ...texto(30, 'rgba(255,255,255,0.85)', 500, 0),
              opacity: c01((f - FIRMA) / 8),
              transform: `translateY(${24 * (1 - ENTRA(c01((f - FIRMA) / 26)))}px)`,
            }}
          >
            Hecho con Claude y la skill <span style={{color: '#fff', fontWeight: 650}}>interfaces-ui</span>
          </div>
        </div>
      ) : null}
      {sinSonido ? null : <Sonido />}
    </AbsoluteFill>
  );
};
