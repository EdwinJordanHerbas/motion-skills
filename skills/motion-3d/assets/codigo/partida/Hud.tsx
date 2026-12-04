import React, {useMemo} from 'react';
import {useVideoConfig} from 'remotion';
import {ADELANTA, CARRIL_RIVAL, curva, kmh, LLEGADA, posicionCoche, puesto, sJugador, sRival} from './pista';

/*
 * El HUD de la partida, como el de un juego de carreras: puesto, vuelta, tiempo, velocímetro y
 * minimapa. Tipografía estrecha en cursiva y paneles oscuros translúcidos; el amarillo es del juego,
 * no de la marca, para que no compita con el naranja del vídeo.
 */

const AMARILLO = '#ffd23f';
const F: React.CSSProperties = {fontFamily: "'Big Shoulders', 'Arial Narrow', sans-serif", fontWeight: 800, fontStyle: 'italic', color: '#fff', textShadow: '0 2px 0 rgba(0,0,0,0.45)'};

const tiempo = (f: number) => {
  const t = 62.48 + f / 30;
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};

const Minimapa: React.FC<{f: number; lado: number}> = ({f, lado}) => {
  const pts = useMemo(() => curva.getSpacedPoints(160), []);
  const minX = -100;
  const maxX = 110;
  const minZ = -5;
  const maxZ = 95;
  const k = lado / (maxX - minX);
  const P = (x: number, z: number) => [(x - minX) * k, (maxZ - z) * k * 1.0] as const;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${P(p.x, p.z).join(',')}`).join(' ') + 'Z';
  const yo = posicionCoche(sJugador(f), 0).pos;
  return (
    <svg width={lado} height={(maxZ - minZ) * k} style={{overflow: 'visible'}}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={9} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={4} strokeLinejoin="round" />
      {ADELANTA.map((_, i) => {
        const r = posicionCoche(sRival(i, f), CARRIL_RIVAL[i]).pos;
        const [x, y] = P(r.x, r.z);
        return <circle key={i} cx={x} cy={y} r={5} fill="#d9d9d9" stroke="#000" strokeWidth={1.5} />;
      })}
      <circle cx={P(yo.x, yo.z)[0]} cy={P(yo.x, yo.z)[1]} r={7} fill={AMARILLO} stroke="#000" strokeWidth={2} />
    </svg>
  );
};

export const Hud: React.FC<{f: number; vertical?: boolean}> = ({f, vertical = false}) => {
  const {width} = useVideoConfig();
  const u = width / (vertical ? 1080 : 1920); // escala del HUD
  const pos = puesto(f);
  const v = Math.round(kmh(f));
  const cambio = ADELANTA.some((a) => f >= a && f < a + 10);
  const fin = f >= LLEGADA;
  const arco = Math.min(1, v / 300);
  const R = 92 * u;
  const largoArco = Math.PI * 1.5 * R;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* puesto */}
      <div style={{position: 'absolute', left: 48 * u, top: (vertical ? 210 : 40) * u, display: 'flex', alignItems: 'baseline', gap: 6 * u}}>
        <div style={{...F, fontSize: 150 * u, lineHeight: 0.8, color: cambio ? AMARILLO : '#fff', transform: `scale(${cambio ? 1.12 : 1})`, transformOrigin: 'left bottom'}}>{pos}</div>
        <div style={{...F, fontSize: 54 * u}}>{pos === 1 ? 'º' : 'º'}/8</div>
      </div>
      <div style={{...F, position: 'absolute', left: 52 * u, top: (vertical ? 350 : 172) * u, fontSize: 34 * u, fontWeight: 700, opacity: 0.92}}>
        VUELTA 3/3 · {tiempo(f)}
      </div>
      {/* minimapa: abajo a la izquierda, porque arriba a la derecha va el logo que pone OBS */}
      {!vertical ? (
        <div style={{position: 'absolute', left: 48 * u, bottom: 44 * u, padding: 16 * u, borderRadius: 14 * u, background: 'rgba(10,10,14,0.38)'}}>
          <Minimapa f={f} lado={250 * u} />
        </div>
      ) : null}
      {/* velocímetro */}
      <div style={{position: 'absolute', right: (vertical ? 60 : 70) * u, bottom: (vertical ? 260 : 50) * u, width: 2 * R + 30 * u, height: 2 * R + 30 * u}}>
        <svg width={2 * R + 30 * u} height={2 * R + 30 * u} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${R + 15 * u},${R + 15 * u}) rotate(135)`}>
            <circle r={R} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={14 * u} strokeDasharray={`${largoArco} 999`} />
            <circle r={R} fill="none" stroke={v > 230 ? AMARILLO : '#fff'} strokeWidth={9 * u} strokeDasharray={`${largoArco * arco} 999`} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{...F, position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontSize: 74 * u, lineHeight: 0.9}}>{v}</div>
          <div style={{fontSize: 24 * u, opacity: 0.85}}>KM/H</div>
        </div>
      </div>
      {fin ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: vertical ? '38%' : '30%', textAlign: 'center'}}>
          <div style={{...F, fontSize: 170 * u, color: AMARILLO, lineHeight: 0.9, transform: `scale(${1 + 0.6 * Math.exp(-(f - LLEGADA) / 4)})`, opacity: Math.min(1, (f - LLEGADA) / 4)}}>¡VICTORIA!</div>
        </div>
      ) : null}
    </div>
  );
};
