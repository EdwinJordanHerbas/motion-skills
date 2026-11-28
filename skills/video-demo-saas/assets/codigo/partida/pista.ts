import * as THREE from 'three';

/*
 * La pista y la carrera, calculadas una vez y deterministas (mismo fotograma = misma imagen).
 * Unidades: 1 = la anchura de un coche de Kenney escalado (≈ 2 m). La pista es una spline cerrada;
 * cada coche es una distancia s(f) a lo largo de ella y un carril lateral.
 */

export const FPS = 30;
export const DURACION = 420; // 14 s de partida

const PUNTOS: [number, number][] = [
  [-60, 0], [-20, 0], [20, 0], [60, 0], [92, 10], [108, 40], [96, 74], [62, 88], [28, 80],
  [8, 60], [-14, 50], [-44, 62], [-78, 58], [-98, 34], [-92, 10],
];

export const curva = new THREE.CatmullRomCurve3(PUNTOS.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
export const LARGO = curva.getLength();
export const ANCHO = 7; // asfalto
const MUESTRAS = 1600;
const tabla = curva.getSpacedPoints(MUESTRAS);

const md = (a: number, n: number) => ((a % n) + n) % n;
export const enPista = (s: number) => {
  const u = md(s, LARGO) / LARGO;
  const pos = curva.getPointAt(u);
  const tan = curva.getTangentAt(u).normalize();
  const lado = new THREE.Vector3(-tan.z, 0, tan.x); // a la izquierda del sentido de la marcha
  return {pos, tan, lado};
};

/** curvatura aproximada (1/radio) en s */
const curvatura = (s: number) => {
  const a = enPista(s - 3).tan;
  const b = enPista(s + 3).tan;
  return a.angleTo(b) / 6;
};

/** distancia de un punto a la línea central de la pista */
export const distanciaPista = (x: number, z: number) => {
  let m = Infinity;
  for (let i = 0; i < tabla.length; i += 4) {
    const d = Math.hypot(tabla[i].x - x, tabla[i].z - z);
    if (d < m) m = d;
  }
  return m;
};

// la meta, en la recta de salida
export const META = LARGO * 0.0 + 70; // s de la línea de meta (x ≈ 10)

// velocidad del jugador: frena en las curvas
const velJugador = (s: number) => 34 - 70 * Math.min(0.16, curvatura(s + 12));

/** s(f) del jugador: llega a la meta en el fotograma LLEGADA de la última vuelta */
export const LLEGADA = 384;
const sJ: number[] = [0];
for (let f = 1; f <= DURACION + 40; f++) sJ.push(sJ[f - 1] + velJugador(sJ[f - 1]) / FPS);
const desfase = META + LARGO - sJ[LLEGADA]; // la carrera empieza a mitad de la última vuelta
export const sJugador = (f: number) => {
  const i = Math.max(0, Math.min(sJ.length - 2, Math.floor(f)));
  const t = f - i;
  return desfase + sJ[i] * (1 - t) + sJ[i + 1] * t;
};

// rivales: van al 92 % del ritmo del jugador y empiezan por delante; el jugador los pasa en ADELANTA[i]
export const ADELANTA = [96, 214, 330];
const RITMO = 0.92;
const ventaja = ADELANTA.map((fa) => (sJugador(fa) - sJugador(0)) * (1 - RITMO));
export const sRival = (i: number, f: number) => {
  const base = sJugador(0) + ventaja[i] + (sJugador(f) - sJugador(0)) * RITMO;
  // una vez adelantado, el rival pierde ritmo (sale del rebufo) y se queda atrás antes de tapar la cámara
  const tras = f > ADELANTA[i] ? (sJugador(f) - sJugador(ADELANTA[i])) * 0.14 : 0;
  return base - tras;
};
export const CARRIL_RIVAL = [1.75, -1.75, 1.75];

/** carril del jugador: se abre hacia el lado libre cuando tiene un rival cerca */
export const carrilJugador = (f: number) => {
  let c = 0;
  ADELANTA.forEach((fa, i) => {
    const d = (f - fa) / 30; // segundos desde el adelantamiento
    // se abre 1,6 s antes y vuelve al centro 1,2 s después (meseta suave)
    const sube = 1 / (1 + Math.exp(-(d + 1.1) * 5));
    const baja = 1 / (1 + Math.exp((d - 0.8) * 5));
    c += -Math.sign(CARRIL_RIVAL[i]) * 1.75 * sube * baja;
  });
  return c;
};

/** puesto del jugador en el fotograma f */
export const puesto = (f: number) => 1 + ADELANTA.filter((fa) => f < fa).length;

/** velocidad en km/h para el HUD */
export const kmh = (f: number) => (sJugador(f + 1) - sJugador(f)) * FPS * 7.2;

export const posicionCoche = (s: number, carril: number) => {
  const {pos, tan, lado} = enPista(s);
  return {pos: pos.clone().addScaledVector(lado, carril), tan, lado};
};
