Feature: Confirmación de contraseña
  Scenario: Se rechazan contraseñas distintas
    Given que abro el formulario de registro
    When intento registrar contraseñas diferentes
    Then veo el aviso de contraseñas diferentes
