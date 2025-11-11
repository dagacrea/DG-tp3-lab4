import { param, validationResult, body } from "express-validator";

export const validarId = param("id").isInt({ min: 1 });

// Middleware verifaciones
export const verificarValidaciones = (req, res, next) => {
  const validacion = validationResult(req);
  if (!validacion.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Falla de validacion",
      errores: validacion.array(),
    });
  }
  next();
};

export const validarNotas = [
  body("nota1")
    .isFloat({ min: 0, max: 10 })
    .withMessage("La nota1 debe estar entre 0 y 10"),
  body("nota2")
    .isFloat({ min: 0, max: 10 })
    .withMessage("La nota2 debe estar entre 0 y 10"),
  body("nota3")
    .isFloat({ min: 0, max: 10 })
    .withMessage("La nota3 debe estar entre 0 y 10"),
];
