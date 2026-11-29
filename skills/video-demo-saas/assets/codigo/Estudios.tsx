import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
// Ayudas mínimas (en tu proyecto, las de tu marca).
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const TEXTO = 'Inter, system-ui, sans-serif';

/*
 * Estudios de réplica (29/11). Cuatro movimientos medidos fotograma a fotograma en piezas
 * profesionales, rehechos con formas neutras. No copia marca ni contenido: solo el movimiento.
 *  1 · Hilo guía (0-150): un punto recorre una curva, la cámara lo sigue y aterriza en una retícula;
 *      un círculo de la retícula se vuelve máscara, crece en expo-out (18 f) y salta a pantalla (5 f).
 *  2 · Barra → píldora → círculo → check + confeti (150-260).
 *  3 · Check → tarjeta → carrusel → interfaz entera inclinada (260-380).
 *  4 · Muro de interfaz → niebla → icono que nace → marco blanco que crece detrás (380-480).
 */

const W = 1080;
const H = 1920;
const CX = 476;
const CY = 768;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Curva medida: el pico de velocidad cae en el 10-15 % del tiempo y luego se posa despacio.
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const ACEL = Easing.bezier(0.7, 0, 0.84, 0);
const t = (f: number, a: number, d: number, e = EXPO) => interpolate(f, [a, a + d], [0, 1], {...clamp, easing: e});

const CREMA = '#fbefd9';
const ROSA = '#f6c6c6';
const ROJO = '#ff4747';
const VINO = '#5a0f2a';
const BLANCO = '#f6f7fb';
const AZUL = '#4f7bff';

