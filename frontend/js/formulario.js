
$(document).ready(function () {
    cargarInfoPaises();
    cargarInfoComunas();
    cargarUsuariosParaCitas(); 
});

function validarFormulario() {
    let campoNombre = $('#input_nombre');
    let campoRut = $('#inputRut');
    let campoCorreo = $('#input_correo');
    let campoContrasena = $('#input_contrasena');
    let campoRepetirContrasena = $('#input_rep_contrasena');
    let selectNacionalidad = $('#selectNacionalidad')
    let campoFechaNacimiento = $('#inputNacimiento');
    let selectComuna = $('#selectComuna');
    let campoCalle = $('#input_calle');
    let campoError = $('#errorFormulario');
    let listaErrores = $('#listaErrores');
    let formularioValido = true;

    campoError.hide();
    listaErrores.empty();

    if (!validarInput(campoNombre)) { agregarError('<li>El campo NOMBRE es requerido.</li>'); formularioValido = false; }
    if (!validaRut(campoRut)) { agregarError('<li id="errorRutRequerido">El campo RUT es requerido.</li>'); formularioValido = false; }
    if (!validarCorreo(campoCorreo)) { agregarError('<li id="errorEmailRequerido">El campo EMAIL es requerido.</li>'); formularioValido = false; }
    if (!validarContrasena(campoContrasena)) { agregarError('<li id="errorContrasenaRequerido">El campo CONTRASEÑA es requerido.</li>'); formularioValido = false; }
    if (!validarRepetirContrasena(campoRepetirContrasena)) { agregarError('<li id="errorRepetirContrasenaRequerido">Las contraseñas no coinciden.</li>'); formularioValido = false; }
    if (!validarInput(selectNacionalidad)) { agregarError('<li>El campo NACIONALIDAD es requerido.</li>'); formularioValido = false; }
    if (!validarInput(selectComuna)) { agregarError('<li>El campo COMUNA es requerido.</li>'); formularioValido = false; }
    if (!validarInput(campoCalle)) { agregarError('<li>El campo CALLE es requerido.</li>'); formularioValido = false; }

    if (campoFechaNacimiento.val() !== '') {
        if (!validarFechaNacimiento(campoFechaNacimiento)) {
            agregarError('<li id="errorFechaNacimiento">La fecha de nacimiento debe ser anterior a hoy.</li>');
            formularioValido = false;
        }
    }

    if (formularioValido) {
        campoError.hide();
        const dataForm = new FormData($('#formularioRegistro')[0]);
        const direccion = {
            comuna: dataForm.get('comuna'),
            calle: dataForm.get('calle'),
            numero: dataForm.get('numero'),
            departamento: dataForm.get('departamento'),
            codigoPostal: dataForm.get('codigoPostal')
        }
        dataForm.set('direccion', JSON.stringify(direccion));
        const datos = Object.fromEntries(dataForm.entries());

        fetch('http://localhost:3000/guardarUsuario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        }).then(res => {
            if (res.ok) window.location.href = './listado.html';
        }).catch(err => console.log(err));
    } else {
        campoError.show();
    }
};

function validarFormularioCita() {
    let selectUsuario = $('#selectUsuarioCita');
    let campoEspecialidad = $('#input_especialidad');
    let campoMedico = $('#input_medico');
    let campoCentro = $('#input_centro');
    let campoFechaCita = $('#input_fechaCita');
    let campoHora = $('#input_hora');
    
    let campoError = $('#errorFormulario');
    let listaErrores = $('#listaErrores');
    let formularioValido = true;

    campoError.hide();
    listaErrores.empty();

    if (!validarInput(selectUsuario)) { agregarError('<li>Debe seleccionar un PACIENTE.</li>'); formularioValido = false; }
    if (!validarInput(campoEspecialidad)) { agregarError('<li>El campo ESPECIALIDAD es requerido.</li>'); formularioValido = false; }
    if (!validarInput(campoMedico)) { agregarError('<li>El campo MÉDICO es requerido.</li>'); formularioValido = false; }
    if (!validarInput(campoCentro)) { agregarError('<li>El campo CENTRO MÉDICO es requerido.</li>'); formularioValido = false; }
    if (!validarInput(campoFechaCita)) { agregarError('<li>La FECHA de la cita es requerida.</li>'); formularioValido = false; }
    if (!validarInput(campoHora)) { agregarError('<li>La HORA de la cita es requerida.</li>'); formularioValido = false; }

    if (formularioValido) {
        campoError.hide();
        const dataForm = new FormData($('#formularioCita')[0]);
        const datos = Object.fromEntries(dataForm.entries());

        fetch('http://localhost:3000/guardarCita', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        }).then(res => {
            if (res.ok) window.location.href = './listado.html';
        }).catch(err => console.log(err));
    } else {
        campoError.show();
        // Desplazar la vista hacia arriba para ver los errores
        window.scrollTo(0, 0); 
    }
}

