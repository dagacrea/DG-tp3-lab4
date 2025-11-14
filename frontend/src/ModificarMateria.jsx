import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { useNavigate, useParams } from "react-router-dom";

export const ModificarMateria = () => {
  const { fetchAuth } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [values, setValues] = useState(null);
  const [errores, setErrores] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMateria = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchAuth(`http://localhost:3000/materias/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al consultar materia");
      }

      setValues(data.data);
    } catch (err) {
      console.error("Error al consultar materia:", err);
      window.alert(err.message);
      navigate("/materias");
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, id, navigate]);

  useEffect(() => {
    fetchMateria();
  }, [fetchMateria]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores(null);

    try {
      const response = await fetchAuth(`http://localhost:3000/materias/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 400) {
          return setErrores(data.errores);
        }
        throw new Error("Error al modificar materia");
      }

      window.alert("Materia modificada correctamente");
      navigate("/materias");
    } catch (err) {
      window.alert(err.message);
    }
  };

  if (loading) {
    return (
      <article>
        <p aria-busy="true">Cargando datos de la materia...</p>
      </article>
    );
  }

  if (!values) {
    return null;
  }

  return (
    <article>
      <header>
        <h2>Modificar Materia</h2>
      </header>
      <form onSubmit={handleSubmit}>
        <fieldset>
          <label>
            Nombre de la Materia
            <input
              required
              value={values.nombre}
              onChange={(e) => setValues({ ...values, nombre: e.target.value })}
              aria-invalid={
                errores && errores.some((e) => e.path === "nombre")
              }
            />
            {errores && (
              <small>
                {errores
                  .filter((e) => e.path === "nombre")
                  .map((e) => e.msg)
                  .join(", ")}
              </small>
            )}
          </label>
        </fieldset>
        <footer>
          <button
            type="button"
            className="secondary"
            onClick={() => navigate("/materias")}
          >
            Cancelar
          </button>
          <input type="submit" value="Guardar Cambios" />
        </footer>
      </form>
    </article>
  );
};