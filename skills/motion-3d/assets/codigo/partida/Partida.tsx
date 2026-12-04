import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EXRLoader} from 'three/examples/jsm/loaders/EXRLoader.js';
import atardecer from '@pmndrs/assets/hdri/sunset.exr';
import {ADELANTA, ANCHO, CARRIL_RIVAL, carrilJugador, curva, distanciaPista, enPista, LARGO, META, posicionCoche, sJugador, sRival} from './pista';
import {Hud} from './Hud';

/*
 * «Partida»: una carrera en 3D de verdad para el vídeo. Coches, árboles, gradas y pórticos son del
 * Racing Kit de Kenney (CC0); la luz y los reflejos, de un HDRI de atardecer de Poly Haven (CC0)
 * vía @pmndrs/assets. La pista, el asfalto y los pianos se generan aquí a lo largo de una spline.
 */

const MODELOS = ['raceCarOrange', 'raceCarWhite', 'raceCarRed', 'raceCarGreen', 'treeLarge', 'treeSmall', 'grandStandCovered', 'overheadLights', 'lightPostModern', 'tent', 'bannerTowerRed', 'flagCheckers', 'billboard', 'pitsGarage'] as const;
type Modelo = (typeof MODELOS)[number];
type Escena = {modelos: Record<Modelo, THREE.Object3D>; hdri: THREE.DataTexture};

let cache: Promise<Escena> | null = null;
const cargar = () => {
  if (cache) return cache;
  const gl = new GLTFLoader();
  cache = Promise.all([
    ...MODELOS.map((m) => gl.loadAsync(staticFile(`juego/${m}.glb`)).then((g) => {
      // los modelos de Kenney tienen el origen en una esquina: se centran en x/z y se apoyan en y = 0
      const box = new THREE.Box3().setFromObject(g.scene);
      const c = box.getCenter(new THREE.Vector3());
      g.scene.position.set(-c.x, -box.min.y, -c.z);
      const grupo = new THREE.Group();
      grupo.add(g.scene);
      grupo.traverse((o) => {
        const malla = o as THREE.Mesh;
        if (malla.isMesh) {
          malla.castShadow = true;
          malla.receiveShadow = true;
          const mats = ([] as THREE.Material[]).concat(malla.material as THREE.Material);
          const pintura: Record<string, [string, string]> = {raceCarOrange: ['pylon', '#ff5a10'], raceCarWhite: ['grey', '#efeee9'], raceCarRed: ['red', '#d8231c'], raceCarGreen: ['grass', '#17904a']};
          malla.material = mats.map((mat) => {
            const s = mat as THREE.MeshStandardMaterial;
            if (s.name.includes('glass')) return new THREE.MeshPhysicalMaterial({color: '#0d1016', roughness: 0.05, metalness: 0.2, clearcoat: 1});
            if (s.name.includes('carTire')) return new THREE.MeshStandardMaterial({color: '#18181a', roughness: 0.9});
            const pin = pintura[m];
            // pintura de coche: color saturado con laca encima, que es lo que da el reflejo del cielo
            if (pin && s.name === pin[0]) return new THREE.MeshPhysicalMaterial({color: pin[1], roughness: 0.38, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08});
            if (pin && s.name === 'grey') return new THREE.MeshStandardMaterial({color: '#2b2d31', roughness: 0.55, metalness: 0.3});
            return s;
          }) as unknown as THREE.Material;
          if ((malla.material as unknown as THREE.Material[]).length === 1) malla.material = (malla.material as unknown as THREE.Material[])[0];
        }
      });
      return [m, grupo] as const;
    })),
  ]).then(async (pares) => {
    const hdri = await new EXRLoader().loadAsync(atardecer);
    hdri.mapping = THREE.EquirectangularReflectionMapping;
    return {modelos: Object.fromEntries(pares) as unknown as Record<Modelo, THREE.Object3D>, hdri};
  });
  return cache;
};

const useEscena = () => {
  const [esc, setEsc] = useState<Escena | null>(null);
  const [h] = useState(() => delayRender('Cargando la partida'));
  useEffect(() => {
    cargar().then((e) => {
      setEsc(e);
      continueRender(h);
    });
  }, [h]);
  return esc;
};

