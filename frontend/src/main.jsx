import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
//import "@picocss/pico";
//import "./index.css";
import { Layout } from "./Layout.jsx";
import { Home } from "./home.jsx"
import { AuthPage, AuthProvider } from "./auth.jsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Usuarios } from "./usuarios.jsx";
import { DetallesAlumnos } from "./DetallesAlumnos.jsx";
//import { CrearAlumno } from "./CrearAlumno.jsx";
//import { ModificarUsuario } from "./ModificarUsuario.jsx";
import { Alumnos } from "./alumnos.jsx";



createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route
              path="usuarios"
              element={
                <AuthPage>
                  <Usuarios />
                </AuthPage>
              }
            />
            <Route
              path="alumnos/:id"
              element={
                <AuthPage>
                  <DetallesAlumnos />
                </AuthPage>
              }
            />
            /{/*<Route
              path="usuarios/:id/modificar"
              element={
                <AuthPage>
                  <ModificarUsuario />
                </AuthPage>
              }
            />
            <Route
              path="alumnos/crear"
              element={
                <AuthPage>
                  <CrearAlumno/>
                </AuthPage>
              }
            />*/}
            <Route
              path="alumnos"
              element={
                <AuthPage>
                  <Alumnos />
                </AuthPage>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);