import express from "express";
import { db } from "./db.js";
import { verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import passport from "passport";
import { Strategy, ExtractJwt } from "passport-jwt";

const router = express.Router();

export function authConfig() {
  // Opciones de configuracion de passport-jwt
  const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET,
  };

  // Creo estrategia jwt
  passport.use(
    new Strategy(jwtOptions, async (payload, next) => {
      // Si llegamos a este punto es porque el token es valido
      // Si hace falta realizar algun paso extra antes de llamar al handler de la API
      next(null, payload);
    })
  );
}

export function verificarAutenticacion(rolRequerido) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ success: false, message: "No autorizado" });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (rolRequerido && decoded.rol !== rolRequerido) {
        return res.status(403).json({ success: false, message: "No tiene permisos" });
      }

      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ success: false, message: "Token inválido" });
    }
  };
}


export const verificarAutorizacion = (rol) => {
  return (req, res, next) => {
    const roles = req.user.roles;
    if (!roles.includes(rol)) {
      return res
        .status(401)
        .json({ success: false, message: "Usuario no autorizado" });
    }
    next();
  };
};

router.post(
  "/login",
  body("username").isAlphanumeric("es-ES").isLength({ max: 20 }),
  body("password").isStrongPassword({
    minLength: 8, // Minimo de 8 caracteres
    minLowercase: 1, // Al menos una letra en minusculas
    minUppercase: 0, // Letras mayusculas opcionales
    minNumbers: 1, // Al menos un número
    minSymbols: 0, // Símbolos opcionales
  }),
  verificarValidaciones,
  async (req, res) => {
    const { username, password } = req.body;

    // Consultar por el usuario a la base de datos
    const [usuarios] = await db.execute(
      "SELECT * FROM usuarios WHERE username=?",
      [username]
    );

    // Verificar si el usuario existe
if (usuarios.length === 0) {
  return res
    .status(404)
    .json({ success: false, error: "Usuario no encontrado" });
}

// Verificar contraseña
const passwordComparada = await bcrypt.compare(password, usuarios[0].password_hash);

if (!passwordComparada) {
  return res
    .status(400)
    .json({ success: false, error: "Contraseña inválida" });
}

// Obtener rol directo de la tabla usuarios
const rolUsuario = usuarios[0].rol;

// Crear el token
const payload = { userId: usuarios[0].id_usuarios, rol: usuarios[0].roles };

const token = jwt.sign(payload, process.env.JWT_SECRET, {
  expiresIn: "4h",
});

// Respuesta final
res.json({
  success: true,
  token,
  usuario: {
    id: usuarios[0].id_usuarios,
    nombre: usuarios[0].nombre,

    rol: usuarios[0].roles

  }
});
  }
);

export default router;