import express from "express";
import { verificarValidaciones, validarNotas, validarId} from "./validaciones.js";
import { param } from "express-validator";
import { db } from "./db.js";

const router = express.Router();

// Validaciones
const validarAlumnoId = param("alumnoId").isInt({ min: 1 });
const validarMateriaId = param("materiaId").isInt({ min: 1 });

// Metodos
//router.get("/", (req, res) => {});

//router.get("/usuarios/:usuarioId", (req, res) => {});
//router.get("/roles/:rolId", (req, res) => {});

// GET /alumno-materia/alumno/1/materia/2
router.get(
  "/", async (req,res)=>{
    const rows=await db.execute("SELECT * FROM cursado")

    res.json({
      success:true,
      data:rows[0]
    })
  }
  
);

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

router.post("/alumno/:alumnoId", 
  validarAlumnoId,
  validarNotas,
  verificarValidaciones,
nuevoCursado
  );

  async function nuevoCursado(req, res){
    const alumnoId=Number(req.params.alumnoId)
    const{materia,nota1,nota2,nota3}=req.body
const [materiaSql]=await db.execute("SELECT * FROM materias WHERE nombre=?",[materia])
    if (materiaSql.length===0){
      return res
      .status(400)
      .json({success:false,message:"materia no existe"})
    }



    }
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