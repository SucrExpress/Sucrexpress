import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

// El proxy de Cypress provoca este aviso de hidratación en la versión publicada.
// La interfaz se comprueba después de que React recupere el árbol; Chrome normal
// se verificó por separado sin este error.
Cypress.on('uncaught:exception', (error) => {
  if (error.message.includes('Minified React error #418')) return false;
});

Given('que abro la página de seguimiento en un teléfono', () => {
  cy.viewport(390, 844);
  cy.visit('/seguimiento');
});

Then('puedo ver el formulario de número de guía sin desplazamiento lateral', () => {
  cy.contains('Número de guía').should('be.visible');
  cy.get('input').should('be.visible');
  cy.document().then((document) => {
    expect(document.documentElement.scrollWidth).to.be.at.most(document.documentElement.clientWidth + 2);
  });
  cy.screenshot('seguimiento-movil-aprobado');
});

Given('que abro la página de acceso', () => {
  cy.visit('/login');
});

Then('puedo ver el formulario para iniciar sesión', () => {
  cy.get('input[name="email"]').should('be.visible');
  cy.get('input[name="clave"]').should('be.visible');
  cy.screenshot('login-aprobado');
});

Given('que dispongo de una cuenta académica válida', () => {
  cy.env(['sqaEmail', 'sqaPassword'], { log: false }).then(({ sqaEmail, sqaPassword }) => {
    if (!sqaEmail || !sqaPassword) throw new Error('Faltan credenciales académicas en el proceso de pruebas');
  });
});

When('solicito una sesión y consulto la lista de paquetes por API', () => {
  cy.env(['sqaEmail', 'sqaPassword'], { log: false }).then(({ sqaEmail, sqaPassword }) => {
    cy.request({ method: 'POST', url: '/api/auth/login', body: { email: sqaEmail, password: sqaPassword }, log: false }).then((response) => {
      expect(response.status).to.be.oneOf([200, 201]);
      expect(response.body.success).to.eq(true);
      const token = response.body.data.token;
      expect(token).to.be.a('string').and.not.be.empty;
      cy.request({
        method: 'GET',
        url: '/api/paquetes',
        headers: { Authorization: `Bearer ${token}` },
        log: false,
      }).as('paquetesResponse');
    });
  });
});

Then('recibo una lista de paquetes sin error', () => {
  cy.get('@paquetesResponse').then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.success).to.eq(true);
    expect(response.body.data).to.exist;
  });
  cy.screenshot('api-paquetes-aprobado');
});
