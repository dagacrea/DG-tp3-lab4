import { useEffect, useState, useCallback } from "react";
import { AuthRol, useAuth } from "./Auth.jsx";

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
    // Preguntar si quiere quitar el alumno
    if (window.confirm("¿Desea quitar el alumno?")) {
      // Pedir a la api que quite el alumno
      const response = await fetchAuth(`http://localhost:3000/alumnos/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        return window.alert("Error al quitar alumno")
        
        ;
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
            <th>Apellido</th>
            <th>Nombre</th>
          </tr>
        </thead>
        <tbody>
          {alumnos.map((u) => (
            <tr key={u.id_alumno}>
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