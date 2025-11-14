-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema carrera
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema carrera
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `carrera` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
USE `carrera` ;

-- -----------------------------------------------------
-- Table `carrera`.`alumnos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `carrera`.`alumnos` (
  `id_alumno` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(45) NOT NULL,
  `apellido` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`id_alumno`))
ENGINE = InnoDB
AUTO_INCREMENT = 10
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `carrera`.`materias`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `carrera`.`materias` (
  `id_materia` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`id_materia`))
ENGINE = InnoDB
AUTO_INCREMENT = 8
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `carrera`.`cursado`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `carrera`.`cursado` (
  `id_cursado` INT NOT NULL AUTO_INCREMENT,
  `id_alumno` INT NOT NULL,
  `id_materia` INT NOT NULL,
  `nota1` INT NOT NULL,
  `nota2` INT NOT NULL,
  `nota3` INT NOT NULL,
  `promedio` DECIMAL(5,2) GENERATED ALWAYS AS ((((`nota1` + `nota2`) + `nota3`) / 3)) STORED,
  PRIMARY KEY (`id_cursado`),
  INDEX `fk_alumnos_idx` (`id_alumno` ASC) VISIBLE,
  INDEX `fk_materia_idx` (`id_materia` ASC) VISIBLE,
  CONSTRAINT `fk_alumno`
    FOREIGN KEY (`id_alumno`)
    REFERENCES `carrera`.`alumnos` (`id_alumno`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_materia`
    FOREIGN KEY (`id_materia`)
    REFERENCES `carrera`.`materias` (`id_materia`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE)
ENGINE = InnoDB
AUTO_INCREMENT = 21
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `carrera`.`usuarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `carrera`.`usuarios` (
  `id_usuarios` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(45) NOT NULL,
  `nombre` VARCHAR(50) NOT NULL,
  `apellido` VARCHAR(50) NOT NULL,
  `password_hash` VARCHAR(100) NOT NULL,
  `activo` TINYINT NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_usuarios`))
ENGINE = InnoDB
AUTO_INCREMENT = 7
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;