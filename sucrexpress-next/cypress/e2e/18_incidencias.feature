Feature: Gestión de incidencias
  Scenario: Se muestran la lista y los filtros de incidencias
    Given que ingreso al panel académico
    When abro la sección "Incidencias"
    Then veo el panel de incidencias y sus filtros