/* ---------- 1 · hilo guía ---------- */
const curva = (x: number) => CY + 70 * Math.sin(x / 140);
const Hilo: React.FC<{f: number}> = ({f}) => {
  // el punto avanza con velocidad casi constante; la cámara lo sigue con retraso (suavizado)
  const dist = interpolate(f, [0, 90], [60, 1990], {...clamp, easing: Easing.bezier(0.4, 0, 0.6, 1)});
  // la cámara va detrás del punto y se posa con la retícula centrada (1990 - CX)
  const camX = interpolate(f, [6, 100], [0, 1990 - CX], {...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1)});
  const px = dist;
  const py = curva(px);
  const pts: string[] = [];
  for (let x = Math.max(0, px - 1400); x <= px; x += 12) pts.push(`${x},${curva(x)}`);
  // retícula de círculos donde aterriza
  const gx = 1990;
  const aterriza = t(f, 84, 14);
  const r0 = 48;
  // círculo elegido: crece (expo-out 18 f), pausa, salta a rect (ease-in 5 f)
  const crece = t(f, 104, 18);
  const salta = t(f, 130, 6, ACEL);
  const R = mix(r0, 420, crece);
  const fondo = f < 130 ? CREMA : ROSA;
  return (
    <AbsoluteFill style={{background: fondo}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-camX}px)`}}>
        <svg width={4000} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <polyline points={pts.join(' ')} fill="none" stroke={VINO} strokeOpacity={0.35} strokeWidth={3} />
          {f < 92 && <circle cx={px} cy={py} r={9} fill={VINO} />}
        </svg>
        {Array.from({length: 16}).map((_, i) => {
          const cx = gx + (i % 4) * 110 - 165;
          const cy = CY - 165 + Math.floor(i / 4) * 110;
          const nace = t(f, 84 + i * 1.2, 12);
          const elegido = i === 10;
          if (elegido && f >= 104) return null;
          return <div key={i} style={{position: 'absolute', left: cx - r0, top: cy - r0, width: r0 * 2, height: r0 * 2, borderRadius: '50%', background: i === 0 ? ROJO : '#f5dcb7', transform: `scale(${nace * aterriza})`, opacity: f >= 130 ? 1 - salta : 1}} />;
        })}
        {f >= 104 && (() => {
          const cx = mix(gx + 2 * 110 - 165, gx - 0, crece);
          const cy = mix(CY - 165 + 2 * 110, CY, crece);
          const w = mix(R * 2, W + 40, salta);
          const h = mix(R * 2, H + 40, salta);
          return (
            <div style={{position: 'absolute', left: cx - w / 2 + 330 * salta, top: cy - h / 2, width: w, height: h, borderRadius: mix(R, 0, salta), overflow: 'hidden', background: `radial-gradient(circle at 40% 35%, #ffb36b, ${ROJO} 55%, ${VINO})`}}>
              <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.08) 0 30px, transparent 30px 60px)'}} />
            </div>
          );
        })()}
      </div>
      {/* al saltar a pantalla, la pantalla se parte en formas geométricas que entran en expo-out */}
      {f >= 136 && [0, 1, 2, 3].map((i) => {
        const e = t(f, 136 + i * 2, 14);
        const lado = i % 2 === 0 ? 1 : -1;
        return <div key={i} style={{position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 960, width: 540, height: 960, background: i === 1 || i === 2 ? ROJO : CREMA, borderRadius: i === 0 ? '0 0 540px 0' : i === 3 ? '540px 0 0 0' : '50%', transform: `translateX(${(1 - e) * 600 * lado}px)`}} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- 2 · barra → píldora → círculo → check + confeti ---------- */
const Check: React.FC<{f: number}> = ({f}) => {
  const llena = t(f, 0, 40, Easing.bezier(0.3, 0, 0.2, 1));
  const enco = t(f, 44, 8); // ancho 700 → 120 (expo-out, 8 f)
  const redo = t(f, 52, 5); // píldora → círculo
  const crece = t(f, 57, 10);
  const traza = t(f, 60, 10, Easing.bezier(0.6, 0, 0.2, 1));
  const w = mix(mix(700, 120, enco), 150, crece);
  const h = mix(mix(44, 60, enco), 150, redo * 0.4 + crece * 0.6);
  const n = Math.round(llena * 100);
  return (
    <AbsoluteFill style={{background: BLANCO}}>
      <div style={{position: 'absolute', left: CX - 350, top: CY - 220, width: 700, textAlign: 'right', fontFamily: TEXTO, fontSize: 96, color: AZUL, opacity: 1 - t(f, 46, 6)}}>
        {n}<span style={{opacity: 0.35}}>/100</span>
      </div>
      <div style={{position: 'absolute', left: CX - 120, top: CY - 230, width: 240, textAlign: 'center', fontFamily: TEXTO, fontSize: 88, color: AZUL, opacity: t(f, 56, 8), transform: `translateY(${(1 - t(f, 56, 12)) * 20}px)`}}>Listo</div>
      <div style={{position: 'absolute', left: CX - w / 2, top: CY - h / 2, width: w, height: h, borderRadius: h / 2, overflow: 'hidden', background: crece > 0 ? `rgba(255,255,255,${0.7 * crece})` : '#dfe6ff', boxShadow: `0 20px 60px rgba(79,123,255,${0.25 + 0.2 * crece}), inset 0 0 0 ${2 * crece}px rgba(79,123,255,0.35)`}}>
        <div style={{width: `${llena * 100}%`, height: '100%', borderRadius: h / 2, background: `linear-gradient(90deg, #8f8cff, ${AZUL}, #5cc8ff)`, opacity: 1 - crece}} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M ${CX - 30} ${CY} L ${CX - 6} ${CY + 24} L ${CX + 36} ${CY - 22}`} fill="none" stroke={AZUL} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - traza} />
      </svg>
      {/* confeti: nace cuando el check termina, sube rápido y cae despacio */}
      {f >= 66 && Array.from({length: 60}).map((_, i) => {
        const g = (f - 66) / 30;
        const ang = hash(i, 1) * Math.PI * 2;
        const v = 500 + 900 * hash(i, 2);
        const x = CX + Math.cos(ang) * v * (1 - Math.exp(-g * 3)) / 1.2;
        const y = CY - 120 + Math.sin(ang) * v * (1 - Math.exp(-g * 3)) / 1.6 + 260 * g * g;
        const col = [AZUL, '#ff7ad9', '#1c3dff', '#7fc7ff'][i % 4];
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18 + 22 * hash(i, 3), height: 10 + 12 * hash(i, 4), background: col, borderRadius: 3, transform: `rotate(${ang * 57 + g * 400 * (hash(i, 5) - 0.5)}deg) skewX(${20 * Math.sin(g * 6 + i)}deg)`, opacity: 1 - c01((g - 1.1) / 0.6)}} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- 3 · check → tarjeta → carrusel → interfaz ---------- */
const Tarjeta: React.FC<{x: number; y: number; w: number; i: number; o?: number}> = ({x, y, w, i, o = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.5, width: w, height: w, borderRadius: w * 0.08, background: '#fff', boxShadow: '0 18px 50px rgba(40,60,140,0.18)', border: '2px solid #d8e0ff', padding: w * 0.06, boxSizing: 'border-box', opacity: o}}>
    <div style={{width: '100%', height: '62%', borderRadius: w * 0.05, background: `linear-gradient(${120 + i * 40}deg, hsl(${210 + i * 25},70%,72%), hsl(${250 + i * 30},60%,55%))`}} />
    <div style={{marginTop: w * 0.06, height: w * 0.06, width: '70%', borderRadius: 99, background: '#2a2f45'}} />
    <div style={{marginTop: w * 0.04, height: w * 0.05, width: '45%', borderRadius: 99, background: '#c6cbe0'}} />
  </div>
);
const Carrusel: React.FC<{f: number}> = ({f}) => {
  const aTarjeta = t(f, 0, 8); // círculo → tarjeta cuadrada
  const sale = t(f, 10, 8); // nace la segunda
  const scroll = interpolate(f, [18, 70], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.3, 1)});
  const aleja = t(f, 66, 30, Easing.bezier(0.65, 0, 0.2, 1));
  const w = mix(150, 300, aTarjeta);
  const paso = 330;
  return (
    <AbsoluteFill style={{background: BLANCO, perspective: 2400}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${mix(1, 0.62, aleja)}) rotateX(${18 * aleja}deg) rotateZ(${-6 * aleja}deg)`}}>
        {/* la interfaz entera aparece alrededor del carrusel al alejarse */}
        <div style={{position: 'absolute', left: CX - 820, top: CY - 760, width: 1640, height: 1520, borderRadius: 48, background: '#fff', boxShadow: '0 40px 120px rgba(40,60,140,0.18)', opacity: aleja}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 260, borderRight: '2px solid #eef1fb'}} />
          {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{position: 'absolute', left: 40, top: 120 + k * 70, width: 160 - k * 12, height: 22, borderRadius: 99, background: k === 1 ? AZUL : '#dde2f2'}} />)}
          <div style={{position: 'absolute', left: 320, top: 80, width: 600, height: 54, borderRadius: 99, background: '#eef1fb'}} />
          <div style={{position: 'absolute', left: 320, top: 1020, fontFamily: TEXTO, fontSize: 34, color: '#9aa1bb'}}>Ejemplo</div>
        </div>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const x0 = CX + i * paso;
          const x = x0 - scroll * paso * 3 + (i === 0 ? 0 : (1 - (i === 1 ? sale : t(f, 10 + i * 4, 8))) * -paso * 0.6);
          const o = i === 0 ? 1 : i === 1 ? sale : t(f, 10 + i * 4, 8);
          if (i === 0 && aTarjeta < 1) {
            return <div key={i} style={{position: 'absolute', left: x - w / 2, top: CY - w / 2, width: w, height: w, borderRadius: mix(w / 2, w * 0.08, aTarjeta), background: '#fff', boxShadow: '0 20px 60px rgba(79,123,255,0.3)', border: '2px solid #d8e0ff'}} />;
          }
          return <Tarjeta key={i} x={x} y={CY} w={w} i={i} o={o} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 4 · muro → niebla → icono → marco ---------- */
