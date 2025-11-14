import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./auth.jsx";
import { useNavigate, useParams } from "react-router-dom";

export const InscribirAlumno = () => {
  const { fetchAuth } = useAuth();
  const { id: alumnoId } = useParams();
  const navigate = useNavigate();

  const [alumno, setAlumno] = useState(null);
  const [materias, setMaterias] = useState([]);
  const [materiasDisponibles, setMateriasDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errores, setErrores] = useState(null);

  const [values, setValues] = useState({
    materiaId: "",
    nota1: 0,
    nota2: 0,
    nota3: 0,
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      // Obtener datos del alumno
      const respAlumno = await fetchAuth(`http://localhost:3000/alumnos/${alumnoId}`);
      const dataAlumno = await respAlumno.json();

      if (!respAlumno.ok || !dataAlumno.success) {
        throw new Error("Error al cargar alumno");
      }

      setAlumno(dataAlumno.data);

      // Obtener materias del alumno
      const respMaterias = await fetchAuth(
        `http://localhost:3000/alumnos/${alumnoId}/materias`
      );
      const dataMaterias = await respMaterias.json();
      const materiasAlumno =
        dataMaterias.success && dataMaterias.data.materias
          ? dataMaterias.data.materias
          : [];

      // Obtener todas las materias
      const respTodasMaterias = await fetchAuth("http://localhost:3000/materias");
      const dataTodasMaterias = await respTodasMaterias.json();

      if (!respTodasMaterias.ok || !dataTodasMaterias.success) {
        throw new Error("Error al cargar materias");
      }

      setMaterias(dataTodasMaterias.data);

      // Filtrar materias disponibles (las que no está cursando)
      const idsMateriasAlumno = materiasAlumno.map((m) => m.id_materia);
      const disponibles = dataTodasMaterias.data.filter(
        (m) => !idsMateriasAlumno.includes(m.id_materia)
      );

      setMateriasDisponibles(disponibles);
    } catch (err) {
      console.error(err);
      window.alert(err.message);
      navigate(`/alumnos/${alumnoId}`);
    } finally {
      setLoading(false);
    }
  }, [fetchAuth, alumnoId, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores(null);

    if (!values.materiaId) {
      return window.alert("Debe seleccionar una materia");
    }

    try {
      const response = await fetchAuth(
        `http://localhost:3000/cursado/alumno/${alumnoId}/materia/${values.materiaId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nota1: Number(values.nota1),
            nota2: Number(values.nota2),
            nota3: Number(values.nota3),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 400) {
          return setErrores(data.errores || [{ msg: data.message }]);
        }
        throw new Error(data.message || "Error al inscribir alumno");
      }

      window.alert("Alumno inscripto correctamente");
      navigate(`/alumnos/${alumnoId}`);
    } catch (err) {
      window.alert(err.message);
    }
  };

  if (loading) {
    return (
      <article>
        <p aria-busy="true">Cargando datos...</p>
      </article>
    );
  }

  if (!alumno) {
    return null;
  }

  return (
    <article>
      <header>
        <h2>Inscribir Alumno en Materia</h2>
        <p>
          <strong>Alumno:</strong> {alumno.nombre} {alumno.apellido}
        </p>
      </header>

      {materiasDisponibles.length === 0 ? (
        <div>
          <p>El alumno ya está inscripto en todas las materias disponibles.</p>
          <button onClick={() => navigate(`/alumnos/${alumnoId}`)}>
            Volver
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <fieldset>
            <label>
              Materia
              <select
                required
                value={values.materiaId}
                onChange={(e) =>
                  setValues({ ...values, materiaId: e.target.value })
                }
              >
                <option value="">Seleccione una materia</option>
                {materiasDisponibles.map((materia) => (
                  <option key={materia.id_materia} value={materia.id_materia}>
                    {materia.nombre}
                  </option>
                ))}
              </select>
            </label>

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
              />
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
              />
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
              />
            </label>

            {errores && (
              <div>
                <small style={{ color: "red" }}>
                  {errores.map((e, i) => (
                    <div key={i}>{e.msg}</div>
                  ))}
                </small>
              </div>
            )}
          </fieldset>

          <footer>
            <button
              type="button"
              className="secondary"
              onClick={() => navigate(`/alumnos/${alumnoId}`)}
            >
              Cancelar
            </button>
            <input type="submit" value="Inscribir Alumno" />
          </footer>
        </form>
      )}
    </article>
  );
};