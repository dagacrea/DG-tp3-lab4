import { useEffect, useState, useCallback } from "react";
import { AuthRol, useAuth } from "./auth.jsx";

import { Link } from "react-router-dom";

export function Alumnos() {
  const { fetchAuth } = useAuth();

  const [alumnos, setAlumnos] = useState([]);

  const fetchAlumnos = useCallback(async () => {
    const response = await fetchAuth("http://localhost:3000/alumnos");
    const data = await response.json();

    if (!response.ok) {
      console.log("Error:", data.error);
      return;
    }

    setAlumnos(data.data);
  }, [fetchAuth]);

  useEffect(() => {
    fetchAlumnos();
  }, [fetchAlumnos]);

  const handleQuitar = async (id) => {
    // Preguntar si quiere quitar el usuario
    if (window.confirm("¿Desea quitar el usuario?")) {
      // Pedir a la api que quite el usuario
      const response = await fetchAuth(`http://localhost:3000/alumnos/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        return window.alert("Error al quitar usuario");
      }

      await fetchAlumnos();
    }
  };

  return (
    <article>
      <h2>alumnos</h2>
      <Link role="button" to="/alumnos/crear">
        Nuevo alumno
      </Link>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Apellido</th>
            <th>Nombre</th>
          </tr>
        </thead>
        <tbody>
          {alumnos.map((u) => (
            <tr key={u.id_alumno}>
              <td>{u.id_alumno}</td>
              <td>{u.apellido}</td>
              <td>{u.nombre}</td>
              <td>
                <div>
                  <Link role="button" to={`/alumnos/${u.id_alumno}`}>
                    Ver
                  </Link>
                  <Link role="button" to={`/alumnos/${u.id_alumno}/modificar`}>
                    Modificar
                  </Link>
                  <AuthRol rol="admin">
                    <button onClick={() => handleQuitar(u.id_alumno)}>Quitar</button>
                  </AuthRol>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}