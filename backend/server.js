
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const aplicacion = express();
const puerto = 3000;

aplicacion.use(cors());
aplicacion.use(express.json());

mongoose.connect('mongodb://localhost:27017/IEI_N3_C2')
    .then(() => console.log('Conexión Exitosa!'))
    .catch((excepcion) => console.log('No ha sido posible conectarse a la DB: ', excepcion));

const PORT = process.env.PORT || 3000;
aplicacion.listen(PORT, () => console.log(`Corriendo en el puerto: ${PORT}`));


const direccion = new mongoose.Schema({
    comuna: { type: String, required: true },
    calle: { type: String, required: true },
    numero: String,
    departamento: String,
    codigoPostal: String
}, { _id: false });

const usuario = new mongoose.Schema({
    nombre: { type: String, required: true },
    rut: { type: String, required: true },
    correo: { type: String, required: true },
    telefono: String,
    fechaNacimiento: { 
        type: Date,
        validate: {
            validator: function(v) {
                if (!v) return true;
                return v < new Date();
            },
            message: 'La fecha de nacimiento debe ser anterior a la fecha actual.'
        }
    },
    nacionalidad: { type: String, required: true },
    genero: { type: String, enum: ['M', 'F', 'O'] },
    direccion: { type: direccion, required: true },
    contrasena: { type: String, required: true },
    fechaRegistro: { type: Date, default: Date.now },
    activo: { type: Boolean, default: true }
});

const Usuario = mongoose.model('Usuario', usuario, 'usuarios');

const pais = new mongoose.Schema({
    nombre: String,
    iso2: String,
    iso3: String,
    codigoPais: String,
    nacionalidad: String
});
const Pais = mongoose.model('Pais', pais, 'paises');

const comuna = new mongoose.Schema({
    codigo: String,
    nombre: String,
    region: String
});
const Comuna = mongoose.model('Comuna', comuna, 'comunas');

const citaMedicaSchema = new mongoose.Schema({
    // Relación con el Usuario
    usuario_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    especialidad: { type: String, required: true },
    medico: { type: String, required: true },
    centroMedico: { type: String, required: true },
    fecha: { type: Date, required: true },
    hora: { type: String, required: true },
    costo: { type: Number, default: 0 },
    diagnostico: String,
    tratamiento: String,
    observaciones: String
});

const CitaMedica = mongoose.model('CitaMedica', citaMedicaSchema, 'citas_medicas');


aplicacion.post('/guardarUsuario', async (solicitud, respuesta) => {
    try {
        const { nombre, rut, correo, telefono, fechaNacimiento, nacionalidad, genero, direccion, contrasena } = solicitud.body;
        const salt = bcrypt.genSaltSync(10);
        const contrasenaHash = bcrypt.hashSync(contrasena, salt);
        const objetoDireccion = JSON.parse(direccion);
        const fechaNac = fechaNacimiento && fechaNacimiento !== "" ? new Date(fechaNacimiento) : undefined;

        const nuevoUsuario = new Usuario({ 
            nombre, rut, correo, telefono, fechaNacimiento: fechaNac, 
            nacionalidad, genero, direccion: objetoDireccion, contrasena: contrasenaHash 
        });

        await nuevoUsuario.save();
        respuesta.status(200).json({ message: 'Datos Ingresados Correctamente' });
    }
    catch (excepcion) {
        respuesta.status(500).json({ message: 'No ha sido posible guardar los datos: ', excepcion });
    }
});

aplicacion.get('/obtenerUsuarios', async (request, response) => {
    try {
        const usuarios = await Usuario.aggregate([{
            $lookup: {
                from: 'paises',
                localField: 'nacionalidad',
                foreignField: 'iso2',
                as: 'gentilicio'
            }
        }]);
        response.json(usuarios);
    } catch (excepcion) {
        response.status(500).json({ message: 'No ha sido posible obtener los datos. ', excepcion });
    }
});

aplicacion.post('/guardarCita', async (solicitud, respuesta) => {
    try {
        const { usuario_id, especialidad, medico, centroMedico, fecha, hora, costo, diagnostico, tratamiento, observaciones } = solicitud.body;
        
        const nuevaCita = new CitaMedica({ 
            usuario_id, especialidad, medico, centroMedico, fecha, hora, costo, diagnostico, tratamiento, observaciones 
        });

        await nuevaCita.save();
        respuesta.status(200).json({ message: 'Cita Médica Guardada Correctamente' });
    } catch (excepcion) {
        respuesta.status(500).json({ message: 'No ha sido posible guardar la cita: ', excepcion });
    }
});

aplicacion.get('/obtenerCitas', async (request, response) => {
    try {
        const citas = await CitaMedica.aggregate([
            {
                $lookup: {
                    from: 'usuarios',           // Nombre de la colección de usuarios
                    localField: 'usuario_id',   // Campo en citas_medicas
                    foreignField: '_id',        // Campo en usuarios
                    as: 'datos_paciente'        // Alias de salida
                }
            },
            { $unwind: '$datos_paciente' }      // Desarma el array resultante a objeto
        ]);
        response.json(citas);
    } catch (excepcion) {
        response.status(500).json({ message: 'No ha sido posible obtener las citas. ', excepcion });
    }
});


aplicacion.get('/obtenerPaises', async (request, response) => {
    try {
        const paises = await Pais.find();
        response.json(paises);
    } catch (excepcion) {
        response.status(500).json({ message: 'No ha sido posible obtener los datos. ', excepcion });
    }
});

aplicacion.get('/obtenerComunas', async (request, response) => {
    try {
        const comunas = await Comuna.find();
        response.json(comunas);
    } catch (excepcion) {
        response.status(500).json({ message: 'No ha sido posible obtener los datos. ', excepcion });
    }
});