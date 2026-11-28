import React from 'react';
import {AbsoluteFill, Freeze, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, E, MONO, TEXTO, TITULAR, c01, hash, mix, p, sp} from './marca';
import {crearPulso, cuantos, estela, type DatosPulso} from './pulso';
import datos from './pulso.json';
import {Telefono, marcoTelefono} from './Telefono';
import {Telefono3D} from './Telefono3D';

/*
 * «La historia» · 1080 × 1920 · 13 s. Enfoque: el streamer y el resultado, la interfaz solo lo justo.
 *
 *   0-44    gancho: la jugada a pantalla completa (partida 3D renderizada), «Tu mejor jugada / dura 6 segundos.»
 *   44-117  el problema: la jugada se encoge hasta ser una miniatura dentro de las 4 horas de directo, que se rebobinan
 *   117-158 la app recorre el directo y marca 5 momentos, uno por golpe
 *   165     match cut: la miniatura de la jugada se estira hasta la pantalla del móvil
 *   165-341 el resultado: el clip en un móvil (2D → giro 3D → abanico de 5)
 *   341     logo
 *
 * Una sola fuente de imagen: el gancho, las miniaturas, el fondo y los clips salen de la misma partida.
 */

const P = crearPulso(datos as DatosPulso);
const W = 1080;
const H = 1920;
const CX = 476; // centro de la zona segura x 65-888
const G2 = 29; // el adelantamiento, en golpe
const TIRA = 44;
const REBOBINA = 56;
const NADIE = 86;
const SCAN = 117;
const VACIO = P.d.vacio; // 158
const DROP = P.d.drop; // 165
const GIRO_A = 182;
const GIRO_B = 222;
const ABANICO = P.d.compases[3]; // 224
const CINCO = P.d.compases[4]; // 282
const LOGO = P.d.compases[5]; // 341
const FIN = P.d.duracion;

/* ---------- el directo: 4 h 12 min en 96 miniaturas ---------- */

const TOTAL = 4 * 3600 + 12 * 60 + 36;
const NT = 96;
const K0 = 91; // la miniatura de la jugada (3:59 h)
const HALLA = [117, 125, 133, 141, 149]; // un momento por golpe (y medio golpe)
const TILES = [16, 33, 51, 71, K0];
const INICIO = 6;
const tc = (s: number) => {
  const t = Math.max(0, Math.round(s));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
/** posición del directo (en miniaturas) que está en el centro */
const pos = (f: number) => {
  let x = mix(K0, INICIO, p(f, REBOBINA, NADIE - REBOBINA, E.io));
  let prev = INICIO;
  TILES.forEach((t, i) => {
    x += (t - prev) * p(f, HALLA[i] - 3, 5, E.io); // el salto pasa por su punto más rápido en el golpe
    prev = t;
  });
  return x;
};
const halladas = (f: number) => HALLA.filter((h) => f >= h + 2).length;

const TW = 360;
const TH = 202;
const PT = TW + 14;
const TY = 860;

/* ---------- fondo: la misma partida, lejos y desenfocada ---------- */

const Fondo: React.FC<{f: number}> = ({f}) => {
  const e = P.energia(f);
  const bombo = P.pega(f, 'graves', 5);
  const post = f >= DROP ? 1 : 0;
  const r = mix(520, 900, e) + 110 * bombo;
  const o = mix(0.1, 0.34, e) * (0.6 + 0.4 * post) + 0.08 * bombo * post;
  const t = P.tiempo(f);
  const gy = post ? 820 : TY;
  return (
    <AbsoluteFill style={{background: C.tinta}}>
      <Img src={staticFile('juego/fondo.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5, transform: `scale(${1.15 + 0.04 * Math.sin(t / 80)}) translateX(${14 * Math.sin(t / 120)}px)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,16,14,0.72) 0%, rgba(17,16,14,0.35) 42%, rgba(11,10,9,0.86) 100%)'}} />
      <div style={{position: 'absolute', left: CX - r, top: gy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(255,79,0,${o}), rgba(255,79,0,0))`, mixBlendMode: 'screen'}} />
      <Polvo f={f} />
    </AbsoluteFill>
  );
};

const Polvo: React.FC<{f: number}> = ({f}) => {
  const n = cuantos(P, f, 14, 48);
  const t = P.tiempo(f);
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const capa = i % 3;
        const vel = [0.35, 0.7, 1.3][capa] * (0.6 + hash(i, 2));
        const y = ((hash(i, 1) * H - t * vel * 2.2) % H + H) % H;
        const x = hash(i, 3) * W + 40 * Math.sin(t / (40 + 30 * hash(i, 4)) + i);
        const s = [3, 5, 14][capa] * (0.6 + hash(i, 5));
        const o = (0.2 + 0.4 * hash(i, 6)) * (capa === 2 ? 0.4 : 1) * c01((f - 40) / 12);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: capa === 1 ? '#ffb37a' : '#fff3e6', opacity: o, filter: capa === 2 ? 'blur(5px)' : capa === 0 ? 'blur(1px)' : undefined}} />;
      })}
    </>
  );
};

/* ---------- 1 · el gancho: la jugada a pantalla completa, que se encoge hasta su miniatura ---------- */

const encoge = (f: number) => p(f, TIRA - 8, 16, E.io); // pasa por su punto más rápido en el golpe 44
const JUGADA = staticFile('juego/gancho.mp4');
const VideoJugada: React.FC<{f: number; estilo: React.CSSProperties}> = ({f, estilo}) => (
  <Freeze frame={Math.min(Math.max(0, f), 50)}>
    <OffthreadVideo src={JUGADA} trimBefore={3} muted style={estilo} />
  </Freeze>
);

const Ventana: React.FC<{f: number}> = ({f}) => {
  if (f >= REBOBINA) return null;
  const t = encoge(f);
  const w = mix(W, TW, t);
  const h = mix(H, TH, t);
  const x = mix(W / 2, CX, t);
  const y = mix(H / 2, TY, t);
  const k = 1.06 - 0.06 * E.out(c01(f / 30)); // movimiento desde el fotograma 0: la cámara se asienta
  const cromo = 1 - c01(t * 4);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 12 * t, overflow: 'hidden', boxShadow: t > 0 ? `0 ${30 * t}px ${70 * t}px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.14)` : undefined}}>
      <VideoJugada f={f} estilo={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${mix(k, 1, t)})`}} />
      {/* degradado arriba para que el titular se lea sobre el cielo */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,8,6,0.5) 0%, rgba(10,8,6,0.28) 30%, rgba(10,8,6,0) 46%)', opacity: cromo}} />
      {cromo > 0 ? <Emision f={f} o={cromo} /> : null}
      {t > 0 ? <div style={{position: 'absolute', inset: 0, borderRadius: 12 * t, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)'}} /> : null}
    </div>
  );
};

