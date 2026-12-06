Feature: Listado de paquetes
  Scenario: Se muestran los filtros y los resúmenes
    Given que ingreso al panel académico
    When abro la sección "Lista de Paquetes"
    Then veo el listado y los contadores de paquetes
