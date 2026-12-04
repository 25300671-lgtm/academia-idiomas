const mysql = require('mysql2/promise');
require('dotenv').config();

const conexion = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10
});

async function inicializarBD() {
    try {
        await conexion.query(`
            CREATE TABLE IF NOT EXISTS cursos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                idioma VARCHAR(100) NOT NULL,
                nivel VARCHAR(50) NOT NULL,
                profesor VARCHAR(100) NOT NULL,
                anio INT NOT NULL,
                cupo INT NOT NULL
            )
        `);
        const [rows] = await conexion.query('SELECT COUNT(*) AS total FROM cursos');
        if (rows[0].total === 0) {
            await conexion.query(`
                INSERT INTO cursos (idioma, nivel, profesor, anio, cupo) VALUES
                ('Inglés', 'B1 Intermedio', 'Laura Gómez', 2026, 20),
                ('Francés', 'A1 Básico', 'Pierre Dubois', 2026, 15),
                ('Alemán', 'A2 Elemental', 'Hans Müller', 2025, 12)
            `);
        }
        console.log('Tabla cursos verificada/creada correctamente');
    } catch (error) {
        console.error('Error al inicializar la base de datos:', error.message);
    }
}

inicializarBD();

module.exports = conexion;
