import express from "express";
import { verificarValidaciones, validarNotas, validarId} from "./validaciones.js";
import { param } from "express-validator";
import { db } from "./db.js";

const router = express.Router();

// Validaciones
const validarAlumnoId = param("alumnoId").isInt({ min: 1 });
const validarMateriaId = param("materiaId").isInt({ min: 1 });


router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT 
          c.id_cursado,
          a.id_alumno,
          CONCAT(a.nombre, ' ', a.apellido) AS alumno,
          m.id_materia,
          m.nombre AS materia
        FROM cursado c
        INNER JOIN alumnos a ON a.id_alumno = c.id_alumno
        INNER JOIN materias m ON m.id_materia = c.id_materia
        ORDER BY c.id_cursado ASC`
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error al obtener cursado:", error);
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
});


 //get materia/:materiaId/alumno/:alumnoId

router.get(
 "/materia/:materiaId/alumno/:alumnoId",
  validarMateriaId,
  validarAlumnoId,
  verificarValidaciones,
  getAlumnosMaterias
);

async function getAlumnosMaterias(req, res) {
  const alumnoId = Number(req.params.alumnoId);
  const materiaId = Number(req.params.materiaId);

  let sql =
    "SELECT cu.id_alumno, cu.id_materia, a.nombre, m.nombre AS materiaNombre, cu.nota1, cu.nota2, cu.nota3 , cu.promedio \
     FROM cursado cu \
     JOIN alumnos a ON cu.id_alumno=a.id_alumno \
     JOIN materias m ON cu.id_materia=m.id_materia \
     WHERE cu.id_alumno=? AND cu.id_materia=?";

  const [rows] = await db.execute(sql, [alumnoId, materiaId]);

  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Alumno/materia no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
}

router.post("/", 

  validarNotas,
  verificarValidaciones,
nuevoCursado
  );

async function nuevoCursado(req, res) {
    
    const { nombre, apellido, materia, nota1, nota2, nota3 } = req.body;
    
    const [alumnoSql] = await db.execute("SELECT id_alumno FROM alumnos WHERE nombre=? AND apellido=?", [nombre, apellido]);
    const [materiaSql] = await db.execute("SELECT id_materia FROM materias WHERE nombre=?", [materia]);

    if (materiaSql.length === 0) {
        return res
            .status(400)
            .json({ success: false, message: "Materia no existe" });
    }
    if (alumnoSql.length === 0) {
        return res
            .status(400)
            .json({ success: false, message: "Alumno no existe" });
    }

    const alumnoId = alumnoSql[0].id_alumno;
    const materiaId = materiaSql[0].id_materia;

    const numNotas = [nota1, nota2, nota3].filter(n => n !== null).length;
    let promedio = null;
    if (numNotas > 0) {
         const sumaNotas = [nota1, nota2, nota3].reduce((sum, n) => sum + (n || 0), 0);
         promedio = sumaNotas / numNotas;
    }

    const [existeCursado] = await db.execute(
        "SELECT id_cursado FROM cursado WHERE id_alumno=? AND id_materia=?", 
        [alumnoId, materiaId]
    );

    if (existeCursado.length > 0) {
        return res
            .status(400)
            .json({ success: false, message: "El alumno ya está inscripto en esta materia." });
    }

    const [result] = await db.execute(
        "INSERT INTO cursado (id_alumno, id_materia, nota1, nota2, nota3 ) VALUES (?, ?, ?, ?, ?)",
        [alumnoId, materiaId, nota1, nota2, nota3 ]
    );

    res.status(201).json({
        success: true,
        data: { id: result.insertId, alumnoId, materiaId },
    });
}




/*router.post("/", 

  validarNotas,
  verificarValidaciones,
nuevoCursado
  );

async function nuevoCursado(req, res) {
    
    const { nombre, apellido, materia, nota1, nota2, nota3 } = req.body;
    
    const [alumnoSql] = await db.execute("SELECT id_alumno FROM alumnos WHERE nombre=? AND apellido=?", [nombre, apellido]);
    const [materiaSql] = await db.execute("SELECT id_materia FROM materias WHERE nombre=?", [materia]);

    if (materiaSql.length === 0) {
        return res
            .status(400)
            .json({ success: false, message: "Materia no existe" });
    }
    if (alumnoSql.length === 0) {
        return res
            .status(400)
            .json({ success: false, message: "Alumno no existe" });
    }

    const alumnoId = alumnoSql[0].id_alumno;
    const materiaId = materiaSql[0].id_materia;

    const numNotas = [nota1, nota2, nota3].filter(n => n !== null).length;
    let promedio = null;
    if (numNotas > 0) {
         const sumaNotas = [nota1, nota2, nota3].reduce((sum, n) => sum + (n || 0), 0);
         promedio = sumaNotas / numNotas;
    }


    const [existeCursado] = await db.execute(
        "SELECT id_cursado FROM cursado WHERE id_alumno=? AND id_materia=?", 
        [alumnoId, materiaId]
    );

    if (existeCursado.length > 0) {
        return res
            .status(400)
            .json({ success: false, message: "El alumno ya está inscripto en esta materia." });
    }


    
    const [result] = await db.execute(
        "INSERT INTO cursado (id_alumno, id_materia, nota1, nota2, nota3 ) VALUES (?, ?, ?, ?, ?)",
        [alumnoId, materiaId, nota1, nota2, nota3 ]
    );

    res.status(201).json({
        success: true,
        data: { id: result.insertId, alumnoId, materiaId },
    });
}*/
  
router.put("/materia/:materiaId/alumno/:alumnoId",  validarMateriaId,
  validarAlumnoId,
  validarNotas,
  verificarValidaciones,
  updateCursado);

  async function updateCursado(req, res) {
  const alumnoId = Number(req.params.alumnoId);
  const materiaId = Number(req.params.materiaId);
  const {nota1,nota2,nota3} = req.body

  if(nota1==null||nota2==null ||nota3==null){
    return res
    .status(400)
    .json({success:false, message:"falta ingresar las notas"})
  }


  const sql =
  "UPDATE cursado \
   SET nota1=?, nota2=?, nota3=? \
    WHERE  id_alumno=? AND id_materia=?"

  const [result] = await db.execute(sql, [nota1,nota2,nota3,alumnoId, materiaId]);

  if (result.affectedRows  === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Alumno/materia no encontrado" });
  }

  res.json({ success: true,data:result[0] });
}

router.delete("/materia/:materiaId/alumno/:alumnoId",validarAlumnoId,validarMateriaId,verificarValidaciones, async (req, res) => {

  const alumnoId=Number(req.params.alumnoId)
  const materiaId=Number(req.params.materiaId)
let sql=" DELETE FROM cursado WHERE id_alumno=? AND id_materia=?"
await db.execute(sql, [alumnoId,materiaId])
res.json({success:true})

});

export default router;

/*import express from "express";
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

export default router;*/
