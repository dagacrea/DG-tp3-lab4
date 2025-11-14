import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
//import "@picocss/pico";
//import "./index.css";
import { Layout } from "./Layout.jsx";
import { Home } from "./home.jsx"
import { AuthPage, AuthProvider } from "./Auth.jsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";
//import { Usuarios } from "./usuarios.jsx";
import { DetallesAlumnos } from "./DetallesAlumnos.jsx";
import { CrearAlumno } from "./CrearAlumno.jsx";
import { ModificarAlumno } from "./ModificarAlumno.jsx"
import { Alumnos } from "./alumnos.jsx";
import { Materias } from "./materias.jsx";
import { DetallesNotas } from "./DetallesNotas.jsx";
import { EditarNotas } from "./EditarNotas.jsx";


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route
              path="materias"
              element={
                <AuthPage>
                  <Materias />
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
            <Route
              path="cursado/materia/:materiaId/alumno/:alumnoId"
              element={
              <DetallesNotas />} />

            <Route
              path="alumnos/:id/modificar"
              element={
                <AuthPage>
                  <ModificarAlumno />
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
            />

               <Route
              path="cursado/materia/:materiaId/alumno/:alumnoId/editar"
              element={
                <AuthPage>
                  <EditarNotas/>
                </AuthPage>
              }
            />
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