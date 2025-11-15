import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// ==============================
// LISTAR TODAS LAS MATERIAS
// ==============================
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM materias");

  res.json({
    success: true,
    data: rows,
  });
});

// ==============================
// OBTENER UNA MATERIA POR ID
// ==============================
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  const [rows] = await db.execute(
    "SELECT id_materia, nombre FROM materias WHERE id_materia=?",
    [id]
  );

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Materia no encontrada" });
  }

  res.json({ success: true, data: rows[0] });
});

// ==============================
// FUNCIÓN: alumnos inscriptos
// ==============================
async function getAlumnosInscriptos(req, res) {
  const { id_materia } = req.params;

  try {
    const [[materia]] = await db.execute(
      "SELECT id_materia, nombre FROM materias WHERE id_materia = ?",
      [id_materia]
    );

    if (!materia) {
      return res.status(404).json({
        success: false,
        message: "Materia no encontrada"
      });
    }

    const [alumnos] = await db.execute(
      `SELECT 
          a.id_alumno,
          a.nombre,
          a.apellido,
          c.nota1,
          c.nota2,
          c.nota3,
          c.promedio
        FROM cursado c
        INNER JOIN alumnos a ON a.id_alumno = c.id_alumno
        WHERE c.id_materia = ?`,
      [id_materia]
    );

    return res.json({
      success: true,
      data: {
        ...materia,
        alumnos
      }
    });

  } catch (error) {
    console.error("Error getAlumnosInscriptos:", error);

    return res.status(500).json({
      success: false,
      message: "Error del servidor al obtener alumnos"
    });
  }
}

// ==============================
// RUTA → alumnos inscriptos
// ==============================
router.get("/:id_materia/alumnos", getAlumnosInscriptos);

// ==============================
// CREAR MATERIA
// ==============================
router.post(
  "/",
  body("nombre")
    .trim()
    .isLength({ min: 2, max: 40 })
    .withMessage("El nombre debe tener entre 2 y 40 caracteres"),
  verificarValidaciones,
  async (req, res) => {
    const { nombre } = req.body;

    try {
      const nombreNormalizado = nombre.trim().toLowerCase();

      const [existe] = await db.execute(
        "SELECT id_materia FROM materias WHERE LOWER(nombre) = ?",
        [nombreNormalizado]
      );

      if (existe.length > 0) {
        return res.status(400).json({
          success: false,
          message: "La materia ya existe en el sistema",
        });
      }

      const [result] = await db.execute(
        "INSERT INTO materias (nombre) VALUES (?)",
        [nombre.trim()]
      );

      res.status(201).json({
        success: true,
        data: {
          id_materia: result.insertId,
          nombre: nombre.trim(),
        },
        message: "Materia registrada correctamente",
      });
    } catch (error) {
      console.error("Error al crear materia:", error);
      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }
);

// ==============================
// MODIFICAR MATERIA
// ==============================
router.put(
  "/:id",
  validarId,
  body("nombre").optional().isLength({ min: 2, max: 40 }),
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const { nombre } = req.body;

    const [rows] = await db.execute(
      "SELECT * FROM materias WHERE id_materia=?",
      [id]
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Materia no encontrada" });
    }

    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: "No hay datos para actualizar",
      });
    }

    await db.execute("UPDATE materias SET nombre=? WHERE id_materia=?", [
      nombre,
      id,
    ]);

    res.json({ success: true });
  }
);

// ==============================
// BORRAR MATERIA
// ==============================
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  await db.execute("DELETE FROM materias WHERE id_materia=?", [id]);

  res.json({ success: true });
});

export default router;
