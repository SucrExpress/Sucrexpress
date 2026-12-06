Feature: Campos obligatorios de acceso
  Scenario: No se envía el formulario vacío
    Given que abro el formulario de acceso
    When intento iniciar sesión sin completar campos
    Then el navegador señala el correo obligatorio
