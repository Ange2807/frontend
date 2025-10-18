import React, { useState } from 'react';

export default function VistaCarrusel({ recetas, onVer, onEditar, onEliminar }) {
  const [actual, setActual] = useState(0);
  const total = recetas.length;
  if (total === 0) return <div className="carrusel-vacio">No hay recetas</div>;
  const r = recetas[actual];
  return (
    <div className="carrusel-wrap">
      <button className="carrusel-nav" onClick={() => setActual((actual-1+total)%total)}>&lt;</button>
      <div className="carrusel-tarjeta">
        {/* Sin imagen */}
        <div className="tarjeta-body">
          <h2>{r.title}</h2>
          <div className="tarjeta-meta">{(r.ingredients?.length||0)} ingredientes • {(r.steps?.length||0)} pasos</div>
          <div className="tarjeta-actions">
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
      <button className="carrusel-nav" onClick={() => setActual((actual+1)%total)}>&gt;</button>
    </div>
  );
}