/* lo que se ve de un directo: el aviso rojo, el reloj que corre y los espectadores (datos de ejemplo, con su sello) */
const Emision: React.FC<{f: number; o: number}> = ({f, o}) => {
  const late = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
  const seg = (K0 / NT) * TOTAL + f / 30;
  return (
    <div style={{position: 'absolute', right: W - 888, top: 300, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
      <div style={{...MONO, display: 'flex', alignItems: 'center', gap: 10, fontSize: 24, color: '#fff', background: C.rojo, borderRadius: 7, padding: '7px 13px 6px', boxShadow: '0 6px 18px rgba(0,0,0,0.35)'}}>
        <div style={{width: 11, height: 11, borderRadius: '50%', background: '#fff', opacity: late}} />
        En directo
      </div>
      <div style={{...MONO, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: '#fff', background: 'rgba(12,11,10,0.62)', borderRadius: 7, padding: '7px 13px 6px', letterSpacing: '0.03em'}}>
        {tc(seg)}
        <div style={{width: 1.5, height: 20, background: 'rgba(255,255,255,0.3)'}} />
        <svg width={24} height={16} viewBox="0 0 24 16" fill="none" stroke="#fff" strokeWidth={1.6}>
          <path d="M1 8c3-5 7-7 11-7s8 2 11 7c-3 5-7 7-11 7S4 13 1 8Z" />
          <circle cx={12} cy={8} r={3.2} />
        </svg>
        {(1284 + Math.floor(f / 7)).toLocaleString('es-ES')}
      </div>
      <div style={{...MONO, fontSize: 17, color: 'rgba(255,255,255,0.85)', border: '1.5px solid rgba(255,255,255,0.55)', borderRadius: 5, padding: '2px 7px'}}>Ejemplo</div>
    </div>
  );
};

const Gancho: React.FC<{f: number}> = ({f}) => {
  if (f >= TIRA + 2) return null;
  const sale = 1 - p(f, TIRA - 6, 6, E.in);
  const L2 = 14;
  const e2 = sp(f, L2, 13, 230, 0.8);
  const base: React.CSSProperties = {...TITULAR, position: 'absolute', left: 65, width: 823, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 112, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,0.25), 0 10px 44px rgba(0,0,0,0.55)'};
  return (
    <div style={{opacity: sale, transform: `translateY(${-(1 - sale) * 60}px)`}}>
      <div style={{...base, top: 452, transform: `translateY(${(1 - E.out(c01(f / 8))) * 14}px)`}}>Tu mejor jugada</div>
      {f >= L2 ? (
        <div style={{...base, top: 560, opacity: c01((f - L2) / 2), transform: `scale(${mix(1.5, 1, e2)})`, filter: e2 < 0.9 ? `blur(${(1 - e2) * 9}px)` : undefined}}>dura 6 segundos.</div>
      ) : null}
    </div>
  );
};

/* ---------- 2 · las 4 horas: tres filas de miniaturas que se rebobinan ---------- */

const mod = (a: number, n: number) => ((a % n) + n) % n;

const Fila: React.FC<{f: number; fila: number; y: number; k: number; par: number; desfase: number; luz: number}> = ({f, fila, y, k, par, desfase, luz}) => {
  const t = encoge(f);
  if (t <= 0) return null;
  const principal = fila === 0;
  const c = pos(f) * par + desfase;
  const vel = Math.abs(pos(f + 0.5) - pos(f - 0.5)) * par * PT * k;
  const sd = Math.min(70, vel * 0.42);
  const abre = mix(2.6, 1, t); // las vecinas llegan desde fuera mientras la jugada se encoge
  const apaga = 1 - 0.72 * P.antes(f, DROP, 7);
  const n = halladas(f);
  const base = Math.floor(c);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: c01((t - 0.25) * 2), filter: sd > 0.6 ? `url(#mb${fila})` : undefined}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={`mb${fila}`} x="-10%" y="0%" width="120%" height="100%" filterUnits="objectBoundingBox">
          <feGaussianBlur stdDeviation={`${sd.toFixed(1)} 0`} />
        </filter>
      </svg>
      {[-3, -2, -1, 0, 1, 2, 3, 4].map((d) => {
        const i = base + d;
        if (principal && (i < 0 || i > NT)) return null;
        const x = CX + (i - c) * PT * k * abre;
        const w = TW * k;
        const h = TH * k;
        if (x < -w || x > W + w) return null;
        const heroe = principal && i === K0;
        const idx = TILES.indexOf(i);
        const hallada = principal && idx >= 0 && idx < n;
        const cerca = principal ? c01(1 - Math.abs(i - c) * 1.2) : 0; // la del centro, cuando el carril se para
        const quieta = c01(1 - vel / 30);
        const kk = 1 + 0.1 * cerca * quieta * c01((f - NADIE) / 6);
        const marca = hallada ? sp(f, HALLA[idx] + 2, 11, 240, 0.7) : 0;
        const antic = heroe ? 1 - 0.07 * E.io(P.antes(f, DROP, 7)) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${kk * antic})`, opacity: (heroe ? 1 : apaga) * (principal ? mix(0.8, 1, Math.max(cerca * quieta, hallada ? 1 : 0)) : luz), zIndex: heroe || hallada ? 2 : 1}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 12 * k, overflow: 'hidden', background: '#1c1a17', boxShadow: principal ? '0 26px 60px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.4)' : '0 12px 30px rgba(0,0,0,0.4)'}}>
              {heroe ? (
                <VideoJugada f={50} estilo={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
              ) : (
                <Img src={staticFile(`juego/tiras/t${mod(i * 7 + fila * 5, 17)}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: principal ? undefined : 'saturate(0.6)'}} />
              )}
              {/* filo de luz arriba y línea interior: el borde de una miniatura de verdad */}
              <div style={{position: 'absolute', inset: 0, borderRadius: 12 * k, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.22)'}} />
              {principal ? (
                <div style={{...MONO, position: 'absolute', left: 10, bottom: 9, fontSize: 15, color: '#fff', background: 'rgba(12,11,10,0.72)', borderRadius: 4, padding: '3px 6px 2px', letterSpacing: '0.03em'}}>{tc((i / NT) * TOTAL)}</div>
              ) : null}
            </div>
            {hallada ? (
              <>
                <div style={{position: 'absolute', inset: -5, borderRadius: 12 * k + 5, border: `3px solid ${C.naranja}`, opacity: c01(marca * 2), transform: `scale(${mix(1.16, 1, marca)})`, boxShadow: `0 0 ${34 * (1 - c01((f - HALLA[idx] - 2) / 14)) + 10}px rgba(255,79,0,0.55)`}} />
                <div style={{...MONO, position: 'absolute', left: 6, top: -34 - 4 * (1 - marca), fontSize: 17, color: C.tinta, background: C.naranja, borderRadius: 5, padding: '4px 8px 3px', opacity: c01((f - HALLA[idx] - 4) / 4)}}>Clip {idx + 1}</div>
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const BX0 = 96;
const BW = 760;
const BY = 1178;

const Barra: React.FC<{f: number}> = ({f}) => {
  const o = p(f, TIRA + 2, 10, E.out);
  if (o <= 0) return null;
  const xDe = (k: number) => BX0 + (BW * k) / NT;
  const cabeza = xDe(pos(f));
  const bandera = xDe(pos(f - 2)); // seguimiento: la etiqueta llega 2 fotogramas tarde
  const n = halladas(f);
  const apaga = 1 - 0.5 * P.antes(f, DROP, 7);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o * apaga, transform: `translateY(${(1 - o) * 22}px)`}}>
      <div style={{position: 'absolute', left: BX0, top: BY, width: BW, height: 8, borderRadius: 4, background: 'rgba(244,242,236,0.14)', boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.4)'}} />
      <div style={{position: 'absolute', left: BX0, top: BY, width: cabeza - BX0, height: 8, borderRadius: 4, background: 'rgba(244,242,236,0.42)'}} />
      {[0, 1, 2, 3, 4].map((h) => {
        const x = BX0 + (BW * h * 3600) / TOTAL;
        return (
          <React.Fragment key={h}>
            <div style={{position: 'absolute', left: x - 1, top: BY + 14, width: 2, height: 9, background: 'rgba(244,242,236,0.4)'}} />
            <div style={{...MONO, position: 'absolute', left: x - 30, top: BY + 28, width: 60, textAlign: 'center', fontSize: 17, color: 'rgba(244,242,236,0.6)', textTransform: 'none'}}>{h} h</div>
          </React.Fragment>
        );
      })}
      {/* la jugada dentro de las 4 horas: una raya de nada */}
      {n < 5 ? <div style={{position: 'absolute', left: xDe(K0) - 1.5, top: BY - 5, width: 3, height: 18, borderRadius: 2, background: C.naranja, opacity: 0.55 + 0.45 * P.latido(f), boxShadow: `0 0 ${10 + 12 * P.latido(f)}px rgba(255,79,0,0.8)`}} /> : null}
      {TILES.map((t, i) => {
        if (i >= n) return null;
        const s = sp(f, HALLA[i] + 2, 10, 260, 0.6);
        return <div key={i} style={{position: 'absolute', left: xDe(t) - 3.5, top: BY - 11, width: 7, height: 30, borderRadius: 3, background: C.naranja, transform: `scaleY(${s})`, boxShadow: '0 0 14px rgba(255,79,0,0.7)'}} />;
      })}
      <div style={{position: 'absolute', left: cabeza - 1.5, top: BY - 16, width: 3, height: 40, borderRadius: 2, background: C.papel}} />
      <div style={{...MONO, position: 'absolute', left: Math.min(BX0 + BW - 71, Math.max(BX0 - 30, bandera - 71)), top: BY - 62, width: 142, textAlign: 'center', fontSize: 22, color: C.tinta, background: C.papel, borderRadius: 6, padding: '6px 0 4px', letterSpacing: '0.03em', boxShadow: '0 8px 20px rgba(0,0,0,0.4)'}}>{tc((pos(f) / NT) * TOTAL)}</div>
    </div>
  );
};

/* la interfaz, solo lo justo: una píldora que dice quién está buscando y cuántos lleva */
const Pildora: React.FC<{f: number}> = ({f}) => {
  if (f < SCAN - 3 || f >= DROP) return null;
  const s = sp(f, SCAN - 3, 14, 200, 0.8);
  const n = halladas(f);
  const salto = n > 0 ? sp(f, HALLA[n - 1] + 2, 9, 300, 0.5) : 1;
  const w = 668;
  const prog = c01((f - SCAN) / (HALLA[4] - SCAN));
  return (
    <div style={{position: 'absolute', left: CX - w / 2, top: 548, width: w, height: 62, borderRadius: 31, overflow: 'hidden', background: 'linear-gradient(180deg, rgba(48,45,40,0.92), rgba(28,26,23,0.92))', boxShadow: '0 18px 44px rgba(0,0,0,0.5), 0 3px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.06)', opacity: c01(s * 2) * (1 - 0.5 * P.antes(f, DROP, 7)), transform: `translateY(${(1 - s) * 16}px) scale(${mix(0.94, 1, s)})`, display: 'flex', alignItems: 'center', padding: '0 24px 0 20px', boxSizing: 'border-box', gap: 14}}>
      <div style={{...TITULAR, fontSize: 30, lineHeight: 1, color: C.papel, display: 'flex', alignItems: 'center'}}>
        Clip<div style={{width: 4, height: 32, background: C.naranja, margin: '0 3px'}} />emos
      </div>
      <div style={{width: 1.5, height: 26, background: 'rgba(244,242,236,0.2)'}} />
      <div style={{fontFamily: TEXTO, fontWeight: 500, fontSize: 23, color: 'rgba(244,242,236,0.82)', flex: 1, whiteSpace: 'nowrap'}}>Buscando tus mejores momentos</div>
      <div style={{...MONO, fontSize: 24, color: n ? C.naranja : 'rgba(244,242,236,0.5)', transform: `scale(${mix(1.35, 1, salto)})`}}>{n}/5</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 3, width: `${prog * 100}%`, background: C.naranja}} />
    </div>
  );
};

