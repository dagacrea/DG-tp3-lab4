import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./auth.jsx";
import { useParams, useNavigate } from "react-router-dom";

export const DetallesAlumnos = () => {
  const { fetchAuth } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [alumno, setAlumno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Consultar a la API detalles del alumno
  const fetchAlumno = useCallback(async () => {
    // Validar que existe el ID
    if (!id) {
      setError("ID de alumno no válido");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchAuth(`http://localhost:3000/alumnos/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || "Error al cargar alumno");
      }
      
      setAlumno(data.data);
    } catch (err) {
      console.error("Error al consultar alumno:", err);
      setError(err.message || "Error al cargar los datos del alumnoo");
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, id]);

  useEffect(() => {
    fetchAlumno();
  }, [fetchAlumno]);

  // Estado de carga
  if (loading) {
    return (
      <div className="loading">
        <p>Cargando datos del alumno...</p>
      </div>
    );
  }

  // Estado de error
  if (error) {
    return (
      <div className="error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchAlumno}>Reintentar</button>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );
  }

  // No debería pasar, pero por seguridad
  if (!alumno) {
    return (
      <div className="error">
        <p>No se encontraron datos del alumno</p>
        <button onClick={() => navigate(-1)}>Volver</button>
      </div>
    );
  }

  return (
    <article>
      <h2>Detalles de alumno</h2>
      <div className="alumno-detalles">
    
        <p>
          <strong>Apellido:</strong> {alumno.apellido}
        </p>
        <p>
          <strong>Nombre:</strong> {alumno.nombre}
        </p>
      </div>
      <button onClick={() => navigate(-1)}>Volver</button>
    </article>
  );
};