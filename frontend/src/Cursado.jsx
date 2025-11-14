import express from "express";
import { verificarValidaciones, validarNotas } from "./validaciones.js";
import { param, body } from "express-validator";
import { db } from "./db.js";

const router = express.Router();

// Validaciones
const validarAlumnoId = param("alumnoId").isInt({ min: 1 });
const validarMateriaId = param("materiaId").isInt({ min: 1 });

// LISTAR TODOS LOS CURSADOS
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT 
        c.id_cursado,
        c.id_alumno,
        c.id_materia,
        a.nombre AS alumno_nombre,
        a.apellido AS alumno_apellido,
        m.nombre AS materia_nombre,
        c.nota1,
        c.nota2,
        c.nota3,
        c.promedio
      FROM cursado c
      JOIN alumnos a ON c.id_alumno = a.id_alumno
      JOIN materias m ON c.id_materia = m.id_materia
      ORDER BY a.apellido, a.nombre, m.nombre`
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error al obtener cursados" });
  }
});

// OBTENER NOTAS DE UN ALUMNO EN UNA MATERIA ESPECÍFICA
router.get(
  "/alumno/:alumnoId/materia/:materiaId",
  validarAlumnoId,
  validarMateriaId,
  verificarValidaciones,
  async (req, res) => {
    try {
      const alumnoId = Number(req.params.alumnoId);
      const materiaId = Number(req.params.materiaId);

      const [rows] = await db.execute(
        `SELECT 
          c.id_cursado,
          c.id_alumno,
          c.id_materia,
          a.nombre AS alumno_nombre,
          a.apellido AS alumno_apellido,
          m.nombre AS materia_nombre,
          c.nota1,
          c.nota2,
          c.nota3,
          c.promedio
        FROM cursado c
        JOIN alumnos a ON c.id_alumno = a.id_alumno
        JOIN materias m ON c.id_materia = m.id_materia
        WHERE c.id_alumno = ? AND c.id_materia = ?`,
        [alumnoId, materiaId]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No se encontró cursado para este alumno y materia"
        });
      }

      res.json({ success: true, data: rows[0] });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Error al obtener cursado" });
    }
  }
);

// INSCRIBIR ALUMNO EN MATERIA (CREAR CURSADO)
router.post(
  "/alumno/:alumnoId/materia/:materiaId",
  validarAlumnoId,
  validarMateriaId,
  body("nota1").isInt({ min: 0, max: 10 }),
  body("nota2").isInt({ min: 0, max: 10 }),
  body("nota3").isInt({ min: 0, max: 10 }),
  verificarValidaciones,
  async (req, res) => {
    try {
      const alumnoId = Number(req.params.alumnoId);
      const materiaId = Number(req.params.materiaId);
      const { nota1, nota2, nota3 } = req.body;

      // Verificar que existe el alumno
      const [alumnoExiste] = await db.execute(
        "SELECT * FROM alumnos WHERE id_alumno = ?",
        [alumnoId]
      );
      if (alumnoExiste.length === 0) {
        return res.status(404).json({ success: false, message: "Alumno no encontrado" });
      }

      // Verificar que existe la materia
      const [materiaExiste] = await db.execute(
        "SELECT * FROM materias WHERE id_materia = ?",
        [materiaId]
      );
      if (materiaExiste.length === 0) {
        return res.status(404).json({ success: false, message: "Materia no encontrada" });
      }

      // Verificar que no esté ya inscripto
      const [yaInscripto] = await db.execute(
        "SELECT * FROM cursado WHERE id_alumno = ? AND id_materia = ?",
        [alumnoId, materiaId]
      );
      if (yaInscripto.length > 0) {
        return res.status(400).json({
          success: false,
          message: "El alumno ya está inscripto en esta materia"
        });
      }

      // Inscribir alumno
      const [result] = await db.execute(
        "INSERT INTO cursado (id_alumno, id_materia, nota1, nota2, nota3) VALUES (?, ?, ?, ?, ?)",
        [alumnoId, materiaId, nota1, nota2, nota3]
      );

      res.status(201).json({
        success: true,
        message: "Alumno inscripto correctamente",
        data: { id_cursado: result.insertId }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Error al inscribir alumno" });
    }
  }
);

// ACTUALIZAR NOTAS DE UN CURSADO
router.put(
  "/alumno/:alumnoId/materia/:materiaId",
  validarAlumnoId,
  validarMateriaId,
  body("nota1").isInt({ min: 0, max: 10 }),
  body("nota2").isInt({ min: 0, max: 10 }),
  body("nota3").isInt({ min: 0, max: 10 }),
  validarNotas,
  verificarValidaciones,
  async (req, res) => {
    try {
      const alumnoId = Number(req.params.alumnoId);
      const materiaId = Number(req.params.materiaId);
      const { nota1, nota2, nota3 } = req.body;

      const [result] = await db.execute(
        `UPDATE cursado 
         SET nota1 = ?, nota2 = ?, nota3 = ? 
         WHERE id_alumno = ? AND id_materia = ?`,
        [nota1, nota2, nota3, alumnoId, materiaId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "No se encontró cursado para actualizar"
        });
      }

      res.json({ success: true, message: "Notas actualizadas correctamente" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Error al actualizar notas" });
    }
  }
);

// ELIMINAR CURSADO (DESINSCRIBIR ALUMNO DE MATERIA)
router.delete(
  "/alumno/:alumnoId/materia/:materiaId",
  validarAlumnoId,
  validarMateriaId,
  verificarValidaciones,
  async (req, res) => {
    try {
      const alumnoId = Number(req.params.alumnoId);
      const materiaId = Number(req.params.materiaId);

      const [result] = await db.execute(
        "DELETE FROM cursado WHERE id_alumno = ? AND id_materia = ?",
        [alumnoId, materiaId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "No se encontró cursado para eliminar"
        });
      }

      res.json({ success: true, message: "Alumno desinscripto correctamente" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Error al desinscribir alumno" });
    }
  }
);

export default router;