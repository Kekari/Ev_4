window.onload = function () {
    obtenerUsuarios();
    obtenerCitas();
}

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerUsuarios');
        const usuarios = await respuesta.json();

        new DataTable('#tablaUsuarios', {
            data: usuarios,
            columns: [
                { data: 'rut' },
                { data: 'nombre' },
                { data: 'correo' },
                {
                    data: 'genero',
                    render: function (data) {
                        if (data === 'M') return 'Masculino';
                        if (data === 'F') return 'Femenino';
                        if (data === 'O') return 'Otro';
                        return data || 'N/A';
                    }
                },
                { data: 'gentilicio[0].nombre' },
                { 
                    data: 'fechaRegistro',
                    render: function(data) {
                        return data ? new Date(data).toLocaleDateString() : 'N/A';
                    }
                },
                { 
                    data: 'activo',
                    render: function(data) {
                        return data ? 'Sí' : 'No';
                    }
                }
            ]
        });
    } catch (error) {
        console.log('Error al obtener los datos de usuarios: ', error)
    }
}

async function obtenerCitas() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerCitas');
        const citas = await respuesta.json();

        new DataTable('#tablaCitas', {
            data: citas,
            columns: [
                { data: 'datos_paciente.rut' },    
                { data: 'datos_paciente.nombre' }, 
                { data: 'especialidad' },
                { data: 'medico' },
                { data: 'centroMedico' },
                { 
                    data: 'fecha',
                    render: function(data) {
                        const options = { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' };
                        return data ? new Date(data).toLocaleDateString('es-CL', options) : 'N/A';
                    }
                },
                { data: 'hora' }
            ]
        });
    } catch (error) {
        console.log('Error al obtener las citas médicas: ', error)
    }
}