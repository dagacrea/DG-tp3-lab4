import { useEffect, useState, useCallback } from "react";
import { AuthRol, useAuth } from "./Auth.jsx";

import { Link } from "react-router-dom";

export function Materias() {
  const { fetchAuth } = useAuth();

  const [materias, setMaterias] = useState([]);

  const fetchMaterias = useCallback(async () => {
    const response = await fetchAuth("http://localhost:3000/materias");
    const data = await response.json();

    if (!response.ok) {
      console.log("Error:", data.error);
      return;
    }

    setMaterias(data.data);
  }, [fetchAuth]);

  useEffect(() => {
    fetchMaterias();
  }, [fetchMaterias]);

  const handleQuitar = async (id) => {
    
    if (window.confirm("¿Desea quitar el materia?")) {
  
      const response = await fetchAuth(`http://localhost:3000/materias/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        return window.alert("Error al quitar alumno");
      }

      await fetchMaterias();
    }
  };
const { roles } = useAuth();
console.log("ROLES DEL USUARIO:", roles);


  
  return (
    <article>
      <h2>Materias</h2>
      <Link role="button" to="/materias/crear">
        Nuevo materia
      </Link>
      <table>
        <thead>
          <tr>
            
            <th>Nombre</th>
          </tr>
        </thead>
        <tbody>
          {materias.map((m) => (
            <tr key={m.id_materia}>
              
              <td>{m.nombre}</td>
              <td>
                <div>
                  <Link role="button" to={`/materias/${m.id_materia}`}>
                    Ver
                  </Link>
                  <Link role="button" to={`/alumnos/${m.id_materia}/modificar`}>
                    Modificar
                  </Link>
                  <AuthRol rol="admin">
                    <button onClick={() => handleQuitar(m.id_materia)}>Quitar</button>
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