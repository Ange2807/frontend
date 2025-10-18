import React, { useState } from 'react';
import Formulario from '../componentes/formulario';
import './InicioSesion.css';
import { useNavigate } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:4000';

export default function InicioSesion() {
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  const camposLogin = [
    {
      nombre: 'email',
      tipo: 'email',
      placeholder: 'Email ID',
      validacion: {
        requerido: true,
        patron: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        mensajeRequerido: 'El email es obligatorio',
        mensajePatron: 'Ingresa un email válido',
        validacionPersonalizada: (valor) => {
          if (!valor) return null;
          const partes = valor.split('@');
          if (partes.length !== 2) return 'Ingresa un email válido';
          if (partes[1].indexOf('.') === -1) return 'El dominio debe contener un punto (ej. example.com)';
          return null;
        }
      }
    },
    {
      nombre: 'password',
      tipo: 'password',
      placeholder: 'Password',
      validacion: {
        requerido: true,
        minLength: 6,
        mensajeRequerido: 'La contraseña es obligatoria',
        mensajeMinLength: 'La contraseña debe tener al menos 6 caracteres'
      }
    }
  ];

  const botonesLogin = [
    {
      tipo: 'submit',
      texto: cargando ? 'Iniciando sesión...' : 'LOGIN',
      className: 'btn-login'
    }
  ];

  const manejarLogin = async (datos) => { 
    setCargando(true); 
    setMensaje('');
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ email: datos.email, password: datos.password }) 
      });
      const text = await res.text(); 
      let json; 
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté encendido en ' + API_BASE);
      }
      if (!res.ok || !json.ok) {
        throw new Error(json?.error || 'Credenciales inválidas');
      }
      navigate('/home'); // Redirige a la página principal después del login exitoso
    } catch (error) {
      const msg = (error?.message === 'Failed to fetch')
        ? 'No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo.'
        : error?.message || 'Error al iniciar sesión';
      setMensaje(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Icono de usuario superior */}
        <div className="usuario-icono">
          <div className="icono-circulo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="white"/>
              <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="white"/>
            </svg>
          </div>
        </div>

        <Formulario
          campos={camposLogin}
          botones={botonesLogin}
          onSubmit={manejarLogin}
          tema="custom"
          tamano="medium"
          cargando={cargando}
          mensajeError={mensaje}
          mostrarErrores={true}
          validacionEnTiempoReal={true}
          autoFocus={true}
          className="formulario-login"
        />
      </div>
    </div>
  );
}
