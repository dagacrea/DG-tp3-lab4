import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { useParams, useNavigate, Link } from "react-router-dom";

export const DetallesAlumnos = () => {
  const { fetchAuth } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [alumno, setAlumno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Consultar a la API detalles del alumno
  const fetchAlumno = useCallback(async () => {
    if (!id) {
      setError("ID de alumno no válido");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchAuth(`http://localhost:3000/alumnos/${id}/materias`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || "Error al cargar alumno");
      }

      setAlumno(data.data);
    } catch (err) {
      console.error("Error al consultar alumno:", err);
      setError(err.message || "Error al cargar los datos del alumno");
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, id]);

  useEffect(() => {
    fetchAlumno();
  }, [fetchAlumno]);

  // Estado de carga
  if (loading) {
    return <p>Cargando datos del alumno...</p>;
  }

  // Estado de error
  if (error) {
    return (
      <div>
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchAlumno}>Reintentar</button>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );
  }

  if (!alumno || alumno.length === 0) {
    return (
      <div>
        <p>No se encontraron datos del alumno</p>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );
  }

  const { nombre_alumno, apellido } = alumno[0] || {};
console.log(alumno.id_materia,id)
  return (
    <article>
      <h2>Materias inscriptas de {nombre_alumno} {apellido}</h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Materia</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {alumno.map((a) => (
            <tr key={a.id_materia}>
              <td>{a.nombre_materia}</td>
              <td>
                <Link to={`/cursado/materia/${a.id_materia}/alumno/${id}`}>
                  Ver notas
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={() => navigate(-1)}>Volver</button>
    </article>
  );
};
