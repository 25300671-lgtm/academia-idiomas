CREATE DATABASE academia_idiomas;
USE academia_idiomas;

CREATE TABLE cursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idioma VARCHAR(100) NOT NULL,
    nivel VARCHAR(50) NOT NULL,
    profesor VARCHAR(100) NOT NULL,
    anio INT NOT NULL,
    cupo INT NOT NULL
) ENGINE=MyISAM;

INSERT INTO cursos (idioma, nivel, profesor, anio, cupo) VALUES
('Inglés', 'B1 Intermedio', 'Laura Gómez', 2026, 20),
('Francés', 'A1 Básico', 'Pierre Dubois', 2026, 15),
('Alemán', 'A2 Elemental', 'Hans Müller', 2025, 12);