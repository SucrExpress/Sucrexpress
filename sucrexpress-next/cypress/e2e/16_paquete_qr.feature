Feature: Código QR de un paquete
  Scenario: Se puede abrir el código QR de un paquete existente
    Given que ingreso al panel académico
    When abro la sección "Lista de Paquetes"
    And abro el QR de un paquete existente
    Then veo el número de guía y su código QR
