import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "./Auth.jsx";

export const DetallesNotas = () => {
  const { fetchAuth } = useAuth();
  const { alumnoId, materiaId } = useParams();
  const navigate = useNavigate();

  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
console.log("materiaId:", materiaId, "alumnoId:", alumnoId);

  const fetchNotas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchAuth(
        `http://localhost:3000/cursado/materia/${materiaId}/alumno/${alumnoId}`
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al cargar notas");
      }

      setNotas(data.data);
    } catch (err) {
      console.error("Error al consultar notas:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, alumnoId, materiaId]);

  useEffect(() => {
    fetchNotas();
  }, [fetchNotas]);

  if (loading) return <p>Cargando notas...</p>;

  if (error)
    return (
      <div>
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={fetchNotas}>Reintentar</button>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );

  if (!notas || notas.length === 0)
    return (
      <div>
        <p>No hay notas cargadas para esta materia.</p>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );

  const { nombre_materia, nombre_alumno,apellido, nota1, nota2, nota3, promedio } = notas;
console.log()
  return (
    <article>
      <h2>
        Notas de {nombre_alumno} {apellido} en {nombre_materia}
      </h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Evaluación</th>
            <th>Nota</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Nota 1</td>
            <td>{nota1 ?? "-"}</td>
          </tr>
          <tr>
            <td>Nota 2</td>
            <td>{nota2 ?? "-"}</td>
          </tr>
          <tr>
            <td>Nota 3</td>
            <td>{nota3 ?? "-"}</td>
          </tr>
        </tbody>
      </table>

      <p><strong>Promedio:</strong> {Number(promedio).toFixed(2) ?? "-"}</p>

      <Link to={`/cursado/materia/${materiaId}/alumno/${alumnoId}/editar`}>
                  editar  notas
              </Link>

      <button onClick={() => navigate(-1)}>Volver</button>
    </article>
  );
};
