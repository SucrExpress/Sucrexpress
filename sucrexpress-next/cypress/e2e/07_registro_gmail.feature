Feature: Dominio permitido en el registro
  Scenario: Se rechaza un correo que no sea Gmail
    Given que abro el formulario de registro
    When intento registrar un correo no Gmail
    Then veo el rechazo del dominio de correo
