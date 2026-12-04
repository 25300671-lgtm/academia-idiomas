document.addEventListener('DOMContentLoaded', consultarCursos);

let temporizadorMensaje;

function mostrarMensaje(texto, tipo = 'exito') {
    const div = document.getElementById('mensaje');
    div.textContent = texto;
    div.className = `mensaje ${tipo}`;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        div.className = 'mensaje';
    }, 4500);
}

function validarFormulario(idioma, nivel, profesor, anio, cupo) {
    const anioActual = new Date().getFullYear();

    if (!idioma || !nivel || !profesor || anio === '' || cupo === '') {
        mostrarMensaje('Todos los campos son obligatorios.', 'error');
        return false;
    }
    if (idioma.trim() === '' || nivel.trim() === '' || profesor.trim() === '') {
        mostrarMensaje('Idioma, nivel y profesor no pueden contener solo espacios.', 'error');
        return false;
    }
    const anioNum = Number(anio);
    const cupoNum = Number(cupo);

    if (!Number.isInteger(anioNum) || anioNum <= 0) {
        mostrarMensaje('El año debe ser un número entero válido.', 'error');
        return false;
    }
    if (anioNum > anioActual) {
        mostrarMensaje(`El año no puede ser mayor al año actual (${anioActual}).`, 'error');
        return false;
    }
    if (!Number.isInteger(cupoNum) || cupoNum < 0) {
        mostrarMensaje('El cupo debe ser un número entero mayor o igual a cero.', 'error');
        return false;
    }
    return true;
}

function obtenerBandera(idioma) {
    const texto = idioma.toLowerCase();
    if (texto.includes('ingl')) return '🇬🇧';
    if (texto.includes('franc')) return '🇫🇷';
    if (texto.includes('alem')) return '🇩🇪';
    if (texto.includes('ital')) return '🇮🇹';
    if (texto.includes('japon')) return '🇯🇵';
    if (texto.includes('portug')) return '🇵🇹';
    if (texto.includes('chin')) return '🇨🇳';
    return '🌐';
}

async function consultarCursos() {
    try {
        const respuesta = await fetch('/cursos');
        const cursos = await respuesta.json();
        if (!Array.isArray(cursos)) {
            mostrarMensaje('Error al leer la base de datos.', 'error');
            return;
        }
        renderizarTabla(cursos);
    } catch (error) {
        mostrarMensaje('Error al cargar los cursos.', 'error');
    }
}

async function buscarPorId() {
    const id = document.getElementById('buscarId').value;
    if (!id) {
        mostrarMensaje('Ingresa un ID para buscar.', 'error');
        return;
    }
    try {
        const respuesta = await fetch(`/cursos/${id}`);
        const datos = await respuesta.json();
        if (!respuesta.ok) {
            mostrarMensaje(datos.mensaje || 'Curso no encontrado', 'error');
            return;
        }
        renderizarTabla([datos]);
        mostrarMensaje(`Mostrando resultado para el ID ${id}`, 'exito');
    } catch (error) {
        mostrarMensaje('Error al buscar el curso.', 'error');
    }
}

function renderizarTabla(cursos) {
    const tbody = document.getElementById('tablaCursos');
    tbody.innerHTML = '';
    cursos.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td><strong>#${c.id}</strong></td>
                <td>${obtenerBandera(c.idioma)} ${c.idioma}</td>
                <td><span class="badge-nivel">${c.nivel}</span></td>
                <td>${c.profesor}</td>
                <td>${c.anio}</td>
                <td>${c.cupo} lugares</td>
                <td>
                    <button class="editar" onclick="seleccionarCurso(${c.id})">Editar</button>
                    <button class="eliminar" onclick="eliminarCurso(${c.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

async function guardarCurso() {
    const idioma = document.getElementById('idioma').value;
    const nivel = document.getElementById('nivel').value;
    const profesor = document.getElementById('profesor').value;
    const anio = document.getElementById('anio').value;
    const cupo = document.getElementById('cupo').value;

    if (!validarFormulario(idioma, nivel, profesor, anio, cupo)) return;

    const curso = {
        idioma: idioma.trim(),
        nivel: nivel.trim(),
        profesor: profesor.trim(),
        anio: parseInt(anio),
        cupo: parseInt(cupo)
    };

    try {
        const respuesta = await fetch('/cursos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(curso)
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(datos.mensaje || 'Error al registrar', 'error');
            return;
        }
        mostrarMensaje(datos.mensaje, 'exito');
        limpiarFormulario();
        consultarCursos();
    } catch (error) {
        mostrarMensaje('Error de conexión con el servidor.', 'error');
    }
}

async function seleccionarCurso(id) {
    try {
        const respuesta = await fetch(`/cursos/${id}`);
        const curso = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(curso.mensaje, 'error');
            return;
        }

        document.getElementById('cursoId').value = curso.id;
        document.getElementById('idioma').value = curso.idioma;
        document.getElementById('nivel').value = curso.nivel;
        document.getElementById('profesor').value = curso.profesor;
        document.getElementById('anio').value = curso.anio;
        document.getElementById('cupo').value = curso.cupo;

        document.getElementById('tituloForm').textContent = `Editando Curso #${curso.id}`;
        document.getElementById('btnGuardar').style.display = 'none';
        document.getElementById('btnActualizar').style.display = 'inline-block';
    } catch (error) {
        mostrarMensaje('Error al seleccionar el curso.', 'error');
    }
}

async function actualizarCurso() {
    const id = document.getElementById('cursoId').value;
    const idioma = document.getElementById('idioma').value;
    const nivel = document.getElementById('nivel').value;
    const profesor = document.getElementById('profesor').value;
    const anio = document.getElementById('anio').value;
    const cupo = document.getElementById('cupo').value;

    if (!validarFormulario(idioma, nivel, profesor, anio, cupo)) return;

    const curso = {
        idioma: idioma.trim(),
        nivel: nivel.trim(),
        profesor: profesor.trim(),
        anio: parseInt(anio),
        cupo: parseInt(cupo)
    };

    try {
        const respuesta = await fetch(`/cursos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(curso)
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(datos.mensaje || 'Error al actualizar', 'error');
            return;
        }
        mostrarMensaje(datos.mensaje, 'exito');
        limpiarFormulario();
        consultarCursos();
    } catch (error) {
        mostrarMensaje('Error al actualizar el curso.', 'error');
    }
}

async function eliminarCurso(id) {
    const confirmar = confirm(`¿Estás seguro de eliminar el curso con ID ${id}?`);
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/cursos/${id}`, {
            method: 'DELETE'
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(datos.mensaje || 'Error al eliminar', 'error');
            return;
        }
        mostrarMensaje(datos.mensaje, 'exito');
        consultarCursos();
    } catch (error) {
        mostrarMensaje('Error al eliminar el curso.', 'error');
    }
}

function limpiarFormulario() {
    document.getElementById('formCurso').reset();
    document.getElementById('cursoId').value = '';
    document.getElementById('tituloForm').textContent = '✨ Registrar Nuevo Curso';
    document.getElementById('btnGuardar').style.display = 'inline-block';
    document.getElementById('btnActualizar').style.display = 'none';
}