const express = require('express');
const path = require('path');
const conexion = require('./conexion');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function validarDatosCurso(idioma, nivel, profesor, anio, cupo) {
    const anioActual = new Date().getFullYear();

    if (!idioma || !nivel || !profesor || anio === undefined || cupo === undefined) {
        return 'Todos los campos son obligatorios.';
    }
    if (idioma.trim() === '' || nivel.trim() === '' || profesor.trim() === '') {
        return 'El idioma, nivel y profesor no pueden contener solo espacios.';
    }
    const anioNum = Number(anio);
    const cupoNum = Number(cupo);

    if (!Number.isInteger(anioNum) || anioNum > anioActual || anioNum < 1900) {
        return `El año debe ser un entero válido y no mayor a ${anioActual}.`;
    }
    if (!Number.isInteger(cupoNum) || cupoNum < 0) {
        return 'El cupo debe ser un número entero mayor o igual a cero.';
    }
    return null;
}

// Consultar todos
app.get('/cursos', async (req, res) => {
    try {
        const [cursos] = await conexion.query('SELECT * FROM cursos');
        res.json(cursos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Consultar uno por ID
app.get('/cursos/:id', async (req, res) => {
    try {
        const [cursos] = await conexion.execute(
            'SELECT * FROM cursos WHERE id = ?',
            [req.params.id]
        );
        if (cursos.length === 0) {
            return res.status(404).json({ mensaje: 'Curso no encontrado' });
        }
        res.json(cursos[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Registrar nuevo
app.post('/cursos', async (req, res) => {
    try {
        const { idioma, nivel, profesor, anio, cupo } = req.body;
        const errorValidacion = validarDatosCurso(idioma, nivel, profesor, anio, cupo);
        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const sql = 'INSERT INTO cursos (idioma, nivel, profesor, anio, cupo) VALUES (?, ?, ?, ?, ?)';
        const [resultado] = await conexion.execute(sql, [
            idioma.trim(),
            nivel.trim(),
            profesor.trim(),
            Number(anio),
            Number(cupo)
        ]);

        res.status(201).json({
            mensaje: 'Curso registrado correctamente',
            id: resultado.insertId
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Actualizar
app.put('/cursos/:id', async (req, res) => {
    try {
        const { idioma, nivel, profesor, anio, cupo } = req.body;
        const errorValidacion = validarDatosCurso(idioma, nivel, profesor, anio, cupo);
        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const [resultado] = await conexion.execute(
            'UPDATE cursos SET idioma = ?, nivel = ?, profesor = ?, anio = ?, cupo = ? WHERE id = ?',
            [idioma.trim(), nivel.trim(), profesor.trim(), Number(anio), Number(cupo), req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Curso no encontrado' });
        }

        res.json({ mensaje: 'Curso actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Eliminar
app.delete('/cursos/:id', async (req, res) => {
    try {
        const [resultado] = await conexion.execute(
            'DELETE FROM cursos WHERE id = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Curso no encontrado' });
        }

        res.json({ mensaje: 'Curso eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});