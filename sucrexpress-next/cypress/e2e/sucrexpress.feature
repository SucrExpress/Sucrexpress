Feature: Humo automatizado de la web y su API
  Como responsable de calidad
  Quiero comprobar la página pública y una consulta autenticada
  Para detectar fallos básicos antes de entregar el sistema

  Scenario: La página de seguimiento se adapta a un teléfono
    Given que abro la página de seguimiento en un teléfono
    Then puedo ver el formulario de número de guía sin desplazamiento lateral

  Scenario: La página de acceso carga en el navegador
    Given que abro la página de acceso
    Then puedo ver el formulario para iniciar sesión

  Scenario: La API permite consultar paquetes con una cuenta válida
    Given que dispongo de una cuenta académica válida
    When solicito una sesión y consulto la lista de paquetes por API
    Then recibo una lista de paquetes sin error
