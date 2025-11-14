import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { useParams, useNavigate, Link } from "react-router-dom";

export const DetallesMateria = () => {
  const { fetchAuth } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [materia, setMateria] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMateria = useCallback(async () => {
    if (!id) {
      setError("ID de materia no válido");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetchAuth(`http://localhost:3000/materias/${id}/alumnos`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || "Error al cargar materia");
      }

      setMateria(data.data);
    } catch (err) {
      console.error("Error al consultar materia:", err);
      setError(err.message || "Error al cargar los datos de la materia");
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, id]);

  useEffect(() => {
    fetchMateria();
  }, [fetchMateria]);

  if (loading) {
    return (
      <article>
        <p aria-busy="true">Cargando datos de la materia...</p>
      </article>
    );
  }

  if (error) {
    return (
      <article>
        <header>
          <h2>Error</h2>
        </header>
        <p>{error}</p>
        <footer>
          <button onClick={fetchMateria}>Reintentar</button>
          <button onClick={() => navigate(-1)} className="secondary">
            Volver
          </button>
        </footer>
      </article>
    );
  }

  if (!materia) {
    return (
      <article>
        <p>No se encontraron datos de la materia</p>
        <button onClick={() => navigate(-1)}>Volver</button>
      </article>
    );
  }

  const calcularPromedioGeneral = () => {
    if (materia.alumnos.length === 0) return 0;
    const suma = materia.alumnos.reduce((acc, alumno) => acc + Number(alumno.promedio), 0);
    return (suma / materia.alumnos.length).toFixed(2);
  };

  return (
    <article>
      <header>
        <h2>Alumnos de {materia.nombre}</h2>
        <p>
          <strong>ID Materia:</strong> {materia.id_materia}
        </p>
        {materia.alumnos.length > 0 && (
          <p>
            <strong>Promedio General de la Materia:</strong>{" "}
            <mark>{calcularPromedioGeneral()}</mark>
          </p>
        )}
      </header>

      {materia.alumnos.length === 0 ? (
        <div>
          <p>No hay alumnos inscriptos en esta materia.</p>
        </div>
      ) : (
        <figure>
          <table role="grid">
            <thead>
              <tr>
                <th>ID</th>
                <th>Apellido</th>
                <th>Nombre</th>
                <th>Nota 1</th>
                <th>Nota 2</th>
                <th>Nota 3</th>
                <th>Promedio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {materia.alumnos.map((alumno) => (
                <tr key={alumno.id_alumno}>
                  <td>{alumno.id_alumno}</td>
                  <td>{alumno.apellido}</td>
                  <td>{alumno.nombre}</td>
                  <td>{alumno.nota1}</td>
                  <td>{alumno.nota2}</td>
                  <td>{alumno.nota3}</td>
                  <td>
                    <mark>{Number(alumno.promedio).toFixed(2)}</mark>
                  </td>
                  <td>
                    <Link
                      role="button"
                      to={`/alumnos/${alumno.id_alumno}/materias/${id}`}
                      style={{ margin: 0 }}
                    >
                      ✏️ Editar Notas
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      )}

      <footer style={{ marginTop: "1rem" }}>
        <button onClick={() => navigate("/materias")} className="secondary">
          ← Volver a Materias
        </button>
        <button onClick={() => navigate(`/materias/${id}/modificar`)}>
          ✏️ Editar Materia
        </button>
      </footer>
    </article>
  );
};