/* ---------- texturas hechas en un canvas ---------- */

const ruido = (ctx: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, seed = 1) => {
  let x = seed * 9301;
  const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) {
    const v = r() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${a * r()})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
};

const texAsfalto = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const x = c.getContext('2d')!;
  x.fillStyle = '#3b3b40';
  x.fillRect(0, 0, 256, 512);
  ruido(x, 256, 512, 9000, 0.18, 3);
  // marcas de neumático: dos bandas más oscuras por donde pasan las ruedas
  for (const cx of [70, 186]) {
    const g = x.createLinearGradient(cx - 30, 0, cx + 30, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(cx - 30, 0, 60, 512);
  }
  // líneas de borde continuas y la central discontinua
  x.fillStyle = '#e9e6dd';
  x.fillRect(8, 0, 6, 512);
  x.fillRect(242, 0, 6, 512);
  x.fillRect(125, 0, 6, 220);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const texPiano = () => {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = '#d8312a';
  x.fillRect(0, 0, 32, 32);
  x.fillStyle = '#f1eee7';
  x.fillRect(0, 32, 32, 32);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** cielo de la tarde: azul arriba, naranja en el horizonte (el HDRI solo da la luz y los reflejos) */
const texCielo = () => {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 512;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#3f6fb0');
  g.addColorStop(0.32, '#7fa6cf');
  g.addColorStop(0.45, '#e9c3a0');
  g.addColorStop(0.5, '#f6a466');
  g.addColorStop(0.53, '#c9875c');
  g.addColorStop(1, '#5a4a3a');
  x.fillStyle = g;
  x.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const texCesped = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const x = c.getContext('2d')!;
  x.fillStyle = '#4f7a35';
  x.fillRect(0, 0, 512, 512);
  // franjas de segado
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
    x.fillRect(0, i * 64, 512, 64);
  }
  ruido(x, 512, 512, 30000, 0.22, 7);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 60);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/* ---------- geometría de la pista ---------- */

const cinta = (desde: number, hasta: number, y: number, repV: number) => {
  const N = 1200;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * LARGO;
    const {pos: p, lado} = enPista(s);
    const a = p.clone().addScaledVector(lado, desde);
    const b = p.clone().addScaledVector(lado, hasta);
    pos.push(a.x, y, a.z, b.x, y, b.z);
    uv.push(0, s / repV, 1, s / repV);
    if (i < N) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/* ---------- decorado: dónde va cada cosa (determinista) ---------- */

const hash = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Pieza = {m: Modelo; x: number; z: number; rot: number; k: number};
const decorado = (): Pieza[] => {
  const out: Pieza[] = [];
  // árboles: fuera de la pista, en grupos
  for (let i = 0; out.length < 420 && i < 4000; i++) {
    const x = -170 + 340 * hash(i, 1);
    const z = -90 + 260 * hash(i, 2);
    const d = distanciaPista(x, z);
    if (d < ANCHO / 2 + 7) continue;
    if (hash(i, 3) > 0.55 + 0.4 * Math.sin(x / 23) * Math.cos(z / 19)) continue; // bosquecillos
    out.push({m: hash(i, 4) > 0.4 ? 'treeLarge' : 'treeSmall', x, z, rot: hash(i, 5) * 6.28, k: 5 + 3 * hash(i, 6)});
  }
  // gradas a la derecha de la recta de meta, farolas y vallas publicitarias a lo largo del circuito
  for (let j = 0; j < 5; j++) {
    const {pos, lado, tan} = enPista(META - 40 + j * 16);
    const p = pos.clone().addScaledVector(lado, -(ANCHO / 2 + 8));
    out.push({m: 'grandStandCovered', x: p.x, z: p.z, rot: Math.atan2(tan.x, tan.z) - Math.PI / 2, k: 5});
  }
  for (let s = 0; s < LARGO; s += 26) {
    const {pos, lado, tan} = enPista(s);
    const l = s % 52 < 26 ? 1 : -1;
    const p = pos.clone().addScaledVector(lado, l * (ANCHO / 2 + 2.2));
    out.push({m: 'lightPostModern', x: p.x, z: p.z, rot: Math.atan2(tan.x, tan.z) + (l > 0 ? Math.PI / 2 : -Math.PI / 2), k: 6});
  }
  for (let s = 13; s < LARGO; s += 78) {
    const {pos, lado, tan} = enPista(s);
    const p = pos.clone().addScaledVector(lado, ANCHO / 2 + 6);
    out.push({m: 'billboard', x: p.x, z: p.z, rot: Math.atan2(tan.x, tan.z) - Math.PI / 2, k: 7});
  }
  for (let s = 40; s < LARGO; s += 110) {
    const {pos, lado, tan} = enPista(s);
    const p = pos.clone().addScaledVector(lado, -(ANCHO / 2 + 7));
    out.push({m: hash(s, 9) > 0.5 ? 'tent' : 'bannerTowerRed', x: p.x, z: p.z, rot: Math.atan2(tan.x, tan.z), k: 6});
  }
  return out;
};

/* ---------- la escena ---------- */

const Coche: React.FC<{obj: THREE.Object3D; s: number; carril: number; f: number; k?: number}> = ({obj, s, carril, f, k = 4.2}) => {
  const {pos, tan} = posicionCoche(s, carril);
  const delante = posicionCoche(s + 1.5, carril).pos;
  const giro = Math.atan2(delante.x - pos.x, delante.z - pos.z);
  const copia = useMemo(() => obj.clone(true), [obj]);
  const vibra = 0.012 * Math.sin(f * 2.7 + s);
  return (
    <group position={[pos.x, vibra, pos.z]} rotation={[0, giro, 0]} scale={k}>
      <primitive object={copia} />
      {/* sombra de contacto: el coche pisa el asfalto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[0.95, 1.7, 1]}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {void tan}
    </group>
  );
};

const Camara: React.FC<{f: number; vista: 'persecucion' | 'vertical'}> = ({f, vista}) => {
  const {camera} = useThree();
  // la cámara va detrás del coche con un poco de retraso (en s) y mira por delante
  const s = sJugador(f);
  const carril = carrilJugador(f) * 0.6;
  const atras = posicionCoche(s - (vista === 'vertical' ? 13 : 15), carril);
  const mira = posicionCoche(s + 12, carrilJugador(f) * 0.4);
  const v = sJugador(f + 1) - sJugador(f);
  const tiembla = 0.05 * Math.sin(f * 1.9) + 0.03 * Math.sin(f * 3.3);
  camera.position.set(atras.pos.x, (vista === 'vertical' ? 7.5 : 6) + tiembla, atras.pos.z);
  camera.lookAt(mira.pos.x, 1.4, mira.pos.z);
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = (vista === 'vertical' ? 62 : 52) + 6 * Math.min(1, v / 1.2);
  cam.near = 0.5;
  cam.far = 900;
  cam.updateProjectionMatrix();
  return null;
};

const Mundo: React.FC<{esc: Escena; f: number; vista: 'persecucion' | 'vertical'}> = ({esc, f, vista}) => {
  const {scene, gl} = useThree();
  const asfalto = useMemo(texAsfalto, []);
  const piano = useMemo(texPiano, []);
  const cesped = useMemo(texCesped, []);
  const pista = useMemo(() => cinta(-ANCHO / 2, ANCHO / 2, 0.02, 14), []);
  const pianoI = useMemo(() => cinta(ANCHO / 2, ANCHO / 2 + 0.9, 0.04, 3), []);
  const pianoD = useMemo(() => cinta(-ANCHO / 2 - 0.9, -ANCHO / 2, 0.04, 3), []);
  const arcen = useMemo(() => cinta(-ANCHO / 2 - 3.5, ANCHO / 2 + 3.5, 0.01, 6), []);
  const piezas = useMemo(decorado, []);
  const cielo = useMemo(texCielo, []);
  const clones = useMemo(() => piezas.map((p) => esc.modelos[p.m].clone(true)), [piezas, esc]);
  const meta = useMemo(() => {
    const {pos, tan} = enPista(META);
    return {x: pos.x, z: pos.z, rot: Math.atan2(tan.x, tan.z)};
  }, []);
  const coches = useMemo(() => ['raceCarWhite', 'raceCarRed', 'raceCarGreen'].map((m) => esc.modelos[m as Modelo]), [esc]);
  // se aplica en el render, no en un efecto: Remotion captura el fotograma antes de que corran los efectos
  {
    scene.environment = esc.hdri;
    scene.background = cielo;
    scene.environmentIntensity = 0.45;
    if (!scene.fog) scene.fog = new THREE.Fog('#f0b48a', 160, 520);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.92;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const s = sJugador(f);
  const yo = posicionCoche(s, carrilJugador(f)).pos;
  return (
    <>
      <hemisphereLight args={['#bcd3f0', '#3c5a2a', 0.55]} />
      {/* el sol bajo de la tarde, de lado: sombras largas. La cámara de sombras sigue al jugador */}
      <directionalLight
        position={[yo.x - 60, 45, yo.z - 35]}
        intensity={3.2}
        color="#ffc58f"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-far={200}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      >
        <object3D attach="target" position={[yo.x, 0, yo.z]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 40]} receiveShadow>
        <planeGeometry args={[1200, 1200]} />
        <meshStandardMaterial map={cesped} roughness={0.95} />
      </mesh>
      <mesh geometry={pista} receiveShadow>
        <meshStandardMaterial map={asfalto} roughness={0.78} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={pianoI} receiveShadow>
        <meshStandardMaterial map={piano} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={pianoD} receiveShadow>
        <meshStandardMaterial map={piano} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* línea de meta a cuadros y el pórtico de luces encima */}
      <group position={[meta.x, 0.05, meta.z]} rotation={[0, meta.rot, 0]}>
        {Array.from({length: 14}, (_, i) =>
          Array.from({length: 2}, (_, j) => (
            <mesh key={`${i}-${j}`} rotation={[-Math.PI / 2, 0, 0]} position={[-ANCHO / 2 + 0.25 + i * 0.5, 0, j * 0.5]}>
              <planeGeometry args={[0.5, 0.5]} />
              <meshStandardMaterial color={(i + j) % 2 ? '#111' : '#f3f3f0'} roughness={0.7} />
            </mesh>
          )),
        )}
        <primitive object={useMemo(() => esc.modelos.overheadLights.clone(true), [esc])} scale={[ANCHO * 0.78, 5.5, 5.5]} position={[0, 0, 0.5]} />
      </group>
      {piezas.map((p, i) => (
        <primitive key={i} object={clones[i]} position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]} scale={p.k} />
      ))}
      {coches.map((obj, i) => (
        <Coche key={i} obj={obj} s={sRival(i, f)} carril={CARRIL_RIVAL[i]} f={f} />
      ))}
      <Coche obj={esc.modelos.raceCarOrange} s={s} carril={carrilJugador(f)} f={f} />
      <Camara f={f} vista={vista} />
    </>
  );
};

export const Partida: React.FC<{vista?: 'persecucion' | 'vertical'; hud?: boolean; marca?: boolean}> = ({vista = 'persecucion', hud = true, marca = true}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const esc = useEscena();
  void ADELANTA;
  void curva;
  return (
    <AbsoluteFill style={{background: '#1a1410'}}>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: 55, position: [0, 6, -10]}}>
        {esc ? <Mundo esc={esc} f={f} vista={vista} /> : null}
      </ThreeCanvas>
      {hud ? <Hud f={f} vertical={vista === 'vertical'} /> : null}
      {/* el logo de Gratis que OBS pone en el directo (y en su grabación): arriba a la derecha, a un 4 % del
          borde derecho y un 6 % del de arriba, 150 × 56 en un lado corto de 1080 (según la especificación del producto) */}
      {marca ? <Img src={staticFile('marca/marca-agua-directo.png')} style={{position: 'absolute', right: width * 0.04, top: height * 0.06, width: (150 * Math.min(width, height)) / 1080}} /> : null}
    </AbsoluteFill>
  );
};
