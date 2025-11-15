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

    const fetchAlumno = useCallback(async () => {
        if (!id) {
            setError("ID de alumno no válido");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            let fetchedAlumnoDetails = null;
            let fetchedMaterias = [];

            // 1. INTENTAR OBTENER MATERIAS Y DETALLES DEL ALUMNO
            const materiasResponse = await fetchAuth(`http://localhost:3000/alumnos/${id}/materias`);
            const materiasData = await materiasResponse.json();

            if (materiasResponse.ok && materiasData.success && materiasData.data.length > 0) {
                // Si hay materias, usamos el primer elemento para los detalles del alumno
                fetchedMaterias = materiasData.data;
                fetchedAlumnoDetails = {
                    nombre_alumno: fetchedMaterias[0].nombre_alumno,
                    apellido: fetchedMaterias[0].apellido
                };
            }
            
            // 2. SI NO HAY MATERIAS, OBTENER SOLO EL NOMBRE Y APELLIDO (FALLBACK)
            if (!fetchedAlumnoDetails) {
                const alumnoResponse = await fetchAuth(`http://localhost:3000/alumnos/${id}`);
                const alumnoData = await alumnoResponse.json();

                if (alumnoResponse.ok && alumnoData.success && alumnoData.data) {
                    // Mapear los nombres de las columnas del backend (nombre, apellido) 
                    // a los nombres esperados en el frontend (nombre_alumno, apellido)
                    fetchedAlumnoDetails = {
                        nombre_alumno: alumnoData.data[0].nombre, 
                        apellido: alumnoData.data[0].apellido,
                    };
                } else {
                    // Si el alumno no existe, manejamos el error
                    throw new Error(alumnoData.message || "Alumno no encontrado.");
                }
            }

            // 3. COMBINAR DATOS Y ACTUALIZAR ESTADO
            // Creamos una estructura consistente para el estado 'alumno'.
            // Si hay materias, es el array completo; si no, es un array con solo los detalles del alumno.
            if (fetchedMaterias.length > 0) {
                 setAlumno(fetchedMaterias);
            } else {
                 // Estructura mínima para que la desestructuración de abajo funcione
                 setAlumno([{
                    ...fetchedAlumnoDetails, 
                    id_materia: null, 
                    nombre_materia: "Sin materias inscritas"
                 }]);
            }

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

    // 1. Estado de carga
    if (loading) {
        return <p>Cargando datos del alumno...</p>;
    }

    // 2. Estado de error
    if (error) {
        return (
            <div>
                <h2>Aviso</h2>
                <p>{error}</p>
                <Link to={`/cursado/crear`}> 
                    <button style={{marginRight: '10px'}}>Inscribir en Nueva Materia</button>
                </Link>
                <button onClick={fetchAlumno}>Reintentar</button>
                <button onClick={() => navigate(-1)}>Volver</button>
            </div>
        );
    }
    
    // 3. Chequeo de datos vacíos / Alumno no encontrado
    if (!alumno || alumno.length === 0) {
         // Si llega aquí, significa que el fetch del alumno individual falló,
         // o no se pudo obtener ningún detalle.
        return (
            <div>
                <p>No se encontraron datos del alumno (ID: {id}).</p>
                <button onClick={() => navigate(-1)}>Volver</button>
            </div>
        );
    }

    // 4. Desestructuración de datos (Ahora siempre funcionará si el alumno existe)
    const { nombre_alumno, apellido } = alumno[0] || {};
    
    // 5. Creación de parámetros para la URL
    const nombreParaUrl = encodeURIComponent(nombre_alumno || "");
    const apellidoParaUrl = encodeURIComponent(apellido || "");

    const tieneMaterias = alumno.length > 1 || alumno[0].id_materia !== null;

    return (
        <article>
            <h2> {nombre_alumno} {apellido} : Materias inscripto</h2>

            <table border="1" cellPadding="8">
                <thead>
                    <tr>
                        <th>Materia</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {tieneMaterias ? (
                        alumno.map((a) => (
                            <tr key={a.id_materia}>
                                <td>{a.nombre_materia}</td>
                                <td>
                                    <Link to={`/cursado/materia/${a.id_materia}/alumno/${id}`}>
                                        Ver notas
                                    </Link>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="2">Este alumno no está inscrito en ninguna materia.</td>
                        </tr>
                    )}
                </tbody>
            </table>
            
            {/* 6. Link para crear nuevo cursado con el nombre y apellido pre-cargados */}
            <Link to={`/cursado/crear?nombre=${nombreParaUrl}&apellido=${apellidoParaUrl}`}>
                <button style={{marginRight: '10px', marginTop: '15px'}}>Inscribir en Nueva Materia</button>
            </Link>

            <button onClick={() => navigate(-1)}>Volver</button>
        </article>
    );
};