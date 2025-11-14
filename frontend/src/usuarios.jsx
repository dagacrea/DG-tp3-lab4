import { useEffect, useState, useCallback } from "react";
import { AuthRol, useAuth } from "./Auth.jsx";

import { Link } from "react-router-dom";

export function Usuarios() {
  const { fetchAuth } = useAuth();

  const [usuarios, setUsuarios] = useState([]);

  const fetchUsuarios = useCallback(async () => {
    const response = await fetchAuth("http://localhost:3000/usuarios");
    const data = await response.json();

    if (!response.ok) {
      console.log("Error:", data.error);
      return;
    }

    setUsuarios(data.data);
  }, [fetchAuth]);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const handleQuitar = async (id) => {
    // Preguntar si quiere quitar el usuario
    if (window.confirm("¿Desea quitar el usuario?")) {
      // Pedir a la api que quite el usuario
      const response = await fetchAuth(`http://localhost:3000/usuarios/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        return window.alert("Error al quitar usuario");
      }

      await fetchUsuarios();
    }
  };

  return (
    <article>
      <h2>Usuarios</h2>
      <Link role="button" to="/usuarios/crear">
        Nuevo alumno
      </Link>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Apellido</th>
            <th>Nombre</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id_usuarios}>
              <td>{u.id_usuarios}</td>
              <td>{u.username}</td>
              <td>{u.apellido}</td>
              <td>{u.nombre}</td>
              <td>{u.activo ? "Si" : "No"}</td>
              <td>
                <div>
                  <Link role="button" to={`/usuarios/${u.id_usuarios}`}>
                    Ver
                  </Link>
                  <Link role="button" to={`/usuarios/${u.id_usuarios}/modificar`}>
                    Modificar
                  </Link>
                  <AuthRol rol="admin">
                    <button onClick={() => handleQuitar(u.id_usuarios)}>Quitar</button>
                  </AuthRol>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}