import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import { verificarAutenticacion, verificarAutorizacion } from "./auth.js";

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
      .json({ success: false, message: "el alumno no exites, cree alumno" });
  }

  res.json({ success: true, data: rows });
});
router.get("/:id/materias", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute(
    "SELECT \
        a.nombre AS nombre_alumno, \
        a.apellido, \
        m.nombre AS nombre_materia, \
        m.id_materia \
    FROM alumnos a \
    JOIN cursado cu ON a.id_alumno = cu.id_alumno \
    JOIN materias m ON cu.id_materia = m.id_materia \
    WHERE a.id_alumno = ? \
    ORDER BY m.nombre",
    [id]
  );

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "alumno no esta cursando  materias" });
  }

  res.json({ success: true, data: rows });
});


router.get("/alumnos", async (req, res) => {
  try {
    const buscar = req.query.buscar || "";

    let query = `
      SELECT id, nombre, apellido
      FROM alumnos
    `;

    let params = [];

    if (buscar.trim() !== "") {
      query += `
        WHERE nombre LIKE ? OR apellido LIKE ?
      `;
      params.push(`%${buscar}%`, `%${buscar}%`);
    }

    const [rows] = await db.execute(query, params);

    return res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    console.error("Error al obtener alumnos:", error);
    return res.status(500).json({
      success: false,
      error: "Error al consultar alumnos",
    });
  }
});







router.post(
  "/",
  
  body("nombre")
    .trim()
    .isAlpha("es-ES")
    .withMessage("El nombre solo puede contener letras")
    .isLength({ min: 2, max: 20 })
    .withMessage("El nombre debe tener entre 2 y 20 caracteres"),
  body("apellido")
    .trim()
    .isAlpha("es-ES")
    .withMessage("El apellido solo puede contener letras")
    .isLength({ min: 2, max: 20 })
    .withMessage("El apellido debe tener entre 2 y 20 caracteres"),
  verificarValidaciones,

  async (req, res) => {
    const { nombre, apellido } = req.body;

    try {
      const nombreNormalizado = nombre.trim().toLowerCase();
      const apellidoNormalizado = apellido.trim().toLowerCase();

      const [existe] = await db.execute(
        "SELECT id_alumno FROM alumnos WHERE LOWER(nombre) = ? AND LOWER(apellido) = ?",
        [nombreNormalizado, apellidoNormalizado]
      );

      if (existe.length > 0) {
        return res.status(400).json({
          success: false,
          message: "El alumno ya existe en el sistema",
        });
      }

      const [result] = await db.execute(
        "INSERT INTO alumnos (nombre, apellido) VALUES (?, ?)",
        [nombre.trim(), apellido.trim()]
      );

      res.status(201).json({
        success: true,
        data: {
          id_alumno: result.insertId,
          nombre: nombre.trim(),
          apellido: apellido.trim(),
        },
        message: "Alumno registrado correctamente",
      });
    } catch (error) {
      console.error("Error al crear alumno:", error);
      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  }
);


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

router.delete("/:id", verificarAutenticacion,verificarAutorizacion("admin"), validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  const [result] = await db.execute(
    "DELETE FROM alumnos WHERE id_alumno=?",
    [id]
  );

  // Si no borró ninguna fila → no existe el alumno
  if (result.affectedRows === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Alumno no encontrado o no se puede borrar." });
  }

  res.json({ success: true, message: "Alumno eliminado correctamente." });
});


export default router;
