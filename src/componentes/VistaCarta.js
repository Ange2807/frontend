

import React, { useEffect, useState } from 'react';

export default function VistaCarta({ recetas, onVer, onEditar, onEliminar }) {
  const [actual, setActual] = useState(0);
  const [paused, setPaused] = useState(false);
  const [resumeQuick, setResumeQuick] = useState(false);
  const total = recetas.length;
  const SPACING = 100; // espacio vertical entre cartas
  const BASE_TOP = 40; // margen superior base
  const VISIBLE_RANGE = 2; // cantidad de cartas visibles hacia cada lado
  const CYCLE_INTERVAL = 1800; // ms entre avances automáticos
  const QUICK_RESUME = 350; // ms para reanudar rápido al quitar cursor

  // Offset circular mínimo para evitar saltos bruscos al pasar del final al inicio
  const circularOffset = (idx, current, n) => {
    let d = idx - current;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  // Animación automática tipo cascada
  useEffect(() => {
    if (total <= 1 || paused) return;
    const delay = resumeQuick ? QUICK_RESUME : CYCLE_INTERVAL;
    const t = setTimeout(() => {
      setActual(a => (a + 1) % total);
      // Después del primer avance tras quitar el cursor, vuelve al ritmo normal
      if (resumeQuick) setResumeQuick(false);
    }, delay);
    return () => clearTimeout(t);
  }, [total, paused, resumeQuick, actual]);

  const handlePrev = () => setActual(a => (a - 1 + total) % total);
  const handleNext = () => setActual(a => (a + 1) % total);

  // Layout en cascada vertical
  return (
    <div
      className="vista-carta-cascada-vertical"
      style={{height: '460px', position:'relative', width:'100%', overflow:'visible'}}
    >
      {recetas.map((r, idx) => {
        // Calcula posición y escala para efecto cascada vertical con offset circular
        const offset = circularOffset(idx, actual, total);
        const visible = Math.abs(offset) <= VISIBLE_RANGE;
        const style = {
          position: 'absolute',
          left: '50%',
          top: `calc(${BASE_TOP}px + ${offset * SPACING}px)`,
          zIndex: 10 - Math.abs(offset),
          opacity: visible ? 1 : 0,
          transform: `translateX(-50%) scale(${1 - Math.abs(offset)*0.08}) rotate(${offset*2}deg)`,
          boxShadow: offset === 0 ? '0 12px 32px rgba(44,62,80,0.18)' : '0 8px 32px rgba(44,62,80,0.10)',
          transition: 'all 0.5s cubic-bezier(.5,1.8,.5,1)',
          pointerEvents: 'auto',
        };
        return (
          <div
            key={r.id}
            className="carta-apilada carta-cascada"
            style={style}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => { setPaused(false); setResumeQuick(true); }}
          >
            <div className="carta-body">
              <h2>{r.title}</h2>
              <div className="carta-meta">{(r.ingredients?.length||0)} ingredientes • {(r.steps?.length||0)} pasos</div>
              <div className="carta-actions" style={{pointerEvents: offset===0?'auto':'none'}}>
                <button onClick={() => onVer(r)} title="Ver">
                  <svg width="20" height="20" viewBox="0 0 20 20"><path d="M2 10s3.5-6 8-6 8 6 8 6-3.5 6-8 6-8-6-8-6z" stroke="#2c3e50" strokeWidth="2" fill="none"/><circle cx="10" cy="10" r="2.5" fill="#2c3e50"/></svg>
                </button>
                <button onClick={() => onEditar(r)} title="Editar">
                  <svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 13.5V16h2.5l7.1-7.1a1.77 1.77 0 0 0-2.5-2.5L4 13.5z" stroke="#2980b9" strokeWidth="2" fill="none"/><path d="M12.5 6.5l1 1" stroke="#2980b9" strokeWidth="2"/></svg>
                </button>
                <button onClick={() => onEliminar(r)} title="Eliminar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M8 6h8V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v1z" fill="#e74c3c"/>
                    <rect x="6" y="6" width="12" height="2" rx="1" fill="#e74c3c"/>
                    <rect x="7" y="8" width="10" height="11" rx="2" fill="#e74c3c"/>
                    <rect x="8.25" y="10" width="1.5" height="7" rx="0.75" fill="#ffffff" opacity="0.95"/>
                    <rect x="11.25" y="10" width="1.5" height="7" rx="0.75" fill="#ffffff" opacity="0.95"/>
                    <rect x="14.25" y="10" width="1.5" height="7" rx="0.75" fill="#ffffff" opacity="0.95"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        );
      })}
      {/* Indicadores de navegación (clicables) */}
      <div style={{position:'absolute',right:18,top:'50%',transform:'translateY(-50%)',display:'flex',flexDirection:'column',gap:8}}>
        {Array.from({length:total}).map((_,i)=>(
          <button
            key={i}
            onClick={() => setActual(i)}
            title={`Ir a ${i+1}`}
            style={{
              width:12,
              height:12,
              borderRadius:'50%',
              border:'none',
              padding:0,
              background:i===actual?'#2980b9':'#e0e7ef',
              cursor:'pointer',
              boxShadow: i===actual ? '0 2px 8px rgba(41,128,185,0.35)' : 'none'
            }}
          />
        ))}
      </div>
    </div>
  );
}
