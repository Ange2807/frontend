import React, { useEffect, useState } from 'react';
// Nota: Modal sin portal para evitar problemas de compatibilidad
import { useNavigate } from 'react-router-dom';
import Formulario from '../componentes/formulario';
import VistaGrande from '../componentes/VistaGrande';
import VistaCarrusel from '../componentes/VistaCarrusel';
import VistaCarta from '../componentes/VistaCarta';
import VistaLista from '../componentes/VistaLista';
import './Home.css';
import '../componentes/VistasRecetas.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:4000';


export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grande'); // grande | carrusel | carta | lista
  const [showModal, setShowModal] = useState(false);
  const [showDetalle, setShowDetalle] = useState(false);
  const [detalleReceta, setDetalleReceta] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Bloquear scroll del body cuando el modal esté abierto
  useEffect(() => {
    if (showModal || showEdit || showDetalle) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [showModal, showEdit, showDetalle]);
  // Abrir modal de detalles
  const handleVerReceta = (receta) => {
    setDetalleReceta(receta);
    setShowDetalle(true);
  };
  // Cargar recetas al iniciar

  useEffect(() => {
    fetch(`${API_BASE}/api/recipes`)
      .then(res => res.json())
      .then(json => {
        if (json.ok) setRecipes(json.recipes || []);
      })
      .catch(err => console.error('GET /api/recipes error', err))
      .finally(() => setLoading(false));
  }, []);

  // Guardar receta usando Formulario reutilizable
  const handleSubmitNuevaReceta = async (datos) => {
    setSaving(true);
    setError('');
    try {
      const title = (datos.title || '').trim();
      if (!title) throw new Error('El título es obligatorio');
      const ingredients = (datos.ingredients || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
      const steps = (datos.steps || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await fetch(`${API_BASE}/api/recipes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          ingredients,
          steps,
          comments: datos.comments || ''
        })
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } 
      catch {
        throw new Error('El backend no devolvió JSON. Verifica que el servidor esté encendido.');
      }
      if (!json.ok) throw new Error(json.error || 'Error al guardar');
      setRecipes(rs => [...rs, json.recipe]); // Agrega al final, manteniendo el orden
      setShowModal(false); // Cierra el modal
    } catch (err) {
      setError(err.message || 'Error al guardar');
      throw err; // permite al Formulario mostrar errores si fuese necesario
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar receta?')) return;
    try {
      await fetch(`${API_BASE}/api/recipes`, { method: 'DELETE', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id }) });
      setRecipes(rs => rs.filter(r => r.id !== id)); // Elimina de la lista
    } catch (e) {
      console.error('DELETE /api/recipes error', e);
    }
  };

  // Abrir modal de edición con la receta seleccionada
  const handleEditClick = (recipe) => {
    setEditing(recipe);
    setError('');
    setShowEdit(true);
  };

  // Guardar edición
  const handleSubmitEditarReceta = async (datos) => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const title = (datos.title || '').trim();
      if (!title) throw new Error('El título es obligatorio');
      const ingredients = (datos.ingredients || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
      const steps = (datos.steps || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await fetch(`${API_BASE}/api/recipes/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          ingredients,
          steps,
          comments: datos.comments || ''
        })
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } 
      catch { throw new Error('El backend no devolvió JSON. Verifica que el servidor esté encendido.'); }
      if (!json.ok) throw new Error(json.error || 'Error al guardar');

      const updated = json.recipe;
      setRecipes(rs => rs.map(r => r.id === updated.id ? updated : r)); // Actualiza en la lista
      setShowEdit(false);
      setEditing(null);
    } catch (err) {
      setError(err.message || 'Error al guardar');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Evitar problemas de compatibilidad
  const Modal = ({ children }) => <>{children}</>;

  // Renderizado principal 
  return (
    <div className={`home-wrap view-${view}`}>
      {/* Header */}
      <div className="home-header">
        <div className="home-title"><span className="emoji">📖</span> Mi Libro de Recetas</div>
        <button className="btn-logout" onClick={() => navigate('/')}>Cerrar Sesión</button>
      </div>

      {/* Tabs de vista + botón nueva */}
      <div style={{ display:'flex', alignItems:'center' }}>
        <div className="view-tabs">
          <button className={`tab ${view==='grande'?'active':''}`} onClick={() => setView('grande')}>Grande</button>
          <button className={`tab ${view==='carrusel'?'active':''}`} onClick={() => setView('carrusel')}>Carrusel</button>
          <button className={`tab ${view==='carta'?'active':''}`} onClick={() => setView('carta')}>Carta</button>
          <button className={`tab ${view==='lista'?'active':''}`} onClick={() => setView('lista')}>Lista</button>
        </div>
        <button className="btn-new" onClick={() => setShowModal(true)}>+ Nueva Receta</button>
      </div>

      {loading ? (
        <p style={{ padding:16 }}>Cargando recetas...</p>
      ) : (
        <>
          {recipes.length === 0 ? (
            <p>No hay recetas aún.</p>
          ) : view === 'grande' ? (
            <VistaGrande recetas={recipes} onVer={handleVerReceta} onEditar={handleEditClick} onEliminar={r=>handleDelete(r.id)} />
          ) : view === 'carrusel' ? (
            <VistaCarrusel recetas={recipes} onVer={handleVerReceta} onEditar={handleEditClick} onEliminar={r=>handleDelete(r.id)} />
          ) : view === 'carta' ? (
            <VistaCarta recetas={recipes} onVer={handleVerReceta} onEditar={handleEditClick} onEliminar={r=>handleDelete(r.id)} />
          ) : view === 'lista' ? (
            <VistaLista recetas={recipes} onVer={handleVerReceta} onEditar={handleEditClick} onEliminar={r=>handleDelete(r.id)} />
          ) : null}
      {/* Modal de detalles de receta */}
      {showDetalle && detalleReceta && (
        <Modal>
          <div className="modal-bg">
            <div className="modal-form" style={{maxWidth:480, maxHeight:'80vh', overflowY:'auto', wordBreak:'break-word'}}>
              <div className="modal-title" style={{wordBreak:'break-word'}}>{detalleReceta.title}</div>
              <div style={{marginBottom:12, color:'#6b7b8c', fontSize:'15px'}}>
                {detalleReceta.ingredients?.length || 0} ingredientes • {detalleReceta.steps?.length || 0} pasos
              </div>
              <div style={{marginBottom:18}}>
                <strong>Ingredientes:</strong>
                <ul style={{margin:'8px 0 0 0', paddingLeft:18, wordBreak:'break-word'}}>
                  {(detalleReceta.ingredients||[]).map((ing,i)=>(<li key={i} style={{wordBreak:'break-word', whiteSpace:'pre-wrap'}}>{ing}</li>))}
                </ul>
              </div>
              <div style={{marginBottom:18}}>
                <strong>Pasos:</strong>
                <ol style={{margin:'8px 0 0 0', paddingLeft:18, wordBreak:'break-word'}}>
                  {(detalleReceta.steps||[]).map((step,i)=>(<li key={i} style={{wordBreak:'break-word', whiteSpace:'pre-wrap'}}>{step}</li>))}
                </ol>
              </div>
              {detalleReceta.comments && (
                <div style={{marginBottom:18}}>
                  <strong>Comentarios:</strong>
                  <div style={{marginTop:6, color:'#34495e', wordBreak:'break-word', whiteSpace:'pre-wrap'}}>{detalleReceta.comments}</div>
                </div>
              )}
              <div style={{display:'flex',justifyContent:'flex-end',marginTop:18}}>
                <button className="btn btn-edit" style={{minWidth:120}} onClick={()=>{setShowDetalle(false);setDetalleReceta(null);}}>Cerrar</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
        </>
      )}

      {/* Modal de nueva receta usando componente Formulario */}
      {showModal && (
        <Modal>
          <div className="modal-bg">
            <Formulario
            titulo="Nueva Receta"
            campos={[
              { nombre: 'title', tipo: 'text', etiqueta: 'Título', placeholder: 'Ej. Pasta Alfredo', validacion: { requerido: true, minLength: 2 } },
              { nombre: 'ingredients', tipo: 'textarea', etiqueta: 'Ingredientes', placeholder: 'Uno por línea', rows: 4, validacion: { requerido: true, mensajeRequerido: 'Escribe al menos un ingrediente' } },
              { nombre: 'steps', tipo: 'textarea', etiqueta: 'Pasos', placeholder: 'Uno por línea', rows: 4, validacion: { requerido: true, mensajeRequerido: 'Escribe al menos un paso' } },
              { nombre: 'comments', tipo: 'textarea', etiqueta: 'Comentarios', placeholder: 'Notas, tips, etc...', rows: 2 }
            ]}
            botones={[
              { tipo: 'button', texto: 'Cancelar', className: 'btn-delete', onClick: () => { setShowModal(false); setError(''); } },
              { tipo: 'submit', texto: saving ? 'Guardando...' : 'Crear Receta', className: 'btn-edit', disabled: saving }
            ]}
            onSubmit={handleSubmitNuevaReceta}
            tema="custom"
            tamano="medium"
            cargando={saving}
            mensajeError={error}
            mostrarErrores={true}
            validacionEnTiempoReal={true}
            autoFocus={true}
            className="modal-form formulario-receta"
            style={{ maxWidth: 480 }}
            />
          </div>
        </Modal>
      )}

      {/* Modal de edición de receta */}
      {showEdit && editing && (
        <Modal>
          <div className="modal-bg">
            <Formulario
              titulo="Editar Receta"
              campos={[
                { nombre: 'title', tipo: 'text', etiqueta: 'Título', placeholder: 'Ej. Pasta Alfredo', valorInicial: editing.title, validacion: { requerido: true, minLength: 2 } },
                { nombre: 'ingredients', tipo: 'textarea', etiqueta: 'Ingredientes', placeholder: 'Uno por línea', rows: 4, valorInicial: (editing.ingredients || []).join('\n'), validacion: { requerido: true, mensajeRequerido: 'Escribe al menos un ingrediente' } },
                { nombre: 'steps', tipo: 'textarea', etiqueta: 'Pasos', placeholder: 'Uno por línea', rows: 4, valorInicial: (editing.steps || []).join('\n'), validacion: { requerido: true, mensajeRequerido: 'Escribe al menos un paso' } },
                { nombre: 'comments', tipo: 'textarea', etiqueta: 'Comentarios', placeholder: 'Notas, tips, etc...', rows: 2, valorInicial: editing.comments || '' }
              ]}
              botones={[
                { tipo: 'button', texto: 'Cancelar', className: 'btn-delete', onClick: () => { setShowEdit(false); setEditing(null); setError(''); } },
                { tipo: 'submit', texto: saving ? 'Guardando...' : 'Guardar Cambios', className: 'btn-edit', disabled: saving }
              ]}
              onSubmit={handleSubmitEditarReceta}
              tema="custom"
              tamano="medium"
              cargando={saving}
              mensajeError={error}
              mostrarErrores={true}
              validacionEnTiempoReal={true}
              autoFocus={true}
              className="modal-form formulario-receta"
              style={{ maxWidth: 480 }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
