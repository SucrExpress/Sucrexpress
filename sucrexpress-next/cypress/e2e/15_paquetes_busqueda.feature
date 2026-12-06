Feature: Búsqueda de paquetes
  Scenario: Una guía inexistente no produce resultados
    Given que ingreso al panel académico
    When abro la sección "Lista de Paquetes"
    And busco una guía inexistente
    Then el listado informa que no hay paquetes coincidentes
