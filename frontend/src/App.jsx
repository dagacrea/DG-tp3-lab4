import { useState } from "react";
import { Contador } from "./Contador.jsx";
import { Usuarios } from "./usuarios.jsx";
import { Alumnos } from "./alumnos.jsx"
export function App() {
  const [session, setSession] = useState(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const session = await response.json();

    if (!response.ok && response.status === 400) {
      console.log("error en la peticion");
      return;
    }


   
    setSession(session);
  };

  return (
    <>
      <h1>React+login</h1>
      {!session && (
        <form onSubmit={handleSubmit}>
          <label htmlFor="username">usuario</label>
          <input
            type="usernae"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <label htmlFor="password">contraseña</label>
          <input
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Igresar</button>
        </form>
      )}

      {session && (
        <>
        <button onClick={()=>setSession(null)}>salir</button>
        <Contador/>
        <h2>usuarios</h2>
        <Usuarios/>
        <h3>alumnos</h3>
        <Alumnos/>
        </>
      )}
    </>
  );
}
