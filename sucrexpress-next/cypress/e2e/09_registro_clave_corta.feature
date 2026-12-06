Feature: Longitud mínima de contraseña
  Scenario: Se rechaza una clave demasiado corta
    Given que abro el formulario de registro
    When intento registrar una contraseña corta
    Then veo el aviso de longitud mínima