const Muro: React.FC<{f: number}> = ({f}) => {
  const niebla = t(f, 0, 22, Easing.bezier(0.4, 0, 0.2, 1));
  const icono = t(f, 10, 12);
  const logo = t(f, 16, 14, Easing.bezier(0.6, 0, 0.2, 1));
  const marco = t(f, 28, 16);
  const deriva = interpolate(f, [0, 100], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: BLANCO, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -200, transform: `translateY(${-60 * deriva}px) scale(${1 + 0.08 * niebla})`, filter: `blur(${niebla * 14}px)`, opacity: 1 - 0.75 * niebla}}>
        {Array.from({length: 24}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 60 + (i % 4) * 340, top: 80 + Math.floor(i / 4) * 360, width: 310, height: 320, borderRadius: 28, background: 'rgba(255,255,255,0.75)', border: '2px solid #e1e6f5', boxShadow: '0 10px 30px rgba(60,80,160,0.08)'}}>
            <div style={{margin: 28, height: 20, width: 140, borderRadius: 99, background: '#cdd5ee'}} />
            <div style={{margin: 28, height: 50, width: 220, borderRadius: 14, background: i % 3 === 0 ? '#c9d6ff' : '#eef1fb'}} />
          </div>
        ))}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${120 + 60 * deriva}deg, rgba(79,123,255,0.35), rgba(255,140,170,0.25), transparent 70%)`}} />
      </div>
      {/* marco blanco que crece detrás del icono (luego será la pantalla) */}
      <div style={{position: 'absolute', left: CX - mix(90, 300, marco), top: CY - mix(90, 330, marco) + 40 * marco, width: mix(180, 600, marco), height: mix(180, 720, marco), borderRadius: mix(40, 64, marco), background: '#fff', boxShadow: '0 40px 120px rgba(40,60,140,0.16)', opacity: marco}} />
      <div style={{position: 'absolute', left: CX - 90, top: CY - 90, width: 180, height: 180, borderRadius: 44, background: '#13286b', transform: `scale(${mix(0.55, 1, icono)}) translateY(${(1 - icono) * 60}px)`, opacity: icono, filter: `blur(${(1 - icono) * 12}px)`, boxShadow: '0 20px 50px rgba(19,40,107,0.35)'}}>
        <svg width={180} height={180}>
          <circle cx={90} cy={90} r={46} fill="none" stroke="#fff" strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - 0.85 * logo} transform="rotate(40 90 90)" strokeLinecap="round" />
          <circle cx={90} cy={90} r={14} fill="#fff" transform={`scale(${logo})`} style={{transformOrigin: '90px 90px'}} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: CX - 300, width: 600, top: CY + 140, textAlign: 'center', fontFamily: TEXTO, fontWeight: 700, fontSize: 44, letterSpacing: '0.12em', color: '#13286b', opacity: t(f, 30, 10), transform: `translateY(${(1 - t(f, 30, 14)) * 16}px)`}}>
        EJEMPLO <span style={{color: '#ff6a3d'}}>APP</span>
      </div>
    </AbsoluteFill>
  );
};

const ROTULO: React.FC<{n: string; texto: string}> = ({n, texto}) => (
  <div style={{position: 'absolute', left: 65, top: 1500, fontFamily: TEXTO, fontSize: 30, color: 'rgba(0,0,0,0.45)'}}>
    Estudio {n} · {texto}
  </div>
);

export const Estudios: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {f < 150 && <Hilo f={f} />}
      {f >= 150 && f < 260 && <Check f={f - 150} />}
      {f >= 260 && f < 380 && <Carrusel f={f - 260} />}
      {f >= 380 && <Muro f={f - 380} />}
      {f < 150 && <ROTULO n="1" texto="hilo guía y máscara que crece" />}
      {f >= 150 && f < 260 && <ROTULO n="2" texto="barra → círculo → check" />}
      {f >= 260 && f < 380 && <ROTULO n="3" texto="tarjeta → carrusel → interfaz" />}
      {f >= 380 && <ROTULO n="4" texto="muro → niebla → icono" />}
    </AbsoluteFill>
  );
};