const Directo: React.FC<{f: number}> = ({f}) => {
  if (f < TIRA - 8 || f >= DROP) return null;
  return (
    <>
      <Fila f={f} fila={1} y={TY - 212} k={0.72} par={0.82} desfase={211.4} luz={0.4} />
      <Fila f={f} fila={2} y={TY + 212} k={0.72} par={1.16} desfase={407.7} luz={0.4} />
      <Fila f={f} fila={3} y={TY + 474} k={0.72} par={0.9} desfase={618.2} luz={0.15} />
      <Fila f={f} fila={4} y={TY + 644} k={0.72} par={1.24} desfase={822.6} luz={0.07} />
      <Fila f={f} fila={0} y={TY} k={1} par={1} desfase={0} luz={1} />
      <Barra f={f} />
      <Pildora f={f} />
    </>
  );
};

/* ---------- 3 · el resultado: el clip en el móvil ---------- */

const CW = 300;
const CH = 533;
const MARCO = marcoTelefono(CW);
const BORDE = MARCO.marco + MARCO.bisel;
const PYC = 930;
const SALIDAS = [DROP, ABANICO, ABANICO + 1, ABANICO + 4, ABANICO + 5];
const HUECO = [0, -1, 1, -2, 2];

const PASOS = [CINCO, 312];
const paso = (f: number) => PASOS.reduce((t, a) => t + sp(f, a, 16, 120, 1), 0);
/** hueco del abanico (de -2,5 a 2,5, envuelve): en cada paso el abanico gira un hueco y otro clip pasa al centro */
const hueco = (i: number, f: number) => (((HUECO[i] - paso(f) + 2.5) % 5) + 5) % 5 - 2.5;
const tramo = (v: number[], a: number) => {
  const j = Math.min(v.length - 2, Math.floor(a));
  return mix(v[j], v[j + 1], a - j);
};
const posClip = (i: number, f: number) => {
  const h = hueco(i, f);
  const a = Math.abs(h);
  const abre = sp(f, SALIDAS[i === 0 ? 1 : i], 15, 130, 0.9);
  // el del centro llega con un rebote corto y se asienta
  const rebote = 1 + 0.07 * Math.exp(-(f - DROP) / 5) * Math.cos((f - DROP) * 0.55);
  let x = mix(0, tramo([0, 372, 684, 1000], a) * Math.sign(h), abre);
  let y = mix(0, tramo([0, 46, 118, 190], a), abre);
  const r = mix(0, tramo([0, 5, 10, 15], a) * Math.sign(h), abre);
  let k = mix(i === 0 ? 1.6 * rebote : 0.8, tramo([1.32, 1.02, 0.86, 0.7], a), abre);
  const junta = E.in(P.antes(f, LOGO, 12));
  x = mix(x, 0, junta);
  y = mix(y, 0, junta);
  k *= 1 - 0.6 * junta;
  return {x, y, r, k, a};
};

