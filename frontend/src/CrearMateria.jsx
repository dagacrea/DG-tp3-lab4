import { useState } from "react";
import { useAuth } from "./Auth";
import { useNavigate } from "react-router-dom";

export const CrearMateria = () => {
  const { fetchAuth } = useAuth();
  const navigate = useNavigate();
  const [errores, setErrores] = useState(null);

  const [values, setValues] = useState({
    nombre: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrores(null);

    try {
      const response = await fetchAuth("http://localhost:3000/materias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 400) {
          return setErrores(data.errores);
        }
        throw new Error("Error al crear materia");
      }

      navigate("/materias");
    } catch (err) {
      window.alert(err.message);
    }
  };

  return (
    <article>
      <header>
        <h2>Crear Materia</h2>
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
              placeholder="Ej: Matemática, Programación, etc."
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
          <input type="submit" value="Crear Materia" />
        </footer>
      </form>
    </article>
  );
};