import { useState } from "react";
import { useAuth } from "./Auth";
import { useNavigate, useLocation, Link } from "react-router";

export const CrearCursado = () => {
    
    const { fetchAuth } = useAuth();
    const navigate = useNavigate();
    
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    
    const defaultNombre = params.get('nombre') || "";
    const defaultApellido = params.get('apellido') || "";
    
    const isAlumnoPreFilled = defaultNombre !== "" || defaultApellido !== "";

    const [errores, setErrores] = useState(null);

    const [values, setValues] = useState({
        nombre: defaultNombre, // Usará el nombre de la URL
        apellido: defaultApellido, // Usará el apellido de la URL
        materia: "",
        nota1: "",
        nota2: "",
        nota3: "",
    });


    const handleChange = (e) => {
        const { name, value } = e.target;
        setValues({ ...values, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrores(null);

        // ✅ CONVERTIMOS LAS NOTAS A NÚMERO O NULL
        const bodyToSend = {
            nombre: values.nombre,
            apellido: values.apellido,
            materia: values.materia,
            // Las notas deben ser números para el backend
            nota1: values.nota1 ? Number(values.nota1) : null,
            nota2: values.nota2 ? Number(values.nota2) : null,
            nota3: values.nota3 ? Number(values.nota3) : null,
        }

        const response = await fetchAuth("http://localhost:3000/cursado/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bodyToSend),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            // El backend devuelve 400 si el alumno o materia no existen, o por validación
            if (response.status === 400) {
                // Si son errores de validación (express-validator)
                if (data.errores) {
                    return setErrores(data.errores);
                }
                // Si son errores lógicos (materia no existe, alumno no existe)
                return window.alert(data.message); 
            }
            return window.alert(data.message || "Error al inscribir en el cursado.");
        }
        
        navigate("/cursado");
    };

    // Función auxiliar para renderizar errores de un campo específico
    const renderError = (path) => {
        if (!errores) return null;
        
        const fieldErrors = errores.filter((e) => e.path === path);
        if (fieldErrors.length === 0) return null;

        return (
            <small style={{ color: "red" }}>
                {fieldErrors.map((e) => e.msg).join(", ")}
            </small>
        );
    }


    return (
        <article>
            <h2>Crear Inscripción (Cursado)</h2>
            <form onSubmit={handleSubmit}>
                <fieldset>
                    
                    {/* CAMPO NOMBRE */}
                    <label>
                        Nombre del Alumno
    <input
        required
        name="nombre"
        value={values.nombre}
        onChange={handleChange}
        // ✅ AÑADIDO: Si viene de los parámetros, es de solo lectura.
        readOnly={isAlumnoPreFilled} 
        aria-invalid={errores && errores.some((e) => e.path === "nombre")}
    />
    {renderError("nombre")}
                    </label>

                    {/* CAMPO APELLIDO */}
                    <label>
                        Apellido del Alumno
    <input
        required
        name="apellido"
        value={values.apellido}
        onChange={handleChange}
        // ✅ AÑADIDO: Si viene de los parámetros, es de solo lectura.
        readOnly={isAlumnoPreFilled}
        aria-invalid={errores && errores.some((e) => e.path === "apellido")}
    />
    {renderError("apellido")}
                    </label>

                    {/* CAMPO MATERIA */}
                    <label>
                        Nombre de la Materia
                        <input
                            required
                            name="materia"
                            value={values.materia}
                            onChange={handleChange}
                            aria-invalid={errores && errores.some((e) => e.path === "materia")}
                        />
                        {renderError("materia")}
                    </label>
                    
                    {/* CAMPOS DE NOTAS */}
                    <label>
                        Nota 1
                        <input type="number" name="nota1" value={values.nota1} onChange={handleChange} min="1" max="10" />
                        {renderError("nota1")}
                    </label>
                    <label>
                        Nota 2
                        <input type="number" name="nota2" value={values.nota2} onChange={handleChange} min="1" max="10" />
                        {renderError("nota2")}
                    </label>
                    <label>
                        Nota 3
                        <input type="number" name="nota3" value={values.nota3} onChange={handleChange} min="1" max="10" />
                        {renderError("nota3")}
                    </label>
                </fieldset>
                
                <input type="submit" value="Inscribir Alumno" />
                <button><Link role="button" to="/alumnos/crear">
        Nuevo alumno
      </Link>
                    </button>
                <button type="button" onClick={() => navigate(-1)}>Volver</button>

            </form>
        </article>
    );
};