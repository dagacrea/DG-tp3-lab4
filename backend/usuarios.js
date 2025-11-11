import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body, param } from "express-validator";
import bcrypt from "bcrypt";
import passport from "passport";

const router = express.Router();

router.get("/",
    
passport.authenticate("jwt", {session:false}),

async (req, res) => {
  const payload=req.user
  console.log(req.user)
  if (req.user.rol==="admin"){
    console.log("es admin")
  }
  const [rows] = await db.execute("SELECT * FROM usuarios");
  // RECORDAR Quitar la contraseña en la api
  res.json({
    success: true,
    data: rows.map((u) => ({ ...u, password_hash: undefined })),
  });
});

router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute(
    "SELECT id_usuarios, username, nombre, apellido, activo FROM usuarios WHERE id_usuarios=?",
    [id]
  );

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Usuario no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
});

router.post("/", 
    body("username").isAlphanumeric("es-ES").isLength({max:20}),
    body("nombre").isAlpha("es-ES").isLength({max:20}),
    body("apellido").isAlpha("es-ES").isLength({max:20}),
    body("password").isStrongPassword({
    minLength:8,
    minLowercase:1,
    minUppercase:0,
    minNumbers:1,
    minSymbols:0}), 
    verificarValidaciones , async(req, res) => {
        const{username,nombre,apellido, password}=req.body
    //creamos Hash de la contraseña con bcrypt
        const hashedPassword= await bcrypt.hash(password,12)
        


const [result]=await db.execute(
    "INSERT INTO usuarios (username, nombre, apellido, password_hash) VALUES(?,?,?,?)",
    [username,nombre, apellido , hashedPassword]
)

res.status(201).json(
    { success:true , data:{id: result.insertId, username,nombre ,apellido}}
)

    });




router.put("/:id", (req, res) => {});
router.delete("/:id", (req, res) => {});

// Consultar por roles de usuario
router.get("/:id/roles", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  // Verificar que exista usuario

  let sql =
    "SELECT r.id_roles, r.nombre_rol \
    FROM roles r \
    JOIN usuarios_roles ur ON r.id_roles = ur.id_rol \
    WHERE ur.id_usuario = ? \
    ORDER BY r.nombre_rol";

  const [rows] = await db.execute(sql, [id]);
  res.json({ success: true, data: rows });
});

// Asignar un rol a un usuario
router.post(
  "/:id/roles",
  validarId,
  body("rolId").isInt({ min: 1 }),
  verificarValidaciones,
  async (req, res) => {
    const usuarioId = Number(req.params.id);
    const rolId = req.body.rolId;

    // Verificar que exista usuario
    // Verificar que exista rol

    let sql = "INSERT INTO usuarios_roles (id_usuario, id_rol) VALUES (?,?)";

    await db.execute(sql, [usuarioId, rolId]);

    res.json({ success: true,  });
  }
);

// Quitar un rol a un usuario
router.delete(
  "/:id/roles/:rolId",
  validarId,
  param("rolId").isInt({ min: 1 }),
  verificarValidaciones,
  async (req, res) => {
    const usuarioId = Number(req.params.id);
    const rolId = Number(req.params.rolId);

    let sql = "DELETE FROM usuarios_roles WHERE id_usuario=? AND id_rol=?";

    await db.execute(sql, [usuarioId, rolId]);

    res.json({ success: true });
  }
);

export default router;