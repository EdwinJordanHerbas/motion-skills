import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas, useOffthreadVideoTexture} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {EXRLoader} from 'three/examples/jsm/loaders/EXRLoader.js';
import estudio from '@pmndrs/assets/hdri/studio.exr';
import {marcoTelefono} from './Telefono';

/*
 * El mismo móvil que Telefono.tsx, pero en 3D de verdad, para cuando gira y se le ve el canto.
 * Se coloca encima del móvil 2D con una cámara de 1 unidad = 1 píxel (fov estrecho), con las mismas
 * medidas de marco, bisel y radio; en giro 0 los dos coinciden y el relevo no se ve.
 * Cuerpo: un rectángulo redondeado extruido con bisel (el canto de titanio pulido que refleja el estudio),
 * cristal negro delante, la pantalla con el clip como textura de vídeo, isla dinámica, botones,
 * y detrás vidrio esmerilado con el módulo de cámaras.
 */

const rectRedondo = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

/** ShapeGeometry con UV de 0 a 1 sobre su caja, para poner una textura sin deformarla */
const planoRedondo = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(rectRedondo(w, h, r), 16);
  const pos = g.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
};

let hdri: Promise<THREE.DataTexture> | null = null;
const useEstudio = () => {
  const [t, setT] = useState<THREE.DataTexture | null>(null);
  const [h] = useState(() => delayRender('HDRI del estudio'));
  useEffect(() => {
    hdri ??= new EXRLoader().loadAsync(estudio).then((x) => {
      x.mapping = THREE.EquirectangularReflectionMapping;
      return x;
    });
    hdri.then((x) => {
      setT(x);
      continueRender(h);
    });
  }, [h]);
  return t;
};

