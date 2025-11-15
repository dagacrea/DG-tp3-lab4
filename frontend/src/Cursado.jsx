import { useEffect, useState, useCallback } from "react";
import { AuthRol, useAuth } from "./Auth.jsx";

import { Link } from "react-router-dom";

export function Cursado() {
  const { fetchAuth } = useAuth();

  const [cursados, setCursados] = useState([]);



  const fetchCursados = useCallback(async () => {
    const response = await fetchAuth("http://localhost:3000/cursado");
    const data = await response.json();

    if (!response.ok) {
      console.log("Error:", data.error);
      return;
    }

    setCursados(data.data);
  }, [fetchAuth]);

  useEffect(() => {
    fetchCursados();
  }, [fetchCursados]);

  const handleQuitar = async (id) => {
    // Preguntar si quiere quitar el cursado
    if (window.confirm("¿Desea quitar el cursado?")) {
      // Pedir a la api que quite el alumno
      const response = await fetchAuth(`http://localhost:3000/cursado/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        return window.alert("Error al quitar cursado");
      }

      await fetchCursados();
    }
  };

  return (
    <article>
      <h2>cursado</h2>
      <Link role="button" to="/cursado/crear">
        inscribir alumno en materia
      </Link>
      <table>
        <thead>
          <tr>
            <th>Apellido</th>
            <th>Nombre</th>
            <th>Materia</th>
          </tr>
        </thead>
        <tbody>
          {cursados.map((c) => (
            <tr key={c.id_alumno}>
              
              <td>{c.alumno}</td>
              <td>{c.materia} </td>
              <td>
                <div>
                 
                  <AuthRol rol="admin">
                    <button onClick={() => handleQuitar(c.id_alumno)}>Quitar</button>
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