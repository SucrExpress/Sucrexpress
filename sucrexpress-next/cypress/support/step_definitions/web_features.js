import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

// Solo se ignora el aviso conocido que produce el proxy de Cypress en esta
// compilación de Next.js. Cualquier otro error de la aplicación hace fallar la prueba.
Cypress.on('uncaught:exception', (error) => {
  if (error.message.includes('Minified React error #418')) return false;
});

function verificarSinDesplazamientoLateral() {
  cy.document().then((document) => {
    expect(document.documentElement.scrollWidth).to.be.at.most(document.documentElement.clientWidth + 2);
  });
}

function completarRegistro(correo, clave, confirmacion = clave) {
  cy.get('.form-box.register input[name="nuevoUsuario"]').type('Prueba Academica');
  cy.get('.form-box.register input[name="nuevoCorreo"]').type(correo);
  cy.get('.form-box.register input[name="nuevaClave"]').type(clave, { log: false });
  cy.get('.form-box.register input[name="confirmClave"]').type(confirmacion, { log: false });
  cy.get('.form-box.register button[type="submit"]').click();
}

Given('que abro seguimiento a {int} por {int} píxeles', (ancho, alto) => {
  cy.viewport(ancho, alto);
  cy.visit('/seguimiento');
});

Then('veo el formulario de seguimiento sin desplazamiento lateral', () => {
  cy.contains('Número de guía').should('be.visible');
  cy.contains('button', 'Consultar').should('be.visible');
  verificarSinDesplazamientoLateral();
  cy.screenshot('seguimiento-adaptado');
});

Given('que abro el formulario de acceso', () => {
  cy.viewport(1280, 800);
  cy.visit('/login');
  cy.get('.form-box.login input[name="email"]').should('be.visible');
});

When('intento iniciar sesión sin completar campos', () => {
  cy.get('.form-box.login button[type="submit"]').click();
});

Then('el navegador señala el correo obligatorio', () => {
  cy.get('.form-box.login input[name="email"]').then(($input) => {
    expect($input[0].validity.valueMissing).to.eq(true);
  });
  cy.screenshot('acceso-campos-obligatorios');
});

When('intento entrar con un correo no Gmail', () => {
  cy.get('.form-box.login input[name="email"]').type('persona@example.com');
  cy.get('.form-box.login input[name="clave"]').type('clave-de-prueba', { log: false });
  cy.get('.form-box.login button[type="submit"]').click();
});

Then('veo el rechazo del dominio de correo', () => {
  cy.contains('Solo se permiten cuentas de Gmail').should('be.visible');
  cy.screenshot('correo-no-gmail-rechazado');
});

Given('que abro el formulario de registro', () => {
  cy.viewport(1280, 800);
  cy.visit('/login');
  cy.get('.toggle-left button').click();
  cy.get('.form-box.register input[name="nuevoUsuario"]').should('be.visible');
});

Then('veo los datos requeridos para registrarme', () => {
  ['nuevoUsuario', 'nuevoCorreo', 'nuevaClave', 'confirmClave'].forEach((nombre) => {
    cy.get(`.form-box.register input[name="${nombre}"]`).should('be.visible').and('have.attr', 'required');
  });
  cy.screenshot('registro-formulario');
});

When('intento registrar una cuenta sin datos', () => {
  cy.get('.form-box.register button[type="submit"]').click();
});

Then('el navegador señala el nombre obligatorio', () => {
  cy.get('.form-box.register input[name="nuevoUsuario"]').then(($input) => {
    expect($input[0].validity.valueMissing).to.eq(true);
  });
  cy.screenshot('registro-campos-obligatorios');
});

When('intento registrar un correo no Gmail', () => {
  completarRegistro('persona@example.com', 'clave-de-prueba');
});

When('intento registrar contraseñas diferentes', () => {
  completarRegistro('prueba@gmail.com', 'clave-uno', 'clave-dos');
});

Then('veo el aviso de contraseñas diferentes', () => {
  cy.contains('Las contrasenas no coinciden').should('be.visible');
  cy.screenshot('registro-contrasenas-diferentes');
});

When('intento registrar una contraseña corta', () => {
  completarRegistro('prueba@gmail.com', 'abc');
});

Then('veo el aviso de longitud mínima', () => {
  cy.contains('La contrasena debe tener al menos 6 caracteres').should('be.visible');
  cy.screenshot('registro-clave-corta');
});