function validarInput(elemento) {
    const campo = $(elemento);
    if (campo.val() == '') {
        campo.addClass('is-invalid').removeClass('is-valid');
        return false;
    } else {
        campo.removeClass('is-invalid').addClass('is-valid');
        return true;
    }
};

function validarFechaNacimiento(elemento) {
    const campo = $(elemento);
    let fechaIngresada = new Date(campo.val() + "T00:00:00");
    let hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaIngresada < hoy) {
        campo.removeClass('is-invalid').addClass('is-valid');
        return true;
    } else {
        campo.addClass('is-invalid').removeClass('is-valid');
        return false;
    }
}

function validaRut(elemento) {
    if (validarInput(elemento)) {
        const campo = $(elemento);
        let rutCompleto = campo.val().replace(/[.-]/g, '');
        if (!/^[0-9]+[0-9kK]{1}$/.test(rutCompleto)) {
            $('#errorRutRequerido').remove();
            agregarError('<li id="errorFormatoRut">El formato de RUT no corresponde.</li>');
            campo.addClass('is-invalid').removeClass('is-valid');
            return false;
        } else {
            const tmp = rutCompleto.substring(0, rutCompleto.length - 1);
            const digv = rutCompleto.substring(rutCompleto.length - 1).toLowerCase();
            let suma = 0;
            let modulo = 2;
            for (let i = tmp.length - 1; i >= 0; i--) {
                suma += parseInt(tmp.charAt(i)) * modulo;
                modulo = modulo === 7 ? 2 : modulo + 1;
            }
            const res = 11 - (suma % 11);
            let dvEsperado = res === 11 ? '0' : res === 10 ? 'k' : res.toString();

            if (dvEsperado === digv) {
                campo.removeClass('is-invalid').addClass('is-valid');
                return true;
            } else {
                $('#errorRutRequerido').remove();
                $('#errorFormatoRut').remove();
                agregarError('<li>RUT inválido.</li>');
                campo.addClass('is-invalid').removeClass('is-valid');
                return false;
            }
        }
    }
};

function validarCorreo(elemento) {
    if (validarInput(elemento)) {
        const campo = $(elemento);
        const regexCorreo = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (regexCorreo.test(campo.val())) {
            campo.removeClass('is-invalid').addClass('is-valid');
            return true;
        } else {
            $('#errorEmailRequerido').remove();
            agregarError('<li>El EMAIL es inválido.</li>');
            campo.addClass('is-invalid').removeClass('is-valid');
            return false;
        }
    }
};

function validarContrasena(elemento) {
    if (validarInput(elemento)) {
        const campo = $(elemento);
        const regexContrasena = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&])([A-Za-z\d$@$!%*?&]|[^ ]){8,15}$/;
        if (regexContrasena.test(campo.val())) {
            campo.removeClass('is-invalid').addClass('is-valid');
            return true;
        } else {
            $('#errorContrasenaRequerido').remove();
            agregarError('<li>Su contraseña NO es segura. Incluya mayúscula, minúscula, número, caracter especial y mín. 8 caracteres.</li>');
            campo.addClass('is-invalid').removeClass('is-valid');
            return false;
        }
    }
};

function validarRepetirContrasena(elemento) {
    if (validarInput(elemento)) {
        const campo = $(elemento);
        if (campo.val() === $('#input_contrasena').val()) {
            campo.removeClass('is-invalid').addClass('is-valid');
            return true;
        } else {
            $('#errorRepetirContrasenaRequerido').remove();
            agregarError('<li>Sus contraseñas no son iguales.</li>');
            campo.addClass('is-invalid').removeClass('is-valid');
            return false;
        }
    }
};

function agregarError(mensaje) {
    $('#listaErrores').append(mensaje);
}


async function cargarInfoPaises() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerPaises');
        const paises = await respuesta.json();
        const select = $('#selectNacionalidad');
        $.each(paises, function (index, pais) {
            select.append($('<option>', { value: pais.iso2, text: pais.nacionalidad }));
        });
    } catch (error) { console.log(error) }
};

async function cargarInfoComunas() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerComunas');
        const comunas = await respuesta.json();
        const select = $('#selectComuna');
        $.each(comunas, function (index, comuna) {
            select.append($('<option>', { value: comuna.codigo, text: comuna.nombre }));
        });
    } catch (error) { console.log(error) }
};

async function cargarUsuariosParaCitas() {
    try {
        const respuesta = await fetch('http://localhost:3000/obtenerUsuarios');
        const usuarios = await respuesta.json();
        const select = $('#selectUsuarioCita');
        $.each(usuarios, function (index, user) {
            select.append($('<option>', { value: user._id, text: `${user.rut} - ${user.nombre}` }));
        });
    } catch (error) { console.log(error) }
}