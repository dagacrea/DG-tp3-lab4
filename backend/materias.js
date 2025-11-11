import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// LISTAR materias
router.get("/",async (req, res) => {

  const [rows] = await db.execute("SELECT * FROM materias");

  res.json({
    success: true,
    data: rows
  });
});

// OBTENER una materia
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute(
    "SELECT id_materia, nombre  FROM materias WHERE id_materia=?",
    [id]
  );

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "materia no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
});

// CREAR materia
router.post(
  "/",
  body("nombre").isAlpha("es-ES").isLength({ max: 20 }),
  verificarValidaciones,
  async (req, res) => {
    const { nombre } = req.body;

    const [result] = await db.execute(
      "INSERT INTO materias (nombre) VALUES(?)",
      [nombre]
    );

    res.status(201).json({
      success: true,
      data: { id: result.insertId, nombre },
    });
  }
);

// MODIFICAR materia
router.put(
  "/:id",
  validarId,
  body("nombre").optional().isAlpha("es-ES").isLength({ max: 20 }),
  verificarValidaciones,
  async (req, res) => {

    const id = Number(req.params.id);
    const { nombre } = req.body;

    // primero chequeamos que exista la materia
    const [rows] = await db.execute(
      "SELECT * FROM materias WHERE id_materia=?",
      [id]
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "materia no encontrada" });
    }

    
    if (nombre === undefined) {
      return res
        .status(400)
        .json({ success: false, message: "No hay datos para actualizar" });
    }

    await db.execute(
      "UPDATE materias SET nombre=? WHERE id_materia=?",
      [nombre, id]
    );

    res.json({ success: true });
  }
);

// BORRAR materia
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  await db.execute("DELETE FROM materias WHERE id_materia=?", [id]);
  

  res.json({ success: true });
});

export default router;