const giro3D = (f: number) => {
  const t = E.io(c01((f - GIRO_A) / (GIRO_B - GIRO_A)));
  const s = Math.sin(Math.PI * t);
  return {y: -40 * s, x: 7 * s};
};

/* match cut: la miniatura de la jugada se estira hasta la pantalla del móvil y llega en su punto más rápido al drop */
const rectMorph = (t: number) => {
  const u = E.in(c01((t - (DROP - 7)) / 7));
  const fin = posClip(0, DROP);
  return {
    x: CX,
    y: mix(TY, PYC + fin.y, u),
    w: mix(TW * 0.93, (CW + 2 * BORDE) * fin.k, u),
    h: mix(TH * 0.93, (CH + 2 * BORDE) * fin.k, u),
    r: mix(12, (MARCO.radioPantalla + BORDE) * fin.k, u),
    u,
  };
};
const Morph: React.FC<{f: number}> = ({f}) => {
  if (f < DROP - 7 || f >= DROP) return null;
  return (
    <>
      {estela(rectMorph, f, 4).map((m, i) => (
        <div key={i} style={{position: 'absolute', left: m.x - m.w / 2, top: m.y - m.h / 2, width: m.w, height: m.h, borderRadius: m.r, overflow: 'hidden', opacity: m.opacidad, boxShadow: `0 0 0 3px ${C.naranja}, 0 0 ${50 * m.u + 14}px rgba(255,79,0,0.7)`, background: '#000'}}>
          <VideoJugada f={50} estilo={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      ))}
    </>
  );
};

const Giro: React.FC<{f: number}> = ({f}) => {
  if (f < GIRO_A || f >= GIRO_B) return null;
  const m = posClip(0, f);
  const g = giro3D(f);
  const k = m.k * (1 + 0.02 * P.latido(f));
  return (
    <>
      <div style={{position: 'absolute', left: CX - 170 * k, top: PYC + (CH / 2 + BORDE) * k - 14, width: 340 * k, height: 70, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.6), rgba(0,0,0,0))', filter: 'blur(8px)'}} />
      <Freeze frame={f - DROP}>
        <Telefono3D src={staticFile('juego/clip-0.mp4')} w={CW} h={CH} x={CX + m.x} y={PYC + m.y} giroY={(g.y * Math.PI) / 180} giroX={(g.x * Math.PI) / 180} giroZ={0} escala={k} />
      </Freeze>
    </>
  );
};

const Clips: React.FC<{f: number}> = ({f}) => {
  if (f < DROP || f >= LOGO + 2) return null;
  const lat = 1 + 0.02 * P.latido(f);
  return (
    <>
      {[0, 1, 2, 3, 4].sort((x, y) => Math.abs(hueco(y, f)) - Math.abs(hueco(x, f)) || y - x).map((i) => {
        if (f < SALIDAS[i]) return null;
        if (i === 0 && f >= GIRO_A && f < GIRO_B) return null;
        const vuela = i > 0 && f - SALIDAS[i] < 9;
        const muestras = vuela ? estela((t) => posClip(i, t), f, 4) : [{...posClip(i, f), opacidad: 1}];
        const lado = Math.abs(hueco(i, f)) < 0.3 ? 0 : Math.sign(hueco(i, f));
        // cada móvil escucha un instrumento: los de la izquierda saltan con el bombo, los de la derecha se mecen con los platos
        const salto = lado < 0 ? -14 * P.pega(f, 'graves', 4) : 0;
        const mece = lado > 0 ? 3 * P.pega(f, 'agudos', 5) * (i % 2 ? 1 : -1) : 0;
        const brillo = lado === 0 ? P.pega(f, 'graves', 6) : 0;
        const vx = posClip(i, f).x - posClip(i, f - 3).x; // seguimiento: la sombra se queda atrás
        const luz = mix(1, tramo([1, 0.78, 0.55, 0.4], Math.abs(hueco(i, f))), c01((f - SALIDAS[i === 0 ? 1 : i]) / 10));
        return muestras.map((m, j) => (
          <div key={`${i}-${j}`} style={{position: 'absolute', left: CX - CW / 2 - BORDE + m.x, top: PYC - CH / 2 - BORDE + m.y, opacity: m.opacidad, transform: `translateY(${salto}px) rotate(${m.r + mece}deg) scale(${m.k * lat * (1 + 0.025 * brillo)})`, filter: `brightness(${luz})${brillo > 0.05 ? ` drop-shadow(0 0 ${46 * brillo}px rgba(255,79,0,${0.5 * brillo}))` : ''}`}}>
            <Telefono w={CW} h={CH} giro={m.r + mece} sombra={`${-vx * 0.5}px 34px 80px rgba(0,0,0,0.62), 0 10px 22px rgba(0,0,0,0.4)`}>
              <Freeze frame={Math.max(0, f - (i === 0 ? DROP : SALIDAS[i]))}>
                <OffthreadVideo src={staticFile(`juego/clip-${i}.mp4`)} muted style={{width: CW, height: CH, objectFit: 'cover'}} />
              </Freeze>
            </Telefono>
          </div>
        ));
      })}
    </>
  );
};

const Destello: React.FC = () => (
  <Sequence from={DROP - 2} durationInFrames={34} layout="none">
    <AbsoluteFill style={{mixBlendMode: 'screen', transform: `translateY(${PYC - 740}px)`, opacity: 0.7}}>
      <OffthreadVideo src={staticFile('recursos/destello.webm')} transparent muted />
    </AbsoluteFill>
  </Sequence>
);

const Flash: React.FC<{f: number}> = ({f}) => {
  const o = f >= DROP ? Math.exp(-(f - DROP) / 2) * 0.24 : 0;
  const g = f >= G2 ? Math.exp(-(f - G2) / 1.6) * 0.16 : 0;
  return o + g > 0.01 ? <AbsoluteFill style={{background: `rgba(255,236,214,${o + g})`}} /> : null;
};

/* ---------- logo (el mismo cierre que «Pulso») ---------- */

const Logo: React.FC<{f: number}> = ({f}) => {
  if (f < LOGO - 2) return null;
  const s = 150;
  const barW = s * 0.1;
  const barH = s * 1.3;
  const w2 = p(f, LOGO - 2, 12, E.out);
  const cabeza = p(f, LOGO + 8, 8, E.out);
  const r = p(f, LOGO + 10, 16, E.out);
  const textoW = s * 1.9;
  const gap = s * 0.14;
  const y = 760;
  const late = 1 + 0.02 * P.latido(f);
  const bomboL = 1 + 0.12 * P.pega(f, 'graves', 5) * c01((f - LOGO - 14) / 4);
  return (
    <AbsoluteFill style={{background: C.papel, clipPath: `circle(${w2 * 1500}px at ${CX}px ${PYC}px)`}}>
      <AbsoluteFill style={{transform: `scale(${late})`, transformOrigin: `${CX}px ${y}px`}}>
        <div style={{position: 'absolute', left: CX - barW / 2 - textoW, top: y - s * 0.56, width: textoW, height: s * 1.12, overflow: 'hidden'}}>
          <div style={{...TITULAR, position: 'absolute', right: gap, top: 0, fontSize: s, lineHeight: 1.12, color: C.tinta, transform: `translateX(${(1 - r) * 120}%)`}}>Clip</div>
        </div>
        <div style={{position: 'absolute', left: CX + barW / 2, top: y - s * 0.56, width: textoW * 1.2, height: s * 1.12, overflow: 'hidden'}}>
          <div style={{...TITULAR, position: 'absolute', left: gap, top: 0, fontSize: s, lineHeight: 1.12, color: C.tinta, transform: `translateX(${-(1 - r) * 120}%)`}}>Emos</div>
        </div>
        <div style={{position: 'absolute', left: CX - barW / 2, top: y - (barH * w2 * bomboL) / 2, width: barW, height: barH * w2 * bomboL, background: C.naranja}} />
        {cabeza > 0 ? <div style={{position: 'absolute', left: CX - (s * 0.46) / 2, top: y - barH / 2 - s * 0.04, width: s * 0.46, height: s * 0.42 * cabeza, background: C.naranja, clipPath: 'polygon(0 0,100% 0,100% 62%,50% 100%,0 62%)'}} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- rótulos: una línea entera cada vez ---------- */

const Linea: React.FC<{f: number; a: number; b: number; y: number; grande?: boolean; color?: string; children: React.ReactNode}> = ({f, a, b, y, grande = false, color = C.papel, children}) => {
  if (f < a || f > b) return null;
  const e = grande ? sp(f, a, 13, 230, 0.8) : p(f, a, 14, E.out);
  const bombo = f > a + 10 ? 1 + 0.02 * P.pega(f, 'graves', 4) : 1;
  const o = c01((f - a) / (grande ? 2 : 5)) * (1 - p(f, b - 5, 5, E.in));
  const estilo: React.CSSProperties = grande ? {...TITULAR, fontSize: 104} : {fontFamily: TEXTO, fontWeight: 600, fontSize: 62, letterSpacing: '-0.01em', lineHeight: 1.1};
  return (
    <div style={{position: 'absolute', left: 65, width: 823, top: y, textAlign: 'center', whiteSpace: 'nowrap', color, opacity: o, transform: grande ? `scale(${mix(1.5, 1, e) * bombo})` : `translateY(${(1 - e) * 18}px) scale(${bombo})`, filter: e < 0.92 ? `blur(${(1 - e) * (grande ? 10 : 8)}px)` : undefined, textShadow: color === C.papel ? '0 6px 40px rgba(0,0,0,0.6)' : undefined, ...estilo}}>
      {children}
    </div>
  );
};

const Rotulos: React.FC<{f: number}> = ({f}) => (
  <>
    <Linea f={f} a={TIRA + 3} b={NADIE - 3} y={372}>Y tu directo, 4 horas.</Linea>
    <Linea f={f} a={NADIE} b={SCAN - 4} y={372}>Nadie la va a encontrar.</Linea>
    <Linea f={f} a={SCAN} b={VACIO} y={356} grande>Tu marca sí.</Linea>
    <Linea f={f} a={DROP} b={ABANICO - 3} y={248} grande>Y te la deja lista.</Linea>
    <Linea f={f} a={ABANICO + 2} b={CINCO - 3} y={300}>Subtítulos, título y 9:16.</Linea>
    <Linea f={f} a={CINCO} b={LOGO - 5} y={300}>
      De 4 horas, <span style={{color: C.naranja}}>5 clips</span>.
    </Linea>
    <Linea f={f} a={LOGO + 26} b={FIN + 10} y={760 + 170} color={C.tinta}>Del directo al clip.</Linea>
  </>
);

/* ---------- cámara ---------- */

const camara = (f: number) => {
  const tira = f >= TIRA && f < DROP ? mix(1, 1.05, p(f, TIRA, VACIO - TIRA, E.io)) * (1 - 0.03 * E.io(P.antes(f, DROP, 7))) : 1;
  const golpe = f >= DROP ? 1 + 0.05 * Math.exp(-(f - DROP) / 5) : 1;
  const late = f >= TIRA ? 1 + 0.008 * P.latido(f) : 1;
  // un plano vertical no pasa de 2 s quieto: empujón en cada compás del abanico
  const empujon = (f >= ABANICO ? 1 + 0.05 * p(f, ABANICO, 10, E.out) : 1) * (f >= CINCO ? 1 + 0.1 * p(f, CINCO, 10, E.out) * (1 - E.in(P.antes(f, LOGO, 12))) : 1);
  return `scale(${tira * golpe * late * empujon})`;
};

const Grano: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 44%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)', opacity: c01((f - TIRA + 8) / 12) * (1 - 0.85 * p(f, LOGO, 10))}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
      <filter id="grano-h">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2)} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter="url(#grano-h)" />
    </svg>
  </AbsoluteFill>
);

