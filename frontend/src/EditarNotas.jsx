import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { useNavigate, useParams } from "react-router-dom";

export const EditarNotas = () => {
  const { fetchAuth } = useAuth();
  const { alumnoId, materiaId } = useParams();
  const navigate = useNavigate();

  const [cursado, setCursado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errores, setErrores] = useState(null);

  const [values, setValues] = useState({
    nota1: "",
    nota2: "",
    nota3: "",
  });

  const fetchCursado = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchAuth(
        `http://localhost:3000/cursado/materia/${materiaId}/alumno/${alumnoId}`
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al cargar cursado");
      }

      setCursado(data.data);
      setValues({
        nota1: data.data.nota1,
        nota2: data.data.nota2,
        nota3: data.data.nota3,
      });
    } catch (err) {
      console.error("Error al consultar cursado:", err);
      window.alert(err.message);
      navigate(`/alumnos/${alumnoId}`);
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, alumnoId, materiaId, navigate]);

  useEffect(() => {
    fetchCursado();
  }, [fetchCursado]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores(null);

    try {
      const response = await fetchAuth(
        `http://localhost:3000/cursado/materia/${materiaId}/alumno/${alumnoId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nota1: Number(values.nota1),
            nota2: Number(values.nota2),
            nota3: Number(values.nota3)
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 400) {
          return setErrores(data.errores);
        }
        throw new Error(data.message || "Error al actualizar notas");
      }

      window.alert("Notas actualizadas correctamente");
      navigate(`/alumnos/${alumnoId}`);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleDesinscribir = async () => {
    if (
      window.confirm(
        "¿Está seguro que desea desinscribir al alumno de esta materia? Se perderán las notas."
      )
    ) {
      try {
        const response = await fetchAuth(
          `http://localhost:3000/cursado/materia/${materiaId}/alumno/${alumnoId}`,
          {
            method: "DELETE",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Error al desinscribir");
        }

        window.alert("Alumno desinscripto correctamente");
        navigate(`/alumnos/${alumnoId}`);
      } catch (err) {
        window.alert(err.message);
      }
    }
  };

  if (loading) {
    return (
      <article>
        <p aria-busy="true">Cargando datos del cursado...</p>
      </article>
    );
  }

  if (!cursado) {
    return null;
  }

 console.log(cursado)
  return (
    <article>
      <header>
        <h2>Editar Notas</h2>
        <p>
          <strong>Alumno:</strong> {cursado.nombre} {cursado.alumno_apellido}
          <br />
          <strong>Materia:</strong> {cursado.materiaNombre}
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <label>
            Nota 1 (0-10)
            <input
              type="number"
              required
              min="0"
              max="10"
              step="1"
              value={values.nota1}
              onChange={(e) => setValues({ ...values, nota1: e.target.value })}
              aria-invalid={errores && errores.some((e) => e.path === "nota1")}
            />
            {errores && (
              <small>
                {errores
                  .filter((e) => e.path === "nota1")
                  .map((e) => e.msg)
                  .join(", ")}
              </small>
            )}
          </label>

          <label>
            Nota 2 (0-10)
            <input
              type="number"
              required
              min="0"
              max="10"
              step="1"
              value={values.nota2}
              onChange={(e) => setValues({ ...values, nota2: e.target.value })}
              aria-invalid={errores && errores.some((e) => e.path === "nota2")}
            />
            {errores && (
              <small>
                {errores
                  .filter((e) => e.path === "nota2")
                  .map((e) => e.msg)
                  .join(", ")}
              </small>
            )}
          </label>

          <label>
            Nota 3 (0-10)
            <input
              type="number"
              required
              min="0"
              max="10"
              step="1"
              value={values.nota3}
              onChange={(e) => setValues({ ...values, nota3: e.target.value })}
              aria-invalid={errores && errores.some((e) => e.path === "nota3")}
            />
            {errores && (
              <small>
                {errores
                  .filter((e) => e.path === "nota3")
                  .map((e) => e.msg)
                  .join(", ")}
              </small>
            )}
          </label>
        </fieldset>

        <footer>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "space-between" }}>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate(`/alumnos/${alumnoId}`)}
            >
              Cancelar
            </button>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="contrast"
                onClick={handleDesinscribir}
              >
                 Desinscribir
              </button>
              <input type="submit" value=" Guardar Cambios" />
            </div>
          </div>
        </footer>
      </form>
    </article>
  );
};