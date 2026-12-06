Feature: Campos obligatorios de registro
  Scenario: Un registro vacío no se envía
    Given que abro el formulario de registro
    When intento registrar una cuenta sin datos
    Then el navegador señala el nombre obligatorio
