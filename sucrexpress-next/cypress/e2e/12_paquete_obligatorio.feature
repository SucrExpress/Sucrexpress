Feature: Validación de nuevo paquete
  Scenario: Un paquete vacío no se guarda
    Given que ingreso al panel académico
    When abro la sección "Nuevo Paquete"
    And intento guardar un paquete vacío
    Then veo los errores del paquete
