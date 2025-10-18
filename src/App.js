import React from 'react';
import './App.css';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import InicioSesion from './paginas/inicio_sesion';
import Home from './paginas/Home';

const router = createBrowserRouter(
  [
    { path: '/', element: <InicioSesion /> },
    { path: '/home', element: <Home /> },
    { path: '*', element: <Navigate to="/" replace /> }
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }
  }
);

function App() {
  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}

export default App;