const Pantalla: React.FC<{src: string; w: number; h: number; r: number; z: number}> = ({src, w, h, r, z}) => {
  const tex = useOffthreadVideoTexture({src});
  const geo = useMemo(() => planoRedondo(w, h, r), [w, h, r]);
  const advance = useThree((s) => s.advance);
  const frame = useCurrentFrame();
  // la textura llega después del render de este fotograma: se retiene la captura hasta repintar el lienzo con ella
  const espera = useRef<number | null>(null);
  useLayoutEffect(() => {
    const h = delayRender('Pintar la pantalla del móvil 3D');
    espera.current = h;
    return () => {
      if (espera.current === h) {
        espera.current = null;
        continueRender(h);
      }
    };
  }, [frame]);
  useEffect(() => {
    if (!tex || espera.current === null) return;
    const h = espera.current;
    requestAnimationFrame(() => {
      advance(performance.now());
      requestAnimationFrame(() => {
        if (espera.current === h) {
          espera.current = null;
          continueRender(h);
        }
      });
    });
  }, [tex, advance]);
  if (!tex) return null;
  tex.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh key={tex.uuid} geometry={geo} position={[0, 0, z]}>
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

type Props = {src: string; w: number; h: number; x: number; y: number; giroY: number; giroX: number; giroZ: number; escala: number};

const Movil: React.FC<Props & {env: THREE.Texture}> = ({src, w, h, x, y, giroY, giroX, giroZ, escala, env}) => {
  const {scene, gl} = useThree();
  scene.environment = env;
  scene.environmentIntensity = 1;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1;
  const {width, height} = useVideoConfig();
  const {marco, bisel, radioPantalla} = marcoTelefono(w);
  const W = w + 2 * (marco + bisel);
  const H = h + 2 * (marco + bisel);
  const R = radioPantalla + marco + bisel;
  const fondo = W * 0.085; // grosor del móvil
  const bev = marco * 0.9;
  const cuerpo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(rectRedondo(W - 2 * bev, H - 2 * bev, R - bev), {depth: fondo - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 6, curveSegments: 24});
    g.translate(0, 0, -(fondo - 2 * bev) / 2);
    return g;
  }, [W, H, R, fondo, bev]);
  const cristal = useMemo(() => planoRedondo(W - 2 * marco * 0.6, H - 2 * marco * 0.6, R - marco * 0.6), [W, H, R, marco]);
  const trasera = useMemo(() => planoRedondo(W - 2 * marco * 0.6, H - 2 * marco * 0.6, R - marco * 0.6), [W, H, R, marco]);
  const isla = useMemo(() => planoRedondo(w * 0.34, w * 0.1, w * 0.05), [w]);
  const modulo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(rectRedondo(W * 0.42, W * 0.42, W * 0.1), {depth: fondo * 0.12, bevelEnabled: true, bevelThickness: fondo * 0.06, bevelSize: fondo * 0.06, bevelSegments: 4});
    return g;
  }, [W, fondo]);
  const delante = fondo / 2 + 0.2;
  return (
    <group position={[x - width / 2, -(y - height / 2), 0]} rotation={[giroX, giroY, giroZ]} scale={escala}>
      {/* canto y cuerpo: titanio pulido */}
      <mesh geometry={cuerpo}>
        <meshPhysicalMaterial color="#8e8e95" metalness={1} roughness={0.28} clearcoat={0.4} clearcoatRoughness={0.2} />
      </mesh>
      {/* cristal negro delante, que refleja el estudio */}
      <mesh geometry={cristal} position={[0, 0, delante]}>
        <meshPhysicalMaterial color="#030304" metalness={0} roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} />
      </mesh>
      <Pantalla src={src} w={w} h={h} r={radioPantalla} z={delante + 1.2} />
      <mesh geometry={isla} position={[0, h / 2 - w * 0.035 - w * 0.05, delante + 2.4]}>
        <meshBasicMaterial color="#000" />
      </mesh>
      {/* reflejo del cristal por encima de la pantalla */}
      <mesh geometry={cristal} position={[0, 0, delante + 3.2]}>
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.07} metalness={1} roughness={0.04} depthWrite={false} />
      </mesh>
      {/* botones */}
      {[0.2, 0.12].map((dy, i) => (
        <mesh key={i} position={[-W / 2 - marco * 0.25, H * dy, 0]}>
          <boxGeometry args={[marco * 0.9, h * 0.075, fondo * 0.45]} />
          <meshStandardMaterial color="#8e8e95" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[W / 2 + marco * 0.25, H * 0.16, 0]}>
        <boxGeometry args={[marco * 0.9, h * 0.11, fondo * 0.45]} />
        <meshStandardMaterial color="#8e8e95" metalness={1} roughness={0.3} />
      </mesh>
      {/* trasera de vidrio esmerilado y el módulo de cámaras */}
      <mesh geometry={trasera} position={[0, 0, -delante]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color="#3a3836" roughness={0.55} metalness={0.1} clearcoat={0.3} />
      </mesh>
      <group position={[W * 0.22, H / 2 - W * 0.3, -delante]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={modulo}>
          <meshPhysicalMaterial color="#45423f" roughness={0.3} metalness={0.2} clearcoat={1} />
        </mesh>
        {[[-0.09, 0.09], [-0.09, -0.09], [0.09, 0]].map(([a, b], i) => (
          <mesh key={i} position={[a * W, b * W, fondo * 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[W * 0.065, W * 0.07, fondo * 0.18, 32]} />
            <meshPhysicalMaterial color="#0b0c10" roughness={0.1} metalness={0.6} clearcoat={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const Telefono3D: React.FC<Props> = (props) => {
  const {width, height} = useVideoConfig();
  const env = useEstudio();
  const fov = 18;
  const dist = height / 2 / Math.tan((fov / 2) * (Math.PI / 180));
  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} gl={{antialias: true}} camera={{fov, position: [0, 0, dist], near: 10, far: dist * 3}}>
      <directionalLight position={[-600, 900, 900]} intensity={1.6} color="#fff4e8" />
      {env ? <Movil {...props} env={env} /> : null}
    </ThreeCanvas>
  );
};
