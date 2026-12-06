Feature: Dominio permitido en el acceso
  Scenario: Un correo ajeno a Gmail se rechaza antes de enviarse
    Given que abro el formulario de acceso
    When intento entrar con un correo no Gmail
    Then veo el rechazo del dominio de correo
