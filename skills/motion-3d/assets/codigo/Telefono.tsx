import React from 'react';

/*
 * Un móvil dibujado con criterio de producto, no una tarjeta con esquinas redondas:
 * marco de titanio con bisel (luz arriba a la izquierda, sombra abajo a la derecha), cristal negro
 * alrededor de la pantalla, isla dinámica, botones laterales que sobresalen y un brillo de cristal
 * que se desliza cuando el móvil gira. Todas las medidas salen de la anchura de la pantalla, así que
 * el mismo móvil se ve igual a cualquier tamaño.
 */

export const marcoTelefono = (w: number) => ({
  marco: Math.max(3, w * 0.028), // titanio
  bisel: Math.max(3, w * 0.034), // cristal negro alrededor de la pantalla
  radioPantalla: w * 0.13,
});

export const Telefono: React.FC<{w: number; h: number; giro?: number; children: React.ReactNode; sombra?: string}> = ({w, h, giro = 0, children, sombra}) => {
  const {marco, bisel, radioPantalla} = marcoTelefono(w);
  const R = radioPantalla + bisel + marco;
  // el brillo del cristal recorre la pantalla según el giro (en grados)
  const brillo = 50 + giro * 6;
  return (
    <div style={{position: 'relative', width: w + 2 * (marco + bisel), height: h + 2 * (marco + bisel)}}>
      {/* botones: volumen a la izquierda, encendido a la derecha */}
      {[0.2, 0.3].map((y) => (
        <div key={y} style={{position: 'absolute', left: -marco * 0.55, top: (h + 2 * (marco + bisel)) * y, width: marco * 0.9, height: h * 0.075, borderRadius: marco, background: 'linear-gradient(90deg, #4a4a50, #9a9aa2)'}} />
      ))}
      <div style={{position: 'absolute', right: -marco * 0.55, top: (h + 2 * (marco + bisel)) * 0.26, width: marco * 0.9, height: h * 0.11, borderRadius: marco, background: 'linear-gradient(90deg, #9a9aa2, #4a4a50)'}} />
      {/* marco de titanio: degradado cónico para que el borde tenga luz y sombra como el metal de verdad */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: R,
          background: `conic-gradient(from ${200 + giro * 4}deg, #2c2c30, #8d8d94 12%, #e4e4ea 18%, #77777e 26%, #36363a 45%, #5c5c62 60%, #c9c9cf 70%, #4c4c52 80%, #2c2c30)`,
          boxShadow: sombra ?? '0 40px 80px rgba(0,0,0,0.55), 0 12px 24px rgba(0,0,0,0.35)',
        }}
      />
      {/* filo interior del marco: una línea fina de luz que separa el metal del cristal */}
      <div style={{position: 'absolute', inset: marco * 0.55, borderRadius: R - marco * 0.55, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.28), inset 0 1px 1px rgba(255,255,255,0.35)', background: '#050506'}} />
      {/* pantalla */}
      <div style={{position: 'absolute', left: marco + bisel, top: marco + bisel, width: w, height: h, borderRadius: radioPantalla, overflow: 'hidden', background: '#000'}}>
        {children}
        {/* reflejo del cristal: una diagonal muy suave, no un brillo de plástico */}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${brillo - 22}%, rgba(255,255,255,0.10) ${brillo - 6}%, rgba(255,255,255,0.03) ${brillo}%, rgba(255,255,255,0) ${brillo + 14}%)`, pointerEvents: 'none'}} />
        {/* isla dinámica */}
        <div style={{position: 'absolute', left: w / 2 - w * 0.17, top: w * 0.035, width: w * 0.34, height: w * 0.1, borderRadius: w, background: '#000', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)'}}>
          <div style={{position: 'absolute', right: w * 0.04, top: w * 0.025, width: w * 0.05, height: w * 0.05, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #2a3550, #07080c 70%)'}} />
        </div>
      </div>
    </div>
  );
};
