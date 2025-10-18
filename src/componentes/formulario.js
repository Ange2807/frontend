import React, { useState, useEffect } from 'react';
import './Formulario.css';

const Formulario = ({
  // Configuración básica
  titulo = '',
  subtitulo = '',
  descripcion = '',
  
  // Campos del formulario
  campos = [],
  
  // Botones
  botones = [],
  
  // Callbacks
  onSubmit = () => {},
  onChange = () => {},
  onFieldChange = () => {},
  
  // Configuración de validación
  validacionEnTiempoReal = true,
  mostrarErrores = true,
  
  // Configuración de UI
  tema = 'default', // 'default', 'modern', 'minimal', 'dark'
  layout = 'vertical', // 'vertical', 'horizontal', 'grid'
  tamano = 'medium', // 'small', 'medium', 'large'
  
  // Estilos personalizados
  className = '',
  style = {},
  
  // Estados
  cargando = false,
  deshabilitado = false,
  
  // Mensajes
  mensajeExito = '',
  mensajeError = '',
  
  // Configuración adicional
  autoFocus = false,
  resetOnSubmit = false,
  ...props
}) => {
  // Estado del formulario
  const [datos, setDatos] = useState({});
  const [errores, setErrores] = useState({});
  const [camposTocados, setCamposTocados] = useState({});
  const [enviado, setEnviado] = useState(false);
  // Estado para controlar visibilidad de contraseñas por campo
  const [mostrarPassword, setMostrarPassword] = useState({});

  // Inicializar datos del formulario
  useEffect(() => {
    const datosIniciales = {};
    campos.forEach(campo => {
      datosIniciales[campo.nombre] = campo.valorInicial || '';
    });
    setDatos(datosIniciales);
  }, [campos]);

  // Función para validar un campo individual
  const validarCampo = (nombre, valor, configuracion) => {
    const erroresCampo = [];
    
    if (!configuracion) return erroresCampo;

    // Validación requerida
    if (configuracion.requerido && (!valor || valor.toString().trim() === '')) {
      erroresCampo.push(configuracion.mensajeRequerido || `${nombre} es obligatorio`);
    }

    // Validación de longitud mínima
    if (configuracion.minLength && valor && valor.length < configuracion.minLength) {
      erroresCampo.push(configuracion.mensajeMinLength || `${nombre} debe tener al menos ${configuracion.minLength} caracteres`);
    }

    // Validación de longitud máxima
    if (configuracion.maxLength && valor && valor.length > configuracion.maxLength) {
      erroresCampo.push(configuracion.mensajeMaxLength || `${nombre} no puede tener más de ${configuracion.maxLength} caracteres`);
    }

    // Validación de patrón
    if (configuracion.patron && valor && !configuracion.patron.test(valor)) {
      erroresCampo.push(configuracion.mensajePatron || `${nombre} no tiene un formato válido`);
    }

    // Validación personalizada
    if (configuracion.validacionPersonalizada && typeof configuracion.validacionPersonalizada === 'function') {
      const errorPersonalizado = configuracion.validacionPersonalizada(valor, datos);
      if (errorPersonalizado) {
        erroresCampo.push(errorPersonalizado);
      }
    }

    return erroresCampo;
  };

  // Función para validar todo el formulario
  const validarFormulario = () => {
    const nuevosErrores = {};
    let esValido = true;

    campos.forEach(campo => {
      const erroresCampo = validarCampo(campo.nombre, datos[campo.nombre], campo.validacion);
      if (erroresCampo.length > 0) {
        nuevosErrores[campo.nombre] = erroresCampo;
        esValido = false;
      }
    });

    setErrores(nuevosErrores);
    return esValido;
  };

  // Función para manejar cambios en los campos
  const manejarCambio = (nombre, valor) => {
    const nuevosDatos = { ...datos, [nombre]: valor };
    setDatos(nuevosDatos);

    // Marcar campo como tocado
    setCamposTocados(prev => ({ ...prev, [nombre]: true }));

    // Validación en tiempo real
    if (validacionEnTiempoReal && camposTocados[nombre]) {
      const campo = campos.find(c => c.nombre === nombre);
      const erroresCampo = validarCampo(nombre, valor, campo?.validacion);
      
      setErrores(prev => ({
        ...prev,
        [nombre]: erroresCampo
      }));
    }

    // Callbacks
    onChange(nuevosDatos);
    onFieldChange(nombre, valor, nuevosDatos);
  };

  // Función para manejar el envío del formulario
  const manejarEnvio = async (evento) => {
    evento.preventDefault();
    setEnviado(true);
    setCamposTocados({});

    if (validarFormulario()) {
      try {
        await onSubmit(datos, evento);
        if (resetOnSubmit) {
          setDatos({});
          setErrores({});
          setCamposTocados({});
        }
      } catch (error) {
        console.error('Error al enviar formulario:', error);
      }
    }
  };

  // Función para renderizar diferentes tipos de campos
  const renderizarCampo = (campo) => {
    // Filtrar valorInicial para que no se pase al DOM
    const {
      nombre,
      tipo = 'text',
      placeholder = '',
      etiqueta = '',
      opciones = [],
      validacion = {},
      valorInicial, // extraído para no propagar
      ...propsCampo
    } = campo;

    const valor = datos[nombre] || '';
    const tieneError = errores[nombre] && errores[nombre].length > 0;
    const fueTocado = camposTocados[nombre] || enviado;

    const propsInput = {
      id: nombre,
      name: nombre,
      value: valor,
      onChange: (e) => manejarCambio(nombre, e.target.value),
      placeholder,
      disabled: deshabilitado || propsCampo.disabled,
      className: `formulario-input ${tieneError && fueTocado ? 'error' : ''} ${propsCampo.className || ''}`,
      ...propsCampo
    };

    // Auto focus en el primer campo
    if (autoFocus && campos.indexOf(campo) === 0) {
      propsInput.autoFocus = true;
    }

    let inputElement;

    const toggleMostrar = (nombre) => {
      setMostrarPassword(prev => ({ ...prev, [nombre]: !prev[nombre] }));
    };

    switch (tipo) {
      case 'select':
        inputElement = (
          <select {...propsInput}>
            <option value="">{placeholder || `Selecciona ${etiqueta || nombre}`}</option>
            {opciones.map((opcion, index) => (
              <option key={index} value={opcion.valor || opcion}>
                {opcion.texto || opcion}
              </option>
            ))}
          </select>
        );
        break;

      case 'textarea':
        inputElement = (
          <textarea
            {...propsInput}
            rows={propsCampo.rows || 4}
            cols={propsCampo.cols}
          />
        );
        break;

      case 'checkbox':
        inputElement = (
          <div className="formulario-checkbox">
            <input
              type="checkbox"
              id={nombre}
              name={nombre}
              checked={valor === true || valor === 'true'}
              onChange={(e) => manejarCambio(nombre, e.target.checked)}
              disabled={deshabilitado || propsCampo.disabled}
              className={propsCampo.className || ''}
            />
            <label htmlFor={nombre}>{etiqueta || placeholder}</label>
          </div>
        );
        break;

      case 'radio':
        inputElement = (
          <div className="formulario-radio-group">
            {opciones.map((opcion, index) => (
              <div key={index} className="formulario-radio">
                <input
                  type="radio"
                  id={`${nombre}-${index}`}
                  name={nombre}
                  value={opcion.valor || opcion}
                  checked={valor === (opcion.valor || opcion)}
                  onChange={(e) => manejarCambio(nombre, e.target.value)}
                  disabled={deshabilitado || propsCampo.disabled}
                  className={propsCampo.className || ''}
                />
                <label htmlFor={`${nombre}-${index}`}>
                  {opcion.texto || opcion}
                </label>
              </div>
            ))}
          </div>
        );
        break;

      case 'password':
        // Permitir alternar visibilidad sin tocar el componente padre
        const esVisible = !!mostrarPassword[nombre];
        inputElement = (
          <div style={{ position: 'relative', width: '100%' }}>
            {/* icono fijo a la izquierda */}
            <span className="input-icon-left lock-icon" aria-hidden="true"></span>
            <input type={esVisible ? 'text' : 'password'} {...propsInput} />
            <button
              type="button"
              aria-label={esVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="toggle-mask"
              onClick={() => toggleMostrar(nombre)}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                padding: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {esVisible ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.06 10.06 0 0 1 12 19c-6 0-10-7-10-7a18.65 18.65 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M1 1l22 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              )}
            </button>
          </div>
        );
        break;

      default:
        // Si es email, envolver y mostrar icono fijo a la izquierda
        if (tipo === 'email') {
          inputElement = (
            <div style={{ position: 'relative', width: '100%' }}>
              <span className="input-icon-left email-icon" aria-hidden="true"></span>
              <input type={tipo} {...propsInput} />
            </div>
          );
        } else {
          inputElement = <input type={tipo} {...propsInput} />;
        }
    }

    return (
      <div key={nombre} className={`formulario-campo ${tipo}`}>
        {etiqueta && tipo !== 'checkbox' && (
          <label htmlFor={nombre} className="formulario-etiqueta">
            {etiqueta}
            {validacion.requerido && <span className="requerido">*</span>}
          </label>
        )}
        
        {inputElement}
        
        {mostrarErrores && tieneError && fueTocado && (
          <div className="formulario-error">
            {errores[nombre].map((error, index) => (
              <span key={index}>{error}</span>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Función para renderizar botones
  const renderizarBoton = (boton, index) => {
    const {
      tipo = 'button',
      texto = 'Botón',
      onClick = () => {},
      className = '',
      disabled = false,
      ...propsBoton
    } = boton;

    return (
      <button
        key={index}
        type={tipo}
        onClick={tipo === 'submit' ? undefined : onClick}
        disabled={deshabilitado || disabled || cargando}
        className={`formulario-boton ${className} ${cargando ? 'cargando' : ''}`}
        {...propsBoton}
      >
        {cargando && tipo === 'submit' ? (
          <>
            <span className="spinner"></span>
            {texto}
          </>
        ) : (
          texto
        )}
      </button>
    );
  };

  // Clases CSS del contenedor
  const clasesContenedor = [
    'formulario-contenedor',
    `tema-${tema}`,
    `layout-${layout}`,
    `tamano-${tamano}`,
    cargando ? 'cargando' : '',
    deshabilitado ? 'deshabilitado' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={clasesContenedor} style={style} {...props}>
      {/* Título y descripción */}
      {(titulo || subtitulo || descripcion) && (
        <div className="formulario-header">
          {titulo && <h2 className="formulario-titulo">{titulo}</h2>}
          {subtitulo && <h3 className="formulario-subtitulo">{subtitulo}</h3>}
          {descripcion && <p className="formulario-descripcion">{descripcion}</p>}
        </div>
      )}

      {/* Mensajes globales */}
      {mensajeExito && (
        <div className="formulario-mensaje exito">
          {mensajeExito}
        </div>
      )}
      
      {mensajeError && (
        <div className="formulario-mensaje error">
          {mensajeError}
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={manejarEnvio} className="formulario">
        <div className="formulario-campos">
          {campos.map(renderizarCampo)}
        </div>

        {botones.length > 0 && (
          <div className="formulario-botones">
            {botones.map(renderizarBoton)}
          </div>
        )}
      </form>
    </div>
  );
};

export default Formulario;
