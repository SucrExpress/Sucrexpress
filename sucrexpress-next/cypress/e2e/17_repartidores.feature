Feature: Gestión de repartidores
  Scenario: Se muestran la lista y la búsqueda de repartidores
    Given que ingreso al panel académico
    When abro la sección "Repartidores"
    Then veo el panel de repartidores y su búsqueda
