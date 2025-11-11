import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// LISTAR ALUMNOS
router.get("/",async (req, res) => {

  const [rows] = await db.execute("SELECT * FROM alumnos");

  res.json({
    success: true,
    data: rows
  });
});

// OBTENER UN ALUMNO
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute(
    "SELECT id_alumno, nombre, apellido FROM alumnos WHERE id_alumno=?",
    [id]
  );

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "alumno no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
});

// CREAR ALUMNO
router.post(
  "/",
  body("nombre").isAlpha("es-ES").isLength({ max: 20 }),
  body("apellido").isAlpha("es-ES").isLength({ max: 20 }),
  verificarValidaciones,
  async (req, res) => {
    const { nombre, apellido } = req.body;

    const [result] = await db.execute(
      "INSERT INTO alumnos (nombre, apellido) VALUES(?,?)",
      [nombre, apellido]
    );

    res.status(201).json({
      success: true,
      data: { id: result.insertId, nombre, apellido },
    });
  }
);

// MODIFICAR ALUMNO
router.put(
  "/:id",
  validarId,
  body("nombre").optional().isAlpha("es-ES").isLength({ max: 20 }),
  body("apellido").optional().isAlpha("es-ES").isLength({ max: 20 }),
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, apellido } = req.body;

    await db.execute(
      "UPDATE alumnos SET nombre=?, apellido=? WHERE id_alumno=?",
      [nombre, apellido, id]
    );

    res.json({ success: true });
  }
);

// BORRAR ALUMNO
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  await db.execute("DELETE FROM alumnos WHERE id_alumno=?", [id]);

  res.json({ success: true });
});

export default router;