Given('que ingreso al panel académico', () => {
  cy.env(['sqaEmail', 'sqaPassword'], { log: false }).then(({ sqaEmail, sqaPassword }) => {
    if (!sqaEmail || !sqaPassword) {
      throw new Error('Configure SQA_EMAIL y SQA_PASSWORD para las pruebas del panel');
    }
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { email: sqaEmail, password: sqaPassword },
      log: false,
    }).then(({ status, body }) => {
      expect(status).to.be.oneOf([200, 201]);
      expect(body.success).to.eq(true);
      const { token, user } = body.data;
      expect(token).to.be.a('string').and.not.be.empty;
      cy.visit('/admin', {
        onBeforeLoad(window) {
          window.localStorage.setItem('token', token);
          window.localStorage.setItem('user', JSON.stringify(user));
          window.localStorage.setItem('activeAdminSection', 'dashboard');
        },
      });
      cy.contains('Panel de Control').should('be.visible');
    });
  });
});

When('abro la sección {string}', (seccion) => {
  cy.contains('.admin-sidebar-item', seccion).click();
});

Then('veo el resumen del panel de control', () => {
  cy.contains('Panel de Control').should('be.visible');
  cy.screenshot('panel-control');
});

Then('veo el formulario para crear paquetes', () => {
  cy.contains('Crear Nuevo Paquete').should('be.visible');
  cy.get('#nombre_destinatario').should('be.visible');
  cy.get('#contenido').should('be.visible');
  cy.get('#peso').should('be.visible');
  cy.screenshot('nuevo-paquete-formulario');
});

When('intento guardar un paquete vacío', () => {
  cy.contains('button', 'Guardar Paquete').click();
});

Then('veo los errores del paquete', () => {
  cy.contains('Por favor corrija los errores del formulario').should('be.visible');
  cy.get('.validation-alert').should('be.visible');
  cy.screenshot('nuevo-paquete-obligatorios');
});

When('ingreso un peso de seis kilogramos', () => {
  cy.get('#peso').clear().type('6');
});

Then('el precio calculado es 32 bolivianos', () => {
  cy.get('#precio_envio').should('have.value', '32.00');
  cy.screenshot('nuevo-paquete-precio');
});

Then('veo el listado y los contadores de paquetes', () => {
  cy.contains('Lista de Paquetes').should('be.visible');
  cy.get('input[name="busqueda"]').should('be.visible');
  cy.get('select[name="estado"]').should('be.visible');
  cy.get('select[name="ciudad"]').should('be.visible');
  cy.get('.admin-stats-mini').should('be.visible');
  cy.screenshot('paquetes-listado');
});

When('busco una guía inexistente', () => {
  cy.get('input[name="busqueda"]').type('GS-9999999999999-999');
});

Then('el listado informa que no hay paquetes coincidentes', () => {
  cy.contains('No se encontraron paquetes').should('be.visible');
  cy.screenshot('paquetes-sin-coincidencias');
});

When('abro el QR de un paquete existente', () => {
  cy.get('button[title="Ver QR"]').first().click();
});

Then('veo el número de guía y su código QR', () => {
  cy.contains('Código QR del Paquete').should('be.visible');
  cy.get('.qr-modal-close').should('be.visible');
  cy.screenshot('paquete-qr');
});

Then('veo el panel de repartidores y su búsqueda', () => {
  cy.contains('Gestión de Repartidores').should('be.visible');
  cy.get('input[placeholder="Buscar por nombre, ciudad o CI..."]').should('be.visible');
  cy.screenshot('repartidores');
});

Then('veo el panel de incidencias y sus filtros', () => {
  cy.contains('Gestión de Incidencias').should('be.visible');
  cy.get('input[placeholder="Buscar por número de guía..."]').should('be.visible');
  cy.get('select.filter-select').should('have.length.at.least', 2);
  cy.screenshot('incidencias');
});

Then('veo el panel de logística y el control de ruta', () => {
  cy.contains('Logística de Distribución').should('be.visible');
  cy.get('input[placeholder="Buscar guía, destinatario..."]').should('be.visible');
  cy.contains('button', 'Calcular Ruta Óptima').should('be.visible');
  cy.screenshot('logistica');
});

Then('veo los reportes de paquetes e incidencias', () => {
  cy.contains('h1', 'Reportes').should('be.visible');
  cy.contains('h2', 'Paquetes').should('be.visible');
  cy.contains('h2', 'Incidencias').should('be.visible');
  cy.screenshot('reportes');
});
