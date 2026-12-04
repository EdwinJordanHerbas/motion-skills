/*
 * pulso.ts · la imagen colgada de la música.
 *
 * Lee el JSON de `scripts/pulso.py` (golpes, compases, energía por fotograma y secciones) y da funciones puras del
 * fotograma para que el movimiento siga a la música:
 *
 *   const P = crearPulso(datos);
 *   P.energia(f)        0-1, cuánto «empuja» la música ahora (volumen + graves, suavizado)
 *   P.latido(f)         1 en cada golpe y cae en ~6 fotogramas; en el primer tiempo del compás vale 1, en los demás 0,55
 *   P.tiempo(f)         reloj de la escena con cámara lenta: avanza a 0,3× en la calma y a 1,4× en el drop
 *   P.velocidad(f)      la derivada de tiempo(f), para la estela, el aire y el desenfoque
 *   P.escalon(f, a)     cuenta golpes desde `a`, con un paso suave al principio de cada uno (se mueve en el golpe y se para)
 *   P.antes(f, corte)   0→1 en los fotogramas previos a un corte: la anticipación (aspirar, encoger, congelar)
 *   P.golpeCerca(f)     el golpe más cercano, para encajar un corte que cae a ojo
 *   P.seccion(f)        'calma' | 'subida' | 'vacio' | 'drop' | 'groove'
 *   P.banda(f, 'graves')     0-1 de un instrumento: graves (bombo y bajo), medios o agudos (platos y palmas)
 *   P.pega(f, 'graves')      1 cuando pega ese instrumento y cae en ~4 fotogramas: cada elemento escucha el suyo
 *   P.espectro(f)            12 bandas de 60 Hz a 10 kHz, para barras y ondas que se mueven con la música real
 *
 * Y `estela()`: desenfoque de movimiento real para un objeto, muestreando su posición en sub-fotogramas
 * (obturador de 180°), sin @remotion/motion-blur y sin coste para el resto del cuadro.
 *
 * Todo es determinista: nada de Math.random(), Date ni estado entre fotogramas.
 */

export type Seccion = 'calma' | 'subida' | 'vacio' | 'drop' | 'groove';

export type DatosPulso = {
  fps: number;
  duracion: number;
  bpm: number;
  golpe: number;
  drop: number;
  vacio: number;
  golpes: number[];
  compases: number[];
  secciones: {tipo: Seccion; a: number; b: number}[];
  energia: number[];
  bandas?: Record<Banda, number[]>;
  ataques?: Record<'graves' | 'agudos', number[]>;
  espectro?: number[][];
};

export type Banda = 'graves' | 'medios' | 'agudos';

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const suave = (t: number) => t * t * (3 - 2 * t);

export const crearPulso = (d: DatosPulso, opciones: {lento?: number; rapido?: number; cola?: number} = {}) => {
  const lento = opciones.lento ?? 0.3;
  const rapido = opciones.rapido ?? 1.4;
  const cola = opciones.cola ?? 6;
  const compas = new Set(d.compases);

  const energia = (f: number) => {
    const i = Math.max(0, Math.min(d.energia.length - 1, f));
    const a = Math.floor(i);
    const b = Math.min(d.energia.length - 1, a + 1);
    return mix(d.energia[a], d.energia[b], i - a);
  };

  // reloj con cámara lenta: integral de la velocidad, precalculada
  const vel = d.energia.map((e) => mix(lento, rapido, e));
  const acum: number[] = [0];
  for (let i = 1; i < vel.length; i++) acum.push(acum[i - 1] + (vel[i - 1] + vel[i]) / 2);
  const tiempo = (f: number) => {
    if (f <= 0) return f * vel[0];
    const n = acum.length - 1;
    if (f >= n) return acum[n] + (f - n) * vel[n];
    const a = Math.floor(f);
    return mix(acum[a], acum[a + 1], f - a);
  };
  const velocidad = (f: number) => vel[Math.max(0, Math.min(vel.length - 1, Math.round(f)))];

  const golpeAnterior = (f: number) => {
    let g = -Infinity;
    for (const b of d.golpes) if (b <= f) g = b;
    return g;
  };
  const latido = (f: number, k = cola) => {
    const g = golpeAnterior(f);
    if (!isFinite(g)) return 0;
    return (compas.has(g) ? 1 : 0.55) * Math.exp(-(f - g) / k);
  };
  const escalon = (f: number, a: number, paso = 7) => {
    const gs = d.golpes.filter((b) => b >= a && b <= f);
    if (!gs.length) return 0;
    const ultimo = gs[gs.length - 1];
    return gs.length - 1 + suave(c01((f - ultimo) / paso));
  };
  const antes = (f: number, corte: number, n = 8) => (f >= corte ? 0 : c01(1 - (corte - f) / n));
  const golpeCerca = (f: number) => d.golpes.reduce((m, b) => (Math.abs(b - f) < Math.abs(m - f) ? b : m), d.golpes[0] ?? f);
  const seccion = (f: number): Seccion => (d.secciones.find((s) => f >= s.a && f <= s.b) ?? d.secciones[d.secciones.length - 1]).tipo;

  const muestra = (xs: number[] | undefined, f: number) => {
    if (!xs || !xs.length) return 0;
    const i = Math.max(0, Math.min(xs.length - 1, f));
    const a = Math.floor(i);
    return mix(xs[a], xs[Math.min(xs.length - 1, a + 1)], i - a);
  };
  const banda = (f: number, b: Banda) => muestra(d.bandas?.[b], f);
  const pega = (f: number, b: 'graves' | 'agudos', k = 4) => {
    let g = -Infinity;
    for (const x of d.ataques?.[b] ?? []) if (x <= f) g = x;
    return isFinite(g) ? Math.exp(-(f - g) / k) : 0;
  };
  const espectro = (f: number) => d.espectro?.[Math.max(0, Math.min(d.espectro.length - 1, Math.round(f)))] ?? [];

  return {d, energia, tiempo, velocidad, latido, escalon, antes, golpeCerca, golpeAnterior, seccion, banda, pega, espectro};
};

export type Pulso = ReturnType<typeof crearPulso>;

/**
 * Desenfoque de movimiento de un objeto: n muestras de su posición dentro del obturador, cada una con su opacidad.
 * Pinta el objeto una vez por muestra (la última es la nítida). Con 180° y 6 muestras basta para una flecha o un icono.
 *   estela((t) => ({x: ..., y: ..., r: ...}), f).map((m, i) => <Flecha key={i} {...m} />)
 */
export const estela = <T extends object>(pos: (t: number) => T, f: number, n = 6, obturador = 180) => {
  const ventana = obturador / 360;
  return Array.from({length: n}, (_, i) => {
    const k = i / (n - 1); // 0 = la más vieja, 1 = la actual
    return {...pos(f - ventana * (1 - k)), opacidad: i === n - 1 ? 1 : 0.18 + 0.32 * k};
  });
};

/**
 * Cuántos elementos enseñar según la energía: pocos en la calma, muchos en el drop. Usa el máximo de energía hasta ese
 * fotograma, así lo que ya ha salido no desaparece cuando la música respira.
 */
export const cuantos = (P: Pulso, f: number, min: number, max: number) => {
  let m = 0;
  for (let i = 0; i <= Math.min(f, P.d.energia.length - 1); i++) m = Math.max(m, P.d.energia[i]);
  return Math.round(mix(min, max, m));
};