/* ---------- sonido en capas (galería compartida) ---------- */

type Capa = {src: string; f: number; vol: number; pico?: number};
const golpe = (f: number, peso = 1): Capa[] => [
  {src: 'capas/golpe-inverso.wav', f, vol: 0.32 * peso, pico: 28},
  {src: 'capas/golpe-sub.wav', f, vol: 0.85 * peso, pico: 1},
  {src: 'sfx/golpe.wav', f, vol: 0.38 * peso, pico: 1},
  {src: 'capas/golpe-ataque.wav', f, vol: 0.45 * peso},
  {src: 'capas/golpe-cola.wav', f, vol: 0.4 * peso, pico: 1},
];
const CAPAS: Capa[] = [
  // gancho: el adelantamiento pega en el golpe 29
  {src: 'sfx/whoosh-el.wav', f: 17, vol: 0.22, pico: 17},
  {src: 'capas/golpe-sub.wav', f: G2, vol: 0.7, pico: 1},
  {src: 'capas/golpe-ataque.wav', f: G2, vol: 0.4},
  {src: 'sfx/lg-golpe.wav', f: G2, vol: 0.3},
  // la jugada se encoge: transición con su aire y un toque al asentarse
  {src: 'sfx/transicion.wav', f: TIRA, vol: 0.4, pico: 8},
  {src: 'capas/golpe-sub.wav', f: TIRA, vol: 0.4, pico: 1},
  {src: 'sfx/lg-toque.wav', f: TIRA + 8, vol: 0.3},
  // rebobinado: barridos en cada golpe y una subida que termina cuando el carril frena
  {src: 'sfx/lg-deslizar.wav', f: 58, vol: 0.3, pico: 7},
  {src: 'sfx/lg-deslizar.wav', f: 65, vol: 0.26, pico: 7},
  {src: 'sfx/lg-deslizar.wav', f: 72, vol: 0.3, pico: 7},
  {src: 'sfx/lg-deslizar.wav', f: 79, vol: 0.22, pico: 7},
  {src: 'sfx/lg-subida.wav', f: NADIE, vol: 0.26, pico: 36},
  {src: 'capas/golpe-sub.wav', f: NADIE, vol: 0.5, pico: 1},
  {src: 'capas/golpe-cola.wav', f: NADIE, vol: 0.2, pico: 1},
  // la app encuentra: en cada momento, deslizar + toque + ataque, cada vez más fuerte
  {src: 'sfx/card-in.wav', f: SCAN - 1, vol: 0.3, pico: 8},
  ...HALLA.flatMap((h, i): Capa[] => [
    {src: 'sfx/lg-deslizar.wav', f: h, vol: 0.2 + 0.03 * i, pico: 7},
    {src: 'sfx/lg-toque.wav', f: h + 2, vol: 0.3 + 0.05 * i},
    {src: 'capas/slice-ataque.wav', f: h + 2, vol: 0.5 + 0.06 * i, pico: 2},
    {src: 'sfx/pop.wav', f: h + 2, vol: 0.14 + 0.03 * i},
  ]),
  // tensión: riser y succión al revés que terminan justo en el drop
  {src: 'sfx/riser.wav', f: DROP, vol: 0.34, pico: 43},
  {src: 'capas/whoosh-el-inverso.wav', f: DROP, vol: 0.4, pico: 72},
  ...golpe(DROP, 1),
  {src: 'sfx/logo-hit.wav', f: DROP, vol: 0.4},
  // el giro 3D: un aire de lente a la ida y otro más corto a la vuelta
  {src: 'sfx/lg-lente.wav', f: GIRO_A + 12, vol: 0.3, pico: 10},
  {src: 'sfx/lg-deslizar.wav', f: GIRO_B - 8, vol: 0.2, pico: 7},
  // abanico: golpe y cuatro móviles que salen, cada uno con su pop y su barrido
  ...golpe(ABANICO, 0.55),
  ...[1, 2, 3, 4].flatMap((i): Capa[] => [
    {src: 'sfx/pop.wav', f: SALIDAS[i] + 2, vol: 0.3},
    {src: 'sfx/card-in.wav', f: SALIDAS[i] + 4, vol: 0.16, pico: 8},
  ]),
  {src: 'sfx/lg-brillo.wav', f: ABANICO + 12, vol: 0.2, pico: 2},
  ...golpe(CINCO, 0.5),
  {src: 'sfx/lg-ok.wav', f: CINCO + 2, vol: 0.34, pico: 1},
  ...PASOS.map((a): Capa => ({src: 'sfx/lg-deslizar.wav', f: a + 5, vol: 0.3, pico: 7})),
  {src: 'sfx/lg-toque.wav', f: 312 + 9, vol: 0.2},
  // logo
  {src: 'capas/magia-inverso.wav', f: LOGO, vol: 0.4, pico: 15},
  ...golpe(LOGO, 0.85),
  {src: 'sfx/logo-hit.wav', f: LOGO + 2, vol: 0.45},
  {src: 'capas/logo-hit-cola.wav', f: LOGO + 2, vol: 0.5, pico: 2},
  {src: 'sfx/magia.wav', f: LOGO + 26, vol: 0.22, pico: 8},
];

const ambiente = (f: number) => {
  if (f >= VACIO && f < DROP) return 0;
  const base = mix(0.5, 0.1, P.energia(f));
  return base * c01(f / 10) * (f >= DROP ? c01((f - DROP) / 20) : 1);
};
/** el aire sigue a lo que se mueve: el carril de miniaturas y los móviles */
const aire = (f: number) => {
  const carril = f < DROP ? Math.abs(pos(f + 1) - pos(f)) / 3 : 0;
  const clips = f >= DROP && f < LOGO ? Math.abs(posClip(1, f + 1).x - posClip(1, f).x) / 40 + Math.abs(giro3D(f + 1).y - giro3D(f).y) / 4 : 0;
  return Math.min(0.32, 0.05 + 0.27 * Math.min(1, carril + clips));
};
const musica = (f: number) => {
  const vacio = f >= VACIO && f < DROP ? 0.55 : 1;
  return 0.75 * c01(f / 4) * vacio * (1 - p(f, FIN - 14, 14, E.in));
};

const Sonido: React.FC = () => (
  <>
    <Audio src={staticFile("musica.wav")} startFrom={156} volume={musica} />
    <Audio src={staticFile('ambiente.wav')} volume={ambiente} />
    <Audio src={staticFile('aire.wav')} volume={aire} />
    {CAPAS.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.f - (c.pico ?? 0))} layout="none">
        <Audio src={staticFile(c.src)} volume={c.vol} />
      </Sequence>
    ))}
  </>
);

export const Historia: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.tinta, fontFamily: TEXTO}}>
      {f >= TIRA - 8 && f < LOGO + 12 ? <Fondo f={f} /> : null}
      <AbsoluteFill style={{transform: camara(f), transformOrigin: `${CX}px ${f >= DROP ? PYC : TY}px`}}>
        <Directo f={f} />
        <Ventana f={f} />
        <Morph f={f} />
        <Clips f={f} />
        <Giro f={f} />
      </AbsoluteFill>
      <Destello />
      <Gancho f={f} />
      <Rotulos f={f} />
      <Flash f={f} />
      <Logo f={f} />
      <Rotulos f={f >= LOGO + 26 ? f : -1} />
      <Grano f={f} />
      <Sonido />
    </AbsoluteFill>
  );
};
